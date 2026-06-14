import { ButtonLink, Card, PageShell } from "@/components/ui";

export default function HomePage() {
  return (
    <PageShell>
      <div className="grid flex-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="flex flex-col justify-between bg-slate-950 text-white">
          <div className="space-y-6">
            <div className="inline-flex w-fit rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/80">
              Tokenly
            </div>
            <div className="space-y-4">
              <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
                A simple carnival credit wallet for events, fairs, and pop-up businesses.
              </h1>
              <p className="max-w-xl text-base text-slate-300">
                Replace paper coupons with customer wallets, staff redemption, and auditable balance changes.
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <ButtonLink href="/customer/auth">Customer Login</ButtonLink>
            <ButtonLink href="/staff/login" variant="secondary">
              Staff Login
            </ButtonLink>
          </div>
        </Card>

        <div className="grid gap-4">
          <Card>
            <h2 className="text-lg font-semibold text-slate-950">What this MVP does</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>Customers log in with phone number and password.</li>
              <li>Staff add and redeem credits with server-side validation.</li>
              <li>Owners manage staff and businesses.</li>
              <li>Every balance change creates a transaction trail.</li>
            </ul>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold text-slate-950">Security model</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>Wallet balances are mutated only through server actions.</li>
              <li>Passwords are hashed with bcrypt.</li>
              <li>Sessions use signed HTTP-only cookies.</li>
              <li>Role checks run before every staff mutation.</li>
            </ul>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
