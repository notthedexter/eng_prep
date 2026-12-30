# Build order

1. Skeleton: folders, requirements, .env.example, .gitignore, GET /api/scenarios, scenarios.json.
   Check: `uvicorn main:app --reload` serves the home page and scenarios.
2. Gemini service and POST /api/turn with typed text only.
   Check: a sensible in-role reply and feedback.
3. Add TTS. Check: the WAV plays and downloads.
4. Add recording. Check: works in Chrome and on a phone.
5. Warm-up, hints, toggles, POST /api/report.
6. Error cases: no microphone, silent audio, rate limit, TTS failure.
7. Deploy: push to GitHub, import into Vercel, add env vars, deploy, test the public URL.
8. README.md: setup, run, deploy (short).

## Acceptance checklist
- [ ] All four levels playable from start to report on the public URL
- [ ] Works on laptop and phone
- [ ] API key not visible in browser or repository
- [ ] A "too direct" request is flagged; a polite one is not (try 5 of each)
- [ ] Transcript keeps learner mistakes
- [ ] No server-side storage of audio

## For the students (not for agents)
- Get a key at aistudio.google.com and check your rate limits there for both models.
- Check every scenario and some AI feedback for accuracy.
- Try it with 2-3 classmates (with their consent) and take your own notes.
- Record a short demo video as a backup in case of quota or wifi problems.
