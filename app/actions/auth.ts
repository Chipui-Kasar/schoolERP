"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { parseOptionalString, slugify } from "@/lib/utils";

function withMessage(pathname: string, key: string, value: string) {
  const params = new URLSearchParams();
  params.set(key, value);
  return `${pathname}?${params.toString()}`;
}

export async function loginAction(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const email = formData.get("email")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  const nextPath = formData.get("next")?.toString() ?? "/dashboard";

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    redirect(withMessage("/login", "error", error.message));
  }

  redirect(nextPath.startsWith("/") ? nextPath : "/dashboard");
}

export async function registerSchoolAction(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const headerStore = await headers();
  const origin =
    headerStore.get("origin") ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";

  const schoolName = formData.get("school_name")?.toString().trim() ?? "";
  const schoolSlug =
    parseOptionalString(formData.get("school_slug")) ?? slugify(schoolName);
  const adminName = formData.get("admin_name")?.toString().trim() ?? "";
  const email = formData.get("email")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/dashboard`,
      data: {
        full_name: adminName,
        role: "school_admin",
        school_name: schoolName,
        school_slug: schoolSlug,
      },
    },
  });

  if (error) {
    redirect(withMessage("/login", "error", error.message));
  }

  redirect(withMessage("/login", "registered", "1"));
}

export async function logoutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/login");
}
