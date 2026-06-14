import Link from "next/link";
import { createBusinessAction, logoutAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, PageShell, SectionTitle, SubmitButton, SuccessBanner } from "@/components/ui";
import { requireUser } from "@/lib/auth";

export default async function StaffDashboardPage({
  searchParams
}: {
  searchParams: { error?: string; success?: string };
}) {
  const user = await requireUser();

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

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-950">Your businesses</h2>
            <div className="grid gap-3">
              {user.memberships.length === 0 ? (
                <p className="text-sm text-slate-600">No business membership found.</p>
              ) : (
                user.memberships.map((membership) => (
                  <Link
                    key={membership.id}
                    href={`/staff/business/${membership.businessId}`}
                    className="rounded-2xl border border-slate-200 px-4 py-4 transition hover:border-brand-400"
                  >
                    <p className="font-semibold text-slate-950">{membership.business.name}</p>
                    <p className="text-sm text-slate-600">Role: {membership.role}</p>
                  </Link>
                ))
              )}
            </div>
          </Card>

          <Card className="space-y-4">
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
