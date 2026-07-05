# Windmill — Performance Reviews in Slack (UI Prototype)

A fully static, self-contained prototype of the **gowindmill.com** product — an
AI performance-management platform that lives inside Slack, driven by its
assistant **Windy** ("the context graph for your people").

Built to **showcase how the AI ↔ human experience flows end-to-end**: a reviewer
can step left/right through the whole product and watch each moment work, with
real **Lottie** animations at the key beats. All copy is intentionally
lorem-ipsum placeholder.

## Run it

No build step. Just serve the folder and open it:

```bash
cd slack-app-ui-experiments
python3 -m http.server 8137
# open http://localhost:8137/index.html
```

(Opening `index.html` directly also works; a server is only needed so the
`lottie/*.json` files load via fetch.)

## How to drive the demo

- **→ / ←** arrow keys, or the **◀ ▶** buttons in the bottom tour bar, step
  through the 9 scenes.
- **▶ Auto** plays the whole story hands-free (~4.6s per scene).
- The **dots** jump to any scene; **sidebar** items jump to their scene too.
- Everything is also clickable manually — *Start review*, *✨ Draft with Windy*,
  star ratings, the pulse emoji, submit, etc.

## The 9 scenes (the product flow)

| # | Scene | What it shows |
|---|-------|----------------|
| 1 | Windy kicks off the cycle | Review lands in Slack as a Block Kit card |
| 2 | Windy drafts from your work | AI reads the "context graph" → drafts the review (loading Lottie) |
| 3 | The human stays in control | Modal: edit the draft, rate competencies (star Lottie) |
| 4 | One click to submit | Submit → finalizing → ✅ check Lottie + confetti Lottie |
| 5 | 360° feedback | Windy collects & chases peer feedback, anonymized |
| 6 | Continuous 1:1s & goals | Auto-drafted 1:1 agenda, goal tracking |
| 7 | Pulse surveys | 10-second in-channel emoji pulse |
| 8 | Calibration | Team heatmap built from real signals |
| 9 | Scorecard / wrap | Outcome summary + ✅ check Lottie |

## Lottie animations

Loaded through the `@lottiefiles/lottie-player` web component (CDN). The animation
sources live in `lottie/` and are hand-authored so the demo works fully offline:

- `check.json` — success checkmark (ring pops in, tick draws on top)
- `confetti.json` — 18-particle celebration burst
- `loading.json` — "Windy is typing" three-dot loader
- `star.json` — star pop for the rating / finalizing moment

To use hosted animations instead, swap any `src="lottie/x.json"` in `index.html`
for a `https://lottie.host/...` or `lottiefiles.com` URL — the player handles both.

## Files

```
index.html        # Slack shell + all 9 scene views + modal + tour bar
css/styles.css    # Slack-accurate styling (aubergine sidebar, Block Kit cards…)
js/app.js         # Tour controller + AI/human interaction logic
lottie/*.json     # Hand-authored Lottie animations
```

## Notes / constraints

- Pure HTML/CS/JS — no framework, no backend, no Slack workspace needed. The
  Slack chrome is recreated faithfully for the prototype, not the real Slack SDK.
- State resets cleanly on every scene change, so scenes are replayable in any
  order and Auto-play loops the full story.
