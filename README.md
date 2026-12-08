# LeafKit — Your Balcony Garden, Looked After

A balcony-garden companion for Indian homes. Watering reminders, a December
sowing guide, a plant doctor, a growth journal and a plant library — in one
single self-contained HTML file. No backend, no account, no tracking; all data
lives in your browser's localStorage.

**Live:** https://abhiramunni.github.io/leafkit/

## What it does

- **Today queue** — plants due for water today and overdue ones, with a
  one-tap "Water" button, a watering streak (with 7-day dots) and a
  "Water all due plants" action. Watering in the morning is recommended in
  winter, when soil stays damp far longer.
- **The shelf** — 6 seeded balcony plants (Tulsi, Curry Leaf, Money Plant,
  Snake Plant, Marigold, Aloe Vera) with light needs, watering rhythm, last
  watered / next due dates, a watering-cycle meter and a detail drawer with
  care notes. Add your own plants with the form.
- **Sow in December** — 12 things worth sowing this month in India
  (spinach, methi, coriander, radish, carrot, beetroot, peas, lettuce,
  petunia, marigold, tomato and chilli nurseries), with days-to-harvest,
  region notes and a personal sowing list. Sourced from this week's December
  sowing guides (Times of India, 8 Dec 2026).
- **Plant doctor** — pick a symptom (yellow leaves, drooping, brown tips,
  white powder, leggy stems, no growth, fungus gnats, curling leaves) and
  get the likely cause, what to do, and how to stop it coming back.
- **Five winter rules** — water less, chase the low sun, stop feeding till
  spring, lift pots off cold floors, prune only the dead.
- **Growth journal** — add dated notes (watered / fed / pruned / sowed /
  repotted / noticed) on a timeline; watering a plant logs itself.
- **Plant library** — 12 balcony-friendly plants with honest light and water
  needs, searchable, one tap to start tracking any of them.
- **Stats** — plants on the shelf, needing water today, watering streak,
  waterings in the last 7 days. Copy a plain-text garden summary any time.
- **Extras** — 4-second cinematic intro (tap to skip, quick on return),
  3-step onboarding tour, remove-samples (keeps your own plants), two-tap
  erase-all, works offline.

## Design

Warm editorial palette (ivory paper, espresso ink, terracotta and amber),
Fraunces + Inter, AI-generated balcony-garden photography with slow Ken Burns
drift, liquid-glass cards and a "greenhouse journal" layout — hero photo band
with an overlapping Today card, snap-scroll plant shelf and sowing rail,
two-pane plant doctor, and a vertical journal timeline.

## Tech

- One file: `index.html` (~58 KB) + two photos (`leafkit-hero.webp`,
  `leafkit-flatlay.webp`). No build step, no dependencies at runtime.
- Google Fonts (Fraunces + Inter) with system fallbacks.
- Dates are computed from the real today; seeded last-watered dates are
  relative to the build date (Tue 8 Dec 2026), so the due-today / overdue
  states are correct on first open.

## QA

- 71/71 headless jsdom assertions (`qa-test.js`), `node --check` clean,
  zero uncaught JS errors, no pictographic emoji.
- Verified seed numbers for 8 Dec 2026: Aloe Vera overdue 1 day, Curry Leaf
  and Marigold due today, 5-day watering streak, 5 waterings in the last
  7 days. One real bug found and fixed in QA: unguarded `scrollIntoView`
  after adding a plant.

## Run it locally

Open `index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server 8000
# then open http://localhost:8000/
```

## License

MIT — see `LICENSE`.
