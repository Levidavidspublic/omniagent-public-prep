ALTER TABLE public.insforge_profiles
  DROP CONSTRAINT insforge_profiles_owner_id_fkey,
  ADD CONSTRAINT insforge_profiles_owner_id_fkey
    FOREIGN KEY (owner_id) REFERENCES auth.users (id) ON DELETE CASCADE;
