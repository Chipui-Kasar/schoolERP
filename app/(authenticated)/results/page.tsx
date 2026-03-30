import { ExamForm } from "@/components/results/exam-form";
import { ResultEntryForm } from "@/components/results/result-entry-form";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { getResultsPageData } from "@/lib/services/results";

type ResultsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResultsPage({
  searchParams,
}: ResultsPageProps) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
    "student",
  ]);
  const resolvedSearchParams = await searchParams;
  const examId = resolvedSearchParams.examId?.toString();
  const pageData = await getResultsPageData(profile, examId);

  return (
    <div className="space-y-4">
      <PageHeader
        description="Create exams, enter marks, and surface report-card data through role-aware access controls."
        title="Exams & Results"
      />

      {pageData.mode === "manager" ? (
        <>
          <section className="grid gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <ExamForm classes={pageData.classes} />

            <div className="glass-panel rounded-[32px] p-5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                Select exam
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Choose an exam to load the class roster for result entry.
              </p>
              <form className="mt-4 flex gap-3">
                <Select defaultValue={pageData.selectedExam?.id ?? ""} name="examId">
                  <option value="">Select exam</option>
                  {pageData.exams.map((exam) => (
                    <option key={exam.id} value={exam.id}>
                      {exam.title} • {exam.classLabel}
                    </option>
                  ))}
                </Select>
                <button
                  className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
                  type="submit"
                >
                  Load
                </button>
              </form>
            </div>
          </section>

          {pageData.selectedExam ? (
            <ResultEntryForm exam={pageData.selectedExam} students={pageData.students} />
          ) : (
            <EmptyState
              description="Create an exam first, then choose it from the selector to start entering marks."
              title="No exam selected"
            />
          )}

          <section className="glass-panel rounded-[32px] p-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
              Existing results
            </h2>
            {pageData.results.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Student</th>
                      <th className="px-3 py-2">Subject</th>
                      <th className="px-3 py-2">Marks</th>
                      <th className="px-3 py-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageData.results.map((result) => (
                      <tr key={result.id} className="border-t border-[var(--border)]">
                        <td className="px-3 py-3 font-semibold text-slate-900">
                          {result.studentName}
                        </td>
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
                description="Result entries will appear here after marks are submitted."
                title="No results yet"
              />
            )}
          </section>
        </>
      ) : (
        <section className="glass-panel rounded-[32px] p-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
            Published report card entries
          </h2>
          {pageData.results.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Exam</th>
                    <th className="px-3 py-2">Subject</th>
                    <th className="px-3 py-2">Marks</th>
                    <th className="px-3 py-2">Grade</th>
                    <th className="px-3 py-2">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {pageData.results.map((result) => (
                    <tr key={result.id} className="border-t border-[var(--border)]">
                      <td className="px-3 py-3">{result.examTitle}</td>
                      <td className="px-3 py-3">{result.subjectName}</td>
                      <td className="px-3 py-3">
                        {result.marksObtained}/{result.maxMarks}
                      </td>
                      <td className="px-3 py-3">{result.grade ?? "Pending"}</td>
                      <td className="px-3 py-3">{result.remarks ?? "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              description="Your published exam performance will appear here after the school releases report-card entries."
              title="No results published"
            />
          )}
        </section>
      )}
    </div>
  );
}
