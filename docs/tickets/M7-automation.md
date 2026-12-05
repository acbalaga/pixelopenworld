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

These stay DRAFT. POW-M7-18 refines them after the G7a verdict, with anything G7a changes.

### POW-M7-18 Refinement: Wave C to READY

Size: S Depends: Gate G7a Status: DRAFT (design authority)

Goal: READY specs for M7-05, M7-06 and M7-17 with what G7a taught.
Acceptance: owner approves.

### POW-M7-05 Tactics engine and editor

Size: L Depends: M7-18 Status: DRAFT
Refs: design/06-automation (Tactics)

Goal: rule-based combat control.
Scope: condition and action vocabulary. Top-to-bottom evaluation. Rule slots from 3 to 10 and condition unlocks by skill ranks. Reaction delay that shrinks with Evasion and never reaches zero. Editor UI (DOM, large touch targets, drag to reorder). Assist toggle for normal play, interrupted by any input. Refused in dungeons and boss fights. A Tactics entry on the Routines tab.
Acceptance: evaluation order tests. A Tactics-driven avatar performs worse than scripted competent input by a stated margin in the fight sim. Editor usable one-handed (screenshots).

### POW-M7-06 Patrol

Size: M Depends: M7-05 Status: DRAFT
Refs: design/06-automation (Patrol)

Goal: auto-fight in zones you have truly cleared.
Scope: requirement checks (boss resolved, bestiary complete at 10 each, gear tier, saved Tactics). Online Patrol runs the real fights visibly. Offline Patrol is settled by formula from fight-sim-derived rates, through the M7-07 settlement. Common tables only. No risk. Integrity rules extended to Patrol gains.
Acceptance: Patrol unavailable until every requirement holds (test each). Online and offline yields agree within tolerance. Patrol gains bounded by the validator.

### POW-M7-17 Tuning pass and Gate G7

Size: M Depends: M7-06 Status: DRAFT
Refs: design/06-automation, design/09-ui-ux

Goal: a build to judge.
Scope: tuning pass using bot reports comparing manual and automated income and XP, Patrol included. `docs/ops/gate-g7.md` owner checklist (earn a Routine from scratch, leave overnight, Patrol a cleared zone, judge the return).
Acceptance: report shows automation below manual in every activity. Owner action: G7.
