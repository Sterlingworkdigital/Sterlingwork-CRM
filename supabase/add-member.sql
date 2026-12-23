-- Run in the Supabase SQL editor after inviting someone. Change the email first.
insert into public.members (user_id)
select id from auth.users where lower(email) = lower('hello@sterlingwork.co.uk')
on conflict do nothing
returning user_id;  -- no row back means the email isn't invited yet, or is already a member
