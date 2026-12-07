CREATE TABLE public.insforge_profiles (
  owner_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE RESTRICT,
  display_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  CONSTRAINT insforge_profiles_display_name_trimmed
    CHECK (display_name = btrim(display_name)),
  CONSTRAINT insforge_profiles_display_name_length
    CHECK (char_length(display_name) BETWEEN 1 AND 80)
);

REVOKE ALL ON TABLE public.insforge_profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (owner_id, display_name) ON TABLE public.insforge_profiles TO authenticated;

ALTER TABLE public.insforge_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY read_own_visible_profile
  ON public.insforge_profiles
  FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid() AND deleted_at IS NULL);
