-- LINCSSA records: initial schema
-- Public visitors can read published records. Only signed-in admins can write.
-- Every change is written to audit_log. Deletes are soft (deleted_at) so records are never lost.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type level as enum ('department', 'faculty', 'college', 'union');
create type tenure_status as enum ('elect', 'serving', 'former');
create type seat_kind as enum ('executive', 'parliament', 'committee');
create type admin_role as enum ('super_admin', 'editor');
create type document_kind as enum ('constitution', 'annual_report', 'stewardship_report', 'other');

-- ---------------------------------------------------------------------------
-- Admins: one row per Supabase Auth user allowed to edit
-- ---------------------------------------------------------------------------
create table admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role admin_role not null default 'editor',
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create or replace function is_super_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid() and role = 'super_admin');
$$;

-- ---------------------------------------------------------------------------
-- Core records
-- ---------------------------------------------------------------------------
create table sessions (
  id uuid primary key default gen_random_uuid(),
  label text not null unique,                 -- e.g. '2025/2026'
  starts_on date,
  sworn_in_on date,                           -- handover date
  ends_on date,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create unique index one_current_session on sessions (is_current) where is_current and deleted_at is null;

create table people (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  honorific text,                             -- 'Comr.', 'Rt. Hon. Comr.'
  alias text,                                 -- 'AQG', 'Teesticks'
  photo_path text,                            -- path in the 'portraits' storage bucket
  photo_consent boolean not null default false,
  bio text,
  graduation_set text,                        -- e.g. 'Class of 2026'
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Contact details live apart from people so they can never leak through a public read.
create table people_private (
  person_id uuid primary key references people (id) on delete cascade,
  matric_no text,
  phone text,
  email text,
  notes text,
  updated_at timestamptz not null default now()
);

-- Offices, parliament seats and committee roles, with their constitutional rank.
create table positions (
  id uuid primary key default gen_random_uuid(),
  title text not null,                        -- 'President', 'Speaker', 'Chair, Editorial Board'
  kind seat_kind not null default 'executive',
  level level not null,
  rank smallint not null default 50,          -- lower = more senior
  body text,                                  -- committee name when kind = 'committee'
  unique nulls not distinct (title, level, kind, body)
);

create table tenures (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people (id),
  position_id uuid not null references positions (id),
  session_id uuid references sessions (id),   -- null while not yet confirmed
  status tenure_status not null default 'former',
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index tenures_person on tenures (person_id) where deleted_at is null;
create index tenures_session on tenures (session_id) where deleted_at is null;

create table recognitions (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people (id),
  honour text not null,                       -- 'Outstanding Executive', 'Certificate of Merit', ...
  citation text,
  session_id uuid references sessions (id),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table milestones (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  session_id uuid references sessions (id),
  occurred_on date,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table milestone_people (
  milestone_id uuid references milestones (id) on delete cascade,
  person_id uuid references people (id),
  primary key (milestone_id, person_id)
);

create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind document_kind not null,
  level level not null default 'department',
  session_id uuid references sessions (id),
  file_path text not null,                    -- path in the 'documents' storage bucket
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- ---------------------------------------------------------------------------
-- Audit log: who changed what, and when
-- ---------------------------------------------------------------------------
create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid default auth.uid(),
  table_name text not null,
  row_id text,
  action text not null,                       -- INSERT / UPDATE / DELETE
  before jsonb,
  after jsonb
);

create or replace function write_audit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (table_name, row_id, action, before, after)
  values (
    tg_table_name,
    coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id', to_jsonb(new) ->> 'person_id', to_jsonb(old) ->> 'person_id', to_jsonb(new) ->> 'user_id', to_jsonb(old) ->> 'user_id'),
    tg_op,
    case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
    case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end
  );
  return coalesce(new, old);
end;
$$;

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['sessions','people','people_private','positions','tenures','recognitions','milestones','documents','admins'] loop
    execute format('create trigger %I_audit after insert or update or delete on %I for each row execute function write_audit()', t, t);
  end loop;
  foreach t in array array['sessions','people','people_private','tenures','milestones'] loop
    execute format('create trigger %I_touch before update on %I for each row execute function touch_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table admins enable row level security;
alter table sessions enable row level security;
alter table people enable row level security;
alter table people_private enable row level security;
alter table positions enable row level security;
alter table tenures enable row level security;
alter table recognitions enable row level security;
alter table milestones enable row level security;
alter table milestone_people enable row level security;
alter table documents enable row level security;
alter table audit_log enable row level security;

-- Public reads: only published, non-deleted rows.
create policy "public read sessions" on sessions for select using (deleted_at is null);
create policy "public read people" on people for select using (is_published and deleted_at is null);
create policy "public read positions" on positions for select using (true);
create policy "public read tenures" on tenures for select using (
  deleted_at is null and exists (select 1 from people p where p.id = person_id and p.is_published and p.deleted_at is null)
);
create policy "public read recognitions" on recognitions for select using (deleted_at is null);
create policy "public read milestones" on milestones for select using (is_published and deleted_at is null);
create policy "public read milestone_people" on milestone_people for select using (true);
create policy "public read documents" on documents for select using (is_published and deleted_at is null);

-- Admins: full read and write on records. people_private and audit_log are admin-only.
create policy "admin all sessions" on sessions for all using (is_admin()) with check (is_admin());
create policy "admin all people" on people for all using (is_admin()) with check (is_admin());
create policy "admin all people_private" on people_private for all using (is_admin()) with check (is_admin());
create policy "admin all positions" on positions for all using (is_admin()) with check (is_admin());
create policy "admin all tenures" on tenures for all using (is_admin()) with check (is_admin());
create policy "admin all recognitions" on recognitions for all using (is_admin()) with check (is_admin());
create policy "admin all milestones" on milestones for all using (is_admin()) with check (is_admin());
create policy "admin all milestone_people" on milestone_people for all using (is_admin()) with check (is_admin());
create policy "admin all documents" on documents for all using (is_admin()) with check (is_admin());
create policy "admin read audit" on audit_log for select using (is_admin());

-- Only super admins manage who is an admin.
create policy "admins read self or super" on admins for select using (user_id = auth.uid() or is_super_admin());
create policy "super admin manages admins" on admins for all using (is_super_admin()) with check (is_super_admin());

-- ---------------------------------------------------------------------------
-- Storage buckets (public read, admin write)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('portraits', 'portraits', true), ('documents', 'documents', true)
on conflict (id) do nothing;

create policy "admin upload" on storage.objects for insert with check (bucket_id in ('portraits', 'documents') and is_admin());
create policy "admin update" on storage.objects for update using (bucket_id in ('portraits', 'documents') and is_admin());
create policy "admin delete" on storage.objects for delete using (bucket_id in ('portraits', 'documents') and is_admin());

-- ---------------------------------------------------------------------------
-- Positions from the FACSA / COHACSA constitutions (LINCSSA mirrors FACSA until its own constitution is received)
-- ---------------------------------------------------------------------------
insert into positions (title, kind, level, rank) values
  ('President', 'executive', 'department', 1),
  ('Vice President', 'executive', 'department', 2),
  ('Auditor General', 'executive', 'department', 3),
  ('General Secretary', 'executive', 'department', 4),
  ('Assistant General Secretary', 'executive', 'department', 5),
  ('Public Relations Officer', 'executive', 'department', 6),
  ('Public Relations Officer II', 'executive', 'department', 7),
  ('Financial Secretary', 'executive', 'department', 8),
  ('Treasurer', 'executive', 'department', 9),
  ('Social Director', 'executive', 'department', 10),
  ('Sports Director', 'executive', 'department', 11),
  ('Welfare Director', 'executive', 'department', 12),
  ('President', 'executive', 'faculty', 1),
  ('Vice President', 'executive', 'faculty', 2),
  ('Public Relations Officer', 'executive', 'faculty', 6),
  ('Public Relations Officer II', 'executive', 'faculty', 7),
  ('Director of Socials', 'executive', 'faculty', 10),
  ('President', 'executive', 'college', 1),
  ('Speaker', 'parliament', 'faculty', 1),
  ('Speaker', 'parliament', 'college', 1),
  ('Honourable Member', 'parliament', 'faculty', 5),
  ('Honourable Member', 'parliament', 'college', 5);

insert into positions (title, kind, level, rank, body) values
  ('Chair', 'committee', 'department', 1, 'Editorial Board'),
  ('Member', 'committee', 'department', 5, 'Editorial Board'),
  ('Chair', 'committee', 'department', 1, 'PRO Committee'),
  ('Member', 'committee', 'department', 5, 'PRO Committee'),
  ('Member', 'committee', 'college', 5, 'Electoral Committee');

-- ---------------------------------------------------------------------------
-- Admin helpers (called from the admin dashboard)
-- ---------------------------------------------------------------------------

-- Give an existing Supabase user (invited from Authentication → Users) access to the admin.
create or replace function add_admin_by_email(p_email text, p_full_name text, p_role admin_role default 'editor')
returns void language plpgsql security definer set search_path = public, auth as $$
declare v_user uuid;
begin
  if not is_super_admin() then raise exception 'Only a super admin can add admins'; end if;
  select id into v_user from auth.users where lower(email) = lower(p_email);
  if v_user is null then raise exception 'No user with that email. Invite them in Supabase first.'; end if;
  insert into admins (user_id, full_name, role) values (v_user, p_full_name, p_role)
  on conflict (user_id) do update set full_name = excluded.full_name, role = excluded.role;
end;
$$;

-- Admin list with emails, for super admins.
create or replace function list_admins()
returns table (user_id uuid, full_name text, role admin_role, email text, created_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select a.user_id, a.full_name, a.role, u.email::text, a.created_at
  from admins a join auth.users u on u.id = a.user_id
  where is_super_admin()
  order by a.created_at;
$$;

-- Handover: everyone "elect" in the current session becomes "serving"; last session's serving officers become "former".
create or replace function swear_in_current_council(p_sworn_in_on date default current_date)
returns integer language plpgsql security definer set search_path = public as $$
declare v_session uuid; v_count integer;
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  select id into v_session from sessions where is_current and deleted_at is null;
  if v_session is null then raise exception 'Set a current session first'; end if;
  update tenures set status = 'former'
    where status = 'serving' and session_id is distinct from v_session and deleted_at is null
      and position_id in (select id from positions where level = 'department');
  update tenures set status = 'serving' where session_id = v_session and status = 'elect' and deleted_at is null;
  get diagnostics v_count = row_count;
  update sessions set sworn_in_on = p_sworn_in_on where id = v_session;
  return v_count;
end;
$$;

-- Make one session current (clears the flag on all others first).
create or replace function set_current_session(p_session uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Not allowed'; end if;
  update sessions set is_current = false where is_current;
  update sessions set is_current = true where id = p_session;
end;
$$;
