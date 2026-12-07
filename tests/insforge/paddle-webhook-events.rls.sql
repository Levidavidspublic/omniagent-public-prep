\ir ../../migrations/20261130000001_paddle_webhook_events.sql

DO $$
DECLARE
  changed integer;
BEGIN
  INSERT INTO public.paddle_webhook_events (event_id)
  VALUES ('evt_01hv8wpv7nkct05j2zxxvpz6dm')
  ON CONFLICT (event_id) DO NOTHING;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 1 THEN RAISE EXCEPTION 'first delivery was not inserted'; END IF;

  INSERT INTO public.paddle_webhook_events (event_id)
  VALUES ('evt_01hv8wpv7nkct05j2zxxvpz6dm')
  ON CONFLICT (event_id) DO NOTHING;
  GET DIAGNOSTICS changed = ROW_COUNT;
  IF changed <> 0 THEN RAISE EXCEPTION 'duplicate delivery inserted'; END IF;
END;
$$;

DO $$
DECLARE
  client_role text;
BEGIN
  FOREACH client_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF has_any_column_privilege(client_role, 'public.paddle_webhook_events', 'SELECT,INSERT,UPDATE,REFERENCES')
      OR has_table_privilege(client_role, 'public.paddle_webhook_events', 'DELETE,TRUNCATE,TRIGGER') THEN
      RAISE EXCEPTION 'unexpected payment ledger client privileges';
    END IF;
  END LOOP;
END;
$$;

\echo 'PASS: duplicate event is a no-op and the payment ledger has no client grants.'
