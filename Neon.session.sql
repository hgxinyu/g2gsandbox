-- AfterSchool Loop - initial data model for Neon (Postgres)

create schema if not exists pelpickup;
set search_path to pelpickup, public;

create extension if not exists pgcrypto;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type user_role as enum ('admin', 'dispatcher', 'driver', 'parent');
  end if;
  if not exists (select 1 from pg_type where typname = 'assignment_status') then
    create type assignment_status as enum (
      'planned',
      'en_route',
      'arrived',
      'picked_up',
      'no_show',
      'canceled'
    );
  end if;
end $$;

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  role user_role not null,
  first_name text,
  last_name text,
  display_name text,
  email text unique,
  phone text,
  preferred_language text default 'en',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  address_line1 text,
  address_line2 text,
  state text,
  postal_code text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name, city)
);

create table if not exists schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  address_line1 text,
  address_line2 text,
  state text,
  postal_code text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name, city)
);

drop table if exists students cascade;
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  preferred_language text default 'en',
  school_id uuid references schools(id),
  site_id uuid references sites(id),
  grade text,
  pickup_notes text,
  medical_notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists guardians (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  relationship text,
  created_at timestamptz not null default now()
);

create table if not exists student_guardians (
  student_id uuid not null references students(id) on delete cascade,
  guardian_id uuid not null references guardians(id) on delete cascade,
  is_primary boolean not null default false,
  authorized_pickup boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (student_id, guardian_id)
);

create table if not exists vehicles (
  id uuid primary key default gen_random_uuid(),
  label text,
  plate text,
  capacity integer,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  license_number text,
  license_state text,
  vehicle_id uuid references vehicles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id)
);

create table if not exists driver_sites (
  driver_id uuid not null references drivers(id) on delete cascade,
  site_id uuid not null references sites(id) on delete cascade,
  primary key (driver_id, site_id)
);

create table if not exists pickup_plans (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  service_date date not null,
  created_by uuid references users(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (site_id, service_date)
);

create table if not exists pickup_assignments (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references pickup_plans(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  school_id uuid references schools(id),
  driver_id uuid references drivers(id) on delete set null,
  pickup_time time,
  pickup_location text,
  notes text,
  status assignment_status not null default 'planned',
  updated_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pickup_assignment_events (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references pickup_assignments(id) on delete cascade,
  event_type text not null,
  previous_values jsonb,
  new_values jsonb,
  actor_user_id uuid references users(id) on delete set null,
  occurred_at timestamptz not null default now()
);

create table if not exists pickup_plan_events (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references pickup_plans(id) on delete cascade,
  event_type text not null,
  previous_values jsonb,
  new_values jsonb,
  actor_user_id uuid references users(id) on delete set null,
  occurred_at timestamptz not null default now()
);

create table if not exists pickup_templates (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pickup_template_assignments (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references pickup_templates(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  school_id uuid references schools(id),
  driver_id uuid references drivers(id) on delete set null,
  pickup_time time,
  pickup_location text,
  notes text,
  recurrence_rule text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_template_site on pickup_templates(site_id);
create index if not exists idx_template_assignments_template on pickup_template_assignments(template_id);

create index if not exists idx_students_site on students(site_id);
create index if not exists idx_students_school on students(school_id);
create index if not exists idx_plans_date on pickup_plans(service_date);
create index if not exists idx_assignments_plan on pickup_assignments(plan_id);
create index if not exists idx_assignments_driver on pickup_assignments(driver_id);
create index if not exists idx_assignments_status on pickup_assignments(status);
create index if not exists idx_assignment_events_assignment on pickup_assignment_events(assignment_id);
create index if not exists idx_plan_events_plan on pickup_plan_events(plan_id);
