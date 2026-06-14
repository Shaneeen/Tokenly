import { adjustCreditsAction, refundCreditsAction } from "@/app/actions";
import { BusinessRole } from "@prisma/client";
import { Card, ErrorBanner, Input, Label, SubmitButton, SuccessBanner, Textarea } from "@/components/ui";
import { requireBusinessRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdjustmentsPage({
  params,
  searchParams
}: {
  params: { businessId: string };
  searchParams: { error?: string; success?: string };
}) {
  await requireBusinessRole(params.businessId, [BusinessRole.OWNER, BusinessRole.MANAGER]);
  const wallets = await prisma.wallet.findMany({
    where: { businessId: params.businessId },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 20
  });

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Refund credits</h2>
        <ErrorBanner message={searchParams.error} />
        <SuccessBanner message={searchParams.success} />
        <form action={refundCreditsAction} className="space-y-4">
          <input type="hidden" name="businessId" value={params.businessId} />
          <Label>
            Wallet
            <select
              name="walletId"
              className="min-h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none"
              required
            >
              <option value="">Select a wallet</option>
              {wallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {(wallet.user.name || wallet.user.phoneNumber) + ` (${wallet.publicCode})`}
                </option>
              ))}
            </select>
          </Label>
          <Label>
            Refund amount
            <Input name="amount" type="number" placeholder="3" />
          </Label>
          <Label>
            Note
            <Textarea name="note" placeholder="Why this refund is needed" />
          </Label>
          <SubmitButton>Issue refund credits</SubmitButton>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Manual adjustment</h2>
        <form action={adjustCreditsAction} className="space-y-4">
          <input type="hidden" name="businessId" value={params.businessId} />
          <Label>
            Wallet
            <select
              name="walletId"
              className="min-h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none"
              required
            >
              <option value="">Select a wallet</option>
              {wallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {(wallet.user.name || wallet.user.phoneNumber) + ` (${wallet.publicCode})`}
                </option>
              ))}
            </select>
          </Label>
          <Label>
            Adjustment amount
            <Input name="amount" type="number" placeholder="-2 or 5" />
          </Label>
          <Label>
            Note
            <Textarea name="note" placeholder="Reason for manual adjustment" />
          </Label>
          <SubmitButton>Save adjustment</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
