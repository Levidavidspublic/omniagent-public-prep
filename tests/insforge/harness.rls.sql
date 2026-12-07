BEGIN;

CREATE TABLE public.insforge_harness (owner_id uuid PRIMARY KEY);
INSERT INTO public.insforge_harness VALUES
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');

GRANT SELECT ON public.insforge_harness TO anon, authenticated;
ALTER TABLE public.insforge_harness ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_owned ON public.insforge_harness
  FOR SELECT TO authenticated USING (owner_id = auth.uid());

SET LOCAL ROLE anon;
SET LOCAL request.jwt.claims = '{"role":"anon"}';
DO $$
BEGIN
  IF current_user <> 'anon'
    OR NOT row_security_active('public.insforge_harness'::regclass)
    OR auth.uid() IS NOT NULL
    OR EXISTS (SELECT FROM public.insforge_harness) THEN
    RAISE EXCEPTION 'anonymous caller must have no subject and see no rows under RLS';
  END IF;
END
$$;

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000001"}';
DO $$
BEGIN
  IF current_user <> 'authenticated'
    OR NOT row_security_active('public.insforge_harness'::regclass)
    OR (SELECT array_agg(owner_id) FROM public.insforge_harness)
      IS DISTINCT FROM ARRAY['00000000-0000-4000-8000-000000000001'::uuid] THEN
    RAISE EXCEPTION 'first authenticated caller must see exactly its own row under RLS';
  END IF;
END
$$;

SET LOCAL request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000002"}';
DO $$
BEGIN
  IF current_user <> 'authenticated'
    OR NOT row_security_active('public.insforge_harness'::regclass)
    OR (SELECT array_agg(owner_id) FROM public.insforge_harness)
      IS DISTINCT FROM ARRAY['00000000-0000-4000-8000-000000000002'::uuid] THEN
    RAISE EXCEPTION 'second authenticated caller must see exactly its own row under RLS';
  END IF;
END
$$;

ROLLBACK;
\echo 'PASS: 2 owner reads allowed; 2 cross-owner reads and 2 anonymous reads denied under RLS.'
