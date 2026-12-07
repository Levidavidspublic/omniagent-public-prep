CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS public.waitlist_signups (
  email citext PRIMARY KEY,
  source text NOT NULL,
  approved boolean NOT NULL DEFAULT false,
  approved_at timestamptz,
  approved_by text,
  imported_from text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.waitlist_signups ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.waitlist_signups FROM PUBLIC, anon, authenticated;
GRANT INSERT (email, source) ON TABLE public.waitlist_signups TO anon, authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'waitlist_signups'
      AND policyname = 'submit_waitlist_email'
  ) THEN
    CREATE POLICY submit_waitlist_email ON public.waitlist_signups
      FOR INSERT TO anon, authenticated
      WITH CHECK (approved = false AND approved_at IS NULL AND approved_by IS NULL);
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.waitlist_email_approved(p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE((
    SELECT approved
    FROM public.waitlist_signups
    WHERE email = lower(trim(p_email))::citext
  ), false)
$$;

CREATE OR REPLACE FUNCTION public.approve_waitlist_email(
  p_email text,
  p_by text DEFAULT 'admin'
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  normalized text := lower(trim(p_email));
BEGIN
  IF normalized = '' OR normalized !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
    RAISE EXCEPTION 'invalid email';
  END IF;
  INSERT INTO public.waitlist_signups (email, source, approved, approved_at, approved_by)
  VALUES (normalized, 'admin', true, now(), COALESCE(NULLIF(trim(p_by), ''), 'admin'))
  ON CONFLICT (email) DO UPDATE
    SET approved = true,
        approved_at = now(),
        approved_by = EXCLUDED.approved_by;
  RETURN normalized;
END
$$;

REVOKE ALL ON FUNCTION public.waitlist_email_approved(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.approve_waitlist_email(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.waitlist_email_approved(text) TO project_admin;
GRANT EXECUTE ON FUNCTION public.approve_waitlist_email(text, text) TO project_admin;
