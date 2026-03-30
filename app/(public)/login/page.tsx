import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getOptionalAuthenticatedProfile } from "@/lib/auth/session";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getOptionalAuthenticatedProfile();

  if (session) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = await searchParams;
  const error = resolvedSearchParams.error?.toString();
  const registered = resolvedSearchParams.registered === "1";
  const next = resolvedSearchParams.next?.toString();

  return (
    <div className="page-shell min-h-screen py-8">
      <div className="grid min-h-[calc(100vh-4rem)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,0.85fr)]">
        <section className="glass-panel flex flex-col justify-between rounded-[36px] border border-white/70 p-8 sm:p-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.38em] text-[var(--accent-strong)]">
              Next.js + Supabase
            </p>
            <h1 className="mt-4 max-w-3xl font-[family-name:var(--font-display)] text-5xl leading-tight text-slate-950 sm:text-6xl">
              Multi-tenant ERP for modern school operations.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">
              One platform, isolated tenants, role-aware dashboards, secure student access,
              and school-scoped analytics powered by Supabase Auth, Postgres, RLS, and
              realtime updates.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Tenant isolation",
                description: "Every tenant-facing table carries school_id and is protected by RLS.",
              },
              {
                title: "Role-aware workflows",
                description: "Admins, teachers, and students land in scoped dashboards and portals.",
              },
              {
                title: "Realtime communication",
                description: "Announcements can stream live across a single school workspace.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[28px] border border-white/70 bg-white/60 p-5"
              >
                <h2 className="font-[family-name:var(--font-display)] text-2xl text-slate-950">
                  {item.title}
                </h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center">
          <LoginForm error={error} next={next} registered={registered} />
        </section>
      </div>
    </div>
  );
}
