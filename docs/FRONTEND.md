# Frontend

One page (`public/index.html`) with five views and no framework. Hash routing decides
which view is shown; browser back/forward and deep links work.

## Routes (hash)
| Hash | View |
|---|---|
| `#/` | Landing (home) |
| `#/lessons` | Lesson library (all 16 lessons in 4 units) |
| `#/lesson/<id>` | Lesson materials |
| `#/lesson/<id>/warmup` | Warm-up questions |
| `#/lesson/<id>/play` | Role-play (opens the character's opening line) |
| `#/lesson/<id>/report` | Session report (only right after a session in this tab) |

An unknown lesson id falls back to `#/lessons`. Landing in-page anchors (`#demo`,
`#how-it-works`, `#lp-units`) still scroll the landing page.

## Views
1. Landing: top bar (Speaking Studio, Home / Lessons / Try it), hero with a **dream-glass
   sphere**: a fixed, full-viewport WebGL layer (`#glass-layer`, `initGlassStage` +
   `glassFrame` in `app.js`) draws only the ball (transparent elsewhere). The phrase
   field lives only in the ball's texture (`glassDrawField`): nothing is visible on the
   page itself. Drag the ball, or click-drag from empty space, to move it anywhere across
   the page (arrow keys too); it follows damped-spring physics, drifts gently when
   untouched, and stays where it is left after a drag. It refracts/reveals ~180 pragmatic
   English phrases beneath it in light-teal/lilac glass with soft Fresnel reflections and
   a caustic shadow. The phrase rows scroll sideways only (horizontal marquee, every row
   left-to-right at 26-50 px/s across the whole viewport) and follow the page scroll
   vertically, so wherever the ball goes it finds phrases sliding beneath it, including
   while dragging. The ball follows the pointer with smooth exponential easing (faster
   while dragging, soft on release, no overshoot). Clicks on buttons are not triggered
   by a drag.
   The ball behaves like a switch: docked in the hero box it is stationary and
   shows only while the whole box is on screen (no ball when the box is scrolled away);
   a click on the ball activates it, then it can be dragged (or click-dragged from empty
   space, or arrow keys) anywhere on the page and keeps its viewport position when the
   page scrolls; dropping it back inside the box re-docks it. The layer is hidden on
   every other view and is reset to the box when returning home.
   The hero (headline, buttons, facts, panel with the ball) fits in the first viewport.
   Also on the landing: "How it works" steps, an interactive unit browser (4 unit tabs,
   prev/next, swipe on touch) showing the unit's 4 lesson cards, a "Try it" register demo
   (three cafe replies, tap one to see the verdict and meter), privacy notice and footer.
2. Lesson library: every lesson grouped by unit, 4 cards per unit, the full catalog in
   one place.
3. Lesson materials: breadcrumb, meta, situation, goal pill; the primary "Start warm-up"
   button (with estimated time and "Next lesson") sits in the header next to the title so
   it is visible without scrolling; below: objectives, useful phrases (grouped, pastel
   tiles), model dialogue; key vocabulary, tips.
4. Warm-up: breadcrumb, clickable progress chips (Materials / Warm-up / Role-play /
   Report: Report is disabled until a session report exists), two multiple-choice
   questions with instant explanations, "Start role-play".
5. Role-play: header with goal, turn pill and Leave; progress chips; toolbar (Useful
   phrases, Hide text, Finish & report); chat with audio controls (Play, Slow 0.75×,
   Download); sticky composer with Record / Stop, Type instead, Send; error line.
6. Report: progress chips, previous-attempt comparison (when retried), three score cards
   (task completion, language, appropriateness), What worked / Next steps, Self-check
   list, Try again / Choose another lesson.

## Design
Black-and-white editorial base (Instrument Serif display type + Inter body, both embedded
in `public/fonts.css`) with pastel accents (rose, butter, sage, sky, lilac, peach) and a
soft light-bloom background (`.bloom`). Cards are rounded, low-contrast surfaces with
soft shadows; buttons are pill-shaped (ink or ghost). No image assets, no icon fonts.
Mobile first; the top bar wraps on small screens; focus-visible outlines on controls.

## Recording
- `getUserMedia` + `MediaRecorder`; choose the MIME type with `isTypeSupported`
- Click to start, click to stop, auto-stop at 60 s, visible timer
- States: Ready, Recording, Thinking, Playing. Disable buttons while Thinking.
- If permission is denied, explain how to allow it and show the typing box.

## Playback
- Turn audio_base64 into a Blob and object URL
- Each character message has Play, Slow 0.75× and Download
- Browsers may block autoplay, so always show Play

## Feedback
Shown under the learner's message, collapsed by default: what was good, one thing to improve,
a better phrase. Show appropriateness as words plus an icon, not colour alone.

## Privacy notice (on Home)
"Your recordings are sent to Google Gemini to create replies. Google may use free-tier data to
improve its products. Do not say names, phone numbers or other personal details. For ages 18+."
