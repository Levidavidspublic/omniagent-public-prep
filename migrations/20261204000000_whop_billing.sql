-- Private Whop delivery ledger and current entitlement. Only the server admin role can call the
-- atomic processor; browsers have neither table privileges nor RLS policies.
CREATE TABLE public.whop_webhook_events (
  event_id text PRIMARY KEY CHECK (event_id = btrim(event_id) AND char_length(event_id) BETWEEN 1 AND 200),
  received_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.billing_entitlements (
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  plan_id text NOT NULL CHECK (plan_id ~ '^plan_[A-Za-z0-9]+$'),
  active boolean NOT NULL,
  provider text NOT NULL DEFAULT 'whop' CHECK (provider = 'whop'),
  provider_event_type text NOT NULL,
  event_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, plan_id)
);

ALTER TABLE public.whop_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whop_webhook_events FORCE ROW LEVEL SECURITY;
ALTER TABLE public.billing_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.billing_entitlements FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.whop_webhook_events, public.billing_entitlements FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.process_whop_event(
  p_event_id text, p_user_id uuid, p_plan_id text, p_active boolean, p_event_type text, p_event_at timestamptz
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.whop_webhook_events (event_id) VALUES (p_event_id)
  ON CONFLICT DO NOTHING;
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO public.billing_entitlements (user_id, plan_id, active, provider_event_type, event_at)
  VALUES (p_user_id, p_plan_id, p_active, p_event_type, p_event_at)
  ON CONFLICT (user_id, plan_id) DO UPDATE SET
    active = EXCLUDED.active, provider_event_type = EXCLUDED.provider_event_type,
    event_at = EXCLUDED.event_at, updated_at = now()
  WHERE billing_entitlements.event_at < EXCLUDED.event_at;
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION public.process_whop_event(text, uuid, text, boolean, text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.process_whop_event(text, uuid, text, boolean, text, timestamptz) TO project_admin;
