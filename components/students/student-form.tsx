import Link from "next/link";
import { saveStudentAction } from "@/app/actions/students";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import type { ClassOption, StudentRecord } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface StudentFormProps {
  classes: ClassOption[];
  selectedStudent: StudentRecord | null;
}

export function StudentForm({
  classes,
  selectedStudent,
}: StudentFormProps) {
  return (
    <Card className="rounded-[32px]">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <CardTitle>{selectedStudent ? "Update student" : "Add new student"}</CardTitle>
          <CardDescription className="mt-2">
            Maintain admissions, class allocation, and guardian contact details.
          </CardDescription>
        </div>
        {selectedStudent ? (
          <Link href="/students">
            <Button variant="secondary">Clear selection</Button>
          </Link>
        ) : null}
      </div>

      <form action={saveStudentAction} className="grid gap-4 lg:grid-cols-2">
        <input
          name="student_id"
          type="hidden"
          value={selectedStudent?.id ?? ""}
        />
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Admission no.</label>
          <Input
            defaultValue={selectedStudent?.admissionNo}
            name="admission_no"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Linked auth user ID</label>
          <Input defaultValue={selectedStudent?.userId ?? ""} name="user_id" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">First name</label>
          <Input defaultValue={selectedStudent?.firstName} name="first_name" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Last name</label>
          <Input defaultValue={selectedStudent?.lastName} name="last_name" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Class</label>
          <Select
            defaultValue={selectedStudent?.classId ?? classes[0]?.id ?? ""}
            name="class_id"
            required
          >
            <option value="">Select class</option>
            {classes.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name} {classroom.section} • {classroom.academicYear}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Date of birth</label>
          <Input
            defaultValue={
              selectedStudent?.dateOfBirth
                ? formatDate(selectedStudent.dateOfBirth, "yyyy-MM-dd")
                : ""
            }
            name="date_of_birth"
            type="date"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Parent / guardian</label>
          <Input defaultValue={selectedStudent?.parentName} name="parent_name" required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Parent phone</label>
          <Input defaultValue={selectedStudent?.parentPhone ?? ""} name="parent_phone" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Parent email</label>
          <Input
            defaultValue={selectedStudent?.parentEmail ?? ""}
            name="parent_email"
            type="email"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Relation</label>
          <Input
            defaultValue={selectedStudent?.guardianRelation ?? ""}
            name="guardian_relation"
            placeholder="Mother / Father / Guardian"
          />
        </div>
        <label className="mt-2 flex items-center gap-3 text-sm font-semibold text-slate-700 lg:col-span-2">
          <input
            defaultChecked={selectedStudent?.active ?? true}
            name="active"
            type="checkbox"
          />
          Student is currently active
        </label>
        <div className="lg:col-span-2">
          <SubmitButton size="lg">
            {selectedStudent ? "Update student" : "Create student"}
          </SubmitButton>
        </div>
      </form>
    </Card>
  );
}
