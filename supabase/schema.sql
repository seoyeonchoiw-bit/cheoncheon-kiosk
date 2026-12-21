-- 천천히 키오스크 — Supabase 표와 보안 규칙 (docs/PRD.md 7장)
-- Supabase 대시보드 → SQL Editor에 붙여 넣고 Run 하면 됩니다. 여러 번 실행해도 괜찮아요.
-- 실명·연락처·나이·위치는 저장하지 않습니다.

-- 표 1. 연습한 사람 (id = 익명 로그인 손님 번호)
create table if not exists public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 10),
  created_at timestamptz not null default now()
);

-- 표 2. 연습 기록
create table if not exists public.practice_sessions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null default auth.uid() references public.players (id) on delete cascade,
  kind text not null check (kind in ('cafe', 'train')),
  mode text not null check (mode in ('guide', 'solo', 'challenge')),
  level smallint not null default 1 check (level between 1 and 2),
  mission_id text not null check (char_length(mission_id) <= 50),
  duration_sec integer not null check (duration_sec between 0 and 86400),
  mistakes integer not null check (mistakes between 0 and 1000),
  mistakes_by_step jsonb not null default '{}'::jsonb,
  success boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists practice_sessions_player_idx
  on public.practice_sessions (player_id, created_at);

-- 보안 규칙(RLS): 자기 줄만 읽고 쓰기
alter table public.players enable row level security;
alter table public.practice_sessions enable row level security;

drop policy if exists "players: 내 줄 읽기" on public.players;
create policy "players: 내 줄 읽기" on public.players
  for select to authenticated using (id = auth.uid());

drop policy if exists "players: 내 줄 만들기" on public.players;
create policy "players: 내 줄 만들기" on public.players
  for insert to authenticated with check (id = auth.uid());

drop policy if exists "players: 내 닉네임 고치기" on public.players;
create policy "players: 내 닉네임 고치기" on public.players
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "sessions: 내 기록 읽기" on public.practice_sessions;
create policy "sessions: 내 기록 읽기" on public.practice_sessions
  for select to authenticated using (player_id = auth.uid());

drop policy if exists "sessions: 내 기록 추가" on public.practice_sessions;
create policy "sessions: 내 기록 추가" on public.practice_sessions
  for insert to authenticated with check (player_id = auth.uid());

-- 기록 고치기·지우기 규칙은 만들지 않음 (= 아무도 못 함)

-- 익명 사용자에게 필요한 권한만
grant select, insert, update on public.players to authenticated;
grant select, insert on public.practice_sessions to authenticated;
