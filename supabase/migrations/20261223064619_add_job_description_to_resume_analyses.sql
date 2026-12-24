/*
# Store job description with each resume analysis

1. Modified Tables
- `resume_analyses`
  - Adds `job_description` (text, nullable) storing the job description the user pasted before uploading their resume. This lets the analyzer compare the resume against the target role and lets the app show the match context later.

2. Security
- No changes to row level security or policies; existing owner-scoped rules still apply, and the column is covered by the existing table-wide grants.

3. Notes
- The column is nullable so analyses made without a job description and all existing rows remain valid.
*/

ALTER TABLE resume_analyses ADD COLUMN IF NOT EXISTS job_description text;