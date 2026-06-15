import { z } from "zod";
import { BusinessRole } from "@prisma/client";
import { normalizePhoneNumber } from "./utils";

const phoneSchema = z
  .string()
  .min(8)
  .transform((value) => normalizePhoneNumber(value));

const positiveCredits = z.coerce.number().int().positive();

export const registerSchema = z.object({
  phoneNumber: phoneSchema,
  password: z.string().min(8),
  name: z.string().trim().max(100).optional().or(z.literal(""))
});

export const loginSchema = z.object({
  phoneNumber: phoneSchema,
  password: z.string().min(8)
});

export const businessSchema = z.object({
  name: z.string().trim().min(2).max(120)
});

export const memberSchema = z.object({
  businessId: z.string().min(1),
  phoneNumber: phoneSchema,
  role: z.enum([BusinessRole.OWNER, BusinessRole.STAFF])
});

export const walletLookupSchema = z.object({
  businessId: z.string().min(1),
  customerPhoneNumber: phoneSchema
});

export const addCreditsSchema = z.object({
  walletId: z.string().min(1),
  businessId: z.string().min(1),
  amount: positiveCredits,
  note: z.string().trim().max(200).optional().or(z.literal(""))
});

export const redeemCreditsSchema = z.object({
  publicCode: z.string().trim().min(4).max(50),
  businessId: z.string().min(1),
  amount: positiveCredits,
  note: z.string().trim().max(200).optional().or(z.literal(""))
});

export const refundCreditsSchema = z.object({
  walletId: z.string().min(1),
  businessId: z.string().min(1),
  amount: positiveCredits,
  note: z.string().trim().max(200).optional().or(z.literal(""))
});
