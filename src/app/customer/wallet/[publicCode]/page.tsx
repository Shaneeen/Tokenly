import { redirect } from "next/navigation";
import { Card, PageShell, SectionTitle } from "@/components/ui";
import { QrCodeCard } from "@/components/qr-code-card";
import { requireUser } from "@/lib/auth";
import { getWalletForCustomer } from "@/lib/data";
import { formatCredits, formatDateTime, formatSignedCredits, formatTransactionType } from "@/lib/utils";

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

        <Card className="overflow-hidden bg-[linear-gradient(145deg,#0f172a_0%,#1d4ed8_48%,#38bdf8_100%)] text-white">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-blue-100/80">Current balance</p>
              <p className="text-4xl font-bold text-white">{formatCredits(wallet.balance)}</p>
              <p className="max-w-md text-sm leading-6 text-blue-50/88">
                Show this QR at the counter so staff can scan and redeem without typing your wallet code.
              </p>
            </div>
            <QrCodeCard publicCode={wallet.publicCode} appUrl={process.env.NEXT_PUBLIC_APP_URL} title="Scan for wallet" />
          </div>
        </Card>

        <Card className="space-y-4 border-blue-100">
          <h2 className="text-lg font-semibold text-slate-950">Transaction history</h2>
          <div className="space-y-3">
            {wallet.transactions.map((transaction) => (
              <div key={transaction.id} className="rounded-3xl border border-blue-100 bg-blue-50/45 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-slate-950">{formatTransactionType(transaction.type)}</p>
                  <p className={transaction.amount > 0 ? "font-semibold text-brand-700" : "font-semibold text-orange-600"}>
                    {formatSignedCredits(transaction.amount)}
                  </p>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Balance after: {formatCredits(transaction.balanceAfter)}
                </p>
                <p className="text-sm text-slate-600">
                  Processed by: {transaction.actorUser?.name || transaction.actorUser?.phoneNumber || "System"}
                </p>
                <p className="text-sm text-slate-600">{formatDateTime(transaction.createdAt)}</p>
                {transaction.note ? <p className="mt-2 rounded-2xl bg-white/80 px-3 py-2 text-sm text-slate-700">{transaction.note}</p> : null}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
