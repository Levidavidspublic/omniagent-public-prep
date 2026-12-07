\ir ../../migrations/20261130000000_insforge_conversations.sql
\ir ../../migrations/20261204000100_work_chat_transcripts.sql

INSERT INTO auth.users (id) VALUES
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');

INSERT INTO public.insforge_conversations (id, owner_id, created_at) VALUES
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', '2026-01-01T00:00:00Z'),
  ('10000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000002', '2026-01-02T00:00:00Z');

DO $$
BEGIN
  IF has_any_column_privilege('anon', 'public.insforge_conversations', 'SELECT,INSERT,UPDATE,REFERENCES')
    OR has_table_privilege('anon', 'public.insforge_conversations', 'DELETE,TRUNCATE,TRIGGER')
    OR has_any_column_privilege('authenticated', 'public.insforge_conversations', 'REFERENCES')
    OR has_table_privilege('authenticated', 'public.insforge_conversations', 'DELETE,TRUNCATE,TRIGGER')
    OR has_column_privilege('authenticated', 'public.insforge_conversations', 'owner_id', 'SELECT') THEN
    RAISE EXCEPTION 'unexpected conversation privileges';
  END IF;

  BEGIN
    UPDATE public.insforge_conversations
      SET owner_id = '00000000-0000-4000-8000-000000000002'
      WHERE id = '10000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'owner reassignment succeeded';
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'conversation owner is immutable' THEN RAISE; END IF;
  END;
END;
$$;

INSERT INTO public.insforge_conversations (id, owner_id, title, messages) VALUES (
  '10000000-0000-4000-8000-000000000004',
  '00000000-0000-4000-8000-000000000001',
  'Owner chat',
  '[{"role":"user","content":"hello"}]'::jsonb
);
UPDATE public.insforge_conversations
  SET messages = '[{"role":"assistant","content":"reply"}]'::jsonb
  WHERE id = '10000000-0000-4000-8000-000000000004';

DO $$
BEGIN
  BEGIN
    INSERT INTO public.insforge_conversations (id, owner_id, title, messages) VALUES (
      '10000000-0000-4000-8000-000000000005',
      '00000000-0000-4000-8000-000000000002',
      'Wrong owner',
      '[]'::jsonb
    );
    RAISE EXCEPTION 'cross-owner insert succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$$;

SET ROLE anon;
DO $$
BEGIN
  PERFORM id FROM public.insforge_conversations;
  RAISE EXCEPTION 'anon conversation read succeeded';
EXCEPTION WHEN insufficient_privilege THEN NULL;
END;
$$;
RESET ROLE;

SET ROLE authenticated;
SET request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000001"}';
DO $$
BEGIN
  IF NOT row_security_active('public.insforge_conversations'::regclass)
    OR (SELECT array_agg(id ORDER BY created_at DESC, id DESC) FROM public.insforge_conversations)
      IS DISTINCT FROM ARRAY[
        '10000000-0000-4000-8000-000000000002'::uuid,
        '10000000-0000-4000-8000-000000000001'::uuid
      ] THEN
    RAISE EXCEPTION 'first owner read returned the wrong rows';
  END IF;
END;
$$;

SET request.jwt.claims = '{"role":"authenticated","sub":"00000000-0000-4000-8000-000000000002"}';
DO $$
BEGIN
  IF (SELECT array_agg(id) FROM public.insforge_conversations)
    IS DISTINCT FROM ARRAY['10000000-0000-4000-8000-000000000003'::uuid] THEN
    RAISE EXCEPTION 'second owner read returned the wrong rows';
  END IF;
END;
$$;
RESET ROLE;

\echo 'PASS: both owners isolated, owner writes allowed, cross-owner writes denied, owner immutable.'
