-- =====================================================================
-- Foyce Motors: repair script (safe to run more than once)
-- Supabase Dashboard > SQL Editor > New query > paste > Run.
-- Fixes: admin cannot save cars (403), admin-owned cars hidden on the
-- public site, and the admin profile having no name.
-- =====================================================================

-- 1. Role helpers (recreated exactly as in schema.sql, but a car owned by an
--    admin now counts as a visible owner too)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.is_active);
$$;

create or replace function public.is_active_lister()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'lister' and p.is_active);
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin() or public.is_active_lister();
$$;

create or replace function public.is_lister_active(lid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = lid and p.role in ('lister', 'admin') and p.is_active);
$$;

grant execute on function public.is_admin(), public.is_active_lister(), public.is_staff(), public.is_lister_active(uuid)
  to anon, authenticated;

-- 2. Table privileges for the API roles
grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on public.cars, public.car_images, public.makes, public.models,
  public.site_content, public.site_settings, public.enquiries, public.profiles to authenticated;
grant insert on public.enquiries to anon;

-- 2b. The server (service role) must be able to read and write everything
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all functions in schema public to service_role;

-- 2c. Make sure every new auth user gets a profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, role, full_name, email, phone)
  values (
    new.id,
    case when new.raw_app_meta_data ->> 'role' = 'admin' then 'admin' else 'lister' end,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. Admin policies (recreated)
drop policy if exists "cars: admin all" on public.cars;
create policy "cars: admin all" on public.cars
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "car_images: admin all" on public.car_images;
create policy "car_images: admin all" on public.car_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "cars: public read published and sold" on public.cars;
create policy "cars: public read published and sold" on public.cars
  for select to anon, authenticated
  using (status in ('published','sold') and public.is_lister_active(lister_id));

-- 4. Give your admin account a real name (change the values!)
update public.profiles
set full_name = 'Your Name',
    phone = case when phone = '' then '+447900019960' else phone end
where role = 'admin' and full_name = '';

-- 5. Check: should list your admin with role = admin, is_active = true
select id, role, full_name, email, is_active from public.profiles;
