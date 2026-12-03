-- Run once in the Supabase SQL editor before enabling the daily briefing UI.
-- The table is server-only. The app uses its existing Supabase secret key through PostgREST.

create table if not exists public.daily_briefings (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    local_date date not null,
    timezone text not null check (char_length(timezone) between 1 and 80),
    status text not null default 'generating' check (status in ('generating', 'ready')),
    claim_token uuid not null,
    lease_expires_at timestamptz not null,
    briefing jsonb,
    generated_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint daily_briefings_user_local_date_key unique (user_id, local_date),
    constraint daily_briefings_ready_payload_check check (
        status <> 'ready' or (briefing is not null and generated_at is not null)
    )
);

create index if not exists daily_briefings_generation_lease_idx
    on public.daily_briefings (status, lease_expires_at);

alter table public.daily_briefings enable row level security;
revoke all on table public.daily_briefings from public, anon, authenticated;
grant select, insert, update, delete on table public.daily_briefings to service_role;

-- Atomically creates or claims the one row for a profile's local calendar day.
-- A still-valid lease means another browser tab/request is preparing the briefing.
create or replace function public.claim_daily_briefing(
    p_user_id uuid,
    p_local_date date,
    p_timezone text,
    p_claim_token uuid
)
returns setof public.daily_briefings
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_row public.daily_briefings%rowtype;
begin
    insert into public.daily_briefings (
        user_id, local_date, timezone, status, claim_token, lease_expires_at
    ) values (
        p_user_id, p_local_date, p_timezone, 'generating', p_claim_token,
        pg_catalog.clock_timestamp() + interval '2 minutes'
    )
    on conflict (user_id, local_date) do nothing;

    select * into v_row
    from public.daily_briefings
    where user_id = p_user_id and local_date = p_local_date
    for update;

    if v_row.status = 'ready'
       or (v_row.status = 'generating' and v_row.lease_expires_at > pg_catalog.clock_timestamp()) then
        return next v_row;
        return;
    end if;

    update public.daily_briefings
    set timezone = p_timezone,
        status = 'generating',
        claim_token = p_claim_token,
        lease_expires_at = pg_catalog.clock_timestamp() + interval '2 minutes',
        updated_at = pg_catalog.clock_timestamp()
    where id = v_row.id
    returning * into v_row;

    return next v_row;
end;
$$;

revoke all on function public.claim_daily_briefing(uuid, date, text, uuid) from public, anon, authenticated;
grant execute on function public.claim_daily_briefing(uuid, date, text, uuid) to service_role;
