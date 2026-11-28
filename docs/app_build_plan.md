# Gradient Score Web App: Build Plan (Marvellous)

Source of truth: `Team_Gradient_Build_Plan.pdf` (sections 3.4, 5.3, 7, 9). This file turns it into build steps for the app.

**Goal:** a public link (no login, phone and laptop) where a judge can check a profile and explore countries, with real model predictions, by Sat 10 PM. After that it gets polished; feature freeze is Sun 12 PM.

---

## 1. Architecture

**One Next.js project, one Vercel deploy. There's no separate backend server.**

```
Browser ── Next.js on Vercel
             ├── pages (Server Components read countries.json directly)
             ├── /api/predict        Next.js route (TS): zod validation → calls the Python function → fallback
             │       ├─► /api/py/predict   Vercel Python function in the same repo → model/predict.py
             │       └─► fallback: lookup.json (precomputed from predictions_lookup.csv)
             └── data/countries.json  built from country_master.csv at build time
```

| Piece | Choice | Why |
|---|---|---|
| App | Next.js (App Router) + TypeScript (strict) + Tailwind + shadcn/ui | Pages and API in one codebase and one deploy |
| Charts | Recharts | Scatter and bar charts are easy; works on mobile |
| Model | Vercel Python function (`api/py/predict.py`) that imports Yusuf's `predict()` | Vercel runs Python next to Next.js without a separate server. The model stays in Python, so there's no rewrite |
| Explanations | Ask Yusuf to use LightGBM's built-in `pred_contrib=True` instead of the `shap` library at runtime | These are the same SHAP values, but the deploy needs only `lightgbm` + `numpy`, which keeps the function small and its cold start fast. `shap` is fine in his notebooks |
| Country data | `country_master.csv` → `data/countries.json` at build time | Explorer never depends on Python, so it always loads |
| Fallback | `predictions_lookup.csv` → `lookup.json`, served by the TS route | Plan §9. If the Python function fails or takes over 8 s, the result card shows a small "cached result" tag |
| Backup deploy | A second Vercel project (or Netlify) from the same repo | Plan §9: second deployment by Sun 12 PM |

**Plan B if the Python function won't deploy (size or build error):** run in lookup-only mode. `/api/predict` answers every request from `lookup.json`. The app still works fully and the demo is unaffected. Decide by Sat 8 PM.

**Tell Yusuf by 1 PM (plan §5.3):**
- `predict.py` must import without notebook-only packages.
- Keep `requirements.txt` small (`lightgbm`, `numpy`, and `pandas` only if needed).
- Don't load `shap` at runtime.
- Keep the model file under ~50 MB.

## 2. Repo layout (plan §6.2)

```
team-gradient/
  app/                 ← mine: the whole Next.js project (Vercel root directory = app/)
    src/app/           pages: /, /check, /explore, /explore/[code], /about
    src/app/api/       predict/route.ts, health/route.ts
    api/py/predict.py  Vercel Python function (imports a copy of model/ synced at build time)
    src/components/    ui/ (shadcn), ResultCard, ProfileForm, CountryTable, GroupScatter, PillarBars
    src/lib/           contract.ts (types + zod), countries.ts, format.ts
    data/              countries.json, feature_config.json, lookup.json (generated)
    scripts/           build-data.ts (CSV → JSON, copies model/ files in)
  model/               ← Yusuf (I only read from it)
  data/processed/      ← Sharon (I only read from it)
  analysis/  docs/
```

## 3. Data contract in code

- `contract.ts` holds zod schemas that copy §7.1 (input) and §7.2 (output) exactly. Both the form and the API route validate against them.
- Allowed values come from `model/feature_config.json` once it arrives; until then they're hardcoded to §7.1.
- Band rule used if a band ever needs recomputing: <0.40 Low, 0.40–0.70 Medium, >0.70 High.
- Missing index score: `readiness_score: null` and group "Insufficient data". The UI shows "Not enough data", never 0.
- `urban` stays behind a flag until Yusuf confirms the field exists (10 AM).
- **Contract change rule:** after 1 PM, no field renames without a team post.

Mocks until the real files land:
- `mock/sample_output.json` (from Yusuf at 10 AM, or written to §7.2 until then)
- `mock/country_master_sample.csv` (from Sharon at 1 PM): 10 rows, every §7.4 column.

## 4. Pages and states

| Page | Content | States to design |
|---|---|---|
| **Home** `/` | Problem line, 3 headline numbers (sourced), buttons "Check a profile" / "Explore countries", one-line "who it's for" | Numbers show `TODO(verify)` placeholders until Sun 11 AM |
| **Check a Profile** `/check` | Form: country (searchable select showing names, sending ISO3), age (number 15–99), gender, education, income quintile (1–5 with labels "Poorest 20%"…), employed, phone, internet, [urban]. Button "Check inclusion" | Inline validation, disabled + spinner while submitting, skeleton result card, API error with Retry, fallback tag, inputs kept after errors |
| **Result card** | Big %, band badge (Low/Medium/High in colour + text), 3 reasons with ↑/↓ icons, sorted by strength, country box (score + group + link to country), responsible-use note | Null readiness score, long country names, 0% and 100% |
| **Country Explorer** `/explore` | Search and region filter, ranked table (rank, country, score, group, 3 pillars), scatter of Inclusion (x) vs Green (y) with median lines marking the 4 groups and colour by group | Empty search, "Insufficient data" rows sorted last, table becomes a card list on mobile |
| **Country detail** `/explore/[code]` | 3 pillar bars, group with an explanation, key indicators (account %, gender gap, rich-poor gap, mobile money), one insight, notes (data year) | Missing pillars, unknown code → 404 page |
| **About & Method** `/about` | Problem and users, architecture diagram, data sources, model method + metrics (`model_card.md`), index method, limitations, responsible use (§3.5), team | Metrics marked TBD until 6 PM |

Every screen needs: mobile-first layout, 44 px touch targets, visible focus states, labels on every input, AA contrast.

## 5a. Visual direction (from the 5 inspiration shots)

We're taking the layout patterns from these, not their branding. The closest references are Oripio and DisputeFox: green, airy, rounded cards.

| Pattern | From | Where we use it |
|---|---|---|
| App shell: left sidebar (logo, 4 nav items, active item as a soft green pill), light grey canvas, white rounded cards | Oripio | All pages on desktop. On mobile the sidebar becomes a bottom tab bar with 4 icons |
| Greeting header + one-line subtitle + one dark primary button top-right | Oripio / Monetra | Page headers: "Who is left out of finance, and why" + "Check a profile" |
| KPI stat cards: small icon tile, label, big tabular number, small delta/source line | Oripio, Monetra | Home: 3 headline numbers. Country detail: account %, gender gap, rich-poor gap, mobile money |
| **Semicircle gauge** with a big number in the middle and coloured zones | DisputeFox | **Result card:** the inclusion probability gauge, with zones Low (<40) / Medium / High (>70). This is the main demo visual |
| "Impact" factor tiles (value + High/Medium impact chip) | DisputeFox | The 3 reasons: icon ↑/↓, plain sentence, strength chip ("Strong", "Moderate") |
| Bar chart: muted bars with the selected bar highlighted and a dark tooltip | Monetra, Oripio | Country detail: 3 pillar bars, plus this country against its region average |
| Clean table: light header, status dots, selected row lifted with a primary fill | eProduct, Hireism | Explorer ranked table: group shown as a coloured dot + label, selected country row highlighted |
| Pill tabs / segmented filter | eProduct, DisputeFox | Explorer: filter by group (All · Leaders · Inclusive not green · Green but excluding · Lagging) |
| Right rail with a secondary panel | Hireism | Check a Profile on desktop: form on the left, result on the right. They stack on mobile |

**Deliberately not copied:** illustrations, avatars, a big credit-card graphic, and any lime-neon accent. We stay restrained because the users are policymakers.

## 5. Design system (short version)

- **Feel:** trusted, clear, grounded. Benchmarks: Stripe (data clarity), Our World in Data (charts), Linear (polish).
- **Colour:** deep green primary (around `#0E7A4F`, as in Oripio), near-black (`#111`) for the single dark CTA, grey canvas `#F4F5F4` with white cards, one neutral grey scale, semantic colours. Group colours: Leaders green, Inclusive-not-green blue, Green-but-excluding amber, Lagging grey-red, Insufficient light grey. Light mode ships; dark tokens defined only.
- **Type:** Inter, 6-step scale, tabular numbers for scores and percentages.
- **Space and shape:** 8 pt grid, 3 radii (8 inputs / 16 cards / full for pills), shadows almost flat (cards separated by colour, not depth), Lucide icons at 1.75 stroke.
- **Avoid:** purple gradients, emoji icons, cards inside cards, generic copy.

## 6. API routes (inside the Next.js project)

- `app/api/predict/route.ts` (the only endpoint the browser calls):
  1. zod-validate the body against §7.1. On failure, return 422 with a readable message for each field.
  2. Call `/api/py/predict` with an 8 s timeout.
  3. On failure, answer from `lookup.json` and add `"source": "cached"`.
  4. Fill in or override the `country` box from `countries.json`, so it always matches the Explorer.
  5. zod-validate the output against §7.2 before returning. Never send a stack trace.
- `api/py/predict.py`: a small Vercel Python handler that loads the model once per instance and calls `predict(profile)`. It has its own `requirements.txt` following Yusuf's pinned versions.
- `app/api/health/route.ts`: the Home page calls it on load to warm the Python function.

## 7. Timeline

### Saturday 28 Nov
| Time | Task | Done when |
|---|---|---|
| 8:00–9:00 | Create GitHub `team-gradient`, add Yusuf + Sharon, set up folders, scaffold Next.js, add a stub Python function that returns the mock output, **deploy to Vercel** | Page and `/api/py/predict` both respond live |
| 9:00 | Kickoff. Confirm §7.1 fields and the `urban` decision with Yusuf | |
| 9:30–11:00 | Design tokens, layout shell, nav (top bar on desktop, compact on mobile), footer | Shell matches tokens |
| 11:00–1:00 | `contract.ts`, Check a Profile form, result card from `sample_output.json`, all states | Form + card work on mocks |
| 1:00 | **Share the skeleton link** | Team can click through |
| 1:00–6:00 | Explorer: data script, table, scatter, detail page, using the sample CSV | Explorer works on sample |
| 6:00–8:00 | Connect Yusuf's `model/` to the Python function, deploy, swap in real `country_master.csv`. **8 PM: decide live model or lookup-only** | Real predictions live |
| 8:00–10:00 | Run `test_profiles.json` (results must match the expected outputs), build the lookup fallback, add the timeout + fallback path | **10 PM: live on real data** |

### Sunday 29 Nov
| Time | Task |
|---|---|
| 8:00–12:00 | Polish; About page from `model_card.md` and Sharon's sources; headline numbers (11 AM); phone test; Lighthouse check; **backup deploy (second Vercel project)** |
| 12:00 | **Feature freeze** |
| 12:00–2:00 | Fix bugs from Yusuf's list, most serious first |
| 2:00–3:30 | Record a 2–3 min demo with Yusuf's voiceover |
| 3:30–5:00 | Final deploy, incognito + phone check, README (what, how to run, stack, team, screenshots), repo public |

## 8. Demo path (polish here first)

1. Home: problem and numbers (0:00–0:15)
2. Check a profile: rural woman in Nigeria, poorest quintile, no phone → Low + reasons → change "has phone" → score rises (0:15–1:15)
3. Country box → Nigeria detail → Explorer scatter → compare Kenya and India (1:15–2:00)
4. About: method, metrics, responsible use (2:00–2:30)

## 9. Risks

| Risk | Response |
|---|---|
| Model package late or broken | Keep mocks working, then switch to the lookup fallback |
| Python function too big, slow or failing on Vercel | Health ping on Home, 8 s timeout, lookup fallback, lookup-only mode (Plan B) |
| Country columns change | Build script validates the columns and fails loudly at build time, not in the browser |
| Time | Map and dark mode are optional; cut them first |

## 10. Definition of done (my submission checklist items)
- [ ] Live link works in incognito and on a phone
- [ ] Repo public with README
- [ ] Demo video link viewable by anyone
- [ ] All 5 test profiles match expected outputs
- [ ] No crash on bad input; loading and error states on every request
