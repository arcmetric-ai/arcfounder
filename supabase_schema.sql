-- Create profiles table
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  username text,
  avatar_url text,
  updated_at timestamptz
);

-- Create projects table
create table if not exists public.projects (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  created_at timestamptz default now(),
  created_by uuid references public.profiles(id)
);

-- Create pages table
create table if not exists public.pages (
  id uuid default gen_random_uuid() primary key,
  project_id uuid references public.projects(id) not null,
  title text not null,
  content text,
  created_at timestamptz default now()
);

-- Create messages table
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  page_id uuid references public.pages(id) not null,
  user_id uuid references public.profiles(id) not null,
  content text not null,
  media_url text,
  created_at timestamptz default now()
);

-- Enable Realtime
alter publication supabase_realtime add table messages;

-- Storage
insert into storage.buckets (id, name) values ('media', 'media')
on conflict do nothing;

create policy "Public Access" on storage.objects for select using ( bucket_id = 'media' );
create policy "Auth Upload" on storage.objects for insert with check ( bucket_id = 'media' and auth.role() = 'authenticated' );

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.pages enable row level security;
alter table public.messages enable row level security;

-- Profiles policies
create policy "Public profiles" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Projects policies
create policy "Projects are viewable by everyone" on public.projects for select using (true);
create policy "Authenticated users can create projects" on public.projects for insert with check (auth.role() = 'authenticated');

-- Pages policies
create policy "Pages are viewable by everyone" on public.pages for select using (true);
create policy "Authenticated users can create pages" on public.pages for insert with check (auth.role() = 'authenticated');

-- Messages policies
create policy "Messages are viewable by everyone" on public.messages for select using (true);
create policy "Authenticated users can create messages" on public.messages for insert with check (auth.role() = 'authenticated');

-- User Trigger (Automatically create profile on signup)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
