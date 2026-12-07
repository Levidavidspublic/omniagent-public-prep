CREATE ROLE project_admin NOLOGIN BYPASSRLS;
\ir ../../migrations/20261204120000_waitlist_signups.sql

DO $$
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.waitlist_signups'::regclass)
    OR has_table_privilege('anon', 'public.waitlist_signups', 'SELECT,UPDATE,DELETE')
    OR has_table_privilege('authenticated', 'public.waitlist_signups', 'SELECT,UPDATE,DELETE')
    OR NOT has_column_privilege('anon', 'public.waitlist_signups', 'email', 'INSERT')
    OR NOT has_column_privilege('authenticated', 'public.waitlist_signups', 'source', 'INSERT')
    OR has_column_privilege('anon', 'public.waitlist_signups', 'approved', 'INSERT')
    OR has_function_privilege('anon', 'public.waitlist_email_approved(text)', 'EXECUTE')
    OR has_function_privilege('authenticated', 'public.approve_waitlist_email(text,text)', 'EXECUTE') THEN
    RAISE EXCEPTION 'waitlist grants or RLS are not fail-closed';
  END IF;
END
$$;

SET ROLE anon;
SET request.jwt.claims = '{"role":"anon"}';
INSERT INTO public.waitlist_signups (email, source) VALUES ('Ada@Example.com', 'landing');
DO $$
BEGIN
  BEGIN
    PERFORM email FROM public.waitlist_signups;
    RAISE EXCEPTION 'anonymous reads must be denied';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
    INSERT INTO public.waitlist_signups (email, source, approved)
    VALUES ('bad@example.com', 'landing', true);
    RAISE EXCEPTION 'anonymous approval must be denied';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END
$$;

RESET ROLE;
DO $$
DECLARE approved_email text;
BEGIN
  approved_email := public.approve_waitlist_email(' ada@example.com ', 'operator');
  IF approved_email <> 'ada@example.com'
    OR NOT public.waitlist_email_approved('ADA@example.com') THEN
    RAISE EXCEPTION 'admin approval must upsert and compare email case-insensitively';
  END IF;
  PERFORM public.approve_waitlist_email('ada@example.com', 'operator-2');
  IF (SELECT count(*) FROM public.waitlist_signups WHERE email = 'ada@example.com') <> 1 THEN
    RAISE EXCEPTION 'approval must be idempotent';
  END IF;
END
$$;
