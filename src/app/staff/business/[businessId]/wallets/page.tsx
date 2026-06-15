import { getOrCreateWalletAction } from "@/app/actions";
import { QrCodeCard } from "@/components/qr-code-card";
import { Card, ErrorBanner, Input, Label, SubmitButton, SuccessBanner } from "@/components/ui";
import { requireBusinessMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function WalletLookupPage({
  params,
  searchParams
}: {
  params: { businessId: string };
  searchParams: { error?: string; success?: string; wallet?: string };
}) {
  await requireBusinessMember(params.businessId);
  const selectedWallet = searchParams.wallet
    ? await prisma.wallet.findUnique({
        where: { publicCode: searchParams.wallet },
        include: { user: true, business: true }
      })
    : null;

  return (
    <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Create or find wallet</h2>
        <ErrorBanner message={searchParams.error} />
        <SuccessBanner message={searchParams.success} />
        <form action={getOrCreateWalletAction} className="space-y-4">
          <input type="hidden" name="businessId" value={params.businessId} />
          <Label>
            Customer phone number
            <Input name="customerPhoneNumber" placeholder="+6590000003" />
          </Label>
          <SubmitButton>Create or fetch wallet</SubmitButton>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Wallet result</h2>
        {selectedWallet ? (
          <div className="space-y-4 text-sm text-slate-700">
            <div className="space-y-2">
              <p className="font-semibold text-slate-950">
                {selectedWallet.user.name || selectedWallet.user.phoneNumber}
              </p>
              <p>Phone: {selectedWallet.user.phoneNumber}</p>
              <p>Current balance: {selectedWallet.balance} credits</p>
            </div>
            <QrCodeCard publicCode={selectedWallet.publicCode} appUrl={process.env.NEXT_PUBLIC_APP_URL} title="Customer scan QR" />
          </div>
        ) : (
          <p className="text-sm text-slate-600">Search for a customer to fetch or create a wallet, then show them the QR code for scanning.</p>
        )}
      </Card>
    </div>
  );
}
