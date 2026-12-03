-- Applied to the PinePal Supabase project as migration jira_agent_secure_storage.
-- These tables are backend-only: mobile roles have no table privileges or RLS policies.
create table if not exists public.jira_connections (
    user_id uuid primary key references auth.users(id) on delete cascade,
    cloud_id text not null,
    site_url text not null,
    access_token text not null,
    refresh_token text not null,
    expires_at timestamptz not null,
    granted_scopes text[] not null default '{}',
    connected_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.jira_oauth_states (
    state text primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    expires_at timestamptz not null
);

create table if not exists public.jira_pending_actions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    action_type text not null,
    payload jsonb not null,
    expires_at timestamptz not null default now() + interval '10 minutes',
    consumed_at timestamptz,
    created_at timestamptz not null default now()
);

create index if not exists jira_oauth_states_expires_at_idx on public.jira_oauth_states (expires_at);
create index if not exists jira_pending_actions_user_created_idx on public.jira_pending_actions (user_id, created_at desc);
create index if not exists jira_pending_actions_expires_at_idx on public.jira_pending_actions (expires_at);

alter table public.jira_connections enable row level security;
alter table public.jira_oauth_states enable row level security;
alter table public.jira_pending_actions enable row level security;
revoke all on public.jira_connections, public.jira_oauth_states, public.jira_pending_actions from anon, authenticated;
grant all on public.jira_connections, public.jira_oauth_states, public.jira_pending_actions to service_role;
