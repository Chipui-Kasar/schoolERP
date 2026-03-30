import { createFeeAction } from "@/app/actions/fees";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ClassOption } from "@/lib/types";
import { getClassLabel } from "@/lib/services/shared";
import { toDateInputValue } from "@/lib/utils";

interface FeeAssignmentFormProps {
  classes: ClassOption[];
  students: Array<{ id: string; name: string; classId: string }>;
}

export function FeeAssignmentForm({
  classes,
  students,
}: FeeAssignmentFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5">
        <CardTitle>Create fee charge</CardTitle>
        <CardDescription className="mt-2">
          Leave the student field blank to assign the charge to every student in the chosen class.
        </CardDescription>
      </div>

      <form action={createFeeAction} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Fee title</label>
          <Input name="title" placeholder="Term 1 tuition" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Amount</label>
          <Input min="0" name="amount" required step="0.01" type="number" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Academic year</label>
          <Input defaultValue="2026-2027" name="academic_year" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Due date</label>
          <Input defaultValue={toDateInputValue()} name="due_date" required type="date" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Class</label>
          <Select defaultValue={classes[0]?.id ?? ""} name="class_id" required>
            <option value="">Select class</option>
            {classes.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {getClassLabel(classroom)}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Student (optional)</label>
          <Select defaultValue="" name="student_id">
            <option value="">Whole class</option>
            {students.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="lg:col-span-2">
          <SubmitButton size="lg">Create fee charge</SubmitButton>
        </div>
      </form>
    </Card>
  );
}
