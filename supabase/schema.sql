-- ZÁKLADNÍ SCHÉMA ŠKOLNÍHO SYSTÉMU
-- Spusť v Supabase: SQL Editor > New query.
-- Role spravuje pouze důvěryhodný administrátor; nikdy nedávej service_role klíč do frontendu.

create type public.app_role as enum ('student', 'parent', 'teacher', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now()
);

create table public.classes (
  id bigint generated always as identity primary key,
  name text not null unique,
  school_year text not null
);

create table public.subjects (
  id bigint generated always as identity primary key,
  name text not null unique,
  short_name text
);

create table public.class_members (
  class_id bigint references public.classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  primary key (class_id, student_id)
);

create table public.grades (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  teacher_id uuid not null references public.profiles(id),
  subject_id bigint not null references public.subjects(id),
  value numeric(3,2) not null check (value between 1 and 5),
  note text,
  graded_at date not null default current_date,
  created_at timestamptz not null default now()
);

create table public.attendance (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles(id) on delete cascade,
  subject_id bigint references public.subjects(id),
  lesson_date date not null,
  status text not null check (status in ('present','absent','late','excused')),
  note text,
  created_at timestamptz not null default now()
);

create table public.lessons (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes(id) on delete cascade,
  subject_id bigint not null references public.subjects(id),
  teacher_id uuid not null references public.profiles(id),
  weekday smallint not null check (weekday between 1 and 5),
  period smallint not null check (period between 1 and 12),
  room text
);

create table public.assignments (
  id bigint generated always as identity primary key,
  class_id bigint not null references public.classes(id) on delete cascade,
  subject_id bigint not null references public.subjects(id),
  teacher_id uuid not null references public.profiles(id),
  title text not null,
  description text,
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.messages (
  id bigint generated always as identity primary key,
  sender_id uuid not null references public.profiles(id),
  recipient_id uuid not null references public.profiles(id),
  subject text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.current_role()
returns public.app_role
language sql stable security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select coalesce(public.current_role() in ('teacher','admin'), false)
$$;

alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.subjects enable row level security;
alter table public.class_members enable row level security;
alter table public.grades enable row level security;
alter table public.attendance enable row level security;
alter table public.lessons enable row level security;
alter table public.assignments enable row level security;
alter table public.messages enable row level security;

-- Profily: uživatel vidí svůj profil; zaměstnanci vidí profily školy.
create policy "profile self read" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_staff());
create policy "profile self update limited" on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());

create policy "authenticated read classes" on public.classes for select to authenticated using (true);
create policy "authenticated read subjects" on public.subjects for select to authenticated using (true);
create policy "staff manage classes" on public.classes for all to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy "staff manage subjects" on public.subjects for all to authenticated
using (public.is_staff()) with check (public.is_staff());

create policy "class members visible to self or staff" on public.class_members for select to authenticated
using (student_id = auth.uid() or public.is_staff());
create policy "staff manage class members" on public.class_members for all to authenticated
using (public.is_staff()) with check (public.is_staff());

create policy "student reads own grades; staff reads all" on public.grades for select to authenticated
using (student_id = auth.uid() or public.is_staff());
create policy "teachers create grades" on public.grades for insert to authenticated
with check (public.current_role() in ('teacher','admin') and teacher_id = auth.uid());
create policy "teachers update grades" on public.grades for update to authenticated
using (public.current_role() in ('teacher','admin')) with check (public.current_role() in ('teacher','admin'));

create policy "attendance own or staff read" on public.attendance for select to authenticated
using (student_id = auth.uid() or public.is_staff());
create policy "staff manage attendance" on public.attendance for all to authenticated
using (public.is_staff()) with check (public.is_staff());

create policy "authenticated read lessons" on public.lessons for select to authenticated using (true);
create policy "staff manage lessons" on public.lessons for all to authenticated
using (public.is_staff()) with check (public.is_staff());

create policy "authenticated read assignments" on public.assignments for select to authenticated using (true);
create policy "staff manage assignments" on public.assignments for all to authenticated
using (public.is_staff()) with check (public.is_staff());

create policy "messages participants read" on public.messages for select to authenticated
using (sender_id = auth.uid() or recipient_id = auth.uid() or public.current_role() = 'admin');
create policy "messages sender create" on public.messages for insert to authenticated
with check (sender_id = auth.uid());
create policy "recipient marks read" on public.messages for update to authenticated
using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

-- Upozornění: rodičovské vazby, odevzdávání úkolů, přílohy a omluvenky
-- vyžadují další tabulky a specifické RLS politiky před produkčním nasazením.
