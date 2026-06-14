import { redirect } from "next/navigation";
import { Card, PageShell, SectionTitle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getWalletForCustomer } from "@/lib/data";
import { formatCredits, formatDateTime } from "@/lib/utils";

export default async function CustomerWalletPage({
  params
}: {
  params: { publicCode: string };
}) {
  const user = await requireUser();
  let wallet;

  try {
    wallet = await getWalletForCustomer(params.publicCode, user.id);
  } catch {
    redirect("/customer/dashboard?error=Wallet not found.");
  }

  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
        <SectionTitle title={wallet.business.name} subtitle="Your wallet and transaction history" />

        <Card className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Current balance</p>
              <p className="text-4xl font-bold text-brand-700">{formatCredits(wallet.balance)}</p>
            </div>
            <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-center">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Wallet code</p>
              <p className="mt-1 font-mono text-xl font-semibold text-slate-950">{wallet.publicCode}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-950">Transaction history</h2>
          <div className="space-y-3">
            {wallet.transactions.map((transaction) => (
              <div key={transaction.id} className="rounded-2xl border border-slate-200 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-slate-950">{transaction.type}</p>
                  <p className={transaction.amount > 0 ? "font-semibold text-brand-700" : "font-semibold text-orange-600"}>
                    {transaction.amount > 0 ? "+" : ""}
                    {formatCredits(transaction.amount)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Balance after: {formatCredits(transaction.balanceAfter)}
                </p>
                <p className="text-sm text-slate-600">
                  Staff: {transaction.actorUser?.name || transaction.actorUser?.phoneNumber || "System"}
                </p>
                <p className="text-sm text-slate-600">{formatDateTime(transaction.createdAt)}</p>
                {transaction.note ? <p className="mt-2 text-sm text-slate-700">{transaction.note}</p> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
