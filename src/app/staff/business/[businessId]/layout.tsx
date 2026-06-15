import Link from "next/link";
import { BackButton } from "@/components/back-button";
import { PageShell } from "@/components/ui";
import { requireBusinessMember } from "@/lib/auth";

export default async function BusinessLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: { businessId: string };
}) {
  const { membership } = await requireBusinessMember(params.businessId);

  const links = [
    { href: `/staff/business/${params.businessId}`, label: "Overview" },
    { href: `/staff/business/${params.businessId}/wallets`, label: "Find wallet" },
    { href: `/staff/business/${params.businessId}/redeem`, label: "Redeem" },
    { href: `/staff/business/${params.businessId}/add-credits`, label: "Add credits" },
    { href: `/staff/business/${params.businessId}/adjustments`, label: "Adjustments" },
    { href: `/staff/business/${params.businessId}/settings`, label: "Settings" }
  ];

  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
        <div className="sticky top-3 z-10 rounded-[28px] border border-white/70 bg-white/88 p-4 shadow-[0_20px_50px_-28px_rgba(15,23,42,0.3)] backdrop-blur-sm sm:p-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-blue-600">{membership.role}</p>
                <h1 className="text-2xl font-bold text-slate-950">{membership.business.name}</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <BackButton fallbackHref="/staff/dashboard" label="Back" />
                <Link
                  href="/staff/dashboard"
                  className="rounded-2xl border border-blue-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-blue-50"
                >
                  All businesses
                </Link>
              </div>
            </div>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
        {children}
      </div>
    </PageShell>
  );
}
