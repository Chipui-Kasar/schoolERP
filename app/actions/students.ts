"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseOptionalString } from "@/lib/utils";

export async function saveStudentAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile(["super_admin", "school_admin"]);

  if (!profile.schoolId) {
    redirect("/students?error=Select a school context before creating students.");
  }

  const supabase = await createServerSupabaseClient();
  const payload = {
    school_id: profile.schoolId,
    user_id: parseOptionalString(formData.get("user_id")),
    admission_no: formData.get("admission_no")?.toString().trim() ?? "",
    first_name: formData.get("first_name")?.toString().trim() ?? "",
    last_name: formData.get("last_name")?.toString().trim() ?? "",
    class_id: formData.get("class_id")?.toString() ?? "",
    date_of_birth: parseOptionalString(formData.get("date_of_birth")),
    parent_name: formData.get("parent_name")?.toString().trim() ?? "",
    parent_phone: parseOptionalString(formData.get("parent_phone")),
    parent_email: parseOptionalString(formData.get("parent_email")),
    guardian_relation: parseOptionalString(formData.get("guardian_relation")),
    active: formData.get("active") === "on",
  };

  const studentId = parseOptionalString(formData.get("student_id"));

  if (studentId) {
    await supabase.from("students").update(payload).eq("id", studentId);
  } else {
    await supabase.from("students").insert(payload);
  }

  revalidatePath("/students");
  redirect("/students?saved=1");
}

export async function deleteStudentAction(formData: FormData) {
  await requireAuthenticatedProfile(["super_admin", "school_admin"]);
  const supabase = await createServerSupabaseClient();
  const studentId = formData.get("student_id")?.toString();

  if (studentId) {
    await supabase.from("students").delete().eq("id", studentId);
  }

  revalidatePath("/students");
  redirect("/students?deleted=1");
}
