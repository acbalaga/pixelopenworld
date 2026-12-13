# M7 Automation

**Result:** mastery earns Routines, Tactics, and Patrol. Coming back after time away feels like coming home to a full storehouse.

**Gate G7a (mid M7):** after Wave B, over three real days: does earning a Routine at rank 15 feel like a reward, and is the overnight return worth coming home to without beating play by hand?
**Gate G7:** does automation feel earned, and is the game still worth playing by hand?

Every executor on this milestone reads design/06-automation in full.

**Shape (D36, owner 2026-12-05).** Wave A (done): the M6 review fixes. Wave B: rates, Routines, workers, activities, settlement, integrity, the Routines tab, sleep that chooses hours, filtered storage, then Gate G7a. Wave C (after G7a): Tactics, Patrol, the tuning pass and Gate G7. Routines open at Apprentice (15) with the mastery tiers in design/06.

**Order of Wave B.** M7-13 first: its report sets the numbers M7-02 to M7-04 compute from. Then M7-02, M7-03, M7-04, M7-07 in that order. M7-08, M7-09 and M7-14 follow M7-07 and can run in parallel. M7-15 has no dependency and can run any time. M7-16 (the G7a sheet) is last.

**Numbers.** Every Wave B number lives in one new file, `src/content/balance/automation.ts` (`AUTOMATION`). Where a ticket gives a formula instead of a value, the executor computes the value from the M7-13 report, writes it into the file with a comment that names the report line, and shows the arithmetic in the PR. That is a computation, not a design decision. A value that breaks a stated bound is a Design Query.

---

## Wave A: M6 review findings (D33, D35)

The owner's M6 review play and an iPhone 13 tester found the Menu clunky on phones and oversized on desktops, and the start slow and blank. These three tickets come before the M7 refinement. Owner approved the shape on 2026-12-04: phones portrait only, three device classes, a staged splash with preload, one PR for the wave.

### POW-M7-10 Device class and the portrait lock

Size: S Depends: none Status: READY
Refs: design/09 (Device class and orientation), tech/01

Goal: the game knows whether it runs on a phone, a tablet or a desktop, and phones play upright.
Scope: `src/platform/device.ts`: a pure `classifyDevice(probe)` (primary pointer, hover, touch points, screen short side, `?device=` override) and a browser wrapper that stamps `data-device` and `data-orient` on `<html>` at boot and keeps `data-orient` current. Physical orientation from `screen.orientation`, falling back to the screen's width and height. On phones: `screen.orientation.lock('portrait')` where allowed (failure ignored), and an upright card (DOM, clear text from `UI_STRINGS`, pixel phone glyph drawn from data) over everything while a phone is sideways. The frame loop holds while the card shows, the same way it holds for a hidden tab. Threshold in `src/content/balance/ui.ts`.
Out of scope: changing controls per class; the manifest stays `orientation: any` because tablets rotate.
Acceptance: unit tests for every class rule and the override. e2e: an iPhone 13 profile in landscape shows the card and the loop holds (no ticks), back to portrait removes it; a desktop at 915x412 shows no card. An on-screen-keyboard-sized window on a phone shows no card.

### POW-M7-11 Menu layout pass

Size: M Depends: POW-M7-10 Status: READY
Refs: design/09 (UI unit, The Menu), docs/ops/m6-review.md

Goal: the Menu reads cleanly at every size from a 320 px phone to a 1440 px desktop.
Scope: a capped UI unit (`--ui-px`, 2 to 3 CSS px, `UI_BALANCE.layout`) that the Menu, sheets and the front end use instead of the canvas unit. Phone: one-row header (grip, square close button), safe-area tab bar, tab labels that fit. Desktop and a sideways tablet: the centered card with a dimmed backdrop, click-outside closes. An upright tablet: the phone's full sheet (owner, 2026-12-05). Tighter Row spacing for read-outs (calendar, stats). No change to tab order, tab content or the aria structure beyond the visible title.
Acceptance: a screenshot matrix (iPhone SE, iPhone 13, Pixel 5, iPad Mini both orientations, 1280x720, 1440x900) of the title and every tab, in the PR. e2e checks at each size: no tab label clips, no body scrolls sideways, the tab bar is inside the safe area and every tab is at least 44 px square, the card stays inside the window. Existing Menu e2e passes with its landscape case moved to a desktop and a tablet.

### POW-M7-12 Staged splash and parallel boot

Size: S Depends: none Status: READY
Refs: design/09 (Startup), docs/proposals/boot-budget.md, tech/04

Goal: from the first paint to the title the player sees progress, and the wait is shorter.
Scope: the shell splash becomes a pixel portal mark and a ten-cell bar driven by `pow:boot` events (code, saves, art, region, title). The shell adds preload hints for the atlas images and the sprite table. `startWorldDemo` reads the save, the art and the region index at once. The splash stays until the title is drawn and fades out. On a failed code fetch, a reload button. Shell JS stays under 20 KB gzip.
Acceptance: shell JS under budget (`check-bundle`). A measured cold start in the PR (time to title, before and after, dev and preview). e2e: the splash is up before the game code runs, the bar reaches full, the splash is gone once the title shows, no console errors.

### POW-M7-01 Refinement: M7 specs to READY

Size: M Depends: M6 complete Status: DONE in this planning PR (owner approves)

Goal: READY specs for Wave B, the M7 shape (D36), and the design/06 and design/03 changes for tiered Routines.
Acceptance: owner approves. Wave C is refined again after Gate G7a (POW-M7-18).

---

## Wave B: Routines (D36)

### POW-M7-13 Manual rates for the life loops

Size: M Depends: none Status: READY
Refs: design/06-automation (Yields, Mastery tiers), reports/sim-bot.md, tools/sim-bot, tools/endurance-bot/rates.ts

Goal: measured manual rates for every loop a Routine can run, so the Routine numbers come from play, not guesses.
Scope: new sim-bot policies in `tools/sim-bot/policies.ts`, each driving the real sim like the existing ones, with a `setup` that gives the bot the place and the rank the loop needs (no dev kit in the shipped build: setup writes state in the tool only):

- **mine** and **log**: a pick or an axe at the Stonecrop quarry nodes and a Dawnmeadow grove, selling what is gathered.
- **farm**: four leased plots at the reeve's field, one crop at a time through till, plant, water, harvest, replant, over three in-game days.
- **pens**: one pen with four hens, troughs filled and pets given each day, over three in-game days.
- **workshop**: a homestead workshop with an oven and a workbench, crafting one cooking recipe and one woodworking recipe from bought inputs.
- **stall**: a stall on market street stocked with dishes, the player standing in Hearthford, over one in-game day.
  For each policy, measure in units per real hour: output units, active ticks (ticks the avatar was doing the loop, not walking or waiting), and coin per hour at Brin's sell price. Run each at two skill points: 15 and 30 (setup sets the points; the Trial flags are set so XP does not bank). The existing fish and forage policies gain the same measures.
  Report: a new section "Manual rates" in `reports/sim-bot.md` with one table: loop, skill points, units per hour, active share, coin per hour, and the derived Routine values at 40%, 50% and 60% (units per hour and coin per hour). A second table, "Wage check": for each loop, coin per in-game day of an Apprentice Routine (40%, online) against the starting wage of 20. Also writes `reports/manual-rates.json` for M7-02 to M7-04 to read in their tests (not shipped).
  Out of scope: any change to the game. Any Routine code.
  Acceptance: `npm run sim-bot` produces both tables and the JSON. Every new policy's snapshots pass the integrity validator with zero flags. Each policy's units per hour at 30 points is at least its value at 15 (the bot reports a breach as a failure, not a warning). The PR lists every loop whose Apprentice Routine earns less than its wage per in-game day: those are Design Queries for the planning agent, not tuning the executor does.

### POW-M7-02 Routine framework, proof and measured rates

Size: L Depends: M7-13 Status: READY
Refs: design/06-automation (Requirements, Mastery tiers, Yields, What automation can never do), design/03 (Mastery ranks and Trials), tech/01, tech/02 (Ledger)

Goal: the core model of a worker repeating an activity, in pure sim, with one code path for online and offline.
Scope:

- **Activity keys.** `src/content/automation/activities.ts`: a typed table of every automatable activity: `gather:<nodeKind>`, `farm`, `pens`, `craft:<recipeId>`, `sell`. Each entry: skill, proof kind and count (gather 50 from this node kind, craft 20 of this recipe, harvest 10 of any crop for `farm`, collect 10 times from pens for `pens`, sell 20 items by hand at the stall for `sell`), place kind (`claim`, `homestead:plot`, `homestead:pen`, `homestead:workshop`, `stall`), and which worker kinds may run it. Validated at build time.
- **Proof.** A new saved section `automation` on `SimState` (`src/sim/automationState.ts`) holding `proof: Tally` by activity key. The existing systems count proof at the point of the manual result: `resolveGather` (by node kind), the harvest in `farming.ts`, the pen collect in `husbandry.ts`, a successful craft (read from `ledger.crafts`, no second count), a hand sale in `shop.ts`. Routine output never counts as proof.
- **Measured rate.** `src/sim/automation/rate.ts`: per activity key, the sim keeps windows of 5 real minutes (`AUTOMATION.rate.windowTicks`). A window records output units and active ticks. The measured rate is the mean units per hour of the best 3 of the last 12 windows that hold at least `minUnits` (3) units. Idle time lowers a window, and the best-3 rule drops it, so idling never drags the rate down. Stored as integers (units per 1000 hours) in the `automation` section. The rate never goes down from a slow session: a new window only replaces an older one when it is better or when the window is more than 12 old.
- **Tier.** `routineTier(state, who, activity)`: `null` below Apprentice, else the tier row from `AUTOMATION.tiers` (rate share, XP share, quality cap) for the skill's current rank. Read live, so a passed Trial improves running Routines.
- **Routine state.** `src/sim/automation/routine.ts`: a Routine is `{ worker, activity, place, since, banked }`. States: `running`, `waitingInputs`, `storageFull`, `unpaid`, `idleAtCap`, `noFuel`, `refused` (with a reason id, for example the region boss not settled). One function `advanceRoutine(state, routine, fromTick, toTick, efficiency)` moves it over any span: online steps call it with a short span and efficiency 1, offline settlement (M7-07) calls it with the whole gap and the offline efficiency. Output is `measuredRate * tierShare * span * efficiency`, with the fraction carried in `banked` so many short steps equal one long step exactly.
- **Inputs, wear, output.** Inputs come from the place's store, in whole units, before the output is made; a missing input stops the Routine at `waitingInputs`. Tool wear uses the existing durability rule at the tier's share. Output goes to the place's store; a full store stops at `storageFull`. Quality rolls one tier below the player's typical result (the median quality of the last 20 manual results for that activity, kept with the rate), capped by the tier. Output enters the ledger under a new source `routine` (`itemsMade.routine`, `coinEarned.routine`).
- **XP.** Routine XP is the tier's share of the manual XP for the same units, paid through the existing skill XP path so it banks at the next threshold. It cannot pass a Trial or cross a rank.
- **Never.** Routine output never makes a first discovery, Masterwork, a legendary, a boss drop, or a lore fragment: the output path takes a flag that the item and journal systems already honor for these, and a property test proves it.
  Numbers: `AUTOMATION.tiers` as in design/06 Mastery tiers. `rate.windowTicks` 9000, `rate.keep` 12, `rate.best` 3, `rate.minUnits` 3.
  Out of scope: workers (M7-03), places and claims (M7-04), settlement of a gap (M7-07), UI.
  Acceptance: unit tests for each requirement (rank below 15, missing proof, missing worker, missing place, region boss not settled) and each stop reason. `advanceRoutine` over one span of 8 hours equals 960 spans of 30 seconds, exactly. A test against `reports/manual-rates.json`: a bot-measured rate fed through the tier gives the report's derived values. The measured rate is unchanged by a session that adds 30 idle minutes. XP from a Routine banks at 15, 30 and 50 and never crosses them. A property test (1000 seeds): no Routine output is Masterwork or above the tier's cap, and none sets a first-discovery flag. Save schema bumps, with a migration from the previous version (empty `automation` section) and a fixture test.

### POW-M7-03 Workers

Size: L Depends: M7-02 Status: READY
Refs: design/06-automation (Requirements: A worker), design/05-life-systems (Taming, Housing), design/09-ui-ux

Goal: hired hands, companions and golems, with slots, wages and fuel.
Scope:

- **Slots.** `workerSlots(state)`: 1 base, +1 for a homestead store at tier 2 or higher, +1 at Renown 30 in Dawnmeadow. Most 8 (`AUTOMATION.slots.max`), the rest come with Leadership and Paths in M8. A worker beyond the slots cannot be assigned; one already assigned keeps working if a slot is lost (for example after a migration) until the player unassigns it.
- **Hired hands.** Edda (the reeve, the bell tower) hires hands: a new talk option, shown once the player has Renown 10 in Dawnmeadow. A hand has a name drawn from a new name table in `src/content/automation/hands.ts` (20 names, Dawnmeadow style, no Traveler or quest NPC name), a daily wage (`AUTOMATION.wage.hand`, starting value 20 coin per in-game day, checked against the M7-13 wage table), and can run any activity. Wages are paid ahead like the clerk (`clerkDaysAhead` rule, up to 7 days). An unpaid hand stops at `unpaid`. The existing clerk becomes a hand assigned to `sell`, with its own wage (`shop.clerkWage`, unchanged); the clerk's save data migrates into a worker.
- **Companions.** A tamed companion with the `gather` role can run `gather:*` Routines for its node kinds (the role's existing kinds). No wage; one favorite food per in-game day from the place's store, or it stops at `waitingInputs`. A companion on a Routine is not the active companion and does not follow the player.
- **Golems.** A golem is crafted at a tinker bench by recipe (Tinkering 15, a new recipe in `src/content/items`: 6 iron ingots, 2 quartz, 1 copper ingot). It runs `gather:<stone|ore|wood kinds>` and `craft:*` only. Fuel: 1 charcoal per 2 hours of work (`AUTOMATION.golem.fuelHours`), taken from the place's store; none left stops it at `noFuel`. A golem has no wage.
- **Upgrades.** Each worker has an upgrade level 0 to 2, bought from Edda (hands) or at the tinker bench (golems) or with a treat (companions). Each level adds 12.5 points of offline efficiency (50% to 75%) and, at Expert only, 10 points of output rate (60% to 80%). Costs in `AUTOMATION.upgrade`: 300 and 900 coin for hands, materials for golems (4 and 10 iron ingots), favorite food x10 and x30 for companions. Coin costs are ledger sinks.
- **Visible at the post.** When the player is within one chunk of a worker's place, the worker stands there and plays the animation for its Routine state: the activity's work animation for `running`, idle for `waitingInputs`, `idleAtCap` and `unpaid`, sitting for `noFuel` (golem slumped). Hands use generated doll parts from the existing doll pipeline; golems get a new sprite generated from data; companions use their own sprite.
  Out of scope: the claim mechanic and activity wiring (M7-04). Leadership as a requirement (D36: Leadership has no XP source yet). The Routines tab (M7-09); this ticket uses Edda's sheet and the tinker bench only.
  Acceptance: unit tests: each slot source, the slot cap, the wage paid ahead and the stop when unpaid, the companion feed stop, the golem fuel stop, each upgrade level's numbers. The clerk migration test loads an M6 fixture with a hired clerk and finds one hand on `sell` with the same days paid. e2e: a hand stands at a homestead workshop and plays the work animation, then the idle animation once its inputs run out (screenshot pair in the PR).

### POW-M7-04 Routine activities and claims

Size: L Depends: M7-03 Status: READY
Refs: design/06-automation (A place), design/05-life-systems, design/13-life-content

Goal: every automatable loop in Dawnmeadow is wired up, each at its place.
Scope:

- **Claims.** `src/content/world/claims.ts`: claimable gathering sites in Dawnmeadow, each a rectangle of region tiles around existing nodes: a mine shaft at the Stonecrop quarry, a grove of logging trees, a herb meadow, and the Reedmouth jetty (fishing). The executor picks the rectangles from the existing node placement and lists them in the PR; each must hold at least 3 nodes of one kind and avoid every place of interest. A claim is bought from Edda: 400 coin (ledger sink) and Renown 15, once, kept forever. A claim has a crate (`AUTOMATION.claim.crateSlots`, 20 slots) that is its store. Claimed nodes still work for the player by hand.
- **Gathering.** `gather:<kind>` at a claim: output is the node kind's own yields. A Routine never depletes nodes the player sees; it draws from the claim's abstract supply at the measured rate.
- **Farming.** `farm` at homestead plots: one worker tends up to `AUTOMATION.farm.plotsPerWorker` plots (computed from the M7-13 farm rate: the number of plots the bot kept going at the tier's share, rounded down, at least 2). It replants the last crop from seed in the store, waters on the crop clock, harvests when ripe into the store. Crops grow on their normal real-time rule (design/06 Offline gains): the worker only does the actions.
- **Husbandry.** `pens` at homestead pens: fills troughs from feed in the store, collects goods into the store, and pets at the tier's share of the hearts a player would give. Animals never take harm from a Routine.
- **Crafting.** `craft:<recipe>` at a homestead workshop holding the recipe's station: a queue of one recipe, inputs from the store.
- **Selling.** `sell` at the stall: the clerk hand sells stock through the existing demand-bound sales (`shop.ts`), unchanged.
- **Refused.** Every activity checks its region's boss is settled (`HOMESTEAD.bossFlag` for Dawnmeadow). Routines cannot run in dungeons, requests, chests, exploration or Trials: none of these are activities, and the table validation refuses a key that names one.
  Out of scope: claims outside Dawnmeadow (M8 adds its own with each region). New crops, animals or recipes.
  Acceptance: each activity runs for one simulated in-game day from a fixture with the right inputs, and its outputs, inputs used and stop reasons match the formula (one test per activity). A property test (1000 seeds, every activity): no output is a first, Masterwork, a legendary, a boss drop or a lore fragment. e2e: buy a claim, assign a companion, see the crate fill.

### POW-M7-07 Offline settlement and the welcome-back panel

Size: L Depends: M7-04, M2-04 Status: READY
Refs: design/06-automation (Offline gains, The welcome-back screen), tech/02-save-security (Trusted time)

Goal: correct, bounded gains for time away, presented as coming home to a full storehouse.
Scope:

- **Settlement.** `src/sim/settle/index.ts`: `settle(state, fromTrusted, toTrusted)`, pure and idempotent, keyed to `automation.settledAt` (trusted ms) in the save. It advances every Routine through `advanceRoutine` with the offline efficiency, then the existing crop, pen, shop and mail catch-up paths, in a fixed order. It returns a `SettleReport` (per worker: units, coin, XP, stop reason and when it stopped; crops ripened; animals' goods; sales; mail).
- **Cap.** 8 hours base (`AUTOMATION.offline.capHours`); a homestead store at tier 2 makes it 10, tier 3 makes it 12. Past the cap, Routines go `idleAtCap`. Crops and animals follow their own rules and are not capped.
- **Efficiency.** 50% base, up to 75% with worker upgrades (M7-03), per worker.
- **Clock.** A backwards clock yields zero for that interval and no penalty. One cap per sync: a gap that crosses a server sync point is settled as one gap, not two capped gaps (tech/02).
- **Welcome-back.** After 10 minutes or more away (`AUTOMATION.welcome.minMinutes`), one DOM panel: time away, one row per worker (what, how many, stop reason in plain words), crops ready, animal goods, shop sales, mail, Travelers online. One button: Collect all, which moves Routine output from the places' stores into the storehouse view and closes the panel. Text from `UI_STRINGS`, readable font (design/09 text rules). Under 10 minutes, settlement still runs and no panel shows.
  Out of scope: Patrol settlement (Wave C). The Routines tab (M7-09).
  Acceptance: unit tests for gaps of 5 minutes, 8 hours, 3 days and a backwards clock. Settling the same gap twice yields nothing the second time. Online play for 2 hours and an offline gap of 2 hours differ by the efficiency share only (within 1 unit). A 3-day gap stops at the cap. Screenshots of the panel on iPhone 13 and 1280x720 in the PR.

### POW-M7-08 Integrity rules for automation

Size: M Depends: M7-07, M2-02 Status: READY
Refs: tech/02-save-security (Integrity validator, Ledger), design/06-automation (Abuse limits)

Goal: the validator bounds automated gains by the Routines on record and the trusted time.
Scope: the save summary (`src/save/integrity/view.ts`) gains the Routine assignments, each activity's measured rate and tier, worker counts and upgrade levels, and `settledAt`. New rules in `src/save/integrity/ledgerRules.ts` and `bounds.ts`: `routine` output in the ledger is at most what the recorded Routines could make at the 80% ceiling over the trusted time since the first Routine, plus a margin (`AUTOMATION.integrity.margin`, 10%); a measured rate above `AUTOMATION.integrity.rateCeiling` for its activity (twice the M7-13 bot rate at 30 points) is flagged; worker count above the slots on record is flagged. Recorded sessions with heavy automation (from the M7-07 tests and a new endurance-bot run with three workers over 3 days) join the zero-flag suite.
Acceptance: legitimate automated sessions produce zero flags. An edited measured rate is flagged. Routine output edited up by 20% is flagged. An extra worker added by hand is flagged.

### POW-M7-09 The Routines tab

Size: M Depends: M7-07 Status: READY
Refs: design/06-automation (Interface), design/09-ui-ux (The Menu, UI unit)

Goal: three taps to assign a Routine, and one place to see every worker.
Scope: a Routines tab in the Menu, after the existing tabs (tab order otherwise unchanged), shown once the player has a worker. A card per worker: name, what, where, rate per hour, inputs left, status in plain words. Assign flow: worker, then activity (only those that pass every requirement; others listed greyed with the missing requirement in words), then place. The offline cap as a bar (time since last visit against the cap). Unassign and pay wages from the card. Uses the capped UI unit and the sheet rules from POW-M7-11.
Out of scope: Tactics entry (Wave C).
Acceptance: assign in three taps (e2e). A greyed activity names its missing requirement. Screenshots at iPhone SE, iPhone 13 and 1280x720. No tab label clips at 320 px (the M7-11 check extended to the new tab).

### POW-M7-14 Sleep that chooses hours

Size: M Depends: M7-07 Status: READY
Refs: design/06-automation (Offline gains), design/05-life-systems (Housing: Rested), tech/02 (Trusted time), D32

Goal: a player can go to bed for a chosen time, close the game, and wake to a full storehouse, with no time skip.
Scope: at any bed the player owns or rents (inn room, house, homestead), "Sleep" offers until dawn, 1, 4 or 8 hours. The avatar lies down, the world clock keeps real time, and a sleep card shows the wake time on the world clock and a Wake button. While asleep the game holds input and settles the sleeping span at the offline efficiency (asleep is away, so keeping the game open never pays more than closing it). Waking at or after the chosen time gives Rested at full strength; waking early gives Rested scaled by the share slept (`AUTOMATION.sleep`). Closing the game while asleep is normal: on return the welcome-back panel shows and the avatar wakes in the bed.
Out of scope: any time skip. The open-air sleep on the Character tab (unchanged).
Acceptance: unit tests: Rested strength by share slept; a sleeping span settles exactly like the same offline gap. e2e: sleep for 1 hour with `?tick=` moving the clock, see the welcome-back panel, wake Rested. No path makes the world clock run faster.

### POW-M7-15 Filtered storage

Size: M Depends: none Status: READY
Refs: design/05-life-systems (Housing), tech/02 (save compatibility), docs/tickets/M6-second-life.md (items parked from PR #213)

Goal: the pantry, the wardrobe and the seed box each keep their own things.
Scope: the `storage` component gains compartments: `general` (chests, the big chest, the storehouse), `pantry` (food and cooking ingredients), `wardrobe` (armor, cosmetic pieces), `seeds` (seed items). A compartment's filter is data in `src/content/furniture/pieces.ts` (`fn: 'storage', holds: <filter>`), read by the item category and tags already on items. Each placed piece adds its slots to its compartment. Putting an item away picks the first compartment that takes it, then `general`. The storage sheet shows one section per compartment the player owns.
Migration: the shared storage of an older save is split by the filters. An item no compartment can hold stays in `general`, even if `general` is over its slots; an over-full compartment lets items out but not in. Nothing is dropped.
Acceptance: save schema bump with a migration test from the previous fixture: every item is still there, by id, quality and quantity. Unit tests for each filter. e2e: food put away goes to the pantry, a seed to the seed box.

### POW-M7-16 Gate G7a play sheet

Size: S Depends: M7-07, M7-08, M7-09, M7-14 Status: READY
Refs: docs/ops/gate-g6a.md (shape), design/06-automation

Goal: a sheet for the owner's G7a check over three real days.
Scope: `docs/ops/gate-g7a.md`, in the shape of the G6a sheet: which build, a new character path to Apprentice in one skill (the fastest route the sim bot found, with time estimates), earning the first Routine, hiring a hand, claiming a site, sleeping 8 hours, and the questions to judge: does the rank 15 Routine feel earned, is the return worth coming home to, is it still below play by hand. Includes a comparison table from the sim bot: manual coin and XP per hour against Routine coin and XP per hour for each loop at each tier.
Acceptance: the comparison table shows every Routine below manual for its loop at every tier. Owner action: G7a.

---

## Wave C: Tactics and Patrol (after G7a)

**G7a verdict (D37, 2026-12-11): adjust.** The Routine at 15 felt earned, the assign flow was clear, and nothing on wages, claims or the cap felt wrong. A Routine stays below play by hand. The one finding is that coming home "feels cramped": the owner meant the room or house (2026-12-11), whose floors are 4 x 4 at the inn and 8 x 6 in a house. That is POW-M7-19. No tier, wage or cap changes.

**Order of Wave C.** M7-19 and M7-20 first (they have no dependency and close what G7a and Wave B left). M7-05, then M7-06, then M7-17 last. M7-15 (filtered storage, Wave B, still open) can land any time before M7-17.

**Numbers.** Every Wave C number goes in `src/content/balance/automation.ts`, under `AUTOMATION.tactics` and `AUTOMATION.patrol`. As in Wave B, where a ticket gives a formula the executor computes the value from the named report and shows the arithmetic in the PR. A value that breaks a stated bound is a Design Query.

### POW-M7-18 Refinement: Wave C to READY

Size: S Depends: Gate G7a Status: DONE in this planning PR (owner approves)

Goal: READY specs for M7-05, M7-06 and M7-17 with what G7a taught, and a ticket for each G7a finding.
Acceptance: owner approves.

### POW-M7-19 More room at home

Size: M Depends: none Status: READY
Refs: design/05-life-systems (Housing), design/13-life-content (sections 1 and 6), tech/02 (save compatibility), docs/ops/gate-g7a.md (Recorded verdict), docs/tickets/M6-second-life.md (POW-M6-07, POW-M6-13)

Goal: the inn room and the houses have room to live in and to furnish (G7a Q3: "The home feels cramped", owner 2026-12-11: the room or house, not the welcome-back panel).
Scope:

- **Bigger floors.** The inn room grows from 4 x 4 to 6 x 5 floor tiles. Each house grows from 8 x 6 to 9 x 7 (`HOUSING.interior`). Both fit the portrait view with their walls (8 and 11 tiles across against `MIN_LOGICAL` 180 px, 11 tiles), so the camera room never scrolls on a phone. The interior cells (16 tiles) already hold them.
- **Grow right and down.** Floors grow to the right and downward from their top left (`floorOrigin` stays), so every placed piece keeps its floor coordinates. Each door keeps its x in the bottom wall, which moves down with the floor. The outside door fixtures do not move.
- **Saves.** The door lane (`sim/home.ts`, the two floor tiles above the door) moves down one row, onto the old lane row and a new row, so no piece placed before can stand in it. No save schema change is needed. A test loads the previous fixture and checks that every placed piece is still valid (`whyNot` is null) at the same tile and rotation. If the work finds a case that needs a migration, it bumps the schema with a migration and a fixture test, and moves a piece only to the first free spot (`firstSpot`), never into the bag or away.
- **Data.** `src/content/world/interiors.ts` (`INN_ROOM`, `HOUSE_1`, `HOUSE_2`), `balance/housing.ts`, and the region bake (`npm run bake:world`) for the interior block.
- design/13 section 1 is updated by this planning PR (the room sizes).

Out of scope: a new room, a second floor, room upgrades for coin, the homestead (outdoors), the welcome-back panel.
Acceptance: unit tests: every interior fits its cell and the portrait view; the door lane is on the bottom two rows; a piece placed at the old size keeps its tile. e2e: walk into the inn room and a house on an iPhone 13 profile, the whole floor is in view, the door works both ways, and a piece placed before the change is where it was after loading a save made before the change. Screenshots of both rooms, before and after, furnished with the dev `furnishRoom(true)`.

### POW-M7-20 Wave B gaps

Size: S Depends: none Status: READY
Refs: design/06-automation (Interface), PR #232 (Follow-ups), docs/ops/gate-g7a.md (Known gaps)

Goal: the gaps Wave B listed are closed before Gate G7, so G7 judges the finished Routines.
Scope:

- **Offline cap bar** on the Routines tab (design/06 Interface): time since the last visit against the cap for the current store tier, in words and as a bar.
- **Join golem parts** from the Routines tab: a button on the empty worker slot when the three parts are in the bag and Tinkering is 15, sending the existing `golem` command. Greyed with the missing part or rank in words otherwise.
- **Browser e2e and screenshots** for the claim purchase and the Routines tab, which PR #232 did not run (the M7-04 and M7-09 e2e lines).
- **Endurance-bot integrity run** (M7-08 scope): three workers over 3 days, joined to the zero-flag suite.
- **Claim crate** (owner, Dec 11 2026: add to Wave B gaps): standing inside a bought claim, the Routines tab shows its crate with Put in and Take out, so a player can stock the tool, feed and fuel the Routines there need. A `work` command op `crate` moves one whole stack. The boot collection leaves tools, the golem's fuel and a working companion's food in the crate.

Out of scope: drawing workers at their posts and the sleeping pose (art, M12 polish list).
Acceptance: e2e for each bullet above. The endurance run shows zero flags in the PR.

### POW-M7-05 Tactics engine and editor

Size: L Depends: M7-18 Status: READY
Refs: design/06-automation (Tactics), design/04-combat, design/09-ui-ux (The Menu, UI unit), tools/fight-sim/harness.ts, reports/fight-sim.md

Goal: a short rule list that fights for the avatar, worse than a competent player by design.
Scope:

- **Vocabulary (data).** `src/content/automation/tactics.ts`. Conditions:

  | Id                 | Reads                                                         | Unlock                     |
  | ------------------ | ------------------------------------------------------------- | -------------------------- |
  | `selfHpBelow`      | own Health under a percent (10 to 90, step 10)                | start                      |
  | `selfStaBelow`     | own Stamina under a percent                                   | start                      |
  | `telegraphNear`    | a creature within 5 tiles is winding up a blow                | start                      |
  | `selfFocBelow`     | own Focus under a percent                                     | any arms or magic skill 15 |
  | `targetStatus`     | the locked target has a status (staggered, burning, wet, ...) | any arms or magic skill 15 |
  | `foesNear`         | at least N hostile creatures within 5 tiles (2 to 4)          | any arms or magic skill 15 |
  | `companionHpBelow` | the fighting companion's Health under a percent               | Taming 15                  |

  Actions: `attack` (lock the nearest hostile, close to reach, swing), `technique` (slot 1 to 4, aimed at the lock), `dodgeAway` (dodge sideways to the nearest blow's line), `eat` (the best food in the bag), `drink` (a Focus potion), `feedCompanion` (the existing `shareFood`), `backOff` (move away from the nearest hostile for 1 s). The last line of every set is a fixed ELSE `attack` that takes no slot.

- **Slots (data, `AUTOMATION.tactics.slots`).** 3 at start. +1 at rank 15, 30, 50 and 75 of the best arms or magic skill. +1 at Leadership 15, 30 and 50 (no source of Leadership XP yet, so data only until M8). Most 10. In Dawnmeadow a player can reach 4.
- **Engine.** `src/sim/tactics/`: `decide(state, who, set, memory) -> Command[]`, pure (sim rules), top to bottom, every tick. The first rule whose condition holds and whose action can be taken now (affordable, off cooldown, item in the bag) fires. A rule that cannot act is skipped. It issues the same commands a player's input does, so replays and saves need nothing new.
- **Reaction.** Conditions that read a creature (`telegraphNear`, `targetStatus`) see it `reactionTicks` late: `max(AUTOMATION.tactics.reaction.minTicks, baseTicks - floor(evasion / perRanks))`, starting at 9 ticks, 1 tick less per 10 ranks of Evasion, never under 3. A dodge is aimed at the last frames of the wind-up and lands off by a seeded error of up to `reactionTicks` ticks either way (seeded RNG in `memory`, so it replays).
- **Refused.** `decide` returns nothing in a dungeon room (`dungeonOfRoom`), and when the lock or any creature within 8 tiles carries a `boss` component.
- **Saved set.** One set per character in the save (`automation.tactics: { rules: Rule[] }`), set by a new command `{ type: 'tactics'; rules }` that the sim checks against slots and unlocks (a rule over the slots or a locked condition is refused whole). Save schema bump with a migration (empty set) and a fixture test.
- **Assist.** A toggle on the Tactics sheet and in System settings (device setting, default off). With it on and no player input this tick, `src/demo/world.ts` sends `decide`'s commands instead of the mapper's. Any input hands control back at once; assist resumes after `AUTOMATION.tactics.assistResumeTicks` (60, 2 s) with no input. Fights under assist give normal XP (it is an accessibility feature and fights worse than the player).
- **Editor.** A Tactics entry on the Routines tab, shown from the first combat skill awake (the tab itself shows from then on too, not only with a worker). DOM, on the capped UI unit: one row per rule, `IF <condition> <value> THEN <action> <slot>`, every control at least 44 px, a drag handle and up and down buttons on each row (one-handed), add and remove, the ELSE row fixed at the bottom. A locked condition is listed greyed with its unlock in words. Strings in `src/content/strings/tactics.ts`.

Out of scope: Tactics for companions' own choices (they keep their AI). More than one saved set. Patrol (M7-06).
Acceptance:

- Unit tests: evaluation order (first fit wins, unaffordable rules skipped, ELSE last); every unlock and slot count; a refused rule set; the reaction delay at Evasion 0, 30 and 90 (9, 6 and 3); no commands in a dungeon room or near a boss.
- Fight sim: a new `npm run fight-sim -- --tactics` mode drives the harness avatar with the default set (`eat` at Health 40, `dodgeAway` on `telegraphNear`, `technique` 1 when affordable for magic builds, ELSE `attack`) instead of the scripted policy. Over the tier 1 par cells against one common creature: the median time to kill is at least 10% longer and Health lost at least 20% more in total than the scripted policy, and the Tactics avatar falls in no more than 2% of fights. Both tables in `reports/fight-sim-tactics.md`. A margin that cannot be met with the delay rule above is a Design Query.
- e2e: build a three-rule set in the editor with one thumb's reach (a 390 px wide window, taps only), save it, reload, it is still there. Screenshots of the editor at iPhone SE, iPhone 13 and 1280x720.

### POW-M7-06 Patrol

Size: L Depends: M7-05 Status: READY
Refs: design/06-automation (Patrol, Yields, Offline gains), tech/02-save-security (Ledger, Integrity validator), src/content/world/regions/dawnmeadow/spec.ts (`zoneIdAtTile`), src/content/world/rosters.ts

Goal: the avatar fights for you in a zone you have truly cleared, open or closed, with no risk and only common loot.
Scope:

- **Zones.** A Patrol zone is a spawn zone (`zoneIdAtTile`: commons, millbrook_fields, hollow_downs, reedmouth, stonecrop, fernside, cairnmoor). Its creatures are its roster's day and night lists. Its tier is the region's.
- **Roles in content.** The creature roles in `tools/fight-sim/targets.ts` (critter, common, elite, miniboss, boss) move to `src/content/creatures/roles.ts` and the fight sim reads them from there. Patrol fights only critters and commons.
- **Requirements** (`src/sim/patrol/requirements.ts`, each with a reason in words):
  1. the region boss is settled (`bossSettled`);
  2. the zone's bestiary is complete: every creature on its roster killed 10 times by hand (`ledger.kills` less `automation.patrol.autoKills`, the kills made while Patrol drove the avatar);
  3. the worn main-hand weapon's tier is at or above the zone's tier (tier 1 has no armor in content, so armor does not count yet);
  4. a saved Tactics set.
- **Online Patrol.** Started from the Routines tab ("Patrol here") while standing in a qualifying zone. The avatar walks to the nearest critter or common of the zone (A\* in `src/sim/travelers/path.ts`, bounded), fights it with `decide`, picks up its drops, and goes on. It stops, with a line on the HUD saying why, on any player input, on leaving the zone, on Health under `AUTOMATION.patrol.stopHpPct` (25%) after the set's own eating, when the bag is full, at night if the roster has no night list, or when an elite, miniboss or boss comes within 8 tiles.
- **No risk.** While Patrol drives, a blow that would take the avatar under 1 Health leaves it at 1 and Patrol stops. The avatar never falls under Patrol.
- **Common loot only.** A Patrol kill rolls only the creature's drops with a chance of `AUTOMATION.patrol.commonChancePct` (15) or more. No first discovery, no lore fragment, no request or Trial progress, no deed. Patrol kills give no skill XP (design/06 Yields: coin and materials). They are recorded in `automation.patrol.autoKills`.
- **Offline Patrol.** Closing the game (or the tab) while Patrol runs keeps it running in the save (`automation.patrol.zone`). Settlement (`src/sim/settle`) advances it by formula, after Routines: kills an hour per zone from `reports/patrol-rates.json`, times the offline efficiency (50%, the base Routine figure; worker upgrades do not apply), inside the same cap as Routines. Each kill rolls the common drops with the seeded RNG. Food is not eaten offline and no risk applies. The welcome-back panel gains a **Patrol** section: zone, kills, goods.
- **Rates.** `tools/fight-sim` gains a `--patrol` run: the default Tactics set at par for the zone's tier against each roster creature, kills an hour = 3600 / (median Tactics time to kill + `AUTOMATION.patrol.walkSeconds`), weighted by the roster (day and night lists half each). `walkSeconds` is measured: online Patrol on the baked Dawnmeadow map for one in-game day per zone, mean seconds from one kill to the next lock, written with the rates to `reports/patrol-rates.json`.
- **Sleep and Patrol** do not run together: sleeping stops Patrol, and Patrol cannot start while asleep.
- **Integrity.** The save summary gains the Patrol zone, `autoKills` and the Patrol hours on record. New rules: Patrol loot in the ledger (source `patrol`) is at most the zone's rate over the trusted time Patrol ran, plus the 10% margin; an item outside the zone's common drops with source `patrol` is flagged.
- Save schema bump with a migration and a fixture test.

Out of scope: Patrol outside Dawnmeadow (each M8 region adds its zones to the rates run). Companions on Patrol (they follow as usual and fight on their own AI).
Acceptance:

- Unit tests: Patrol refused until every requirement holds, one test per requirement, each naming its reason; kills under Patrol do not count toward requirement 2; the stop rules; the 1 Health floor; drops under the common chance never roll.
- Online and offline agree: a headless online Patrol of 2 in-game hours in one zone, and the settlement formula for the same span at efficiency 100%, give kills and goods within 15% of each other.
- Settlement: an 8 hour gap of Patrol stops at the cap and settles once (twice yields nothing).
- Integrity: an honest 3 day Patrol save has zero flags; Patrol loot edited up 20% is flagged; a rare drop with source `patrol` is flagged.
- e2e: start Patrol in the commons with a fixture save that meets the requirements, watch two kills, press a direction and see it stop.

### POW-M7-17 Tuning pass and Gate G7

Size: M Depends: M7-06, M7-19, M7-20 Status: READY
Refs: design/06-automation, design/09-ui-ux, docs/ops/gate-g7a.md (shape), reports/manual-rates.json, reports/patrol-rates.json

Goal: a build to judge, and the evidence that automation stays below play by hand everywhere.
Scope:

- **Report.** `npm run automation-report` writes `reports/automation-vs-manual.md` from the existing reports: for every Routine loop at each tier and for Patrol in each Dawnmeadow zone, coin and XP an hour by hand against online and offline automation. Manual combat in a zone is the scripted fight-sim policy with the same `walkSeconds`.
- **Tuning.** A loop where automation is not below manual is brought below by changing its numbers in `balance/automation.ts` only, with the before and after in the PR. The crafting row G7a flagged as the strongest (flatbread) is checked again; the owner did not call it too strong (G7a Q4), so it stays unless the report shows it at or above manual.
- **Gate sheet.** `docs/ops/gate-g7.md`, in the shape of the G7a sheet: new character, earn a Routine from scratch, save a Tactics set and try assist, clear a zone's bestiary and Patrol it, leave the game overnight with a Routine and Patrol running, judge the welcome-back panel again (the G7a finding), and the questions: does automation feel earned, is the game still worth playing by hand, is Patrol worth its requirements. Includes the report's table and a Dev shortcuts section.

Out of scope: new content.
Acceptance: the report shows automation below manual in every activity, Patrol included, at every tier. Owner action: G7.

### POW-M7-21 Action button at the bottom center

Size: S Depends: POW-M7-17 Status: DONE (owner request at the G7 playtest, 2026-12-13)

Goal: the context button (gather, fish, talk, open) sits near the bottom center, above the chat lane, and shows only while there is something to use.
Acceptance: on every phone size in both schemes it overlaps no other button or message lane; while hidden it takes no touch, so the stick can start there; `npm run verify` passes.

### POW-M7-22 Action button under the avatar

Size: S Depends: POW-M7-21 Status: DONE (owner feedback on POW-M7-21, 2026-12-13: "put it slightly below where we put the minigames for gathering, etc., don't put it near the skills")

Goal: while shown, the context button sits on the avatar's column, a third up from the bottom (owner follow-up, 2026-12-13: hanging under the avatar blocked the alchemy and leatherwork minigames). That is clear of the minigames and away from the technique buttons. The bottom-center spot from POW-M7-21 stays as the fallback when the place is taken.
Acceptance: centered on the avatar's column with its center a third up from the bottom; it never touches another button or leaves the screen in either scheme; the touch layer answers where it is drawn; `npm run verify` passes.
