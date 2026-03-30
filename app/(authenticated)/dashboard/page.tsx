import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { MetricCard } from "@/components/dashboard/metric-card";
import { TrendChart } from "@/components/dashboard/trend-chart";
import { AnnouncementFeed } from "@/components/announcements/announcement-feed";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import {
  getDashboardData,
  resolveDashboardRange,
} from "@/lib/services/dashboard";
import { formatCurrency, formatDate } from "@/lib/utils";

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const profile = await requireAuthenticatedProfile();
  const resolvedSearchParams = await searchParams;
  const range = resolveDashboardRange(resolvedSearchParams.range?.toString());
  const dashboard = await getDashboardData(profile, range);

  return (
    <div className="space-y-4">
      <PageHeader
        action={<DashboardFilters range={range} />}
        description="Operational insights, fee trends, attendance movement, and role-specific context in one tenant-aware dashboard."
        title="Dashboard"
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {dashboard.metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      {dashboard.variant === "admin" ? (
        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(340px,0.8fr)]">
          <div className="glass-panel rounded-[32px] p-5">
            <div className="mb-4">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                Trend overview
              </h2>
              <p className="text-sm text-slate-600">
                Attendance, collections, and admissions for the selected reporting range.
              </p>
            </div>

            {dashboard.trends.length ? (
              <TrendChart data={dashboard.trends} />
            ) : (
              <EmptyState
                description="Once attendance, payments, and student registrations start flowing, the trend view will populate automatically."
                title="No trend data yet"
              />
            )}
          </div>

          <AnnouncementFeed
            initialAnnouncements={dashboard.announcements}
            schoolId={profile.schoolId}
            title="School pulse"
          />
        </section>
      ) : null}

      {dashboard.variant === "teacher" ? (
        <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
          <div className="glass-panel rounded-[32px] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
              Assigned classes
            </h2>
            <div className="mt-4 grid gap-3">
              {dashboard.classes.length ? (
                dashboard.classes.map((classroom) => (
                  <div
                    key={classroom.id}
                    className="rounded-[24px] border border-[var(--border)] bg-white/70 p-4"
                  >
                    <p className="text-lg font-semibold text-slate-900">
                      {classroom.name} {classroom.section}
                    </p>
                    <p className="text-sm text-slate-600">
                      Academic year {classroom.academicYear}
                    </p>
                  </div>
                ))
              ) : (
                <EmptyState
                  description="Attach this teacher to one or more classes to unlock attendance and results workflows."
                  title="No classes assigned"
                />
              )}
            </div>
          </div>

          <AnnouncementFeed
            initialAnnouncements={dashboard.announcements}
            schoolId={profile.schoolId}
            title="Latest announcements"
          />
        </section>
      ) : null}

      {dashboard.variant === "student" ? (
        <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)]">
          <div className="space-y-4">
            <div className="glass-panel rounded-[32px] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                Upcoming fees
              </h2>
              {dashboard.upcomingFees.length ? (
                <div className="mt-4 space-y-3">
                  {dashboard.upcomingFees.map((fee) => (
                    <div
                      key={fee.id}
                      className="rounded-[24px] border border-[var(--border)] bg-white/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold text-slate-900">
                            {fee.title}
                          </p>
                          <p className="text-sm text-slate-600">
                            Due {formatDate(fee.dueDate)}
                          </p>
                        </div>
                        <p className="text-lg font-semibold text-[var(--accent-strong)]">
                          {formatCurrency(fee.amount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  description="Your fee tracker will appear here once the finance team assigns charges."
                  title="No fee records"
                />
              )}
            </div>

            <div className="glass-panel rounded-[32px] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                Latest results
              </h2>
              {dashboard.latestResults.length ? (
                <div className="mt-4 overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Exam</th>
                        <th className="px-3 py-2">Subject</th>
                        <th className="px-3 py-2">Marks</th>
                        <th className="px-3 py-2">Grade</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.latestResults.map((result) => (
                        <tr key={result.id} className="border-t border-[var(--border)]">
                          <td className="px-3 py-3">{result.examTitle}</td>
                          <td className="px-3 py-3">{result.subjectName}</td>
                          <td className="px-3 py-3">
                            {result.marksObtained}/{result.maxMarks}
                          </td>
                          <td className="px-3 py-3">{result.grade ?? "Pending"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyState
                  description="Published report-card entries will surface here as soon as they are entered."
                  title="No published results"
                />
              )}
            </div>
          </div>

          <AnnouncementFeed
            initialAnnouncements={dashboard.announcements}
            schoolId={profile.schoolId}
            title="Latest announcements"
          />
        </section>
      ) : null}
    </div>
  );
}
