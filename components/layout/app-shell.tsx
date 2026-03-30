import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Badge } from "@/components/ui/badge";
import type { AppUserProfile } from "@/lib/types";

interface AppShellProps {
  children: ReactNode;
  profile: AppUserProfile;
}

export function AppShell({ children, profile }: AppShellProps) {
  return (
    <div className="page-shell">
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Sidebar profile={profile} />
        </div>

        <div className="space-y-4">
          <div className="glass-panel rounded-[32px] border border-white/60 p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[var(--accent-strong)]">
                  Tenant-secure school operations
                </p>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl text-slate-950">
                  {profile.school?.name ?? "Platform administration"}
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  School-scoped data access is enforced end to end with Supabase RLS.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant="neutral">
                  {new Intl.DateTimeFormat("en-IN", {
                    dateStyle: "full",
                  }).format(new Date())}
                </Badge>
                <Badge variant="accent">{profile.email}</Badge>
              </div>
            </div>
          </div>

          <main className="space-y-4">{children}</main>
        </div>
      </div>
    </div>
  );
}
