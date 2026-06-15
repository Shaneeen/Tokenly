import Link from "next/link";
import { createBusinessAction, logoutAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, PageShell, SectionTitle, SubmitButton, SuccessBanner } from "@/components/ui";
import { requireStaffUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function StaffDashboardPage({
  searchParams
}: {
  searchParams: { error?: string; success?: string };
}) {
  const user = await requireStaffUser();
  const businesses = user.isSuperAdmin
    ? await prisma.business.findMany({
        orderBy: { createdAt: "desc" }
      })
    : user.memberships.map((membership) => membership.business);

  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle title="Staff dashboard" subtitle={`Signed in as ${user.phoneNumber}`} />
          <form action={logoutAction}>
            <SubmitButton>Logout</SubmitButton>
          </form>
        </div>
        <ErrorBanner message={searchParams.error} />
        <SuccessBanner message={searchParams.success} />
        <Card className="overflow-hidden bg-[linear-gradient(135deg,#082f49_0%,#1d4ed8_45%,#38bdf8_100%)] text-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-100/80">Operations snapshot</p>
              <p className="mt-2 text-3xl font-bold">Fast booth controls</p>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-50/90">
                Keep actions big, visible, and one tap away on mobile. Use business pages for scan, redeem, and balance corrections.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:min-w-[240px]">
              <div className="rounded-3xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Businesses</p>
                <p className="mt-2 text-2xl font-bold">{businesses.length}</p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Access</p>
                <p className="mt-2 text-lg font-bold">{user.isSuperAdmin ? "Global" : "Assigned"}</p>
              </div>
            </div>
          </div>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="space-y-4 border-blue-100">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-950">
                {user.isSuperAdmin ? "All businesses" : "Your businesses"}
              </h2>
              {user.isSuperAdmin ? (
                <Link
                  href="/staff/admin"
                  className="rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_12px_28px_-14px_rgba(37,99,235,0.7)]"
                >
                  Superadmin console
                </Link>
              ) : null}
            </div>
            <div className="grid gap-3">
              {user.isSuperAdmin ? (
                businesses.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No businesses created yet.
                  </p>
                ) : (
                  businesses.map((business) => (
                    <Link
                      key={business.id}
                      href={`/staff/business/${business.id}`}
                      className="rounded-3xl border border-blue-100 bg-blue-50/60 px-4 py-4 transition hover:border-blue-400 hover:bg-blue-50"
                    >
                      <p className="font-semibold text-slate-950">{business.name}</p>
                      <p className="mt-1 text-sm text-slate-600">Role: SUPERADMIN</p>
                    </Link>
                  ))
                )
              ) : (
                user.memberships.length === 0 ? (
                  <p className="text-sm text-slate-600">No business membership found.</p>
                ) : (
                  user.memberships.map((membership) => (
                    <Link
                      key={membership.id}
                      href={`/staff/business/${membership.businessId}`}
                      className="rounded-3xl border border-blue-100 bg-blue-50/60 px-4 py-4 transition hover:border-blue-400 hover:bg-blue-50"
                    >
                      <p className="font-semibold text-slate-950">{membership.business.name}</p>
                      <p className="mt-1 text-sm text-slate-600">Role: {membership.role}</p>
                    </Link>
                  ))
                )
              )}
            </div>
          </Card>

          <Card className="space-y-4 border-blue-100 bg-[linear-gradient(180deg,rgba(239,246,255,0.9),rgba(255,255,255,0.92))]">
            <h2 className="text-lg font-semibold text-slate-950">Create a business</h2>
            <form action={createBusinessAction} className="space-y-4">
              <Label>
                Business name
                <Input name="name" placeholder="Demo Carnival" />
              </Label>
              <SubmitButton>Create business</SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
