import { createExamAction } from "@/app/actions/results";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ClassOption } from "@/lib/types";
import { getClassLabel } from "@/lib/services/shared";
import { toDateInputValue } from "@/lib/utils";

interface ExamFormProps {
  classes: ClassOption[];
}

export function ExamForm({ classes }: ExamFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5">
        <CardTitle>Create exam</CardTitle>
        <CardDescription className="mt-2">
          Schedule a class-level assessment before entering subject marks.
        </CardDescription>
      </div>

      <form action={createExamAction} className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Exam title</label>
          <Input name="title" placeholder="Mid Term Assessment" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Term</label>
          <Input name="term" placeholder="Term 1" required />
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
          <label className="text-sm font-semibold text-slate-700">Exam date</label>
          <Input defaultValue={toDateInputValue()} name="exam_date" required type="date" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Max marks</label>
          <Input defaultValue="100" min="1" name="max_marks" required type="number" />
        </div>
        <div className="lg:col-span-2">
          <SubmitButton size="lg">Create exam</SubmitButton>
        </div>
      </form>
    </Card>
  );
}
