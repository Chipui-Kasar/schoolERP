import { saveResultsAction } from "@/app/actions/results";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import type { ExamRecord } from "@/lib/types";

interface ResultEntryFormProps {
  exam: ExamRecord;
  students: Array<{ id: string; name: string }>;
}

export function ResultEntryForm({ exam, students }: ResultEntryFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5">
        <CardTitle>Enter marks</CardTitle>
        <CardDescription className="mt-2">
          Submit a single subject at a time for {exam.title}. Leave a mark blank to skip that student.
        </CardDescription>
      </div>

      <form action={saveResultsAction} className="space-y-4">
        <input name="exam_id" type="hidden" value={exam.id} />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Subject</label>
            <Input name="subject_name" placeholder="Mathematics" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Max marks</label>
            <Input defaultValue={exam.maxMarks.toString()} min="1" name="max_marks" required type="number" />
          </div>
        </div>

        <div className="space-y-4">
          {students.map((student) => (
            <div
              key={student.id}
              className="rounded-[24px] border border-[var(--border)] bg-white/70 p-4"
            >
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_180px]">
                <div>
                  <p className="font-semibold text-slate-900">{student.name}</p>
                  <div className="mt-3">
                    <label className="text-sm font-semibold text-slate-700">Remarks</label>
                    <Textarea
                      className="mt-2 min-h-24"
                      name={`remarks_${student.id}`}
                      placeholder="Optional performance note"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Marks</label>
                  <Input
                    min="0"
                    name={`marks_${student.id}`}
                    placeholder="Enter score"
                    step="0.01"
                    type="number"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <SubmitButton size="lg">Save results</SubmitButton>
      </form>
    </Card>
  );
}
