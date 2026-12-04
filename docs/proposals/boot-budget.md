# Boot budget: input for one planning session

**Decided 2026-12-04 (owner): D34.** All three design queries in section 6 take the recommendation: two figures at 20 KB and 800 KB, no title in the shell for now, and an import-cycle lint rule (POW-M6-40). The section 7 follow-ups are in POW-M6-40.

**Audience:** the planning agent (design authority) and the owner. **Written by:** an executor session, 2026-12-04, after the M6 wave C merges (#217 to #222). **Purpose:** record why main's `build` check failed, what was done about it, and the budget change this needs the owner to approve. Nothing in `docs/design/` or `docs/tech/` was changed to produce this. The proposed edits are in section 5.

## 1. What happened

After #222 merged, `node tools/check-bundle.mjs` failed on main: boot JS was 493,317 B gzip against 460,800 B (the 450 KB budget in `docs/tech/04-quality.md`, set in `tools/budgets.json`). No single PR crossed the line. M6-06, 08, 09 and 10 each added systems and content to the one boot bundle, and each was checked on its own branch.

## 2. Where the 493 KB went

Measured with an esbuild metafile over `src/main.ts`, scaled to the gzip total. Treat module shares as plus or minus 15 percent. The manifest figure is measured.

| Part                                                          | Est. gzip          | Notes                                                                                                                                          |
| ------------------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `baked/manifest.json` (atlas frame table)                     | 56.6 KB (measured) | 1.3 MB raw. Imported statically by three demo files. Grows with every sprite and doll frame (about 7 KB gzip across the M6 doll frames alone). |
| `src/sim`                                                     | about 118 KB       |                                                                                                                                                |
| `src/content` (chat, strings, world, items, people, the rest) | about 188 KB       | `chat` is about 53 KB, `strings` about 35 KB.                                                                                                  |
| `src/ui`                                                      | about 58 KB        |                                                                                                                                                |
| save, demo, render, platform                                  | about 75 KB        |                                                                                                                                                |

## 3. What was done (already in PRs, no budget change)

- **POW-M6-37 (#223).** The atlas manifest is fetched at runtime as a hashed asset the service worker precaches, instead of being bundled. Boot JS went from 493,317 B to 450,564 B.
- **POW-M6-38.** `src/main.ts` imports only the stylesheet. The game is a separate chunk, imported at once and started when it arrives. The page paints a text-free splash from the HTML meanwhile. `tools/check-bundle.mjs` now reports two figures:
  - **Shell JS**: the files `index.html` references. Now 1.4 KB gzip. New limit 20 KB.
  - **Boot JS**: every chunk on the start path (the shell, the world chunk, the chunk worker and what they import statically). Unchanged limit, 460,800 B. Now 452.7 KB. The two demo scenes (`?scene=drift`, `?scene=ui`) are separate chunks and are not on the start path.
- The split exposed a latent import cycle: `DAY_TICKS` was read while `farming.ts` was still loading, because `pieces.ts` computes `POT_TICKS` at module load. `DAY_TICKS` now lives in `sim/time.ts` (a leaf) and `farming.ts` re-exports it. Worth a lint rule against import cycles in `src/sim` later.

Neither change loosens a budget. Headroom on boot JS is about 8 KB, which is one more wave of content.

## 4. The problem that is left

Boot JS counts everything the game needs before the first tick: sim, content and UI. That grows with every milestone, and POW-M8-00 (region packs) only removes region content. The M6 systems are not region content. So the 450 KB figure will be hit again within a ticket or two, and each time the answer would be to raise it or cut a feature.

What the budget is for is first paint and the first playable. After the split, those are no longer the same measurement:

- The shell paints in about one small file. 20 KB gzip is generous for it.
- The game chunk loads while the splash shows. On a repeat visit the service worker serves both from cache.
- The first-playable budget in the same table (under 2 MB transferred, under 4 s on a 4G-class phone, repeat visit under 1.5 s) is the number a player feels. It already exists and is not tied to the 450 KB figure.

## 5. Proposed edits (needs owner approval, planning PR)

`docs/tech/04-quality.md`, Performance budgets table. Replace the Boot JS row with:

| Metric            | Budget                                                                                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shell JS          | Under 20 KB gzip: the files `index.html` loads before it can paint a splash (POW-M6-38)                                                                          |
| Play-ready JS     | Under 800 KB gzip: the shell, the game chunks on the start path and the active region's pack. Replaces the 450 KB boot figure (raised from 300 KB on 2026-11-27) |
| Total precache JS | Under 1.5 MB gzip across all regions, offline-safe through the service worker                                                                                    |

`tools/budgets.json`: `bootJsGzipBytes` becomes 819200 (800 KB), `shellJsGzipBytes` stays 20480. `tools/check-bundle.mjs` already measures both. A third check for total precache JS is a small follow-up once a second region pack exists.

Why 800 KB. It assumes the core (sim, shared content, UI) grows from about 450 KB now to about 550 to 600 KB by M12, plus one region pack at the existing 120 KB cap, plus headroom. It is an estimate, not a measurement of the end state. If the owner prefers a tighter number, 600 KB keeps the play-ready chunk close to today's size and forces region and feature packs earlier.

The owner's condition from 2026-11-27 still holds in this model: region growth does not land in the play-ready figure beyond its one active pack.

## 6. Design queries for the owner

1. **Accept the two-figure budget (section 5), or keep one boot figure and raise it?** Recommendation: two figures, because the single figure stops measuring what a player waits for.
2. **Should the title and setup screens also be deferred out of the shell?** Today the shell holds only a splash, and the title is drawn by the game chunk. A tiny title in the shell would need the save layer split: `SaveManager.load` runs migration and `validateSave`, which pull in the sim state and content rules, so the title could not show Continue, handle or trust without a header-only peek at the newest save. That changes how recovery and flagged saves are shown at the title, so it is a design call. Recommendation: not now. The splash covers the wait, and the chunk is cached after the first visit.
3. **Add a lint rule against import cycles under `src/sim`.** The `DAY_TICKS` cycle only showed up when the load order changed. Recommendation: yes, as a small tooling ticket.

## 7. Follow-ups

- `tests/unit/dolls.test.ts` "composing from the baked atlas pixels matches composing from the definitions" takes 28 s against a 30 s timeout and failed once under load. Raise the timeout or speed up the bake in a test-only change.
- The prod-preview `smoke` e2e project cannot start in the agent environment (the egress proxy refuses `workers.cloudflare.com`). CI covers it.
