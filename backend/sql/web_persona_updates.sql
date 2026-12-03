-- Run once in the Supabase SQL editor.
-- Stores the option a profile chose in the Decision Center (POST /api/v1/decisions/{id}/confirm).
-- Server-only table, same access model as the other PinePal tables.
create table if not exists public.decision_records (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    decision_id text not null check (char_length(decision_id) between 1 and 80),
    option_id text not null check (char_length(option_id) between 1 and 40),
    confirmed_at timestamptz not null default now()
);

create index if not exists decision_records_user_decision_idx
    on public.decision_records (user_id, decision_id, confirmed_at desc);

alter table public.decision_records enable row level security;
revoke all on public.decision_records from anon, authenticated;
grant all on public.decision_records to service_role;
