import { redeemCreditsAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, SubmitButton, SuccessBanner, Textarea } from "@/components/ui";
import { requireBusinessMember } from "@/lib/auth";

export default async function RedeemPage({
  params,
  searchParams
}: {
  params: { businessId: string };
  searchParams: { error?: string; success?: string };
}) {
  await requireBusinessMember(params.businessId);

  return (
    <Card className="max-w-2xl space-y-4">
      <h2 className="text-lg font-semibold text-slate-950">Redeem credits</h2>
      <ErrorBanner message={searchParams.error} />
      <SuccessBanner message={searchParams.success} />
      <form action={redeemCreditsAction} className="space-y-4">
        <input type="hidden" name="businessId" value={params.businessId} />
        <Label>
          Wallet public code
          <Input name="publicCode" placeholder="TKXXXXXX" />
        </Label>
        <Label>
          Amount
          <Input name="amount" type="number" placeholder="1" />
        </Label>
        <Label>
          Note
          <Textarea name="note" placeholder="Optional booth or reason" />
        </Label>
        <SubmitButton>Redeem credits</SubmitButton>
      </form>
    </Card>
  );
}
