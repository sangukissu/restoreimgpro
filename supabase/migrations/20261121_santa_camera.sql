-- Santa Camera: one night-vision "security camera" GIF of the customer's own room, with Santa in it.
-- Seasonal (until 26 December). Written only by the server (service role); customers can read their own rows.

create table if not exists public.santa_camera_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'processing' check (status in ('processing', 'completed', 'failed')),
  fal_request_id text,
  -- R2 key of the finished GIF.
  result_gif_url text,
  -- The customer's room photo, kept 30 days (lib/media-retention), then deleted.
  input_keys text[],
  room_label text not null default 'LIVING ROOM',
  date_label text not null,
  -- What this clip cost: 10 for a new clip, 0 for the free redo. Refunded if it fails.
  credits_charged integer not null default 0,
  -- A free redo points at the clip it replaces; each paid clip gets one.
  redo_of uuid references public.santa_camera_generations(id) on delete set null,
  free_redo_used boolean not null default false,
  error_message text,
  added_by_admin boolean not null default false,
  deleted_by_customer_at timestamptz,
  deleted_reason text check (deleted_reason in ('customer', 'inactive')),
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.santa_camera_generations enable row level security;

drop policy if exists "Users can view own santa camera clips" on public.santa_camera_generations;
create policy "Users can view own santa camera clips" on public.santa_camera_generations
  for select using (auth.uid() = user_id);

create or replace trigger update_santa_camera_generations_updated_at
  before update on public.santa_camera_generations
  for each row execute function public.update_updated_at_column();

create index if not exists idx_santa_camera_generations_user_id on public.santa_camera_generations(user_id);
create index if not exists idx_santa_camera_generations_created_at on public.santa_camera_generations(created_at desc);
