import Link from "next/link";
import { deleteStudentAction } from "@/app/actions/students";
import { StudentForm } from "@/components/students/student-form";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { canManageStudents } from "@/lib/permissions";
import { getStudentsPageData } from "@/lib/services/students";

type StudentsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function StudentsPage({
  searchParams,
}: StudentsPageProps) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
  ]);
  const resolvedSearchParams = await searchParams;
  const editId = resolvedSearchParams.edit?.toString();
  const pageData = await getStudentsPageData(profile, editId);
  const canManage = canManageStudents(profile);

  return (
    <div className="space-y-4">
      <PageHeader
        description="Admissions, guardian contacts, and section allocation stay scoped to the active school tenant."
        title="Student Management"
      />

      {canManage ? (
        <StudentForm
          classes={pageData.classes}
          selectedStudent={pageData.selectedStudent}
        />
      ) : null}

      <section className="glass-panel rounded-[32px] p-5">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
              Student directory
            </h2>
            <p className="text-sm text-slate-600">
              {pageData.students.length} student records visible for your role.
            </p>
          </div>
        </div>

        {pageData.students.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="px-3 py-2">Student</th>
                  <th className="px-3 py-2">Admission</th>
                  <th className="px-3 py-2">Class</th>
                  <th className="px-3 py-2">Guardian</th>
                  <th className="px-3 py-2">Contact</th>
                  {canManage ? <th className="px-3 py-2 text-right">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {pageData.students.map((student) => (
                  <tr key={student.id} className="border-t border-[var(--border)]">
                    <td className="px-3 py-4">
                      <div>
                        <p className="font-semibold text-slate-900">{student.fullName}</p>
                        <p className="text-slate-500">
                          {student.active ? "Active" : "Inactive"}
                        </p>
                      </div>
                    </td>
                    <td className="px-3 py-4">{student.admissionNo}</td>
                    <td className="px-3 py-4">
                      {student.className} {student.section}
                      <div className="text-slate-500">{student.academicYear}</div>
                    </td>
                    <td className="px-3 py-4">{student.parentName}</td>
                    <td className="px-3 py-4">
                      <div>{student.parentPhone ?? "N/A"}</div>
                      <div className="text-slate-500">{student.parentEmail ?? "N/A"}</div>
                    </td>
                    {canManage ? (
                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          <Link href={`/students?edit=${student.id}`}>
                            <Button size="sm" variant="secondary">
                              Edit
                            </Button>
                          </Link>
                          <form action={deleteStudentAction}>
                            <input
                              name="student_id"
                              type="hidden"
                              value={student.id}
                            />
                            <Button size="sm" variant="danger">
                              Delete
                            </Button>
                          </form>
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            description="Start by creating a class and adding student admissions, or assign this teacher to classes so records become visible here."
            title="No students available"
          />
        )}
      </section>
    </div>
  );
}
