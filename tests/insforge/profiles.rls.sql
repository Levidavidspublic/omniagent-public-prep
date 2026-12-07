\ir ../../migrations/20261126184051_insforge_profiles.sql

INSERT INTO auth.users (id) VALUES
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002'),
  ('00000000-0000-4000-8000-000000000004');

INSERT INTO public.insforge_profiles (owner_id, display_name) VALUES
  ('00000000-0000-4000-8000-000000000001', 'Ada'),
  ('00000000-0000-4000-8000-000000000002', 'Bea');

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.insforge_profiles'::regclass
      AND contype = 'p'
      AND conname = 'insforge_profiles_pkey'
  ) OR NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.insforge_profiles'::regclass
      AND contype = 'f'
      AND confrelid = 'auth.users'::regclass
  ) THEN
    RAISE EXCEPTION 'profile table must have an owner primary key and auth.users foreign key';
  END IF;

  BEGIN
    INSERT INTO public.insforge_profiles (owner_id, display_name)
    VALUES ('00000000-0000-4000-8000-000000000001', 'Ada');
    RAISE EXCEPTION 'duplicate owner must be rejected';
  EXCEPTION
    WHEN unique_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO public.insforge_profiles (owner_id, display_name)
    VALUES ('00000000-0000-4000-8000-000000000003', 'Cleo');
    RAISE EXCEPTION 'unknown owner must be rejected';
  EXCEPTION
    WHEN foreign_key_violation THEN NULL;
  END;

  BEGIN
    INSERT INTO public.insforge_profiles (owner_id, display_name)
    VALUES ('00000000-0000-4000-8000-000000000004', ' Ada');
    RAISE EXCEPTION 'untrimmed display name must be rejected';
  EXCEPTION
    WHEN check_violation THEN NULL;
  END;

  IF has_table_privilege('anon', 'public.insforge_profiles', 'SELECT,INSERT,UPDATE,DELETE')
    OR EXISTS (
      SELECT 1
      FROM aclexplode((SELECT relacl FROM pg_class WHERE oid = 'public.insforge_profiles'::regclass)) AS acl
      WHERE acl.grantee = 0
    )
    OR has_table_privilege('authenticated', 'public.insforge_profiles', 'INSERT,UPDATE,DELETE')
    OR NOT has_column_privilege('authenticated', 'public.insforge_profiles', 'display_name', 'SELECT')
    OR has_column_privilege('authenticated', 'public.insforge_profiles', 'created_at', 'SELECT')
    OR has_column_privilege('authenticated', 'public.insforge_profiles', 'deleted_at', 'SELECT') THEN
    RAISE EXCEPTION 'profile grants must allow only the owner columns to authenticated';
  END IF;
END
$$;

SET ROLE anon;
SET request.jwt.claims = '{"role":"anon"}';
DO $$
BEGIN
  IF current_user <> 'anon' OR NOT row_security_active('public.insforge_profiles'::regclass) THEN
    RAISE EXCEPTION 'anonymous profile read must run under RLS';
  END IF;
  BEGIN
    PERFORM 1 FROM public.insforge_profiles;
    RAISE EXCEPTION 'anonymous profile read must be denied';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
END
$$;

RESET ROLE;
SET ROLE authenticated;
SET request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000001"}';
DO $$
BEGIN
  IF current_user <> 'authenticated'
    OR NOT row_security_active('public.insforge_profiles'::regclass)
    OR (SELECT array_agg(display_name ORDER BY display_name) FROM public.insforge_profiles)
      IS DISTINCT FROM ARRAY['Ada'] THEN
    RAISE EXCEPTION 'first owner must read only its visible profile';
  END IF;
  BEGIN
    PERFORM created_at FROM public.insforge_profiles;
    RAISE EXCEPTION 'extra profile column read must be denied';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.insforge_profiles (owner_id, display_name)
    VALUES ('00000000-0000-4000-8000-000000000001', 'Ada');
    RAISE EXCEPTION 'profile insert must be denied';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE public.insforge_profiles SET display_name = 'Ada';
    RAISE EXCEPTION 'profile update must be denied';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    UPDATE public.insforge_profiles
    SET owner_id = '00000000-0000-4000-8000-000000000002';
    RAISE EXCEPTION 'owner reassignment must be denied';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    DELETE FROM public.insforge_profiles;
    RAISE EXCEPTION 'profile delete must be denied';
  EXCEPTION
    WHEN insufficient_privilege THEN NULL;
  END;
END
$$;

SET request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000002"}';
DO $$
BEGIN
  IF (SELECT array_agg(display_name) FROM public.insforge_profiles) IS DISTINCT FROM ARRAY['Bea'] THEN
    RAISE EXCEPTION 'second owner must read only its visible profile';
  END IF;
END
$$;

RESET ROLE;
UPDATE public.insforge_profiles
SET deleted_at = now()
WHERE owner_id = '00000000-0000-4000-8000-000000000001';

SET ROLE authenticated;
SET request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000001"}';
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.insforge_profiles) THEN
    RAISE EXCEPTION 'a soft-deleted own profile must be invisible';
  END IF;
END
$$;

RESET ROLE;
\echo 'PASS: 2 owner reads allowed; cross-owner, anonymous, soft-deleted, extra-column, and write access denied.'
