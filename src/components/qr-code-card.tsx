import { getWalletQrImageUrl, getWalletQrValue } from "@/lib/utils";

export function QrCodeCard({
  publicCode,
  appUrl,
  title = "Scan to open wallet"
}: {
  publicCode: string;
  appUrl?: string;
  title?: string;
}) {
  const qrUrl = getWalletQrImageUrl(publicCode, appUrl);
  const qrValue = getWalletQrValue(publicCode, appUrl);

  return (
    <div className="rounded-[28px] border border-blue-100 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(239,246,255,0.9))] px-4 py-4 text-center shadow-[0_20px_50px_-28px_rgba(37,99,235,0.28)]">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{title}</p>
      <div className="mx-auto mt-3 flex h-48 w-48 items-center justify-center overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-inner">
        <img src={qrUrl} alt={`QR code for wallet ${publicCode}`} className="h-full w-full object-cover" />
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">Scan from another device or use the fallback code below.</p>
      <p className="mt-2 break-all rounded-2xl bg-white/80 px-3 py-2 font-mono text-sm font-semibold text-slate-950">{qrValue}</p>
      <p className="mt-2 inline-flex rounded-full bg-blue-600 px-4 py-2 font-mono text-sm font-semibold text-white shadow-[0_12px_28px_-14px_rgba(37,99,235,0.8)]">{publicCode}</p>
    </div>
  );
}
