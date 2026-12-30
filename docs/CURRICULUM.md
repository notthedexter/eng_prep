# Curriculum map & progression

16 lessons in 4 units (4 lessons per unit). The units move from simple, everyday requests
to formal, extended speaking. All lessons are open in the app; this order is the suggested
path. Each lesson is one role-play with the same flow: materials → warm-up → role-play →
report + self-check.

## Units and lessons

| Unit | CEFR | Theme | Lessons | Target language | Register focus |
|---|---|---|---|---|---|
| 1 | A2 | Everyday requests | 1.1 Ordering food · 1.2 Asking for directions · 1.3 Changing an item in a shop · 1.4 Meeting a new flatmate | "Could I ...?", "Excuse me ...", "How about ...?", present simple, polite questions | Polite, simple, friendly; "I want" sounds direct |
| 2 | B1 | Campus & services | 2.1 Asking for an extension · 2.2 At the pharmacy · 2.3 Returning a faulty laptop · 2.4 Inviting a classmate to study | "I was wondering if ...", "Would it be possible to ...?", present perfect with "for", "Would you like ...?" | Formal requests; describing symptoms and faults clearly |
| 3 | B2 | Working with others | 3.1 Disagreeing in a group project · 3.2 Negotiating a deadline · 3.3 Giving feedback on a draft · 3.4 Sorting out a misunderstanding | "I see your point, but ...", "What if we ...?", "One thing you might ...", "Actually, there's been a misunderstanding" | Collaborative; acknowledge first, then disagree or suggest |
| 4 | B2-C1 | Speaking formally | 4.1 Mini debate · 4.2 Job interview panel · 4.3 Pitching a proposal · 4.4 Challenging an argument in a seminar | "That may be true; however, ...", "For example, ...", "Could you clarify ...?", "Our proposal is to ..." | Formal, structured argument; challenge ideas, not people |

Each lesson's exact phrases, vocabulary, model dialogue, tips and self-check list are in
`scenarios.json` and `docs/SCENARIOS.md`.

## Suggested lesson timing (30-45 minutes)

| Stage | Time | What happens |
|---|---|---|
| Materials | 5 min | Read the lesson overview: objectives, phrase bank, model dialogue, vocabulary. |
| Warm-up | 5 min | Two multiple-choice questions with instant explanations (in pairs or alone). |
| Role-play | 15-20 min | Learner talks to the AI character, 4-6 turns. In class: pairs take turns, partner suggests a better phrase. |
| Report & review | 10 min | Read the 3 scores, strengths and next steps; tick the self-check; retry the lesson and compare. |

## How the app scores a lesson

The report gives three scores from 1 (low) to 5 (high):

- **Task completion**: did the learner complete the goal (order, request, agree, argue)?
- **Language**: grammar and vocabulary for the level.
- **Appropriateness**: politeness and register for the situation.

Per-turn feedback labels each learner turn as `appropriate`, `too_direct`,
`too_informal` or `too_formal`, shows what was good, one thing to improve, and a better
phrase. The report is based on the transcript, so the transcript keeps the learner's own
mistakes (they are not corrected in the transcript).

## Progression & retry guidance

- Start with Unit 1 and work through the lessons in order. A learner can also jump to a
  unit that matches their level (A2 → Unit 1, B1 → Unit 2, B2 → Unit 3, B2-C1 → Unit 4).
- Retry a lesson until the self-check list is fully ticked and the appropriateness label
  is `appropriate` on each turn; the report screen shows the previous attempt's scores
  for comparison.
- The four lessons that came with the first version of the project (1.1, 2.1, 3.1, 4.1)
  remain available as the anchor lesson of each unit.
