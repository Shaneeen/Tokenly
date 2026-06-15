import { redeemCreditsAction } from "@/app/actions";
import { QrScanner } from "@/components/qr-scanner";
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
      <p className="text-sm text-slate-600">
        Scan the customer QR code with your camera or paste the fallback wallet code manually.
      </p>
      <ErrorBanner message={searchParams.error} />
      <SuccessBanner message={searchParams.success} />
      <form action={redeemCreditsAction} className="space-y-4">
        <input type="hidden" name="businessId" value={params.businessId} />
        <QrScanner inputId="redeem-public-code" />
        <Label>
          Wallet QR or fallback code
          <Input id="redeem-public-code" name="publicCode" placeholder="TKXXXXXX" />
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
