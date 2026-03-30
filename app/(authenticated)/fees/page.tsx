import { MetricCard } from "@/components/dashboard/metric-card";
import { FeeAssignmentForm } from "@/components/fees/fee-assignment-form";
import { PaymentForm } from "@/components/fees/payment-form";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { getFeesPageData } from "@/lib/services/fees";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function FeesPage() {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "student",
  ]);
  const pageData = await getFeesPageData(profile);

  return (
    <div className="space-y-4">
      <PageHeader
        description="Class fee structures, payment capture, and due visibility stay scoped to the current tenant."
        title="Fees & Payments"
      />

      {pageData.mode === "manager" ? (
        <>
          <section className="grid gap-4 xl:grid-cols-2">
            <FeeAssignmentForm classes={pageData.classes} students={pageData.students} />
            <PaymentForm fees={pageData.fees} />
          </section>

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
            <div className="glass-panel rounded-[32px] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                Fee tracker
              </h2>
              {pageData.fees.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Student</th>
                        <th className="px-3 py-2">Fee</th>
                        <th className="px-3 py-2">Due</th>
                        <th className="px-3 py-2">Paid</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageData.fees.map((fee) => (
                        <tr key={fee.id} className="border-t border-[var(--border)]">
                          <td className="px-3 py-3">
                            <div className="font-semibold text-slate-900">
                              {fee.studentName}
                            </div>
                            <div className="text-slate-500">{fee.className}</div>
                          </td>
                          <td className="px-3 py-3">{fee.title}</td>
                          <td className="px-3 py-3">
                            {formatCurrency(fee.dueAmount)}{" "}
                            <span className="text-slate-500">
                              by {formatDate(fee.dueDate)}
                            </span>
                          </td>
                          <td className="px-3 py-3">{formatCurrency(fee.paidAmount)}</td>
                          <td className="px-3 py-3 capitalize">{fee.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  description="Create a fee charge to begin tracking collections and overdue balances."
                  title="No fee records yet"
                />
              )}
            </div>

            <div className="glass-panel rounded-[32px] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                Recent payments
              </h2>
              {pageData.payments.length ? (
                <div className="mt-4 space-y-3">
                  {pageData.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="rounded-[24px] border border-[var(--border)] bg-white/70 p-4"
                    >
                      <p className="text-lg font-semibold text-slate-900">
                        {formatCurrency(payment.amount)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {payment.method.toUpperCase()} • {formatDate(payment.paidOn)}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        Ref: {payment.referenceNo ?? "N/A"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  description="Payment receipts will appear here once collections start."
                  title="No payments recorded"
                />
              )}
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <MetricCard
              metric={{
                label: "Outstanding fees",
                value: formatCurrency(
                  pageData.fees.reduce((total, fee) => total + fee.dueAmount, 0),
                ),
                helpText: "Current unpaid balance assigned to this student.",
              }}
            />
            <MetricCard
              metric={{
                label: "Payments made",
                value: formatCurrency(
                  pageData.payments.reduce((total, payment) => total + payment.amount, 0),
                ),
                helpText: "Recent recorded payments.",
              }}
            />
            <MetricCard
              metric={{
                label: "Fee items",
                value: `${pageData.fees.length}`,
                helpText: "Assigned fee records visible to this student.",
              }}
            />
          </section>

          <section className="glass-panel rounded-[32px] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
              Your fee ledger
            </h2>
            {pageData.fees.length ? (
              <div className="mt-4 space-y-3">
                {pageData.fees.map((fee) => (
                  <div
                    key={fee.id}
                    className="rounded-[24px] border border-[var(--border)] bg-white/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold text-slate-900">{fee.title}</p>
                        <p className="text-sm text-slate-500">
                          Due {formatDate(fee.dueDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-[var(--accent-strong)]">
                          {formatCurrency(fee.dueAmount)}
                        </p>
                        <p className="text-sm capitalize text-slate-500">{fee.status}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                description="Any upcoming or overdue fee items will appear here automatically."
                title="No fee items"
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
