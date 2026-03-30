"use client";

import { useMemo, useState } from "react";
import { registerSchoolAction, loginAction } from "@/app/actions/auth";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  error?: string;
  registered?: boolean;
  next?: string;
}

export function LoginForm({ error, registered, next }: LoginFormProps) {
  const [mode, setMode] = useState<"login" | "register">("login");

  const statusMessage = useMemo(() => {
    if (error) {
      return {
        text: error,
        className: "border-red-200 bg-red-50 text-red-700",
      };
    }

    if (registered) {
      return {
        text: "School registration submitted. Verify the admin email, then sign in.",
        className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    }

    return null;
  }, [error, registered]);

  return (
    <div className="glass-panel rounded-[32px] border border-white/70 p-6 sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <Badge variant="accent">Supabase Auth</Badge>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl text-slate-950">
            {mode === "login" ? "Welcome back" : "Launch a new school workspace"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {mode === "login"
              ? "Role-aware sign-in with tenant isolation enforced by Supabase RLS."
              : "Create a new tenant and bootstrap the first school admin account."}
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-2xl bg-slate-900/6 p-1">
        {[
          { key: "login", label: "Sign in" },
          { key: "register", label: "Register school" },
        ].map((item) => (
          <button
            key={item.key}
            className={cn(
              "rounded-2xl px-4 py-3 text-sm font-semibold transition",
              mode === item.key
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-900",
            )}
            onClick={() => setMode(item.key as "login" | "register")}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      {statusMessage ? (
        <div
          className={cn(
            "mb-5 rounded-2xl border px-4 py-3 text-sm",
            statusMessage.className,
          )}
        >
          {statusMessage.text}
        </div>
      ) : null}

      {mode === "login" ? (
        <form action={loginAction} className="space-y-4">
          <input name="next" type="hidden" value={next ?? "/dashboard"} />
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700" htmlFor="email">
              Email address
            </label>
            <Input id="email" name="email" placeholder="admin@school.com" required type="email" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700" htmlFor="password">
              Password
            </label>
            <Input id="password" name="password" placeholder="Enter your password" required type="password" />
          </div>
          <SubmitButton className="w-full" size="lg">
            Sign in
          </SubmitButton>
        </form>
      ) : (
        <form action={registerSchoolAction} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <label
                className="text-sm font-semibold text-slate-700"
                htmlFor="school_name"
              >
                School name
              </label>
              <Input
                id="school_name"
                name="school_name"
                placeholder="Green Valley Public School"
                required
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-semibold text-slate-700"
                htmlFor="school_slug"
              >
                School slug
              </label>
              <Input
                id="school_slug"
                name="school_slug"
                placeholder="green-valley"
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-semibold text-slate-700"
                htmlFor="admin_name"
              >
                Admin name
              </label>
              <Input
                id="admin_name"
                name="admin_name"
                placeholder="Aisha Khan"
                required
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-semibold text-slate-700"
                htmlFor="register_email"
              >
                Admin email
              </label>
              <Input
                id="register_email"
                name="email"
                placeholder="principal@school.com"
                required
                type="email"
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-semibold text-slate-700"
                htmlFor="register_password"
              >
                Password
              </label>
              <Input
                id="register_password"
                minLength={8}
                name="password"
                placeholder="At least 8 characters"
                required
                type="password"
              />
            </div>
          </div>
          <SubmitButton className="w-full" size="lg">
            Create school workspace
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
