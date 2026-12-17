# Verification report: Celestial Engineering Studio

Date: 2026-12-17 · Branch: `celestial-studio` · PR: diyaitis/diyaitis#1

This lists what was actually checked and how. Anything that has not run yet is listed under the open items below.

## 1. Content audit

All **18 public repositories** of `@diyaitis` were cloned and read: code, manifests, tests and READMEs.

| Decision | Repositories |
| --- | --- |
| Flagship cards (7) | lenny-growth-assistant, purplle-store-intelligence, eve-diagnostics-booking, realtime-orders, mini-design-canvas, carbonflow-esg-platform, Openenv-hackathon |
| Engineering Lab (8) | finance-dashboard-backend, taskflow---Diya, book-manager, Calendar-component, solari-cookbook (only `examples/price-watcher-ts`, the owner's part of a fork), deepfake-pipeline, Leadflow--Full-stack-assignment, concurrency-multithreading-java |
| Not featured | `diyaitis` (this repo), `purelane-shopify` (mostly the upstream Shopify Dawn theme), `tsx-mern-04Aug2026` |

The owner confirmed two points:
- purplle-store-intelligence and realtime-orders, which were transferred from another account, are featured as the owner's own work.
- The "Previously: Software Engineering Intern @ ThoughtIn & Amazon" line is kept.

**Where the README and the code disagree, the cards follow the code:**

| Repository | Finding | How the card handles it |
| --- | --- | --- |
| purplle-store-intelligence | README says a ±15 min POS match window; `events/consumer.py` uses ±30 min | no window number shown |
| eve-diagnostics-booking | README says 176 tests; 148 test functions exist | no test count shown |
| lenny-growth-assistant | README says 47 tests; 54 test functions exist | no test count shown |
| realtime-orders | README claims about 1–5 ms latency; never measured | no latency shown |
| Openenv-hackathon | repo description mentions LLM scoring; the grader is a deterministic 1.0/0.0 check | card says "deterministic grader" |
| carbonflow-esg-platform | `approve`/`reject` actions are defined on `EmissionFactorViewSet`, but the UI calls `/api/rows/{id}/approve/`, so row review is not wired end-to-end. `EmissionRowAudit` is never written. | card says rows "enter review as pending" with reviewer fields and an audit-log model; it does not claim a working approval flow |
| Openenv-hackathon | `pyproject.toml` lists "Harsh Kaushik" as author; the live Space is on the `harsh494` account; all 18 commits are the owner's | the demo link is labelled as a Hugging Face Space |

You may want to fix the Carbonflow review wiring and the README counts in those repositories; this PR does not touch them. Spring Boot is shown because the GitHub bio lists it, and it is marked as bio-sourced because no public repository uses it. No open-source section was added: the only pull request outside the owner's repositories is in a private organisation repository.

## 2. Automated checks

Every result below was run both locally (Windows, Node 24) and in CI (`validate-profile`, ubuntu-latest, Node 24, run 50046721981), with the same results.

| Check | Command | Result |
| --- | --- | --- |
| Unit tests | `npm test` | **22 / 22 pass** |
| SVG validation | `npm run validate` | **124 / 124 pass**: well-formed XML, `role="img"` + title, no `<text>`, `<script>`, `<foreignObject>`, `<image>`, event handlers or external references; unique ids; every `url(#…)` and `href="#…"` resolves; every colour within 1.5/255 of the palette hull; every SMIL element inside `.rm-hide`; size budgets |
| Reproducibility | `npm run build && node scripts/generate-telemetry.mjs --offline && git diff --exit-code` | byte-identical locally and on Linux CI |
| Local links and anchors | `node scripts/verify-links.mjs` | 163 references and 8 anchors resolve |
| External links | `node scripts/verify-links.mjs --external` | 27 / 27 return HTTP 200 (repositories, docs, the Vercel demos, the Hugging Face Space, LinkedIn, raw snake files) |
| Workflow hygiene | `tests/workflows.test.mjs` | valid YAML; read-only by default; `contents: write` only on the jobs that push; every action pinned to a 40-character SHA; concurrency groups and timeouts set; no `pull_request_target`; telemetry commits only on diff and has no push trigger |

**Size budgets**

- Hero: 94.8 KB (budget 350 KB).
- Flagship cards: 93–107 KB each (target 100–150 KB).
- README page weight, meaning every default image a visitor downloads: 1.76 MB across 47 images (budget 3 MB).
- `assets/` on disk, including the static reduced-motion twins: 3.92 MB.

**Contrast:** pearl on midnight is ≥ 7:1. Mist, lavender and blush on midnight, and mist on panel ink, are ≥ 4.5:1. These are asserted in tests.

**Missing glyphs:** the typesetter throws on any character the font lacks, and the build passes.

## 3. Rendering on GitHub

The branch README was rendered on github.com in Microsoft Edge via Playwright, logged out, so GitHub follows the emulated colour scheme.

| Width | Dark | Light |
| --- | --- | --- |
| 1440 | ✓ | ✓ |
| 1024 | ✓ | ✓ |
| 768 | ✓ | ✓ |
| 390 | ✓ (cards scale down; text links stay readable) | ✓ |

Everything renders in both themes: SVGs, `<picture>` theme switching for headings and dividers, nav pills, the 49% two-up lab grid and the anchors. The screenshots are kept locally in `previews/tmp/gh-<width>-<scheme>.png`, which git ignores.

**Reduced motion** was checked on github.com with `prefers-reduced-motion: reduce` emulated. Two full-page screenshots taken 4.5 s apart were compared:
- With reduced motion: **0 differing pixels** in the README area.
- With motion allowed: 18,042 differing pixels.

So every animated image is replaced by its static twin. A first test showed that emulation does not reach inside an SVG loaded as `<img>`. That led to generating static twins for every animated image and serving them through `<picture>`, which the page itself evaluates.

Every card was also previewed individually at several animation times and with reduced motion, to catch overlapping labels, clipping and bad loop frames.

## 4. Telemetry

The live run on 2026-12-17 fetched all four sections:
- **Profile:** 18 public repositories.
- **Languages:** 16 repositories after exclusions; Python 53.9%, TypeScript 25.9%, JavaScript 13.4%, …
- **Calendar:** the public calendar shows 135 contributions on 28 days, matching GitHub's own "135 contributions in the last year".
- **Events:** the latest public activity is five GitHub Discussion posts in third-party repositories. Lumi's status describes them generically ("took part in a GitHub discussion") without naming those repositories.

Tests cover these failure cases:
- Network failure keeps the last good data, labelled with its date.
- A corrupt cache is ignored.
- Malformed or truncated calendar markup is rejected.
- Empty data renders honest "unavailable" states.

## 5. Not yet verified (needs the merge)

- `update-telemetry` and `update-contributions`: scheduled and manual runs only exist on the default branch. After merge, run both once from the Actions tab and confirm:
  - The telemetry run either commits nothing or commits only `assets/generated`, `assets/static/generated` and `data/telemetry.json`.
  - The snake on the `output` branch switches to the lavender and blush palette. It is still the old green one.
- Rendering on the profile page itself (github.com/diyaitis), which uses the same renderer as the repository README.
- Firefox and Safari were not tested; only Chromium-based Edge was.
