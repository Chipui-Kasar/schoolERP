"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseOptionalString } from "@/lib/utils";

export async function createAnnouncementAction(formData: FormData) {
  const profile = await requireAuthenticatedProfile([
    "super_admin",
    "school_admin",
    "teacher",
  ]);

  if (!profile.schoolId) {
    redirect("/announcements?error=Select a school context before posting announcements.");
  }

  const supabase = await createServerSupabaseClient();
  await supabase.from("announcements").insert({
    school_id: profile.schoolId,
    title: formData.get("title")?.toString().trim() ?? "",
    body: formData.get("body")?.toString().trim() ?? "",
    scope: formData.get("scope")?.toString() ?? "school",
    target_class_id: parseOptionalString(formData.get("target_class_id")),
    pinned: formData.get("pinned") === "on",
    posted_by: profile.id,
  });

  revalidatePath("/announcements");
  revalidatePath("/dashboard");
  redirect("/announcements?posted=1");
}
