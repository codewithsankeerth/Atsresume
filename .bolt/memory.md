# Project memory

## Product intent & audience

- AI resume analysis web app (vite-react, hosted at `ai-resume-analysis-a-dj8e.bolt.host`); users upload resumes and optionally paste a target job description, receiving ATS-style analyses.
- Audience: job seekers across fields, not just technical students; owner is Sai Sankeerth, concerned with app ownership, misuse of the public link, and security.
- Now supports two user roles: customers (upload/analyze) and admins (cross-user dashboard with totals, active users, average score, recent activity).

## Brand personality & voice

- Footer branding: "© {year} Sai Sankeerth. All rights reserved." with auto-updating year.
- Personal "A note from Sai Sankeerth" messages: intro/welcome note pre-login, encouraging greeting after sign-in. Voice: warm, personal, encouraging.
- Error messages: safe, friendly, non-technical (deliberately vague to avoid aiding attackers).

## Visual design & UX direction

- JSX + Tailwind + lucide-react icons per `.bolt/prompt` conventions; "glass-card" panel pattern is the base component style.
- Vibrant palette: sky→fuchsia→amber gradient accents; warm multicolor background gradient with floating orbs/particles; rainbow-gradient scrollbar. Gradient treatment on logo, titles, primary buttons, sign-in screen.
- Skill/keyword tags are multicolored (rose/amber/sky/emerald cycle) — detected skills, missing skills, job-keyword gaps.
- Two-step flow preserved: optional JD paste (Step 1, skippable) above uploader; animated missing-keyword tags; detected field shown prominently.
- Sign-in screen now has two tabs: Customer and Admin login; OTP flow is email entry → 6-digit emailed code → sign in.

## Decisions, constraints & rationale

- **OTP passwordless auth**: passwords removed entirely; Supabase built-in email sends 6-digit codes; existing password logins no longer work.
- **Role-based access enforced in database, not just UI**: customers read/write only their own analyses; admins read all analyses but cannot edit/delete others'; role changes blocked via app — promotions only via owner-controlled path. Closed a hole where signed-out visitors could tamper with role records.
- First admin: owner's email (stored in system, not here).
- Email validation rejects obviously fake addresses; domain allowlisting not yet implemented.
- Database locked down: row-level security backend-side; unauthenticated visitors cannot read/write. Auth credentials/secrets kept in secure storage only, never hardcoded.
- Field-aware analysis: detects field (Technical, Business/Management, Healthcare, Creative/Marketing, Education, Finance) with field-specific checklists, suggestions, and stored results.
- Job-description comparison: keyword gap helper in taxonomy file; missing posting terms listed in "Keywords From Your Target Job" and stored per analysis. Education/experience/formatting checks field-neutral.
- Owner cannot prevent link sharing; control limited to full gating (sign-in landing).
- User tends to use "do it for me" confirmations; recommendations are typically implemented directly.

## Open questions & assumptions

- Unresolved: whether app should be partially viewable (auth only for uploads) vs. fully gated — currently fully gated.
- Unresolved: app name and broader branding beyond footer copyright and personal notes.
- Unresolved: whether to restrict sign-ups to specific email domains (e.g., only Gmail or a company domain) — awaiting owner's list; server-side enforcement would follow.
- Unverified in live testing: OTP flow end-to-end, JD comparison flow (with and without JD), admin dashboard with real data; recolored UI not yet owner-reviewed.
- Assumed Supabase built-in email service acceptable for OTP delivery; rate limits/needs for higher volume untested.
- Assumed the six-field taxonomy is sufficient; other fields (legal, trades) unverified.
- Admin role management path is owner-only; no in-app admin promotion UI exists.