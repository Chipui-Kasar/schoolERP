import { MetricCard } from "@/components/dashboard/metric-card";
import { AttendanceSheetForm } from "@/components/attendance/attendance-sheet-form";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { getAttendancePageData } from "@/lib/services/attendance";
import { formatDate, formatPercentage, toDateInputValue } from "@/lib/utils";

type AttendancePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AttendancePage({
  searchParams,
}: AttendancePageProps) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
    "student",
  ]);
  const resolvedSearchParams = await searchParams;
  const classId = resolvedSearchParams.classId?.toString();
  const selectedDate =
    resolvedSearchParams.date?.toString() ?? toDateInputValue();
  const pageData = await getAttendancePageData(profile, classId, selectedDate);

  return (
    <div className="space-y-4">
      <PageHeader
        description="Daily marking for teachers and admins, with personal attendance visibility for students."
        title="Attendance"
      />

      {pageData.mode === "student" ? (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            <MetricCard
              metric={{
                label: "Attendance rate",
                value: formatPercentage(pageData.metrics.attendanceRate),
                helpText: "Based on recent visible attendance entries.",
              }}
            />
            <MetricCard
              metric={{
                label: "Present / excused",
                value: `${pageData.metrics.presentCount}`,
                helpText: "Sessions counted as present, late, or excused.",
              }}
            />
            <MetricCard
              metric={{
                label: "Absent / late",
                value: `${pageData.metrics.absentCount + pageData.metrics.lateCount}`,
                helpText: "Combined absences and late marks.",
              }}
            />
          </section>

          <section className="glass-panel rounded-[32px] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
              Recent attendance log
            </h2>
            {pageData.recentEntries.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Date</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageData.recentEntries.map((entry) => (
                      <tr key={`${entry.date}-${entry.status}`} className="border-t border-[var(--border)]">
                        <td className="px-3 py-3">{formatDate(entry.date)}</td>
                        <td className="px-3 py-3 capitalize">{entry.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                description="Your daily attendance history will appear here after teachers begin marking the class register."
                title="No attendance records yet"
              />
            )}
          </section>
        </>
      ) : (
        <>
          <section className="glass-panel rounded-[32px] p-5">
            <form className="grid gap-4 md:grid-cols-[1fr_220px_160px]">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Class</label>
                <Select defaultValue={pageData.selectedClassId ?? ""} name="classId">
                  <option value="">Select class</option>
                  {pageData.classes.map((classroom) => (
                    <option key={classroom.id} value={classroom.id}>
                      {classroom.name} {classroom.section} • {classroom.academicYear}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Date</label>
                <input
                  className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 text-sm outline-none"
                  defaultValue={pageData.selectedDate}
                  name="date"
                  type="date"
                />
              </div>
              <div className="flex items-end">
                <button
                  className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
                  type="submit"
                >
                  Load roster
                </button>
              </div>
            </form>
          </section>

          {pageData.selectedClassId ? (
            <AttendanceSheetForm
              attendanceDate={pageData.selectedDate}
              classId={pageData.selectedClassId}
              rows={pageData.sheet}
            />
          ) : (
            <EmptyState
              description="Choose a class and date to load the roster for attendance entry."
              title="Pick a class to begin"
            />
          )}

          <section className="glass-panel rounded-[32px] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
              Last 30 days report
            </h2>
            {pageData.reports.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Student</th>
                      <th className="px-3 py-2">Present</th>
                      <th className="px-3 py-2">Absent</th>
                      <th className="px-3 py-2">Late</th>
                      <th className="px-3 py-2">Excused</th>
                      <th className="px-3 py-2">Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageData.reports.map((report) => (
                      <tr key={report.studentId} className="border-t border-[var(--border)]">
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {report.studentName}
                        </td>
                        <td className="px-3 py-3">{report.presentCount}</td>
                        <td className="px-3 py-3">{report.absentCount}</td>
                        <td className="px-3 py-3">{report.lateCount}</td>
                        <td className="px-3 py-3">{report.excusedCount}</td>
                        <td className="px-3 py-3">
                          {formatPercentage(report.attendanceRate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                description="Reports will populate after attendance has been marked for the selected class."
                title="No report data yet"
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
