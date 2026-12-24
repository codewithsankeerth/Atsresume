/*
# Restrict resume_analyses writes to user-owned columns

1. Modified Tables
- `resume_analyses`
  - No schema change. Write privileges are narrowed so the app can no longer write the ownership column (user_id) or audit column (created_at) directly.

2. Security
- INSERT and UPDATE for the authenticated role are now limited to the analysis-content columns only: file_name, parsed_text, ats_score, skills, scores, recommendations, job description, and detected field.
- user_id keeps its database default (auth.uid()), so inserts still record the correct owner automatically — but a caller can no longer forge someone else's user_id, because that column is no longer insertable by the app.
- Select and delete privileges stay unchanged (owner-scoped; admins read-only).

3. Notes
- This closes the forgery path where a modified request could claim another user's identity on a row.
*/

REVOKE INSERT, UPDATE ON resume_analyses FROM authenticated;

GRANT INSERT (
  file_name, parsed_text, ats_score, skills_detected, skills_missing,
  education_score, experience_score, formatting_score, keywords_score,
  ai_written_probability, job_match_percentage, recommendations,
  resume_field, job_description
) ON resume_analyses TO authenticated;

GRANT UPDATE (
  file_name, parsed_text, ats_score, skills_detected, skills_missing,
  education_score, experience_score, formatting_score, keywords_score,
  ai_written_probability, job_match_percentage, recommendations,
  resume_field, job_description
) ON resume_analyses TO authenticated;