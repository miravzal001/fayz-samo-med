create extension if not exists pgcrypto;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  rating integer not null check (rating between 1 and 5),
  text text not null check (char_length(text) between 1 and 1000),
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

create table if not exists public.visitors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  phone text not null default '' check (phone = '' or char_length(phone) between 9 and 30),
  created_at timestamptz not null default now()
);

alter table public.visitors enable row level security;

create table if not exists public.site_settings (
  id text primary key check (id = 'main'),
  settings jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
