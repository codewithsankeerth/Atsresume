/*
# Block signups from invalid or disposable email domains

1. New Tables
- `email_domain_blocklist`
  - `domain` (text, primary key) — an email domain that is not allowed to create an account.
  - Seeded with placeholder domains (example.com, sample.com, test.com, domain.com) and well-known disposable/temporary email services. Rows can be added later to extend the blocklist.

2. Security
- Adds `reject_invalid_email_domain`, a database trigger on the built-in auth user table. Before any new account is created, it checks the email's domain:
  - The domain must be structurally valid (letters/digits/hyphens/dots, ending in a proper top-level domain of at least 2 letters).
  - The domain must not appear in the blocklist table.
  - Signup is rejected with an error otherwise.
- This runs on the server, so bypassing the app's form does not bypass the check. Existing accounts are unaffected; only new signups are validated.

3. Notes
- This is a blocklist approach: real email providers are allowed, junk domains are not. A stricter allowlist (e.g., only Gmail or a company domain) can replace it by turning the check around.
- No user data is modified or deleted.
*/

CREATE TABLE IF NOT EXISTS email_domain_blocklist (
  domain text PRIMARY KEY
);

INSERT INTO email_domain_blocklist (domain) VALUES
  ('example.com'), ('example.org'), ('example.net'),
  ('sample.com'), ('test.com'), ('domain.com'),
  ('mailinator.com'), ('10minutemail.com'), ('guerrillamail.com'),
  ('yopmail.com'), ('trashmail.com'), ('sharklasers.com'),
  ('getnada.com'), ('dispostable.com'), ('maildrop.cc'),
  ('fakeinbox.com'), ('mailnesia.com'), ('tempmailo.com'),
  ('temp-mail.org'), ('throwawaymail.com')
ON CONFLICT (domain) DO NOTHING;

CREATE OR REPLACE FUNCTION reject_invalid_email_domain()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_domain text;
BEGIN
  v_domain := lower(split_part(NEW.email, '@', 2));

  IF v_domain IS NULL OR v_domain NOT LIKE '%.%'
     OR v_domain !~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$' THEN
    RAISE EXCEPTION 'email_domain_invalid';
  END IF;

  IF EXISTS (SELECT 1 FROM email_domain_blocklist WHERE domain = v_domain) THEN
    RAISE EXCEPTION 'email_domain_blocked';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_email_domain ON auth.users;
CREATE TRIGGER on_auth_user_email_domain
BEFORE INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION reject_invalid_email_domain();