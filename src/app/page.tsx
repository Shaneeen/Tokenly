import { ButtonLink, Card, PageShell } from "@/components/ui";

export default function HomePage() {
  return (
    <PageShell>
      <div className="grid flex-1 gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="relative flex flex-col justify-between overflow-hidden bg-[linear-gradient(145deg,#0f172a_0%,#0f3b82_45%,#0ea5e9_100%)] text-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(56,189,248,0.22),transparent_26%)]" />
          <div className="relative space-y-8">
            <div className="inline-flex w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/85 backdrop-blur">
              Tokenly
            </div>
            <div className="space-y-5">
              <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
                A mobile-first credit wallet for fast-moving events and booths.
              </h1>
              <p className="max-w-xl text-base leading-7 text-blue-50/92">
                Replace punch cards with a scan-ready wallet, live balances, and an audit trail staff can trust during peak rush.
              </p>
            </div>
            <div className="grid max-w-xl gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Scan speed</p>
                <p className="mt-2 text-2xl font-bold">1 tap</p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Balance</p>
                <p className="mt-2 text-2xl font-bold">Live</p>
              </div>
              <div className="rounded-3xl border border-white/15 bg-white/10 px-4 py-4 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Audit trail</p>
                <p className="mt-2 text-2xl font-bold">Clear</p>
              </div>
            </div>
          </div>
          <div className="relative mt-8 grid gap-3 sm:grid-cols-2">
            <ButtonLink href="/customer/auth">Customer Login</ButtonLink>
            <ButtonLink href="/staff/login" variant="secondary">
              Staff Login
            </ButtonLink>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card className="bg-white/92">
            <h2 className="text-lg font-semibold text-slate-950">Built like a wallet app</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>Big balance surfaces for customers.</li>
              <li>Fast scan and redeem flow for event staff.</li>
              <li>Blue-led contrast system tuned for outdoor mobile use.</li>
              <li>Transaction history that stays readable on small screens.</li>
            </ul>
          </Card>
          <Card className="bg-[linear-gradient(180deg,rgba(239,246,255,0.96),rgba(255,255,255,0.95))]">
            <h2 className="text-lg font-semibold text-slate-950">Operationally safe</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>Server-only wallet mutations with transaction records.</li>
              <li>Signed sessions and hashed passwords.</li>
              <li>Role checks before every staff-side action.</li>
              <li>Negative balance protection at app and database level.</li>
            </ul>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
