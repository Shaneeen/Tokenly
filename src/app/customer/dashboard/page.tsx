import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { Card, ErrorBanner, PageShell, SectionTitle, SubmitButton, SuccessBanner } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCredits } from "@/lib/utils";

export default async function CustomerDashboardPage({
  searchParams
}: {
  searchParams: { error?: string; success?: string };
}) {
  const user = await requireUser();
  const wallets = await prisma.wallet.findMany({
    where: { userId: user.id },
    include: { business: true },
    orderBy: { createdAt: "desc" }
  });

  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle title="Your wallets" subtitle={`Signed in as ${user.phoneNumber}`} />
          <form action={logoutAction}>
            <SubmitButton>Logout</SubmitButton>
          </form>
        </div>
        <ErrorBanner message={searchParams.error} />
        <SuccessBanner message={searchParams.success} />
        <Card className="overflow-hidden bg-[linear-gradient(135deg,#0f172a_0%,#1d4ed8_58%,#38bdf8_100%)] text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-100/80">Total available credits</p>
              <p className="mt-2 text-4xl font-bold">
                {wallets.reduce((sum, wallet) => sum + wallet.balance, 0)}
              </p>
              <p className="mt-2 text-sm text-blue-50/85">
                Keep this screen ready at the booth so staff can scan your wallet quickly.
              </p>
            </div>
            <div className="rounded-3xl border border-white/15 bg-white/10 px-4 py-3 text-right backdrop-blur">
              <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Wallets</p>
              <p className="mt-2 text-2xl font-bold">{wallets.length}</p>
            </div>
          </div>
        </Card>
        <div className="grid gap-4">
          {wallets.length === 0 ? (
            <Card>
              <p className="text-sm text-slate-600">You do not have any wallets yet. Ask staff to create one for you at an event.</p>
            </Card>
          ) : (
            wallets.map((wallet) => (
              <Card key={wallet.id} className="flex items-center justify-between gap-4 border-blue-100 bg-white/92">
                <div className="min-w-0">
                  <p className="text-lg font-semibold text-slate-950">{wallet.business.name}</p>
                  <p className="mt-1 text-2xl font-bold text-blue-700">{formatCredits(wallet.balance)}</p>
                  <p className="mt-1 text-sm text-slate-500">Tap in to show your scan QR and history.</p>
                </div>
                <Link
                  href={`/customer/wallet/${wallet.publicCode}`}
                  className="shrink-0 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-14px_rgba(37,99,235,0.7)]"
                >
                  Open
                </Link>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
}
