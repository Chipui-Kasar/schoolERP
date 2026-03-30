# School ERP SaaS

Production-ready multi-tenant School ERP scaffold built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## What’s Included

- Strict school-level multi-tenancy with `school_id` on every tenant-scoped table
- Supabase Auth with `super_admin`, `school_admin`, `teacher`, and `student` roles
- Row Level Security policies for every core module
- Role-aware pages for `/login`, `/dashboard`, `/students`, `/attendance`, `/fees`, `/results`, and `/announcements`
- Dashboard aggregation through Supabase RPC functions
- Realtime announcement refresh via Supabase Realtime
- Seed data for two schools plus demo users

## Local Setup

1. Copy `.env.example` to `.env.local` and fill in the Supabase values.
2. Install dependencies with `npm install`.
3. Apply the SQL migration in [`supabase/migrations/202603300001_init_school_erp.sql`](/Users/chipuikasar/Documents/New project/supabase/migrations/202603300001_init_school_erp.sql).
4. Seed demo data with [`supabase/seed.sql`](/Users/chipuikasar/Documents/New project/supabase/seed.sql).
5. Start the app with `npm run dev`.

Demo credentials from the seed file use `Password@123`:

- `platform@schoolerp.test`
- `principal@greenvalley.edu`
- `teacher@greenvalley.edu`
- `student@greenvalley.edu`
- `admin@northridge.edu`

## Project Shape

- `app/`: App Router routes, layouts, and server actions
- `components/`: UI shell, forms, charts, and role-aware feature components
- `lib/supabase/`: SSR/browser/middleware Supabase clients
- `lib/services/`: tenant-aware data access and aggregation logic
- `supabase/migrations/`: schema, triggers, helper functions, RPC, and RLS policies
- `supabase/seed.sql`: demo schools, users, attendance, fees, results, and announcements

## Supabase Notes

- The auth trigger provisions `public.users` rows automatically from `auth.users`.
- School registration from `/login` works by passing `school_name` and `school_slug` in auth metadata for the first `school_admin`.
- Fee status is automatically recalculated after inserts or payment changes.
- Dashboard widgets call `get_dashboard_metrics` and `get_dashboard_trends` RPC functions.

## Next Steps

- Add invitation flows backed by the service role for teacher and student account creation.
- Add storage buckets and signed uploads for report cards and documents.
- Generate typed Supabase database definitions with the Supabase CLI for even stronger end-to-end typing.
# schoolERP
