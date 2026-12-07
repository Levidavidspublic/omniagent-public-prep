ALTER TABLE public.insforge_conversations
  ADD COLUMN title text NOT NULL DEFAULT 'New chat',
  ADD COLUMN messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD CONSTRAINT insforge_conversations_title_ok
    CHECK (char_length(title) BETWEEN 1 AND 120),
  ADD CONSTRAINT insforge_conversations_messages_array
    CHECK (jsonb_typeof(messages) = 'array');

GRANT INSERT (id, owner_id, title, messages) ON public.insforge_conversations TO authenticated;
GRANT UPDATE (title, messages) ON public.insforge_conversations TO authenticated;
GRANT SELECT (id, created_at, title, messages) ON public.insforge_conversations TO authenticated;

CREATE POLICY insert_own_conversations ON public.insforge_conversations
  FOR INSERT TO authenticated WITH CHECK (owner_id = auth.uid());

CREATE POLICY update_own_conversations ON public.insforge_conversations
  FOR UPDATE TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());
