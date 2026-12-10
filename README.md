<div align="center">

# Hunch

**Guess a range, not a number.**

A daily estimation game. Drag two handles to bracket the answer. The tighter your range, the more you score, but if the answer falls outside it, you get nothing.

[**Play it live →**](https://hunch-rho-puce.vercel.app)

![React](https://img.shields.io/badge/React-19-1F3F72?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-1F3F72?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-build-1F3F72?logo=vite&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-C9472E?logo=vercel&logoColor=white)
![No backend](https://img.shields.io/badge/backend-none-C9472E)

<img src="docs/question.png" alt="A Hunch question: the question set large on paper on the left, the range slider and Lock in button on a blue panel on the right" width="100%">

</div>

## Why it's different

Most trivia games ask for one exact answer, and you're either right or wrong. Hunch asks how sure you are. Every question is a bet:

- **Go wide** and you'll almost certainly hit, but you'll only score a point or two.
- **Go narrow** and you can win up to 100 points, but one wrong guess scores zero.

Over time the game measures your **calibration**: whether your confident guesses actually land. Most people find out they're overconfident.

## Screenshots

| Home | Reveal |
| --- | --- |
| <img src="docs/home.png" alt="Home screen with the Hunch wordmark and game modes"> | <img src="docs/reveal.png" alt="Answer reveal with the answer on the slider and a score stamp"> |
| **Result** | **Mobile** |
| <img src="docs/result.png" alt="Result screen with score, tiles and a list of answers"> | <img src="docs/mobile.png" alt="Speed round on a phone" width="260"> |

## Features

### Game modes

| Mode | How it works |
| --- | --- |
| **Daily** | Seven questions, the same for everyone that day, with a daily streak |
| **Endless** | Keep going until you miss three times. Best score is saved |
| **Speed round** | As many questions as you can answer in 60 seconds |
| **Duel** | Play seven questions, then send your friend a code like `k3j9x-412`. They play the exact same questions and see your score to beat |
| **Topic packs** | Seven questions from one theme: buildings, nature, animals, space, history, countries, distances, science, or estimates |

### Two tools per game

- **Hint (−30%):** shows a related known number ("Eiffel Tower: 330 m") or narrows the window ("between 1990 and 2026").
- **Double down (once per game):** ×2 points on a hit, −50 on a miss.

### Also

- **Calibration stats:** hit rate split by tight, medium and wide ranges, with a verdict on whether you're overconfident or playing it safe.
- **Shareable results** in the Wordle style: `■ ▣ □ ×` for tight hit, medium hit, wide hit, and miss.
- **Keyboard play:** arrow keys move the handles (hold Shift for bigger steps), Enter locks in and moves to the next question.
- **Dark mode** follows your system setting.
- **Reduced motion:** all animations turn off when your device asks for it.
- **No accounts, no backend:** progress is saved in `localStorage`.

## How scoring works

Big quantities like populations and distances use a **logarithmic** slider, because being off by 2× matters as much at 1,000 km as at 10,000 km.

```
width  = log10(high / low)              // how many powers of ten your range spans
points = max(1, round(100 − 90 × width)) if the answer is inside, else 0
```

| Your range | Width | Points if it hits |
| --- | --- | --- |
| 800 – 880 | 0.04 | 96 |
| 600 – 900 | 0.18 | 84 |
| 400 – 1,200 | 0.48 | 57 |
| 100 – 1,000 | 1.00 | 1 |

**Years** use a linear slider. The width is measured in years and divided by a tolerance that depends on the era, so ancient history is scored more gently:

| Era | Tolerance |
| --- | --- |
| 1500 onward | 100 years |
| AD 1 – 1499 | 300 years |
| BC | 1,500 years |

Each question's slider is placed so the answer lands at a random point between 12% and 88% of its length. That way the position of the slider never gives the answer away, and leaving the default range untouched earns about one point.

## The question bank

Questions come from open datasets plus a hand-checked set of facts. Everything is built into one JSON file, `public/data/bank.json`, which is about 44 KB.

| Source | Used for | Size |
| --- | --- | --- |
| Hand-written facts (`scripts/facts.mjs`) | Buildings, mountains, rivers, animals, space, history, the human body, estimates | 164 facts |
| [World Bank population](https://github.com/datasets/population) | Country populations, latest year | 132 countries |
| [world-countries](https://github.com/mledoze/countries) | Country areas and size ratios | 132 countries |
| [GeoNames](https://www.geonames.org/) via [all-the-cities](https://github.com/zeke/all-the-cities) | City coordinates for straight-line distances | 91 cities, about 4,000 pairs |
| [Periodic Table JSON](https://github.com/Bowserinator/Periodic-Table-JSON) | Melting points and densities | 22 elements |

Some questions are generated rather than written by hand:

- **Distances** use the haversine formula on city coordinates.
- **Country size ratios** come from comparing pairs of countries.

This mix gives thousands of possible questions without a server.

**Optional live questions.** `src/lib/wikidata.ts` queries Wikidata's SPARQL endpoint for famous buildings, mountains and rivers. If the request succeeds, which it does on normal hosting such as Vercel, about 25% of Endless and Speed questions come live from Wikidata. If it fails, the game quietly uses the bank.

## Tech stack

- **React 19** and **TypeScript** in strict mode, no UI library
- **Vite** for development and builds
- **Plain CSS** with `light-dark()` tokens; fonts are Shippori Mincho B1 and Zen Kaku Gothic New
- **Seeded randomness** (FNV-1a hash into mulberry32), so the Daily and Duel questions are identical on every device
- **Zero runtime dependencies** besides React and self-hosted Fontsource fonts

### Project structure

```
├── public/data/bank.json        # generated question bank
├── scripts/
│   ├── build-data.mjs           # builds bank.json from the datasets
│   ├── facts.mjs                # hand-checked facts
│   └── raw/                     # population CSV, periodic table JSON
└── src/
    ├── App.tsx                  # screen routing and persistence
    ├── components/
    │   └── RangeSlider.tsx      # two-handle log/linear slider (pointer and keyboard)
    ├── lib/
    │   ├── questions.ts         # question generators, slider ranges, hints
    │   ├── scoring.ts           # points, hits, share glyphs
    │   ├── game.ts              # modes, timers, duel codes
    │   ├── store.ts             # localStorage, streaks, calibration
    │   ├── rng.ts               # seeded random, daily numbering
    │   ├── anim.ts              # count-up animation hook
    │   ├── wikidata.ts          # optional live questions
    │   └── i18n.ts              # number, unit and year formatting
    └── screens/                 # Home, Play, Result, Duel and Stats
```

## Getting started

```bash
git clone https://github.com/alem43/hunch.git
cd hunch
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |
| `npm test` | Unit tests for the seeded generator, scoring, duel codes, streaks and calibration |
| `node scripts/build-data.mjs` | Rebuild `public/data/bank.json` |

### Adding your own questions

Open `scripts/facts.mjs` and add a line using one of the helpers:

```js
H('atomium', 'the Atomium in Brussels', '', 102),   // "How tall is …?"   (metres)
E('olympus', 'Mount Olympus', '', 2918),             // "How high is …?"   (metres)
R('nile', 'the Nile', '', 6650),                     // "How long is …?"   (km)
B('b_eiffel', 'the Eiffel Tower', '', 1889),         // "In what year was … completed?"
Y('y_wall', 'In what year did the Berlin Wall fall?', '', 'fall of the Berlin Wall', '', 1989),
```

The empty `''` argument is an old translation slot; leave it empty. Then rebuild the bank:

```bash
node scripts/build-data.mjs
```

Add an optional `f_en` field to show a fun fact after the answer is revealed.

## Deploying

The game is a static site, so any static host works. On **Vercel**, import the repo and keep the defaults: the Vite preset, `npm run build`, and the `dist` output folder. Every push to `main` redeploys. `vercel.json` adds the security headers (CSP, HSTS, frame and referrer rules) and long-lived caching for hashed assets. Fonts are self-hosted, so the page makes no third-party requests apart from the optional live Wikidata questions.

## Credits

- Population data © World Bank, [CC BY 4.0](https://datacatalog.worldbank.org/public-licenses)
- City data © [GeoNames](https://www.geonames.org/), CC BY 4.0
- Country data from [mledoze/countries](https://github.com/mledoze/countries), ODbL
- Element data from [Bowserinator/Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON); see that repo for its license
- Facts checked against Wikipedia

---

<div align="center">
Made by <a href="https://github.com/alem43">alem43</a>.
</div>
