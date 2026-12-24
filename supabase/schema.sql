-- GKB Labs Knowledge Brain: database schema (safe to run more than once).
--
-- Access model: only the app server (service_role) can touch these tables.
-- Row-level security is on with no policies, so the public/anon key reads nothing.

create table if not exists public.departments (
  name        text primary key,
  description text not null,
  position    int  not null default 0
);

create table if not exists public.pilot_users (
  id              text primary key,
  name            text not null,
  email           text not null unique,
  role            text not null default 'member' check (role in ('admin', 'member')),
  department      text not null references public.departments (name),
  title           text not null,
  avatar_initials text not null,
  last_active_at  timestamptz
);

create table if not exists public.connectors (
  id             text primary key check (id in ('slack', 'gdrive', 'github')),
  name           text not null,
  status         text not null default 'disconnected'
                 check (status in ('connected', 'syncing', 'error', 'disconnected')),
  last_synced_at timestamptz,
  error_message  text
);

create table if not exists public.documents (
  id             text primary key,
  source         text not null references public.connectors (id),
  department     text not null references public.departments (name),
  title          text not null,
  snippet        text not null,
  answer_snippet text not null,
  body           text not null,
  tags           text[] not null default '{}',
  author         text not null,
  last_updated   date not null,
  url            text not null,
  is_public      boolean not null default false
);
create index if not exists documents_department_idx on public.documents (department);
create index if not exists documents_source_idx on public.documents (source);

-- Who may see each non-public document, as inherited from the source tool.
create table if not exists public.document_access (
  document_id text not null references public.documents (id) on delete cascade,
  user_email  text not null references public.pilot_users (email) on update cascade on delete cascade,
  primary key (document_id, user_email)
);
create index if not exists document_access_user_idx on public.document_access (user_email);

create table if not exists public.answer_templates (
  id         text primary key,
  keywords   text[] not null,
  answer     text not null,
  source_ids text[] not null check (cardinality(source_ids) > 0),
  position   int not null default 0
);

create table if not exists public.suggested_questions (
  id          text primary key,
  group_label text not null,
  question    text not null,
  position    int not null default 0
);

-- Only a SHA-256 hash of the session cookie is stored.
create table if not exists public.sessions (
  token_hash    text primary key,
  user_email    text not null references public.pilot_users (email) on update cascade on delete cascade,
  view_as_email text not null references public.pilot_users (email) on update cascade on delete cascade,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null
);

create table if not exists public.queries (
  id               uuid primary key default gen_random_uuid(),
  user_email       text not null references public.pilot_users (email) on update cascade on delete cascade,
  asked_as_email   text not null references public.pilot_users (email) on update cascade on delete cascade,
  mode             text not null check (mode in ('ask', 'search')),
  query            text not null check (char_length(query) between 1 and 500),
  answer           text,
  confident        boolean not null,
  confidence_score int not null check (confidence_score between 0 and 100),
  cited_doc_ids    text[] not null default '{}',
  results          jsonb not null default '[]',
  hidden_at        timestamptz, -- set when the user clears their history
  created_at       timestamptz not null default now(),
  -- The core product promise, enforced by the database: no answer without a source.
  constraint answers_must_cite check (answer is null or cardinality(cited_doc_ids) > 0)
);
create index if not exists queries_user_idx on public.queries (user_email, created_at desc);
create index if not exists queries_gaps_idx on public.queries (created_at desc) where mode = 'ask' and not confident;

create table if not exists public.saved_answers (
  user_email text not null references public.pilot_users (email) on update cascade on delete cascade,
  query_id   uuid not null references public.queries (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_email, query_id)
);

create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  query_id   uuid not null references public.queries (id) on delete cascade,
  user_email text not null references public.pilot_users (email) on update cascade on delete cascade,
  question   text not null,
  helpful    boolean not null,
  comment    text check (char_length(comment) <= 140),
  created_at timestamptz not null default now(),
  unique (query_id, user_email)
);
create index if not exists feedback_created_idx on public.feedback (created_at desc);

-- Audit trail. actor_email has no foreign key so entries outlive the user.
create table if not exists public.activity_logs (
  id          uuid primary key default gen_random_uuid(),
  occurred_at timestamptz not null default now(),
  level       text not null default 'info' check (level in ('info', 'warn', 'error')),
  actor_email text,
  action      text not null,
  detail      text not null default '',
  duration_ms int
);
create index if not exists activity_logs_time_idx on public.activity_logs (occurred_at desc);

-- The permission boundary. A document is returned only if EVERY email passed in
-- can see it, so an admin previewing another user never gains extra access.
create or replace function public.visible_documents(p_emails text[])
returns setof public.documents
language sql stable
set search_path = ''
as $$
  select d.*
  from public.documents d
  join public.connectors c on c.id = d.source
  where c.status <> 'disconnected'
    and cardinality(p_emails) > 0
    and (
      d.is_public
      or not exists (
        select 1 from unnest(p_emails) as e(email)
        where not exists (
          select 1 from public.document_access a
          where a.document_id = d.id and a.user_email = e.email
        )
      )
    )
  order by d.last_updated desc, d.id;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'departments', 'pilot_users', 'connectors', 'documents', 'document_access',
    'answer_templates', 'suggested_questions', 'sessions', 'queries',
    'saved_answers', 'feedback', 'activity_logs'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

grant usage on schema public to service_role;
revoke all on function public.visible_documents(text[]) from public, anon, authenticated;
grant execute on function public.visible_documents(text[]) to service_role;
