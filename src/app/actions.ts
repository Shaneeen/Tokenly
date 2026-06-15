"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isRedirectError } from "next/dist/client/components/redirect";
import { BusinessRole } from "@prisma/client";
import {
  addBusinessMember,
  addCredits,
  adjustCredits,
  createBusiness,
  getOrCreateWallet,
  login,
  logout,
  redeemCredits,
  refundCredits,
  registerUser
} from "@/lib/data";
import { requireBusinessMember, requireBusinessRole, requireStaffUser, requireUser } from "@/lib/auth";

function readString(formData: FormData, key: string) {
  return String(formData.get(key) || "");
}

function toQuery(error: unknown) {
  return error instanceof Error ? encodeURIComponent(error.message) : encodeURIComponent("Something went wrong.");
}

function rethrowRedirect(error: unknown) {
  if (isRedirectError(error)) {
    throw error;
  }
}

export async function registerCustomerAction(formData: FormData) {
  try {
    await registerUser(readString(formData, "phoneNumber"), readString(formData, "password"), readString(formData, "name"));
    redirect("/customer/dashboard?success=Welcome to Tokenly.");
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/customer/auth?error=${toQuery(error)}`);
  }
}

export async function loginCustomerAction(formData: FormData) {
  try {
    await login(readString(formData, "phoneNumber"), readString(formData, "password"));
    redirect("/customer/dashboard?success=Signed in.");
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/customer/auth?error=${toQuery(error)}`);
  }
}

export async function loginStaffAction(formData: FormData) {
  try {
    const user = await login(readString(formData, "phoneNumber"), readString(formData, "password"));
    const membershipCount = await (await import("@/lib/prisma")).prisma.businessMember.count({
      where: { userId: user.id }
    });
    if (membershipCount === 0 && !user.isSuperAdmin) {
      await logout();
      throw new Error("This account is not assigned to any business.");
    }
    redirect("/staff/dashboard?success=Signed in.");
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/login?error=${toQuery(error)}`);
  }
}

export async function logoutAction() {
  await logout();
  redirect("/");
}

export async function createBusinessAction(formData: FormData) {
  const user = await requireStaffUser();
  try {
    const business = await createBusiness(readString(formData, "name"), user.id);
    revalidatePath("/staff/dashboard");
    redirect(`/staff/business/${business.id}?success=Business created.`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/dashboard?error=${toQuery(error)}`);
  }
}

export async function addBusinessMemberAction(formData: FormData) {
  const businessId = readString(formData, "businessId");
  await requireBusinessRole(businessId, [BusinessRole.OWNER]);
  try {
    await addBusinessMember(
      businessId,
      readString(formData, "phoneNumber"),
      readString(formData, "role") as BusinessRole
    );
    revalidatePath(`/staff/business/${businessId}/settings`);
    redirect(`/staff/business/${businessId}/settings?success=Member saved.`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/business/${businessId}/settings?error=${toQuery(error)}`);
  }
}

export async function getOrCreateWalletAction(formData: FormData) {
  const businessId = readString(formData, "businessId");
  await requireBusinessMember(businessId);
  try {
    const result = await getOrCreateWallet(businessId, readString(formData, "customerPhoneNumber"));
    const suffix = result.temporaryPassword
      ? `&success=${encodeURIComponent(`Wallet ready. Temporary password: ${result.temporaryPassword}`)}`
      : "&success=Wallet ready.";
    redirect(`/staff/business/${businessId}/wallets?wallet=${result.wallet.publicCode}${suffix}`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/business/${businessId}/wallets?error=${toQuery(error)}`);
  }
}

export async function addCreditsAction(formData: FormData) {
  const businessId = readString(formData, "businessId");
  const { user, membership } = await requireBusinessMember(businessId);
  if (
    membership.role === BusinessRole.STAFF &&
    process.env.ALLOW_STAFF_TOP_UPS !== "true"
  ) {
    redirect(`/staff/business/${businessId}/add-credits?error=Staff top-ups are disabled.`);
  }

  try {
    await addCredits(
      readString(formData, "walletId"),
      businessId,
      Number(readString(formData, "amount")),
      user.id,
      readString(formData, "note")
    );
    revalidatePath(`/staff/business/${businessId}`);
    redirect(`/staff/business/${businessId}/add-credits?success=Credits added.`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/business/${businessId}/add-credits?error=${toQuery(error)}`);
  }
}

export async function redeemCreditsAction(formData: FormData) {
  const businessId = readString(formData, "businessId");
  const { user } = await requireBusinessMember(businessId);
  try {
    await redeemCredits(
      readString(formData, "publicCode"),
      businessId,
      Number(readString(formData, "amount")),
      user.id,
      readString(formData, "note")
    );
    revalidatePath(`/staff/business/${businessId}`);
    redirect(`/staff/business/${businessId}/redeem?success=Credits redeemed.`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/business/${businessId}/redeem?error=${toQuery(error)}`);
  }
}

export async function refundCreditsAction(formData: FormData) {
  const businessId = readString(formData, "businessId");
  const { user } = await requireBusinessRole(businessId, [BusinessRole.OWNER]);
  try {
    await refundCredits(
      readString(formData, "walletId"),
      businessId,
      Number(readString(formData, "amount")),
      user.id,
      readString(formData, "note")
    );
    revalidatePath(`/staff/business/${businessId}`);
    redirect(`/staff/business/${businessId}/adjustments?success=Refund added.`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/business/${businessId}/adjustments?error=${toQuery(error)}`);
  }
}

export async function adjustCreditsAction(formData: FormData) {
  const businessId = readString(formData, "businessId");
  const { user } = await requireBusinessRole(businessId, [BusinessRole.OWNER]);
  try {
    await adjustCredits(
      readString(formData, "walletId"),
      businessId,
      Number(readString(formData, "amount")),
      user.id,
      readString(formData, "note")
    );
    revalidatePath(`/staff/business/${businessId}`);
    redirect(`/staff/business/${businessId}/adjustments?success=Adjustment saved.`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/staff/business/${businessId}/adjustments?error=${toQuery(error)}`);
  }
}
