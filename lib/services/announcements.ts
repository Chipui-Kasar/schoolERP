import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AnnouncementRecord, AppUserProfile } from "@/lib/types";

export async function getAnnouncementsForProfile(
  profile: AppUserProfile,
  limit = 20,
) {
  const supabase = await createServerSupabaseClient();
  const nowIso = new Date().toISOString();

  let query = supabase
    .from("announcements")
    .select(
      "id, school_id, title, body, scope, target_class_id, pinned, publish_at, posted_by",
    )
    .lte("publish_at", nowIso)
    .or(`expires_at.is.null,expires_at.gt.${nowIso}`)
    .order("pinned", { ascending: false })
    .order("publish_at", { ascending: false })
    .limit(limit);

  if (profile.schoolId) {
    query = query.eq("school_id", profile.schoolId);
  }

  const { data: rows } = await query;

  const posterIds = [...new Set((rows ?? []).map((row) => row.posted_by).filter(Boolean))];
  const { data: posters } = posterIds.length
    ? await supabase.from("users").select("id, full_name").in("id", posterIds)
    : { data: [] as Array<{ id: string; full_name: string }> };

  const posterMap = new Map((posters ?? []).map((row) => [row.id, row.full_name]));

  return (rows ?? []).map(
    (row): AnnouncementRecord => ({
      id: row.id,
      schoolId: row.school_id,
      title: row.title,
      body: row.body,
      scope: row.scope,
      targetClassId: row.target_class_id,
      pinned: row.pinned,
      publishAt: row.publish_at,
      postedBy: posterMap.get(row.posted_by) ?? "School team",
    }),
  );
}
