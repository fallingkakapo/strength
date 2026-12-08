# Strength

A personal strength-routine log for the 2027 running plan, built as an
installable web app (PWA) in the same style as Daily Log. Live at
https://fallingkakapo.github.io/strength/

- **Today** — this week's sessions against the target, then the session for
  the current phase (A, B, taper, the 15-minute version or the optional
  5-minute core top-up, which doesn't count towards the target) as supersets: tap a
  set to tick it off, −/+ to change reps, seconds or metres. The current
  variant shows as a small label (tap to change), optional added weight hides
  behind "+ weight", reps in reserve is asked after the last set, and note /
  ± set sit behind ⋯. A finished block folds to one line once you move on.
  Shows last time's numbers and suggests the next load or harder variant once
  you hit the top of the range on every set (double progression). Rest timer
  starts after each round of a pair; side planks, balance work and carries get
  a timer. The warm-up list is in the Guide, for days without a run first.
- **Running** — the 2027 running plan to read, not to log: this week's miles,
  long run, strides or quality session and notes, the next few dates, then
  each phase week by week (current week highlighted), key dates, goals, the
  session menu, example weeks and races. Distances are in miles, converted
  from the plan's km and rounded. The plan's data is in `js/running.js`.
- **History** — sessions by week with the weekly count; open any one to edit,
  or log a past session.
- **Progress** — sessions per week against the target, weeks on target,
  pull : push and lower : upper set counts, and per-exercise load / best-set charts.
- **Guide** — the routine's rules, every phase, and a how-to sheet for every exercise,
  with a start-and-finish line drawing (also shown when you tap ⓘ in a session).

The programme lives in `js/program.js` (exercises, phases with dates, session
templates). The app applies the routine's automatic rules: 2 sets in the first
two weeks of base, one fewer lower-body set the week after "legs heavy on a key
run", half sets in tapers, and no plyos or heavy lifts in the last 4 days
before the 5k.

Everything is home kit: dumbbells, bands, a step and a chair or bench. Band
exercises offer the routine's no-band alternative as a variant (dumbbell
pullover, bird dog, side-lying external rotation).

The drawings are generated from joint angles in `js/figures.js`, one entry per
exercise, so a pose can be adjusted by changing a few numbers.

All data stays on the device in IndexedDB. Settings → Export backup for a JSON copy.

## Development

```
python3 serve.py   # http://127.0.0.1:8126
```

No build step, no dependencies.

## Deploy

Hosted on GitHub Pages (main branch, root). To release:

1. Bump `VERSION` in `sw.js` and `APP_VERSION` in `js/app.js` (e.g.
   `strength-v7` / `v7`) so installed phones pick up the update.
2. Commit and `git push`.
