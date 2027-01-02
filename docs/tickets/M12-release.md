# M12 Release

**Result:** version 1.0 on the production URL.

No new features in this milestone. Anything that looks like a feature is a Design Query.

---

### POW-M12-01 Refinement: M12 specs to READY

Size: M Depends: M11 complete Status: DRAFT (design authority)

Goal: READY specs built from the accumulated follow-ups, known issues, and gate notes. A prioritized defect list.
Acceptance: owner approves.

### POW-M12-02 Accessibility pass

Size: L Depends: M12-01 Status: DRAFT
Refs: design/09-ui-ux (Accessibility)

Goal: every item in the accessibility section is true.
Scope: audit each line. Colorblind presets checked with simulation screenshots. Screen-reader walkthrough of all Menu and dialogue UI. Flash audit. Captions for meaningful sounds. The assist options of design/04-combat (longer telegraphs, auto-dodge on the first hit of a fight, slower enemies, stronger aim assist) do not exist yet: build them here, all off by default and none flagged (audit choice 6, owner decision 2026-12-23). Help text documents what is and is not accessible.
Acceptance: a checklist in the PR with evidence per item. Zero information conveyed by color alone (audit list).

### POW-M12-03 Balance pass

Size: L Depends: M12-01 Status: DRAFT
Refs: tech/04-quality (Balance workflow), design/10-content-budget

Goal: curves hold from hour 1 to hour 200.
Scope: full bot campaign. Reports for time-to-kill by tier, XP per hour per skill, coin per hour per activity, automation against manual, market stability, hours per region. Tuning in `content/balance/` only. Plausibility bounds re-derived from final numbers, zero-flag suite re-run.
Acceptance: before and after reports. Every target in design/04, design/06, and design/10 met or the deviation approved by the owner.

### POW-M12-23 Every skill worth finishing, every trade worth its coin

Size: L Depends: M12-03's tools, M11 Status: DONE
Refs: design/03 (Earning skill XP), design/04 (Death), design/05 (Economy), design/11, docs/ops/mechanics-audit-2027-01.md

Goal: owner, 2027-01-01: "Full public-ready audit ... and improvements on: game mechanics", with the player free to do anything. The audit is in `docs/ops/mechanics-audit-2027-01.md`, and this ticket builds its findings 1 to 7 and 10.
Skills: the hardest work a skill has goes on paying 80% of par, so 75 to 100 takes about 4 to 23 hours by skill and not 100 or more. Farming pays by days grown, tending pays the same at every rank, tablets pay a tenth of a point, and delving pays again every ten points. Mining, logging, crafts other than cooking, blocks, parries, dodges, healing, haggles, songs, sneaking and taming pay more.
Coin: passers-by at the player's stall and buyers at the market carry so much coin and no more, a market buyer takes part of a listing, and the market page says how many should sell. Shopkeepers from Saltreach on hold more, and every purse fills in about half an hour.
Falling: an Echo is at most 2,500 coin.
Kept: every item's value, every recipe, every combat number, and the save's shape (schema 81). Saves from before are paid by the new rules from where they stand, and a first visit already paid is not paid twice at the same rank band.
Acceptance: `skillPacing`, `shopPurses`, and the cases marked POW-M12-23 in `market`, `shop`, `combat` and `ironvaleAssay`. Recorded sessions are not flagged.
Follow-ups: the audit's list for later.

### POW-M12-04 Performance pass

Size: L Depends: M12-01 Status: DRAFT
Refs: tech/04-quality (budgets)

Goal: every budget met on the device matrix.
Scope: profile worst scenes (Port Brine market day, field raid, storm, festival, deep frontier). Fix hot paths. Boot size and first-playable time. Battery check. 30 fps cap option verified. 120 Hz verified.
Acceptance: budget table with measured numbers per device class.

### POW-M12-05 First hour polish

Size: M Depends: M12-01 Status: DRAFT
Refs: design/01-experience (The first hour)

Goal: the first hour matches its beat table.
Scope: timing and pacing of the opening against the table. Hint wording. The first Traveler encounter. The first odd thing. Remove any modal the player did not open.
Acceptance: three fresh-profile recorded runs hit each beat inside its window.

### POW-M12-06 Audio pass

Size: M Depends: M12-01 Status: DRAFT
Refs: tech/03-asset-pipeline (Audio)

Goal: complete, mixed, pleasant on a phone speaker.
Scope: coverage audit (every event that should sound does). Mix levels across buses. Loop seams. Day and night variations for all regions. Ducking. Repetition fatigue check on the most frequent effects.
Acceptance: coverage list with zero gaps. Track list matches the budget in design/10.

### POW-M12-07 Art consistency pass

Size: L Depends: M12-01 Status: DRAFT
Refs: tech/03-asset-pipeline (Art bible)

Goal: it looks like one game.
Scope: review every contact sheet against the art bible. Redraw outliers (owner supplies a list at the M12-01 review, plus executor findings). Silhouette collisions resolved. UI icon set unified. App icon and splash final.
Acceptance: before and after sheets for every redrawn asset. Owner sign-off.

### POW-M12-07A Storybook shading pass

Size: L Depends: M12-07 Status: DONE
Refs: tech/03-asset-pipeline (Storybook shading), MASTER_PLAN D38

Goal: the finished art gets the storybook shading the owner chose (D38), with no sprite redrawn.
Scope: the six changes in tech/03 (Storybook shading): baked cast shadows per object, colored outlines done in the bake, about 16 new palette entries, taking the palette from 48 to about 64 colors (swatch sheet for owner approval first, since the palette changes only by planning PR; the palette count asserted in `tests/unit/assets.test.ts` moves with it), the warm and cool adjustment folded into the existing frame grade, ambient shade at water edges, and the wood and parchment HUD frames. Art bible rule 2 is updated in the same PR. Runs on the art as POW-M12-07 leaves it.
Acceptance: before and after contact sheets for every atlas, and phone screenshots of the reference scene plus one scene per region at day and night. Silhouettes still read at 1x (rule 5). The performance budget table from POW-M12-04 still holds with shadows on, measured with a full Hearthford crowd. Owner sign-off on a preview build.

### POW-M12-07B Lit dusk layer (optional)

Size: M Depends: M12-07A, owner yes Status: DRAFT
Refs: tech/03-asset-pipeline (Storybook shading), tech/04-quality (budgets)

Goal: nights, caves and towns get warm lamp light and glow on top of the storybook look.
Scope: extend the existing light pools with glow on bright things and darker corners, applied only at night, in caves and in towns, and off in daylight. A setting turns it off. Starts only if the owner says yes at the M12-01 review.
Acceptance: frame time on the lowest device class in the matrix stays inside budget with the layer on in the busiest night scene. Before and after screenshots of a town at night and a cave. Owner sign-off.

### POW-M12-07C Front end redesign: loading, character select, character setup

Size: L Depends: M12-07A Status: DONE
Refs: design/09-ui-ux (Startup, Avatar setup), tech/03-asset-pipeline (Storybook shading), MASTER_PLAN D22, D34, D38

Goal: the first three screens a player sees look as good as the world behind them, in the storybook style (owner request, 2026-12-22).
Scope:

- **Loading screen (the shell splash, POW-M6-38).** Today: a small portal mark and ten grey cells on a flat dark background. Redraw it in the storybook look: the portal with warm light and a soft shadow on its stone, a slow two-frame shimmer (still with reduced motion), and the progress bar as a wood-framed row of cells that light up warm. Keep no text, the real stage-by-stage fill, the red failure state with Reload, and the shell JS budget (D34). Hand off to the title without a jump: the splash portal sits where the title portal will appear.
- **Character select (the title screen).** Today: the portal scene with the saved character beside it, the game sign, a status line ("Signed in as {name}. {time} played."), and Log In, Import, Delete character and update buttons. Show the saved character larger, standing on a patch of the ground where they last logged out, with its shadow, under the portal's light. Add a parchment card with handle, play time, last place and the save trust glyph. Make "Log In as {name}" the one main button and move Import, Delete character and the update check behind a smaller "more" control, so Delete never sits next to Log In. Keep the walk-into-the-gate connecting beat.
- **Character setup (the look editor, M4-19).** Today: one long scrolling page of rows, options shown as numbers (eyes 1 to 8), and the preview scrolls off screen while choosing. Keep the preview pinned at the top on the origin's ground with light and shadow, and turning with a drag. Show options as small pictures (each eye shape, brow, mouth and hair style drawn on a face or head crop), not numbers. Split the groups into pages (Body, Face, Hair, Clothes, Origin) with tabs in the thumb zone. Origin choices become illustrated cards with their vignette. Randomize stays one tap away on every page. The handle field and the Enter button come last. Everything stays cosmetic (D22).
- Panels, buttons and frames use the wood and parchment set from POW-M12-07A. Text follows the 09-ui-ux text rules.

Acceptance: a mockup of each screen approved by the owner at the M12-01 review before building. Before and after phone screenshots of all three screens at iPhone SE and iPhone 13 sizes, portrait. The shell JS budget holds (D34). Reduced motion respected. Every picture option has a screen reader label. Owner sign-off on a preview build.
Decided by the owner on 2026-12-22: character select keeps one character per device. No character slots, so saves do not change.

### POW-M12-11 A lighter first visit, smaller updates, Install on the title

Size: L Depends: M12-07C, M10 Status: DONE
Refs: tech/01-architecture (PWA), tech/04-quality (budgets), design/09-ui-ux (Startup, Title), src/platform/pwa/README.md

Goal: the game is a good installed app: quick to arrive, cheap to update, easy to install (owner request, 2026-12-28).
Scope:

- **Smaller updates.** An update copies the files that did not change from the version in use and fetches the rest. The build's stamp moves out of the code.
- **Lighter first visit.** The title and the first land need only their own code and art. The other lands follow for offline play, a file at a time, going on where they stopped.
- **Start menu.** Install on the title, with the steps on an iPhone and what happens to the save, and one line for a download under way.
- **Room.** The Menu and the sheets leave the start path, so the play-ready JS has room for M11. The budget is not raised.
- A save imported at the title starts in the land it was left in.

Out of scope: the save format, new art, anything else from M11 or M12.
Acceptance: a first visit reaches the title with none of the other lands' files asked for (e2e). A build with no code changes fetches no hashed file (e2e, unit). An install that lost a file does not activate, and its next try fetches only what is missing (unit). The version that was live before updates to this one with its save as it was. Everything Dawnmeadow draws is in the art its start waits for (unit). Play-ready JS at least 40 KB under budget. Install and its steps fit an iPhone SE. Owner check on his own phone, in the browser and installed.

### POW-M12-12 Every start fits its words

Size: S Depends: M4-19 Status: DONE
Refs: design/regions/01-dawnmeadow (Wake points), design/09-ui-ux (Avatar setup)

Goal: owner, 2026-12-29: "check the starting points of new characters and check if they are aligned", then his pick of 2026-12-30, "Words, spots and map". The check found every start safe and even, and twelve of the 22 pairings of an origin and a wake point with a first line that was not true there.
Words: four first lines are reworded, so that each is true at every point their origin draws from. Setup says that everyone starts near the first town.
Spots: Fog-born, Lamp-minder, Tinker's foundling, Herb-wife's charge and Far-shore born draw from points that suit them. The eight points stay where they are.
Map: a signpost by the shepherd's hut (W7), where no road or town is in view. A berry bush and a hare on the walk from the Lark bridge (W3), which passed nothing.
Kept: the save's shape, and every character already made (the point and the line are used once, when one is made). An origin's `ground` number, which nothing read, is gone.
Acceptance: `tests/unit/origins.test.ts`: the subsets, and every point used. `tests/sim/starts.test.ts`: the sign, the bush and the hare are within reach of a new character, come once into a save made before them, and nobody saved on their tiles is stuck.
Follow-ups: none of it has been tried on a phone.

### POW-M12-13 Clean and secure before the public version

Size: L Depends: M10 Status: DONE
Refs: tech/01-architecture, tech/02-save-security, ops/security-review.md

Goal: the code holds nothing left over, and nothing a stranger can use against a player (owner request, 2026-12-29).
Scope:

- **Closed to strangers.** Test options in the page address are out of a player's build. A backup file the game could not start on is refused before it replaces a save. CI runs pinned actions.
- **Left over.** Code, strings, styles and settings nothing uses go, the first demo's page among them. `src/demo` is `src/game`. Helpers copied from file to file become one. `tsc` fails on an unused local or parameter from here on.
- **Unchanged.** Play, looks, prices and the save format.

Out of scope: splitting `src/game/world.ts`, events nothing listens to yet, the origins and the wake code.
Acceptance: every save fixture still loads and imports. The baked art and worlds are byte for byte what they were. `check:prod` fails on a build that reads the page address. A file with an unknown land or look is refused (unit). `npm audit` finds nothing.

### POW-M12-14 The market, the mailbox and the mission board

Size: L Depends: POW-M8-28, POW-M9-31 Status: DONE
Refs: design/05-life-systems (Economy, Requests), design/07-simulated-mmo (Market, Mail), design/09-ui-ux

Goal: the three screens a player goes back to most take fewer taps and say what the player needs to decide (owner request, 2027-01-01).
Scope:

- **Market.** 567 goods are found by name, by tier, by what the player's jobs ask for, and on a list of watched prices kept with the settings. The list is drawn 40 rows at a time. Buying fills from the cheapest seller up. Selling lists every stack of a thing at once, offers three prices, and says how long the sale should take and what a shop here pays. My listings shows the time left, the coin waiting in the mail and the goods that came back, each to be taken there.
- **Mailbox.** One button takes everything. The sales of one thing on one day share a short row, apart from letters. Letters have their day, and the new ones a mark. Clear throws away what is read and taken; nothing unclaimed goes, and a friend's letter stays while their next one waits on it (`MAIL.gapDays`).
- **Board.** Each job has its picture and how much of it the bag holds. A job the bag can already fill is taken and handed in with one tap, and two or more jobs go in together. The board says how many jobs are in hand and when new ones go up, and stays where it was scrolled.
- **Mirage's board.** It may ask for dearer goods (`REQUEST_BALANCE.dearBoards`), so it no longer asks for the same one thing (quest audit, bug 24). Its pay stays under the cap the save check already uses.

- **The most that can be asked** (owner's choice, 2027-01-01). A listing, and plain market goods at a stall, ask at most `MARKET.askPct` of the item's average price over the 14 days shown, or of today's when that is lower. Buying goods and putting them back up at the top price made 5,800 to 17,000 coin an hour with 20,000 coin; now every such round loses. With the average alone, one world in twelve still paid after a change of season, so today's price counts too. What is already up at more stays up and can only come down, and the save check keeps its old, wider bounds, so no save is marked for it.
- **Wanted orders in every town** (owner's choice). The seven towns with a terminal each post three a day, seven on a market day, for goods up to their land's tier. Port Brine's are the ones it always had, and only its Hall takes the player's own. An order's key carries its town, in the same form as before.
- **Free price changes** (owner's choice). A listing is priced again where it stands, with no fee and its days running on.

Unchanged: the going prices, the fee, the cut, the chance of a sale, and the save format.
Out of scope: prices that differ by land (after caravans), boards for Ironvale and the Crown.
Acceptance: `tests/unit/market.test.ts`: the cap follows the lower price and never falls under the floor, buying and relisting loses, and a dearer listing from before is not flagged. `tests/unit/buyOrders.test.ts`: every town's orders, their keys and tiers. `tests/unit/marketSheets.test.ts`: the search, the cheapest first, a lot over several stacks costs what it says, the time shown is within a fifth of the time played out, take all pays once, clear keeps what is unclaimed, and the three sheets send what they should. The save checks pass after each.
Follow-ups: none of it has been tried on a phone.

### POW-M12-15 Recipes found by trying, and a press anywhere

Size: L Depends: M9-23, M8-34 Status: DONE
Refs: design/05-life-systems (Crafting), design/09-ui-ux (Action meters, Crafting station)

Goal: owner playtest, 2027-01-01: "When it comes to crafting mini games I liked the one that doesn't need the action button, pressing anywhere can start or act or execute the minigame", and "Crafting is now recipe-heavy not experiment-heavy, we can encourage experimenting but limit players on the kind of items they create in the workstation Tier the player is in...no need to buy a recipe as long as it can be experimented and it is in the workstation tier that can make it". On the sellers, the same day: "Keep selling recipes".
Trying: every recipe a station can make (`sim/benchReach.ts`, two tiers above its land, unchanged) is found by putting its things together there, and known from then on, runes and taught dishes among them. The Try tab no longer tells what a mix would be before it is tried. One past the bench says so and names the land. One that makes nothing stays in the bag whole, and says how near it came (`sim/tryOut.ts`). The list shows one thing of each recipe still to be found, how many go in and who sells it. A first try makes one. Recipes come from the table, so new ones at any station are found the same way.
Presses: gathering, a fishing bite, a hand held out to a creature and a song take a press anywhere, as the finger lands. Every craft step waits for the first press, up to eight seconds, and starts with it. A tap over the chat lines or the small map in the middle of one used to open them, and is now a press. The Menu and the Bag still open, and a finger on them is not a press.
Kept: the sellers, their prices and the coin already spent. Every recipe known. What a station can make, what things cost, their quality, and how each step is judged. The save's shape.
Changed with it: a failed mix leaves no slag, scraps or burnt mess, so compost takes an oak log where it took wood scraps, and the Path for failed crafts counts each wrong mix once. Sure Hand is no longer needed to save a wrong mix. A request or Trial that needs a recipe not known points to a bench that can make it, or to its seller where the land has none.
Integrity: no new rule. A recipe found is a craft in the ledger like any other.
Acceptance: `tests/unit/experimenting.test.ts`: recipes of every craft and tier are found by making them, and a rune; a bench refuses what is past it; a wrong mix takes nothing; each hint, and that none names the thing; every step waits and starts on a press. `tests/unit/stepPointer.test.ts`: the presses. `tests/unit/honestPurchases.test.ts`: recipes found, bought and failed leave a save sealed. `tests/e2e/stationSheet.spec.ts` and `actionMeter.spec.ts`: both at phone size.
Follow-ups: none of it has been tried on a phone.
Fixed after it (owner playtest, 2027-01-01: "The enchanting minigame is broken, i dont see anything to follow"): the rune used to draw itself once and fade before it was joined. With the step waiting for its first press, its clock stood still until that press, which also joined the first point and hid the rune, so it never showed at all. Now the whole rune stays on the stone, a light runs along it until the first press, and the next point is always lit. It is followed and no longer remembered. What it is worth is unchanged.

### POW-M12-16 Every land lived in

Size: L Depends: M10 Status: DONE
Refs: design/07, design/12 (sections 3.1 and 3.2), tech/04-quality (budgets)

Goal: owner, 2027-01-01: "Improve busy-ness of the maps. It seems that most of the NPC players are at Dawnmeadow, spread the population and activity in various places."
Found: 37% of the days of Travelers from the other lands were sent to Dawnmeadow, and about half of the Travelers on a road stood still, because the path search could not see past the ground around the player.
Spread: fewer days away from home, in lands that suit their level, and more sessions kept. Dawnmeadow keeps about 20 of an evening. Each other land has 5 to 8 (it had 2 or 3).
On the roads: 37 waysides over the eight lands, where Travelers hunt, gather, camp and rest. Trips follow the real roads, a player in the way is stepped around, and a Waystone trip ends at the stone.
Field raids: when no guild or group of friends forms, whoever is about joins.
Kept: the save's shape, the pace of world chat, the cap of 30 on screen. The Unwritten is left alone.
Acceptance: `tests/sim/busyLands.test.ts`: every way is open ground end to end, counts per land through a week, beginners stay in low lands, walkers keep walking, caps hold. The crowd's step costs no more than before.
Follow-ups: only Dawnmeadow and Ironvale have field raids. None of it has been tried on a phone.

### POW-M12-39 A lifted finger lets go

Size: S Depends: M12-15 Status: DONE
Refs: design/09-ui-ux (Action meters), docs/proposals/g6a-playtest-1.md

Goal: owner, 2027-01-02: "Woodwork minigame bug, the action is always pressed".
Found: a sheet that opens under a finger takes that finger's lift, and the page never hears of it (POW-M5-23, and the walk that never stopped at G6a). Walking up to a bench with one thumb and opening it with the other does that. Since POW-M12-15 the minigames count every finger by its own number, so one lost lift left a finger down until the page was loaded again, and no later press or release could clear it. The stick and the buttons were let go of when a sheet opened. These fingers were not. Before that ticket there was one yes or no, which the next release put right.
Fixed: the fingers of the minigames are let go of with the keys, the stick and the buttons: when a sheet opens, when the page loses focus and when it goes to the background. A finger that lands alone on the glass lets go of any still counted, so a lift lost any other way lasts until the next touch and no longer.
The same fault elsewhere: the saw, the flame and the oven are held, and so is a fish on the line, and all four read the same fingers. A step or a line loaded from a save with the hand down is now let go of, where it stayed down until the next press. The steps that are tapped or traced, the swings, the bite, the held out hand and the song count a finger as it lands, so a lost lift never pressed them.
Kept: how every step is judged, and the save's shape.
Acceptance: `tests/unit/heldPress.test.ts` plays the page's own listeners over the sim for the saw, the flame, the oven and the line: held while a finger is down and only then, a lift taken by a sheet, the background, a lift lost for no reason, two fingers, and a hand down in a loaded save. `tests/unit/stepPointer.test.ts`: a finger alone on the glass.
Follow-ups: the touch buttons keep a finger the same way between sheets, which shows only on a held Guard. Which event took the lift on the owner's phone is not known. Not tried on a phone.

### POW-M12-20 Accessories for every build

Size: L Depends: M9-22 Status: DONE
Refs: design/04-combat (Weapons, Statuses), design/09-ui-ux (Character tab, Crafting station)

Goal: owner, 2027-01-01: "More accessory options, maybe the trinket station comes here for better support on the player's development and build", then "Yes to all four" to the plan, and "Build the accessories on the same bench where the equipment can be broken down".
Scope:

- **Two slots.** Two accessories at once, never two of a kind: a second ring takes the place of the first, whichever slot is tapped. Save schema 79 adds the slot, empty, and works the pools out again, since a belt now gives Health.
- **Ten kinds, eight tiers.** Ring, belt and charm, and seven new ones: clasp, feather, thorn, bell, whistle, veil pin and loupe. 55 new items. Everything is made at the tinker bench, in a Trinkets tab. The seven belts and bands that were made at the loom and the anvil moved there, and the five first pieces nothing could make have a recipe.
- **Burning, bleeding and poison** grow with the weapon and the rank, as a blow does. Three poisons for a weapon.
- **Travelers** do not make or speak of the new pieces, as with the off-hand ones: most of them run to tier 8.
- **A gift that did nothing.** The Path gift that shows a boss's attack sooner was never read. Now it is.

Out of scope: a set bonus, a leather line for fighters, a collar for a companion.
Acceptance: `tests/sim/accessories.test.ts`: every kind at every tier, one mix each, the two slots, what each kind does, growing burns, poisons and the gift. `tests/unit/accessoryModel.test.ts`: the gear screen. `tests/unit/schema78.test.ts`: an older save. `npm run fight-sim -- --accessories` writes `reports/fight-sim-accessories.md`. All five balance checks pass.
Follow-ups: every number is a first guess until played. Not tried on a phone.

### POW-M12-22 Walls that hold what lives behind them

Size: S Depends: M8-22 Status: DONE
Refs: design/04-combat (Archetypes)

Goal: owner, 2027-01-01: "Creatures clip through dungeon walls especially birds, fix that please".
Found: a flyer, and a burrower under ground, met no tiles at all, indoors or out. In a run through every dungeon room, 27 of the 32 kinds of flyer and burrower there spent time inside walls, in 66 rooms. Creatures that appear at a random spot could also come up half inside one, and a companion that catches up could land in one.
Under a roof (`sim/roof.ts`): in a dungeon, a mine, a house and the rooms under the far lands, walls stop flyers and burrowers, whether they walk, lunge or are knocked back. They still cross water and drops. In the open nothing changed.
Also: a creature that appears in a wall's edge is stood clear of it, and that is its home. One that an older save holds inside a wall goes home. A companion that catches up beside a wall lands by the player.
Changed with it: a shy bird with a wall at its back turns and fights, as shy ground creatures always did.
Kept: every number, and the save's shape.
Acceptance: `tests/sim/dungeonWalls.test.ts`: flyers and burrowers against a wall, water, a pit and a shove; a saved one in a wall; spawns at a wall's edge; and every dungeon room that has a flyer or a burrower, with nothing in a wall.
Follow-ups: pictures are a little wider than bodies, so a wing tip can show over a wall's edge. Not tried on a phone.

### POW-M12-25 Lives and words

Size: L Depends: M12-16 Status: DONE
Refs: design/07, design/08 (Delivery rules), design/12 (sections 4.2, 4.6 and 4.7)

Goal: owner, 2027-01-01: "improvements on: [...] quests (base and secret) - lore - "immersion" of the player to treat the game as they can do anything without the pressures of a story quest and show them the openness."
Found: `docs/ops/lives-and-words-audit-2027-01.md`, ranked. The first four lands' jobs read flat, nobody noticed a player who takes no jobs, and people the player was sent to hear out said nothing of it.

- **Jobs.** The words of all 161 jobs of the first four lands are new: the ask, the reminder, the answer, the log line and the thanks. Steps, counts, pay and ids are unchanged.
- **Hearing people out.** Whoever a job sends the player to now tells their side, once, before the usual talk (`content/people/spoken.ts`, and a `people/spoken.ts` in each land).
- **Noticed.** The same people remark on a Path earned, a house, a boat, and a name made with hardly a job taken (a new condition, `jobs`). Edda tells a newcomer that nothing here has to be done.
- **Travelers** remark on nine things that are nobody's errand: a Path, a tamed creature, a longer fish, a giant crop, a good song, a home, a boat, a night outdoors, a Masterwork. They can be asked "What is there to do?". A trigger that nothing set off is gone.
- **Rumors.** Six lands had none. Each has twelve now, about one in four wrong, and seven in ten told are about the land the player is in.
- **No shared lines.** Greetings, sayings and heart scenes that two people shared are their own, and no friend thanks the player for a thing they may not have done. Three Threads have new title heads, so that no two Threads share one.
- **A job mark** is no longer hidden when a person has something else to say first.

Out of scope: the found notes of Dawnmeadow while testers play (proposals in the report), the Unwritten, any number.
Kept: the save's shape. Said-once lines are flags, as heart scenes are.
Acceptance: `tests/unit/livesAndWords.test.ts`.
Follow-ups: request boards for Ironvale and the Crown. Not tried on a phone.

### POW-M12-30 A backup file that could shut the game

Size: S Depends: POW-M12-13 Status: DONE
Refs: tech/02-save-security, ops/security-review.md

Goal: no backup file, whoever made it, can keep the game from opening or freeze its page (found in the owner's public-ready audit, 2027-01-02).
Found: the import asked whether a land is in the game's list with `in`, which also says yes to the word `constructor`. A made-up file with that as its land replaced the save, and every start after it failed, Reload included. Two others froze the page before the import was confirmed: one that claims more things than could ever be counted, and one whose list of Travelers is only a length.
Scope: a land is one of the game's own (`platform/world/packs.ts`, `makers.ts`), on the import and on every start, so a device already shut out opens again. Those two files are refused at once (`deserializeState`). The save checks ask for boards, twists and far lands the same way.
Kept: the save format, and every honest save.
Acceptance: `tests/unit/importRefusal.test.ts` and `tests/unit/packLoader.test.ts`. 12,000 damaged saves, from today's schema and sixteen older ones, go through the import with no freeze and none that the title could not open.

### POW-M12-31 One look: ground, houses, icons and settings

Size: L Depends: M12-07A, M12-07C Status: DONE
Refs: design/09-ui-ux (Accessibility), tech/03-asset-pipeline (Storybook shading)

Goal: owner, 2027-01-01: "Full public-ready audit, deslop, and update" with "improvements on: UI and UX, game art".
Found, by effect times reach out of 25: every land ends in square steps (25); open ground shows its tile (20); names over people cover each other and run under buttons (16); starter icons that read as something else, a spear as a spoon, a skirt as a jar, bread as a gold bar (16); no volume sliders, which design/09 asks for (16); a house front is one panel laid again on every row (12); the "?" over a person cannot be read (12); Hearthford's well is eight barrels round one tile of water (12); a switch in System looks like a line of text (10).
Ground (`render/groundEdge.ts`, `render/groundPaint.ts`, `content/world/groundLook.ts`): where two grounds meet, each px goes to the nearer one, so corners round and the line wanders a little. An edge line, foam or a rim at water, a shaded bank, and wide soft patches of light and shade over open ground. Worked out once, when a chunk is painted. Boards, cave and dungeon floors, and ground whose squares are part of a puzzle keep them. What stops a walker is the tile, as before.
Houses (`content/world/facades.ts`, `sprites/gen/facades.ts`): the row under the roof has its shade and windows over the ones below, and a beam carries the upper floor. Picked when a chunk is drawn, so the map is the same.
Icons (`sprites/gen/gearShapes.ts`): spears, axes, hammers, wands, hoods, caps, skirts, rings, the wooden dagger, the wool cap and bread, at every tier. The marks over people are larger.
Names (`render/nameTags.ts`): the nearest people are named first, a name that would cover another waits, one at the edge of the screen stays whole, and titles show on people close by.
Hints: one is about the world and not the controls: nothing here has to be done.
Settings: volumes for music, effects, and menus and notices, each with a sample. Switches look like switches. Headings are one color. Icons on a shop's tabs.
Kept: the save's shape, collision, every number. Hearthford's well stands where the barrels were, one row shallower.
Acceptance: `tests/unit/ground-edge.test.ts`: a picture never more than five px from its tile, and the same px from either side of a border. `tests/unit/facades.test.ts`, `tests/unit/name-tags.test.ts`, `tests/unit/volumes.test.ts`, `tests/unit/theme.test.ts`.
Follow-ups: no ambience slider until there is ambience. Colorblind presets and captions stay with POW-M12-02. Not tried on a phone.

### POW-M12-32 True sizes

Size: L Depends: M12-31 Status: DONE
Refs: tech/03-asset-pipeline (True sizes)

Goal: owner, 2027-01-02: "the fountain is too small. Check other scaling of other items and art. Doesn't necessarily need to be 1:1 but at the very least big items are big, small items are small, big monsters are big, small monsters are small." Houses stay as they are.
Found, each picture set beside the player: a pony knee high, an ox and a bear under a person, golems to the waist, people-like foes the size of a child, a few bosses half as big as the body a blow could touch, wasps and sparrows as wide as a person, a cow the size of a hen, a fountain the size of a bucket, market stalls lower than who keeps them, lamps and signs to the chest, boats shorter than who sails them, a coin on the grass as big as a head, and a rider who hid the mount they stood in front of.
Creatures: 93 are drawn at their own size (`sprites/gen/creatureSizes.ts`). Bodies, reach and every number are as they were, so each fight is too. Health bars and marks follow the picture.
Towns: a new fountain in three towns, new market and spice stalls, taller signs, boards, lamps, bunting, targets and scarecrows (`sprites/gen/propSizes.ts`), with their light as high as their lamp. What a big piece covers is solid. Hearthford's fountain and well stand one tile further west. Whoever a save left under one is set beside it.
Animals in a pen: hens and rabbits smaller, sheep, goats, pigs and cows larger.
Boats: each half as long again, with the wake at the stern.
On the ground: coins, rings and hand goods are smaller than their icon (`render/dropIcons.ts`). Gear and tools keep theirs.
Riding: the rider sits on the mount, and the mount looks where the rider does.
Kept: the save's shape, every number, houses, icons in every menu, and all that stands past the edge (the owner is testing there).
Acceptance: `tests/unit/trueSizes.test.ts`: each land's creatures in order of size, no picture far over its body, towns, pens and boats against a person, what lies on the ground, and a save under each piece that grew.
Follow-ups: the sizes past the edge, after Gate G11. Not tried on a phone.

### POW-M12-33 The repository, ready for strangers

Size: L Depends: POW-M12-13, POW-M12-30 Status: IN PROGRESS
Refs: tech/01-architecture, tech/04-quality, ops/deploy.md

Goal: owner, 2027-01-01: "Full public-ready audit, deslop, and update of the code, README.md". Somebody who finds the repository can tell what it is, where it stands and what it spoils, and the code they open holds nothing left over.
Pages: README says what is in the game and where it stands today, warns about every place that spoils it, and credits the one thing in it that is not ours. The ticket table, the plan's index and the layout in tech/01 match what is there.
Address: `docs/ops/deploy.md` says how the game moves to another address without leaving a save behind, and `wrangler.jsonc` says out loud that the old one stays on.
Pictures: the square, the woods and the night street in the README are drawn again with the new ground and sizes.
Code: `startGame` was one function of some 4,000 lines. `src/game/world.ts` keeps the start and the loop, and each thing it used to do (drawing the ground, the people, the light, the controls, the notices, saving) has a file of its own beside it. Helpers that were written out in several places have one copy. Signals nothing listened to, types nothing used and a test result that was committed by accident are gone.
Test: the night storm frame test sets its pace by a clear day on the same machine, so a slow machine no longer fails it and a slow storm still does.
Speed: the curved edges and patches of light (POW-M12-31) made a chunk of ground about seven times the work to paint, so a slow machine could show one frame of 100 ms while crossing a region fast. The same picture now takes half the drawing calls and two thirds of the sums, and chunks have up to 4 ms of a light frame where they had 2.
Keys: two test keys from before the Menu are gone. R gave a random new look, on top of the second quick item it is for, and G wore the next gear.
Unchanged: play, looks, prices and the save format, but for those two keys. The ground was compared px by px in all eight lands, the Undercroft and the two test maps. Checked by running the game from before and after through the same 23 scenes and comparing every drawing call, page and state.

### POW-M12-34 The storybook band

Size: L Depends: M12-31 Status: DONE
Refs: tech/03-asset-pipeline (Audio), design/10-content-budget (Production volume)

Goal: owner, 2027-01-02, on the music: "The track themselves." Of three styles he heard, he picked "Storybook" (lute, flute, fiddle, hand drum), then "add the accompanying SFX while you're at it".
Found: 17 tracks of 6 to 17 seconds of plain tones, and nothing in the game played any of them. There were 23 effects: most creatures shared one growl, and most work, statuses, steps and menus had none.
The band: plucked, struck, blown and bowed instruments, hand drums and a small hall, all made from numbers in `content/audio/instruments.ts`. No recordings, no packages.
The tunes: 16 melodies written as phrases and chords (`content/audio/tunes.ts`). Each is set for the place it is heard in (`content/audio/tracks.ts`): 44 tracks of half a minute to 80 seconds. A land's day, night, town and fight share its melody.
Where: the title, each land by day and night, towns, homes and rooms, the sea, dungeons, fights, great foes and the fair. After two rounds the music rests for 50 s and the place is heard alone. It waits before it changes, so a step through a gate or a brush with one creature changes nothing. Dark rooms that listen are silent, and so is all that stands past the edge, until Gate G11.
The effects: 96 in the same hand: steps by ground, swings by weapon, casts by element, a call and a death for each kind of creature, statuses, each kind of work, coins, pages, doors, levels, menus.
Cost: a worker makes each tune and effect once as plain sound, so a frame only asks where the player is, four times a second. A tune takes half a second to two in the worker, comes over in pieces so no frame has to copy all of it, and about three are kept. Music set to zero makes nothing.
Kept: the save's shape, every number outside sound, the volume sliders, the cap of 16 voices, and the first visit's budget.
Acceptance: `tests/unit/music.test.ts`: every phrase fills its bars in its own scale and ends at home, no two melodies alike, every track in range and between 30 and 90 s, a loop whole and never clipped, instruments in tune, every effect heard and short, and what is heard where and when. `tests/unit/audio.test.ts`: nothing before the first tap, silence when hidden, fades, resume, mute, voices, and every sound the game names exists. `tests/e2e/devtools.spec.ts`: `/dev/audio` plays a track in a real browser.
Follow-ups: tech/03's Audio section still describes the old synth and tracker, for a planning change. Music past the edge, after Gate G11. Ambience (wind, water, birds) is not built. POW-M12-06 keeps its coverage check and a listen on a phone speaker. Not tried on a phone.

### POW-M12-38 Cards on paper

Size: S Depends: M12-35 Status: DONE
Refs: design/06-automation (The welcome-back screen), design/09-ui-ux

Goal: owner, 2027-01-02, with a picture of the welcome-back screen in black on dark blue: "Fix this notification, please".
Found: `.pow-sheet` only says where a sheet stands. Its paper, ink, frame, text size and touch come from `.pow-panel`, and three cards never had it: time away (since M7-07), sleep, and the road to another land. Four more drew a paper of their own, without the frame and wider than a phone, so their sides were cut off: a save recovered, a save brought in, deleting a character, and a browser that cannot keep a save. So was the export reminder. The empty square over the welcome-back screen was the folded chat's button, shown before it had a place.
Cards: all of them stand on the panel, with one rule for how (`.pow-pause`): in the middle, clear of the notch and the home bar. The one shown in sleep stays low. Time away has a row for each worker and each thing waiting, scrolls when it is long, and keeps Collect all in view.
Words: one of a thing reads as one. An item that ran out goes by its name.
Kept: what each card does and when, what Collect all moves, the save's shape (schema 83).
Acceptance: `tests/unit/noticeCards.test.ts`: no sheet in `src/ui` without the panel, each card opened, a row for each worker, and no chat button before it has a place. `tests/unit/welcomeBack.test.ts`: the words. `tests/e2e/device.spec.ts`: a long list at the largest text on a phone. Not tried on a phone.

### POW-M12-36 A drop stops you

Size: M Depends: M12-34 Status: DONE
Refs: tech/02-save-security

Goal: owner, 2027-01-02, with a picture of his character standing in the dark beside a stair: "I shouldn't suppose to stand on these kinds of cells it defeats the purpose of the stairs beside it".
Found: the step that cuts the baked rooms into chunks left out the layer a drop is drawn in, so all 49 rooms with one, in nine lands, had plain floor there (1,466 tiles). The tests walked rooms built another way, with the drops shut, so none of them saw it.
Drops: shut, as they were drawn to be. Nothing else in the baked world changed. No room had to be redrawn: every dungeon's walk, from its mouth to the end and out, was already made with the drops shut, and it is now checked that the rooms the game loads are those rooms.
Stairs: a climb ends in the middle of the tile past the stairs. It used to carry a climber two tiles from where they stood, which could leave them half over the edge. The Long Rope no longer takes anybody along the edge into the drop.
What falls: loot, and anything dropped or stolen that is let go over a drop, lands on the side the player is on.
Saves: schema 82. Travel is refused in a dungeon, so somebody who had walked over a drop could have been shut in behind it. A save made inside a dungeon that has a drop wakes at that dungeon's way in, once. So does a rest taken in one. What is opened, held, worn and learned stays as it was.
Acceptance: `tests/unit/dungeonDrops.test.ts`: every tile of every dungeon room in the baked chunks against the rooms the walks use, a walk, a dodge and a shove at an edge, climbs both ways from either side of the stairs, the Long Rope, what falls, and older saves on a drop, past one, resting past one and clear of any. `tests/sim/dungeonWalks.test.ts`: every dungeon to its end and out.
Not tried on a phone.

### POW-M12-35 A homestead you can plan, and workers you can follow

Size: L Depends: M12-33 Status: DONE
Refs: design/05-life-systems (Housing), design/06-automation (Workers), design/09-ui-ux (Map, Chronicle)

Goal: owner, 2027-01-02: "some items when built do not appear in the map, e.g. Waystone", "better way of planning out how the homestead or which items it should have", "Workers: claims, etc. aren't that clear from the get-go to maximize what they can do or have", "all improvements and quality of life features we can add", "deslop this section too".
Found: a homestead's Waystone had no name, so the map left it out and no trip there was offered. The map showed the homestead as one name and nothing on it, and no claim at all. On the land a storehouse was a chest, a stable a market stall and a pen two troughs; raising a building changed nothing to look at; workers and claims were never drawn. A build went on the tile faced, unseen until paid for, and could never be moved. The Workers page said "No one works for you yet" and no more, and Edda kept quiet about land, hands and claims until they could be had.
The land: a storehouse, a stable, fenced pens, edged plots and a floor under each station, each in three looks, one a tier. A sign stands at each of Dawnmeadow's claims for sale and a flagged crate at one of yours. Workers stand where they work, tools in hand, or by the storehouse. All of it is drawn by `render/homeView.ts`, which comes in late.
The map: a kind of its own, "Yours", for buildings, beds of plots and claims, with the ground each building takes. The Waystone is a stone like any other. The Unwritten's map stays dark.
The page: the land from above. A tap, or four arrows, places a thing and says what it gives, costs and why it will not fit. A plan is kept (`homestead.plan`), made from anywhere, with all it takes against what is held; a first layout can be had in one tap; three things worth doing next, each with a reason. Moving is free. Taking down gives the materials back and not the coin. Materials come from the bag, then the chest. Outposts have the same desk.
The workers: five steps to a first worker with how far along each is, every claim with what it gives, needs and costs, who can work, and where the places at work come from. Edda says what land, hands and claims still take, and how it all works. Somebody who stops says so on screen. Pay everyone, take everything from a crate, put in what a crate lacks and let a hand go are a tap each.
Save: schema 82 to 83 adds the plan and puts a built Waystone among the player's stones.
Kept: every price, pay rate, limit and cap.
Acceptance: `tests/unit/homeWorks.test.ts`: planning, a first layout that fits, moving and taking down with the books closed. `tests/unit/ownLand.test.ts`: the marks, the Waystone's trip, the signs and crates, the steps, where workers stand, and the page tapped through. `tests/unit/schema82.test.ts`: the migration from a real save of the version before. `tests/e2e/homestead.spec.ts` and `routines.spec.ts` in a real browser.
Design queries: design/06 gives up to eight places at work through Leadership and Paths, and the game gives three at most. Tiers of a pen, a workshop and a Waystone are looks only, up to 2,600 coin. Whether a full homestead's pay needs a cap is still open. Not tried on a phone.

### POW-M12-37 Stairs cut into their own ground

Size: M Depends: M12-34 Status: DONE
Refs: tech/03-asset-pipeline (Art bible)

Goal: owner, 2027-01-02, with the stairwell in Hearthford's square circled: "Make this more subtle and also the ladders where this originates, draw it a little better", and "also other stairwells like that across the world".
Found: the 18 stairs down to and inside the Undercroft shared one picture, a grey box with a pale rim, and the bake gave it a shadow as if it stood up. Their other ends were the same box with the steps the other way round. The Crown's eight stairs and eight ways in with plain steps were drawn the same way.
Down: a stairwell is cut into what it lies in (`content/sprites/gen/stairwells.ts`): its edge and first step are the cobble, slate, sand, boards or roots round it, its steps lose the light as they go, and it has no frame and no shadow. One picture for each ground: eight lands, the inn's cellar, nine depths, the Crown's old streets, and steps in cobble, dirt and slate.
Up: a flight of steps between two walls to an arch with light in it, as high as a doorway, in the cellars' brick and in the Crown's stone. Whoever is on a stair or a ladder up is drawn in front of it.
Left as they were, as they already look like what they are: mine ladders, trapdoors, the iron plate, ship's hatches, the root hole, burrow, rope, tide well and sluice, and the desert's hatches.
Past the edge: the two shared pictures change there too. Nothing about how it plays does.
Kept: every place, size to the touch, way and number, and the save's shape (schema 83).
Acceptance: `tests/unit/stairwells.test.ts`: every stair down lies flat with no shadow, meets the ground it is in with that ground's own colors, still shows its dark and its steps, and every picture is used. `tests/unit/entrances.test.ts`: every way in still has a picture.
Not tried on a phone.

### POW-M12-08 Device matrix QA

Size: L Depends: M12-02 to M12-07A, M12-07C (and M12-07B if the owner takes it) Status: DRAFT
Refs: tech/04-quality (Device matrix)

Goal: it works on the phones people have.
Scope: `docs/ops/qa-matrix.md` test script covering install, offline, audio interruption, storage persistence, rotation, safe areas, back gesture, low power mode, tab discard and restore, long session. Fix what the owner's run finds.
Acceptance: owner action: run the matrix. All blocking findings fixed and re-verified.

### POW-M12-09 Save safety drills

Size: M Depends: M12-01 Status: DRAFT
Refs: tech/02-save-security

Goal: no path loses a player's save.
Scope: migration test from every prior schema fixture to final. Recovery drills: corrupted latest, corrupted all local with a valid export, storage evicted, crash mid-save, import over existing. Seal version rotation rehearsal (old exports still import). Integrity validator zero-flag suite on final balance. Export reminder and storage persistence messaging reviewed for clarity. Ops runbooks final.
Acceptance: every drill documented with its result. Zero known save-loss defects.

### POW-M12-10 Release 1.0

Size: M Depends: all Status: DRAFT
Refs: tech/04-quality (Release criteria)

Goal: ship.
Scope: release checklist: gates passed, budgets met, accessibility done, audit-100 clean, security review re-run, privacy note accurate, version stamped, in-game credits, a short public README, production deploy, post-deploy smoke test on the live URL, tag `v1.0.0`. A plan for post-release patches that respects save compatibility.
Acceptance: checklist complete with links to evidence. Live smoke test passes.
