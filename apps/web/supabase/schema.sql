-- Core tables
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  owner uuid,
  full_name text not null,
  email text,
  goal text,
  created_at timestamptz default now()
);
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  meta jsonb not null,
  days jsonb not null,
  created_at timestamptz default now()
);
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  date date not null default now(),
  rpe int,
  notes text,
  created_at timestamptz default now()
);
create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  video_url text,
  tags text[] default '{}',
  created_at timestamptz default now()
);
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete cascade,
  date date not null default now(),
  weight_kg numeric(6,2),
  pain_scale int,
  notes text
);
create table if not exists public.strava_tokens (
  user_id uuid,
  access_token text,
  refresh_token text,
  expires_at bigint,
  athlete jsonb,
  updated_at timestamptz default now()
);
alter table public.clients enable row level security;
alter table public.programs enable row level security;
alter table public.sessions enable row level security;
alter table public.exercises enable row level security;
alter table public.checkins enable row level security;
create policy if not exists "clients_read" on public.clients for select using (true);
create policy if not exists "clients_insert" on public.clients for insert with check (true);
create policy if not exists "programs_read" on public.programs for select using (true);
create policy if not exists "programs_insert" on public.programs for insert with check (true);
create policy if not exists "sessions_read" on public.sessions for select using (true);
create policy if not exists "sessions_insert" on public.sessions for insert with check (true);
create policy if not exists "exercises_read" on public.exercises for select using (true);
create policy if not exists "exercises_insert" on public.exercises for insert with check (true);
create policy if not exists "checkins_read" on public.checkins for select using (true);
create policy if not exists "checkins_insert" on public.checkins for insert with check (true);
insert into public.clients (full_name, email, goal)
values ('Andrei Popescu','andrei@example.com','Hypertrophy')
  on conflict do nothing;
insert into public.sessions (client_id, rpe, notes)
select id, 7, 'Week 1 Day 1' from public.clients limit 1;
