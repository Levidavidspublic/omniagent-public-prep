-- Proves the applied schema: anon has no table access, a user sees only
-- their row, paid/role cannot be self-granted, an admin can read and delete.
INSERT INTO auth.users (id) VALUES
  ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222'),
  ('33333333-3333-4333-8333-333333333333');

INSERT INTO public.profiles (id, email, full_name, role, user_type, is_active) VALUES
  ('11111111-1111-4111-8111-111111111111', 'alice@example.com', 'Alice', 'user', 'free', true),
  ('22222222-2222-4222-8222-222222222222', 'bob@example.com', 'Bob', 'user', 'free', true),
  ('33333333-3333-4333-8333-333333333333', 'admin@example.com', 'Admin', 'admin', 'free', true);

INSERT INTO public.insforge_profiles (owner_id, display_name) VALUES
  ('11111111-1111-4111-8111-111111111111', 'Alice');

DO $$
DECLARE
  enabled boolean;
BEGIN
  SELECT relrowsecurity INTO enabled FROM pg_class WHERE oid = 'public.profiles'::regclass;
  IF enabled IS NOT TRUE THEN
    RAISE EXCEPTION 'profiles RLS is off';
  END IF;
  SELECT relrowsecurity INTO enabled FROM pg_class WHERE oid = 'public.rate_limits'::regclass;
  IF enabled IS NOT TRUE THEN
    RAISE EXCEPTION 'rate_limits RLS is off';
  END IF;
  SELECT relrowsecurity INTO enabled FROM pg_class WHERE oid = 'public.insforge_profiles'::regclass;
  IF enabled IS NOT TRUE THEN
    RAISE EXCEPTION 'insforge_profiles RLS is off';
  END IF;
END
$$;

SET ROLE anon;
DO $$
BEGIN
  PERFORM 1 FROM public.profiles;
  RAISE EXCEPTION 'anon read profiles';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
DO $$
BEGIN
  PERFORM 1 FROM public.rate_limits;
  RAISE EXCEPTION 'anon read rate_limits';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
DO $$
BEGIN
  PERFORM 1 FROM public.insforge_profiles;
  RAISE EXCEPTION 'anon read insforge_profiles';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
RESET ROLE;

SET ROLE project_admin;
DO $$
DECLARE
  allowed boolean;
BEGIN
  SELECT public.consume_rate_limit('otp-send:project-admin', 'otp-send') INTO allowed;
  IF allowed IS NOT TRUE THEN
    RAISE EXCEPTION 'project_admin could not call the rate limit';
  END IF;
END
$$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","email":"alice@example.com","role":"authenticated"}', false);
SET ROLE authenticated;
DO $$
DECLARE
  seen integer;
BEGIN
  SELECT count(*) INTO seen FROM public.profiles;
  IF seen <> 1 THEN
    RAISE EXCEPTION 'alice saw % profile rows', seen;
  END IF;
  UPDATE public.profiles SET full_name = 'Stolen' WHERE email = 'bob@example.com';
  IF FOUND THEN
    RAISE EXCEPTION 'alice updated bob';
  END IF;
  DELETE FROM public.profiles WHERE email = 'bob@example.com';
  IF FOUND THEN
    RAISE EXCEPTION 'alice deleted bob';
  END IF;
  BEGIN
    UPDATE public.profiles SET user_type = 'paid' WHERE id = auth.uid();
    RAISE EXCEPTION 'alice set paid';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  BEGIN
    UPDATE public.profiles SET role = 'admin' WHERE id = auth.uid();
    RAISE EXCEPTION 'alice set admin';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  UPDATE public.profiles SET full_name = 'Ada' WHERE id = auth.uid();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'alice could not rename herself';
  END IF;
END
$$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"33333333-3333-4333-8333-333333333333","email":"admin@example.com","role":"authenticated"}', false);
SET ROLE authenticated;
DO $$
DECLARE
  seen integer;
BEGIN
  SELECT count(*) INTO seen FROM public.profiles;
  IF seen <> 3 THEN
    RAISE EXCEPTION 'admin saw % profile rows', seen;
  END IF;
  DELETE FROM public.profiles WHERE email = 'bob@example.com';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'admin could not delete bob';
  END IF;
END
$$;
RESET ROLE;

INSERT INTO auth.users (id) VALUES ('44444444-4444-4444-8444-444444444444');
SELECT set_config('request.jwt.claims', '{"sub":"44444444-4444-4444-8444-444444444444","email":"bound@example.com","role":"authenticated"}', false);
SET ROLE authenticated;
INSERT INTO public.profiles (id, full_name, role, user_type, is_active)
VALUES (
  '44444444-4444-4444-8444-444444444444',
  'Bound',
  'user',
  'free',
  true
);
DO $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, user_type, is_active)
  VALUES (
    '44444444-4444-4444-8444-444444444444',
    'victim@example.com',
    'Bound',
    'user',
    'free',
    true
  );
  RAISE EXCEPTION 'insert could name an email';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
DO $$
BEGIN
  INSERT INTO public.profiles (id, email_verified, full_name, role, user_type, is_active)
  VALUES (
    '44444444-4444-4444-8444-444444444444',
    true,
    'Bound',
    'user',
    'free',
    true
  );
  RAISE EXCEPTION 'insert could claim a verified email';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
DO $$
DECLARE
  stored text;
BEGIN
  SELECT email INTO stored FROM public.profiles WHERE id = '44444444-4444-4444-8444-444444444444';
  IF stored IS DISTINCT FROM 'bound@example.com' THEN
    RAISE EXCEPTION 'email was not bound, stored %', stored;
  END IF;
END
$$;
RESET ROLE;

SELECT set_config('request.jwt.claims', '{"sub":"55555555-5555-4555-8555-555555555555","role":"authenticated"}', false);
INSERT INTO auth.users (id) VALUES ('55555555-5555-4555-8555-555555555555');
SET ROLE authenticated;
DO $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role, user_type, is_active)
  VALUES (
    '55555555-5555-4555-8555-555555555555',
    'Unclaimed',
    'user',
    'free',
    true
  );
  RAISE EXCEPTION 'insert without an email claim succeeded';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
RESET ROLE;

RESET ROLE;
DO $$
DECLARE
  allowed boolean;
  attempt integer;
BEGIN
  UPDATE public.profiles SET user_type = 'paid' WHERE email = 'alice@example.com';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'owner could not set paid';
  END IF;
  UPDATE public.profiles SET user_type = 'free' WHERE email = 'alice@example.com';
  FOR attempt IN 1..5 LOOP
    SELECT public.consume_rate_limit('otp-send:assert', 'otp-send') INTO allowed;
    IF allowed IS NOT TRUE THEN
      RAISE EXCEPTION 'rate limit denied attempt %', attempt;
    END IF;
  END LOOP;
  SELECT public.consume_rate_limit('otp-send:assert', 'otp-send') INTO allowed;
  IF allowed IS NOT FALSE THEN
    RAISE EXCEPTION 'rate limit stayed open';
  END IF;
  SELECT public.consume_rate_limit('otp-send:other', 'not-a-policy') INTO allowed;
  IF allowed IS NOT FALSE THEN
    RAISE EXCEPTION 'unknown rate policy was accepted';
  END IF;
END
$$;

SET ROLE anon;
DO $$
BEGIN
  PERFORM public.consume_rate_limit('otp-send:assert', 'otp-send');
  RAISE EXCEPTION 'anon called the rate limit';
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END
$$;
RESET ROLE;
