# M11 The Unwritten: frontier and postgame

**Result:** past the edge of the Continent the world never ends, and there is always something not yet found.

**Design:** [design/17](../design/17-the-unwritten.md). **Gate G11** closes the milestone.

**Nothing starts before Gate G10 has the owner's verdict.** If G10 asks for changes to the hidden layer, POW-M11-05 is read again before it is built.

Only the executor of POW-M11-05 reads design/08-lore-SPOILERS. No PR text, play sheet, status or message to the owner says what POW-M11-05 holds: "a few odd things" is all.

---

## Build order

Four PRs, each with one full pass of checks. The owner approves each merge.

| PR  | Tickets         | What it holds                                                                                    | Waits on                        | Save format |
| --- | --------------- | ------------------------------------------------------------------------------------------------ | ------------------------------- | ----------- |
| 1   | M11-02, 03      | The land, its creatures, the climb to tier 10 and its warnings. The ways out stay shut           | G10, room in play-ready JS      | Same        |
| 2   | M11-04, 06A, 07 | Places, trails, outposts to find, the dark map, save size. The four ways open                    | 1                               | Changes     |
| -   | Owner's walk    | 20 to 30 minutes out there (the four questions under POW-M11-10)                                 | 2 live                          | -           |
| 3   | M11-06B, 09     | Claims, building, Routines out there, caravans                                                   | The owner's word after the walk | Changes     |
| 4   | M11-05, 08, 10  | The odd things, bounties, great foes, the journal's page, the ranking, the whole-land check, G11 | 3                               | Same        |

PR 1 opens nothing: all a player sees of it is the mark by the name of a creature far above their weapon. PR 3's save change also adds the fields that PR 4 needs, so PR 4 needs none. Play-ready JS had 1.3 KB of room on December 28: PR 1 starts after room has been made, or makes it.

Owner decisions, December 28, 2026: M11 comes before M12. The five choices are in design/17. Gear past tier 8 and planted Waystones are dropped. Caravans (from POW-M9-11) are added here. The town office and founding a guild wait until after 1.0.

---

### POW-M11-01 Refinement: M11 specs to READY

Size: M Depends: M10 built Status: DONE with the PR that merges this file

Goal: READY specs.
Acceptance: owner approves.

### POW-M11-02 The land

Size: L Depends: M11-01, G10 Status: READY
Refs: design/17 (Ways out, Six lands, Save and phone), tech/01 (World streaming), tech/04

Goal: endless land, made on the device, the same for everyone.
Scope:

- Region `unwritten`: a pack in `platform/world/packs.ts`, its atlas, and `content/world/regions/unwritten/`. Its seed is a constant in content, never `state.seed`.
- **Generator** in `src/sim/world/far/` (pure, integers only): `farChunk(cx, cy): Chunk`. Biome field from layered noise, elevation, streams and pools, scatter. It reuses the fill tables of `content/world/fill.ts`. Move what the bake and the game now share (`fill/terrain`, `fill/scatter`, `rng`) out of `tools/bake-world` into `src/`, with the bake's output unchanged byte for byte (`bake:world:check`).
- **Worker:** a `make` request in `platform/world/protocol.ts`, answered by the chunk worker with the same transferred layers a fetched chunk has. `streamer.ts` asks for `make` when the region has no manifest files.
- The Continent's footprint is a true wall, and the sea closes the east and the rest of the south. The land beside a way out is the one design/17 names. No land runs on for more than 27 chunks in a straight line.
- Four crossings in `crossings.ts` with landings and old tracks. A flag in content keeps them unplaced until PR 2; the edge walls stay as they are.
- Weather per land from the existing kinds. Each land's idea, built on the rules that exist: pools and stilts, gusts and the cold gauge, shade and heat, weather shelter, timed vents.

Out of scope: places, creatures, the map page.
Acceptance: a chunk made in any order, in the worker or in Node, is byte-identical (1,000 chunks, two orders). Under 30 ms a chunk on the reference phone: measured first, and reported before the rest is built. A walk of 500 chunks holds the frame and memory budgets. Chunks 100,000 out are exact. `bake:world:check` is clean. The production build holds no way in.

### POW-M11-03 Creatures and the climb to tier 10

Size: L Depends: M11-02 Status: READY
Refs: design/17 (Distance and difficulty, Six lands), design/04

Goal: the further out, the harder, and the player knows it before it kills them.
Scope:

- `content/balance/unwritten.ts`: the bands of design/17 and the steps of tiers 9 and 10 (125% and 156% on Health, Power and Defense), read where `SPAWNS.steps` is now. The step is flat from chunk 105 on. `parRank`, gear and recipes stay at 8.
- Twelve creatures, two to a land, at tier 8 "a" values. Eight twists as data: a look, a rule, and the percent it changes. A creature carries at most one twist before chunk 105 and two after.
- Zone spawning for made chunks: the clearances of `SPAWNS`, groups of one to chunk 69, up to two to chunk 104, up to three past it.
- **Warnings:** the first creatures met in each band on a trip out hold their ground and warn before they attack (the territorial temperament does this for creatures that have it). A mark by the name when a creature is two tiers or more above the main-hand weapon, everywhere in the game, with words for screen readers.
- `fight-sim -- --unwritten`: every build at rank 70 and 100 in tier 8 gear against each band, alone, in twos and in threes. `reports/fight-sim-unwritten.md`.

Acceptance: no build does better against tier 10 than against tier 9, or against tier 9 than against tier 8 (within noise at 20 seeds). At tier 10, rank 70: one common is lost at most 10% of the time, two between 40% and 70%, an elite between 30% and 55%. No creature attacks from off screen. The bestiary lists the twelve as beyond the tally.

### POW-M11-04 Places and trails

Size: L Depends: M11-02 Status: READY
Refs: design/17 (Never empty, Places), design/02 (Dungeons)

Goal: places worth walking to, some of them made by hand.
Scope:

- About 120 stamps and a grammar that joins them into the kinds of place design/17 names. One place to each 3 x 3 block, chosen by the block's hash.
- `tools/bake-far-dungeons`: makes layouts of three to six rooms from room stamps, runs `validateDungeon` and the door-to-chest-and-back walk on each, and writes the first 500 that pass as compact records in the pack. The game only rebuilds them. `--check` in CI, as the bakes have.
- Forty handmade places in `content/world/unwritten/handmade.ts` at fixed chunks. They win over the grammar and over outposts' cells.
- Eight trails as data: three clues and an end each. The journal groups clues by trail. Their pieces are different, not stronger.
- Signs from each place toward another, and leaning stones toward the nearest outpost.
- The two sights that were never drawn: a moving light past Frostspine's north cliffs, one light from the Crown's palace.
- The ways out open.

Out of scope: anything from design/08. If a handmade place seems to need it, stop and raise a Design Query.
Acceptance: the four rules of "Never empty" as tests; the hundred-walk test lists its longest gap in the PR. 500 layouts pass. No layout repeats within 90 chunks. Every trail is solved by a scripted walk that uses only what its clues say. Every handmade place can be reached on foot from its way out.

### POW-M11-05 A few odd things

Size: M Depends: M11-04 Status: READY
Refs: design/08-lore-SPOILERS (section "The Unwritten", M11)

Goal: as the referenced section says.
Scope: as the referenced section says. PR 4 lists this ticket as "a few odd things" and nothing more, and its screenshots of them go nowhere the owner or a tester will see.
Acceptance: as the referenced section says.

### POW-M11-06 Outposts

Size: L Depends: M11-02, M11-04, M6-08 Status: READY
Refs: design/17 (Outposts, The dark map), design/05 (Housing), design/06

Goal: somewhere to rest that you found, and then somewhere of your own.

**Part A (PR 2), finding.** The lattice and its eight ruined forms. Mending a Waystone. Region stones that are not in the `WAYSTONES` table: a stone's id is its cell (`o.<x>,<y>`), and its tile is worked out from the cell, so `systems/waystones.ts`, `travelAcross` and the map ask one function for a stone's place. Trips cost coin by straight distance, as now, and `acrossTiles` for a trip to another region. Names from a word list by the cell's hash. The dark map page: mended stones, ways out, the player's dot, nothing else, and it pans without end. The line that says how hard the land is.

**Part B (PR 3), claiming.** `sim/homestead.ts` generalized from one site to a list: the homestead first, claims after it, with one set of structure rules. Claim, build, give up. Crops, pens and workshops work there; a workshop follows tier 8 land (every tier). Routines run there from this PR. PR 4 adds the great foe of that land as a condition (design/17) for Routines started after it, and never stops one already running. Ledger entries and integrity rules for claims.

Acceptance: part A: every cell's outpost stands on ground that can be reached; the four track outposts are where the tracks end; a mended stone survives save, load and a region change; no unmended stone or other place is ever on the map. Part B: three claims at most; giving one up returns its structures' materials and contents; a save from before loads with its homestead unchanged (fixture).

### POW-M11-07 Save size at scale

Size: M Depends: M11-02, M11-06A Status: READY
Refs: design/17 (Save and phone), tech/02, tech/04

Goal: an endless world does not mean an endless save.
Scope: no fog for `unwritten`. The delta rules of design/17, run when a chunk leaves the loaded window and once a day for the rest. Save size shown in System. Integrity bounds for the furthest distance (by time played and the fastest mount), mended stones and trail finds.
Acceptance: a bot campaign of 300 simulated hours with heavy walking out there adds at most 60 KB gzipped, and a save stays under 50 ms on the main thread. The validator gives no reason on any of its saves.

### POW-M11-08 Reasons to go out

Size: L Depends: M11-03, M11-04, M11-06 Status: READY
Refs: design/17 (Reasons to go)

Goal: bounties, great foes, a page of the journal, a ranking.
Scope:

- Six great foes, each with signs to track, a fight, a way past it that is not a fight, a piece of its own the first time, and a return after seven in-game days in another place with a twist.
- Bounties: a request kind of its own on three boards, with its own coin table.
- **Fault to fix here, or sooner as its own small PR if the owner asks:** `REQUEST_BALANCE.standing.defeat.coinPerTier` stops at tier 4, so `requestGen.ts` pays the tier 1 rate (12 coin) for tiers 5 and up. Extend the table to 8, and fail in validation when a creature's tier has no entry.
- The journal's page under "Beyond the tally". The furthest-out board in `sim/rankings`, with Travelers' values derived as the others are.

Acceptance: each foe can be settled both ways (tests). None of the page's entries counts in `completion.ts`; a save at 100% stays there. The fight simulator meets each foe at tier 8 par and reports.

### POW-M11-09 Caravans

Size: L Depends: M11-06B, M7-02 Status: READY
Refs: design/17 (Caravans), design/05 (Economy), design/06, tech/02

Goal: goods that travel without you, for coin.
Scope: a `caravan` Routine activity with a route of two ends, a load list and a cart (20 slots). Each hub's three shortages, by season, from a seeded pick. Pay over the market, bounded as design/17 says. Travel time by distance, and storms. Online and offline settlement by the same formula, inside the cap. A page in the Routines tab: route, load, where it is, what it earned. Ledger entries and integrity bounds.
Acceptance: a search over every item, hub and season finds no route that gains coin on goods bought in a shop or on the market. Offline and online give the same coin for the same span (within one trip). A caravan refuses to start with a reason in words. `reports/automation-vs-manual.md` gains its row, below play by hand.

### POW-M11-10 The whole land, and Gate G11

Size: M Depends: all above Status: READY
Refs: design/17, tech/04, docs/ops/gate-g7.md

Goal: checked end to end, and a sheet for the owner.
Scope: a long soak with the Unwritten in it. Budgets measured far out. The hundred walks run again. `docs/ops/gate-g11.md`, with no spoilers.

**The owner's walk (after PR 2):** did you ever want to turn back because there was nothing there? When you went too far, did you know it before you fell? Could you find your way with only the Waystones? Did you start a trail, and did its clues feel like one puzzle?

**Gate G11 (after PR 4):** is there always something worth walking to, as far out as you can last? Can you finish a trail with no help? Is an outpost worth coming back to after a day away? After 30 minutes far out, is the phone still smooth and cool? Are your save, your homestead and your Tally as you left them?

Acceptance: the soak is clean (memory, flags, save size). Owner action: G11.
