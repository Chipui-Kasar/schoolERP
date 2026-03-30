"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseNumber, parseOptionalString } from "@/lib/utils";

function getGrade(marks: number, maxMarks: number) {
  const percentage = maxMarks ? (marks / maxMarks) * 100 : 0;

  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B";
  if (percentage >= 60) return "C";
  if (percentage >= 50) return "D";
  return "F";
}

export async function createExamAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
  ]);

  if (!profile.schoolId) {
    redirect("/results?error=Select a school context before creating exams.");
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("exams").insert({
    school_id: profile.schoolId,
    class_id: formData.get("class_id")?.toString() ?? "",
    title: formData.get("title")?.toString().trim() ?? "",
    term: formData.get("term")?.toString().trim() ?? "",
    exam_date: formData.get("exam_date")?.toString() ?? "",
    max_marks: parseNumber(formData.get("max_marks"), 100),
    created_by: profile.id,
  });

  revalidatePath("/results");
  redirect("/results?saved=exam");
}

export async function saveResultsAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
  ]);

  if (!profile.schoolId) {
    redirect("/results?error=Select a school context before saving results.");
  }

  const supabase = await createServerSupabaseClient();
  const examId = formData.get("exam_id")?.toString() ?? "";
  const subjectName = formData.get("subject_name")?.toString().trim() ?? "";
  const maxMarks = parseNumber(formData.get("max_marks"), 100);

  const payload = [...formData.entries()]
    .filter(([key, value]) => key.startsWith("marks_") && value.toString() !== "")
    .map(([key, value]) => {
      const studentId = key.replace("marks_", "");
      const marks = parseNumber(value, 0);
      const remarks = parseOptionalString(formData.get(`remarks_${studentId}`));

      return {
        school_id: profile.schoolId,
        exam_id: examId,
        student_id: studentId,
        subject_name: subjectName,
        max_marks: maxMarks,
        marks_obtained: marks,
        grade: getGrade(marks, maxMarks),
        remarks,
        entered_by: profile.id,
      };
    });

  if (payload.length) {
    await supabase.from("results").upsert(payload, {
      onConflict: "school_id,exam_id,student_id,subject_name",
    });
  }

  revalidatePath("/results");
  redirect(`/results?examId=${examId}&saved=results`);
}
