-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.jira_connections (
  user_id uuid NOT NULL,
  cloud_id text NOT NULL,
  site_url text NOT NULL,
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  granted_scopes ARRAY NOT NULL DEFAULT '{}'::text[],
  connected_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT jira_connections_pkey PRIMARY KEY (user_id),
  CONSTRAINT jira_connections_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.jira_oauth_states (
  state text NOT NULL,
  user_id uuid NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  CONSTRAINT jira_oauth_states_pkey PRIMARY KEY (state),
  CONSTRAINT jira_oauth_states_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.jira_pending_actions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  action_type text NOT NULL,
  payload jsonb NOT NULL,
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + '00:10:00'::interval),
  consumed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT jira_pending_actions_pkey PRIMARY KEY (id),
  CONSTRAINT jira_pending_actions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.notes (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) >= 1 AND char_length(title) <= 180),
  body text NOT NULL CHECK (char_length(body) >= 1 AND char_length(body) <= 12000),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT notes_pkey PRIMARY KEY (id),
  CONSTRAINT notes_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.reminders (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) >= 1 AND char_length(title) <= 300),
  details text,
  due_at timestamp with time zone NOT NULL,
  completed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT reminders_pkey PRIMARY KEY (id),
  CONSTRAINT reminders_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.chat_conversations (
  id uuid NOT NULL,
  user_id uuid NOT NULL,
  title text NOT NULL CHECK (char_length(title) >= 1 AND char_length(title) <= 120),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT chat_conversations_pkey PRIMARY KEY (id),
  CONSTRAINT chat_conversations_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.chat_messages (
  id uuid NOT NULL,
  conversation_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role = ANY (ARRAY['user'::text, 'assistant'::text])),
  content text NOT NULL CHECK (char_length(content) <= 12000),
  cards jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT chat_messages_pkey PRIMARY KEY (id),
  CONSTRAINT chat_messages_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id),
  CONSTRAINT chat_messages_conversation_id_user_id_fkey FOREIGN KEY (conversation_id) REFERENCES public.chat_conversations(id),
  CONSTRAINT chat_messages_conversation_id_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.chat_conversations(user_id)
);
CREATE TABLE public.microsoft_oauth_states (
  state text NOT NULL,
  user_id uuid NOT NULL,
  service text NOT NULL CHECK (service = ANY (ARRAY['teams'::text, 'outlook'::text])),
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT microsoft_oauth_states_pkey PRIMARY KEY (state),
  CONSTRAINT microsoft_oauth_states_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.microsoft_teams_connections (
  user_id uuid NOT NULL,
  encrypted_token text NOT NULL,
  granted_scopes ARRAY NOT NULL DEFAULT '{}'::text[],
  expires_at timestamp with time zone NOT NULL,
  connected_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT microsoft_teams_connections_pkey PRIMARY KEY (user_id),
  CONSTRAINT microsoft_teams_connections_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.microsoft_outlook_connections (
  user_id uuid NOT NULL,
  encrypted_token text NOT NULL,
  granted_scopes ARRAY NOT NULL DEFAULT '{}'::text[],
  expires_at timestamp with time zone NOT NULL,
  connected_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT microsoft_outlook_connections_pkey PRIMARY KEY (user_id),
  CONSTRAINT microsoft_outlook_connections_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);
CREATE TABLE public.voice_response_events (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id uuid NOT NULL,
  session_id uuid NOT NULL,
  turn_id text NOT NULL CHECK (char_length(turn_id) >= 1 AND char_length(turn_id) <= 64),
  user_message text NOT NULL CHECK (char_length(user_message) <= 12000),
  event_name text NOT NULL CHECK (char_length(event_name) <= 80),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + '00:30:00'::interval),
  CONSTRAINT voice_response_events_pkey PRIMARY KEY (id),
  CONSTRAINT voice_response_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id)
);