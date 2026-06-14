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

export function generateWalletCode() {
  return `TK${Math.random().toString(36).slice(2, 8).toUpperCase()}${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export function generateTemporaryPassword() {
  return `Tokenly!${Math.random().toString(36).slice(2, 10)}`;
}
