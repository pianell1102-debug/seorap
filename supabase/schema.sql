-- 서랍 집 DB 스키마. Supabase 대시보드 → SQL Editor에 붙여넣고 실행하세요.
-- 서버(service role 키)에서만 접근하므로 RLS를 켜고 공개 정책은 만들지 않아요.

create table if not exists houses (
  id text primary key,
  owner_name text not null check (char_length(owner_name) between 1 and 12),
  owner_key_hash text not null,
  start_day smallint not null check (start_day between 1 and 31),
  opened_days smallint[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  house_id text not null references houses(id) on delete cascade,
  day smallint not null check (day between 1 and 31),
  question_idx smallint not null,
  body text not null check (char_length(body) between 1 and 300),
  author_name text check (author_name is null or char_length(author_name) between 1 and 12),
  created_at timestamptz not null default now()
);

create index if not exists notes_house_day on notes (house_id, day);

alter table houses enable row level security;
alter table notes enable row level security;

-- 서버(service_role)가 테이블을 쓸 수 있도록 권한을 줘요. 새 Supabase 프로젝트는 SQL로 만든 테이블에 자동으로 주지 않아요.
grant usage on schema public to service_role;
grant all on table public.houses to service_role;
grant all on table public.notes to service_role;
