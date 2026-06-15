import Link from "next/link";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        {children}
      </div>
    </main>
  );
}

export function Card({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-white/70 bg-white/88 p-5 shadow-[0_18px_60px_-28px_rgba(15,23,42,0.28)] backdrop-blur-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary"
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-12 items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200",
        variant === "primary"
          ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_14px_30px_-14px_rgba(37,99,235,0.8)] hover:from-blue-700 hover:to-cyan-600"
          : "border border-blue-100 bg-white/90 text-slate-900 hover:bg-blue-50"
      )}
    >
      {children}
    </Link>
  );
}

export function SectionTitle({
  title,
  subtitle
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
      {subtitle ? <p className="max-w-2xl text-sm leading-6 text-slate-600">{subtitle}</p> : null}
    </div>
  );
}

export function Input({
  id,
  name,
  type = "text",
  placeholder,
  defaultValue,
  required = true
}: {
  id?: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string | number;
  required?: boolean;
}) {
  return (
    <input
      id={id}
      name={name}
      type={type}
      placeholder={placeholder}
      defaultValue={defaultValue}
      required={required}
      className="min-h-12 w-full rounded-2xl border border-blue-100 bg-white/95 px-4 text-sm outline-none ring-0 transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white"
    />
  );
}

export function Textarea({
  name,
  placeholder,
  defaultValue
}: {
  name: string;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <textarea
      name={name}
      placeholder={placeholder}
      defaultValue={defaultValue}
      rows={3}
      className="w-full rounded-2xl border border-blue-100 bg-white/95 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white"
    />
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <label className="space-y-2 text-sm font-medium text-slate-700">{children}</label>;
}

export function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(37,99,235,0.8)] transition hover:from-blue-700 hover:to-cyan-600"
    >
      {children}
    </button>
  );
}

export function ErrorBanner({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="rounded-2xl border border-red-200/80 bg-red-50/95 px-4 py-3 text-sm text-red-700 shadow-sm">{message}</div>;
}

export function SuccessBanner({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/95 px-4 py-3 text-sm text-emerald-700 shadow-sm">{message}</div>;
}
