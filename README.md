# Catch me up — ESPN concept prototype

Speculative product design concept by Joshua John. **Not affiliated with ESPN, the NBA or Disney.**
Private repo; brand and team assets are used for a personal portfolio exercise only.

Fans who join a game late get the 4 moments that mattered in ~30 seconds, each linked to its clip,
then jump back to live.

## Run it

No build step. Either open `index.html` in a browser, or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then add your images to `assets/` (see `assets/README.md`).

## What's interactive

- **Live game:** ticking game clock, pulsing LIVE dot, score bump, hover lift on cards and rows, glowing "Catch me up" button
- **Recap cards:** story-style progress bar that auto-advances every 7s, hold or press Space to pause, swipe or ← → to move, tap a segment to jump, staggered text entrance
- **Playing view:** 12s simulated clip with scrubber (click to seek), play/pause, slow zoom on the footage, auto-returns to the card when it ends
- **Caught up:** animated check, rating buttons with feedback
- Button hover lift + ripple, `Esc` to close, respects `prefers-reduced-motion`

## Files

- `index.html` — screens and markup
- `styles.css` — tokens, hover states, motion
- `app.js` — navigation, recap timer, swipe, clip player
