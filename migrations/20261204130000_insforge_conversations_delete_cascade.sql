ALTER TABLE public.insforge_conversations
  DROP CONSTRAINT IF EXISTS insforge_conversations_owner_id_fkey;

ALTER TABLE public.insforge_conversations
  ADD CONSTRAINT insforge_conversations_owner_id_fkey
    FOREIGN KEY (owner_id) REFERENCES auth.users (id) ON DELETE CASCADE;
