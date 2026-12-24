/*
# Secure resume_analyses: per-user private data with email/password sign-in

1. Modified Tables
- `resume_analyses`
  - Adds `user_id` (uuid, not null for new rows, defaults to the signed-in user) linking every analysis to the account that created it, with a foreign key to the built-in auth user table and cascade delete when an account is removed.
  - Adds an index on `user_id` for fast per-user lookups.
  - Existing rows keep `user_id` empty (they pre-date accounts) and remain visible only to the service role; no user data is deleted or altered.

2. Security
- Row level security stays enabled.
- Replaces the four public "anyone can do anything" policies with four owner-scoped policies for signed-in users only: each user can select, insert, update and delete ONLY their own rows.
- Anonymous (signed-out) visitors can no longer read, insert, update or delete anything.
- Grants are updated: only the `authenticated` role keeps table access (select, insert, update, delete), plus `service_role` for trusted background/admin use. The `anon` role loses all privileges on this table.

3. Notes
- The `user_id` default (`auth.uid()`) means the app can insert analyses without explicitly passing the owner; the database fills it in from the signed-in session.
- No columns are dropped and no data is removed by this migration.
*/

ALTER TABLE resume_analyses
  ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_resume_analyses_user_id ON resume_analyses (user_id);

DROP POLICY IF EXISTS "select_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "insert_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "update_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "delete_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "select_own_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "insert_own_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "update_own_resume_analyses" ON resume_analyses;
DROP POLICY IF EXISTS "delete_own_resume_analyses" ON resume_analyses;

CREATE POLICY "select_own_resume_analyses" ON resume_analyses FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "insert_own_resume_analyses" ON resume_analyses FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "update_own_resume_analyses" ON resume_analyses FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "delete_own_resume_analyses" ON resume_analyses FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

REVOKE ALL ON resume_analyses FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON resume_analyses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON resume_analyses TO service_role;