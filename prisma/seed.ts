import bcrypt from "bcryptjs";
import { PrismaClient, BusinessRole, WalletTransactionType } from "@prisma/client";
import { generateWalletCode, normalizePhoneNumber } from "../src/lib/utils";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password12345", 12);

  const owner = await prisma.user.upsert({
    where: { phoneNumber: normalizePhoneNumber("+6590000001") },
    update: { passwordHash, name: "Demo Owner", isSuperAdmin: false },
    create: {
      phoneNumber: normalizePhoneNumber("+6590000001"),
      passwordHash,
      name: "Demo Owner",
      isSuperAdmin: false
    }
  });

  const staff = await prisma.user.upsert({
    where: { phoneNumber: normalizePhoneNumber("+6590000002") },
    update: { passwordHash, name: "Demo Staff", isSuperAdmin: false },
    create: {
      phoneNumber: normalizePhoneNumber("+6590000002"),
      passwordHash,
      name: "Demo Staff",
      isSuperAdmin: false
    }
  });

  const customer = await prisma.user.upsert({
    where: { phoneNumber: normalizePhoneNumber("+6590000003") },
    update: { passwordHash, name: "Demo Customer", isSuperAdmin: false },
    create: {
      phoneNumber: normalizePhoneNumber("+6590000003"),
      passwordHash,
      name: "Demo Customer",
      isSuperAdmin: false
    }
  });

  await prisma.user.upsert({
    where: { phoneNumber: normalizePhoneNumber("+6590000004") },
    update: { passwordHash, name: "Demo Superadmin", isSuperAdmin: true },
    create: {
      phoneNumber: normalizePhoneNumber("+6590000004"),
      passwordHash,
      name: "Demo Superadmin",
      isSuperAdmin: true
    }
  });

  const business = await prisma.business.upsert({
    where: { id: "demo-carnival-business" },
    update: { name: "Demo Carnival", ownerId: owner.id },
    create: {
      id: "demo-carnival-business",
      name: "Demo Carnival",
      ownerId: owner.id
    }
  });

  await prisma.businessMember.upsert({
    where: { businessId_userId: { businessId: business.id, userId: owner.id } },
    update: { role: BusinessRole.OWNER },
    create: { businessId: business.id, userId: owner.id, role: BusinessRole.OWNER }
  });

  await prisma.businessMember.upsert({
    where: { businessId_userId: { businessId: business.id, userId: staff.id } },
    update: { role: BusinessRole.STAFF },
    create: { businessId: business.id, userId: staff.id, role: BusinessRole.STAFF }
  });

  const wallet = await prisma.wallet.upsert({
    where: { businessId_userId: { businessId: business.id, userId: customer.id } },
    update: {
      publicCode: generateWalletCode(),
      balance: 10
    },
    create: {
      businessId: business.id,
      userId: customer.id,
      publicCode: generateWalletCode(),
      balance: 10
    }
  });

  await prisma.walletTransaction.deleteMany({ where: { walletId: wallet.id } });

  await prisma.walletTransaction.createMany({
    data: [
      {
        walletId: wallet.id,
        businessId: business.id,
        actorUserId: owner.id,
        type: WalletTransactionType.PURCHASE,
        amount: 15,
        balanceAfter: 15,
        note: "Initial cash top-up"
      },
      {
        walletId: wallet.id,
        businessId: business.id,
        actorUserId: staff.id,
        type: WalletTransactionType.REDEEM,
        amount: -3,
        balanceAfter: 12,
        note: "Redeemed at game booth"
      },
      {
        walletId: wallet.id,
        businessId: business.id,
        actorUserId: owner.id,
        type: WalletTransactionType.ADJUSTMENT,
        amount: -2,
        balanceAfter: 10,
        note: "Manual correction"
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
