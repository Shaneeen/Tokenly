import { BusinessRole, Prisma, WalletTransactionType } from "@prisma/client";
import { prisma } from "./prisma";
import {
  addCreditsSchema,
  businessSchema,
  loginSchema,
  memberSchema,
  redeemCreditsSchema,
  refundCreditsSchema,
  registerSchema,
  walletLookupSchema
} from "./validations";
import { createSession, hashPassword, verifyPassword, clearSession } from "./auth";
import { generateTemporaryPassword, generateWalletCode } from "./utils";

async function recordLoginAttempt(phoneNumber: string, success: boolean, userId?: string) {
  await prisma.loginAttempt.create({
    data: {
      phoneNumber,
      success,
      userId
    }
  });
}

export async function registerUser(phoneNumber: string, password: string, name?: string) {
  const parsed = registerSchema.parse({ phoneNumber, password, name });
  const existing = await prisma.user.findUnique({
    where: { phoneNumber: parsed.phoneNumber }
  });

  if (existing) {
    throw new Error("An account with that phone number already exists.");
  }

  const user = await prisma.user.create({
    data: {
      phoneNumber: parsed.phoneNumber,
      passwordHash: await hashPassword(parsed.password),
      name: parsed.name || null
    }
  });

  await createSession(user.id);
  return user;
}

export async function login(phoneNumber: string, password: string) {
  const parsed = loginSchema.parse({ phoneNumber, password });

  const recentFailures = await prisma.loginAttempt.count({
    where: {
      phoneNumber: parsed.phoneNumber,
      success: false,
      createdAt: {
        gte: new Date(Date.now() - 15 * 60 * 1000)
      }
    }
  });

  if (recentFailures >= 5) {
    throw new Error("Too many failed login attempts. Try again in 15 minutes.");
  }

  const user = await prisma.user.findUnique({
    where: { phoneNumber: parsed.phoneNumber }
  });

  if (!user || !(await verifyPassword(parsed.password, user.passwordHash))) {
    await recordLoginAttempt(parsed.phoneNumber, false, user?.id);
    throw new Error("Invalid phone number or password.");
  }

  await recordLoginAttempt(parsed.phoneNumber, true, user.id);
  await createSession(user.id);

  return user;
}

export async function logout() {
  clearSession();
}

export async function createBusiness(name: string, ownerId: string) {
  const parsed = businessSchema.parse({ name });

  return prisma.$transaction(async (tx) => {
    const business = await tx.business.create({
      data: {
        name: parsed.name,
        ownerId
      }
    });

    await tx.businessMember.create({
      data: {
        businessId: business.id,
        userId: ownerId,
        role: BusinessRole.OWNER
      }
    });

    return business;
  });
}

export async function addBusinessMember(businessId: string, phoneNumber: string, role: BusinessRole) {
  const parsed = memberSchema.parse({ businessId, phoneNumber, role });

  const user = await prisma.user.findUnique({
    where: { phoneNumber: parsed.phoneNumber }
  });

  if (!user) {
    throw new Error("User not found. Ask them to register first.");
  }

  return prisma.businessMember.upsert({
    where: {
      businessId_userId: {
        businessId: parsed.businessId,
        userId: user.id
      }
    },
    update: { role: parsed.role },
    create: {
      businessId: parsed.businessId,
      userId: user.id,
      role: parsed.role
    }
  });
}

export async function getOrCreateWallet(businessId: string, customerPhoneNumber: string) {
  const parsed = walletLookupSchema.parse({ businessId, customerPhoneNumber });

  return prisma.$transaction(async (tx) => {
    let user = await tx.user.findUnique({
      where: { phoneNumber: parsed.customerPhoneNumber }
    });

    let temporaryPassword: string | null = null;

    if (!user) {
      temporaryPassword = generateTemporaryPassword();
      user = await tx.user.create({
        data: {
          phoneNumber: parsed.customerPhoneNumber,
          passwordHash: await hashPassword(temporaryPassword),
          name: "Pending customer"
        }
      });
    }

    const wallet = await tx.wallet.upsert({
      where: {
        businessId_userId: {
          businessId: parsed.businessId,
          userId: user.id
        }
      },
      update: {},
      create: {
        businessId: parsed.businessId,
        userId: user.id,
        publicCode: generateWalletCode()
      },
      include: {
        user: true,
        business: true
      }
    });

    return { wallet, user, temporaryPassword };
  });
}

type MutationType = WalletTransactionType.PURCHASE | WalletTransactionType.REFUND | WalletTransactionType.ADJUSTMENT | WalletTransactionType.BONUS | WalletTransactionType.EXPIRY | WalletTransactionType.REDEEM;

async function mutateWalletBalance(input: {
  walletId: string;
  businessId: string;
  actorUserId: string;
  amount: number;
  note?: string;
  type: MutationType;
}) {
  if (input.amount === 0) {
    throw new Error("Amount must not be zero.");
  }

  return prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({
      where: { id: input.walletId }
    });

    if (!wallet || wallet.businessId !== input.businessId) {
      throw new Error("Wallet not found for this business.");
    }

    const nextBalance = wallet.balance + input.amount;
    if (nextBalance < 0) {
      throw new Error("Insufficient wallet balance.");
    }

    const updatedWallet = await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: nextBalance }
    });

    await tx.walletTransaction.create({
      data: {
        walletId: wallet.id,
        businessId: input.businessId,
        actorUserId: input.actorUserId,
        type: input.type,
        amount: input.amount,
        balanceAfter: nextBalance,
        note: input.note || null
      }
    });

    return updatedWallet;
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.Serializable
  });
}

export async function addCredits(walletId: string, businessId: string, amount: number, actorUserId: string, note?: string) {
  const parsed = addCreditsSchema.parse({ walletId, businessId, amount, note });
  return mutateWalletBalance({
    walletId: parsed.walletId,
    businessId: parsed.businessId,
    actorUserId,
    amount: parsed.amount,
    note: parsed.note,
    type: WalletTransactionType.PURCHASE
  });
}

export async function redeemCredits(publicCode: string, businessId: string, amount: number, actorUserId: string, note?: string) {
  const parsed = redeemCreditsSchema.parse({ publicCode, businessId, amount, note });
  const wallet = await prisma.wallet.findUnique({
    where: { publicCode: parsed.publicCode }
  });

  if (!wallet || wallet.businessId !== parsed.businessId) {
    throw new Error("Wallet not found for this business.");
  }

  return mutateWalletBalance({
    walletId: wallet.id,
    businessId: parsed.businessId,
    actorUserId,
    amount: -parsed.amount,
    note: parsed.note,
    type: WalletTransactionType.REDEEM
  });
}

export async function refundCredits(walletId: string, businessId: string, amount: number, actorUserId: string, note?: string) {
  const parsed = refundCreditsSchema.parse({ walletId, businessId, amount, note });
  return mutateWalletBalance({
    walletId: parsed.walletId,
    businessId: parsed.businessId,
    actorUserId,
    amount: parsed.amount,
    note: parsed.note,
    type: WalletTransactionType.REFUND
  });
}

export async function adjustCredits(walletId: string, businessId: string, amount: number, actorUserId: string, note?: string) {
  if (!Number.isInteger(amount) || amount === 0) {
    throw new Error("Adjustment amount must be a non-zero integer.");
  }

  return mutateWalletBalance({
    walletId,
    businessId,
    actorUserId,
    amount,
    note,
    type: WalletTransactionType.ADJUSTMENT
  });
}

export async function getWalletForCustomer(publicCode: string, userId: string) {
  const wallet = await prisma.wallet.findUnique({
    where: { publicCode },
    include: {
      business: true,
      transactions: {
        orderBy: { createdAt: "desc" },
        include: {
          actorUser: true,
          business: true
        }
      }
    }
  });

  if (!wallet || wallet.userId !== userId) {
    throw new Error("Wallet not found.");
  }

  return wallet;
}

export async function getBusinessDashboardStats(businessId: string) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [issuedToday, redeemedToday, activeWallets, recentTransactions] = await Promise.all([
    prisma.walletTransaction.aggregate({
      where: {
        businessId,
        createdAt: { gte: startOfDay },
        amount: { gt: 0 }
      },
      _sum: { amount: true }
    }),
    prisma.walletTransaction.aggregate({
      where: {
        businessId,
        createdAt: { gte: startOfDay },
        amount: { lt: 0 }
      },
      _sum: { amount: true }
    }),
    prisma.wallet.count({
      where: {
        businessId,
        balance: { gt: 0 }
      }
    }),
    prisma.walletTransaction.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        wallet: {
          include: {
            user: true
          }
        },
        actorUser: true
      }
    })
  ]);

  return {
    issuedToday: issuedToday._sum.amount ?? 0,
    redeemedToday: Math.abs(redeemedToday._sum.amount ?? 0),
    activeWallets,
    recentTransactions
  };
}
