import { addCreditsAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, SubmitButton, SuccessBanner, Textarea } from "@/components/ui";
import { requireBusinessMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AddCreditsPage({
  params,
  searchParams
}: {
  params: { businessId: string };
  searchParams: { error?: string; success?: string };
}) {
  await requireBusinessMember(params.businessId);
  const wallets = await prisma.wallet.findMany({
    where: { businessId: params.businessId },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 20
  });

  return (
    <Card className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-950">Add credits</h2>
      <ErrorBanner message={searchParams.error} />
      <SuccessBanner message={searchParams.success} />
      <form action={addCreditsAction} className="grid gap-4 md:grid-cols-2">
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
          Amount
          <Input name="amount" type="number" placeholder="10" />
        </Label>
        <div className="md:col-span-2">
          <Label>
            Note
            <Textarea name="note" placeholder="Cash top-up or PayNow top-up" />
          </Label>
        </div>
        <SubmitButton>Add credits</SubmitButton>
      </form>
    </Card>
  );
}
