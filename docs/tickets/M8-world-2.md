# M8 World II: regions 2 to 4

**Result:** Whisperwood, Saltreach, and Ironvale, each to the standard Dawnmeadow set.

Content production against stable systems. If a region needs a new system, that is a Design Query, not an improvisation.

## Region production template

Every region is produced by a "world" ticket and a "content" ticket.

**World ticket delivers:** region spec, stamps for the hub and three settlements, biome tile and prop art, landmarks, 6 Waystones, weather types new to the region, region day and night music, bake and region PNG.

**Content ticket delivers:** about 20 creatures plus the field boss, 4 dungeons (one pass dungeon with the regional boss and its non-combat resolution), 12 mini-dungeons, 30 POIs, about 15 NPCs with schedules and friendship content, 25 authored requests, 5 Threads, Trials hosted in the region, homestead plot, guild halls placed here, fragment placeholders, chat templates and Traveler activity hooks for the region, a festival if the region hosts one.

**Both must pass:** dungeon validator, chunk coverage check, pacing ledger at budget, fight-sim targets for the tier, frame budget in the hub, contact sheets and phone screenshots in the PR. Each ticket may be split into several PRs along natural seams (per dungeon, per settlement).

---

### POW-M8-00 Region content loads with its region

Size: L (two parts) Depends: none (M5 done) Status: READY (refined 2026-11-27, owner decision in the PR #180 follow-up; `slice` decision at the M5 closeout)
Refs: tech/01-architecture (Sim purity, World streaming, PWA), tech/03-asset-pipeline, tech/04-quality (Boot JS), CLAUDE.md (Sim purity, Content is data)
Must merge before: POW-M8-03, POW-M8-06, POW-M8-08 (the first region content tickets). POW-M8-01 does not need to wait for it.

Goal: boot JS stays under budget as regions 2 to 8 arrive.
Context: after M5 the boot bundle was 391 KB gzip against a 300 KB budget. The owner raised the budget to 450 KB on 2026-11-27 (`tools/budgets.json`) on the condition that region growth does not land in it. Today every region's creatures, requests, dialogue, people, POIs and chat templates are imported statically into the one boot bundle (about 31 imports from `src/sim` alone, for example `CREATURES` in `src/sim/combat/enemy.ts` and `src/sim/travelers/crowd.ts`). The sim needs content synchronously from its first tick. The service worker already precaches every code chunk on install (`vite.config.ts`, `src/platform/pwa/sw.js`), so a dynamic-import chunk is offline-safe with no new caching code. `src/save/seal/registry.ts` is the in-repo precedent for a dynamic import.

**How to run this ticket.** Two PRs, A then B. Title: `POW-M8-00<letter> <part title>`. Neither part changes saved state or content ids, so neither bumps the save schema.

#### Part A. Content lookups go through a registry

Scope:

- New `src/content/registry.ts`: per-kind tables (creatures, spawners, requests, threads, people, places, POIs, dialogue, region chat templates and rumors), `registerPack(pack: RegionPack)`, `hasPack(region)`, and typed lookups (`creatureDef(id)`, `requestDef(id)`, and so on). A lookup of an id whose pack is not registered throws with the id and region. It never returns a default. `RegionPack` is a typed record: `{ region, creatures, spawners, requests, threads, people, places, pois, dialogue, chat }`.
- Registering the same region twice is a no-op. Registering two packs that define the same id fails (test).
- Every read of region content in `src/sim/`, `src/ui/` and `src/render/` goes through the registry. The static barrels (`content/creatures/index.ts` and the rest) stop exporting merged region tables, and keep only shared content and types.
- **Region index** (stays in boot): per region, the ids, display names and tiers of its creatures, bosses, places and POIs, and nothing else. The abstract crowd (Travelers in a region the player is not in) and World-channel chat about other regions read only the index, never a pack. A test fails if `src/sim/travelers/` or `src/sim/chat/` calls a pack lookup for a region other than the player's current one.
- In Part A every pack is still imported statically and registered at boot (`src/content/packs.ts`), so nothing about loading changes yet. Test setup registers packs the same way.
- **The `slice` region** (decided at the M5 closeout, 2026-11-27) becomes a pack like any other (`slice-map.ts`, its `rooms.ts` entries and its content), registered only in dev and test builds. Production never registers it, so `?region=slice` does nothing there. Remove every `state.region ?? 'slice'` default in `src/sim/`: a state with no region is an error in tests, not a quiet fallback. The e2e specs and the sim-bot keep using it.

Acceptance:

- All existing unit, sim and e2e tests pass unchanged, apart from setup that registers packs.
- Unit test: a lookup before its pack is registered throws, naming the id and region.
- Unit test: duplicate ids across two packs fail registration.
- Determinism: `npm run sim-bot` and `balance:ci` give the same results as `main` (paste both).
- `npm run verify` passes.

#### Part B. Packs load with their region

Scope:

- Region content moves under `src/content/regions/<region>/` (Dawnmeadow's dungeons Rootway, Undermill, Deeps and Thornwall go into Dawnmeadow's pack). Each region exports one `RegionPack` from `src/content/regions/<region>/pack.ts`.
- `src/platform/world/packs.ts` loads a pack with a dynamic `import()` and calls `registerPack`. It is the only module that imports a pack. Vite emits each pack as its own hashed chunk. No pack is in `index.html` as a script or `modulepreload`.
- **Loading gate.** A chunk does not count as loaded until its region's pack is registered. The loader starts the pack fetch when the 5 x 5 loaded window first touches a region, so walking across a border waits on the pack the same way it waits on a chunk. Waystone travel and boot load the target region's pack before the first tick there.
- **Offline settlement.** Settlement for a region reads its pack from the precache. If a pack cannot be loaded (it should not happen once the service worker is installed), settlement for that region is deferred to the next session where it loads, and a line goes to the System log. It is never guessed and never dropped.
- Shared content stays in boot: items, skills, balance, paths, sprites and dolls, base chat templates, voices, names, glyphs, the region index. The `slice` pack is never in a production chunk (`check-packs` also fails if it is).
- New build check `tools/check-packs.ts`, run by `npm run verify`: from the Vite manifest, fails if any module under `src/content/regions/` is part of a boot chunk, or if any module outside `src/platform/world/packs.ts` imports a pack.
- `tools/check-bundle.mjs` also prints each pack's gzip size. A pack over 120 KB gzip fails (new `regionPackJsGzipBytes` in `tools/budgets.json`).

Out of scope: moving shared items or skills into packs, changing the chunk format, the region download UI.
Acceptance:

- Boot JS with Dawnmeadow in a pack: before and after sizes in the PR, and after is under 450 KB gzip.
- A stub region pack (`tests/fixtures/regions/stub`, 20 creatures, 25 requests, 15 people) grows boot JS by no more than 5 KB gzip. That is its index entry only (measured in the PR).
- `check-packs` fails on a deliberate static import of a pack from `src/sim/` (test or a recorded run).
- e2e, offline: install, go offline, reload, play in Dawnmeadow with its pack from the precache. Leave the tab hidden 10 minutes and come back: settlement runs and its results match the online run for the same seed.
- e2e: walking across a region border with throttled network waits at the edge and never shows a missing creature or a thrown lookup. No console errors.
- First playable stays under 2 MB transferred and 4 s on the reference profile (tech/04).
- `npm run verify` passes.

### POW-M8-01 Refinement: M8 specs to READY

Size: L Depends: M7 complete Status: DRAFT (design authority)

Goal: region design documents for Whisperwood, Saltreach, and Ironvale in `docs/design/regions/`, following the Dawnmeadow pattern, and READY specs for M8.
Scope note: Dawnmeadow sets no rank 30 Trials (planning decision on PR #111). Across the three regions and POW-M8-09, every wired skill gets a rank 30 Trial giver. Each region doc's people table names which, and its pacing table has a rank 30 line.
Acceptance: owner approves each region doc. A check over the Trial data: every wired skill has a rank 30 Trial.
Progress: the owner approved the three region docs on 2026-12-13 (PRs #244 to #246). POW-M8-02 and POW-M8-03 refined to READY the same day. POW-M8-04 to POW-M8-10 refined to READY on 2026-12-16, with design/14 (tiers 2 to 4 shared content) drafted for POW-M8-09. M8 is fully refined.
Decided 2026-12-16 for POW-M8-10: how regions join. Each region is its own baked map with its own tile coordinates, and `state.region` is set once at boot. Crossing at a route end (a road edge, a climb, a portal) is a region change, the same as Waystone travel between regions, with the target pack and chunks loaded first (POW-M8-10 Part A). One continuous map was rejected: it would change every saved position.
Swimming (decided 2026-12-16): built in POW-M8-05 Part A, as design/02 says. Shallow sea and flooded tidal tiles are swum, deep sea is boat only, so the Tidewell's and m6's swim rooms stand in POW-M8-06.

### POW-M8-02 Whisperwood: world

Size: L (two parts) Depends: POW-M8-00, region doc approved Status: READY (refined 2026-12-13, owner approved regions/02-whisperwood the same day)
Refs: docs/design/regions/02-whisperwood.md (sections 1 to 7), template above, design/02-world (hub rules, D18, D19), POW-M4-04 (the Dawnmeadow pattern)

Goal: tier 2 forest. Fog, giant roots, Mossgate tree village, and paths that are easy to lose.

**How to run this ticket.** Two PRs, A then B. Title: `POW-M8-02<letter> <part title>`. Until POW-M8-10 joins the regions, Whisperwood is reached in dev and tests with `?region=whisperwood`, and its pack loads as POW-M8-00 set up.

#### Part A. The land, Mossgate and the camps

Scope:

- Region spec in `src/content/world/regions/whisperwood/`, 12 x 12 chunks, following the map sketch (section 2): the Crown cliffs and Greyfell scarp as true walls, Glimmerpool and the Hushbrook, the Sinks, the shore and Driftwood Cove, biome and elevation masks.
- The Root Walk as the region's roads: three tiles wide, a lantern post every 24 tiles. The Thornwall road from the east edge to Mossgate's east arch. North, west and south roads as drawn.
- Mossgate as district stamps by the hub rules (section 4): Root Square with its Waystone hollow, board, notice wall and spring pool. Burl Row with six workshops. The Lantern Hollow inn (bed, storage, cook pot, mirror). Bough Market. Eight root-hollow homes and one player house plot (M6 rules). Four root arches as gates. One ground level: decks and bridges are ground tiles drawn as raised boards.
- Barkhollow (sawpit, racks, bowyer's shed, archery range at 10, 20 and 30 tiles), Glimmerpool camp (stilt huts, jetty, smoking racks) and the Wardens' Lodge (hall, pens, trough, Lookout Pine ladder).
- Six Waystones (section 6) and the three arrival points A1 to A3 (section 5) as positions. No wake points (D19).
- Route ends (section 7): the Greywater Causeway entrance, the Reedwalk poles and rest points, Driftwood Cove's jetty (inactive until POW-M8-05), and a closed landing yard past the causeway for the Sunken Mire, as `west.ts` was for Whisperwood.
- The three above-tier sights as set dressing.
- Tile and prop art for the biome (roots, moss, ferns, boardwalk, stilt huts, silk loom cloth, root arches). Day and night look. Region day and night music.
- Weather table for the region: `fog` most common and the morning default (section 3). No new weather type.

Acceptance: region PNG and phone screenshots of Mossgate's districts and each camp. Hub rule bake check (no station, bed or counter in Root Square). Chunk coverage check. Art contact sheets. `npm run verify` passes.

#### Part B. Canopy and landmarks

Scope:

- **Canopy.** An overhead layer drawn over the deep wood, old wood and Mossgate's crown, faded out over the avatar as roofs are. Under it the minimap shows only chunks the player has walked or mapped with Cartography. The Root Walk always shows.
- **Landmarks.** The six in section 3 (the Great Bole, the Lookout Pine, the Hollow Oak, the Fog Ring stones, the Glimmerpool shine, the Causeway beacon), drawn above the canopy, lit at night. Bake check: from every land chunk at least one landmark is on screen within 10 seconds of walking in any direction (the walk speed from balance).
- **Lanterns.** A lantern item (Tinkering, tier 1 recipe) can be hung on a tree trunk tile. Up to 12 hung at once. Each stays until the next week starts, then is gone. A hung lantern lights its tiles at night and draws Lantern Moths (the spawn hook lands with POW-M8-03). Taking one down gives the item back.

Save: schema bump for hung lanterns (tile, region, week).
Acceptance: the landmark bake check. Unit tests for the lantern limit, the weekly expiry and take-down. Phone screenshots by day, at night and in fog, with and without the canopy over the avatar. `npm run verify` passes.

### POW-M8-03 Whisperwood: content

Size: L (three parts) Depends: POW-M8-02 Part A Status: READY (refined 2026-12-13)
Refs: docs/design/regions/02-whisperwood.md (sections 3, 8 to 14), template above, POW-M4-05, POW-M4-11, POW-M4-12, POW-M4-20 (the Dawnmeadow pattern)

Goal: template. Signature activities: Foraging, Taming, Archery. Trainers and rank 30 to 50 Trials for those skills live here.

**How to run this ticket.** Three PRs, A to C, in order. Title: `POW-M8-03<letter> <part title>`. All content goes in the Whisperwood pack (`src/content/regions/whisperwood/`) and the region index.

#### Part A. Creatures and spawns

Scope: the 18 new tier 2 creatures and the Mireling (section 3), with temperaments, telegraphs, drops, sprites and sounds, on existing archetypes only. Day and night rosters by zone with the a, b, c ramp. The Briar Lynx uses the existing notice rules. Greymaw as the roaming field boss. The two dungeon-only creatures. The Nutcache Squirrel's stealing uses the Fox's thief rule. Lantern Moths spawn near hung lanterns at night. Bestiary entries.
Acceptance: fight-sim report for the roster against the tier 2 time-to-kill targets. Spawn check: no hostile or territorial spawn within 12 tiles of the Root Walk, a Waystone or Mossgate's roots. Contact sheets.

#### Part B. Dungeons, mini-dungeons, bosses

Scope: the Wending, Spinner's Deep, the Hollow Oak and the Greywater Causeway pass dungeon with the Veiled Stag and its non-combat resolution (six Warden's Lanterns in song order, Taming 30 and a Fine moss cake), each on the POW-M4-08 framework. The 12 mini-dungeons. The Causeway beacon lights once the Veiled Stag is resolved.
Acceptance: dungeon validator clean. Each boss has a fight-sim line. The non-combat resolution has a sim test from first step to resolution. Screenshots of every boss room.

#### Part C. People, requests, Trials and the rest

Scope: the 19 people with schedules and friendship content (section 9), including the rank 30 Trial givers for the 12 skills named there and rank 50 for Foraging, Taming and Archery. The 25 requests, 5 Threads and 3 Singulars (sections 10 and 11). The 30 POIs and the secret and fragment slots (sections 12 and 13). Homestead plot and the Wardens of the Fog's hall. Region chat templates and Traveler activity hooks.
Acceptance: pacing ledger for Whisperwood at budget (section 14). A check over the Trial data that each rank 30 giver named in section 9 exists. Content validation clean. Phone screenshots of each person at their day spot.

### POW-M8-04 Saltreach: world

Size: L (three parts) Depends: POW-M8-00, region doc approved Status: READY (refined 2026-12-16, owner decisions on the split, the bell, the tide model and stranding the same day)
Refs: docs/design/regions/03-saltreach.md (sections 1 to 7), template above, design/02-world (hub rules, D18, D19, weather), tech/04-quality (frame budget), POW-M8-02 (the Whisperwood pattern)

Goal: tier 3 coast. Cliffs, islands, Port Brine (the largest hub, home of the Market), and a tide that opens and closes the land twice a day.

**How to run this ticket.** Three PRs, A to C, in order. Title: `POW-M8-04<letter> <part title>`. Until POW-M8-10 joins the regions, Saltreach is reached in dev and tests with `?region=saltreach`, and its pack loads as POW-M8-00 set up. Boats are POW-M8-05: nothing here sails, and no tile here is swum.

#### Part A. The land, the coast and the small settlements

Scope:

- Region spec in `src/content/world/regions/saltreach/`, 12 x 12 chunks, following the map sketch (section 2): the foothill cliffs as a true wall but for the Wyrmstair, the cliff top and sea stacks, the heath, the Brinefield farms, the salt pans, the dunes, the tide flats, the four islands (Lampwick Isle, the Twins, Wreck Isle, Gannet Rock) and the open sea. Biome and elevation masks. Port Brine's chunks (the B and H cells of the sketch) are reserved, filled with a placeholder town wall and gates only, so Part B stamps into a fixed footprint.
- Roads as drawn: the coast road from the west edge (A1) past the dunes and salt pans to Port Brine's west gate, the farm road to Brinefield, the cliff road from the north gate to Gullrock and along the cliff top to the foot of the Wyrmstair. The Lampwick causeway is laid as a path across the flats; in Part A it is always walkable (Part C floods it).
- Brinefield (three farms, barn, goat pens, the well and its Waystone, leased plot sites as positions), Gullrock (cliff houses, rope ladders to egg ledges as set dressing, the lookout and its Waystone), and Lampwick Isle (lighthouse with its door Waystone, keeper's cottage, the Tidewell's entrance as a closed hatch until POW-M8-06).
- Six Waystones (section 6) and the two arrival points A1 and A2 (section 5) as positions. A2 is a position on Port Brine's dock, placed in Part B. No wake points (D19). The Wreck Isle Waystone is placed but unreachable until POW-M8-05.
- Route ends (section 7): the Wyrmstair's entrance (closed until POW-M8-06), the goat path's rest points, the salt mine's entrance (m3, closed until POW-M8-06), and a closed landing yard past the Wyrmstair for Ironvale. Dock and beach sites for boats as named positions only (POW-M8-05 reads them).
- The three above-tier sights (section 7) as set dressing. The ship's lantern far out at sea is a night-only sprite, not an entity.
- Tile and prop art for the biome (sand, dune grass, salt crust and pans, wet sand, tide pools, kelp, rock shelf, shingle, cliff face, sea stacks, heath, driftwood, nets, buoys, lobster pots). Sea tiles with a two-phase surf at the shore line. Day and night look. Region day and night music.
- Weather table for the region: clear most common, then rain, fog and storm, with storm at least twice Dawnmeadow's weight. No morning kind. No new weather type.

Acceptance: region PNG and phone screenshots of Brinefield, Gullrock, Lampwick Isle, the dunes, the salt pans and the flats. Chunk coverage check. Spawn-free check from section 3 (no hostile or territorial spawn within 12 tiles of a road, a Waystone, a dock site, or Port Brine's placeholder wall). Art contact sheets. `npm run verify` passes.

#### Part B. Port Brine

Scope:

- Port Brine as district stamps by the hub rules (section 4) inside the Part A footprint, walled on the landward side with north, west and south gates, the piers along its east edge.
- Harbor Square: the Waystone, request board, guild notice wall, fountain, the tide board and the harbor bell tower. The tide board is a fixture with a placeholder face in Part B (Part C gives it its reading).
- Ropewalk Street: smithy, shipwright's yard (workbench, a dry dock bay for boat building that POW-M8-05 wires), sail loft (loom), apothecary, tinker's shed, rune house. Station kinds are the existing ones.
- The Salted Anchor inn (bed, storage chest, cook pot, mirror), walled as the Mossgate inn is after #254.
- The Market Hall: a large hall of counters and one `fixture.market_terminal`. Hearthford's terminal stays as it is. The hall's counters are set dressing; market day fills the hall with Travelers by the existing rules.
- Quay stalls: eight day-stall fixtures along the quay and the fish market quay. Stock by weekday and the dawn fish market are POW-M8-06; here the stalls are placed and empty.
- The Ledger house and the Quiet Hooks hall on the long pier, as closed buildings with their doors (guild halls are POW-M8-06).
- Twelve homes and two player house plots (M6 rules, Renown).
- Piers: the long pier with its lamp, the boat docks (dock sites as in Part A, and A2 on the main dock), the fish market quay.
- Landmarks named in section 4 as world landmarks: the harbor bell tower, the Market Hall's copper roof, the long pier's lamp (lit at night).
- Port Brine's district and street names for the map.

Acceptance:

- Hub rule bake check (no station, bed or counter in Harbor Square).
- Phone screenshots of each district, by day and at night.
- **Market-day frame budget.** A recorded e2e run on the reference profile (tech/04): Port Brine on market day, the avatar walked through Harbor Square, the Market Hall and the quay with the promoted-Traveler cap (`ENTITY.cap`, 30) reached and every stall fixture in view at least once. Render cost under 8 ms per frame at p95, no GC pause over 10 ms. Numbers in the PR.
- Boot JS unchanged within 1 KB gzip (Port Brine is pack and chunk data). Pack size within `regionPackJsGzipBytes`.
- `npm run verify` passes.

#### Part C. The tide clock, storms and the bell

Scope:

- **Tide clock.** New `src/sim/tide.ts`, pure, a function of `worldTick` only. Numbers in new `src/content/balance/tide.ts`. Not saved, so no save schema bump.
  - Height `h(tick)` from 0 (lowest) to 100 (highest): a semidiurnal wave of period 745 in-game minutes (two lows and two highs in 24 h 50 min, so each low comes about 50 in-game minutes later each day), with a range that swells and shrinks over the in-game week (spring and neap). At the spring end the low reaches 0 and the high 100. At the neap end the low stays near 30 and the high near 70.
  - `nextTurns(tick, n)`: the next `n` lows and highs, with their time and height. The tide board reads two.
  - `lowestOfWeek(week)`: the tick of the lowest low in an in-game week (`weekOf` from `src/sim/lanterns.ts`, moved to `src/sim/time.ts`), and `isLowestTide(tick)`: true from one in-game hour before that low to one hour after. Content in POW-M8-06 (the Tidewell grotto, the tide-gated door, the Message in Glass) gates on this, never on its own reading of `h`.
  - The tide is the same in every region's clock, but only Saltreach has tidal tiles until a later region adds some.
- **Tidal tiles.** The region spec gains a tide mask: one digit per 8 x 8 tiles, as the elevation mask, 0 for never floods and 1 to 9 for a band. A tile floods while `h >= band * 10`. The bake writes a per-tile tide band into chunk format version 3 (a u8 layer after elevation). Versions 1 and 2 still decode with no tidal tiles. Bands on the map: the flats and the causeway at 6, the lower beaches at 7, tide pools and the beach caves' mouths at 3 (open only at the lower lows), and the lowest-tide spots at 1.
- A flooded tile blocks walking and spawning, and draws as shallow sea. Collision, movement, spawners, Traveler paths and the map all read one `isFlooded(state, tx, ty)`. Travelers never path through a tidal tile, flooded or not. A map object on a flooded tile (a node, a fixture) is hidden and cannot be used until the tile dries; it is not removed and keeps its delta.
- A creature standing on a tile as it floods despawns with a splash and is replaced by its spawner's usual rules. Nothing drops.
- **Stranding.** When the tile under the avatar floods, the avatar is moved to the nearest dry tile, searched breadth-first over tiles that are walkable at low tide (so it never lands across open sea or a wall), ties broken north, east, south, west, its stamina is set to 0, and a line goes to the System log. No Health or item loss. Never drowned. The same rule moves a mounted avatar and its mount together.
- **The bells.** The harbor bell rings at each turn (high and low). Lampwick's bell rings one in-game hour (`tide.warnMinutes`, 60) before the causeway band floods, and again at the flood, both heard across the region with a System log line. The words of both log lines are strings, not tide numbers.
- **The tide board.** The Harbor Square board shows the next two turns as a time of day and "low" or "high", in the text font (design/09).
- **Storms.** A storm over Saltreach draws whitecaps over sea tiles and a heavier surf at the shore. Lampwick's lighthouse lamp turns at night and in storms. No new weather type.
- Region tide hooks for fishing (`fishingBitePct` by tide: up near high tide, as section 3 says) as balance data that POW-M8-06 fills; Part C adds the key and the lookup and leaves every value at 0.

Out of scope: swimming (the Tidewell's high-tide rooms and m6 need it; see the Design Query on POW-M8-05), boats, the sluice, tide-gated content (POW-M8-06).

Acceptance:

- Unit tests for the tide: two lows and two highs in every 24 h 50 min; each day's first low falls 40 to 60 in-game minutes after the day before's; exactly one lowest low per week, and `isLowestTide` holds for two in-game hours around it; spring lows reach 0 and neap lows stay within 25 to 35; the same tick gives the same height across runs and on a resumed state.
- Unit tests for flooding: a band 6 tile floods at `h = 60` and dries below it; spawners place nothing on a flooded tile; a Traveler path never crosses a tidal tile; a node on a flooded tile cannot be gathered and is back with its delta when the tile dries.
- Unit tests for stranding: the avatar on a flooding tile ends on the nearest reachable dry tile (fixture map with a tie), stamina 0, Health and inventory unchanged, one System log line; never on a tile across water it could not have walked to.
- Unit test: the Lampwick warning fires exactly 60 in-game minutes before the causeway floods, on every turn of a simulated week.
- Bake check: no Waystone, road node other than the causeway, arrival point, door or station stands on a tidal tile. From every tidal tile the stranding search ends within 64 tiles at the highest tide.
- Chunk format: a version 2 chunk decodes with no tidal tiles (test).
- Offline settlement across a tide turn gives the same result as the online run for the same seed (sim test).
- Phone screenshots of the flats and the causeway at low and high tide, the tide board, a storm by day and the lighthouse at night.
- `npm run verify` passes.

### POW-M8-05 Boats and the sea

Size: L (three parts) Depends: POW-M8-04 (all three parts), POW-M8-09 Part A (for Part B) Status: READY (refined 2026-12-16, owner decisions on swimming, wrecks, mooring and boat tiers the same day)
Refs: design/02-world (Travel), docs/design/regions/03-saltreach.md (sections 2, 3, 6, 7, 10 t1), tech/02-save-security (ledger, storage), POW-M6-06 (riding, `streamLead`), POW-M6-05 (fishing), POW-M8-04 Part C (the tide clock, stranding)

Goal: swim the shallows, build a boat, and sail between Saltreach's islands without ever being stranded.

**How to run this ticket.** Three PRs, A to C, in order. Title: `POW-M8-05<letter> <part title>`. The sea route west to Whisperwood's Driftwood Cove is a region change and waits for POW-M8-10. Inside Saltreach every island is reachable by the end of Part C.

#### Part A. Swimming and the shallows

Scope:

- New terrain `Shallows` in `src/content/world/tileset.ts`, drawn as light water over sand or rock. The region spec gains a shallows mask (one digit per 8 x 8 tiles, as the tide mask; 1 means shallows), and the bake turns sea tiles under it to `Shallows`. Only Saltreach paints shallows in M8. Rivers, ponds and the sea in Dawnmeadow and Whisperwood stay as they are.
- A flooded tidal tile (POW-M8-04 Part C) counts as `Shallows` while it is flooded.
- **Swimming** (design/02: Athletics-gated, slow and stamina-hungry at low rank, never forbidden). Walking onto `Shallows` starts swimming; walking onto land ends it. Swim speed and stamina drain per tick come from Athletics points by a table in new `src/content/balance/swim.ts`, so rank 0 swims at about 40% of walk speed and drains a full bar in about 20 s, and rank 50 swims at about 70% and drains it in about 90 s. No sprint, no attacks, no techniques, no gathering, no mount while swimming. Stamina does not regenerate in water. Swimming earns Athletics XP by distance (balance data).
- **Out of stamina in the water** uses POW-M8-04 Part C's stranding rule: moved to the nearest dry tile (the same search), stamina 0, a System log line, no Health or item loss. With swimming in, a tile flooding under the avatar starts a swim instead of stranding at once. That is the only change to Part C's behavior, and Part C's tests are updated to match.
- Deep water (`Water`) is never swum. It blocks as it does today.
- Creatures: a land creature never enters `Shallows`. Jellyfloat (authored in Part C) lives there.
- Swim look: the avatar drawn to the waist in water with a two-phase stroke, a ripple ring, and splash sounds. The doll layers are clipped, not redrawn.

Acceptance:

- Unit tests: swim speed and drain at Athletics 0, 25 and 50 match the table; stamina at 0 in the water strands to the nearest dry tile with Health and inventory unchanged; a tile flooding under the avatar starts a swim; no attack, technique, gather or mount action is accepted while swimming; `Water` stays solid.
- Unit test: Dawnmeadow and Whisperwood bake byte-identical chunks before and after (no shallows outside Saltreach).
- Phone screenshots of the avatar swimming by day and at night, and on a flooded flat at high tide.
- `npm run verify` passes.

#### Part B. Boats

Scope:

- **Three boat tiers** as items and data in new `src/content/boats/`: the **Skiff** (coastal water only), the **Sloop** (open sea, faster, a 12-slot hold), the **Cutter** (open sea in storms, fastest, a 20-slot hold). Speed, hull points, hold size and where each may sail are in new `src/content/balance/boats.ts`. Top speed of every tier is at most `TAMING.mountMaxSpeed`, so `streamLead` holds without new streaming code (a unit test reads both).
- **Building.** Woodworking recipes at the shipwright's dry dock in Port Brine (the bay POW-M8-04 Part B placed): Skiff at Woodworking 15, Sloop at 30, Cutter at 45. Inputs are tier 3 materials from POW-M8-09 Part A (black pine plank, pitch, tarred plank, rope, sail canvas). A built boat is not an inventory item. It is registered to the player with a home dock (Port Brine's) and shows at its berth. One boat of each tier at most.
- **Boarding and leaving.** Board at a dock fixture or a beach landing (a named position from the region spec, POW-M8-04 Part A), only when the boat is there or the player's home dock is that dock. Leave at any dock or landing. The avatar steps off onto the landing's walkable tile; if that tile is flooded, the landing refuses and says so. Boarding from water, leaving onto water and leaving anywhere that is not a dock or landing are refused.
- **Steering.** The boat moves on `Water` and `Shallows` only, with the movement input, a short acceleration and a turn rate (balance). Land and rocks block it. Aboard: no sprint, no melee, no gathering. Ranged weapons, magic and fishing are allowed from the deck.
- **Hull.** Hits from rocks, reefs, sea creatures and storms (Part C) land on the hull, not on the player. The player's Health is untouched aboard.
- **Wreck rule.** A hull at 0 is holed. The player and the boat are carried to the dock they last launched from, stamina set to 0, a System log line. No item is lost, the hold included. A holed boat cannot launch until it is repaired at the dry dock (Woodworking, materials by tier, in balance), which restores the full hull.
- **Mooring.** A boat left at a beach landing, an island or any dock but its home goes back to its home dock when the player takes a Waystone, sleeps, logs out, or the session ends. On load, a player saved aboard is placed at the home dock with the boat. A boat is never stranded and only its home dock is saved.
- **The hold.** A boat's hold is storage under tech/02's storage rules (no new value created; moves are ledger-neutral, the integrity check counts hold items with the rest). It is reachable only aboard or at the berth.
- Boat sprites for the three tiers, four directions, a wake, sail up and down, oar and sail sounds.
- **Save.** Schema bump: boats owned (tier, hull, holed, home dock) and hold contents. Migration from schema 55 (or the current schema when this lands) with a fixture test: an old save loads with no boats.

Acceptance:

- Unit tests for every boarding and leaving rule above, one test per rule: at a dock, at a landing, at a flooded landing, from water, onto water, away from any landing, boat not present, wrong home dock.
- Unit tests for the wreck rule (carried to the last launch dock, stamina 0, hold intact, cannot launch until repaired) and the mooring rule (Waystone, sleep, logout and a save made aboard each end with the boat at its home dock and the player able to walk away).
- Unit test: no tier's top speed exceeds `mountMaxSpeed`.
- Save migration test from the previous schema fixture.
- Integrity: moving items into and out of a hold leaves the validator clean (test).
- Phone screenshots of each tier at its berth and under way, by day and at night.
- `npm run verify` passes.

#### Part C. The sea

Scope:

- **Sea zones** from a mask in the region spec: `coastal` (within about two chunks of land, and every `Shallows` tile), `open` (the rest of the map's sea), and `storm` (open sea while the region's weather is `storm`). A boat that steers into water its tier may not sail turns back with a short line ("the swell is too much for a skiff"), as a soft wall, never a teleport. The map edge is a wall; the far sea stays closed in M8.
- In a storm, a Sloop on open sea loses hull at a slow steady rate (balance). A Cutter does not.
- **Hazards.** Rocks and reefs as tiles that hit the hull on contact and stop the boat. Reefs are tidal (POW-M8-04 Part C bands): a reef awash at high tide is sailable, so the Twins' channel (section 13) opens at high tide. Breaking surf near the Shrieking Stacks pushes boats toward the rocks on the gust beats (data only here; the dungeon is POW-M8-06).
- **Sea creatures** (section 3), on existing archetypes, with sprites, sounds, drops and Bestiary entries: **Reef Eel** (hostile, near rocks, open and coastal), **Jellyfloat** (territorial, shallows, stings swimmers and drifts into hulls), **Reef Shark** (hostile, open sea far from land, circles a boat and hits the hull), **Coilback** (hostile sea serpent, open sea, at night in storms only, a hull-breaker a Cutter can outrun). Creatures that attack a boat target its hull. Spawn rule: no hostile within 12 tiles of a dock or a beach landing.
- **Sea fishing.** New water kind `sea` in `src/content/fishing/fish.ts` with a tier 3 sea table of six of design/13's Saltreach fish: mackerel, herring, sardine, sea bream, cod and squid (night). The other ten land with POW-M8-06 Part A. Sea shoals are fishing spots placed on sea tiles by the region spec (at least 12, coastal and open). A spot can be fished from the deck, a pier or the shore within cast range. POW-M8-06 fills the tide bite values that POW-M8-04 Part C left at 0.
- **Island landings.** Every island (Lampwick Isle, the Twins, Wreck Isle, Gannet Rock) has at least one beach landing, and the Wreck Isle Waystone (POW-M8-04 Part A) is reachable from one. Port Brine's docks, Lampwick's jetty and Brinefield's slip are docks.
- **Sailing times.** A tool run (`npm run bake` or a sim script) that sails the fastest legal route between every pair of docks and landings for each tier and writes a table into the PR. The region doc's pacing ledger did not count sailing time (section 14); this table is the measure.

Out of scope: the far sea, the sea route to Whisperwood (POW-M8-10), island POIs and secrets (POW-M8-06), Traveler boats.

Acceptance:

- Fight-sim lines for the four sea creatures against tier 3 targets, with the hull as the target where they attack boats.
- Unit tests: each tier is turned back at the zone it may not enter; a Sloop in a storm loses hull and a Cutter does not; a reef blocks at low tide and is sailable at high tide; Coilback spawns only at night in storms.
- Bake check: every island has a landing; every landing and dock is reachable by a Skiff from Port Brine through coastal water, so no tier is needed to get home; no hostile spawn within 12 tiles of a dock or landing.
- **Streaming at boat speed.** e2e: a Cutter sailed at top speed around the whole coast with throttled network (as in POW-M8-00 Part B) never shows an unloaded chunk and logs no console errors.
- The sailing-time table, and phone screenshots of each sea creature, a storm at sea, and a boat fishing.
- `npm run verify` passes.

### POW-M8-06 Saltreach: content

Size: L (five parts) Depends: POW-M8-04 and POW-M8-05 (all parts), POW-M8-09 Part A Status: READY (refined 2026-12-16, owner decisions on the dungeon mechanics, buy orders, the summer festival and the split the same day)
Refs: docs/design/regions/03-saltreach.md (sections 3, 8 to 14), template above, design/05-life-systems (the Market, festivals), design/13-life-content (section 4 fish, section 8 festival framework), design/12-travelers (guilds 5 and 6), tech/02-save-security (ledger), POW-M8-03 (the Whisperwood pattern)

Goal: template. Signature activities: Fishing, Bartering, sailing. Trainers and rank 30 to 50 Trials for Fishing and Bartering live here. The Market Hall is the Market's hub. Port Brine hosts the summer festival.

**How to run this ticket.** Five PRs in order: A, B1, B2, C1, C2. Title: `POW-M8-06<part> <part title>`. All region content goes in the Saltreach pack (`src/content/regions/saltreach/`) and the region index. C2 may split again along its seams (Market Hall, festival, the rest), as POW-M8-03C did.

#### Part A. Creatures, spawns and fish

Scope:

- The 17 tier 3 land and shore creatures in section 3 not authored by POW-M8-05 Part C, the Slagback as the tier 4 visitor on the cliff top, and the two dungeon-only creatures (Coral Crawler, Cave Shrieker), with temperaments, telegraphs, drops, sprites and sounds, on existing archetypes only. Day and night rosters by zone with the a, b, c ramp. The Gull Raider steals fish by the Fox's thief rule. The Kelp Lurker waits in tide pools and is only there while its tile is dry. Bestiary entries.
- **Kingclaw**, the field boss: walks the tide line from the salt pans to the dunes at each low tide, digs in at high tide (reads the tide clock from POW-M8-04 Part C). Two phases. Calmed with Taming 30 and a basket of fresh fish at low tide only.
- **Fish.** The other ten Saltreach fish in design/13 section 4 (red snapper, crab, shrimp, octopus, tuna in storms, swordfish, pufferfish, moonfish at night, sunfish, and the legendary **Old Brine**, once per save), with their water, weights, sizes, difficulty and conditions. Crab and shrimp are rod catches at pier and shore spots in M8 (pots and nets are not a system yet; noted for POW-M8-09). The tide bite values POW-M8-04 Part C left at 0 are filled: bites up near high tide.

Acceptance: fight-sim report for the roster and Kingclaw against the tier 3 time-to-kill targets, and the Slagback against tier 4. Spawn check: no hostile or territorial spawn within 12 tiles of a road, a Waystone, Port Brine's walls, a dock or a beach landing. Unit test: Kingclaw is on the tide line at low tide and dug in at high tide over a simulated week. Fish table validation clean, and Old Brine lands once per save (test). Contact sheets.

#### Part B1. The Tidewell, the Wreck of the Merrow, and the tilting deck

Scope:

- **New fixture kind `tilt`** (a deck): three states (port, level, starboard), set by the weight on each side. Weight is the avatar, pushed cargo blocks and cut ballast lines (a `switch`). When the deck tips, loose objects (blocks, barrels) and creatures on it slide to the low side until they hit something. Rules and numbers in `src/content/balance/dungeons.ts`. Reusable by any later dungeon.
- **The Tidewell** under Lampwick lighthouse, on the POW-M4-08 framework. Its rooms flood and drain with the tide clock (tidal bands from POW-M8-04 Part C, swum by POW-M8-05 Part A rules). The old keeper's sluice holds the water at its level for one turn, once per visit. Boss: the Sea Hag's Crab, faster in water. Return secret: the deepest grotto, open only while `isLowestTide` holds, with fragment slot SR-F06 and a Tide manual's second source.
- **The Wreck of the Merrow** on Wreck Isle, reached by boat. Decks built from `tilt`. Boss: the Drowned Captain, who slides and is open at each tip. Return secret: the captain's sea chest, reached by tilting the flagship with two barrels brought from Port Brine (SR-F07).

Acceptance: dungeon validator clean for both. Each boss has a fight-sim line. Unit tests for `tilt`: weight on each side sets the state; a tip slides blocks and creatures to the low side and stops them at walls; cutting a ballast line tips the deck. Sim test: the Tidewell is entered and finished at a low tide and at a high tide; the sluice holds one turn only once per visit; the grotto opens only while `isLowestTide` holds. Screenshots of both boss rooms.

#### Part B2. The Shrieking Stacks, the Wyrmstair, Old Coil, and the mini-dungeons

Scope:

- **New fixture kind `gust`**: a wind source that pushes units along one direction on a beat (period and strength in balance), shown by flags a beat ahead. Rock tiles and shelter fixtures block it. A Gale technique cancels one gust. A gap marked as a gust crossing carries the player over on the beat.
- **New fixture kind `mover`**: a platform that moves along a fixed tile path on a cycle, carrying what stands on it. It can be stopped by a switch or a boss state. Old Coil's coils are movers that act as bridges, walls and lifts.
- **The Shrieking Stacks**: rope bridges and caves through the stacks, built from `gust`. Boss: the Razorbeak Queen, diving on the gust beats. Non-combat route: Stealth past the nests on the beats. Return secret: the eye of the stack, open only in a storm, the door held by Gale 30 (SR-F08).
- **The Wyrmstair** (pass dungeon) with **Old Coil**, the regional boss, in three phases (strikes from the water, coils as moving walls, flooded cave fought from the surface), 3 to 5 minutes at par. Non-combat resolution: **the Feeding Pool**. Five rare fish, each caught at its own tide and weather (Fishing 30), then the keepers' shanty performed at the pool (words on a plaque in the Quiet Hooks hall). Old Coil sleeps and its coils become a still bridge. Same reward as the fight, a different title line. Return secret: the keepers' room, reached only by the goat path (SR-F09). Resolving Old Coil opens the closed landing yard toward Ironvale.
- The 12 mini-dungeons (section 8), on existing pieces plus the three new kinds. m4 Smugglers' Run is tide-gated. m10 the Bell Buoy is boat only.

Acceptance: dungeon validator clean for all. Each boss has a fight-sim line. Unit tests for `gust` (push direction and timing, shelter blocks it, a Gale technique cancels it, a gust crossing lands on the far side) and `mover` (carries a standing unit, stops on its switch, never crushes: a blocked mover waits). Sim test for the Feeding Pool from first step to resolution, and for the fight path. Screenshots of every boss room and of each mini-dungeon's entrance.

#### Part C1. People, Trials, guild halls and the homestead

Scope:

- The 18 people (section 9) with homes, schedules, likes and friendship content, including partners (Dagny, Perrin, Sprat, Iona) under design/13's rule.
- Trials: rank 30 for the 12 skills in section 9 (Fishing, Bartering, Tide, Cooking, Tailoring, Alchemy, Polearms, Unarmed, Evasion, Athletics, Deciphering, Farming) and rank 50 for Fishing and Bartering, in `src/content/skills/saltreachTrials.ts` on the Whisperwood pattern.
- Guild halls: the Quiet Hooks hall on the long pier (guild 5) and the Brine Ledger Company in the Ledger house (guild 6), on the Wardens of the Fog's pattern (POW-M8-03C3B), with their join rules from design/12.
- Brinefield's leased plots after Farming 15 as the region's homestead plot.

Acceptance: a check over the Trial data that each giver named in section 9 exists and offers their Trial. Content validation clean. Sim tests for joining each guild. Phone screenshots of each person at their day spot.

#### Part C2. Requests, Threads, POIs, the Market Hall, the summer festival, and the rest

Scope:

- The 25 requests, 5 Threads and 3 Singulars (sections 10 and 11). t1 Your First Keel walks the player through building a Skiff (POW-M8-05 Part B). t5 The Keepers' Shanty leads to the Feeding Pool.
- The 30 POIs, at least two discoverables on each island, the region secrets (section 13) and fragment slots SR-F01 to SR-F18 by position.
- **The Market Hall's buy orders.** Only at Port Brine's terminal. Travelers post buy orders for items under demand pressure (more on market day, counts in `balance/market.ts`). The player fills one for its posted price plus a premium. The player can post their own: the coin is held from posting until the order fills or is cancelled, and Traveler listings at or under the order's price fill it. Each fill and each premium adds ledger entries, and the integrity check reconciles held coin (tech/02). Save: schema bump for open orders, with a migration and fixture test. Other hubs' terminals do not show buy orders.
- **Market day** in Port Brine: the quay stalls stock by weekday, double on market day, and the dawn fish market sells the night's catch.
- **The summer festival at Port Brine** on the festival framework (design/13 section 8): the `festival.summer` record gets its hub, dressing, stall and contests. Contests: the fishing derby (existing `fishing` kind, sea table) and a new `boatRace` kind around a buoy course in the harbor, timed, against Traveler times. Travelers pull to Port Brine that day as they do for the harvest fair.
- Region chat templates and Traveler activity hooks (sea fishing, market day, buy orders, the festival).
- Pacing ledger for Saltreach (section 14), with sailing time from POW-M8-05 Part C's table listed beside it.

Acceptance: pacing ledger for Saltreach at budget. Content validation clean. Unit tests for buy orders (a Traveler order filled pays price plus premium and adds its ledger entries; a player order holds its coin, fills from a cheaper listing, refunds on cancel; the validator stays clean across all three). Save migration test. Sim test of a summer festival day: both contests run and score, Travelers gather. Phone screenshots of the Market Hall on market day, the quay stalls, and the festival.

### POW-M8-07 Ironvale: world

Size: L (four parts) Depends: POW-M8-00, region doc approved Status: READY (refined 2026-12-16, owner decisions on the split, cart riding, the mine map and where a player resumes the same day)
Refs: docs/design/regions/04-ironvale.md (sections 1 to 7), template above, design/02-world (hub rules, D18, D19), POW-M4-08 (the dungeon framework, dark rooms), POW-M6-06 (riding, `streamLead`), POW-M8-02 and POW-M8-04 (the region world pattern)

Goal: tier 4 foothills. Anvil Rest and its rail yards, mines that go down in levels, and a minecart network that is a toy to ride.

**How to run this ticket.** Four PRs, A to D, in order. Title: `POW-M8-07<letter> <part title>`. Until POW-M8-10 joins the regions, Ironvale is reached in dev and tests with `?region=ironvale`, and its pack loads as POW-M8-00 set up. Dungeons (Number Nine, the Switchyard, the Forge of Ash, the Highgate) are POW-M8-08; this ticket gives them their entrances, their rock rows and the systems they stand on.

#### Part A. The land, the roads and the small settlements

Scope:

- Region spec in `src/content/world/regions/ironvale/`, 12 x 12 surface chunks, following the map sketch (section 2): the peaks and scarps as true walls but for the Highgate, the Fells, the quarries and the Quarry Cut, the mine heads, the old works, the hot springs, the gorge and the Emberrun, the lower hills, biome and elevation masks. Anvil Rest's chunks (the A cells) and the rail yards (r) are reserved, filled with a placeholder wall and gates only, for Part B.
- Rock rows below the surface (`surfaceRows`) sized for the mines and the four dungeons, at least as deep as the surface. Part C fills them.
- Roads as drawn: the stair road from the top of the Wyrmstair (A1) to Anvil Rest's south gate, the west road to Copperbottom and the mine heads, the east road to Cinderwell, the north road over the Fells to Oathhold, branching to the high pass approach. Rail lines are laid as tiles in Part D, not here; Part A leaves their corridors clear (positions in the spec).
- Copperbottom (huts, canteen with its Waystone, the shift bell, Number Nine's entrance above the camp, closed until POW-M8-08), Cinderwell (bathhouses, smelters, steaming pools, the main pool's Waystone, hot spring fishing spots, the Forge of Ash's entrance under the largest spring, closed), Oathhold (walled hilltop fort, training yard with its Waystone, raid muster ground, the Iron Oath's hall as a closed building).
- Six Waystones (section 6) and the three arrival points A1 to A3 (section 5) as positions. No wake points (D19).
- Route ends (section 7): the Wyrmstair's top (the far end of Saltreach's pass), the goat path cairn and the drift mouth, the Highgate's entrance (closed until POW-M8-08), the ice chimney's rest points, and a closed landing yard past the Highgate for Frostspine. The sealed iron door at the end of the west rail corridor.
- The three above-tier sights (section 7) as set dressing. The beast in the blizzard is a sprite, not an entity.
- Tile and prop art for the biome (scree, slate, heather, quarry faces, spoil heaps, headframes, sleepers and rail, hot spring pools with steam, smelter brick, dressed stone). Day and night look. Region day and night music.
- Weather table for the region: clear most common, then fog, rain, storm and a little snow. No morning kind. No new weather type.

Acceptance: region PNG and phone screenshots of Copperbottom, Cinderwell, Oathhold, the quarries and the lower hills. Chunk coverage check. Spawn-free check from section 3 (no hostile or territorial spawn within 12 tiles of a road, a rail corridor, a Waystone or a settlement). Art contact sheets. `npm run verify` passes.

#### Part B. Anvil Rest and the rail yards

Scope:

- Anvil Rest as district stamps by the hub rules (section 4) inside the Part A footprint, walled in dressed stone with north, west, south and east gates, the rail yards against its east side.
- Stamp Square: the Waystone, request board, guild notice wall, the spring-fed fountain, benches, the old stamp mill as a landmark (its wheel turns).
- Forge Street: the great forge (anvil and forge), carpentry, tailor, apothecary, rune house. Station kinds are the existing ones.
- The Brass Union works (tinker benches; the Union's hall as a closed building, POW-M8-08).
- The Broken Pick inn (bed, storage chest, cook pot, mirror), walled as the Mossgate inn is after #254.
- Assay Row: Marta's counter, the assay office (a closed counter until POW-M8-08), two day stalls, one `fixture.market_terminal`.
- The mayor's house, ten homes and two player house plots (M6 rules, Renown).
- The rail yards' buildings: the cart depot, the main switch tower (a landmark), and the station sites Part D wires.
- Landmarks named in section 4 as world landmarks: the great forge's chimney (smoke by day, glow at night), the stamp mill's wheel, the switch tower.

Acceptance: hub rule bake check (no station, bed or counter in Stamp Square). Phone screenshots of each district by day and at night. Render cost in Stamp Square with the promoted-Traveler cap reached under 8 ms per frame at p95 on the reference profile (tech/04), numbers in the PR. Pack size within `regionPackJsGzipBytes`. `npm run verify` passes.

#### Part C. Underground

Scope:

- **Mine levels.** A mine is a stack of levels. Each level is a room graph in the rock rows on the POW-M4-08 framework, the same as a dungeon's, with a `mine` and `level` on its rooms (`src/content/world/regions/types.ts`). Levels are joined by ladders (portals) and lifts.
- **Lifts.** A lift is a portal pair with a call lever at each end and a short ride (balance). Lifts and ladders always work both ways. A bake check fails any mine level that cannot be left upward by a ladder or lift from every room in it, so a player is never stranded below.
- **Light.** Deep levels are dark rooms (the existing `dark` flag). They are lit by a lantern in the off hand, a lit torch fixture in the room (existing), or an Ember technique: casting one lights the caster's room for a time (balance), so a lantern is not the only way.
- **The six claimable shafts** (section 3) as mine interiors of two to three levels each: two at Copperbottom, two at the mine heads, one in the Quarry Cut, one at the old works. Ore nodes by tier on each level. Claiming, leases and Routines are POW-M8-08; here each shaft has a headframe, an entrance and a claim sign as a closed fixture.
- **The mine map.** Underground, the map shows the current level as its own sheet: the rooms of that level the player has entered, their ladders, lifts and rails, and a label ("Copperbottom shaft 1, level 2"). Rooms never entered are not shown. The sheet reads the region's existing map fog over the rock rows. If that fog does not cover the rock rows, stop and raise a Design Query rather than adding saved state.
- **Resume.** A save made underground resumes where the player stood, as a save in a dungeon does today.
- Mine art: timbered galleries, ladders, lift cages, ore seams by tier, rock falls, puddles, the lit and unlit look.

Acceptance:

- The bake check for every mine level (every room can reach the top).
- Unit tests: a lift and a ladder each work both ways; an Ember technique lights a dark room for its time and then the room is dark again; a lantern in the off hand lights it; a save underground resumes in the same room.
- Unit test: the mine map shows only entered rooms of the current level and switches sheets on a ladder or lift.
- Phone screenshots of a shaft's levels lit and dark, a lift, a ladder and the mine map.
- `npm run verify` passes.

#### Part D. Rails and carts

Scope:

- **Rails.** Rail tiles form a graph of track, junctions, stations, cart stops and buffers, from data in the region spec. The network (section 2) links the rail yards, the mine heads, Copperbottom, the Quarry Cut and Cinderwell on the surface, and runs into the shafts' cart levels underground. The west line ends at the sealed iron door. No spawn on a rail or within 2 tiles of one (section 3, a bake check).
- **Switch levers.** A lever fixture at each junction sets which branch a cart takes. Lever states persist as fixture deltas (no new saved state).
- **Carts.** A cart is not owned. One waits at every station and cart stop, and a cart left anywhere returns to its depot when the player leaves the network. Cart speed and acceleration in new `src/content/balance/rails.ts`; top speed at most `TAMING.mountMaxSpeed`, so `streamLead` holds.
- **Station rides.** At a station the player picks a destination station and the cart rides there on its own along the network, at cart speed, setting the junctions it passes for that ride only. It is a real ride, not a teleport.
- **Free rides.** From a cart stop the cart follows the levers as they are set. Braking stops it anywhere. A stopped cart can be left onto a walkable tile beside the track, and refuses when there is none. At a buffer it always stops. Carts never leave the rails and never run off the map edge.
- Aboard a cart: no sprint, no melee, no gathering. Ranged and magic are allowed.
- **Resume.** A save made on a moving cart resumes on foot at the cart's last station or stop.
- Cart and rail art (four-direction carts, sleepers, junction frogs, buffers, levers both ways, station boards) and sounds (the rail tick, brakes, levers).
- Rail stations count as quick travel inside the network; they are not Waystones and do not attune.

Out of scope: creatures riding carts and the Switchyard's rules (POW-M8-08), claiming shafts (POW-M8-08).

Acceptance:

- Unit tests: a cart follows a lever's branch, and the other branch when the lever is thrown; a station ride reaches its destination by the network and leaves every lever as it was; a cart stops at every buffer; braking stops it; leaving onto a walkable tile works and leaving with none beside the track is refused; a save on a moving cart resumes at the last station or stop.
- Unit test: no cart's top speed exceeds `mountMaxSpeed`.
- Bake check: every station reaches every other station; no spawn within 2 tiles of a rail; every line ends at a station, a stop or a buffer.
- e2e: a station ride from the rail yards to Cinderwell and one to Copperbottom with throttled network never shows an unloaded chunk and logs no console errors.
- Phone screenshots of a cart under way, a junction lever both ways, a station's destination picker, and the sealed iron door.
- `npm run verify` passes.

### POW-M8-08 Ironvale: content

Size: L (five parts) Depends: POW-M8-07 (all parts), POW-M8-06 Part B2 (`mover`), POW-M8-09 Part A Status: READY (refined 2026-12-16, owner decisions on the dungeon mechanics, shaft claims, the guild halls and the split the same day)
Refs: docs/design/regions/04-ironvale.md (sections 3, 8 to 14), template above, design/06 (Routines, claims), design/12-travelers (guilds 1 and 2), design/13-life-content (section 4 fish), tech/02-save-security (ledger), POW-M7-04 (claims), POW-M8-03 and POW-M8-06 (the region content pattern)

Goal: template. Signature activities: Mining, Smithing, Tinkering. Trainers and rank 30 to 50 Trials for those skills live here. The Iron Oath and the Brass Union get their halls, each with a duty. Six shafts can be claimed for Routines.

**How to run this ticket.** Five PRs in order: A, B1, B2, C1, C2. Title: `POW-M8-08<part> <part title>`. All region content goes in the Ironvale pack (`src/content/regions/ironvale/`) and the region index. Any part may split again along its seams.

#### Part A. Creatures, spawns and fish

Scope:

- The 19 tier 4 creatures in section 3 (the Slagback already exists from POW-M8-06 Part A and is reused), the Rimeback as the tier 5 visitor on the high pass approach, and the two dungeon-only creatures (Tunnel Crawler, Deep Shrieker), with temperaments, telegraphs, drops, sprites and sounds, on existing archetypes only. Day and night rosters by zone with the a, b, c ramp. The Stone Sentinel is territorial by day and hostile at night. Tunnel Rats spawn only in sheds. Bestiary entries.
- **Cinderwing**, the field boss: roams the Fells and the quarries by day, roosts on the Ashhawk Spire at night. Two phases. Calmed with Taming 30 and a whole roast while it roosts.
- **Fish.** Ironvale's eight fish in design/13 section 4 (char, cave fish, ember carp and sulfur eel in the hot springs, stonefish, mountain trout, ice perch in winter, and the legendary **Furnace Koi**, once per save). New water kind `hot spring`. Cinderwell's spots from POW-M8-07 Part A get their tables.

Acceptance: fight-sim report for the roster and Cinderwing against the tier 4 time-to-kill targets, and the Rimeback against tier 5. Spawn check: no hostile or territorial spawn within 12 tiles of a road, a Waystone or a settlement, none on or within 2 tiles of a rail. Fish table validation clean, and the Furnace Koi lands once per save (test). Contact sheets.

#### Part B1. Number Nine, the Switchyard, firedamp and cart riders

Scope:

- **New fixture kind `firedamp`**: a gas pocket in a room, shown by a shimmer and a smell line. An open flame inside its radius sets it off: a lit torch, an Ember technique, or a burning unit. A lantern with a glass guard (a Tinkering item) is safe. A blast hurts everything in its radius and clears any `breakable` rock fall in it. A pocket refills after a time (balance). Reusable by later dungeons.
- **Cart riders.** Creatures can ride carts (POW-M8-07 Part D): a rider is carried along the track, follows the levers as set, and is thrown off at a buffer, stunned. A lever thrown ahead of a ridden cart sends the rider down the other branch.
- **Number Nine**: five mine levels above Copperbottom (on POW-M8-07 Part C's mine levels), firedamp in the low galleries. Boss: the Firedamp, a creature of living gas, fought in the flooded level where it cannot burn, or with no flame at all. Return secret: the sealed lowest level, reached by the deep rail line, with fragment slot IV-F06 and the start of the Delving 30 route north.
- **The Switchyard**: a buried junction under the rail yards, built on POW-M8-07 Part D's rails. Some rooms only at cart speed, some only on foot. Boss: Clatterjaw, a cart-sized rock beetle that charges along the rails; switches run it into a dead end, where it is stunned. Non-combat route: Tinkering 25 to repair a brake line and stop it for good. Return secret: the lost line's terminus, reached by riding the whole network in one run (IV-F07), with the key to the gorge door.

Acceptance: dungeon validator clean for both. Each boss has a fight-sim line. Unit tests for `firedamp` (each flame source sets it off; a guarded lantern does not; a blast clears a rock fall and hurts units in its radius; it refills) and for cart riders (a rider follows the levers, takes the thrown branch, is stunned at a buffer). Sim test for Clatterjaw by the switch route and by the brake line. Screenshots of both boss rooms.

#### Part B2. The Forge of Ash, the Highgate, the Gatekeeper, the Sentinels, and the mini-dungeons

Scope:

- **Heat rooms**: a room flag `hot` that drains stamina while the player stands in it (balance), less with heat cloth worn.
- **New fixture kind `molten`**: a flow that blocks and burns. A Tide technique or a steam valve (`switch`) quenches it into a walkable crust for a time (balance), then it melts again. A unit standing on it when it melts is pushed to the nearest safe tile and burned, never killed by the melt alone.
- **Watching statues**: a creature behavior `unseen` for the Stone Sentinels in m7. They move only while outside the avatar's facing cone (balance) or while the room is dark, and freeze in view.
- **The Forge of Ash**: under Cinderwell's largest spring, heat rooms and molten flows. A working forge inside: Smithing 25 makes a key that opens a side way. Boss: the Slag Golem, fast when hot, slow and cracking when quenched. Return secret: the master smith's anvil, woken by a Fine tier 4 hammer, with a Smithing manual's second source and fragment slot IV-F08.
- **The Highgate** (pass dungeon): gears, counterweights and pistons as `mover`s (POW-M8-06 Part B2) and gates on cycles. Regional boss **the Gatekeeper** in three phases (sweeping arm on a fixed rhythm, pistons that change the floor, overdrive with scalding vents), 3 to 5 minutes at par. Non-combat resolution: **the Master Key**. Three control parts from the gate's three towers, the key blank forged (Smithing 30), cut to the gate's pattern (Tinkering 30), and turned in the Gatekeeper's chest plate while it rests between cycles. It stands down and opens the gate. Same reward as the fight, a different title line. Resolving it opens the closed landing yard toward Frostspine. Return secret: the engineers' room, reached only by the ice chimney (IV-F09).
- The 12 mini-dungeons (section 8), on existing pieces plus the new ones. m2 is pumped out (Tinkering) or dived (swimming, POW-M8-05 Part A). m3's hammers fall on a rhythm.

Acceptance: dungeon validator clean for all. Each boss has a fight-sim line. Unit tests for `hot` (drain, less with heat cloth), `molten` (blocks, quenches for its time, melts again, a unit on it is moved and burned, not killed by the melt alone) and `unseen` (moves out of view, freezes in view, moves in the dark). Sim test for the Master Key from first step to resolution, and for the fight path. Screenshots of every boss room and of each mini-dungeon's entrance.

#### Part C1. People, Trials, guild halls and shaft claims

Scope:

- The 19 people (section 9) with homes, schedules, likes and friendship content, including partners (Hogg, Fen, Lark, Sabine) under design/13's rule.
- Trials: rank 30 for the 11 skills in section 9 (Mining, Smithing, Tinkering, Heavy Arms, Shieldcraft, Blades, Stone, Ember, Enchanting, Delving, Husbandry) and rank 50 for Mining, Smithing and Tinkering, in `src/content/skills/ironvaleTrials.ts`.
- **The Iron Oath's hall** at Oathhold (guild 1) and **the Brass Union's hall** at the works (guild 2), on the Wardens of the Fog's pattern (POW-M8-03C3B), with their join rules from design/12. Each has one duty:
  - **Iron Oath: the muster.** The field raid (`RAID` in `balance/events.ts`) becomes per region. Dawnmeadow's stays as it is. Ironvale's brings a scaled Cinderwing and musters at Oathhold's muster ground. An Iron Oath member who is on the muster ground when the parties set out gets a muster share on top of the raid pay (balance), with its ledger entry.
  - **Brass Union: quality commissions.** The guild's weekly goals gain a goal kind `give` with a minimum quality. The Union's weekly table holds at least two quality commissions. Paid as goals are paid today.
- **Shaft claims.** POW-M7-04's claims are generalized by region and seller: a claim names its region (for the Renown check) and its seller. Ironvale's six shafts (POW-M8-07 Part C) are claimed from Greta for Ironvale Renown and a one-time price, kept forever, with a crate, as in M7. Claimed shafts take the existing hired-hand limits and pay ore by tier. Claim prices, Renown and ore rates in `src/content/balance/automation.ts`. Dawnmeadow's claims behave exactly as before (existing tests pass unchanged). Save: if the claim record changes shape, schema bump with a migration and fixture test.

Acceptance: a check over the Trial data that each giver named in section 9 exists and offers their Trial. Content validation clean. Sim tests: joining each guild; a raid in Ironvale musters at Oathhold and pays the muster share to a member there and not to a non-member; a quality commission refuses an item under its quality and pays one at it; claiming an Ironvale shaft needs Ironvale Renown and Greta, and a Routine on it fills its crate with ore by tier online and offline. Phone screenshots of each person at their day spot and of both halls.

#### Part C2. Requests, Threads, POIs and the rest

Scope:

- The 25 requests, 5 Threads and 3 Singulars (sections 10 and 11). t1 Your Own Shaft ends with the first ore delivered by a Routine on a claimed shaft. t4 The Lost Line rides and repairs the network to the Switchyard's terminus. Every Junction counts levers thrown across the network.
- The 30 POIs, the region secrets (section 13) and fragment slots IV-F01 to IV-F18 by position. The puzzle POIs use existing pieces and those from Parts B1 and B2.
- The assay office on Assay Row grades and buys ore (Marta). Grades by quality, prices in balance, with ledger entries.
- Region chat templates and Traveler activity hooks (mining, carts, the muster, the hot springs).
- Pacing ledger for Ironvale (section 14). Shaft Routine time is not counted.

Acceptance: pacing ledger for Ironvale at budget. Content validation clean. Unit test: the assay office pays by quality and adds its ledger entry. Phone screenshots of the assay office and a Singular's trigger spot.

### POW-M8-09 Tier 2 to 4 systems content

Size: L (four parts) Depends: design/14 approved (Part A, Part B); see each part Status: READY (refined 2026-12-16, design/14 drafted the same day; owner decisions on the gear order and the rank 50 givers)
Refs: docs/design/14-tiers-2-to-4.md (all), design/03-progression (Paths, Trials), design/11-skill-table, design/13-life-content (sections 4 and 5), design/10-content-budget, tech/02-save-security (ledger)

Goal: the materials, gear, consumables, techniques, Paths, rank 50 Trials and tameables that tiers 2 to 4 need, as design/14 lists them.

**How to run this ticket.** Four PRs. Title: `POW-M8-09<letter> <part title>`. Part A must merge before the region content that fights or crafts at tier 3 and 4: POW-M8-05 Part B, POW-M8-06 and POW-M8-08 depend on it. Part B can run any time. Parts C and D come last.

#### Part A. Materials, gear, consumables and recipes

Depends: design/14 approved.

Scope:

- The tier 3 and 4 materials in design/14 section 2, each with a source named (a node kind, a creature drop id, a crop, a fish) and its refining recipe. A source owned by a region ticket that has not merged yet is a placeholder entry in the region index's drop table, listed in the PR, filled by that ticket.
- The gear in section 3, on the stat curve in `balance/items.ts`, with recipes at the right station and skill rank, sprites and doll layers.
- The consumables in section 4, with recipes. Dishes use the tier 3 and 4 crops (they exist) and the region fish by id (the recipe validates once the fish exist; until then the recipe is marked pending, as pending skills are).
- Target loadouts for the fight-sim at tiers 3 and 4 (`tools/fight-sim`) use the common line of section 3.

Acceptance: content validation clean. Every new recipe is reachable: its station exists, its skill rank is under 75, and every input has a source (a check). Fight-sim report: the tier 3 and 4 loadouts against the existing tier 3 and 4 targets, inside targets. Item count reported. Contact sheets of the new gear on the doll.

#### Part B. The third technique band

Depends: design/14 approved.

Scope: the 15 techniques in design/14 section 5, unlocked at rank 30, with telegraphs, sprites, sounds and balance. The new status Bleeding. Fire Field lights a dark room (POW-M8-07 Part C's rule). Bubble quenches `molten` and Cyclone cancels `gust`: the fixture kinds read a technique tag, so Part B adds the tags and the fixture tickets (POW-M8-06 Part B2, POW-M8-08 Part B2) read them; whichever lands second wires the link and tests it.

Acceptance: unit tests for each technique's rule (Rend's longer Bleeding on Staggered, Quake breaking a guard, Vault refusing walls, water and gaps, Counter Grip's catch window, Reflect turning a projectile, Riposte's crit window, Stoneskin's two hits, Cleanse removing Bleeding, Echo's half repeat, Pickpocket once per creature). Fight-sim lines for the damaging ones. `npm run verify` passes.

#### Part C. Tameables and Whisperwood's fish

Depends: POW-M8-06 Part A and POW-M8-08 Part A (their creatures).

Scope: the 18 tameables in design/14 section 8 with liked foods, taming tiers and, for the rideable ones, `TAMING.mount` rows at most `mountMaxSpeed`. The Cliff Goat takes the goat path's ledges without the Athletics check. Whisperwood's eight fish (section 9) on the `lake` and `river` waters, the Fogking once per save.

Acceptance: unit tests: each tameable can be tamed at its tier with its food; each mount row is under the cap; a mounted Cliff Goat climbs a goat path ledge without the check. Fish table validation clean.

#### Part D. Paths and rank 50 Trials

Depends: POW-M8-06 and POW-M8-08 (all parts), POW-M8-03.

Scope: the 16 Paths in design/14 section 6, with requirement counters on the events that exist (sailing time, levels reached, musters, orders, lanterns, swims, climbs), gifts, address forms and Skills tab hints. The 27 rank 50 Trials in section 7, each given by its skill's rank 30 giver, about 15 minutes, with `estMinutes` in its region's ledger.

Acceptance: a check over the Trial data: every wired skill (35) has a rank 30 and a rank 50 Trial, and every giver exists. A check over the Path data: every Path has its opposite, and no requirement names an event that nothing emits. Sim tests for one Path from each pair. Content validation clean. `npm run verify` passes.

### POW-M8-10 Integration and pacing check

Size: L (three parts) Depends: POW-M8-02 to POW-M8-09 (all parts) Status: READY (refined 2026-12-16, owner decision on how regions join the same day)
Refs: design/02-world (Travel), design/07-simulated-mmo, design/10-content-budget, design/12-travelers (homes, guilds), tech/01-architecture (World streaming, PWA), tech/04-quality, POW-M8-00 (packs)

Goal: four regions that play as one world.

**How to run this ticket.** Three PRs, A to C, in order. Title: `POW-M8-10<letter> <part title>`. Part C fixes defects only.

#### Part A. Crossing between regions

Scope:

- **A region change.** One path for every way between regions: the target region's pack loads (POW-M8-00), its chunks around the arrival point load, then `state.region` changes, the old region's chunks unload with their deltas folded into the save, and the avatar is placed at the arrival point. A short travel card shows while it loads. Nothing is ticked in either region while it runs. It is the same path boot uses to start in a region.
- **Route ends become crossings.** Walking past a route end is a region change to the matching arrival point:

| From                                                 | To                                     |
| ---------------------------------------------------- | -------------------------------------- |
| Dawnmeadow's coast road east edge (E)                | Saltreach A1, and back                 |
| Dawnmeadow's Thornwall Pass (after the Hedge Warden) | Whisperwood A2, and back               |
| Dawnmeadow's Fernside climb                          | Whisperwood A1, and back               |
| Dawnmeadow's badger tunnels (behind the Badger Sett) | Whisperwood A3, and back               |
| Saltreach's Wyrmstair top (after Old Coil)           | Ironvale A1, and back                  |
| Saltreach's goat path top                            | Ironvale A2, and back down             |
| Saltreach's salt mine drift                          | Ironvale A3, and back                  |
| Saltreach's west sea edge (by boat)                  | Whisperwood's Driftwood Cove, and back |

- A crossing that is still closed (the Wyrmstair before Old Coil, a closed landing yard) stays closed: it is a wall with its existing line.
- **Boats across regions.** Sailing out of Saltreach's west sea edge lands at Driftwood Cove's jetty, which becomes the boat's berth there until it goes home by POW-M8-05's mooring rule.
- **Waystones between regions.** The Waystone menu and the map list attuned stones in every region. Travel to a stone in another region is a region change to that stone. Cost and rules as within a region.
- **Offline settlement** for a region the player is not in settles from its pack, as POW-M8-00 Part B set out.
- `?region=` stays for dev and tests.

Acceptance: e2e: walk from Hearthford to Port Brine by the coast road; ride the Wyrmstair up to Anvil Rest after Old Coil; sail from Port Brine to Driftwood Cove; Waystone from Mossgate to Anvil Rest. Each with throttled network, no console errors, the avatar at the right arrival point, deltas in both regions kept (a chest opened before the crossing is still open after it). Unit test: a closed crossing refuses. Save migration test if `state.region` or the waystone list changes shape.

#### Part B. The crowd across four regions

Scope:

- Travelers live in their home regions (design/12 table), not all in Dawnmeadow. The abstract crowd walks, works and logs in by region, reading only the region index for regions the player is not in (POW-M8-00 Part A's rule). Some Travelers travel between regions on a schedule.
- Guild members meet in their halls now that all four M8 halls exist (design/12: until then, the Hearthford inn's back room).
- Market items from the new regions enter Traveler listings and demand.
- Rankings boards take the new fish, bestiary entries, map chunks and festival wins.
- Chat templates for the new places (World channel about other regions reads only the index).
- The lost Traveler's camps (Saltreach and Ironvale hermit POIs) get their Travelers.

Acceptance: sim test: a week with the player in each region in turn: every region has Travelers active, none reads another region's pack. Rankings show the new categories. Chat validation clean (no place named before its region exists, D25).

#### Part C. Pacing, soak and save size

Scope: defects only.

- Pacing ledger for regions 1 to 4, each at budget.
- A soak test: a long sim-bot run across all four regions, with region changes, boats, carts and Routines.
- Save size check against the budget.
- Content counts against design/10 and design/14 (items added in M8, Trials, Paths, techniques).
- Every fight-sim report for tiers 2 to 4 re-run with the final gear.
- Tier 3 bosses fall too fast to a character in tier 3 gear (audit choice 4, owner decision 2026-12-23: tune them here, once, with the final gear). Raise them into their fight-sim bands.
- The workshop's pay, 2,212 coin an hour by hand, checked again with Ironvale's materials in (audit choice 3).

Acceptance: ledger at budget for each region. Soak shows no memory growth and no plausibility flags. Save size reported and within the trajectory for 500 KB at 200 hours. Content counts reported. Fight-sim inside targets. `npm run verify` passes.

---

### POW-M8-11 A manual for a technique already known pays skill XP

Size: S Depends: none (owner request 2026-12-22) Status: READY (owner decided both rules on 2026-12-22; M8 resumed the same day)
Refs: design/03-progression (Awakening and sources), design/11-skill-table (Sources), `src/sim/items.ts` (`readManual`), `src/sim/skills.ts` (`addXp`), `src/content/items/manuals.ts`, `src/content/balance/skills.ts`

Goal: a manual is never dead weight. If the player already knows its technique (learned from a teacher, an insight or a Trial first), reading it still gives XP to the skill it belongs to.

Today: `readManual` sees the technique's learned flag, keeps the book in the bag and shows "You already know {name}." Manuals are worth 0 coin and stack to 5, so the copy cannot be used or sold. Each of the 12 manuals names its skill (`manual.skill`). Reading a manual for a new technique also pays Deciphering 50 XP, once per manual.

Scope:

- Reading a manual whose technique is already known uses one copy and pays XP to the manual's skill through `addXp`, so the Rested bonus applies and XP past a pending Trial is banked by the existing rule. The skill awakens if it was somehow still dormant.
- A new event (for example `manualStudied`, with the item, the skill and the XP) and one line for the avatar, such as "You study {name} again. {skill} grows." The line lives in the UI strings.
- The amount lives in `SKILLS_BALANCE`, not in code.
- Deciphering's first-read XP is not paid again for a copy.
- Reading a manual for a new technique works exactly as today.
- No saved state changes, so no save schema bump.

Decided by the owner on 2026-12-22:

1. **How much XP.** One skill point's worth at the reader's current points in that skill: the curve's cost from p to p + 1, so 150 XP at 0 points, about 470 at 15, about 900 at 30, about 1,650 at 50. The rule (not a number) lives in `SKILLS_BALANCE`.
2. **When the skill is already at its highest (100 points).** The book is kept and the avatar is told the skill has nothing more to learn from it, as today. It is not used up.

Recipe scrolls that teach nothing new are kept the same way (`readScroll`) and stay out of this ticket, as suggested; the owner can ask for them later.

Acceptance: unit tests for: a known manual is used up and pays one point's worth of XP at the reader's current points to its skill; XP banks when that skill waits on a Trial; at 100 points the book is kept and nothing is paid; a new manual still teaches and pays Deciphering once; a copy does not pay Deciphering again. The pacing ledger stays at budget (each manual chest gives one copy, so this pays at most once per manual unless copies come from other sources; the PR lists any other source it finds). `npm run verify` passes.

---

### POW-M8-20 Mechanics fixes from the December 2026 audit

Size: M Depends: none (owner request 2026-12-22) Status: READY
Refs: `docs/ops/mechanics-audit-2026-12.md` (findings 2, 3, 14, 15, 19, 20, 22, 24, 25, 26, 30, 31), design/03-progression (Trials, Sources), design/04-combat

Goal: what the game already says it does, it does.

Scope: the twelve findings above and nothing else. For finding 20 this ticket only makes Light Feet something a player learns. Its two ticks still do nothing until POW-M8-22 covers them. No number a player fights or earns by changes. No saved state changes.

Out of scope: fight feel (POW-M8-21), fight balance (POW-M8-22), the audit's open choices.

Acceptance: a regression test per finding that fails on the code before it. Every school Trial counts a kill made with each of that school's own attack spells, played through `stepWorld`. The fight simulator has no unlisted deviation. Its characters know the passives their rank teaches and stand where their spells reach. `npm run verify` passes.

---

### POW-M8-21 Battle controls and feedback

Size: M Depends: POW-M8-20 (owner request 2026-12-22: "improve battling") Status: READY
Refs: `docs/ops/mechanics-audit-2026-12.md` (findings 1, 4, 5, 10, 11), design/04-combat (Control schemes, Stagger, Enemies), `src/platform/input/`, `src/render/telegraph.ts`

Goal: the avatar does what the thumb said, and the screen says what is about to happen.

Scope:

- A dodge or technique pressed while the body is busy waits up to `COMBAT.pressHold` ticks and runs at the first chance. A technique may cut the tail of a basic swing, never its blow. One press waits at a time, a dodge waits `COMBAT.dodgeHold`, and a tap in the middle of a dodge never queues a second one. Not saved.
- A tapped technique goes to the locked target. Only a held button aims with the stick.
- On touch, dodge, attack and any technique with nothing to aim fire as the finger lands. Any other button fires on every release short of a hold.
- Every creature attack marks the ground it will cover and makes a sound as it winds up. A mark over the creature's head closes in and turns bright just before the blow. A blink means only "hit".
- Old Bramblehide's power goes from 14 to 15, so the first cave stays in its design band now that taps work.
- Health and stagger bars over every creature in the fight. A word for a block, a parry, a guard break and a stagger. A colored tail on bolts, red for a creature's.

Acceptance: a technique pressed at any tick of a swing fires in both schemes. A press of any length short of a hold fires once. A test walks every creature attack for a mark and a sound. The waiting press is not in a save. The fight simulator stays in its thresholds. `npm run verify` passes. Phone screenshots of a pack fight.

---

### POW-M8-22 Battle depth: creatures that fight their own way

Size: M Depends: POW-M8-21 (owner request 2026-12-22: "improve battling") Status: READY
Refs: `docs/ops/mechanics-audit-2026-12.md` (findings 6, 7, 8, 18, 20), design/04-combat (Enemies), `src/sim/systems/ai.ts`, `src/content/balance/archetypes.ts`

Goal: two fights with different creatures ask for different things.

Scope:

- Flyers that peck swoop through and come back from the other side. Flyers that shoot keep their distance.
- Chargers give ground when a charge is ready, so it starts from far enough to sidestep.
- A swarm strikes three at a time and the rest circle.
- After a stun, blows still hurt but cannot stun the player again for `COMBAT.stunGuard` ticks.
- A dodge with the stick at rest goes back from a locked target.
- Light Feet's two extra ticks are covered, so it works. Splash and Undertow rise to where a Tide fight meets its band. Old Bramblehide's power goes to 16, to keep the first cave as hard as it was.
- Minibosses and bosses keep the patterns they were tuned with.

This is a balance change: the PR carries fight-sim, tier 3, tactics and patrol numbers before and after.

Acceptance: a test per behavior. Unlisted fight-sim deviations stay at 0. Routines and Patrol stay below play by hand in every row. `npm run verify` passes.

---

### POW-M8-23 One meal every 3 seconds, and a perfect dodge worth timing

Size: S Depends: POW-M8-22 (owner decision 2026-12-23: "All as suggested") Status: READY
Refs: `docs/ops/mechanics-audit-2026-12.md` (findings 9 and 12, choices 1 and 2), design/04-combat, `src/sim/items.ts` `eat`, `src/content/balance/combat.ts`

Goal: healing in a fight is a choice of when, and good timing pays.

Scope:

- In a fight, food and potions share one wait of `COMBAT.mealGap` ticks (3 seconds). A press too soon uses nothing up and says so. The quick slot dims while it waits. Outside a fight there is no wait. Not saved.
- Tactics skips its eat and drink rules during the wait.
- A dodge is perfect only when it starts in the last 3 of the 5 ticks its cover stops a blow. It gives back the Stamina it cost, once per dodge. Light Feet still adds 2 ticks to the window and the cover.

This is a balance change: the PR carries fight-sim, first cave and tactics numbers before and after.

Acceptance: a test per rule. Unlisted fight-sim deviations stay at 0 and the first cave stays in its bands. `npm run verify` passes.

---

### POW-M8-24 Farms and pens pay like other work

Size: S Depends: POW-M7-17 (owner decision 2026-12-23: "All as suggested") Status: READY
Refs: `docs/ops/mechanics-audit-2026-12.md` (finding 13, choice 3), `src/content/balance/farming.ts`, `src/content/husbandry/animals.ts`, `reports/automation-vs-manual.md`

Goal: four plots, or one full pen, net 50 to 120 coin an hour by hand, near foraging and fishing.

Scope:

- A harvest gives more units, by the crop's tier. A cheap crop comes in bulk, a dear one in fewer units. Coin values and seed prices do not change, so no recipe or shop price moves.
- An animal gives a batch at a time (a clutch of eggs, a fleece).
- The save checks allow the new amounts.
- The workshop stays as it is until Ironvale's materials are in (POW-M8-10 part C).

This is a balance change: the PR carries the hand and Routine rates before and after.

Acceptance: a test that every crop but flax, and every animal, pays 50 to 120 an hour. Routines and Patrol stay below play by hand in every row. `npm run verify` passes.

---

### POW-M8-25 Request fixes from the December 2026 quest audit

Size: M Depends: POW-M8-23 (owner request 2026-12-22: "check our quest mechanics and the quests themselves. Improve them") Status: READY
Refs: `docs/ops/quest-audit-2026-12.md`, design/05 (request board), design/09 (Notices), `src/sim/systems/requests.ts`, `src/sim/requestLog.ts`, `src/save/integrity/`

Goal: a request never harms a save, never goes missing, and always says what it wants.

Scope: findings 1 to 11 and 17 of the audit and nothing else.

- The save checks allow what a request hands over and any count a step can hold. Save schema 61 clears saves that only those two faults flagged.
- The cap of eight counts board jobs only, and a full board says so. A request can be given up; what it handed over goes back.
- Every step reads in plain words, with its place, count, hour and quality. A notice says when a request moves on or is ready. A Thread shows its name and part.
- Request boards in Mossgate and Port Brine, raising their region's Renown, with a ceiling on what a job's goods are worth. Anvil Rest's stays with the Ironvale tickets.
- No request pays less than its cheapest way is worth. A save paid the old sum still adds up.
- A Trial raises Renown in its giver's region.

Out of scope: the audit's choices for the owner, and its overhauls.

This is a balance change: the audit carries the pay before and after.

Acceptance: a test per finding, over every request where it applies. A schema 60 fixture loads and is cleared. `npm run verify` passes.

### POW-M8-26 Songs where they are heard, and marks for named places

Size: S Depends: POW-M8-25 (owner decision 2026-12-23: yes to the audit's choices 1 and 3, keep 2) Status: READY
Refs: `docs/ops/quest-audit-2026-12.md`, POW-M6-28 (request marks), design/09 (map), `src/sim/systems/trials.ts`, `src/content/world/mapPlaces.ts`

Goal: a song is sung to somebody, and a request that names a place shows it on the map.

Scope:

- A song step may say where (`at`: a place or a dungeon). The three Hum of Courage requests do. A place hears a song within `songHearTiles`; a dungeon hears it in any of its rooms. The log names the place.
- Named places for Whisperwood and Saltreach in `mapPlaces.ts`, and `marks` on the requests that send the player to one. A request may also mark a landmark, which has its name already.
- Nothing the player is asked to find is marked or named.

Out of scope: the audit's overhauls.

Save: none. A song already counted stays counted.

Acceptance: one song finishes no more than one request. Every mark is a named place of its own region, and stands on what it names. The hidden finds mark nothing. `npm run verify` passes.

### POW-M8-27 The pinned request sits under the bars, not over the chat

Size: S Depends: POW-M8-25 (owner request 2026-12-23: the quest line covers the chat, put it below the life bars and status icons) Status: READY
Refs: design/09 (HUD, Message lanes), `src/ui/messages/layout.ts`, `src/ui/dom/ambient.ts`

Goal: the pinned request and the chat can both be read.

Scope:

- The pinned request is a lane of its own: under the pool bars and status icons, above the banner and the notices, left of the minimap. It keeps clear of every button and lane on both hands.
- It shows the lines that fit (two at the usual text sizes, one at the largest). The Chronicle has the whole ask.
- Party frames move down while it shows.

Save: none.

Acceptance: the lane test holds at every named phone size, for both hands. The line never reaches the chat's part of the screen.

### POW-M8-28 Shops that take a basket: bulk buying and selling

Size: M Depends: POW-M3-10, POW-M5-10, POW-M6-11, POW-M8-06 (owner request 2026-12-23: "Improve on the buying and selling interfaces when it comes to shops. Add quality of life upgrades like bulk buying or selling, etc.") Status: READY
Refs: design/07 (economy, haggling), design/09 (thumb zones, touch targets), `src/sim/trade.ts`, `src/ui/menu/shopModel.ts`, `src/ui/dom/shopPanel.ts`

Goal: a full bag is sold, or a trip's supplies are bought, in a few taps, for the same coin as before.

Scope:

- One control for every counter (shopkeepers in every region, market sellers, quay stalls): a tap picks a row, a stepper sets how many (minus, plus, Max, and holding repeats), and one fixed button trades the lot. The sum shows before the tap.
- A basket sends the same `buy` and `sell` commands as single taps. No price, stock or purse rule changes.
- One haggle covers the whole basket (owner request 2026-12-23: "let haggling work with it especially for the bulk buys and sells"). The offers name their sum. One roll settles the lot, which goes through whole or not at all. A refusal closes everything in it to haggling until dawn. A single piece haggles as before, and no unit passes the best price one piece could reach. A heap of cheap goods to sell moves by up to `haggleMaxPct` of its sum, not a coin apiece. What a haggle is about is not saved: a reload walks away.
- Selling: equal stacks are one row, sort and filter for a long list, a Keep mark that holds an item back (kept with the device's settings), and a warning when a request wants the item, it is on a quick slot, or it is the only tool of its kind. The first tap leaves what a request wants. Undo takes the last sale back.
- Buying: what the item does, how gear compares with what is worn, how many are held. Mend everything on the repair tab.
- The market and the player's stall: list or stock part of a stack, and set quantity and price with the same stepper.
- Experience and the sales deed count units sold, not taps, so a basket earns what single taps earned. Units bought back do not count again when sold.

Out of scope: haggle rounding when buying goods under 10 coin, and any price (owner decisions), new save fields.

Save: none.

Acceptance: a test that a basket and single taps leave the same coin, stock, purse, experience and deeds. No loop of selling and buying back gains coin or experience. A lot's pieces add up to the sum agreed, inside the same price bounds as one piece. Every button is at least 44px at 360px wide. `npm run verify` passes.

### POW-M8-29 Menus worth opening: gear, bag, skills, map, Chronicle, Tactics and Routines

Size: L Depends: POW-M7-05, POW-M7-09, POW-M8-26, POW-M8-28 (owner playtest 2026-12-23: improve the maps and their tags, equipping, the skills layout, Tactics and Routines, item sorting, the Chronicle, and the menus all across) Status: READY
Refs: design/06 (Tactics, Routines), design/09 (The Menu), `src/ui/dom/menu.ts` and the tab files beside it, `src/ui/menu/*Model.ts`

Goal: each tab says what matters first, and the common job on it takes one or two taps.

Faults found first:

- Tactics: rules did nothing while Tactics Assist was off, and nothing on the panel said so. Saving a rule stopped the Patrol it was written for.
- Routines: a clerk at the stall used up a place at work. "Pay a week" was refused without a word while any paid days were left. No button put a companion to work. An enlisted companion could also be called out to travel.
- Bag: "Newest" sorted by slot, not by age. Map: Ironvale had no named places.

Scope:

- Tactics: the switch and one line of state come first, with a button that turns it on. Changes keep themselves. Two ready-made sets. A rule that cannot fire says why. In a fight the HUD says when the set takes over, what it does, and why it stands down.
- Routines: workers who need something come first, each with its fix. Wages top up to the most days ahead and name their price. Companions can be put to work and sent back. A job with one place that fits starts in one tap.
- Character: a tap on a gear slot opens its sheet: what is worn, what in the bag fits, how each compares, Wear and Take off. "Wear best" fills every slot with the best of the kind in use.
- Bag: grouped by kind, a count on each filter, Tidy (joins stacks and lays the bag out), a mark on plain upgrades, Keep. Sorts: kind, name, tier, quality, value, count.
- Skills: the four action buttons of the loadout at the top, each a tap away from its technique. Trials that wait are named. Skills by family, by rank, or by how near the next point is.
- Map: names on the picture, a tap on a mark opens its card, a tap on any spot tags it. Eight ready-made tags with their own marks. Kinds switch on and off. "Point me there" puts an arrow on the minimap until the player arrives.
- Chronicle: pages with counts. A request is one line that says what to do next; its sheet has the asker's words, the steps, Pin, Show on map and Give up. Recipes that can be made now come first.
- System: settings in three groups (Screen, Controls, Sound and offline play), ahead of the calendar.

Out of scope: new sprites, combat numbers, prices, wages, the Social tab.

Save: none. How a tab is arranged, and the place pointed to, are kept with the device's settings.

Acceptance: a test for each fault. Tidy neither makes, loses nor changes an item, and each loadout still finds its weapon. "Wear best" never swaps the kind of weapon in hand. No two names on the map overlap. Every button is at least 44px. `npm run verify` passes.

### POW-M8-30 Playtest of Dec 24: full crews, people met, the guard, lessons, Show on map

Size: L Depends: POW-M4-08, POW-M6-09, POW-M8-10, POW-M8-29 (owner playtest 2026-12-23 22:39 UTC: "6 rats need to be defeated, only two spawn, we might need to add more", "add a chronicle list for the NPCs met", "the NPC near the training dummy should be moved near the fence entrance", "Trainers for skills with cap and at a cost", "'Show on map' for quest markers") Status: READY
Refs: design/02 (Dungeons, Secrets and discovery), design/03 (Mastery ranks and Trials), design/09 (HUD, The Menu), `src/sim/systems/spawner.ts`, `src/sim/trainers.ts`, `src/ui/menu/questMarks.ts`, `src/ui/menu/peopleModel.ts`

Goal: each request can be finished in the place it points to, and the player can find who and what it needs.

Faults found first:

- A dungeon pack that comes back daily sent its creatures one at a time, 20 seconds apart. Beating the first left the pack empty, and an empty pack counts as cleared until dawn. So the Inn Cellar gave two rats of six. Every pack in Dawnmeadow's dungeons did the same.
- "What Came Down the Pass" asks for a Rimeback, and no Rimeback stood anywhere in Ironvale.
- Show on map appeared on 39 of 168 requests.
- Loading a save dropped the hearts of anyone whose region was not loaded at that moment.

Scope:

- A daily pack arrives whole, and none of it comes back until the next dawn.
- A Rimeback on Ironvale's high pass, one a day.
- Guard Orla stands inside the opening of the yard's fence, clear of the training dummy.
- Chronicle, People: everyone the player has met, by region, with portrait, work and hearts. A page for each: where they are now, their shop, what they teach, their requests, what the next heart gives, Show on map. It reads what saves already keep, so a character from before this ticket has a list at once. Nobody is listed or counted before they are met.
- Lessons: whoever sets a skill's Trials teaches that skill for coin, one point a lesson, and never past a Trial that has not been passed (owner decision 2026-12-23: "Stop at each Trial"). At the last point before one, the lesson fills the bar and the Trial gives the point. Prices and the highest point taught are in `src/content/balance/trainers.ts`.
- Show on map on every request, Trial and person met. For a hunt it is the ground nearest the asker where the creature is met, uncovered or not, and the fog stays as it is. When the thing itself is meant to be searched for, it is the person who asked. A tap on the pinned request shows the way on the map, or opens its page when there is none to show here.

Out of scope: teachers who are not Trial givers, a place for Saltreach's Kelp Lurker, other changes to creature numbers.

Save: none. Lesson coin is a new kind of spending in the ledger, and the integrity check allows exactly the experience that coin can buy.

Acceptance: a test that a daily pack is whole at dawn and stays beaten that day. A test that every defeat request has enough of its creature in the world. A test that every request has a mark or says why not. A lesson never passes a Trial, never gives more experience than it charges for, and leaves an honest save intact. `npm run verify` passes.

### POW-M8-31 Second playtest of Dec 24: picks for ore, the land on the map, icon tabs, where a request gets done

Size: L Depends: POW-M4-06, POW-M8-29, POW-M8-30 (owner playtest 2026-12-24 04:04 UTC: "Ores must need a pickaxe or a pick, can still be gathered even without the tool", "Map shows dungeon maps, it should only be the ones outside the dungeon, those areas are for reference only when Whole map is shown", "Use tabs and icons within the menu as applicable to make it cleaner instead of text", "Show on map shows the quest givers not the place where the quest can be completed") Status: READY
Refs: design/05 (Gathering), design/09 (The Menu), `src/sim/gathering.ts`, `src/ui/menu/mapGround.ts`, `src/ui/menu/questMarks.ts`, `src/content/world/requestSpots.ts`, `src/ui/dom/parts/strip.ts`, `src/content/ui/icons.ts`

Goal: the map and the Menu show what the player needs next, and nothing in the way of it.

Scope:

- Every vein, seam, vent and cutting needs a pick, as every tree already needs an axe. "You need a pick for this. A smith sells them." Tobin's first request pays a copper pick, so nobody is stuck without coin. The gather hint does not show at a spot the player has no tool for. The bake fails on a mining or logging spot that asks for no tool.
- The map and the minimap show the open land. Where the land ends is read from the registry of rooms, so new dungeons are off the map without a rule of their own. Whole map switches the dungeon areas on, for reference. Inside a dungeon the Map shows the rooms entered so far, as it does a mine level.
- Show on map leads to where the next step of a request or Trial gets done, and to the asker once only the hand-in is left. A thing to be found gets a circle to search (owner, 2026-12-24: "area works instead of exact location"). The world bake writes where each kind of plant, vein and station stands beside where creatures are met.
- Icon tabs in every Menu tab, icons on its buttons, and the map's controls on its corners. An icon alone always has a name and a tooltip.

Out of scope: iron axes for ash trees, new marks for the open-world secrets (owner, 2026-12-24: no added clues), menus outside the Menu sheet.

Save: none. The open page of each tab is a device setting.

Acceptance: a test that bare hands get nothing from any mining spot and that a new character can earn a pick. A test that no dungeon, mine or house room is on the map unless Whole map is on. A test that every request and Trial leads to a place, a region or "anywhere", and that only the steps done with the asker end there. A test that every control in the Menu has a name and every icon alone has a tooltip, and a browser check that each is at least 44 px on every page. `npm run verify` passes.

### POW-M8-34 Playtest of Dec 25: the crafting screens and a minigame for each station

Size: L Depends: POW-M3-07, POW-M3-14, POW-M8-31 (owner playtest 2026-12-25 09:19 UTC: "Any improvement on the crafting UI and crafting minigame for all disciplines") Status: READY
Refs: design/05 (Crafting), design/09 (Action meter, Crafting station), design/11 (Crafting), `src/sim/crafting.ts`, `src/sim/craftSteps.ts`, `src/content/items/stepPlans.ts`, `src/render/craftStep.ts`, `src/ui/dom/stationPanel.ts`, `src/ui/menu/stationModel.ts`

Goal: a station shows what it can make and what it will be like, and working at one feels like that craft.

Faults found first:

- Nine stations shared four minigames. The anvil, the workbench and the tinker bench had the same bar with the same three notches. The oven, the great hearth and the alchemy table had the same hold. The loom and the rune stone each had one line that never changed.
- About 110 of the 506 recipes make a thing with no quality, so its minigame did nothing.
- One piece at a time, with nothing on what it would be, how likely each quality was or how the hand did.
- An enchant asked for a piece of gear, and the panel had no way to give one, so Craft did nothing and did not say why.
- A tap was judged when the finger lifted, not when it landed. The loom ran its full time after the seam was done.

Scope:

- A step for each station. Anvil: three blows as the hammer swings over a glow that moves. Workbench: hold to saw through the marked wood, three cuts. Tinker bench: tap when the part under the press fits the hole. Camp pot: each dish has its own beat, four to six stirs by tier. Oven: hold to bake and let go when it is done, each bake at its own heat. Great hearth: tap the bellows to keep the metal in the band. Alchemy table: hold and let go to follow a heat that moves twice. Loom: guide the needle along the seam of what is being sewn, and it ends when the needle gets there. Rune stone: watch the rune, then join its points in order, each enchant its own rune.
- The hand is still worth 0 to 30, so the odds of each quality are as they were.
- A thing with no quality has no step, only the time it takes.
- Make up to 20 at once. The step is played for the first piece and its hand counts for all. Each piece after it takes 80 ticks. Only the first can be a Masterwork. Walking off or taking a hit stops after the piece in hand, and what was not used stays in the bag.
- The panel: icon tabs (Recipes, Try, Repair), Show and Sort when there are seven recipes or more, what each needs and how many can be made. A recipe opens in place with what it is, how it compares with what is worn, and the odds with a flawless hand. An enchant asks which piece. How many and Craft stay at the foot, by the thumb. Afterwards the panel comes back as it was, with what was made and how the hand did.
- A press counts as the finger lands, anywhere on the screen. The stick and the buttons rest during a step.

Out of scope: new recipes, prices, XP, the quality rule, the rank 75 techniques of tier 7 and 8.

Save: none. A run of pieces is not saved. Loading in the middle of one leaves the rest unmade and its materials in the bag.

Acceptance: a test that a flawless hand gets 30 at every step and that not playing gets 0. A test that tapping or holding blindly never does well. A test that a run spends and makes exactly what the same number of single crafts would, and that only its first piece can be a Masterwork. A test that every recipe of the rhythm, bake, simmer, seam and rune steps can be played to the full. A browser check that every control on the sheet is at least 44 px. `npm run verify` passes.

### POW-M8-32 Third playtest of Dec 24: doors that take you through once

Size: M Depends: POW-M8-10, POW-M8-31 (owner playtest 2026-12-24 09:40 UTC: "if I move slightly I move to and from different locations. Can you fix the waypoints of going to and from the dungeons, making sure there is no looping animations of going in and out? Check all the waypoints and dungeons for this") Status: READY
Refs: design/02 (Travel, Dungeons), design/regions/01 section 7, `src/sim/doorstep.ts`, `src/sim/systems/fixtures.ts`, `src/sim/systems/lift.ts`, `src/content/world/dungeons/west.ts`

Goal: every way on in the world carries the player through once, and leaves them there.

Faults found first:

- A doorway works within 10 px of its middle, sets the avatar down 16 to 24 px from the way back, and worked again on the next tick. Three taps of the stick sent the avatar back through 636 of the world's 675 ways. A stick held on in the same direction went round and round through 96 of them, up to eight times a second.
- The yard where Dawnmeadow's three west routes meet had six ways in 14 by 5 tiles, three of them in the open with nothing drawn.
- The view blended the two ends of a passage as if the avatar had walked between them, so it swept across the map and faded in once for each room on the way.
- A crossing whose far region could not load (no network) stayed dead until the game was restarted.
- Whisperwood's landmark markers sat behind the Health bars on a phone with a notch.

Scope:

- After any arrival (a door, a ladder, a lift, a crossing, a Waystone, waking after a fall, a load) the ways close by are shut to the avatar and stop it like a wall. They open once it has walked 44 px clear, or when the stick, let go or turned round since, is held against one for 0.4 seconds. So a nudge or a held stick never goes back, and nobody is ever kept in.
- The west yard: the three ways in are arches in the north wall, each at the head of its own road, ten tiles from the gap it leads to.
- One cut and one fade for each passage.
- Landmark markers start below the bars and inside the phone's safe area.

Out of scope: creature numbers in Whisperwood, the look of the Root Walk's planks and the chat's hide button (owner, 2026-12-24: neither is the block).

Save: none. A load starts at the door it was saved by, with that door shut behind it.

Acceptance: a test that walks into every way of every region from every side, taps the stick all eight ways and then holds it, and is never sent back. A test that turning round goes back by every two way door. A test of the three routes from Dawnmeadow to Whisperwood and home. A new door is in these tests as soon as a region places it. `npm run verify` passes.

### POW-M8-33 Playtest of Dec 25: a plain road to Whisperwood

Size: M Depends: POW-M8-10, POW-M8-32 (owner playtest 2026-12-25 09:19 UTC: "It seems Tier 3 map is more accessible since it's in the southeast, can we change the access to Tier 2 map too? Let's make it simpler (a road path of sorts)") Status: READY
Refs: design/02 (Freedom of route), design/regions/01 section 7, design/regions/02 sections 5 and 7, `src/content/world/crossings.ts`, `src/content/world/regions/dawnmeadow/spec.ts`

Goal: a new character walks from Hearthford to Whisperwood by road, as they already can to Saltreach.

Fault found first: Saltreach is a walk along the coast road. Every way into Whisperwood needed a boss beaten, Athletics 25 or Stealth 15, and then a walled yard with three gaps.

Scope:

- The wood road: it leaves the Thornwall road west of Fernside, runs west over the rise and off the edge of the map, and joins the road to the Eaves on the far side.
- The road widens to five tiles at its end, with a crossing on each, so the end works wherever the player walks off it.
- A save made near the road's end before there was one gets the crossings too. A load used to place nothing in ground the save already held, so whatever a build added there stayed missing until the player had walked three chunks off and back.
- A sign at the fork, the west gate's sign, and the road's name on both maps once its ground is uncovered.
- Thornwall Pass, the Fernside climb, the badger tunnels and their yard stay as they are. The Hedge Warden still earns Edda's deed, Routines and its chest.

Out of scope: the coast road's end, creature numbers in Whisperwood, any clearing of the map (a list goes to the owner first).

Save: none. No tile a character could stand on became solid.

Acceptance: a test that a new character walks from the west gate to the Eaves and home in under a minute and a half to the border. A test that the road leads on from anywhere across its end. A check that no open tile of either region became solid. `npm run verify` passes.

### POW-M8-35 A cleaner land: no yard, straight cliffs, natural water

Size: M Depends: POW-M8-33 (owner playtest 2026-12-25 09:19 UTC: "For complications we can remove it from the major map if it isn't useful or just for visuals and redraw, and refine them given the whole map will be mostly complete"; owner 2026-12-25 09:53 UTC on the list of three changes: "Yes, merge, as long as this move makes the game more "open world"") Status: READY
Refs: design/02 (Freedom of route), design/regions/01 section 7, design/regions/02 sections 5 and 7, `src/content/world/dungeons/west.ts`, `src/content/world/regions/tidy.ts`, `tools/bake-world/fill/terrain.ts`

Goal: Dawnmeadow and Whisperwood keep what a player uses and lose what is only in the way.

Scope:

- The walled west yard comes off the map. Thornwall Pass, the Fernside climb and the badger tunnels each open straight into their own place in Whisperwood, both ways.
- The pass and the sett let a traveler back out without the Warden or the sneak, so nobody who comes in from the wood is shut in.
- Stray one-cell cliff boxes and notches are straightened. The cells by the Lark spring stay, because without them the Crown's cliff has a way up.
- Lakes, ponds and the coast get a natural edge in place of the 8-tile steps. Ground near a placed object or a stamp keeps its shape, so no dock, fishing spot or chest loses its bank.
- A save made before this is fitted to the new land on load: anyone standing where there is now water or rock (the character, companions, dropped goods, an Echo, a respawn point) is moved to the nearest open ground.

Out of scope: Saltreach, Ironvale, Frostspine and the Sunken Mire; the borders of Frostspine and the Glass Desert; a crossing with no pause between regions.

Save: no change of shape. Fitted on load by `fitLand` in `src/sim/world/landRepair.ts`.

Acceptance: tests that each old way opens into Whisperwood and back. A test that a save made on every spot that closed loads onto open ground that is not cut off. A check that no placed object, chest or Waystone was lost or cut off. `npm run verify` passes.

### POW-M8-36 Open borders: Frostspine for everyone, and no yard that shuts you in

Size: S Depends: POW-M8-35, POW-M9-05 (owner 2026-12-25 10:55 UTC: "The loading screen is okay as long as we're not restricting the player of wandering around the different maps"; 11:09 UTC on the two borders left: "Build both") Status: READY
Refs: design/02 (Freedom of route), design/regions/04 section 7, design/regions/06 sections 3, 5 and 7, `src/content/world/crossings.ts`

Goal: a new character can wander into every live region and out again.

Fault found first: every border was open but two. Frostspine asked for the Gatekeeper, Athletics 40 or Delving 30. And the Wyrmstair, walked down from Ironvale before Old Coil fell, ended in a walled yard with its way back shut too: only paid travel by the map led out.

Scope:

- The last pitch of the ice chimney comes out, so the crack beside the Highgate is a plain walk up to Frostspine's pasture.
- No crossing is ever shut. The Wyrmstair's top leads back up to Ironvale. Old Coil still guards the yard's gates from Saltreach's side.
- The Gatekeeper, the deep rail line's Delving 30 and the goat path's ledges stay as they are.

Out of scope: any road or sign in Ironvale, creature strength, the Glass Desert and the Crown (their plans follow the same rule).

Save: none. A saved ice pitch is taken away on load, as any piece no build knows.

Acceptance: a test that a new character reaches every region with no door, climb, boss or skill, and gets home again from wherever any crossing lands. A walk down the Wyrmstair before Old Coil and back up. `npm run verify` passes.

### POW-M8-37 No icons at the edge of the screen in Whisperwood

Size: S Depends: POW-M8-02 (owner 2026-12-25 14:05 UTC: "Why do I see tile icons floating in Whisperwood?"; 14:09 UTC on the three choices: "Turn them off") Status: READY
Refs: design/regions/02 section 3, `src/render/edgeMarker.ts`

Goal: nothing on the screen in Whisperwood looks like a stray tile.

Found first: the icons were the landmark markers of POW-M8-02 part B. Two showed nearly everywhere in the wood, with no name, and since POW-M8-32 they start below the bars, so they read as tiles over the grass.

Scope:

- Whisperwood's six landmarks no longer show an icon at the screen's edge. Their icons leave the atlas.
- The landmarks themselves, their night lights and their names on the map stay.

Out of scope: the caravan's smoke at the edge of the screen in the Glass Desert (POW-M9-06), the only sign of a town that moves.

Save: none.

Acceptance: a test that no Whisperwood landmark has an edge icon. The marker's place on the screen is still tested for the camp. `npm run verify` passes.

### POW-M8-38 A keep where the Fernside climb was, and messages that stay on the screen

Size: M Depends: POW-M8-35 (owner 2026-12-26 00:34 UTC: "what is the purpose of the pillars on the left? It's locked by a skill check but I don't see anything worth it there [...] If not, we can remove and redraw it for some other things"; 00:37 UTC on the two choices: "1, ruined keep") Status: READY
Refs: design/regions/01 sections 7 and 8, design/09 Messages, `src/content/world/stamps/dawnmeadow.ts`, `src/ui/messages/floaters.ts`

Goal: the pillars north of the Thornwall road are a place worth walking to, with nothing in the way.

Scope:

- The Fernside climb comes out whole: its pillars, its six rows of ledges, its two bedrolls, and the crossing at its top with the arch at the other end. The trail that led from that arch in Whisperwood now leads to a small camp with a bedroll.
- Thornwall Keep stands in its place: a walled yard with the gate gone and one corner fallen in, a broken tower, briar over the east side, two braziers that light the gate at night. A track runs up to it from the wood road's fork, and the fork's sign names it.
- In the yard: a bedroll, and the watch's standing orders on a post. They tell of the peaceful way with the Hedge Warden. They do not give the order of the bells.
- The tower's door leads to the keep's upper room, with no skill check. The room is furnished, and its lore slot (DM-F10, M10) stays.
- The room's chest is a new one, so it is shut for everybody, whoever opened the old one: a silver ring, 3 iron ingots and 80 coin (the old one held the ingots and the coin).
- Floaters (the short messages beside the avatar) go on in the next row where they would run off the screen, and are no longer cut at 24 characters. A technique's name or a number over somebody at the side of the screen is moved over so all of it shows.

Out of scope: the names over other players, which move with them. Anything in Thornwall Pass itself.

Kept: ledges climbed still count towards Cragfoot, and the Bell Wall in Thornwall Pass (Athletics 20) and the goat path have ledges to climb.

Save: no change of shape. `fitLand` takes away the climb's pieces and sets whoever stood there on open ground.

Acceptance: a test that a new character walks from the road into the keep and opens the chest. A test that a save made on any tile of the climb wakes on open ground, with one bedroll and a shut chest. A test that every Tactics message is whole on five screen sizes. `npm run verify` passes.
