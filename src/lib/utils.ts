import { WalletTransactionType } from "@prisma/client";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizePhoneNumber(input: string) {
  const trimmed = input.trim();
  const sanitized = trimmed.replace(/[^\d+]/g, "");
  if (sanitized.startsWith("+")) {
    return `+${sanitized.slice(1).replace(/\D/g, "")}`;
  }
  const digits = sanitized.replace(/\D/g, "");
  if (digits.startsWith("65") && digits.length === 10) {
    return `+${digits}`;
  }
  if (digits.length === 8) {
    return `+65${digits}`;
  }
  return `+${digits}`;
}

export function formatPhoneNumber(phoneNumber: string) {
  return phoneNumber;
}

export function formatCredits(amount: number) {
  return `${amount} credit${Math.abs(amount) === 1 ? "" : "s"}`;
}

export function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-SG", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(date);
}

export function formatTransactionType(type: WalletTransactionType) {
  switch (type) {
    case WalletTransactionType.PURCHASE:
      return "Credit top-up";
    case WalletTransactionType.REDEEM:
      return "Credit redemption";
    case WalletTransactionType.REFUND:
      return "Credit refund";
    case WalletTransactionType.ADJUSTMENT:
      return "Manual balance adjustment";
    case WalletTransactionType.BONUS:
      return "Bonus credits";
    case WalletTransactionType.EXPIRY:
      return "Expired credits";
    default:
      return type;
  }
}

export function formatSignedCredits(amount: number) {
  const label = formatCredits(Math.abs(amount));
  return `${amount > 0 ? "+" : "-"}${label}`;
}

export function getWalletQrValue(publicCode: string, appUrl?: string) {
  const baseUrl = appUrl?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/customer/wallet/${publicCode}` : publicCode;
}

export function getWalletQrImageUrl(publicCode: string, appUrl?: string) {
  const payload = encodeURIComponent(getWalletQrValue(publicCode, appUrl));
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${payload}`;
}

export function generateWalletCode() {
  return `TK${Math.random().toString(36).slice(2, 8).toUpperCase()}${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function generateTemporaryPassword() {
  return `Tokenly!${Math.random().toString(36).slice(2, 10)}`;
}
