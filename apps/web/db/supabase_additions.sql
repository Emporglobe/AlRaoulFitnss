-- Extensions
create extension if not exists "pgcrypto";

-- New tables
create table if not exists public.stripe_events (
  id serial primary key,
  idempotency_key text unique,
  type text,
  payload jsonb,
  created_at timestamptz default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text,
  status text,
  price_id text,
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.strava_events (
  id bigint generated always as identity primary key,
  object_type text,
  object_id text,
  aspect_type text,
  updates jsonb,
  owner_id text,
  subscription_id bigint,
  event_time timestamptz default now()
);

-- Policies (demo-open)
alter table public.stripe_events enable row level security;
drop policy if exists stripe_events_select on public.stripe_events;
drop policy if exists stripe_events_insert on public.stripe_events;
create policy stripe_events_select on public.stripe_events for select using (true);
create policy stripe_events_insert on public.stripe_events for insert with check (true);

alter table public.subscriptions enable row level security;
drop policy if exists subscriptions_select on public.subscriptions;
drop policy if exists subscriptions_insert on public.subscriptions;
drop policy if exists subscriptions_update on public.subscriptions;
create policy subscriptions_select on public.subscriptions for select using (true);
create policy subscriptions_insert on public.subscriptions for insert with check (true);
create policy subscriptions_update on public.subscriptions for update using (true);

alter table public.strava_events enable row level security;
drop policy if exists strava_events_select on public.strava_events;
drop policy if exists strava_events_insert on public.strava_events;
create policy strava_events_select on public.strava_events for select using (true);
create policy strava_events_insert on public.strava_events for insert with check (true);
