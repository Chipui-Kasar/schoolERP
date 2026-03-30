"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseOptionalString } from "@/lib/utils";

export async function submitAttendanceAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
  ]);

  if (!profile.schoolId) {
    redirect("/attendance?error=Select a school context before marking attendance.");
  }

  const supabase = await createServerSupabaseClient();
  const classId = formData.get("class_id")?.toString() ?? "";
  const attendanceDate = formData.get("attendance_date")?.toString() ?? "";
  const remarks = parseOptionalString(formData.get("remarks"));

  const rows = [...formData.entries()]
    .filter(([key]) => key.startsWith("status_"))
    .map(([key, value]) => ({
      school_id: profile.schoolId,
      class_id: classId,
      student_id: key.replace("status_", ""),
      attendance_date: attendanceDate,
      status: value.toString(),
      marked_by: profile.id,
      remarks,
    }));

  if (rows.length) {
    await supabase
      .from("attendance")
      .upsert(rows, {
        onConflict: "school_id,student_id,attendance_date",
      });
  }

  revalidatePath("/attendance");
  redirect(`/attendance?classId=${classId}&date=${attendanceDate}&saved=1`);
}
