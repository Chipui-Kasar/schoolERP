"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseNumber, parseOptionalString } from "@/lib/utils";

export async function createFeeAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile(["super_admin", "school_admin"]);

  if (!profile.schoolId) {
    redirect("/fees?error=Select a school context before creating fee records.");
  }

  const supabase = await createServerSupabaseClient();
  const classId = formData.get("class_id")?.toString() ?? "";
  const studentId = parseOptionalString(formData.get("student_id"));

  const feePayloadBase = {
    school_id: profile.schoolId,
    class_id: classId,
    title: formData.get("title")?.toString().trim() ?? "",
    amount: parseNumber(formData.get("amount")),
    due_date: formData.get("due_date")?.toString() ?? "",
    academic_year: formData.get("academic_year")?.toString().trim() ?? "",
    created_by: profile.id,
  };

  if (studentId) {
    await supabase.from("fees").insert({
      ...feePayloadBase,
      student_id: studentId,
    });
  } else {
    const { data: students } = await supabase
      .from("students")
      .select("id")
      .eq("class_id", classId);

    const payload = (students ?? []).map((student) => ({
      ...feePayloadBase,
      student_id: student.id,
    }));

    if (payload.length) {
      await supabase.from("fees").insert(payload);
    }
  }

  revalidatePath("/fees");
  redirect("/fees?saved=1");
}

export async function recordPaymentAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile(["super_admin", "school_admin"]);

  if (!profile.schoolId) {
    redirect("/fees?error=Select a school context before recording payments.");
  }

  const supabase = await createServerSupabaseClient();
  const feeId = formData.get("fee_id")?.toString() ?? "";

  const { data: fee } = await supabase
    .from("fees")
    .select("id, student_id")
    .eq("id", feeId)
    .maybeSingle();

  if (!fee) {
    redirect("/fees?error=Fee record not found.");
  }

  await supabase.from("payments").insert({
    school_id: profile.schoolId,
    fee_id: fee.id,
    student_id: fee.student_id,
    amount: parseNumber(formData.get("amount")),
    paid_on: formData.get("paid_on")?.toString() ?? new Date().toISOString().slice(0, 10),
    method: formData.get("method")?.toString() ?? "cash",
    reference_no: parseOptionalString(formData.get("reference_no")),
    received_by: profile.id,
  });

  revalidatePath("/fees");
  redirect("/fees?payment=1");
}
