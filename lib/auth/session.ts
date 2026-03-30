import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AppUserProfile, RoleSlug } from "@/lib/types";

function normalizeProfile(
  row:
    | {
        id: string;
        email: string;
        full_name: string;
        school_id: string | null;
        role: { slug?: RoleSlug; name?: string } | Array<{ slug?: RoleSlug; name?: string }> | null;
        school:
          | { id: string; name: string; slug: string }
          | Array<{ id: string; name: string; slug: string }>
          | null;
      }
    | null,
): AppUserProfile | null {
  if (!row) {
    return null;
  }

  const role = Array.isArray(row.role) ? row.role[0] : row.role;
  const school = Array.isArray(row.school) ? row.school[0] : row.school;

  if (!role?.slug) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    schoolId: row.school_id,
    school: school
      ? {
          id: school.id,
          name: school.name,
          slug: school.slug,
        }
      : null,
    role: role.slug,
    roleLabel: role.name ?? role.slug.replace("_", " "),
  };
}

export async function getOptionalAuthenticatedProfile() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("users")
    .select(
      "id, email, full_name, school_id, role:roles(slug, name), school:schools(id, name, slug)",
    )
    .eq("id", user.id)
    .maybeSingle();

  return normalizeProfile(profile);
}

export async function requireAuthenticatedProfile(allowedRoles?: RoleSlug[]) {
  const profile = await getOptionalAuthenticatedProfile();

  if (!profile) {
    redirect("/login?error=Please sign in to continue.");
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    redirect("/dashboard?forbidden=1");
  }

  return profile;
}
