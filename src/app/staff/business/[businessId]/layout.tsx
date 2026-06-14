import Link from "next/link";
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
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{membership.role}</p>
              <h1 className="text-2xl font-bold text-slate-950">{membership.business.name}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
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
