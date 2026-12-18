-- ==========================================================
-- Lumina — Instagram AI бот (хүснэгтүүд)
-- schema.sql-ийн дараа SQL Editor дээр нэг удаа ажиллуулна.
-- Edge Function нь service_role-оор ажилладаг тул RLS-ийг тойрно;
-- вэб талаас зөвхөн админ уншиж/засна.
-- ==========================================================

create table if not exists public.bot_settings (
  id                int primary key default 1 check (id = 1),
  enabled           boolean not null default false,
  keywords          text[]  not null default array['үнэ','une','price','захиалах','zahialah','мэдээлэл','info','dm'],
  comment_dm_text   text    not null default 'Сайн байна уу! 💎 Lumina-д сонирхол тавьсанд баярлалаа. Аль бараа, ямар хэмжээ сонирхож байна вэ? Энд асуугаарай, би шууд хариулъя.',
  public_reply_text text    not null default 'DM-ээр мэдээлэл илгээлээ ✨',
  extra_info        text    not null default '',
  site_url          text    not null default 'https://munkhdalai12.github.io/lumina-store/',
  updated_at        timestamptz not null default now()
);
insert into public.bot_settings (id) values (1) on conflict do nothing;

create table if not exists public.ig_conversations (
  ig_user_id      text primary key,
  username        text,
  paused          boolean not null default false,   -- true: бот хариулахгүй, эзэн өөрөө хариулна
  handoff_reason  text,
  last_message_at timestamptz not null default now(),
  created_at      timestamptz not null default now()
);

create table if not exists public.ig_messages (
  id          bigserial primary key,
  ig_user_id  text not null references public.ig_conversations(ig_user_id) on delete cascade,
  role        text not null check (role in ('user','assistant','owner')),
  text        text not null default '',
  mid         text unique,                          -- Instagram message id (давхардлаас сэргийлнэ)
  source      text not null default 'dm' check (source in ('dm','comment')),
  created_at  timestamptz not null default now()
);
create index if not exists ig_messages_user_time on public.ig_messages (ig_user_id, created_at desc);

create table if not exists public.ig_comment_replies (
  comment_id  text primary key,                     -- нэг комментод нэг л удаа DM илгээнэ
  ig_user_id  text,
  media_id    text,
  created_at  timestamptz not null default now()
);

alter table public.bot_settings       enable row level security;
alter table public.ig_conversations   enable row level security;
alter table public.ig_messages        enable row level security;
alter table public.ig_comment_replies enable row level security;

drop policy if exists "admin bot_settings" on public.bot_settings;
create policy "admin bot_settings" on public.bot_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin ig_conversations" on public.ig_conversations;
create policy "admin ig_conversations" on public.ig_conversations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin ig_messages" on public.ig_messages;
create policy "admin ig_messages" on public.ig_messages for select to authenticated
  using (public.is_admin());
drop policy if exists "admin ig_comment_replies" on public.ig_comment_replies;
create policy "admin ig_comment_replies" on public.ig_comment_replies for select to authenticated
  using (public.is_admin());

grant select, update on public.bot_settings to authenticated;
grant select, update on public.ig_conversations to authenticated;
grant select on public.ig_messages, public.ig_comment_replies to authenticated;

-- Edge Function (service_role) эрх — "Grant API access automatically" унтраалттай project-д хэрэгтэй
grant usage on schema public to service_role;
grant select, insert, update, delete on public.bot_settings, public.ig_conversations,
  public.ig_messages, public.ig_comment_replies to service_role;
grant usage, select on sequence public.ig_messages_id_seq to service_role;
grant select on public.products to service_role;
