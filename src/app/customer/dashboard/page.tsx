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
        <div className="grid gap-4">
          {wallets.length === 0 ? (
            <Card>
              <p className="text-sm text-slate-600">You do not have any wallets yet. Ask staff to create one for you at an event.</p>
            </Card>
          ) : (
            wallets.map((wallet) => (
              <Card key={wallet.id} className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-semibold text-slate-950">{wallet.business.name}</p>
                  <p className="text-sm text-slate-600">Balance: {formatCredits(wallet.balance)}</p>
                </div>
                <Link
                  href={`/customer/wallet/${wallet.publicCode}`}
                  className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
                >
                  Open wallet
                </Link>
              </Card>
            ))
          )}
        </div>
      </div>
    </PageShell>
  );
}
