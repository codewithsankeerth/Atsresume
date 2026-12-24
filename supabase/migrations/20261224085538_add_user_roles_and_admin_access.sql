/*
# Role-based access: user_roles table, admin allowlist, and role helpers

1. New Tables
- `user_roles`
  - `user_id` (uuid, primary key, references the built-in auth user table; row is removed if the account is deleted)
  - `role` (text, not null) — either "customer" or "admin"
  - `created_at` (timestamp, defaults to now)

2. Modified Tables
- `resume_analyses`
  - No schema change. Access rules below are updated so customers see only their own analyses and admins can read all of them (read-only).

3. Security
- Row level security ENABLED on `user_roles`: users can read their own role row; nobody can insert, update, or delete roles through the app. Admins are assigned only by direct database administration (the allowlist below), never through the API.
- Creates `is_admin()` helper that reads the caller's role from `user_roles` in one indexed lookup.
- Creates `set_user_role` as a SECURITY DEFINER function whose authorization check happens inside: only the allowlisted owner email can assign roles. EXECUTE is revoked from everyone and granted to authenticated only, so it is not a public endpoint.
- Seeds role rows for existing accounts: the owner (sankeerth1605@gmail.com) is the first admin; all other existing accounts default to customer.

4. Notes
- The admin allowlist is a fixed set of owner-controlled emails embedded in the security function. New admins are added by editing that function, not through the app.
- No data is deleted by this migration.
*/

CREATE TABLE IF NOT EXISTS user_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read_own_role" ON user_roles;
CREATE POLICY "read_own_role" ON user_roles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT ON user_roles TO authenticated;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION set_user_role(p_user_id uuid, p_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_caller_email text;
BEGIN
  SELECT email INTO v_caller_email FROM auth.users WHERE id = auth.uid();

  IF v_caller_email IS NULL OR v_caller_email NOT IN ('sankeerth1605@gmail.com') THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_role NOT IN ('customer', 'admin') THEN
    RAISE EXCEPTION 'Invalid role';
  END IF;

  INSERT INTO user_roles (user_id, role)
  VALUES (p_user_id, p_role)
  ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
END;
$$;

REVOKE ALL ON FUNCTION set_user_role FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION set_user_role TO authenticated;

INSERT INTO user_roles (user_id, role)
SELECT u.id,
  CASE WHEN u.email = 'sankeerth1605@gmail.com' THEN 'admin' ELSE 'customer' END
FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

DROP POLICY IF EXISTS "select_own_resume_analyses" ON resume_analyses;
CREATE POLICY "select_own_resume_analyses" ON resume_analyses
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR is_admin());

DROP POLICY IF EXISTS "insert_own_resume_analyses" ON resume_analyses;
CREATE POLICY "insert_own_resume_analyses" ON resume_analyses
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_resume_analyses" ON resume_analyses;
CREATE POLICY "update_own_resume_analyses" ON resume_analyses
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_resume_analyses" ON resume_analyses;
CREATE POLICY "delete_own_resume_analyses" ON resume_analyses
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON resume_analyses TO service_role;