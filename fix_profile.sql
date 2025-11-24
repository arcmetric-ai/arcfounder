-- Run this in Supabase SQL Editor to fix the "foreign key constraint" error

-- This will create a profile for your user if it doesn't exist yet
insert into public.profiles (id, username, avatar_url)
select id, email, raw_user_meta_data->>'avatar_url'
from auth.users
on conflict (id) do nothing;
