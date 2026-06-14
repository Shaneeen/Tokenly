import { loginCustomerAction, registerCustomerAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, PageShell, SectionTitle, SubmitButton, SuccessBanner } from "@/components/ui";

export default function CustomerAuthPage({
  searchParams
}: {
  searchParams: { error?: string; success?: string };
}) {
  const errorMessage =
    searchParams.error?.includes("Missing required environment variable: DATABASE_URL")
      ? "App setup is incomplete: DATABASE_URL is missing. Add it to your .env file and restart the server."
      : searchParams.error;

  return (
    <PageShell>
      <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <SectionTitle title="Customer Login" subtitle="Access your wallets across businesses." />
          <ErrorBanner message={errorMessage} />
          <SuccessBanner message={searchParams.success} />
          <form action={loginCustomerAction} className="space-y-4">
            <Label>
              Phone number
              <Input name="phoneNumber" placeholder="+6590000003" />
            </Label>
            <Label>
              Password
              <Input name="password" type="password" placeholder="Your password" />
            </Label>
            <SubmitButton>Sign in</SubmitButton>
          </form>
        </Card>

        <Card className="space-y-4">
          <SectionTitle title="Create account" subtitle="Register a customer account with your phone number." />
          <form action={registerCustomerAction} className="space-y-4">
            <Label>
              Name
              <Input name="name" placeholder="Optional display name" required={false} />
            </Label>
            <Label>
              Phone number
              <Input name="phoneNumber" placeholder="+6591234567" />
            </Label>
            <Label>
              Password
              <Input name="password" type="password" placeholder="Minimum 8 characters" />
            </Label>
            <SubmitButton>Create customer account</SubmitButton>
          </form>
        </Card>
      </div>
    </PageShell>
  );
}
