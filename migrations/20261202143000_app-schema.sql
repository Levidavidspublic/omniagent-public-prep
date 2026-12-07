-- App tables for the Convex users module. Fresh schema: no copied rows.
-- Auth lives in InsForge. This file does not create or alter the auth schema.
-- anon has no privileges. authenticated can touch only its own profile,
-- except an admin read/delete that the existing access checks already allow.

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email text NOT NULL,
  email_verified boolean NOT NULL DEFAULT false,
  full_name text,
  role text NOT NULL DEFAULT 'user',
  user_type text NOT NULL DEFAULT 'free',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_email_trimmed CHECK (email = btrim(email) AND email <> ''),
  CONSTRAINT profiles_role_known CHECK (role IN ('admin', 'user')),
  CONSTRAINT profiles_user_type_known CHECK (user_type IN ('free', 'paid')),
  CONSTRAINT profiles_full_name_ok CHECK (
    full_name IS NULL
    OR (full_name = btrim(full_name) AND char_length(full_name) BETWEEN 1 AND 80)
  )
);

-- Read paths: own row by primary key, createOrUpdateUser by email,
-- listActive by is_active, plus the role and user_type indexes from the Convex schema.
CREATE UNIQUE INDEX profiles_by_email ON public.profiles (email);
CREATE INDEX profiles_by_role ON public.profiles (role);
CREATE INDEX profiles_by_user_type ON public.profiles (user_type);
CREATE INDEX profiles_by_active ON public.profiles (is_active) WHERE is_active;

CREATE OR REPLACE FUNCTION public.profile_is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
      AND is_active
  );
$$;

REVOKE ALL ON FUNCTION public.profile_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.profile_is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.profiles_guard_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated')
    AND (
      NEW.id IS DISTINCT FROM OLD.id
      OR NEW.email IS DISTINCT FROM OLD.email
      OR NEW.email_verified IS DISTINCT FROM OLD.email_verified
      OR NEW.role IS DISTINCT FROM OLD.role
      OR NEW.user_type IS DISTINCT FROM OLD.user_type
      OR NEW.is_active IS DISTINCT FROM OLD.is_active
      OR NEW.created_at IS DISTINCT FROM OLD.created_at
    )
  THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
  END IF;
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_update ON public.profiles;
CREATE TRIGGER profiles_guard_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.profiles_guard_update();

REVOKE ALL ON FUNCTION public.profiles_guard_update() FROM PUBLIC, anon, authenticated;

-- The signed-in role cannot choose another person's email. The session claim wins.
CREATE OR REPLACE FUNCTION public.profiles_bind_identity()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  claimed_email text := btrim(auth.email());
BEGIN
  IF current_user NOT IN ('anon', 'authenticated') THEN
    RETURN NEW;
  END IF;
  IF claimed_email IS NULL OR claimed_email = '' OR position('@' IN claimed_email) = 0 THEN
    RAISE EXCEPTION 'profile email is not bound to the session' USING ERRCODE = '42501';
  END IF;
  NEW.email := claimed_email;
  NEW.email_verified := false;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_bind_identity ON public.profiles;
CREATE TRIGGER profiles_bind_identity
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.profiles_bind_identity();

REVOKE ALL ON FUNCTION public.profiles_bind_identity() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (
  id, email, email_verified, full_name, role, user_type, is_active, created_at, updated_at
) ON TABLE public.profiles TO authenticated;
GRANT INSERT (
  id, full_name, role, user_type, is_active
) ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name, updated_at) ON TABLE public.profiles TO authenticated;
GRANT DELETE ON TABLE public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_own_or_admin
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.profile_is_admin());

CREATE POLICY profiles_insert_own_free
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    id = auth.uid()
    AND role = 'user'
    AND user_type = 'free'
    AND is_active = true
  );

CREATE POLICY profiles_update_own
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_delete_own_or_admin
  ON public.profiles
  FOR DELETE
  TO authenticated
  USING (id = auth.uid() OR public.profile_is_admin());

-- OTP counters. No policy and no privileges for anon or authenticated.
-- The consume function is the only entry, and it returns a boolean.
CREATE TABLE public.rate_limits (
  bucket text PRIMARY KEY,
  hits timestamptz[] NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rate_limits_bucket_ok CHECK (char_length(bucket) BETWEEN 8 AND 200)
);

REVOKE ALL ON TABLE public.rate_limits FROM PUBLIC, anon, authenticated;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- The caller names a policy. The function owns the count and the window.
DROP FUNCTION IF EXISTS public.consume_rate_limit(text, integer, integer);

CREATE OR REPLACE FUNCTION public.consume_rate_limit(
  bucket text,
  action text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  kept timestamptz[];
  now_at timestamptz := now();
  limit_count integer;
  window_seconds integer;
BEGIN
  IF action = 'otp-send' THEN
    limit_count := 5;
    window_seconds := 3600;
  ELSIF action = 'otp-verify' THEN
    limit_count := 8;
    window_seconds := 900;
  ELSE
    RETURN false;
  END IF;
  IF bucket IS NULL OR char_length(bucket) < 8 OR char_length(bucket) > 200 THEN
    RETURN false;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(consume_rate_limit.bucket, 0));

  SELECT COALESCE(array_agg(hit ORDER BY hit), '{}')
  INTO kept
  FROM public.rate_limits AS existing, unnest(existing.hits) AS hit
  WHERE existing.bucket = consume_rate_limit.bucket
    AND hit > now_at - make_interval(secs => window_seconds);

  IF COALESCE(array_length(kept, 1), 0) >= limit_count THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limits (bucket, hits, updated_at)
  VALUES (consume_rate_limit.bucket, kept || ARRAY[now_at], now_at)
  ON CONFLICT ON CONSTRAINT rate_limits_pkey DO UPDATE
    SET hits = EXCLUDED.hits,
        updated_at = EXCLUDED.updated_at;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_rate_limit(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, text) TO project_admin;
