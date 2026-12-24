/*
# Lock down user_roles: revoke anon access and narrow writes to none

1. Modified Tables
- `user_roles`
  - No schema change. This tightens access: role rows can only be read by the signed-in owner of the row, and never created, changed, or deleted through the app API. Role changes happen exclusively through the owner-only security function or direct database administration.

2. Security
- Removes all privileges the anon (signed-out) role had on the roles table — previously the default grants let anonymous visitors read and even write role rows. Only authenticated users keep read access, and only to their own row (enforced by the existing policy).
- INSERT, UPDATE, and DELETE are revoked from every app role; the owner-only admin function handles role assignment.

3. Notes
- This closes the loophole where a signed-out visitor could escalate privileges by writing to the roles table directly.
*/

REVOKE ALL ON user_roles FROM anon;
REVOKE INSERT, UPDATE, DELETE ON user_roles FROM authenticated;
GRANT SELECT ON user_roles TO authenticated;