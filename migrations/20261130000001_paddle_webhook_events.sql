CREATE TABLE public.paddle_webhook_events (
  event_id text PRIMARY KEY CHECK (event_id ~ '^evt_[a-z0-9]{26}$'),
  received_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.paddle_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paddle_webhook_events FORCE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.paddle_webhook_events FROM PUBLIC, anon, authenticated;
