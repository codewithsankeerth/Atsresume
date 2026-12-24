/*
# Add resume_field column to resume_analyses

1. Modified Tables
- `resume_analyses`
  - Adds `resume_field` (text, nullable) storing which career field the analyzer detected for the resume, e.g. "technical", "business", "healthcare", "creative", "education", "finance", or "general". This lets the app show results matched to the resume's field.

2. Security
- No changes to row level security or policies; existing owner-scoped rules still apply. The column is covered by the table-wide grants already in place.

3. Notes
- The column is nullable so existing rows remain valid with no backfill needed.
*/

ALTER TABLE resume_analyses ADD COLUMN IF NOT EXISTS resume_field text;