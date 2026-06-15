import Link from "next/link";
import { Card, PageShell, SectionTitle } from "@/components/ui";
import { requireSuperAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatSignedCredits, formatTransactionType } from "@/lib/utils";

export default async function SuperAdminPage() {
  await requireSuperAdmin();

  const [businesses, staffUsers, customers, recentTransactions] = await Promise.all([
    prisma.business.findMany({
      include: {
        owner: true,
        _count: {
          select: {
            wallets: true,
            members: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.user.findMany({
      where: {
        OR: [
          { isSuperAdmin: true },
          { memberships: { some: {} } }
        ]
      },
      include: {
        memberships: {
          include: {
            business: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    }),
    prisma.user.findMany({
      where: {
        memberships: { none: {} },
        isSuperAdmin: false
      },
      include: {
        wallets: {
          include: {
            business: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 20
    }),
    prisma.walletTransaction.findMany({
      include: {
        actorUser: true,
        wallet: {
          include: {
            user: true
          }
        },
        business: true
      },
      orderBy: { createdAt: "desc" },
      take: 20
    })
  ]);

  return (
    <PageShell>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SectionTitle title="Superadmin console" subtitle="Global visibility across businesses, staff, customers, and wallet activity." />
          <Link
            href="/staff/dashboard"
            className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back to staff dashboard
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <p className="text-sm text-slate-500">Businesses</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{businesses.length}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Staff-side accounts</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{staffUsers.length}</p>
          </Card>
          <Card>
            <p className="text-sm text-slate-500">Customer accounts</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{customers.length}</p>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-950">Businesses</h2>
            <div className="space-y-3">
              {businesses.map((business) => (
                <div key={business.id} className="rounded-2xl border border-slate-200 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-950">{business.name}</p>
                    <Link href={`/staff/business/${business.id}`} className="text-sm font-medium text-brand-700">
                      Open
                    </Link>
                  </div>
                  <p className="text-sm text-slate-600">
                    Owner: {business.owner.name || business.owner.phoneNumber}
                  </p>
                  <p className="text-sm text-slate-600">
                    Staff members: {business._count.members} | Wallets: {business._count.wallets}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-950">Staff and superadmins</h2>
            <div className="space-y-3">
              {staffUsers.map((user) => (
                <div key={user.id} className="rounded-2xl border border-slate-200 px-4 py-3">
                  <p className="font-semibold text-slate-950">{user.name || user.phoneNumber}</p>
                  <p className="text-sm text-slate-600">{user.phoneNumber}</p>
                  <p className="text-sm text-slate-600">
                    Access: {user.isSuperAdmin ? "SUPERADMIN" : user.memberships.map((membership) => `${membership.business.name} (${membership.role})`).join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-950">Customers</h2>
            <div className="space-y-3">
              {customers.map((customer) => (
                <div key={customer.id} className="rounded-2xl border border-slate-200 px-4 py-3">
                  <p className="font-semibold text-slate-950">{customer.name || customer.phoneNumber}</p>
                  <p className="text-sm text-slate-600">{customer.phoneNumber}</p>
                  <p className="text-sm text-slate-600">
                    Wallets: {customer.wallets.map((wallet) => `${wallet.business.name}`).join(", ") || "None"}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-950">Recent wallet activity</h2>
            <div className="space-y-3">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="rounded-2xl border border-slate-200 px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-950">{formatTransactionType(transaction.type)}</p>
                    <p className={transaction.amount > 0 ? "font-semibold text-brand-700" : "font-semibold text-orange-600"}>
                      {formatSignedCredits(transaction.amount)}
                    </p>
                  </div>
                  <p className="text-sm text-slate-600">
                    Customer: {transaction.wallet.user.name || transaction.wallet.user.phoneNumber}
                  </p>
                  <p className="text-sm text-slate-600">Business: {transaction.business.name}</p>
                  <p className="text-sm text-slate-600">
                    Processed by: {transaction.actorUser?.name || transaction.actorUser?.phoneNumber || "System"}
                  </p>
                  <p className="text-sm text-slate-600">{formatDateTime(transaction.createdAt)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
