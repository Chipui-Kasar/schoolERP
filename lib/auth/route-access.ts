import type { RoleSlug } from "@/lib/types";

const publicRoutes = ["/login"];

const protectedRouteRules: Array<{ prefix: string; roles: RoleSlug[] }> = [
  {
    prefix: "/dashboard",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
  {
    prefix: "/students",
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    prefix: "/attendance",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
  {
    prefix: "/fees",
    roles: ["super_admin", "school_admin", "student"],
  },
  {
    prefix: "/results",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
  {
    prefix: "/announcements",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
];

export function isPublicRoute(pathname: string) {
  return publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function getRequiredRolesForPath(pathname: string) {
  const matchedRule = protectedRouteRules.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );

  return matchedRule?.roles ?? null;
}
