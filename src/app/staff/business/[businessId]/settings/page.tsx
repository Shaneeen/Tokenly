import { BusinessRole } from "@prisma/client";
import { addBusinessMemberAction } from "@/app/actions";
import { Card, ErrorBanner, Input, Label, SubmitButton, SuccessBanner } from "@/components/ui";
import { requireBusinessRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function SettingsPage({
  params,
  searchParams
}: {
  params: { businessId: string };
  searchParams: { error?: string; success?: string };
}) {
  await requireBusinessRole(params.businessId, [BusinessRole.OWNER]);
  const members = await prisma.businessMember.findMany({
    where: { businessId: params.businessId },
    include: { user: true },
    orderBy: { createdAt: "asc" }
  });

  return (
    <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Add or update staff member</h2>
        <ErrorBanner message={searchParams.error} />
        <SuccessBanner message={searchParams.success} />
        <form action={addBusinessMemberAction} className="space-y-4">
          <input type="hidden" name="businessId" value={params.businessId} />
          <Label>
            Phone number
            <Input name="phoneNumber" placeholder="+6590000002" />
          </Label>
          <Label>
            Role
            <select
              name="role"
              className="min-h-12 w-full rounded-2xl border border-slate-300 bg-white px-4 text-sm outline-none"
              required
            >
              {[BusinessRole.OWNER, BusinessRole.STAFF].map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </Label>
          <SubmitButton>Save member</SubmitButton>
        </form>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-950">Current team</h2>
        <div className="space-y-3">
          {members.map((member) => (
            <div key={member.id} className="rounded-2xl border border-slate-200 px-4 py-3">
              <p className="font-semibold text-slate-950">{member.user.name || member.user.phoneNumber}</p>
              <p className="text-sm text-slate-600">{member.user.phoneNumber}</p>
              <p className="text-sm text-slate-600">Role: {member.role}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
