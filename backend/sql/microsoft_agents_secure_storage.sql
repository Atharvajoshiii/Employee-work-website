create table if not exists public.microsoft_oauth_states (
    state text primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    service text not null check (service in ('teams', 'outlook')),
    expires_at timestamptz not null,
    created_at timestamptz not null default now()
);

create table if not exists public.microsoft_teams_connections (
    user_id uuid primary key references auth.users(id) on delete cascade,
    encrypted_token text not null,
    granted_scopes text[] not null default '{}',
    expires_at timestamptz not null,
    connected_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table if not exists public.microsoft_outlook_connections (
    user_id uuid primary key references auth.users(id) on delete cascade,
    encrypted_token text not null,
    granted_scopes text[] not null default '{}',
    expires_at timestamptz not null,
    connected_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

alter table public.microsoft_oauth_states enable row level security;
alter table public.microsoft_teams_connections enable row level security;
alter table public.microsoft_outlook_connections enable row level security;
revoke all on public.microsoft_oauth_states, public.microsoft_teams_connections, public.microsoft_outlook_connections from anon, authenticated;
grant all on public.microsoft_oauth_states, public.microsoft_teams_connections, public.microsoft_outlook_connections to service_role;

create index if not exists microsoft_oauth_states_expiry_idx on public.microsoft_oauth_states (expires_at);
