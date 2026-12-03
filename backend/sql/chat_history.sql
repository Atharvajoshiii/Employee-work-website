-- PinePal agent chat history. These tables are backend-only; access is scoped
-- by the authenticated user in the API before using the server-side key.
create table if not exists public.chat_conversations (
    id uuid primary key,
    user_id uuid not null references auth.users(id) on delete cascade,
    title text not null check (char_length(title) between 1 and 120),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (id, user_id)
);

create index if not exists chat_conversations_user_updated_idx
    on public.chat_conversations (user_id, updated_at desc);

create table if not exists public.chat_messages (
    id uuid primary key,
    conversation_id uuid not null,
    user_id uuid not null references auth.users(id) on delete cascade,
    role text not null check (role in ('user', 'assistant')),
    content text not null check (char_length(content) <= 12000),
    cards jsonb not null default '[]'::jsonb,
    created_at timestamptz not null default now(),
    foreign key (conversation_id, user_id)
        references public.chat_conversations (id, user_id) on delete cascade
);

create index if not exists chat_messages_conversation_created_idx
    on public.chat_messages (conversation_id, created_at asc);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;

revoke all on public.chat_conversations, public.chat_messages from anon, authenticated;
grant all on public.chat_conversations, public.chat_messages to service_role;
