# M6 A Second Life: life systems

**Result:** a player can live a full non-combat life: farm, raise animals, cook, fish, tame, own a home and a shop, make friends, attend the harvest fair.

**Gate G6a (mid M6, D30):** once POW-M6-02, 04, 05 and 07 merge, the owner plays over at least three real days on a phone: plant, leave, come back, cook what grew, fish, and set up the inn room. Is coming back to the field and the room worth it, and does offline growth read right? Wave C does not start until it passes. Checklist: `docs/ops/gate-g6a.md` (written by POW-M6-12).

**G6a verdict (owner, 2026-11-30): adjust.** Wave C starts. The playtest fixes and the design queries in `docs/proposals/g6a-playtest-1.md` become wave D (POW-M6-24 to 32), decided in D32.

Read first: `docs/design/05-life-systems.md` and `docs/design/13-life-content.md` (the content tables every M6 ticket builds from). Decisions D28 to D31 in the master plan.

## Order of work

| Wave  | Tickets                                                                   | Notes                                                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A     | Done (20, 21, 22, 23)                                                     | M5 review findings. 20 merges before 02. The others run in parallel with wave B.                                                                                                                   |
| B     | Done (02, 04, 05, 07)                                                     | 04 needs 02's crops. 07 builds interiors, which 13 and 08 reuse.                                                                                                                                   |
| G6a   | Done (12; verdict adjust, 2026-11-30)                                     | 12 needs 02, 04, 05 and 07.                                                                                                                                                                        |
| C     | Done (03, 06, 08, 09, 10, 11, 13, 33, 34)                                 | Started after G6a.                                                                                                                                                                                 |
| D     | Done (24 to 32, 35, 36)                                                   | G6a findings (D32).                                                                                                                                                                                |
| Close | 37 and 38 done (boot budget, D34). Open: 39, 40, then the M6 review (D33) | 39 prepares the review: a play sheet and a measured spend report. 40 is tooling and can run any time. After 39 merges, the owner plays a preview build on a phone. Findings open M7 as its Wave A. |

## Where we left off (2026-12-04, after PR #226)

`main` is at schema 47. Waves A, B, C and D are done. Boot JS crossed its budget after #222. POW-M6-37 and 38 brought it back under, and the owner replaced the single boot figure with two (D34, `docs/proposals/boot-budget.md`).

Open tickets, and whether they can start now:

| Ticket | Title                                    | Can start? | Waits on |
| ------ | ---------------------------------------- | ---------- | -------- |
| 39     | M6 review sheet and measured spend       | Yes        |          |
| 40     | Import-cycle lint and the slow doll test | Yes        |          |

After 39 merges, the owner runs the M6 review (D33). Its findings open M7 as Wave A, and POW-M7-01 (the M7 refinement) follows.

Notes for the next executor:

- **Schema numbers:** 36 M6-02, 37 M6-05, 38 M6-07, 39 M6-03, 40 M6-25, 41 M6-32, 42 M6-13, 43 M6-11, 44 M6-09, 45 M6-06, 46 M6-08, 47 M6-10. M6-21, 35, 36, 37 and 38 did not bump. Neither 39 nor 40 should.
- **JS budget:** `tools/budgets.json` `bootJsGzipBytes` is now 819200 (play-ready JS, 800 KB) and `shellJsGzipBytes` stays 20480. `tools/check-bundle.mjs` still labels the second figure "Boot JS"; POW-M6-40 renames it.
- **Known slow test:** `tests/unit/dolls.test.ts` "composing from the baked atlas pixels matches composing from the definitions" runs a full bake, about 28 s against the 30 s Vitest timeout. POW-M6-40 fixes it.
- **The prod-preview `smoke` e2e project** cannot start in the agent environment (the egress proxy refuses `workers.cloudflare.com`). CI covers it. Say so in the PR rather than retrying.
- **Parked from PR #213, no ticket:** pantry, wardrobe and seed box share one storage (filtered containers need a save change); the bookshelf holds a placeholder line and no lore; the house visitor is drawn from the visit record, not a promoted Traveler. The M6 review decides whether any of these become M7 tickets.

**Save schema bumps serialize.** M6 starts at schema 35. Tickets 02, 03, 05, 06, 07, 08, 09, 10, 11 and 13 each bump it. Whichever merges later rebases, takes the next number, and re-exports its fixture from main as it stands then. One migration per step. Record the numbers here when the milestone closes.

**Everything runs on the world clock.** The world clock comes from trusted time and keeps running while the game is closed (tech/02, `TickInput.worldTick`). Crops, animals, troughs, leases and the fair read `state.worldTick` and `weatherOn(state, tick)`. No M6 system keeps its own timer, and none reads `Date`. Offline time is a jump in `worldTick`, so each system's online and offline results come from the same formula, and a test proves it for each (one long step against many small ones gives the same state).

**Value creation has ledger entries.** Crops, animal goods, caught fish, shop income, fair tokens and fair prizes each get a ledger source and a bound in `src/save/integrity/` (tech/02, Ledger). Each ticket that creates one adds a test that edits the value up and is caught.

**Never destroy player data, in play too.** Neglect never removes a crop, an animal, a companion, a piece of furniture or a partner. An expired lease keeps everything in place and stops growth until it is paid again.

**Trials.** Dawnmeadow sets rank 15 Trials only (01-dawnmeadow section 9). M6 adds Farming 15 and Husbandry 15 (Tamsin) and Taming 15 (Old Fen). Rank 30 and 50 Trials for these and for Cooking come with the M8 and M9 trainers (POW-M8-01). This replaces "Trials at 30 and 50" in the earlier draft.

**D25 holds.** No template, rumor, letter or fair line names a fish, tameable or place from an unbaked region.

## Wave A: M5 review findings (D28)

Ids 20 and up hold the M5 milestone review findings and the M5 closeout follow-ups, the way M5 reserved 20 and up for Gate G4. They are READY and do not wait for anything.

## Decisions folded in (wave C design queries, owner, 2026-12-03)

Answers to the design queries in PRs #213, #214 and #215.

- **House price stays 10,000** (#213). The pricing report puts the mixed player at hour 21.9 with no spending and hour 36.6 with an assumed 40% spend, past the 30 hour line. The spend share is a guess, so the price holds and the M6 review (D33) checks it with measured spend: is the house a goal the owner can see reaching? The test pinning `HOUSING.price` stays.
- **The stall license is bought in the stall sheet** (#214), not from Brin's dialogue. Brin gets a line that points players to it (POW-M6-36).
- **The house counter is a craftable furniture piece** (#214), placed like any other. Bartering 15 is checked when stocking it, not when placing it. The stall sheet already names the lock (`needBartering`); POW-M6-36 pins it with a test.
- **Market-day traffic must follow the world clock offline too** (#214). As built, away hours read the live `state.marketDay`, so online and offline sales differ across a market day, against the M6 world clock rule. Fixed in POW-M6-35. Not accepted as an exception.
- **Pit bouts run only while the player is in the hall** (#215). A bout under way is called when the player leaves, HP restored, nothing lost. No abstract simulation while away.
- **Travelers appear just inside the arch** when the player enters the hall and walk to their spots (#215). This stands in for "a Traveler walking to a bout goes through the doorway".
- **The hall is 12 by 12** (#215): 144 tiles against the ring's 54, the largest floor the interior block holds. Accepted as "about three times".

## Decisions folded in (Gate G6a, owner, 2026-11-30)

Answers to the design queries in `docs/proposals/g6a-playtest-1.md` (section 2):

- 2.1 The lone cook pot on market street stays (it is a Singular). It is dressed so it reads as placed (POW-M6-30).
- 2.2 Millbrook gets a second field of six better plots with its own lease (POW-M6-25). "Better" is soil, not speed: growth keeps the same clock as the reeve's field.
- 2.3 No time skip (the world clock is trusted real time). A date readout now (POW-M6-27). Sleep that chooses a number of hours is parked for M7 refinement.
- 2.4 Death: Echo 20% of carried coin, durability hit 15%, and a short Shaken status. No XP loss (POW-M6-26).
- 2.5 A quiver, and arrows become ammunition (POW-M6-32). Fletching makes 100 arrows a batch, with three tiers by plank and ingot.
- 2.6 Weapon speed per weapon (POW-M6-31).
- 2.7 The uncovered percent counts only reachable ground (POW-M6-29).
- 2.8 Not reproduced. Watch for it in the M6 review; no ticket.
- 2.9 Pell sells two pattern books (POW-M6-30).
- 2.10 Map: a request that names a settlement marks it once accepted, and a found place label on the map can be tapped to highlight the place (POW-M6-28).

## Decisions folded in (POW-M6-03 review, owner, 2026-11-30)

Settled in PR #197 and kept. Every number is in `src/content/balance/husbandry.ts` and can be retuned without a planning decision.

- A day without water counts as a day without feed (no good, mood falls).
- The mood floor of 30 holds online as well as away, so one formula settles both.
- A pen is tended from inside it or from outside facing its fence (`penAtTile` counts the fence ring).
- Prices: hen 40, duck 50, rabbit 60, silk moths 90, sheep 120, goat 140, pig 160, cow 220. A pen is 15 coin a week.
- Hay is sold by Aldo and Tamsin. Cutting it with a sickle is POW-M6-33.

## Decisions folded in (M5 closeout, 2026-11-27)

- Wardens of the Fog opens when Taming ships (POW-M6-06).
- A fountain in the Hearthford square, with wishes moved to it, and dedicated sit, wave and bow doll frames (POW-M6-10).
- Market-street stalls become interactive, and market listings expire (POW-M6-11).
- Explicit drops (reopen only if play shows a problem): questions stay at about 2% of chat; gathering Travelers do not deplete nodes; Travelers earn no Path titles before M10; map-board passes are not announced until M8; sheets at posts keep the 60% height; Rivals do not join parties; the 60 ms W holds in `stationSheet` and `actionMeter` are left alone unless CI flakes; Travelers stuck in buildings waits for an owner screenshot (PR #166).

---

### POW-M6-01 Refinement: M6 specs to READY

Size: M Depends: M5 complete Status: DONE (design authority, delivered by the planning PR that wrote this file)

Goal: READY specs for M6.
Scope: this file. `docs/design/13-life-content.md`. Master plan D30 and D31 and Gate G6a. Small edits to design/05 and design/11.
Acceptance: owner approves the PR.

### POW-M6-02 Farming

Size: L Depends: POW-M6-20 Status: DONE (PR #189, follow-up #190, schema 36)
Refs: design/05-life-systems (Farming and husbandry), design/13-life-content (1, 2), design/11-skill-table (Farming), tech/02-save-security (Ledger, trusted time), tech/03-asset-pipeline (sprites from data)

Goal: plant, tend and harvest on the world clock, online or offline.
Scope:

- **Farming is wired.** Remove it from `PENDING_SKILLS`. New `harvest` XP event. Band 0 passive: can farm tier 1 crops. Band 15 passive **Green Thumb**: watering lasts 25% longer (design/11).
- **The reeve's field:** 6 plots outside Hearthford's east gate, baked into Dawnmeadow (re-bake). Edda leases plots: talk to her, pick how many, pay `lease.weekly` (12 coin per plot per in-game week of 7 days) for one to four weeks ahead. A lapsed lease keeps the crop in place and pauses its growth until paid. Nothing is removed.
- **Plot actions** by the context button with the needed tool: till (hoe, a new tier 1 tool, Woodworking or Brin), plant (seed from the Bag), water (watering can, a new tool, Tinkering or Brin, holds 10 waterings, refills at the well or the river), fertilize, harvest. Tilling is needed once per plot.
- **Crops:** all 30 crops of design/13 section 2 as data in `src/content/farming/crops.ts` (`CropDef`: id, tier, family, seasons, days, regrowDays, result item, seed item, giant flag). New items: every crop, every seed, compost, hoe, watering can. Seeds sold by the people in the table. "Market" seeds join the market model's item pool (POW-M5-10), so Travelers list them. Seeds the table gates behind hearts are also listed on the Market until POW-M6-09 adds the heart route, after which they stay on the Market at a higher price. Seed-pod planting per 13 section 2.
- **Growth** as a pure function in `src/sim/farming.ts`: `growthAt(plot, fromTick, toTick, weatherOn)` integrates the watered windows (one in-game day from a watering, or any rain or storm day) at rate 1 and the rest at `dryRate`. Stage thresholds at 0, 25%, 60%, 100%. Out-of-season time grows nothing. All numbers in `src/content/balance/farming.ts`.
- **Soil, rotation, fertilizer and quality** per 13 section 2.1. **Giant crops** per 2.2 (the merge check runs when the fourth plant ripens).
- **Rendering:** 4 stage sprites per crop plus the giant pumpkin and giant melon (2 x 2), generated from data in the art pipeline. Wet soil tint for a watered plot. A ripe crop shows a small sparkle when the player is near.
- **Travelers** whose archetype gathers or crafts mention crops in season: 5 to 10 new chat templates on a `season` trigger, naming only crops that exist. No new Traveler activity.
- **Farming Trial 15** with Tamsin: harvest 10 different crops, one of them at Fine or better.

Out of scope: animals (03), the homestead (08), the kitchen garden at a house (13), sprinklers (M7 Routines).
Save: plots (id, tilled, crop id, planted tick, growth so far, last watered tick, soil, fertilized), lease paid-until tick, known seeds. Schema bump with a migration and a fixture test.
Integrity: harvest is a ledger source. Bound: per plot, at most one harvest per crop cycle, so total crop units are bounded by plots, elapsed world time and the fastest crop. Test edits a crop stack up and is caught.
Acceptance:

- Test: growth over an offline gap equals the same span stepped one tick at a time, for 5 crops, with and without rain days in the gap.
- Test: a plot left for 30 in-game days keeps its ripe crop. A lapsed lease pauses growth and destroys nothing.
- Test: rotation and fertilizer change soil as specified, and soil changes yield and the quality roll as specified.
- Test: the giant merge happens only with four ripe plants in a square at soil 3, at the stated chance over 1000 seeded trials.
- Test: every crop's seed is obtainable (shop, person, Market or seed pod), and every crop is reachable in some season.
- Crop art contact sheet (all crops, all stages, both giants) in the PR.
- Phone screenshot of the field with crops at mixed stages.

### POW-M6-04 Cooking in full

Size: M Depends: POW-M6-02 Status: DONE (PR #191)
Refs: design/05-life-systems (Cooking), design/13-life-content (2), design/11-skill-table (Cooking), POW-M5-07 (parties)

Goal: cooking becomes the social craft, with about 100 dishes.
Scope:

- **Recipe set** grows from 15 to 100 cooking recipes, tiers 1 to 4, in `src/content/items/recipes.ts` and `food.ts`. Split: tier 1 30, tier 2 30, tier 3 25, tier 4 15. Every crop from 13 section 2 is an ingredient in at least two dishes. Animal goods (egg, duck egg, milk, goat milk, truffle, from M6-03) appear in 10 recipes that M6-03 makes cookable: write those 10 now, with ingredients that M6-03 adds, and mark them `learn: 'experiment'`. They are simply unmakeable until 03 merges.
- Learn split: about 60% experiment, 20% taught (people at hearts, Hesper), 10% bought, 10% found (manuals, chests).
- **New stations:** oven (bread, pies, roasts) and the existing cook pot. Oven at the inn kitchen. Flour from wheat, milled by Aldo (a service: 2 wheat to 1 flour, small fee).
- **Camp meals:** at a camp or the camp pot, a dish cooked while in a party feeds every member within `campPx`. Each member gets the Fed buff. Travelers comment.
- **Gifting dishes:** a dish is a valid gift to people (M6-09 reads it) and to Travelers (regard, using the M5-06 gift path if it exists, else a chip "Share food").
- **Stall-ready flag** on dishes (M6-11 reads it).
- **Chronicle recipes page:** every known recipe with its ingredients, grouped by tier; unknown ones show as a silhouette count per tier.

Out of scope: Cooking Trials past 15 (M8). Festival cooking contest (10).
Save: known recipes already saved. If a new saved field is needed, bump with a migration. Expected: no bump.
Integrity: none new (crafting rules already cover cooking).
Acceptance:

- Test: a camp meal applies the Fed buff to every party member in range and to nobody out of range.
- Test: every dish is reachable by experiment or teaching (a reachability check over recipes, ingredients and sources).
- Test: every crop is used by at least two dishes.
- Content validator clean. Item sheet of the new dishes in the PR.

### POW-M6-05 Fishing

Size: M Depends: none Status: DONE (PR #192, schema 37)
Refs: design/05-life-systems (Fishing), design/13-life-content (4), design/11-skill-table (Fishing), design/09-ui-ux (one thumb)

Goal: a calm tension minigame and 14 Dawnmeadow fish plus a legend.
Scope:

- **Minigame** replacing the placeholder catch (`fishing: true` nodes): cast with the context button, wait for a bite (a ripple, a sound), then hold to reel. A marker drifts and the fish pulls it. Keep the marker inside the band to fill the catch bar. Band width and pull from the fish's difficulty and the rod tier. Letting go slackens. Losing the fish costs nothing but the bait. One thumb, no fail state beyond a lost bite.
- **Fish** per 13 section 4 (Dawnmeadow only) as data in `src/content/fishing/fish.ts` (`FishDef`: id, water, weight, size range, difficulty, phases, seasons, weather). Each fishing spot gets a water type (re-bake to tag the existing spots and add pond and marsh spots at Millbrook pond and the Reedmouth marsh).
- **Sizes:** each catch rolls a size in range. Records page in the Chronicle: biggest of each species and where.
- **Old Gnarl**, the legendary pike: Millbrook pond, dusk, autumn, Fishing 25, difficulty 5. Once per save. The catch goes on the trophy stand (M6-13) when one exists.
- **Bait:** minnow as bait raises bite chance (`baitBoost`). Optional.
- **Patient Line** (band 15) changes from "placeholder catch takes 20% less time" to "the band is 15% wider" (design/11, already updated).
- Travelers' Fishing club chatter (Quiet Hooks) names Dawnmeadow fish only.

Out of scope: crab pots and nets (Saltreach, M8). Regions 2 to 4 fish (M8).
Save: species caught and record sizes, Old Gnarl caught flag. Schema bump with a migration and a fixture test.
Integrity: caught fish already flow through gathering. Records: a test edits a record size beyond its species range and is caught.
Acceptance:

- Test: the minigame catch rate against difficulty is within the targets in `balance/fishing.ts` for a scripted player at three skill levels.
- Test: every fish can be caught (its spot, time, weather and season all occur).
- Test: Old Gnarl is caught once per save, never again after a reload.
- Phone recording or screenshots of a catch from cast to landing.

### POW-M6-07 Interiors and the inn room

Size: M Depends: none Status: DONE (PR #193, schema 38)
Refs: design/05-life-systems (Housing), design/13-life-content (1, 6), POW-M5-20 (doorways), POW-M6-21 (the Pit hall uses the same idea), tech/01-architecture (World streaming)

Goal: buildings can have insides, and the player has a room.
Scope:

- **Interior rooms:** a small, general way to define an interior (`src/content/world/interiors.ts`: id, size, door tile, outside door position, floor and wall style) and bake it into the region's `interiors` list (`spec.ts` holds `interiors: []` today). Doors use the portal and arch rules from POW-M5-20. The camera snaps to an interior like a dungeon room. Coordinate with POW-M6-21 if it merges first, and reuse what it built.
- **The inn room:** upstairs at the inn, reached by a stair door. 4 x 4 floor tiles, a bed and a chest from the start. The inn's existing bed moves inside. Sleeping here gives Rested as today.
- **Furniture placement** on an interior's grid: place, rotate, move, store, from a Home tab or a long press. The rules in 13 section 6. Pieces live in the Bag's "other" filter until placed.
- **First furniture:** 12 of the 60 pieces from 13 section 6: straw bed, small chest, stool, small table, candle, lantern, rug (2), potted fern, mirror, clock, wardrobe. Craftable at the carpentry or bought from Pell.

Out of scope: house plots and the rest of the furniture (13). Visitors (13). Shops (11).
Save: placed furniture per interior (piece id, x, y, rotation). Schema bump with a migration and a fixture test.
Integrity: none (furniture is crafted or bought through existing ledgers).
Acceptance:

- Tests: a piece never covers the door tile or the tile in front of it, never overlaps another, rugs go under pieces, wall pieces only on walls.
- Test: the room layout survives a reload and an export and import.
- Test: going in and out of the inn room keeps the chunk window and the camera correct, and nothing outside is simulated twice.
- Phone screenshots: the room empty, and furnished with all 12 pieces.

### POW-M6-12 Gate G6a checklist

Size: S Depends: POW-M6-02, POW-M6-04, POW-M6-05, POW-M6-07 Status: DONE (PR #194)
Refs: docs/ops/gate-g5a.md (the shape to copy), design/13-life-content

Goal: a checklist the owner can run on a phone over three real days.
Scope: `docs/ops/gate-g6a.md`. Sessions: day 1 lease and plant (two crops, one watered, one not), set up the room; day 2 come back after at least 8 hours away and check growth against the field's own "ready in" hints; cook three dishes from the harvest; fish at three waters; day 3 harvest again, note anything lost or confusing. Each check has steps and an "Expect". A verdict section: pass, adjust (with tickets), rework. Dev shortcuts the owner may use (and must not need) listed at the end.
Acceptance: the owner can run it without help (the owner confirms in the PR).

### POW-M6-03 Husbandry

Size: M Depends: POW-M6-02, Gate G6a Status: DONE (PR #197, schema 39)
Refs: design/05-life-systems (Farming and husbandry), design/13-life-content (3), design/11-skill-table (Husbandry)

Goal: animals that produce and bond.
Scope:

- **Husbandry is wired.** Remove it from `PENDING_SKILLS`. `tend` XP event (feed, pet, brush, collect). Band 0: can keep 2 kinds. Band 15 passive **Gentle Hand**: mood decays half as fast.
- **Pens:** 2 pen slots at the reeve's field, leased like plots (`lease.penWeekly`). A pen holds one kind, up to 4 animals, a feed trough (7 days) and a water trough.
- **Animals** per 13 section 3, as data in `src/content/husbandry/animals.ts`. New items: every good, hay, mulberry leaf, manure (fertilizer, M6-02 reads it).
- **Output** per the formula in 13 section 3, as a pure function of world ticks and pen state, online or offline the same.
- **Bond** hearts per animal, shown on a small card when you pet one. Naming an animal.
- **Husbandry Trial 15** with Tamsin: collect goods from 2 kinds of animal at bond 2. (Owner, 2026-11-30: three kinds was impossible with two pens of one kind each and the band 0 limit of two kinds.)

Out of scope: breeding (later). Homestead pens (08).
Save: pens (kind, animals with name, mood, bond, last fed and petted ticks, trough levels). Schema bump with a migration and a fixture test.
Integrity: animal goods are a ledger source. Bound: per animal at most one good per in-game day (two for bond bonuses). Test edits goods up and is caught.
Acceptance:

- Tests of the output formula across mood 0, 30, 60 and 100, fed and unfed, and across an offline gap of 1, 7 and 30 days (stepped vs jumped, same result).
- Test: no state of neglect removes or kills an animal. Mood never falls below the offline floor while away.
- Phone screenshot of a full pen.

### POW-M6-13 House plots and furniture

Size: L Depends: POW-M6-07, Gate G6a Status: DONE (PR #213, schema 42)
Refs: design/05-life-systems (Housing), design/13-life-content (1, 6), design/07-simulated-mmo (friends visit)

Goal: a house of your own, furnished and visited.
Scope:

- **Two house plots** in Hearthford (east side, inside the walls), baked as houses with an 8 x 6 interior (POW-M6-07 tech) and a yard with a 2 x 2 kitchen garden (2 farm plots that use M6-02's rules). Buying one needs Renown 20 and 10,000 coin (owner decision, 2026-11-28; `balance/housing.ts`). One house per player. A bought house is kept forever.
- **Pricing report:** the price is fixed. To show what it means in play, extend the endurance-bot skill model (`tools/endurance-bot/rates.ts`) with coin and Renown per activity, using the sim-bot's measured coin rates, the authored request and thread rewards, Trials (1 Renown each), trade Renown (1 per 200 coin sold) and the farm income from POW-M6-02. Model three play mixes over Dawnmeadow: quest-first (requests, threads, Trials), mixed (a quarter each of fighting, gathering, crafting with farming, and requests) and trader (gather, farm, sell). Record for each the hour Renown reaches 20, the coin held then after typical spending (repairs, seeds, leases, consumables), and the hour the player can pay 10,000. Do not change the price: if the mixed player needs more than 30 hours to afford it, raise it as a Design Query in the PR.
- **The rest of the furniture** from 13 section 6 (48 more pieces, 60 in all), with recipes at the carpentry, tailor, smithy and tinker bench, and some bought from Pell and Mara. Functional pieces work: stations are real stations, storage holds items, the trophy stand and fish tank show trophies, the fireplace adds `cozyRested` to Rested from your own bed, a planted pot grows a herb slowly.
- **Rested from your own bed** lasts `ownBedRestedPct` longer than an inn bed, more with better beds.
- **Visitors:** Travelers at Friend or better visit about once an in-game week while the player is at home. A visit lasts a few minutes. They say 1 to 3 lines that name pieces the player placed (templates with a `{furniture}` slot from the room's own pieces).
- The inn room stays usable after a house is bought.

Out of scope: homestead (08). Partners moving in (09). Storefront (11).
Save: house owned, its layout, the kitchen garden plots. Schema bump with a migration and a fixture test.
Integrity: buying a house is a coin sink, recorded in the ledger. None new.
Acceptance:

- Pricing report (three mixes: hour at Renown 20, coin held then, hour they can pay 10,000) in the PR and in `reports/`. A test pins `HOUSING.price` at 10,000 so it changes only by a planning decision.
- Test: placement rules hold for all 60 pieces in all rotations.
- Test: a visitor line names a piece that is placed, never one that is not.
- Test: layout persists across a reload and an export and import, and migrates from the previous schema.
- Furniture contact sheet (all 60) in the PR. Phone screenshot of a furnished house with a visitor.

### POW-M6-09 Relationships

Size: L Depends: POW-M6-04, Gate G6a Status: DONE (PR #219, schema 44)
Refs: design/05-life-systems (Relationships), design/13-life-content (7), design/01-dawnmeadow (9 People), design/08-lore-SPOILERS (Delivery rules; read it for the Pilgrim, Wren and Old Fen), design/09-ui-ux (text rules)

Goal: people become friends, and a few can become partners.
Scope:

- **Five hearts** for all 16 people, per 13 section 7, in `src/sim/friendship.ts` with numbers in `balance/people.ts`. A Hearts page in the Journal lists everyone met, their hearts, and the next unlock (named, not hidden).
- **Gifts:** give from the talk menu, once per person per in-game day. Loved, liked, neutral and disliked responses (4 lines per person, one per kind). Birthdays are out of scope.
- **Likes data:** 3 loved, 5 liked, 2 disliked per person in `src/content/people/index.ts`.
- **Heart events:** 32 scenes (2 and 4 hearts for each person) as dialogue data, triggered as 13 section 7 says. Text only, clear text, 4 to 8 lines each.
- **Unlocks** at hearts 1, 3 and 5 per person, one line each, as data. Help unlocks (heart 5) are small and bounded (a free repair a day, a minded stall day a week).
- **Deed lines:** at least 2 per person, from the journal's deed record.
- **Partners:** Pell, Juniper, and Close Friend Travelers (07), per 13 section 7. Eligibility is a data flag (`partner: true`) on the person, checked against the rule in 13 section 7 by a content test. The partner scene is a third heart event at 5 hearts. A partner moves into the house plot (needs POW-M6-13; without a house, they say they would like a home together and wait). The daily routine: a morning gift, waters the kitchen garden, chats, keeps their own work schedule. Ending is a kind talk option and loses nothing.
- **Farming and the fair count:** showing up at the fair (POW-M6-10 sends the event) adds points.

Out of scope: birthdays, more partner candidates (later regions), anything that breaks the wholesome rule.
Save: hearts points per person, gifts today, events seen, partner id. Schema bump with a migration and a fixture test.
Integrity: none (hearts create no coin or items; heart-5 help is bounded per day and tested).
Acceptance:

- Tests: thresholds, once-a-day gift and talk limits, every unlock fires once.
- Test: the partner routine runs on its schedule across an offline gap and never runs without a house.
- Content test: no person flagged `partner` is named by any authored request, thread step, delivery, dungeon or boss, and every such person is unflagged. The test fails if a later request names a partner.
- Test: with a partner moved in, every request, Trial and thread that names any person can still be started and finished (a sweep over all of them).
- Validator: every scene, gift line and deed line passes `tools/bake-assets/validateDialogue.ts` (ids, conditions, no em dashes). Hidden-layer wording is checked by reading against 08's delivery rules, listed per scene in the PR.
- Phone screenshots of a heart event and the Hearts page.

### POW-M6-06 Taming, companions, mounts

Size: L Depends: POW-M6-03, POW-M6-22 Status: DONE (PR #220, schema 45)
Refs: design/05-life-systems (Taming), design/04-combat (Companions in combat, Party difficulty), design/13-life-content (5), design/12-travelers (7, Wardens of the Fog)

Goal: befriend a creature and bring it along.
Scope:

- **Taming is wired.** Remove it from `PENDING_SKILLS`. `tame` XP event. Band 0: can tame tier 1 creatures. Band 15 passive **Soft Voice**: a failed taming attempt does not scare the creature off.
- **Taming:** hold out the favorite food near a calm creature (not in a fight, or weakened when its condition says so). A short timing input like the gathering sweep. Conditions per 13 section 5, checked in the sim. A failed try lets the creature run, never attacks.
- **The 8 Dawnmeadow tameables** per 13 section 5. Companion roles: fight (Vanguard or Striker AI from POW-M5-07), carry (+8 Bag slots while out), gather (a small extra roll on nodes worked nearby), ride (mount), sniff (points at a buried find or a hidden path within range, once per area per day).
- **One active companion.** It counts toward POW-M6-22's party scale by its own competence (bond for tamed creatures). It does not take a Traveler's party slot. Others live in a stable at the inn yard (4 slots), more on the homestead.
- **Mounts:** downs ram and moorhound, speeds by terrain in `balance/taming.ts`, capped at `mountMaxSpeed`. Mount and dismount with the context button.
- **Bond and naming**, as for animals.
- **Taming Trial 15** with Old Fen: tame two creatures with different conditions.
- **Wardens of the Fog** joinable at Taming 15 or one tamed creature (test).

Out of scope: regions 2 to 4 tameables (M8). A second companion (Beast Warden Path, later).
Save: tamed companions (species, name, bond, role, active), stable. Schema bump with a migration and a fixture test.
Integrity: none (a companion creates no coin; gather rolls flow through gathering ledgers).
Acceptance:

- Taming scenarios, one per condition type, pass and fail cases.
- Test: a mount at full speed in a straight line never reaches an unloaded chunk (streaming budget, tech/04).
- Test: a companion downed in a fight gets up after it. Nothing removes a companion.
- Test: Wardens of the Fog accepts the player once Taming 15 or a companion is reached.
- Phone screenshot riding the ram and fighting beside the moorhound.

### POW-M6-08 Homestead

Size: L Depends: POW-M6-13, POW-M6-03 Status: DONE (PR #221, schema 46)
Refs: design/05-life-systems (Housing), design/06-automation (a place for Routines), design/13-life-content (1), design/regions/01-dawnmeadow

Goal: land outside town to build a working life on.
Scope:

- **The site:** about 2 x 2 chunks in Dawnmeadow, south of Millbrook along the Lark, not overlapping any point of interest, mini-dungeon, wake point, route or rest point. The PR proposes the exact rectangle with a map screenshot. The owner approves it in review.
- **Unlock:** the Hedge Warden resolved by any route. Edda grants the deed.
- **Buildables on a grid:** farm plots (up to 24), pens (up to 4), workshop (2 stations), storehouse (shared storage), stable (6 companion slots), a Waystone (crafted). Three upgrade tiers per structure, each a coin and material cost in `balance/housing.ts`.
- **Facility tags** on every structure so M7 Routines can target them (`facility: 'plot' | 'pen' | 'workshop' | 'store' | 'stable'`).

Out of scope: Routines themselves (M7). Homesteads in other regions (M8, M9).
Save: built structures as chunk deltas. Schema bump if a new field is needed, with a migration and a fixture test.
Integrity: structure costs are coin sinks in the ledger.
Acceptance:

- Test: a fully built homestead stays within the chunk delta budget (tech/04).
- A fully built homestead holds the frame budget on the reference profile (recorded run).
- Test: farm plots and pens here follow M6-02 and M6-03 rules exactly.

### POW-M6-10 The harvest fair and Performance

Size: L Depends: POW-M6-04, POW-M6-05, POW-M6-09, POW-M6-21, POW-M5-11 Status: DONE (PR #222, schema 47)
Refs: design/05-life-systems (Festivals, Performance), design/13-life-content (8), design/11-skill-table (Performance), design/12-travelers (4), POW-M5-27 (`festivalDanceBoost`, the well wishes)

Goal: four days a year the world gathers, and a bard has a stage. M6 builds the first.
Scope:

- **Festival framework:** a festival is a data record (`src/content/festivals/*.ts`: id, season, day, hub, dressing, contests, stall). The calendar (POW-M5-11) shows the next one with its real start time from the world clock. Spring, summer and winter festivals exist as records with a hub that is not baked yet and do nothing until it is.
- **The autumn harvest fair** per 13 section 8: dressing, crowd pull, chat templates, six contests with tested scoring, tokens, ribbons, the fair stall.
- **The fountain:** a new prop in the Hearthford square beside the well. Wishes (POW-M5-27) move from the well to the fountain.
- **Doll frames:** dedicated sit, wave, bow and dance frames replace the stand-ins from POW-M5-14.
- **Performance in full:** instruments as off-hand tools (lute, flute, drum: Woodworking), a rhythm input for songs, 8 songs (party Stamina, calm creatures, tips in towns, and two that open small secrets the region already has). Hum of Courage reaches the party. Tips: a song in a hub square earns coin from Travelers and people nearby, bounded per in-game day. Travelers gather to listen.
- The fair sends attendance to friendship (M6-09).

Out of scope: the other three festivals' content (M8, M9).
Save: contests entered this fair, tokens, ribbons, songs known. Schema bump with a migration and a fixture test.
Integrity: tokens and tips are ledger sources. Bounds: at most 30 tokens per fair, tips at most `tipsPerDayMax`. Tests edit both up and are caught.
Acceptance:

- Contest scoring tests for all six contests.
- The fair day holds the frame budget with the crowd at its evening peak (recorded run).
- Test: missing a fair loses nothing permanently (every fair good returns at the next fair).
- Test: wishes happen at the fountain and never at the well.
- Phone screenshots of the fair square and the music stage.

### POW-M6-11 Player shops

Size: M Depends: POW-M6-13, POW-M5-10 Status: DONE (PR #214, schema 43; design queries settled 2026-12-03, see "Decisions folded in")
Refs: design/05-life-systems (Economy), design/07-simulated-mmo (market), `src/sim/market.ts`, tech/02-save-security (Ledger)

Goal: sell your work from your own counter.
Scope:

- **Stall license** (Brin, coin) lets the player rent one market-street day stall on days it is free. **Storefront:** a counter in the player's house (POW-M6-13), unlocked by Bartering 15.
- **Interactive stalls:** market-street stalls now open a sheet that shows who is selling what. Traveler listings from POW-M5-10 show at their stalls on market days, and on the terminal as before.
- **Stock and price UI** on the player's stall or counter.
- **Sales model:** foot traffic from Travelers online in the hub and people passing, times demand from the market model, times a price factor that falls smoothly to zero as the price rises above the market price (`balance/shop.ts`). Sales accrue on the world clock, online and offline the same.
- **Clerk:** hire one (wage per in-game day) so the counter sells while the player is away. Without a clerk, the counter sells only while the player is in the hub.
- **Maker's mark** dishes and gear sell faster. Travelers mention buying from the player by name in chat.
- **Market listing expiry** for the player's own listings (`listingDays`). Expired listings return to a collection box, never vanish.

Out of scope: caravans (later). Shops in other hubs (M8).
Save: license, stall rentals, counter stock and prices, clerk, sales log, listing expiry. Schema bump with a migration and a fixture test.
Integrity: shop income is a ledger source with a bound from foot traffic and elapsed time. Test edits income up and is caught.
Acceptance:

- Test: sales over a simulated week match the demand model within tolerance.
- Test: overpricing reduces sales to zero smoothly (monotonic, no cliff).
- Test: an expired listing returns its items to the collection box.
- Income bound tested against the integrity validator.

---

### POW-M6-20 Stage the seeded scenario tests

Size: S Depends: none Status: DONE (PR #186, follow-up #187)
Refs: tests/unit/travelerScenes.test.ts, tests/unit/chat-templates.test.ts, tests/unit/travelerBehaviors.test.ts, `__pow.sendTo` in `src/dev/slice.ts` (PR #180), the `travelerSnore` test (PR #174)

Goal: a change to chat or social dice no longer breaks unrelated scenario tests.
Finding: PRs #171, #174 and #175 each had to retune seeded tests ("on 8 of 10 seeds", own-lines "8 of 12 seeds") because a new roll moved what the seeds happened to produce. M6 adds farming and shop chatter, which would do it again.
Scope:

- Rewrite each scenario test that counts hits over seeds so it stages its own setup: place the Travelers it needs at the place and time it needs, the way `travelerSnore` and `__pow.sendTo` do, then assert the behavior happens. At minimum: the well wish, the inn dance-off, the camp ghost story, the dummy argument (`travelerScenes`), and the own-lines and pair-exchange coverage (`chat-templates`).
- Keep one seed-sweep test per scene, renamed as a rate check, with its threshold and seed count in one place at the top of the file and a comment saying what it measures. A rate check may fail only when the rate really changed.
- Same for any e2e spec that relies on a seed producing a scene (`tests/e2e/travelerScenes.spec.ts`).

Out of scope: changing any rate, weight or template. Production code, other than a test hook if one is missing (dev builds only).
Save: none. Integrity: none.
Acceptance:

- Each staged test passes on 20 different world seeds in a row (a loop in the PR, output pasted).
- Proof the staging works: add a dummy roll to the chat dice locally, and show that the staged tests still pass while only the rate checks move. Revert the dummy roll before merging.
- `npm run verify` and `npm run e2e` pass.

### POW-M6-21 The Pit hall

Size: M Depends: none Status: DONE (PR #215, no schema bump; design queries settled 2026-12-03, see "Decisions folded in")
Refs: design/12-travelers (4.6), design/08-lore-SPOILERS (Delivery rules), POW-M5-29 (placement rule), POW-M5-30, POW-M5-20 (doorways), `src/content/balance/pit.ts`, `src/sim/pitBouts.ts`

Goal: duels in the Pit have room, with the crowd watching from above.
Finding (owner, M5 review, 2026-11-27): the Pit is too small for its bouts. Owner's direction: a doorway into a new room where the duels happen.
Placement rule (design authority, extends POW-M5-29): the hall is an old working cut into the quarry wall at ring level, reached through an open arched doorway on the ring's edge. It is not under Hearthford, it is not sealed, and nothing has to be found or opened to enter it once the Pit is open. No string calls it under or below anything: Travelers say "the hall" or "inside the Pit". It must not touch the Stonecrop Deeps rooms or entrance.
Scope:

- The outdoor ring stays as the gathering spot: braziers, the "Next" board and Travelers waiting their turn.
- A new one-room interior, about three times the ring's floor area, with a central fighting floor and raised spectator ledges on three sides. Build it with the room and portal tech the dungeons use (an arch per POW-M5-20 on both sides of the doorway). It is not a dungeon: no creatures, no spawners, not a party activity, not in the dungeon list or the dungeon counts, and the "16 dungeons" doorway test is unchanged or extended without counting it.
- Bouts move into the hall: Traveler vs Traveler and player vs Traveler fight on the hall floor. Spectators stand on the ledges, up to 16 promoted (`balance/pit.ts`). `ringHalfPx` and the spectator spots move to new hall-sized values in `balance/pit.ts`.
- A Traveler walking to a bout goes through the doorway. Leaving the Pit area also leaves the hall.
- Re-bake Dawnmeadow.

Out of scope: new prizes, a ladder, wagers, changes to the duel rule or the honor.
Save: if the player can be saved inside the hall, a reload puts them back there (positions are already saved). If any saved field changes, bump the schema with a migration and a fixture test from schema 35. Expected: no bump.
Integrity: none.
Acceptance:

- Test: every Pit bout (Traveler vs Traveler and player vs Traveler) starts and ends on the hall floor. 200 bouts, none outside it.
- Test: the hall has no creature, spawner or party activity, and the dungeon counts are unchanged.
- Test: the doorway shows an arch from both sides, and the hall stays reachable after a reload with `flag.pit_open` set.
- Frame budget holds with 2 fighters and 16 spectators promoted in the hall (recorded run).
- Phone screenshots: the ring with the doorway, and a bout in the hall with the ledges full.

### POW-M6-22 Creatures scale with the party

Size: M Depends: none Status: DONE (PR #206)
Refs: design/04-combat (Companions in combat, Party difficulty), design/07-simulated-mmo (Parties), master plan D29, `src/sim/party.ts` (`competence`), `src/sim/systems/spawner.ts`, `src/content/balance/party.ts`

Goal: a party fight is about as hard as a solo fight at the same tier.
Finding (owner, M5 review, 2026-11-27): "the monsters are easier because of them". Nothing scales creatures for party size today.
Scope:

- When a creature first engages (its first aggro on the player or a member), fix its Health scale for that fight: `scale = 1 + sum over members of perMember * (floor + (1 - floor) * c)`, where `c` is that member's competence from 0 to 1 (the same straight line as `PARTY.competence`, rank 0 to `rankFull`). Health and max Health are multiplied by `scale` and rounded. Defaults in `balance/party.ts`: `perMember` 0.6, `floor` 0.4, and a separate `bossPerMember` 0.5 for bosses and mini bosses.
- The scale is fixed once set. A member who joins mid-fight does not raise it. A member who leaves, is downed or logs off does not lower it. A creature that resets (leash, the player leaves the room) drops its scale and takes a new one on its next engagement.
- Damage, attack timing, XP, drops and loot rolls are unchanged. A solo player (no party) gets exactly `scale = 1`.
- Party frames or the target bar show nothing new. The player feels it, it is not announced.
- Tamed companions (M6-06) count as members when they arrive, by their own competence. Leave a hook. Do not build it.

Out of scope: damage scaling, elite variants, new mechanics for party fights.
Save: none (party state and fight state are session only). Integrity: none (no new value. A test confirms party loot stays within solo bounds, as POW-M5-07 required).
Acceptance:

- Unit tests of the formula: solo is 1.0, a party of three rank-0 Travelers gives 1 + 3 _ 0.6 _ 0.4 = 1.72, three at `rankFull` give 2.8, and bosses use `bossPerMember`.
- Tests: the scale does not change when a member joins, leaves or is downed mid-fight, and a reset creature rescales.
- Scenario: time to clear the Rootway with the player plus three rank-matched Travelers is within 0.7x to 1.3x of the solo clear time (sim-bot or a sim scenario, numbers pasted). Tune the defaults in `balance/party.ts` until it holds and report the final values.
- `npm run sim-bot` and `balance:ci` solo results unchanged from `main`.

### POW-M6-23 M5 loose ends

Size: S Depends: none Status: DONE (PR #188)
Refs: docs/proposals/m5-closeout.md (section 6), design/12-travelers (4.4)

Goal: close the small M5 follow-ups in one pass.
Scope:

- Brags only on rare drops: a brag about a drop fires only when that drop's chance is at or under a threshold in `balance/chat.ts` (default: the same 30% as `PARTY.rollShowPct`). Common loot ("Got Rough Hide") is never bragged about.
- A reload in the middle of a field raid rebuilds the raid parties from the event state, so the raid still has its groups.
- The Woods-edge rest point sits inside the 80-tile ring Travelers rest in, or the ring rule includes it. Pick the smaller change and note which.
- `src/content/strings/dialogue.ts`: remove the old cook line around line 92 if nothing reads it (a grep in the PR proves it).

Out of scope: other chat tuning.
Save: none. Integrity: none.
Acceptance:

- Test: no brag template fires for a drop above the threshold, and one can fire for a rare drop.
- Test: after a reload mid-raid, the raid has the same parties it had before.
- Test: every rest point is reachable by the resting rule.
- `npm run verify` passes.

## Wave D: Gate G6a findings (D32)

Ids 24 to 32 hold the G6a playtest fixes and the owner's answers to its design queries (`docs/proposals/g6a-playtest-1.md`). They run in parallel with wave C. POW-M6-24 merged as PR #195; the rest do not wait on each other except where **Depends** says so. Ids 35 and 36 hold the fixes from the wave C design queries (owner, 2026-12-03); they wait on nothing.

### POW-M6-24 G6a playtest fixes

Size: M Depends: POW-M6-12 Status: DONE (PR #195)
Refs: `docs/proposals/g6a-playtest-1.md` (section 1)

Goal: land the fixes already made from the owner's first G6a phone notes.
Scope: as section 1 of the proposal lists: knockback scale (`COMBAT.knockPct`), projectile sprites, input release on tab hide and lost pointer capture, Focus regeneration, coin cost for Waystone travel (a `travel` coin sink), salted fish bakes, map place labels (`content/world/mapPlaces.ts`), spread fishing spots, workbench and loom at Millbrook, the cook moved off the yard lane, cover in the Spitbloom room, dropped items centered by icon width, furniture recipes found by experiment, and the inn stair house with a real door.
Out of scope: everything in the proposal's section 2. Those are POW-M6-25 to 32.
Save: none (the proposal states the travel fee needs no bump).
Integrity: the `travel` coin sink is in the ledger.
Acceptance:

- `npm run verify` passes on the branch rebased on `main`.
- The two rewritten tests (knockback distance, start recipe count 32 to 24) are named in the PR with the reason each number changed.
- Phone check by the owner: no stuck walking after a toast, a sheet or a tab switch.

### POW-M6-25 The Millbrook field

Size: M Depends: POW-M6-24 Status: DONE (PR #208, schema 40)
Refs: design/05-life-systems (Farming), design/13-life-content (2), `src/content/balance/farming.ts`, `src/sim/farming.ts`, `src/sim/farmState.ts`, POW-M6-02

Goal: a second, better field the player grows into.
Scope:

- Six plots at Millbrook, on the field beside the barn that today shows decoration barley. Ids `field_plot_6` to `field_plot_11` in `state.farm.plots`. The barley decoration on those tiles goes. Any barley left elsewhere at Millbrook reads as someone else's crop (a fence or a scarecrow around it).
- **Better means soil, not speed.** Growth uses the same clock as the reeve's field, so stages still read against the crop table. Millbrook plots start at soil 2 and can reach soil 4. Extend `soilYieldPct` and `soilQualityStep` to five steps (soil 4: 55 and 55, tunable). Giant crops follow the existing soil 3 rule and also roll at soil 4.
- **Its own lease.** Edda leases it from the same talk menu ("About the Millbrook field"). `FARMING.millbrook.lease` with `weekly: 20`, the same `weekDays` and `maxWeeks`. Leasing needs Farming rank 15 (`millbrook.minFarming`, tunable): the field is a step after the Farming Trial, not a second start. Edda names the price and the rank before anything is paid, as she does for the reeve's field.
- The lease, the lapse rule ("Nothing is taken") and the plot sheet are the same code as the reeve's field, parameterised by field. No copy of the farming system.
- The map place label for the field (from POW-M6-24) names it once it is leased.

Out of scope: more fields elsewhere, the homestead (08), pens at Millbrook.
Save: six more plots, the Millbrook lease. Schema bump with a migration (old saves get six empty, unleased Millbrook plots) and a fixture test from the previous schema.
Integrity: crops from these plots flow through the existing crop ledger source. Raise its bound to twelve plots and the soil 4 yield. Test edits Millbrook crops up and is caught.
Acceptance:

- Test: a crop at Millbrook and the same crop at the reeve's field ripen on the same tick, watered and dry.
- Test: soil reaches 4 at Millbrook and never above 3 at the reeve's field.
- Test: leasing is refused below Farming 15 with Edda's line, and nothing is taken.
- Test: one long offline step against many small ones gives the same Millbrook state (the M6 world clock rule).
- Migration fixture test. Phone screenshot of the Millbrook field planted.

### POW-M6-26 Death costs more, and Shaken

Size: S Depends: none Status: DONE (PR #200)
Refs: design/04-combat (Death), `src/content/balance/combat.ts` (`echoPercent`), `src/content/balance/status.ts`

Goal: a death matters without undoing the session.
Scope:

- `echoPercent` 10 to 20. The durability hit on worn gear on death 10% to 15% of maximum (tunable). Nothing is destroyed, as today.
- New status **Shaken** applied at respawn: `shakenSecs` 180 of real play time, maximum Focus and Stamina at 80% while it lasts (tunables in `balance/status.ts`). It shows under the pool bars with the other statuses and its sheet says what it does. A second death while Shaken restarts it, does not stack.
- Shaken ticks only while playing. It does not expire offline. (It is a status on the avatar, not a world-clock system.) Note it in the PR if the status system already decides this.
- No XP loss, ever (design/04 holds).

Out of scope: hardcore modes, item loss.
Save: none if `StatusEntry` already carries any status id and its remaining time; say so in the PR. If not, schema bump with a migration and fixture test.
Integrity: none.
Acceptance:

- Tests: death leaves 20% of carried coin as an Echo, takes 15% durability, applies Shaken; a second death resets Shaken; no skill XP changes on death.
- Test: pools cap at 80% while Shaken and return to full maximum when it ends.
- Phone screenshot of the Shaken icon and sheet.

### POW-M6-27 The date on the clock

Size: S Depends: none Status: DONE (PR #199)
Refs: design/09-ui-ux (HUD, text rules), design/02-world (time), `src/content/balance/time.ts`

Goal: the player always knows the season, day and year.
Scope:

- The clock's calendar tap (design/09) opens with a date line at the top: "Autumn, day 4, year 2". Same line at the top of the Chronicle. Derived from `state.worldTick` only.
- "Sleep here" on the Character tab: wording that says it is sleeping in the open (for example "Sleep in the open"), so it does not read as a bed far away. The behaviour is unchanged (M4-20 Singular, Survival XP).

Out of scope: a time skip of any kind (the world clock is trusted real time, tech/02). Choosing how many hours to sleep (parked for M7 refinement, D32).
Save: none. Integrity: none.
Acceptance:

- Test: the date line for tick 0, the last tick of a season, the first tick of the next, and a year boundary.
- Phone screenshot of the calendar and the Chronicle header.

### POW-M6-28 Map: request marks and tappable places

Size: M Depends: POW-M6-24 Status: DONE (PR #207)
Refs: design/09-ui-ux (map), design/08-lore-SPOILERS (Delivery rules), `src/ui/menu/mapModel.ts`, `src/ui/dom/mapPane.ts`, `src/content/world/mapPlaces.ts`

Goal: a player can find where a request sends them, and a place they have found.
Scope:

- **Request marks.** When a request whose text names a settlement or a map place (data on the request: `marks: placeId[]`) is accepted, those places get a small mark on the map and minimap until it is done or dropped. Requests that name no place mark nothing. Ground the player has not uncovered shows the mark at the place's label position only, nothing around it.
- **Tappable places.** A place label the player has uncovered can be tapped (or chosen by keyboard). The map centers on it and highlights its area (outline of its tiles from `mapPlaces.ts`) for a few seconds. A second tap clears it. If an accepted request marks that place, the highlight sheet lists the request by name.
- Hidden-layer places are never marked or highlighted (content test).

Out of scope: marks for threads, Singulars, dungeons not named by a request, waypoints the player sets.
Save: none (accepted requests are already saved; marks derive from them).
Integrity: none.
Acceptance:

- Content test: every `marks` id exists in `mapPlaces.ts` and none is a hidden-layer place.
- Tests: a mark appears on accept and goes on finish or drop; tapping a found label highlights it; an unfound label cannot be tapped.
- Phone screenshot of a marked request and a highlighted place.

### POW-M6-29 The uncovered percent counts only reachable ground

Size: S Depends: none Status: DONE (PR #201)
Refs: tech/03-asset-pipeline (bake), `baked/world/*/manifest.json`, the map pane percent

Goal: 100% is reachable.
Scope: the bake records `reachableBlocks` per region (flood fill from the wake points and Waystones over walkable and swimmable ground as the movement code defines it) in the region manifest. The percent divides by it, and reveal counts only blocks in that set.
Out of scope: changing the reveal radius.
Save: none (the revealed set is unchanged; only the divisor changes). Integrity: none.
Acceptance:

- Test: a region with a lake and open sea reports a lower `reachableBlocks` than its total.
- Test: a scripted walk over every reachable block reaches 100%.
- `npm run bake` output is deterministic (two bakes, same manifest).

### POW-M6-30 The market-street pot and Pell's pattern books

Size: S Depends: POW-M6-24 Status: DONE (PR #204)
Refs: `docs/proposals/g6a-playtest-1.md` (2.1, 2.9), POW-M4-20 (the pot Singular), `src/content/items/recipes.ts`

Goal: the pot reads as placed, and furniture recipes can be bought as well as found.
Scope:

- Dress the old cook pot on the empty house's porch with a fence and two crates (stamp change in `stamps/hearthford.ts`). The pot, its tile and the Singular are unchanged.
- Pell sells a **Carpenter's Pattern Book** and a **Weaver's Pattern Book** on the furniture menu. Reading one teaches two of the eight household recipes (two workbench pieces, two loom pieces; which ones is data on the book). The others stay experiment-only. A recipe already known is skipped with a line. Price in `balance/shop.ts`.

Out of scope: books for other crafts.
Save: none (known recipes are saved already; books are items).
Integrity: book purchases are a coin sink through the existing shop ledger.
Acceptance:

- Test: the pot Singular still starts and finishes at the same tile after the stamp change.
- Test: a book teaches exactly its two recipes, once.
- Phone screenshot of the dressed porch.

### POW-M6-31 Weapon speed

Size: M Depends: none Status: DONE (PR #205)
Refs: design/04-combat (weapon families), `src/content/combat/attacks.ts`, `src/content/items/weapons.ts`, `src/content/balance/combat.ts`, tech/04-quality (balance CI)

Goal: within a family, a light weapon swings faster than a heavy one.
Scope:

- A `speed` percent on weapon items (default 100). It scales the `windup` and `recover` of the weapon's attacks and techniques; `active` frames are unchanged so hit timing reads the same. Clamp to `COMBAT.weaponSpeed` min 80, max 125.
- Set it for every weapon in data: daggers fast, swords at 100, greatswords and mauls slow, polearms by length, bows by draw. The PR lists each weapon's value.
- The item sheet shows it as a word ("Quick", "Steady", "Heavy"), not a number.

Out of scope: character stats (design/03: there are none), attack speed buffs from food or Forms (M10).
Save: none. Integrity: none.
Acceptance:

- Test: windup and recover scale and round as specified, active does not change, the clamp holds.
- `npm run sim-bot` and `balance:ci` re-baselined, with the before and after DPS by weapon in the PR. No family's median DPS moves more than 10%; tune power to hold it.

### POW-M6-32 The quiver and fletching

Size: M Depends: POW-M6-31 Status: DONE (PR #212, schema 41)
Refs: design/04-combat (weapons; this ticket replaces "Bows have no ammunition"), design/11-skill-table (Archery, Woodworking), `src/sim/systems/projectile.ts`, `src/content/items/recipes.ts`, tech/02-save-security (Ledger)

Goal: arrows are made and spent, without being a chore.
Finding: today bows have no ammunition and arrows are not items. This ticket introduces them.
Scope:

- **The quiver** is a count per arrow tier on the avatar, not Bag slots. Cap 999 per tier. The HUD shows the count of the tier in use beside the bow's technique button. A bow with an empty quiver for every tier cannot shoot, and says so once.
- **Tiers** (owner, 2026-11-30): T0, T1, T2. Damage bonus 0, +10%, +20% (tunable in `balance/combat.ts`). The bow uses the highest tier it has unless the player pins a tier in the quiver sheet.
- **Fletching at the workbench** (Woodworking XP), 100 arrows a batch:
  - T0: 10 planks of any wood.
  - T1: 10 oak planks and 1 copper ingot.
  - T2: 10 ash planks and 1 iron ingot.
- Brin sells T0 in bundles of 50. Volley (Archery band 15) spends one arrow per arrow fired.
- **No one is locked out.** On migration, every character that owns a bow gets 200 T0. A new character's first bow comes with 50 T0.

Out of scope: special arrows (fire, hexed), retrieving arrows from the ground, slings (they keep no ammunition).
Save: the quiver (count per tier, pinned tier). Schema bump with a migration (the bow grant above) and a fixture test from the previous schema. Takes its number after POW-M6-25 if that merges first.
Integrity: crafted arrows are a ledger source bounded by planks and ingots spent; bought arrows by coin. Test edits the quiver up and is caught.
Acceptance:

- Tests: each recipe makes 100 of its tier; the cap holds at 999; a shot spends one; Volley spends three; the empty quiver refuses the shot.
- Migration fixture test: an old save with a bow loads with 200 T0; one without a bow loads with none.
- `balance:ci` re-run with T0 arrows: Archery DPS unchanged from POW-M6-31's baseline.
- Phone screenshot of the quiver count on the HUD.

## POW-M6-03 loose ends

Two small tickets from the PR #197 follow-ups. Neither changes saved state. Both can run at any time, alone or in parallel.

### POW-M6-33 Hay from the meadow, and rabbit wool spun to thread

Size: S Depends: POW-M6-03 Status: DONE (PR #203)
Refs: design/13-life-content (3: "Hay comes from cutting grass on the field and homestead (sickle), or from Aldo"), `src/content/items/recipes.ts` (`NODES`, `make`, `MIN`), `src/content/sprites/gen/nodes.ts`, `src/content/world/regions/dawnmeadow/spec.ts` (`at(...)` placements), `tests/unit/items.test.ts`

Goal: hay can be cut by hand, and rabbit wool has a use.
Scope:

- **A hay node.** Add `node.hay_meadow` to `NODES`, modelled on `node.flax_patch`: `tag: 'foraging'`, `workAnim: 'work_reach'`, `tier: 1`, `tool: 'sickle'`, `yields: [{ item: 'item.hay', weight: 1 }]`, `respawn: 24 * MIN` (half an in-game day; `MIN` is one real minute in ticks). Read how the gathering system uses `tool` before relying on it. If a node with a `tool` can still be worked without one, say so in the PR and keep it that way. Do not change the gathering system.
- **Its sprites.** `node.hay_meadow` (tall pale gold grass, ready) and `node.hay_meadow_spent` (short stubble), drawn in `src/content/sprites/gen/nodes.ts` the way `flax_patch` is. They must pass the lookalike test.
- **Three placements** next to the pens, on open grass south of them: `at('node.hay_meadow', 222, 218)`, `at('node.hay_meadow', 226, 218)`, `at('node.hay_meadow', 234, 218)` in the Dawnmeadow spec's placement list near the other `node.*` lines. Run `npm run bake:world`. If the bake reports a tile as blocked, move that node one tile along row 218 and say which in the PR.
- **Rabbit wool to thread.** Add `make('tailoring', LOOM, 1, 'item.thread_spool', [['item.rabbit_wool', 2]], 'experiment', 2)` beside the silk cloth recipe. Check first that no recipe already has id `recipe.thread_spool` (`make` builds the id from the result). If one does, stop and raise a Design Query instead.
- **Words.** Update the descriptions: `item.rabbit_wool.desc` in `src/content/strings/husbandry.ts` ("Two spin to thread at a loom."), and `item.hay.desc` ("Sheep, goats and cows eat it. Cut it by the pens with a sickle, or buy it from Aldo or Tamsin.").

Out of scope: hay on the homestead (POW-M6-08 adds its own), any new tool, changes to the pen rules.
Save: none (nodes are world objects; node state already rides in chunk deltas).
Integrity: none new. Hay from the node is the `gather` source, and the integrity sources pick it up from `NODES` already (`src/save/integrity/sources.ts`). The thread recipe is `craft`.
Acceptance:

- `tests/unit/items.test.ts` node count goes from 16 to 17 and the recipe count from 202 to 203, each with a comment naming this ticket.
- A sim test: an avatar with a sickle working `node.hay_meadow` gets `item.hay` from the `gather` source, and the node is spent until its respawn.
- A test: crafting the thread recipe at a loom turns 2 rabbit wool into 2 thread spools.
- `npm run bake`, `npm run bake:world`, then `bake:check` and `bake:world:check` report up to date.
- The three nodes are in the baked world near the pens. The PR has the world tile list from the bake, and a dev-server screenshot at `?at=228,217` showing them.
- `npm run verify` passes.

### POW-M6-34 Travelers talk about their animals

Size: S Depends: POW-M6-03 Status: DONE (PR #202)
Refs: design/12-travelers (4, chat), `src/content/chat/templates/season.ts` (the pattern to copy), `src/content/chat/slots.ts`, `src/content/chat/types.ts`, `src/content/chat/templates/index.ts`, `src/sim/chat/engine.ts` (`cropInSeason` and the `state.season` option), `src/content/husbandry/animals.ts`, `src/content/strings/husbandry.ts` (`ANIMAL_NAMES`)

Goal: the crowd mentions pens and animals the way it mentions crops, so husbandry feels like something other people do too.
Scope:

- **A new trigger `state.animals`**, added the way POW-M6-02 added `state.season`: the trigger name in `src/content/chat/types.ts`, its slots in `src/content/chat/slots.ts` (`[...base, 'item', 'time', 'place']`), and the template list in `templates/index.ts`.
- **The slot fill.** In `src/sim/chat/engine.ts`, beside `cropInSeason`, add `animalGood(c, d)`. It picks one entry of `ANIMALS` with the dice `d` and returns the item name of its `good` (for example "Egg", "Wool Tuft"). Use the same `itemName` helper. Never return a name that is not in `ANIMALS`.
- **When it fires.** Push `['state.animals', 0.8, 'animals']` to the options under the same condition as `state.season` (a Traveler whose focus has a gathering or crafting skill). The weight 0.8 keeps it a little rarer than crop talk.
- **Templates** in a new `src/content/chat/templates/animals.ts`: 8 templates, ids `animals.pen.n01` to `n08`, with the same `when` archetypes as `SEASON`. Mix kinds as in season.ts: 5 `banter`, 2 `trade`, 1 `question`. One to three variants each, lowercase chat register like the season lines, `{item}` used in at least six of them. Ideas to write from (do not copy word for word): collecting `{item}` before work, a hen that will not lay when nobody pets it, hay prices at Aldo's, selling `{item}` (trade), asking who sells mulberry leaf (question), naming an animal after a friend, a goat that ate someone's hat.
- Every line follows the chat rules already tested: no em dashes, no hidden-layer words, nothing that names an unbaked region (D25).

Out of scope: Travelers owning or tending animals in the sim, animal sprites near Travelers, new chat glyphs.
Save: none. Integrity: none.
Acceptance:

- The existing chat template validators pass with the 8 new templates (ids unique, slots allowed for the trigger, no em dashes).
- A unit test: `animalGood` over 200 dice values returns only item names of goods in `ANIMALS`, and returns each good at least once.
- A unit test: with a gathering-focus Traveler in a seeded crowd, a `state.animals` line appears within a bounded number of chat rolls, and a Traveler with no gathering or crafting focus never says one. There is no `state.season` test to copy; build it the way `tests/unit/chatBrags.test.ts` drives the chat system, and state the roll bound you chose and why in the PR.
- `npm run verify` passes. If a pinned template count in a test moves, the PR names the test and the new number.

### POW-M6-35 Market-day sales on the world clock

Size: S Depends: none Status: DONE (PR #217)
Refs: design/05-life-systems (Economy), `src/sim/shop.ts` (`trafficOf`, `shopSystem`, `sellHour`), `src/sim/worldEvents.ts` (`slotAt`, line setting `state.marketDay`), `src/sim/travelers/schedule.ts` (`localMinute`), `src/content/balance/events.ts` (`SCHEDULES.market`), `src/content/balance/time.ts` (`hourTicks`: an in-game hour is two real minutes), "Everything runs on the world clock" at the top of this file

Goal: a shop sells the same through a market day whether the player watched it or not.
Finding (owner, 2026-12-03, from PR #214): `trafficOf` reads the live `state.marketDay` for every hour `shopSystem` plays, including the away hours of a gap. Online and offline sales then differ across a market day, and a flag left on at logoff can boost a whole gap that was mostly not a market day.
Scope:

- A pure helper (suggested `marketDayAtHour(state, h)`) that says whether in-game hour `h` fell inside a market slot. It maps `h` to its local minute from the clock (`nowMs` less the real time between `h` and the current hour, plus `tzOffsetMin`, through `localMinute`) and asks `slotAt(state.seed, 'market', minute)`. It reads no `Date`.
- `sellHour` takes the market-day answer for its own hour instead of `state.marketDay`. `trafficOf` takes it as an argument, so the sheet's live estimate and the settlement share one formula.
- If the world clock and the event clock cannot be mapped hour by hour without new saved state, stop and raise a Design Query.

Out of scope: market-day effects outside the player shop (Traveler listings, market demand in `market.ts`). Note in the PR whether they have the same problem.
Save: none expected. If a saved field changes, bump the schema with a migration and a fixture test.
Integrity: none new. Check the shop income bound still holds when a gap spans a market day.
Acceptance:

- Test: a gap that starts before a market day and ends inside it, played as one long step and as many one-hour steps, gives the same sales and the same `acc` carry.
- Test: a gap that starts with `state.marketDay` true but lies mostly outside the market slot gets the bonus only for the hours inside it.
- Test: the shop income integrity test still passes with a gap spanning a market day.

### POW-M6-36 Brin points to the stall license

Size: S Depends: none Status: DONE (PR #218)
Refs: `src/content/dialogue/index.ts` and `src/content/strings/dialogue.ts` (Brin's lines), `src/content/strings/stall.ts` (`needBartering`), `src/ui/dom/stallSheet.ts`, `src/sim/shop.ts` (`whyNotVenue`), design/09-ui-ux (text rules)

Goal: a player can find the stall license, and the counter's Bartering lock stays explained.
Scope:

- **Brin's line.** Brin gets one dialogue line that tells the player a stall license is sold at the market-street stalls. Data only, in Brin's dialogue content. The license stays where POW-M6-11 put it.
- **Pin the locked counter.** The stall sheet already shows `needBartering` when `whyNotVenue` returns `'bartering'`. Add a test that keeps it so. The gate stays at stocking, not placing. If the counter's sheet turns out not to show the line, fix that inside this ticket and say so in the PR.

Out of scope: moving the license purchase, changing the Bartering gate.
Save: none. Integrity: none.
Acceptance:

- Test: Brin's dialogue includes the license line and it passes the dialogue validators (no em dashes, no hidden-layer words).
- Test: with Bartering under 15 and a counter placed, `whyNotVenue` returns `'bartering'`, stocking is refused, and the sheet renders the `needBartering` text. At 15 and over it does not.

## M6 close

### POW-M6-37 The atlas manifest is fetched, not bundled

Size: S Depends: none Status: DONE (PR #223)

The atlas frame table (`baked/manifest.json`) is fetched at runtime as a hashed asset the service worker precaches. Boot JS went from 493,317 B to 450,564 B gzip. See `docs/proposals/boot-budget.md`.

### POW-M6-38 Shell first, game as a separate chunk

Size: S Depends: POW-M6-37 Status: DONE (PR #225, e2e fixes in #226)

`src/main.ts` imports only the stylesheet and starts the game chunk when it arrives. The page paints a text-free splash meanwhile. `tools/check-bundle.mjs` reports shell JS and the start-path figure separately. `DAY_TICKS` moved to `src/sim/time.ts` to break an import cycle the split exposed.

### POW-M6-39 M6 review sheet and measured spend

Size: M Depends: POW-M6-38 Status: READY
Refs: D33 in `docs/MASTER_PLAN.md`, `docs/ops/gate-g6a.md` (the shape to copy, minus the verdict gate), `docs/proposals/g6a-playtest-1.md`, `reports/housing-pricing.md`, `tools/endurance-bot/housing.ts`, `src/sim/ledger.ts`, `src/save/integrity/consistency.ts` (`COIN_SINKS`), the export and import path in `src/save/`, design/05-life-systems, design/13-life-content, design/09-ui-ux (text rules)

Goal: the owner can play a preview build on a phone and cover every M6 system without help, and the house price question (D33) is answered with measured spend, not an assumed 40 percent.

Scope:

- **`docs/ops/m6-review.md`.** A play sheet, not a gate. D33 says no G6b checklist, so there is no pass or fail and no verdict section. It has:
  - **Before you start.** Which build to use (the Cloudflare preview URL of the latest `main`, or `npm run dev -- --host` as a fallback), a new character, no `?kit=dev`, and the time facts the owner needs (day length, season length, lease and house prices) read from `src/content/balance/`, never typed from memory.
  - **One short section per M6 system,** in an order a new character can follow: field, kitchen and mill, fishing, inn room, animals, house plot and furniture, homestead, relationships, taming, companions and mounts, player shop, the Pit hall, the harvest fair. Each says where it starts (the NPC or place), the first two or three things to try, and one "Notice" line on what the owner should judge (for example "Is the first heart event worth the gifts it took?"). Every NPC name, place and price is checked against content data.
  - **Re-checks from G6a.** One line per G6a finding fixed in wave D (POW-M6-24 to 32), saying where to look to confirm the fix in play, plus item 2.8 (not reproduced, watch for it).
  - **The house question.** Before buying the house, export a save from the Menu and run the spend report (below). Note the hour, coin held and whether the house feels reachable.
  - **How to send findings.** One line each, what happened against what was expected, sent to the planning agent. Findings open M7 as Wave A.
  - **Known open items** so the owner does not report them as new: the three items parked from PR #213.
- **`tools/spend-report/`** and an npm script `spend-report`. It reads an exported `.powsave` through the existing import and verify path (no new decode code, no seal material in output or logs), and writes `reports/m6-spend.md`: play time, coin earned by source and spent by sink from the save's ledger, the spend share (spent over earned), and the hour the player could pay for the house at the measured earn rate and spend share. It reuses the housing model in `tools/endurance-bot/housing.ts` with the measured share in place of the assumed 40 percent. A save that fails integrity is reported as such and not used.
- Exported saves stay out of git. Add the pattern to `.gitignore` if it is not there.

Out of scope: changing the house price or any balance number; a dev page or in-game readout; any save format change; fixing what the review finds.
Save: none. Integrity: none (read only).
Acceptance:

- The sheet follows the design/09 text rules and has no em dashes. Every NPC, place and price in it matches content data (list the checks in the PR).
- The sheet names every M6 system in the milestone's Result line.
- Test: the spend report on a fixture save gives the earned and spent totals the fixture's ledger holds, and a spend share that matches them.
- Test: a tampered export is refused and the report says so.
- Test: no seal fragment or derived key appears in the report output.
- `reports/m6-spend.md` is generated from a fixture and committed as an example, marked as a fixture run.
- The owner can run the sheet and the report without help (the owner confirms in the PR).

### POW-M6-40 Import-cycle lint and the slow doll test

Size: S Depends: none Status: READY
Refs: `docs/proposals/boot-budget.md` sections 3, 6 and 7, `eslint.config.js`, `tools/check-bundle.mjs`, `tests/unit/dolls.test.ts`

Goal: an import cycle under `src/sim` fails lint before a load-order change can expose it, and the doll test stops flirting with its timeout.

Scope:

- **Lint.** Fail lint on import cycles under `src/sim`. Prefer a rule from the ESLint plugins already in dev dependencies. If none has one, a small script under `tools/` run by `npm run lint` is fine. A new dev dependency needs a line of justification in the PR. Fix any cycle it finds, without changing behaviour.
- **Label.** `tools/check-bundle.mjs` and its output call the start-path figure "Play-ready JS", matching docs/tech/04-quality.md (D34). The budget key in `tools/budgets.json` may stay `bootJsGzipBytes`; say so in the PR if it does.
- **Doll test.** Make "composing from the baked atlas pixels matches composing from the definitions" run well under 30 s, by baking once per file or sampling the frames it compares. Raising its timeout alone is acceptable only if the PR shows why the bake cannot be shared.

Out of scope: other lint rules, other slow tests.
Save: none. Integrity: none.
Acceptance:

- Test or recorded check: a deliberate cycle between two `src/sim` files fails `npm run lint`, and removing it passes.
- `npm run verify` passes and the bundle check prints "Shell JS" and "Play-ready JS".
- The doll test's time before and after, from a local run, is in the PR.
