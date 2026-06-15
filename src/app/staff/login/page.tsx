import { loginStaffAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, PageShell, SectionTitle, SubmitButton, SuccessBanner } from "@/components/ui";

export default function StaffLoginPage({
  searchParams
}: {
  searchParams: { error?: string; success?: string };
}) {
  return (
    <PageShell>
      <div className="mx-auto w-full max-w-xl">
        <Card className="space-y-4">
          <SectionTitle title="Staff Login" subtitle="For staff, owners, and superadmins." />
          <ErrorBanner message={searchParams.error} />
          <SuccessBanner message={searchParams.success} />
          <form action={loginStaffAction} className="space-y-4">
            <Label>
              Phone number
              <Input name="phoneNumber" placeholder="+6590000002" />
            </Label>
            <Label>
              Password
              <Input name="password" type="password" placeholder="Your password" />
            </Label>
            <SubmitButton>Login to staff tools</SubmitButton>
          </form>
        </Card>
      </div>
    </PageShell>
  );
}
