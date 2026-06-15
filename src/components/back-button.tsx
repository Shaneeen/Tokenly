"use client";

export function BackButton({
  fallbackHref = "/staff/dashboard",
  label = "Back"
}: {
  fallbackHref?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          window.history.back();
          return;
        }
        window.location.href = fallbackHref;
      }}
      className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
    >
      {label}
    </button>
  );
}
