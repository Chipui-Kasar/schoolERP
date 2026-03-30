import { submitAttendanceAction } from "@/app/actions/attendance";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import type { AttendanceSheetRow } from "@/lib/types";

interface AttendanceSheetFormProps {
  classId: string;
  attendanceDate: string;
  rows: AttendanceSheetRow[];
}

const statusOptions = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
] as const;

export function AttendanceSheetForm({
  classId,
  attendanceDate,
  rows,
}: AttendanceSheetFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5">
        <CardTitle>Mark daily attendance</CardTitle>
        <CardDescription className="mt-2">
          One submission updates the entire class roster for the selected date.
        </CardDescription>
      </div>

      <form action={submitAttendanceAction} className="space-y-4">
        <input name="class_id" type="hidden" value={classId} />
        <input name="attendance_date" type="hidden" value={attendanceDate} />

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="px-3 py-2">Student</th>
                <th className="px-3 py-2">Admission no.</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.studentId} className="border-t border-[var(--border)]">
                  <td className="px-3 py-3 font-semibold text-slate-900">
                    {row.studentName}
                  </td>
                  <td className="px-3 py-3">{row.admissionNo}</td>
                  <td className="px-3 py-3">
                    <Select
                      defaultValue={row.status}
                      name={`status_${row.studentId}`}
                    >
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Shared remark</label>
          <Textarea
            name="remarks"
            placeholder="Optional note for the day, such as assembly or medical leave context."
          />
        </div>

        <SubmitButton size="lg">Save attendance</SubmitButton>
      </form>
    </Card>
  );
}
