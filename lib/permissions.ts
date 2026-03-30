import type { AppUserProfile, RoleSlug } from "@/lib/types";

export const ALL_ROLES: RoleSlug[] = [
  "super_admin",
  "school_admin",
  "teacher",
  "student",
];

export function hasRole(
  role: RoleSlug,
  allowedRoles: RoleSlug[] | readonly RoleSlug[],
) {
  return allowedRoles.includes(role);
}

export function canManageStudents(profile: AppUserProfile) {
  return hasRole(profile.role, ["super_admin", "school_admin"]);
}

export function canManageFees(profile: AppUserProfile) {
  return hasRole(profile.role, ["super_admin", "school_admin"]);
}

export function canManageResults(profile: AppUserProfile) {
  return hasRole(profile.role, ["super_admin", "school_admin", "teacher"]);
}

export function canManageAnnouncements(profile: AppUserProfile) {
  return hasRole(profile.role, ["super_admin", "school_admin", "teacher"]);
}

export function canManageAttendance(profile: AppUserProfile) {
  return hasRole(profile.role, ["super_admin", "school_admin", "teacher"]);
}
