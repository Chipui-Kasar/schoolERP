"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  UserSquare2,
  Users,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { navigationItems } from "@/lib/constants/navigation";
import type { AppUserProfile } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";

const iconMap = {
  "/dashboard": LayoutDashboard,
  "/students": Users,
  "/attendance": UserSquare2,
  "/fees": CreditCard,
  "/results": GraduationCap,
  "/announcements": Bell,
} as const;

interface SidebarProps {
  profile: AppUserProfile;
}

export function Sidebar({ profile }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="glass-panel rounded-[32px] border border-white/60 p-5">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-sm font-bold text-[var(--accent-strong)]">
            {getInitials(profile.school?.name ?? profile.fullName)}
          </div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
            {profile.school?.name ?? "Platform Console"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{profile.fullName}</p>
        </div>
        <Badge variant="accent">{profile.roleLabel}</Badge>
      </div>

      <nav className="grid gap-2 md:gap-1">
        {navigationItems
          .filter((item) => item.roles.includes(profile.role))
          .map((item) => {
            const Icon = iconMap[item.href as keyof typeof iconMap] ?? BookOpen;
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                  isActive
                    ? "bg-slate-950 text-white shadow-lg shadow-slate-900/10"
                    : "text-slate-700 hover:bg-white/70",
                )}
                href={item.href}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
      </nav>

      <form action={logoutAction} className="mt-6">
        <Button className="w-full justify-center gap-2" variant="secondary">
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </form>
    </aside>
  );
}
