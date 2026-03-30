import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { requireAuthenticatedProfile } from "@/lib/auth/session";

export default async function AuthenticatedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const profile = await requireAuthenticatedProfile();

  return <AppShell profile={profile}>{children}</AppShell>;
}
