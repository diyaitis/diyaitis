# Maintenance

## Everyday commands

```bash
npm ci                                       # once
npm run build                                # all static artwork + README.md
node scripts/generate-telemetry.mjs          # fetch public data, refresh assets/generated/*
node scripts/generate-telemetry.mjs --offline  # re-render generated art from data/telemetry.json
npm run validate                             # SVG checks (add --sizes for a size table)
npm test                                     # unit tests
node scripts/verify-links.mjs --external     # also request every external URL
```

Preview any SVG at an exact moment of its animation: `node scripts/preview.mjs assets/projects/eve.svg --t=1000,4000`. Add `--reduced` for the reduced-motion view. It uses Playwright with an installed Edge or Chrome, and the output goes to `previews/tmp/` (ignored by git).

## Common edits

- **Change copy, links or facts:** edit `data/profile.json` or `data/projects.json`, then `npm run build`. Cards throw a clear error if new text no longer fits, so shorten the text rather than shrinking it further.
- **Add a flagship project:** add an entry to `data/projects.json` (with `evidence`), write `scripts/art/projects/<id>.mjs` (export a default `viz({ T, W, H })` returning `{ css, body, alt }` in a 640×302 panel), then build. Add its star to the constellation by giving it a `cluster`.
- **Add a lab project:** add it to `lab` in `data/projects.json` with one of the existing `icon` names (`chart`, `kanban`, `book`, `calendar`, `tag`, `pipeline`, `leads`, `threads`), or add an icon in `scripts/art/lab.mjs`.
- **Change the palette:** edit `data/theme.json`. Every derived shade is computed from it, and the validator follows automatically.

## Automation

| Workflow | Trigger | What it does | Permissions |
| --- | --- | --- | --- |
| `validate-profile.yml` | pull requests, pushes to `main`, manual | rebuilds everything and fails if the committed artwork or README differs from what the scripts produce; validates every SVG; runs the tests; checks local links and anchors | `contents: read` |
| `update-telemetry.yml` | daily 03:17 UTC, manual | runs `generate-telemetry.mjs` with the workflow token, validates the generated SVGs and their static twins, commits **only if** they or `data/telemetry.json` changed | `contents: write` (job only) |
| `update-contributions.yml` | every 12 h, manual, and when its own file changes | renders the contribution snake in the profile palette with Platane/snk and publishes it to the `output` branch | `contents: write` (job only) |

Every action is pinned to a full commit SHA, with the release noted in a comment. To update one, look up the new release's commit (`gh api repos/<owner>/<repo>/commits/<tag> --jq .sha`) and replace the SHA and comment. `tests/workflows.test.mjs` rejects unpinned actions.

Commits made with the workflow token do not trigger other workflows, so the daily telemetry commit cannot start a loop. Its message also carries `[skip ci]`.

## Telemetry: sources, scope and failure behaviour

| Section | Source | Scope |
| --- | --- | --- |
| Profile | `GET /users/diyaitis`, `/users/diyaitis/repos` | public repositories |
| Languages | git trees of owned public repositories | Bytes per language from file extensions. Skips: `diyaitis` (this repo), `purelane-shopify` (mostly the upstream Shopify Dawn theme), and forks except `solari-cookbook/examples/price-watcher-ts/`. Also skips vendored, built and generated folders (`node_modules`, `.next`, `dist`, `build`, `staticfiles`, `vendor`, virtualenvs, `migrations`), lock files, minified files, source maps, and all markup, style, data and docs files. |
| Calendar | the public contribution calendar at `github.com/users/diyaitis/contributions` | the last ~12 months, exactly what any visitor sees. If that page can't be read, the fallback inside Actions is GraphQL with the workflow token, which cannot see private contributions. A personal token is never used. |
| Events | `GET /users/diyaitis/events/public` | Drives Lumi's status. Only the owner's own repositories are named; activity elsewhere appears as a type and a date. |

Each section is fetched independently. When one fails (rate limit, timeout, markup change), the last good value stays in `data/telemetry.json` and the artwork labels it "last refreshed <date>". If a section has never succeeded, the card says it is unavailable. All files are written atomically (temp file and rename), and only after rendering succeeds.

**Lumi's status mapping** (`mascotState` in `scripts/lib/telemetry.mjs`):

| Latest public event | Lumi is… |
| --- | --- |
| push within 2 days | coding |
| pull request or review | reviewing |
| release or new repository | celebrating |
| issues or discussions | reading |
| 3–14 days quiet | stargazing |
| more than 14 days quiet | napping on the moon |

## Known limitations

- GitHub's image proxy caches README images for a while, so a fresh telemetry commit can take minutes to show up.
- All SVGs are wide illustrations. On a phone, the 1200-wide cards scale down and their small labels get hard to read. The text links under each card and the alt text carry the same information.
- `prefers-reduced-motion` inside an `<img>` SVG depends on the browser passing the preference through. The README therefore serves a static twin (`assets/static/`) for every animated image through `<picture>`, which the page itself evaluates. `npm run build` regenerates the twins and removes stale ones; the telemetry job writes twins for the generated cards.
- The calendar scraper depends on GitHub's markup (`data-date`, `data-level` and tooltips). If GitHub changes it, the parser refuses to guess: it throws, the last good data is kept, and the fallback runs inside Actions.
