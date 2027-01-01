# M9 World III: regions 5 to 8 and the Undercroft

**Result:** the Continent is complete. Sunken Mire, Frostspine, Glass Desert, the Crown, and the Undercroft beneath them all.

Uses the region production template in [M8-world-2.md](M8-world-2.md).

From tier 5 onward the environment carries hidden-layer hints. Executors on the "world" tickets for the Mire, the Glass Desert, the Crown, and the Undercroft read design/08-lore-SPOILERS (sections "The truth", "Delivery rules", "Clue families"). The region docs written in M9-01 state exactly which visual hints go where.

---

## Build order

M9 is built in 17 PRs, each with one full pass of checks. The owner approves each region's plan before it is built, and each merge.

| PR  | Ticket           | What it holds                                                                                                                                                 | Waits on     |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1   | POW-M9-10 part A | Tier 5 and 6 groundwork ([design/15](../design/15-tiers-5-and-6.md)): materials, gear, potions, elixirs, bombs, arrows. The checks split to run side by side. | M8           |
| 2   | POW-M9-02        | Sunken Mire: land, creatures, water rules, fish, dishes, field boss, roads in                                                                                 | 1            |
| 3   | POW-M9-03 part A | Sunken Mire: four dungeons, the regional boss, twelve small dungeons                                                                                          | 2            |
| 4   | POW-M9-03 part B | Sunken Mire: people, requests, quest lines, hidden quests, places, guild hall, Travelers                                                                      | 2            |
| 5   | POW-M9-04        | Frostspine: land, climbing, blizzards, cold, sled, creatures, fish, dishes, field boss                                                                        | 1            |
| 6   | POW-M9-05 part A | Frostspine: dungeons                                                                                                                                          | 5            |
| 7   | POW-M9-05 part B | Frostspine: people and quests, two guild halls, the winter festival                                                                                           | 5            |
| 8   | POW-M9-10 part B | Tier 7 and 8 groundwork ([design/16](../design/16-tiers-7-and-8.md)), and the rank 75 techniques                                                              | 1            |
| 9   | POW-M9-06        | Glass Desert: land and creatures                                                                                                                              | 5, 8         |
| 10  | POW-M9-07 part A | Glass Desert: dungeons                                                                                                                                        | 9            |
| 11  | POW-M9-07 part B | Glass Desert: people and quests                                                                                                                               | 9            |
| 12  | POW-M9-08 part A | The Crown: land and hermits                                                                                                                                   | 8            |
| 13  | POW-M9-08 part B | The Crown: dungeons                                                                                                                                           | 12           |
| 14  | POW-M9-09 part A | The Undercroft: depths 1 to 5                                                                                                                                 | 12           |
| 15  | POW-M9-09 part B | The Undercroft: depths 6 to 10                                                                                                                                | 14           |
| 16  | POW-M9-10 part C | Last Trials, Paths and collections                                                                                                                            | 4, 7, 11, 13 |
| 17  | POW-M9-11        | Whole-world check                                                                                                                                             | all above    |

Owner decisions, December 23, 2026: no cap at 900 items. 120 techniques first. Caravans, civic life and founding a guild (POW-M9-11) move to after M10. The first mystery stays in M10. Region plans approved: [Sunken Mire](../design/regions/05-sunken-mire.md), [Frostspine](../design/regions/06-frostspine.md), and on December 25 the [Glass Desert](../design/regions/07-glass-desert.md) and the [tier 7 and 8 list](../design/16-tiers-7-and-8.md).

---

### POW-M9-01 Refinement: M9 specs to READY

Size: L Depends: M8 complete Status: DRAFT (design authority)

Goal: region design documents 05 to 08 and the Undercroft document, and READY specs.
Acceptance: owner approves each.

### POW-M9-02 Sunken Mire: world

Size: L Depends: M9-01 Status: DONE

Goal: tier 5 swamp and drowned ruins. Stiltwater.
Scope: template. Region-specific: wading and deep water, poison hazards, ruins whose layout rhymes with something technical without saying so. First reachable continental edge (entry to the Unwritten is stubbed until M11 with a natural barrier).
Acceptance: template.

### POW-M9-03 Sunken Mire: content

Size: L Depends: M9-02 Status: DONE (part A: dungeons and bosses; part B: people, requests and places)

Goal: template. Signature: Alchemy, Hexing, Stealth. First Form questline hooks (system arrives in M10).
Acceptance: template.

### POW-M9-04 Frostspine: world

Size: L Depends: M9-01 Status: DONE

Goal: tier 6 alpine. Highhearth monastery.
Scope: template. Region-specific: climbing routes as the main traversal, snow and blizzard weather, ice caves.
Acceptance: template.

### POW-M9-05 Frostspine: content and survival hazards

Size: L Depends: M9-04 Status: DONE (part A: dungeons and bosses; part B: people, requests and places)

Goal: template. Signature: Survival, Athletics. Cold exposure as a status managed by gear, food, and fire (heat exposure reuses it in the desert). Assist option to soften exposure.
Acceptance: template. Exposure rules tested. Exposure can down the player but never soft-locks (a route back to warmth always exists from any Waystone).

### POW-M9-06 Glass Desert: world

Size: L Depends: M9-01 Status: DONE

Goal: tier 7 dunes, glass flats, the buried city. Mirage caravan city.
Scope: template. Region-specific: sandstorm weather, heat by day and cold by night, a hub that relocates between three sites on a schedule.
Acceptance: template. The moving hub never strands the player or breaks a request (tests).

### POW-M9-07 Glass Desert: content

Size: L Depends: M9-06 Status: DONE (part A: dungeons and bosses; part B: people, requests and places)

Goal: template. Signature: Deciphering, Enchanting. Densest placement of fragment placeholders.
Acceptance: template.

### POW-M9-08 The Crown

Size: L Depends: M9-01 Status: DONE (part A: land, hermits, requests and places; part B: dungeons and bosses)

Goal: tier 8 central highland. A ruined capital with no hub.
Scope: template adjusted: no hub, no shops, a handful of hermit NPCs, the hardest dungeons, the final regional boss and its non-combat resolution. Floating stone traversal. The guestbook prop is placed (content in M10).
Acceptance: template adjusted. The Crown is survivable only with tier 7+ gear or equivalent non-combat mastery (fight-sim and scripted non-combat runs).

### POW-M9-09 The Undercroft

Size: L (split per depth) Depends: M9-01, M4-08 Status: DONE (part A: depths 1 to 5; part B: depths 6 to 10)

Goal: ten depths under the Continent, entered from every region.
Scope: connected dungeon network with its own tile set that shifts with depth. Entrances in all eight regions (earlier regions get theirs added here). 12 Waystones. Deepest bosses. Sealed rooms reserved for M10 Truth locations.
Acceptance: dungeon validator passes for the whole network. Every depth reachable. Sealed rooms are present and inert.

### POW-M9-10 Tier 5 to 8 systems content

Size: L Depends: M9-01 Status: DONE (part A: tiers 5 and 6; part B: tiers 7 and 8; part C: the last Trials, Paths and collections)

Goal: items, recipes, techniques, Trials, and Paths for tiers 5 to 8.
Scope: about 450 items, 160 recipes (dishes reach 200, fish reach 96, tameables reach 48), signature and capstone techniques, Trials at 75 and 100 for all skills, remaining standard Paths to 48, the 12 hidden Paths.
Acceptance: content validation clean. Reports inside targets for tiers 5 to 8. Chronicle counts match design/10.
As built, part C: a rank 100 Trial for each of the 36 skills (180 Trials in all), set by whoever set its rank 75 one and offered once that is passed (`content/skills/grandmasterTrials.ts`). Passing it makes a Grandmaster: a capstone that works by itself (`content/combat/techniques100.ts`, `sim/combat/capstones.ts`), a title that can be shown over the head like a Path's, and a faint aura. 28 more Paths (`content/paths/last.ts`) make 60: 48 standard and 12 hidden. The Night Mayor of design/03 waits for civic life, after M10, so another stands in its place. 29 dishes for the fish nobody had cooked make 200, and four fish (two in Ironvale's streams, two in the Underlake) make 96. Tameables were at 51 already.
The long words of the Trials, and a few other texts nobody reads in the first seconds, now load just after the game has started (`content/late`, `platform/lateText.ts`). That took the play-ready download from 815 KB to about 800 KB, under the 819 KB budget. A Trial's words that have not come yet are asked for again.
The save's shape is unchanged (schema 72). A save at 99 points in a skill meets the new Trial at its giver.
Acceptance, part C: `tests/sim/grandmaster.test.ts` (every Trial offered in order, passed, crowned; the capstones at work), `tests/sim/lastPaths.test.ts` and `tests/sim/paths.test.ts` (each Path earned by what it asks and not before; each new kind of gift), `tests/unit/cooking.test.ts`.

### POW-M9-11 Late systems and integration

Size: L Depends: M9-02 to M9-10 Status: DONE (the whole-world check; caravans, civic life and founding a guild wait until after M10, owner 2026-12-23)

Goal: the remaining "second life" systems and a whole-Continent check.
Scope: caravans (goods between hubs, a late Routine). Civic life (run for office, town projects that change the map). Founding a guild and recruiting Travelers. Whole-Continent integration, pacing ledger for all eight regions and the Undercroft, soak run, save size check. These three systems are first in the cut order (design/10) and may be deferred by owner decision without blocking M10.
Acceptance: each system has scenario tests. Ledger totals reach the 100% hours model. Soak clean.

### POW-M9-18 Magic weapons, caster cloth, and attire that stays on

Size: L Depends: M9-10 part A Status: DONE

Goal: owner playtest, 2026-12-25: "Attire won't be worn when the character logs out", and "Magic is underserved in the game".
Scope: the avatar is drawn in the saved clothes from the first frame. Spells grow with their school. Wands, staves and spell rods at tiers 1 to 8, crafted, with some sold in shops. Focus and spell power on caster cloth, charms and amulets. Mages in the fight simulator dress and arm as mages. Save schema 67 fills the deeper pools of a mage already in cloth.
Acceptance: a saved outfit is on the avatar after a load (browser test). At par, Ember, Tide and Stone clear commons at a pace near the arms builds. An old save of a mage in silk passes the integrity check.
Follow-ups: the focus orb off-hand, and Travelers who fight with the staff they carry.

### POW-M9-19 What a bolt costs, and signature moves for magic weapons

Size: M Depends: M9-18 Status: DONE

Goal: owner playtest, 2026-12-25: "we must scale their costs too compared to the range variant of bow and arrow since it doesn't cost anything to fire the bolt from the staff/wand", "Staffs, rods, etc should have different signature move", and "refine and balance this together with other forms of combat".
Scope: bolts of wands and staves cost Focus by the weapon's tier. The last quarter of the pool is kept, and bolts below it are free and weak. Orb, Quickfire and Siphon are the signature moves of staff, wand and spell rod. The weapon's details name both. The fight simulator can use signature moves. Save schema 69 gives a magic weapon its move and finds a free button for the spell that stood there.
Acceptance: a bolt takes its cost, and one the pool cannot spare flies dim for nothing. Each move works with no magic learned and leaves with the weapon. At par, mages clear commons at a pace near the arms builds, one at a time, in packs and in a long run with no rest. An old save keeps its spells on buttons and passes the integrity check.
Follow-ups: the focus orb off-hand, and Travelers who fight with the staff they carry.

### POW-M9-20 A traveler's save is checked with every region loaded

Size: S Depends: POW-M8-00 Status: DONE

Goal: found while building the Crown. A page loads only the region the save stands in, and the save was checked before the rest arrived. A kill or loot from anywhere else then looked impossible: the save was marked "Save flagged" for good, and a backup of it was refused at the title.
Scope: the save manager and the importer wait for a save's content before they check it. Content that can't be fetched never counts against the save. A save that never left Dawnmeadow loads nothing more.
Acceptance: `tests/unit/saveCheckRegions.test.ts`.
Follow-up: a one-time repair for saves the fault already marked, with the next change to the save format.

### POW-M9-21 Every spell and skill has a drawing

Size: L Depends: M9-10 part B Status: DONE

Goal: owner playtest, 2026-12-26: "Check all spells and skills if they have drawn sprites and animations. Case in point, the fire/flame ring doesn't have any drawing or sprite. Other spells too".
Scope: a check of all 84 techniques for an icon, a pose and a drawing in the world (`docs/ops/skill-drawings.md`). Drawings for every active technique, over the shape it hits: rings, cones, lines, blade sweeps, shields, songs, and what a body wears while it is warded, hexed, hidden or burning. A cast, a song or a leap for every technique that has no swing. An icon of its own for each of the 68 that had a copy or none. Damage, costs, timing and the save are unchanged.
Acceptance: `tests/unit/skillDrawings.test.ts` uses every active technique and fails if one shows nothing. `tests/unit/techniqueIcons.test.ts` fails on a missing, shared or badge-only icon. Reduced motion shows each drawing standing still. The drawings load after the game has started.
Follow-ups: a look at them on a phone, for size and frame rate in a crowded fight.

### POW-M9-22 Something for the other hand, and every playstyle in balance

Size: L Depends: M9-18, M9-19 Status: DONE

Goal: owner playtest, 2026-12-26: "Good offhand support items for magic users and also physical users aside from just a shield, add those" and "Balance all jobs too". The game has no jobs, so this reads as every weapon line and every school of magic.
Scope: five kinds of support piece at tiers 1 to 8, 40 in all: the orb (spells hit harder), the tome (more Focus, faster), the side blade (critical hits, a cheaper dodge), the quiver (arrows hit harder and some are not spent) and the bracer (stagger and Health). Drawn on the avatar and as icons, crafted at the anvil, the loom and the tinker bench, and the early ones sold in shops. Slow or fragile playstyles are brought up: sword and maul at tiers 1 and 2 and up the curve, five water and wind spells, and caster cloth now adds Health. The fight simulator's Heavy Arms build had trained a skill that does not exist, so its earlier losses were a fault of the test. Save schema 71 teaches old saves the five first recipes and refits their pools.
Acceptance: `tests/sim/offHand.test.ts` checks what each kind does and what it does not, that swapping gear never heals, and that every simulated build trains a real skill. `npm run fight-sim -- --playstyles` writes `reports/fight-sim-playstyles.md`: every playstyle against every boss, with an empty off hand and with its own piece. All five balance checks pass.
Follow-ups: how each piece feels on a phone. The simulator trains one skill, trades blows and uses nothing the room offers.

### POW-M9-23 Recipes sold across the world, a station makes what its land can, and each bench has a use

Size: L Depends: M9-10 Status: DONE

Goal: owner playtest, 2026-12-26: "open the recipes for other tiers but to avoid abuse or advanced crafting for under tiers, the crafting and workstations must only cater upto the tier they can, so for Tier 1 town or map, they can cater upto 3, for 2 upto 4, so on and forth as long as the last tier map accommodates all recipes", and "stray sprite/gathering node in the house that is sold in the first town", and "seldom used benches: rune, tinker, and baking". For the benches the owner picked "One chain" the same day. On recipes, later that day: "hide them behind a paywall or cost from NPCs across the world", read as coin of the game.
Scope: every station lists every recipe of its craft. It makes them up to two tiers above its land (`CRAFTING.reach`), and says which land makes the rest. This holds for camps, furniture and the homestead's workshop, by hand and by Routine. The Crown has no town, so its forge also does an anvil's and the great hearth's work, and its camp pot also bakes. A request's map mark points at a station that can make the thing. Furniture that stands in for a station lists its recipes (it listed none). Eight trees and patches that stood inside the walls of four Hearthford buildings are gone, both houses for sale among them, from old saves too.
Recipes: one person for each craft in each land sells the recipes of that land's tier for coin (`content/items/recipeSellers.ts`, `SHOP_BALANCE.recipePrice`): 15 to 30 coin at tier 1, 260 to 520 at tier 8, gear and runes twice the rest. Nine that a Trial or a request asks for earlier are sold there. A recipe not learned is listed with its seller and price, its ingredients hidden, and mixing it is refused with nothing spent, so trying mixes no longer teaches. A new character still knows the 66 start recipes, cooks still teach 20 dishes for nothing, and the books and scrolls teach what they did. A step that needs a recipe points at its seller first.
The chain: (1) the tinker bench breaks old gear down into part of its materials and rune dust, never worth more to a shop than the piece (`sim/breakdown.ts`, `balance/runes.ts`); a piece past the bench is kept. (2) 19 runes of tiers 3 to 8 at the rune stone, each taking two dust. A piece holds one rune of a line. One of the same tier or better takes its place, even on a full piece; a weaker one is refused with nothing spent. Above tier 2 a rune needs gear of its tier or better. (3) What comes out of an oven gives Baked, which runs beside Fed: 60% of the dish's amounts, for twice its time.
Fights: in the simulator, at par in tiers 4 to 8, the best runes, a meal and a bake end a fight within about a tenth of the time the best kit took before, and lose no more of them. Creatures are unchanged.
Kept: what is made, what it costs, its quality and its step. Every recipe a save already knows, and the Paths and Chronicle that count them. A repeated manual still pays XP. The save's shape. A piece with two runes of one line keeps both, and a meal already eaten runs out as it was.
Acceptance: `tests/unit/benchReach.test.ts`: every recipe has a station that makes it, in the land the list names; the Crown makes all of them; a recipe past the bench is refused and nothing is spent; nothing to gather stands in a town's wall in any land. `tests/unit/recipeSellers.test.ts`: every recipe is known, taught or sold, by a person who can be met in the land of its tier or an earlier one, and what a Trial or a request asks for by its giver's land; the coin is taken once; a mix not learned spends nothing. `tests/unit/runeChain.test.ts`: a rune's place, refusal and replacement; what each piece of gear gives, never worth more than it; a bake beside a meal.
Follow-ups: single gathering spots stand inside a rock, a tree or a column in Dawnmeadow (23, 141), the Glass Desert (328, 178; 205, 215; 293, 186) and the Sunken Mire (151, 48; 242, 54).

### POW-M9-24 Reedmouth's jetty is open, and everyone can be walked to

Size: S Depends: M4-08 Status: DONE

Goal: owner playtest, 2026-12-27, on the bank above Nessa: "A bug, how am I suppose to get to him?"
Scope: a fence stood across all three tiles of the mouth of Reedmouth's jetty. It is gone, and Dawnmeadow is baked again. Behind it by day were Nessa, a fishing spot and the Waystone. The drying racks below the first hut stay, and nothing new is solid, so no saved character can be standing in it.
Acceptance: `tests/sim/onFoot.test.ts`: in every region, a plain walk from where the region is come into reaches every named person, wherever the map or the hour puts them, and every Waystone. What is apart on purpose is on a list with its reason, which holds only the Crown's palace steps and high stone. A thing on the list that can be walked to fails too. Reedmouth's jetty is open over its whole width.
Follow-ups: in Dawnmeadow a strip of land between the cliff and the river (256 to 271, 32 to 85) can't be walked to, and holds a berry bush, a herb patch and an oak (262, 44; 264, 45; 261, 46). A Frostspine ice hole (44, 248) is in a cliff. The wall check in `tests/unit/benchReach.test.ts` reads the tile after the one it means (`TILESET[v]` for `TILESET[v - 1]`); read rightly it finds nothing either.

### POW-M9-25 A map of a land already walked is a map

Size: S Depends: M4-12, M8-30 Status: DONE

Goal: owner playtest, 2026-12-27: "I've uncovered 100% Dawnmeadow and the quest Pages:the map seems to not complete".
Scope: three requests ask for the map of one land (Pages: the map in Dawnmeadow; A chart of the Sinks and Road: the end in Whisperwood) and counted only blocks uncovered while they were under way. With the land walked whole none was left to count. Now, once fewer than forty blocks of the land are left to find, what is uncovered already makes up the rest. A land at 100% is enough as soon as the request is taken, and one already under way in a save comes ready within a second of being in that land. While there is ground enough nothing changes: forty new blocks, in any region. The words say so, and the mark for the Sinks goes to what is left of the wood once that is less than forty blocks. The save's shape is unchanged.
Acceptance: `tests/sim/mapOfLand.test.ts`: the ordinary case, new ground over the border, a land walked whole when the request is taken, one under way in a save, a few blocks left, and the two in Whisperwood. White on the Map still wants ground nobody has walked. `tests/unit/questMarks.test.ts`: the mark.
Follow-ups: White on the Map (300 blocks) and the four Cartography Trials (120 to 1000) want new ground anywhere, by design. They could run out only for someone who has walked nearly all nine lands (about 47,000 blocks).

### POW-M9-26 Nothing a player buys flags the save

Size: S Depends: M9-20, M9-23 Status: DONE

Goal: owner playtest, 2026-12-27: "My save was flagged because of a coin mismatch anyways I'm playing it through".
Scope: the check that coin spent agrees with what was bought was wrong in three ways. It knew recipe scrolls but not a recipe bought from a person (POW-M9-23), so buying one flagged the save. It used Dawnmeadow's prices for every land, so goods bought at the asking price anywhere else could flag it. And it left out the 5% a friend takes off, so the best haggle with a friend could. It now takes each thing's prices from the lands that sell it, down to a friend's best, and allows for each known recipe that is for sale up to the dearest price in the table. Save schema 72 takes the mark off a save the fault explains, also where a fault repaired earlier had marked it too. The save's shape and every price are unchanged.
Acceptance: `tests/unit/honestPurchases.test.ts` buys everything in every shop at the asking price and at the least there is, everything on the quay, and every recipe for sale, and the save stays sealed. Gear broken down and a rune set by hand flag nothing. Coin spent on nothing, goods too cheap and goods too dear are still found. A save the live game had flagged reads as sealed, and one that is still wrong is flagged again at once.
Follow-ups: `lowestBuy` leaves out the friend's discount too, and the most a listing can ask on the Traveler market is set from it. With the Haggler Path, a full haggle and a friend's price, goods could be bought a little under what the market pays.

### POW-M9-27 The Crown, filled in

Size: M Depends: M9-08, M9-09 Status: DONE

Goal: owner playtest, 2026-12-28: "Went to the Undercroft and found the Crown and it felt empty".
Scope: four of the Crown's creatures stood nowhere on its land, and the palace and the undercity had none at all. The same fault had kept the Brine Slug and the Kelp Lurker off Saltreach's shore, the Sulfur Slime off Ironvale's vents and the Row Sentry out of the Mire's ruins. The baker now places every creature a zone lists, or fails. The undercity's streets are furnished, 43 ruins of eight kinds stand on the land above, its ground patches hold things, and about twice as many Travelers are there of an evening. Details under "As built (POW-M9-27)" in `docs/design/regions/08-the-crown.md`.
Kept: no town, no shop, the safe ground round the road, and the save's shape. Whoever was saved where a wall now stands is set on the nearest open ground at their first step (`sim/walledIn.ts`).
Acceptance: `tests/unit/rosterPlaced.test.ts`: every creature a zone lists stands out in its land, in all eight. `tests/sim/crownFilled.test.ts`: something is alive on the screen where the Undercroft's stair comes up, by day and by night; nothing that picks a fight is near a landing; the new ruins cover no road, place or gathering spot; nobody is shut in.
Follow-ups: the story slots and the guestbook (M10).

### POW-M9-28 The sea lets go, and a hunt pays by its tier

Size: M Depends: M8-04, M8-05, M8-25 Status: DONE

Goal: owner, 2026-12-28, for a tester: "Going in and out of the sea makes them stuck somewhere and they don't know where they came back". And "Yes, fix the hunting pay".
Cause: a tile the tide has covered reads as shut to every query of the world, and the avatar's own steps asked the world. So whoever was on Saltreach's flats or lower beaches as the tide came in, or swam in to a beach it had covered, was held on the one tile until their Stamina ran out. The sea then set them on the nearest dry tile, which on the flats is often a rock one step wide, shut in by the same water for up to eleven minutes. Only the log said so. Boats had two faults beside it: Port Brine's dock stands 12 tiles from the water its boats lie in, out of reach of it, so nobody could step ashore at their own home dock; and at low water the Dunes and the Twins berthed a boat in a pool with no way out to sea.
Scope: water the tide brought is swum like the shallows, as POW-M8-05 says it is. A tired swimmer is set down on a shore of at least 24 dry tiles, never through a shut gate, and is winded: they can't go back in until they have some breath. A notice on the screen says so, with how far and which way from the nearest Waystone they have touched. Aboard, a dock is in reach from its berth too, and a berth is in open water. A player saved aboard is told on starting again that the boat came in. Hunts posted on the boards pay 45, 65, 90 and 140 coin a creature at tiers 5 to 8, where they had paid tier 1's 12.
Kept: how far a beginner swims, the tide's clock, the save's shape, the most a posted job can pay. A job already taken pays what its board said.
Acceptance: `tests/sim/seaShores.test.ts`: from every fifth tile of every coast, at nine heights of the tide, the sea sets a swimmer on ground with room; no dry spot is farther from the land than a beginner swims in one breath; a swimmer goes on over covered ground in every direction; a save made on a rock at high water walks off it; every tier of boat can launch, reach home and land at each dock. `tests/sim/requestBoard.test.ts`: every tier has its pay, and boards pay it.
Follow-ups: the Salt shore landing (band 1) is under water but for the lowest tides, so a boat can hardly ever land there. A landing the tide has covered still turns a boat away, as POW-M8-05 says.

### POW-M9-29 Nothing a player holds, wears or mends flags the save

Size: S Depends: M9-19, M9-22, M9-26 Status: DONE

Goal: owner playtest, 2026-12-28: "Save flagged, I changed my main from Oak Wand to Copper Rod and installed the recent update".
Cause: a loadout keeps its four buttons as they were when it was last used, and the first of them is the move of the weapon held then. The check on slotted techniques asked whether the player knows each one now, and a wand's, a staff's or a rod's move (POW-M9-19) is known only while that weapon is in hand. So a wand held, the loadouts swapped once, and another weapon taken up flagged the save the next time it was loaded. A change of weapon alone does not. The other rule in that check that looks at worn things had two faults of the same kind: Health, Stamina and Focus were not worked out again when a Path that raises one was earned, put on or taken off, or when a broken piece was mended while worn, so a save made before the next change of gear could read as wrong.
Scope: the check asks whether a technique was earned (`earned` in `sim/combat/knowledge.ts`), and nothing of what is held. The pools follow a Path and a mended piece at once, so the Path's gift counts from that moment, and a mended weapon hits at full strength without being taken off. Save schema 76 takes the mark off a save these faults explain, also where a fault repaired earlier had marked it too, and puts right pools that were left behind. The save's shape is unchanged.
Kept: a technique on a button whose weapon is not in hand stays there, is refused with its message and costs nothing, and the Skills tab says what it needs. The first button follows the weapon.
Acceptance: `tests/unit/honestHands.test.ts`: the playtest as it was played; a hundred random walks through every weapon, off-hand piece and loadout; every technique not earned is still found, on a button and in the other loadout; the pools after a Path and after both ways to mend; a save the live game had flagged reads as sealed, with or without a loadout swap and wherever its wand came from, and one that is still wrong is flagged again at once.
Follow-ups: none.

### POW-M9-35 Every way in has its own drawing, and none is a sham

Size: M Depends: M9-24 Status: DONE

Goal: owner, 2027-01-01, from the G10 playtest: "Whisperwood dungeon below the inn: it's access is right between the gate fence, update and change it accordingly or move it somewhere more secret within the Whisperwood town", "Variety of dungeon entrance drawings", and "Fernwood dungeon entrance bug? I can't enter. Or is there's a secret behind it?".
The one that could not be entered: the arch at Fernside was scenery drawn with the very tile a real entrance uses, and nothing lay behind it. It is a broken arch now, seen through and walked through. A second one, over the water, is a fallen den.
The inn: the way down stood in the yard, a step inside the gate, with nothing drawn on it. It is a low door under the town's roots now, up the blind alley west of the yard and open from the south only. Nutshells lead there, and the innkeeper says one line about them. An older save lets the old door go (`content/world/movedObjects.ts`).
Drawings: every dungeon on its land's surface has its own (`content/sprites/gen/entrances`), in storybook shading and made for its place. A dungeon's definition names its picture (`dungeons/looks.ts`, `stamps/mouths.ts`).
Ways nobody could see: 33 entrances and back doors inside had nothing drawn on the tile that takes you through. Each has a trapdoor, steps, a hatch or an opening now.
Found on the way: the test that holds the first land to the art a first visit has read each tile as its neighbour in the list. Put right, it names a rail and two dressed walls that came only with Ironvale's art, so a new character could see holes there until it arrived. They are in the shared art now (`tests/unit/artGroups.test.ts`).
Kept: the save's shape, every dungeon, what is in it, and where every other way in stands. Tiles that held the old arch take the same room as before.
Acceptance: `tests/unit/entrances.test.ts`: a picture each and no two alike; every way in can be seen; no land has the dark doorway as scenery; the Fernside arch can be walked through; the inn's gate is free, and its cellar is reached from the south only.
Follow-ups: five crossings on the Crown's cliffs, ways between lands and not dungeons, have no door drawn. None of it has been tried on a phone.

### POW-M9-30 The quest audit's faults, and a talk that offers only what is there

Size: L Depends: M8-25, M9-05 Status: DONE

Goal: owner, 2026-12-29: "Please audit all quest trails, quest givers, and quest details if there are bugs and overlaps of sorts. This is for our pre-public version", then "Yes, build the 21 fixes", and "Fix also the dialog options when a quest has been closed or there are not further quests from the quest giver to make the dialog choices cleaner. Only surface then when ready or available". The audit is `docs/ops/quest-audit-2026-12-29.md`; the numbers below are its own.
Talks (9): a job shows on its giver's page while it can be taken or is under way, and at no other time. The jobs that are there fill the pages from the first, four to a page (`content/requests/work.ts`), and the pages past the last one are not offered. "Is there any work for me?" shows only while there is one, and comes back when another opens. "Could you test me?" does the same for a person's Trials. Shops, lessons, chat and the way out are as they were.
Things on one tile (1, 3, 14, 21): four objects stood on another's tile and took every press meant for it, a Waystone among them. Each is moved a few tiles, and an older save that still holds one in the old place lets it go (`content/world/movedObjects.ts`).
Handing over (8, 12, 22): what a job hands over can no longer be dropped. Whoever gave the job gives back what an older save has lost, as many as the job still needs, and the ledger counts none of it twice (`sim/systems/requestGoods.ts`). Silk: the run hands over its four cloths, and the unmapped well its bowl of water, also to someone half way through.
Handing in (15, 16): a person takes a piece of the quality they asked for. With several asks at once the strictest is served first, and a small ask does not break up a bigger one that the bag fills whole. Trials and requests are served from one list.
Steps that did not count (2, 4, 10): the two song requests listen for a song, at its place and hour, and no longer for a rank. A request that only wants a room visited counts it by any door and at any pace; Trials keep their start and their clock. A place that wants a rank says so in the log, and once to whoever stands there without it. Nightjar's wager is not won in front of someone.
Places (6, 7, 13, 26): wild honeygrapes in two glades of the old wood, crayfish on the Glimmerpool jetty, a Mireling in the Sinks, the quay ring's rats ashore north of the long pier. Three requests about the cave are marked at the cave. The Lodge's wolves are marked where the pack is: no pack may stand within 12 tiles of a wall or a road. A fifth place to stand at the Broken Pick.
Words (5, 11, 23, 25, 27): the askers' own words are back in three requests. The vents are where the texts say. Lamp oil for the Walk pays 85 (70 before, which old saves keep). Two "if you can"s that were not optional are gone. Plurals, an hour said twice, "1 times", and the weapon that counts.
Kept: the save's shape, every request's steps, counts and coin but the one above, and what a finished request has already paid.
Acceptance: `tests/sim/workChoices.test.ts`: for everyone who can be talked to, through 27 states of every request, the door is there when a job is and only then, every page is full in order, and a talk can always be ended. `tests/unit/questFixes.test.ts`: each fix above, with the save checks run on half-done requests that lost something. `tests/unit/pressable.test.ts`: everything there is to press can be pressed from somewhere, in all nine maps. `tests/unit/questPlaces.test.ts`: the creatures, vines and marks.
Follow-ups: the audit's 17 to 20 and 24, and its overlaps A to I. None of it has been tried on a phone.

### POW-M9-31 One deed counts for one request, and nobody is told or asked a thing twice

Size: M Depends: M9-25, M9-30 Status: DONE

Goal: owner, 2026-12-29, on the second half of the quest audit: "Build it". Its numbers and letters below are those of `docs/ops/quest-audit-2026-12-29.md`.
One deed, one request (A, B, C): a kill, a haggle won, a thing sold or a block of new ground counts for one request, authored or off a board. It goes to the pinned one that wants it, then to the most particular (a named creature before any creature, an hour or a weapon before none), then to the one nearest its end. What a big sale or a long walk has over goes to the next. A request that waits its turn says so in the log, with the one that comes first, and a pin changes it. Trials watch the same deed and take nothing from a request.
Each land its own (A, B, E): the five requests to sell, the five to haggle and the four to chart name their land, in their words and in what counts, and the map points there from any other. "White on the Map" is about the desert and takes a finished map, as the other three do.
Any order (17): Dirk and Marta, the three letters, and the three asked to supper, whoever comes first (`anyOrder`). The map marks everyone still to be asked.
One talk (18): whoever is given one thing is given the next in the same talk, while the bag has it.
One already owned (20): a step that asks the player to make a piece takes one they made before, if they have it still and it is good enough. The canvas may be in the skiff by then. A beast already tamed makes a Warden.
Old lines (19): the canary's and the mill wheel's requests are worded so that they hold before and after. A request that only asks for things that have happened by then is answered "I have done that already", and pays in the one talk.
Kept: the save's shape (the people met out of turn are kept in the list a step has for what it has counted), every request's steps, counts and coin, and what a half-done request has counted, wherever that was.
Acceptance: `tests/unit/questsCountOnce.test.ts`: every authored request under way at once, and no deed moves them on by more than was done; the order, also after a save; every land has a counter for what is asked there; every order of the three, with a save at each step; every request with several things for one person, done in one talk; every piece asked for, made before, bought, plain, worn; every request that can have been done before it was asked. `tests/unit/questMarks.test.ts`: the lands and the people on the map.
Follow-ups: the audit's 24, and its overlaps D and F to I. None of it has been tried on a phone.

### POW-M9-32 A quick hand never flags the save, and a double tap never moves the page

Size: S Depends: M7-08, M9-29 Status: DONE

Goal: owner playtest, 2027-01-01: "Save flagged on a new character that encountered a bug in the market when double tapping the icons, the UI vanishes". The screen said "A measured work rate is higher than anyone can reach by hand." The two have nothing to do with each other.
Cause of the flag: the game measures how much a player does by hand in 5 minutes, so that a Routine can work at a share of it, and the save check had a ceiling for that. The ceiling came from a slow bot. 67 items in 5 minutes passed it, and the herb patches of Dawnmeadow give up to about 145 to somebody who does not stop, its oaks about 130. Crafts that make several at once were counted by the piece, where a Routine counts them by the craft, so two crafts of arrows (100 each) passed it too. So could a good day at the stall, a homestead's harvest, and pens full after a few days away.
Scope: the ceilings are worked out from the content (`HAND_UNITS_MAX` in `save/integrity/bounds.ts`): the fastest gathering and crafting the other rules allow, every plot and pen there is, the busiest stall. A second test is new: a pace cannot be more than the ledger says was done by hand in all. A craft is one unit of pace whatever it makes. Save schema 78 turns the paces on record into crafts and takes the mark off a save this rule alone had marked, also where a fault repaired earlier had marked it too.
Cause of the vanishing: inferred, as it takes an iPhone to see. iOS answers a double tap itself, by zooming in on what was tapped or sliding the page to it, unless the thing tapped says no. The rows of a shop said so (POW-M8-28); the market's rows and nearly every button did not. Now everything does, and a pinch still works. The button under a price takes one press for each time it is drawn, so a double tap does not post two orders.
Kept: what a Routine makes, but for crafts that make several at once: those made as many times too much as the craft makes (a Routine on arrows, 100 times), and now work at the player's own pace. Their XP an hour is as it was.
Acceptance: `tests/unit/honestRates.test.ts`: a new character's first minutes through the real commands, past the old ceilings and sealed; every ceiling stands above the best the content allows; a save the live game had flagged reads as sealed, and an edited pace is found again at once, also one that is possible but was never earned. `tests/e2e/market.spec.ts`: nothing on the page leaves a double tap to the browser, and the market stays through double taps on its rows and tabs.
Follow-ups: none of it has been tried on a phone.
