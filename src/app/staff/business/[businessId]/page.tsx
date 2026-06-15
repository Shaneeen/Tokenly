import { Card, ErrorBanner, SuccessBanner } from "@/components/ui";
import { requireBusinessMember } from "@/lib/auth";
import { getBusinessDashboardStats } from "@/lib/data";
import { formatCredits, formatDateTime, formatSignedCredits, formatTransactionType } from "@/lib/utils";

export default async function BusinessDashboardPage({
  params,
  searchParams
}: {
  params: { businessId: string };
  searchParams: { error?: string; success?: string };
}) {
  await requireBusinessMember(params.businessId);
  const stats = await getBusinessDashboardStats(params.businessId);

  return (
    <div className="grid gap-4">
      <ErrorBanner message={searchParams.error} />
      <SuccessBanner message={searchParams.success} />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Credits issued today</p>
          <p className="mt-2 text-3xl font-bold text-brand-700">{formatCredits(stats.issuedToday)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Credits redeemed today</p>
          <p className="mt-2 text-3xl font-bold text-orange-600">{formatCredits(stats.redeemedToday)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Active wallets</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{stats.activeWallets}</p>
        </Card>
      </div>
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Recent transactions</h2>
        <div className="space-y-3">
          {stats.recentTransactions.map((transaction) => (
            <div key={transaction.id} className="rounded-2xl border border-slate-200 px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-950">
                    {transaction.wallet.user.name || transaction.wallet.user.phoneNumber}
                  </p>
                  <p className="text-sm text-slate-600">{formatTransactionType(transaction.type)}</p>
                  <p className="text-sm text-slate-500">
                    Handled by {transaction.actorUser?.name || transaction.actorUser?.phoneNumber || "System"}
                  </p>
                </div>
                <p className={transaction.amount > 0 ? "font-semibold text-brand-700" : "font-semibold text-orange-600"}>
                  {formatSignedCredits(transaction.amount)}
                </p>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Balance after: {formatCredits(transaction.balanceAfter)}
              </p>
              <p className="text-sm text-slate-600">{formatDateTime(transaction.createdAt)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
