# Virtual Role-Play Simulator: agent instructions

## What we are building
A web app where adult English learners (18+) practise speaking through levelled role-plays.
The learner records a turn, an AI character replies in audio, and the learner gets feedback on
language and pragmatics (politeness, register). This is a university group project: keep it basic,
reliable and easy to demonstrate.

## Read first
1. docs/PRD.md: what and why
2. docs/ARCHITECTURE.md: stack, API contract, Gemini calls, deployment
3. docs/FRONTEND.md: screens and behaviour
4. docs/SCENARIOS.md: level content
5. docs/TASKS.md: build order and acceptance checks

## Stack (do not change without asking)
- Python 3.12, FastAPI, `google-genai` SDK
- Plain HTML, CSS and JavaScript. No framework, no build step
- Hosted on Vercel
- No database, no login, no Hugging Face or local ML models

## Rules
- Exactly three API endpoints (see ARCHITECTURE.md). Do not add more.
- The server is stateless. The browser holds the conversation history.
- `GEMINI_API_KEY` comes from the environment only. Never put it in frontend code, logs or git.
- Never write to disk in request handlers. Audio stays in memory.
- Do not store or log learner audio or transcripts.
- Model IDs come from environment variables, with the defaults in ARCHITECTURE.md.
- Gemini APIs change often. Check the official docs (ai.google.dev) before writing SDK calls.
  If the docs disagree with these files, follow the docs and tell the team.
- Keep code small and readable so all three students can explain it.
- Work through docs/TASKS.md one step at a time. Test each step before the next.
- Do NOT write the course design document, reflection or try-out results.
  The students must write those themselves.
