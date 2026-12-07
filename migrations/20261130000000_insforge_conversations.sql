CREATE TABLE public.insforge_conversations (
  id uuid PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX insforge_conversations_owner_order_idx
  ON public.insforge_conversations (owner_id, created_at DESC, id DESC);

CREATE FUNCTION public.insforge_conversations_immutable_owner()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
    RAISE EXCEPTION 'conversation owner is immutable';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.insforge_conversations_immutable_owner()
  FROM PUBLIC, anon, authenticated;

CREATE TRIGGER insforge_conversations_immutable_owner
  BEFORE UPDATE OF owner_id ON public.insforge_conversations
  FOR EACH ROW EXECUTE FUNCTION public.insforge_conversations_immutable_owner();

ALTER TABLE public.insforge_conversations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.insforge_conversations FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, created_at) ON public.insforge_conversations TO authenticated;

CREATE POLICY read_own_conversations ON public.insforge_conversations
  FOR SELECT TO authenticated USING (owner_id = auth.uid());
