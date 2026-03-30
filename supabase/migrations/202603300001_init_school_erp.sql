create extension if not exists pgcrypto;

do $$
begin
  create type public.school_status as enum ('trial', 'active', 'suspended');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.attendance_status as enum ('present', 'absent', 'late', 'excused');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.fee_status as enum ('pending', 'partial', 'paid', 'overdue');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.payment_method as enum ('cash', 'card', 'upi', 'bank_transfer', 'cheque', 'wallet');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.announcement_scope as enum ('school', 'admins', 'teachers', 'students', 'class');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  contact_email text not null,
  phone text,
  address jsonb not null default '{}'::jsonb,
  timezone text not null default 'Asia/Kolkata',
  status public.school_status not null default 'trial',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references public.schools(id) on delete cascade,
  slug text not null,
  name text not null,
  is_system boolean not null default false,
  permissions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists roles_system_slug_key
  on public.roles (slug)
  where school_id is null;

create unique index if not exists roles_school_slug_key
  on public.roles (school_id, slug)
  where school_id is not null;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  school_id uuid references public.schools(id) on delete cascade,
  role_id uuid not null references public.roles(id),
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_id_school_unique unique (id, school_id)
);

create unique index if not exists users_email_per_school_key
  on public.users (school_id, email)
  where school_id is not null;

create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  user_id uuid not null unique,
  employee_no text not null,
  department text,
  qualification text,
  joining_date date not null default current_date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teachers_id_school_unique unique (id, school_id),
  constraint teachers_user_school_unique unique (user_id, school_id),
  constraint teachers_school_employee_unique unique (school_id, employee_no),
  constraint teachers_user_school_fk
    foreign key (user_id, school_id)
    references public.users(id, school_id)
    on delete cascade
);

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  section text not null,
  academic_year text not null,
  capacity integer not null default 40 check (capacity > 0),
  homeroom_teacher_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint classes_id_school_unique unique (id, school_id),
  constraint classes_name_section_year_unique unique (school_id, name, section, academic_year),
  constraint classes_homeroom_teacher_fk
    foreign key (homeroom_teacher_id, school_id)
    references public.teachers(id, school_id)
    on delete set null
);

create table if not exists public.teacher_class_assignments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  teacher_id uuid not null,
  class_id uuid not null,
  subject_name text not null default 'General',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teacher_assignments_id_school_unique unique (id, school_id),
  constraint teacher_assignments_unique unique (school_id, teacher_id, class_id, subject_name),
  constraint teacher_assignments_teacher_fk
    foreign key (teacher_id, school_id)
    references public.teachers(id, school_id)
    on delete cascade,
  constraint teacher_assignments_class_fk
    foreign key (class_id, school_id)
    references public.classes(id, school_id)
    on delete cascade
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  user_id uuid unique,
  class_id uuid not null,
  admission_no text not null,
  first_name text not null,
  last_name text not null,
  gender text,
  date_of_birth date,
  blood_group text,
  parent_name text not null,
  parent_phone text,
  parent_email text,
  guardian_relation text,
  joined_on date not null default current_date,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint students_id_school_unique unique (id, school_id),
  constraint students_school_admission_unique unique (school_id, admission_no),
  constraint students_user_school_fk
    foreign key (user_id, school_id)
    references public.users(id, school_id)
    on delete set null,
  constraint students_class_school_fk
    foreign key (class_id, school_id)
    references public.classes(id, school_id)
    on delete restrict
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null,
  student_id uuid not null,
  attendance_date date not null,
  status public.attendance_status not null,
  marked_by uuid not null,
  remarks text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint attendance_id_school_unique unique (id, school_id),
  constraint attendance_student_day_unique unique (school_id, student_id, attendance_date),
  constraint attendance_class_school_fk
    foreign key (class_id, school_id)
    references public.classes(id, school_id)
    on delete cascade,
  constraint attendance_student_school_fk
    foreign key (student_id, school_id)
    references public.students(id, school_id)
    on delete cascade,
  constraint attendance_marker_school_fk
    foreign key (marked_by, school_id)
    references public.users(id, school_id)
    on delete restrict
);

create table if not exists public.fee_structures (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null,
  title text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  frequency text not null default 'term',
  due_day integer check (due_day between 1 and 31),
  academic_year text not null,
  active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fee_structures_id_school_unique unique (id, school_id),
  constraint fee_structures_unique unique (school_id, class_id, title, academic_year),
  constraint fee_structures_class_school_fk
    foreign key (class_id, school_id)
    references public.classes(id, school_id)
    on delete cascade,
  constraint fee_structures_creator_school_fk
    foreign key (created_by, school_id)
    references public.users(id, school_id)
    on delete set null
);

create table if not exists public.fees (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  fee_structure_id uuid,
  student_id uuid not null,
  class_id uuid not null,
  title text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  due_date date not null,
  academic_year text not null,
  status public.fee_status not null default 'pending',
  notes text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint fees_id_school_unique unique (id, school_id),
  constraint fees_structure_school_fk
    foreign key (fee_structure_id, school_id)
    references public.fee_structures(id, school_id)
    on delete set null,
  constraint fees_student_school_fk
    foreign key (student_id, school_id)
    references public.students(id, school_id)
    on delete cascade,
  constraint fees_class_school_fk
    foreign key (class_id, school_id)
    references public.classes(id, school_id)
    on delete cascade,
  constraint fees_creator_school_fk
    foreign key (created_by, school_id)
    references public.users(id, school_id)
    on delete set null
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  fee_id uuid not null,
  student_id uuid not null,
  amount numeric(12, 2) not null check (amount > 0),
  paid_on date not null default current_date,
  method public.payment_method not null default 'cash',
  reference_no text,
  received_by uuid,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payments_id_school_unique unique (id, school_id),
  constraint payments_fee_school_fk
    foreign key (fee_id, school_id)
    references public.fees(id, school_id)
    on delete cascade,
  constraint payments_student_school_fk
    foreign key (student_id, school_id)
    references public.students(id, school_id)
    on delete cascade,
  constraint payments_receiver_school_fk
    foreign key (received_by, school_id)
    references public.users(id, school_id)
    on delete set null
);

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  class_id uuid not null,
  title text not null,
  term text not null,
  exam_date date not null,
  max_marks numeric(8, 2) not null default 100,
  published_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint exams_id_school_unique unique (id, school_id),
  constraint exams_class_school_fk
    foreign key (class_id, school_id)
    references public.classes(id, school_id)
    on delete cascade,
  constraint exams_creator_school_fk
    foreign key (created_by, school_id)
    references public.users(id, school_id)
    on delete set null
);

create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  exam_id uuid not null,
  student_id uuid not null,
  subject_name text not null,
  max_marks numeric(8, 2) not null,
  marks_obtained numeric(8, 2) not null,
  grade text,
  remarks text,
  entered_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint results_id_school_unique unique (id, school_id),
  constraint results_exam_student_subject_unique unique (school_id, exam_id, student_id, subject_name),
  constraint results_exam_school_fk
    foreign key (exam_id, school_id)
    references public.exams(id, school_id)
    on delete cascade,
  constraint results_student_school_fk
    foreign key (student_id, school_id)
    references public.students(id, school_id)
    on delete cascade,
  constraint results_entered_by_school_fk
    foreign key (entered_by, school_id)
    references public.users(id, school_id)
    on delete set null
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  title text not null,
  body text not null,
  scope public.announcement_scope not null default 'school',
  target_class_id uuid,
  posted_by uuid not null,
  publish_at timestamptz not null default now(),
  expires_at timestamptz,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcements_id_school_unique unique (id, school_id),
  constraint announcements_target_class_school_fk
    foreign key (target_class_id, school_id)
    references public.classes(id, school_id)
    on delete set null,
  constraint announcements_posted_by_school_fk
    foreign key (posted_by, school_id)
    references public.users(id, school_id)
    on delete cascade
);

create index if not exists idx_users_school_id on public.users (school_id);
create index if not exists idx_users_role_id on public.users (role_id);
create index if not exists idx_teachers_school_id on public.teachers (school_id);
create index if not exists idx_classes_school_id on public.classes (school_id);
create index if not exists idx_teacher_assignments_teacher on public.teacher_class_assignments (teacher_id, class_id);
create index if not exists idx_students_school_class on public.students (school_id, class_id);
create index if not exists idx_students_user_id on public.students (user_id);
create index if not exists idx_attendance_school_date on public.attendance (school_id, attendance_date);
create index if not exists idx_attendance_class_date on public.attendance (class_id, attendance_date);
create index if not exists idx_fee_structures_school_class on public.fee_structures (school_id, class_id);
create index if not exists idx_fees_school_due on public.fees (school_id, due_date);
create index if not exists idx_fees_student on public.fees (student_id);
create index if not exists idx_payments_fee_id on public.payments (fee_id);
create index if not exists idx_payments_school_paid_on on public.payments (school_id, paid_on);
create index if not exists idx_exams_school_date on public.exams (school_id, exam_date);
create index if not exists idx_results_exam_id on public.results (exam_id);
create index if not exists idx_results_student_id on public.results (student_id);
create index if not exists idx_announcements_school_publish on public.announcements (school_id, publish_at desc);

insert into public.roles (slug, name, is_system)
values
  ('super_admin', 'Super Admin', true),
  ('school_admin', 'School Admin', true),
  ('teacher', 'Teacher', true),
  ('student', 'Student', true)
on conflict do nothing;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.current_user_school_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select school_id
  from public.users
  where id = auth.uid()
  limit 1;
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select r.slug
  from public.users u
  join public.roles r on r.id = u.role_id
  where u.id = auth.uid()
  limit 1;
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'super_admin', false);
$$;

create or replace function public.same_school(p_school_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_super_admin() or public.current_user_school_id() = p_school_id;
$$;

create or replace function public.is_teacher_for_class(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.teacher_class_assignments tca
    join public.teachers t on t.id = tca.teacher_id
    where tca.class_id = p_class_id
      and t.user_id = auth.uid()
  );
$$;

create or replace function public.user_can_access_class(p_class_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if public.is_super_admin() then
    return true;
  end if;

  if public.current_user_role() = 'school_admin' then
    return exists (
      select 1
      from public.classes c
      where c.id = p_class_id
        and c.school_id = public.current_user_school_id()
    );
  end if;

  if public.current_user_role() = 'teacher' then
    return public.is_teacher_for_class(p_class_id);
  end if;

  if public.current_user_role() = 'student' then
    return exists (
      select 1
      from public.students s
      where s.user_id = auth.uid()
        and s.class_id = p_class_id
    );
  end if;

  return false;
end;
$$;

create or replace function public.user_can_access_student(p_student_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
begin
  if public.is_super_admin() then
    return true;
  end if;

  select class_id into v_class_id
  from public.students
  where id = p_student_id;

  if v_class_id is null then
    return false;
  end if;

  if public.current_user_role() = 'school_admin' then
    return exists (
      select 1
      from public.students s
      where s.id = p_student_id
        and s.school_id = public.current_user_school_id()
    );
  end if;

  if public.current_user_role() = 'teacher' then
    return public.is_teacher_for_class(v_class_id);
  end if;

  if public.current_user_role() = 'student' then
    return exists (
      select 1
      from public.students s
      where s.id = p_student_id
        and s.user_id = auth.uid()
    );
  end if;

  return false;
end;
$$;

create or replace function public.user_can_access_exam(p_exam_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
  v_published_at timestamptz;
begin
  if public.is_super_admin() then
    return true;
  end if;

  select class_id, published_at
  into v_class_id, v_published_at
  from public.exams
  where id = p_exam_id;

  if v_class_id is null then
    return false;
  end if;

  if public.current_user_role() = 'student' then
    return v_published_at is not null and public.user_can_access_class(v_class_id);
  end if;

  return public.user_can_access_class(v_class_id);
end;
$$;

create or replace function public.can_view_announcement(
  p_scope public.announcement_scope,
  p_target_class_id uuid,
  p_school_id uuid
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_role text;
begin
  if public.is_super_admin() then
    return true;
  end if;

  if public.current_user_school_id() is distinct from p_school_id then
    return false;
  end if;

  v_role := public.current_user_role();

  if v_role = 'school_admin' then
    return true;
  end if;

  if p_scope = 'school' then
    return true;
  end if;

  if p_scope = 'teachers' then
    return v_role = 'teacher';
  end if;

  if p_scope = 'students' then
    return v_role = 'student';
  end if;

  if p_scope = 'admins' then
    return false;
  end if;

  if p_scope = 'class' then
    return public.user_can_access_class(p_target_class_id);
  end if;

  return false;
end;
$$;

create or replace function public.refresh_fee_status(p_fee_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total numeric(12, 2);
  v_due_date date;
  v_paid numeric(12, 2);
begin
  select amount, due_date
  into v_total, v_due_date
  from public.fees
  where id = p_fee_id;

  if v_total is null then
    return;
  end if;

  select coalesce(sum(amount), 0)
  into v_paid
  from public.payments
  where fee_id = p_fee_id;

  update public.fees
  set status = case
    when v_paid >= v_total then 'paid'::public.fee_status
    when v_paid > 0 then 'partial'::public.fee_status
    when v_due_date < current_date then 'overdue'::public.fee_status
    else 'pending'::public.fee_status
  end
  where id = p_fee_id;
end;
$$;

create or replace function public.handle_fee_status_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.refresh_fee_status(coalesce(new.id, old.id));
  return coalesce(new, old);
end;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_role_slug text;
  v_role_id uuid;
  v_school_id uuid;
  v_school_name text;
  v_school_slug text;
begin
  v_role_slug := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  v_school_name := nullif(new.raw_user_meta_data ->> 'school_name', '');

  if nullif(new.raw_user_meta_data ->> 'school_id', '') is not null then
    v_school_id := (new.raw_user_meta_data ->> 'school_id')::uuid;
  elsif v_role_slug = 'school_admin' and v_school_name is not null then
    v_school_slug := trim(both '-' from regexp_replace(
      lower(coalesce(new.raw_user_meta_data ->> 'school_slug', v_school_name)),
      '[^a-z0-9]+',
      '-',
      'g'
    ));

    insert into public.schools (name, slug, contact_email, status)
    values (v_school_name, v_school_slug, new.email, 'trial')
    returning id into v_school_id;
  end if;

  select id
  into v_role_id
  from public.roles
  where slug = v_role_slug
    and school_id is null
  limit 1;

  if v_role_id is null then
    select id
    into v_role_id
    from public.roles
    where slug = 'student'
      and school_id is null
    limit 1;
  end if;

  insert into public.users (id, school_id, role_id, full_name, email)
  values (
    new.id,
    v_school_id,
    v_role_id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id)
  do update set
    school_id = excluded.school_id,
    role_id = excluded.role_id,
    full_name = excluded.full_name,
    email = excluded.email,
    updated_at = now();

  return new;
end;
$$;

create or replace function public.handle_auth_user_updated()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  update public.users
  set
    email = new.email,
    full_name = coalesce(new.raw_user_meta_data ->> 'full_name', public.users.full_name),
    updated_at = now()
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists set_schools_updated_at on public.schools;
create trigger set_schools_updated_at before update on public.schools
for each row execute function public.set_updated_at();

drop trigger if exists set_roles_updated_at on public.roles;
create trigger set_roles_updated_at before update on public.roles
for each row execute function public.set_updated_at();

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists set_teachers_updated_at on public.teachers;
create trigger set_teachers_updated_at before update on public.teachers
for each row execute function public.set_updated_at();

drop trigger if exists set_classes_updated_at on public.classes;
create trigger set_classes_updated_at before update on public.classes
for each row execute function public.set_updated_at();

drop trigger if exists set_teacher_assignments_updated_at on public.teacher_class_assignments;
create trigger set_teacher_assignments_updated_at before update on public.teacher_class_assignments
for each row execute function public.set_updated_at();

drop trigger if exists set_students_updated_at on public.students;
create trigger set_students_updated_at before update on public.students
for each row execute function public.set_updated_at();

drop trigger if exists set_attendance_updated_at on public.attendance;
create trigger set_attendance_updated_at before update on public.attendance
for each row execute function public.set_updated_at();

drop trigger if exists set_fee_structures_updated_at on public.fee_structures;
create trigger set_fee_structures_updated_at before update on public.fee_structures
for each row execute function public.set_updated_at();

drop trigger if exists set_fees_updated_at on public.fees;
create trigger set_fees_updated_at before update on public.fees
for each row execute function public.set_updated_at();

drop trigger if exists set_payments_updated_at on public.payments;
create trigger set_payments_updated_at before update on public.payments
for each row execute function public.set_updated_at();

drop trigger if exists set_exams_updated_at on public.exams;
create trigger set_exams_updated_at before update on public.exams
for each row execute function public.set_updated_at();

drop trigger if exists set_results_updated_at on public.results;
create trigger set_results_updated_at before update on public.results
for each row execute function public.set_updated_at();

drop trigger if exists set_announcements_updated_at on public.announcements;
create trigger set_announcements_updated_at before update on public.announcements
for each row execute function public.set_updated_at();

drop trigger if exists sync_fee_status_from_fees on public.fees;
create trigger sync_fee_status_from_fees
after insert or update of amount, due_date on public.fees
for each row execute function public.handle_fee_status_sync();

drop trigger if exists sync_fee_status_from_payments on public.payments;
create trigger sync_fee_status_from_payments
after insert or update or delete on public.payments
for each row execute function public.handle_fee_status_sync();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
after update of email, raw_user_meta_data on auth.users
for each row execute function public.handle_auth_user_updated();

create or replace function public.get_dashboard_metrics(
  p_range text default 'monthly',
  p_school_id uuid default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_school_id uuid;
  v_start_date date;
begin
  if public.is_super_admin() then
    v_school_id := p_school_id;
  else
    v_school_id := public.current_user_school_id();
  end if;

  v_start_date := case coalesce(p_range, 'monthly')
    when 'daily' then current_date
    when 'weekly' then current_date - interval '6 day'
    when 'yearly' then date_trunc('year', current_date)::date
    else date_trunc('month', current_date)::date
  end;

  return (
    with fee_balances as (
      select
        f.id,
        f.amount,
        coalesce(sum(p.amount), 0) as paid_amount
      from public.fees f
      left join public.payments p on p.fee_id = f.id
      where v_school_id is null or f.school_id = v_school_id
      group by f.id, f.amount
    )
    select jsonb_build_object(
      'total_students',
      coalesce((
        select count(*)
        from public.students s
        where s.active is true
          and (v_school_id is null or s.school_id = v_school_id)
      ), 0),
      'attendance_percentage',
      coalesce((
        select round(
          (
            count(*) filter (where a.status in ('present', 'late', 'excused'))::numeric
            / nullif(count(*), 0)::numeric
          ) * 100,
          2
        )
        from public.attendance a
        where a.attendance_date >= v_start_date
          and (v_school_id is null or a.school_id = v_school_id)
      ), 0),
      'fee_collection',
      coalesce((
        select sum(p.amount)
        from public.payments p
        where p.paid_on >= v_start_date
          and (v_school_id is null or p.school_id = v_school_id)
      ), 0),
      'outstanding_amount',
      coalesce((
        select sum(greatest(fb.amount - fb.paid_amount, 0))
        from fee_balances fb
      ), 0)
    )
  );
end;
$$;

create or replace function public.get_dashboard_trends(
  p_range text default 'monthly',
  p_school_id uuid default null
)
returns table (
  bucket_label text,
  attendance_rate numeric,
  fee_collection numeric,
  new_admissions integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_school_id uuid;
begin
  if public.is_super_admin() then
    v_school_id := p_school_id;
  else
    v_school_id := public.current_user_school_id();
  end if;

  if coalesce(p_range, 'monthly') = 'daily' then
    return query
    with buckets as (
      select generate_series(current_date - interval '6 day', current_date, interval '1 day')::date as bucket_start
    )
    select
      to_char(bucket_start, 'DD Mon')::text,
      coalesce((
        select round(
          (
            count(*) filter (where a.status in ('present', 'late', 'excused'))::numeric
            / nullif(count(*), 0)::numeric
          ) * 100,
          2
        )
        from public.attendance a
        where a.attendance_date = bucket_start
          and (v_school_id is null or a.school_id = v_school_id)
      ), 0),
      coalesce((
        select sum(p.amount)
        from public.payments p
        where p.paid_on = bucket_start
          and (v_school_id is null or p.school_id = v_school_id)
      ), 0),
      coalesce((
        select count(*)::int
        from public.students s
        where s.created_at::date = bucket_start
          and (v_school_id is null or s.school_id = v_school_id)
      ), 0)
    from buckets
    order by bucket_start;
  elsif p_range = 'weekly' then
    return query
    with buckets as (
      select generate_series(
        date_trunc('week', current_date) - interval '7 week',
        date_trunc('week', current_date),
        interval '1 week'
      )::date as bucket_start
    )
    select
      to_char(bucket_start, 'DD Mon')::text,
      coalesce((
        select round(
          (
            count(*) filter (where a.status in ('present', 'late', 'excused'))::numeric
            / nullif(count(*), 0)::numeric
          ) * 100,
          2
        )
        from public.attendance a
        where a.attendance_date >= bucket_start
          and a.attendance_date < bucket_start + interval '1 week'
          and (v_school_id is null or a.school_id = v_school_id)
      ), 0),
      coalesce((
        select sum(p.amount)
        from public.payments p
        where p.paid_on >= bucket_start
          and p.paid_on < bucket_start + interval '1 week'
          and (v_school_id is null or p.school_id = v_school_id)
      ), 0),
      coalesce((
        select count(*)::int
        from public.students s
        where s.created_at >= bucket_start
          and s.created_at < bucket_start + interval '1 week'
          and (v_school_id is null or s.school_id = v_school_id)
      ), 0)
    from buckets
    order by bucket_start;
  elsif p_range = 'yearly' then
    return query
    with buckets as (
      select generate_series(
        date_trunc('year', current_date) - interval '4 year',
        date_trunc('year', current_date),
        interval '1 year'
      )::date as bucket_start
    )
    select
      to_char(bucket_start, 'YYYY')::text,
      coalesce((
        select round(
          (
            count(*) filter (where a.status in ('present', 'late', 'excused'))::numeric
            / nullif(count(*), 0)::numeric
          ) * 100,
          2
        )
        from public.attendance a
        where a.attendance_date >= bucket_start
          and a.attendance_date < bucket_start + interval '1 year'
          and (v_school_id is null or a.school_id = v_school_id)
      ), 0),
      coalesce((
        select sum(p.amount)
        from public.payments p
        where p.paid_on >= bucket_start
          and p.paid_on < bucket_start + interval '1 year'
          and (v_school_id is null or p.school_id = v_school_id)
      ), 0),
      coalesce((
        select count(*)::int
        from public.students s
        where s.created_at >= bucket_start
          and s.created_at < bucket_start + interval '1 year'
          and (v_school_id is null or s.school_id = v_school_id)
      ), 0)
    from buckets
    order by bucket_start;
  else
    return query
    with buckets as (
      select generate_series(
        date_trunc('month', current_date) - interval '5 month',
        date_trunc('month', current_date),
        interval '1 month'
      )::date as bucket_start
    )
    select
      to_char(bucket_start, 'Mon YY')::text,
      coalesce((
        select round(
          (
            count(*) filter (where a.status in ('present', 'late', 'excused'))::numeric
            / nullif(count(*), 0)::numeric
          ) * 100,
          2
        )
        from public.attendance a
        where a.attendance_date >= bucket_start
          and a.attendance_date < bucket_start + interval '1 month'
          and (v_school_id is null or a.school_id = v_school_id)
      ), 0),
      coalesce((
        select sum(p.amount)
        from public.payments p
        where p.paid_on >= bucket_start
          and p.paid_on < bucket_start + interval '1 month'
          and (v_school_id is null or p.school_id = v_school_id)
      ), 0),
      coalesce((
        select count(*)::int
        from public.students s
        where s.created_at >= bucket_start
          and s.created_at < bucket_start + interval '1 month'
          and (v_school_id is null or s.school_id = v_school_id)
      ), 0)
    from buckets
    order by bucket_start;
  end if;
end;
$$;

alter table public.schools enable row level security;
alter table public.roles enable row level security;
alter table public.users enable row level security;
alter table public.teachers enable row level security;
alter table public.classes enable row level security;
alter table public.teacher_class_assignments enable row level security;
alter table public.students enable row level security;
alter table public.attendance enable row level security;
alter table public.fee_structures enable row level security;
alter table public.fees enable row level security;
alter table public.payments enable row level security;
alter table public.exams enable row level security;
alter table public.results enable row level security;
alter table public.announcements enable row level security;

create policy "schools_select_policy"
on public.schools
for select
using (public.is_super_admin() or id = public.current_user_school_id());

create policy "schools_manage_policy"
on public.schools
for all
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "roles_select_policy"
on public.roles
for select
using (
  public.is_super_admin()
  or school_id is null
  or school_id = public.current_user_school_id()
);

create policy "roles_manage_policy"
on public.roles
for all
using (public.is_super_admin())
with check (public.is_super_admin());

create policy "users_select_policy"
on public.users
for select
using (
  public.is_super_admin()
  or id = auth.uid()
  or (
    school_id = public.current_user_school_id()
    and public.current_user_role() in ('school_admin', 'teacher')
  )
);

create policy "users_insert_policy"
on public.users
for insert
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "users_update_policy"
on public.users
for update
using (
  public.is_super_admin()
  or id = auth.uid()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or id = auth.uid()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "users_delete_policy"
on public.users
for delete
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "teachers_select_policy"
on public.teachers
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or user_id = auth.uid()
    )
  )
);

create policy "teachers_manage_policy"
on public.teachers
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "classes_select_policy"
on public.classes
for select
using (public.user_can_access_class(id));

create policy "classes_manage_policy"
on public.classes
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "teacher_assignments_select_policy"
on public.teacher_class_assignments
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or public.is_teacher_for_class(class_id)
      or public.user_can_access_class(class_id)
    )
  )
);

create policy "teacher_assignments_manage_policy"
on public.teacher_class_assignments
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "students_select_policy"
on public.students
for select
using (public.user_can_access_student(id));

create policy "students_manage_policy"
on public.students
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "attendance_select_policy"
on public.attendance
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or public.is_teacher_for_class(class_id)
      or exists (
        select 1
        from public.students s
        where s.id = attendance.student_id
          and s.user_id = auth.uid()
      )
    )
  )
);

create policy "attendance_manage_policy"
on public.attendance
for all
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or public.is_teacher_for_class(class_id)
    )
  )
)
with check (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or public.is_teacher_for_class(class_id)
    )
  )
);

create policy "fee_structures_select_policy"
on public.fee_structures
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() in ('school_admin', 'teacher')
      or public.user_can_access_class(class_id)
    )
  )
);

create policy "fee_structures_manage_policy"
on public.fee_structures
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "fees_select_policy"
on public.fees
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or exists (
        select 1
        from public.students s
        where s.id = fees.student_id
          and s.user_id = auth.uid()
      )
    )
  )
);

create policy "fees_manage_policy"
on public.fees
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "payments_select_policy"
on public.payments
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or exists (
        select 1
        from public.students s
        where s.id = payments.student_id
          and s.user_id = auth.uid()
      )
    )
  )
);

create policy "payments_manage_policy"
on public.payments
for all
using (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
)
with check (
  public.is_super_admin()
  or (
    public.current_user_role() = 'school_admin'
    and school_id = public.current_user_school_id()
  )
);

create policy "exams_select_policy"
on public.exams
for select
using (public.user_can_access_exam(id));

create policy "exams_manage_policy"
on public.exams
for all
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or (
        public.current_user_role() = 'teacher'
        and public.is_teacher_for_class(class_id)
      )
    )
  )
)
with check (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or (
        public.current_user_role() = 'teacher'
        and public.is_teacher_for_class(class_id)
      )
    )
  )
);

create policy "results_select_policy"
on public.results
for select
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or public.user_can_access_exam(exam_id)
      or exists (
        select 1
        from public.students s
        where s.id = results.student_id
          and s.user_id = auth.uid()
      )
    )
  )
);

create policy "results_manage_policy"
on public.results
for all
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or (
        public.current_user_role() = 'teacher'
        and exists (
          select 1
          from public.exams e
          where e.id = results.exam_id
            and public.is_teacher_for_class(e.class_id)
        )
      )
    )
  )
)
with check (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or (
        public.current_user_role() = 'teacher'
        and exists (
          select 1
          from public.exams e
          where e.id = results.exam_id
            and public.is_teacher_for_class(e.class_id)
        )
      )
    )
  )
);

create policy "announcements_select_policy"
on public.announcements
for select
using (public.can_view_announcement(scope, target_class_id, school_id));

create policy "announcements_manage_policy"
on public.announcements
for all
using (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and (
      public.current_user_role() = 'school_admin'
      or (
        public.current_user_role() = 'teacher'
        and posted_by = auth.uid()
      )
    )
  )
)
with check (
  public.is_super_admin()
  or (
    school_id = public.current_user_school_id()
    and public.current_user_role() in ('school_admin', 'teacher')
  )
);
