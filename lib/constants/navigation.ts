import type { NavItem } from "@/lib/types";

export const navigationItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
  {
    href: "/students",
    label: "Students",
    roles: ["super_admin", "school_admin", "teacher"],
  },
  {
    href: "/attendance",
    label: "Attendance",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
  {
    href: "/fees",
    label: "Fees",
    roles: ["super_admin", "school_admin", "student"],
  },
  {
    href: "/results",
    label: "Results",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
  {
    href: "/announcements",
    label: "Announcements",
    roles: ["super_admin", "school_admin", "teacher", "student"],
  },
];
