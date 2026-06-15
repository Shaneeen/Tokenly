import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BusinessRole } from "@prisma/client";
import { prisma } from "./prisma";
import { getSessionSecret as readSessionSecret } from "./env";

const SESSION_COOKIE = "tokenly_session";

function getSessionSecret() {
  return new TextEncoder().encode(readSessionSecret());
}

type SessionPayload = {
  sub: string;
};

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSessionSecret());

  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export function clearSession() {
  cookies().delete(SESSION_COOKIE);
}

async function readSession(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSessionSecret());
    if (!payload.sub) return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const session = await readSession();
  if (!session) return null;

  return prisma.user.findUnique({
    where: { id: session.sub },
    include: {
      memberships: {
        include: {
          business: true
        }
      }
    }
  });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/");
  }
  return user;
}

export async function requireStaffUser() {
  const user = await requireUser();
  if (user.isSuperAdmin || user.memberships.length > 0) {
    return user;
  }
  redirect("/staff/login?error=This account does not have staff access.");
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  if (!user.isSuperAdmin) {
    redirect("/staff/dashboard?error=Superadmin access required.");
  }
  return user;
}

export async function requireBusinessMember(businessId: string) {
  const user = await requireStaffUser();
  if (user.isSuperAdmin) {
    const business = await prisma.business.findUnique({
      where: { id: businessId }
    });

    if (!business) {
      redirect("/staff/dashboard?error=Business not found.");
    }

    return {
      user,
      membership: {
        business,
        role: "SUPERADMIN" as const
      }
    };
  }

  const membership = await prisma.businessMember.findUnique({
    where: {
      businessId_userId: {
        businessId,
        userId: user.id
      }
    },
    include: {
      business: true
    }
  });

  if (!membership) {
    redirect("/staff/dashboard?error=You do not belong to that business.");
  }

  return { user, membership };
}

export async function requireBusinessRole(businessId: string, allowedRoles: BusinessRole[]) {
  const { user, membership } = await requireBusinessMember(businessId);

  if (user.isSuperAdmin) {
    return { user, membership };
  }

  if (!("role" in membership) || !allowedRoles.includes(membership.role)) {
    redirect(`/staff/business/${businessId}?error=You do not have access to that action.`);
  }

  return { user, membership };
}
