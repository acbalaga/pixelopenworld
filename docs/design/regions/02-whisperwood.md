# Region 2: Whisperwood

Tier 2. Old forest, fog, giant roots. Hub: Mossgate, a village built in and around the roots of one enormous tree. Easy to get lost in, and built so that getting found again is a skill.

This document follows the pattern set by [01-dawnmeadow](01-dawnmeadow.md): same sections, same order. The region spec (`src/content/regions/whisperwood/`, POW-M8-02) is authoritative for coordinates. This doc is authoritative for intent, names and counts. If the two disagree, raise a Design Query.

Executors do not need design/08 for this document. Lore fragment slots are listed by position only.

## 1. Identity

- **Feeling.** Grey-green light through a roof of leaves, fog that lifts by noon and comes back at dusk, roots taller than houses. Quiet, then a branch cracks behind you. The first region where the map is not enough.
- **Signature activities.** Foraging, Taming, Archery. Logging and Woodworking are strong here because the wood is. Every Trial at ranks 30 and 50 for the three signature skills lives in Whisperwood.
- **What the player leaves with.** Tier 2 to 3 gear, a tamed companion from the woods, a dozen skills past 30, the habit of reading landmarks instead of the minimap, and the fog causeway open to the Sunken Mire.

## 2. Map sketch

12 x 12 chunks (384 x 384 tiles). One cell is one chunk. North is up. Whisperwood's east edge meets Dawnmeadow's west edge (Dawnmeadow chunks 0,3 to 0,6).

```
      0   1   2   3   4   5   6   7   8   9  10  11
  0   ^   ^   ^   ^   ^   ^   ^   ^   ^   ^   ^   ^     ^  Crown cliffs and Greyfell scarp (true walls)
  1   ^   o   o   L   L   o   o   w   w   w   ^   ^     o  old wood             L  Wardens' Lodge
  2   ^   o   o   L   o   o   W   W   w   w   c   ^     w  deep wood            W  the Wending
  3   ^   o   g   g   o   o   W   W   e   e   c   1     g  Glimmerpool          G  Glimmerpool camp
  4   ^   b   g   G   o   r   r   e   e   e   e   2     b  Barkhollow woods     B  Barkhollow camp
  5   ^   b   B   b   r   M   M   M   e   e   e   2     M  Mossgate (hub)       r  the Root Walk road
  6   ~   b   b   b   r   M   M   M   h   h   e   3     e  the Eaves            h  the Hollow Oak
  7   ~   s   s   b   r   M   M   M   h   S   e   e     S  Spinner's Deep       s  the Sinks (fen edge)
  8   ~   P   s   s   s   r   o   o   o   S   e   ~     P  Greywater Causeway   c  Fern ledge (top of the climb)
  9   ~   ~   s   s   s   r   o   o   o   o   ~   ~     D  Driftwood Cove       d  shore
 10   ~   ~   ~   s   D   d   d   o   ~   ~   ~   ~     ~  sea
 11   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~     1  climb arrives   2  Thornwall road   3  badger tunnels
```

Roads: the Thornwall road comes in from the east at 2 and runs west through the Eaves to Mossgate's east gate. Inside the wood the roads are the Root Walk: a boardwalk on the backs of surface roots, three tiles wide, with a lantern post every 24 tiles. North road from Mossgate to the Wardens' Lodge, branching west to Glimmerpool. South road through Barkhollow to the Sinks and the Greywater Causeway. A shore path from the Sinks down to Driftwood Cove.

Glimmerpool is a still lake fed by springs under the old wood. Its outflow, the Hushbrook, runs south-east past the Hollow Oak and drops into the sea at the cove.

Off the Root Walk there is no road. That is the point of the region (section 3, Losing the way).

## 3. Zones and spawn ramp

Sub-steps inside tier 2 are a, b and c, read from `src/content/balance/world.ts` as Dawnmeadow's are.

| Zone             | Chunks (rough) | Step | Day roster (temperament)                                                                                      | Night roster (temperament)                                              |
| ---------------- | -------------- | ---- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| The Eaves        | e, edge of 1-3 | a    | Moss Deer (skittish, herd), Nutcache Squirrel (skittish, steals a dropped item), Willow Wisp (curious, flyer) | Lantern Moth (curious, flyer, drawn to light), Fogcap (territorial)     |
| Root Walk        | r, round M     | a    | Moss Deer (skittish), Barkback Beetle (defensive, guard), Nutcache Squirrel (skittish)                        | Lantern Moth (curious), Hollow Owl (territorial, flyer, at nests)       |
| Barkhollow woods | b, B           | b    | Cinderback Boar (hostile), Root Weasel (skirmisher), Barkback Beetle (defensive, guard)                       | Cinderback Boar (hostile), Hollow Owl (territorial, flyer)              |
| Glimmerpool      | g, G           | b    | Mire Toad (defensive), Pale Crayfish (defensive, guard, banks only), Willow Wisp (curious, flyer)             | Lantern Moth (curious), Willow Wisp (curious)                           |
| Old wood         | o              | b    | Stumpwalker (territorial, guard), Sporeling (territorial, swarm), Fogcap (territorial)                        | Hollow Owl (territorial), Fog Wolf (hostile, pack)                      |
| Deep wood        | w, W           | c    | Thornling (hostile), Briar Lynx (hostile, waits in cover), Gloom Spider (hostile, near webs)                  | Fog Wolf (hostile, pack), Thornling (hostile), **Greymaw** (field boss) |
| The Sinks        | s, P           | c    | Mire Toad (defensive), Sinkfly (hostile, swarm, flyer), **Mireling** (hostile, tier 3 visitor)                | Fog Wolf (hostile, pack), Willow Wisp (curious)                         |
| Shore and cove   | d, D           | a    | Driftgull flock (skittish, flyer), Pale Crayfish (defensive, guard)                                           | Willow Wisp (curious)                                                   |

Dungeon-only creatures: Rootling (hostile, burrower), Hush Bat (territorial, flyer, dark rooms only).

Total distinct creatures: 21 tier 2 (Thornling, Fogcap and Cinderback Boar from M3-12, plus 18 new) and one tier 3 visitor (Mireling). Bosses are in section 8.

Rules (Dawnmeadow's rules hold, plus these):

- No hostile or territorial spawn within 12 tiles of the Root Walk, a Waystone, or Mossgate's root wall.
- The Briar Lynx "waits in cover": it is a territorial creature that only shows when the player is within its notice range. It uses the existing notice and tell rules. No new behavior.
- The Mireling at the Sinks is a tier 3 creature visiting tier 2 land, the region's "early is allowed, and it hurts" sample, as the Fernside Thornling is in Dawnmeadow.

### Losing the way

Whisperwood is the landmark region (POW-M8-02 scope). The fog is the existing `fog` weather (notice at 55%), which here is the most common weather and the morning default. On top of that:

- Under the canopy (an overhead layer, POW-M8-02) the minimap shows only chunks the player has walked or mapped with Cartography. The Root Walk is always shown.
- Six landmarks read above the canopy from anywhere in the region, by day or by their light at night: the Great Bole of Mossgate (lanterns in its crown at night), the Lookout Pine at the Wardens' Lodge, the Hollow Oak, the white stones of the Fog Ring (deep wood), the Glimmerpool shine (a bright sky gap), and the Causeway beacon (lit only after the Veiled Stag is resolved).
- From every land chunk at least one landmark is on screen within 10 seconds of walking in any direction.
- Lanterns. A crafted lantern (Tinkering, tier 1) can be hung on any tree trunk and stays until the next week. The player can hang up to 12. They draw Lantern Moths at night.
- No timed "lost" penalty. Being lost costs only time and the creatures you meet.

## 4. Settlements

### Mossgate (hub)

About 3 x 3 chunks, ringed by the Great Bole's surface roots instead of a wall, with four root arches as gates. Laid out by the hub rules in design/02 (D18). The village reads as built in a tree, but plays on one ground level: decks and bridges are ground tiles drawn as raised boards, and the crown is an overhead layer. No height system is added.

```
                        N arch (Wardens' road)
              +----------------||-----------------+
              |  [h][h]    BURL ROW (craft row)   |
              |   [smithy][carpentry][silk loom]  |
              |   [apothecary][tinker][rune house]|
   W arch ====|  [h]     ROOT SQUARE      [h][h]  |==== E arch (Thornwall road)
  (Glimmer-   |       [Waystone in the hollow]    |      the Eaves
   pool path) |       [board][wall][spring pool]  |
              |  [INN: the Lantern Hollow]  [h]   |
              |  [Bough Market: Osric][stalls][h] |
              +----------------||-----------------+
                        S arch (Barkhollow road)
```

| District     | Holds                                                                                                                           | People                                |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Root Square  | Waystone in the hollow between two roots, request board, guild notice wall, spring pool, benches                                | Thessaly (by day)                     |
| Burl Row     | Smithy, carpentry, tailor (a silk loom), apothecary, tinker's shed, rune house                                                  | Edwy, Pim, Wynn, Liss, Fidget, Ondine |
| Inn          | The Lantern Hollow, inside a hollow trunk: bed, storage chest, cook pot, mirror                                                 | Tansy                                 |
| Bough Market | Osric's counter, two day stalls (stock rotates by weekday), market terminal                                                     | Osric                                 |
| Homes        | Eight root hollows with doors, each owned by a named person in section 9, plus one house plot for the player (M6 rules, Renown) |                                       |
| Gates        | Four root arches, each with a lantern post and a sign                                                                           | Wick (lights them at dusk)            |

Landmarks: the Great Bole (above the square), the Lantern Hollow's round door with its sign, the silk loom's hanging cloth on Burl Row.

### Barkhollow (woodcutters' camp)

A clearing of stumps, a sawpit, drying racks and a bowyer's shed, with an archery range of straw targets at 10, 20 and 30 tiles. Waystone by the sawpit. Hob and Corran. The best Logging in the region, and the start of the south road to the Sinks.

### Glimmerpool (fishers' camp)

Three huts on stilts at the lake's south shore, a jetty, smoking racks. Waystone on the jetty. Marrow. The Fogking (design/13) is caught here, at night in fog.

### The Wardens' Lodge (guild hall)

A long timber hall at the foot of the Lookout Pine, home of the Wardens of the Fog (design/12, guild 10). Pens for tamed creatures, a feeding trough, the pine's ladder to the lookout. Waystone at the pens. Ysolde, Greythorn and Kestrel. Members and Wardens Travelers meet here.

## 5. Wake points

None. New characters wake only in Dawnmeadow (D19).

Instead, Whisperwood has four **arrival points** where the routes from Dawnmeadow come out:

| #   | Arrival point       | Chunk | Comes from                                                 | Walk to Mossgate | On the way                                             |
| --- | ------------------- | ----- | ---------------------------------------------------------- | ---------------- | ------------------------------------------------------ |
| A1  | The trail camp      | 10,3  | Nothing since POW-M8-38 (the Fernside climb came out here) | 3 min            | A bedroll under a lean-to, below the Fern ledge        |
| A2  | Thornwall road end  | 11,4  | Thornwall Pass, after the Hedge Warden                     | 2.5 min          | The Root Walk's first lantern post, Moss Deer grazing  |
| A3  | Badger tunnel mouth | 11,6  | The badger tunnels behind the Badger Sett                  | 3 min            | A Barkback Beetle at its stump, a hidden Nutcache      |
| A4  | Wood road end       | 11,5  | The wood road, open to everyone (POW-M8-33)                | 2.5 min          | Moss Deer grazing, the first lantern post at the Eaves |

The first three each open straight into their own place, with an old stone arch to mark it from the wood's side (POW-M8-35). The walled landing yard that M4 left at Dawnmeadow's west edge is gone. Coming back through A2 or A3 needs nothing that going out did not: the pass and the sett let a traveler out the way they came in.

## 6. Waystones

Six: Mossgate Root Square, Barkhollow sawpit, Glimmerpool jetty, the Wardens' Lodge pens, the Eaves milestone (where the Thornwall road meets the Root Walk), and the Fog Ring (inside the white stones in the deep wood, hard to reach without getting lost). No walk on the Root Walk is longer than about two minutes from an attuned stone. The Fog Ring is the exception on purpose.

## 7. Routes out (freedom of route)

| Exit       | Leads to         | Easy way                                                 | Harder ways                                                                                                                                                               |
| ---------- | ---------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| East       | Dawnmeadow (T1)  | The wood road, open both ways from day one               | Thornwall Pass, once the Hedge Warden is resolved. The badger tunnels (Stealth 15 past the sett mother).                                                                  |
| South-west | Sunken Mire (T5) | Greywater Causeway pass dungeon and its regional boss    | The Reedwalk across the Sinks at night (Survival 30, poles over sinkholes, two rest points). Until the Sunken Mire is built (M9), all three end at a closed landing yard. |
| South      | The sea          | Driftwood Cove's jetty, once boats ship (POW-M8-05)      | None. The cove links Whisperwood to Saltreach's western islands by sea.                                                                                                   |
| North      | The Crown        | None. The cliffs are a true wall.                        | None in M8.                                                                                                                                                               |
| West       | Open sea         | None. The Greyfell scarp is a true wall down to the sea. | None.                                                                                                                                                                     |

Above-tier sights, at least three:

1. The floating stones of the Crown, seen from the Lookout Pine's top.
2. A drowned bell tower standing in the mire beyond the causeway, seen at dawn when the fog thins (tier 5).
3. A sea serpent's back rolling past Driftwood Cove on stormy afternoons (Saltreach's open sea, tier 3).

## 8. Dungeons and bosses

Four dungeons, twelve mini-dungeons, one field boss, one regional boss, on the POW-M4-08 framework. Each dungeon teaches one idea, twists it, tests it at the boss, and keeps one secret for a return visit. Target loadout for the three main dungeons: any weapon skill at 18 to 25, crafted tier 2 armor, three tier 2 dishes.

### The Wending (fog maze)

Under the deep wood, a cave system where fog pools in the low rooms. **Idea:** finding the way. Rooms loop back on each other until the player marks them. Hanging a lantern in a room makes it count as known; a Cartography map shows the true links. Twist: the fog lifts and falls on a timer, and lifted fog shows a different set of open passages. Boss: **the Mothwife**, a great moth that hides in fog and draws Lantern Moths to the player's lights. Light the four braziers to burn the fog off her, or put your own lights out and fight by her glow. Return secret: a room that only exists while the fog is down, holding the Cartography band 30 manual's second source and a fragment slot (WW-F05). 25 to 35 minutes.

### Spinner's Deep

Web caverns under the Hollow Oak's south roots. **Idea:** sticking and cutting. Webs slow, hold, and carry vibration that wakes Gloom Spiders. Cut a web (any blade), burn it (Ember), or walk it slowly under Stealth without a tremor. Twist: silk is also a resource here, and harvesting the right strands (Foraging 20) opens a rope down to a lower gallery. Boss: **Mother Gloom**, a spider who fights from a web roof and drops when her anchor strands are cut or burnt. Non-combat route through the Deep: Stealth and silk harvesting. Return secret: the silk vault, a sealed cocoon room that needs Tailoring 25 to open (unwind the cocoon), holding rare silk and a chest. 25 to 35 minutes.

### The Hollow Oak

Inside the region's second-largest tree, climbing up through its rings. **Idea:** height and aim. Targets across gaps open bridges and lower ladders when hit by an arrow or any thrown or ranged attack. Twist: a fall drops you one floor, never more, so mistakes cost time, not progress. Boss: **the Canopy Talon**, a giant owl in the crown that circles and dives. Shoot the perch posts to deny it a landing; on the ground it is weak. Return secret: the heartwood room at the base, reached only by dropping down the trunk's centre from the crown with Gale's slow fall or Athletics 25. Holds a fragment slot (WW-F08) and an Archery manual's second source. 25 to 35 minutes.

### Greywater Causeway (pass dungeon)

An old stone causeway into the fen, half sunk, with drowned gatehouses. The easy way south-west to the Sunken Mire. **Idea:** fog and sound. In the causeway's thick fog the player sees only a short radius. Bells, frog calls and the lap of water tell where things are, and the HUD shows sound as directional ripples (the existing tell markers, which always show). Regional boss: **the Veiled Stag**, a pale stag the size of a hut that moves inside the fog. Three phases: charges out of the fog with a long tell; splits into two mirror images (only the real one leaves hoofprints); calls the fog in until the arena is blind and it fights by sound alone. 3 to 5 minutes at par.

Non-combat resolution: **the Warden's Lanterns.** Six lamp posts along the causeway, each in a different gatehouse. Lit in order (the order is the order the Wardens' old song names them, sung in the Lodge), the fog lifts. Then, at the stag's resting stone, Taming 30 and a Fine moss cake calm it. It bows and lets you pass. Same reward as the fight, different title line. The Causeway beacon (section 3) is lit either way.

Return secret: the toll-keeper's room in the last gatehouse, reached only by the Reedwalk from outside.

### Mini-dungeons (12)

| #   | Name                  | Where            | Idea (5 to 10 min)                                                                   |
| --- | --------------------- | ---------------- | ------------------------------------------------------------------------------------ |
| m1  | Lantern Hollow Cellar | Mossgate         | Nutcache Squirrels have stolen the inn's stores; chase them through root tunnels     |
| m2  | Sawpit Tunnels        | Barkhollow       | Collapsing props: prop the roof (Woodworking) or run                                 |
| m3  | Owl Tower             | Old wood         | A ruined watchtower full of nests; quiet feet or a fight on every floor              |
| m4  | Sunken Boathouse      | Glimmerpool      | Water level by the lake's daily rise and fall                                        |
| m5  | Fungus Gallery        | Old wood         | Spore clouds that confuse; mushrooms that light when touched                         |
| m6  | Beetle Mound          | Barkhollow woods | Barkback Beetles guard; lure them off with sap (Foraging)                            |
| m7  | The Burrow Maze       | The Eaves        | Moss Deer warren under a hill; a tamed creature finds the way (sniff), or chalk does |
| m8  | Smugglers' Stair      | Driftwood Cove   | A cliff stair cave that floods at high tide                                          |
| m9  | Hermit's Stump        | Deep wood        | Mother Agaric's cellar: potions, a locked book (Deciphering XP)                      |
| m10 | The Weeping Barrow    | The Sinks        | An old grave mound sinking into the fen; Mending lays the restless dead              |
| m11 | Wolf Den              | Deep wood        | A Fog Wolf den; feed the cubs and the pack leaves you be, or fight it                |
| m12 | Lookout Pine          | Wardens' Lodge   | Climb the pine's inside ladder; the key to the Fog Ring's hidden approach            |

### Field boss

**Greymaw**, an old fog bear, roams the old wood and the deep wood on a nightly route and stays out in fog. Hostile only at night. Two phases (swipes and a roar that calls the fog in; then a charge that breaks small trees). Can be avoided by watching its route from the Lookout Pine. Can be calmed instead of fought with Taming 30 and honey, in fog only.

## 9. People

19 named people. Schedules, homes, likes and friendship content are authored with POW-M8-03.

| Name          | Role                           | Home / work                      | Teaches or tests                            |
| ------------- | ------------------------------ | -------------------------------- | ------------------------------------------- |
| Thessaly      | Elder of Mossgate              | Root Square, the Bole house      | Threads, Renown                             |
| Sorrel        | Forager                        | Bough Market stall, the Eaves    | **Foraging Trials 30 and 50**               |
| Ysolde        | Head of the Wardens of the Fog | Wardens' Lodge                   | **Taming Trials 30 and 50**                 |
| Hob           | Bowyer                         | Barkhollow, the range            | **Archery Trials 30 and 50**                |
| Corran        | Woodcutter                     | Barkhollow sawpit                | Logging Trial 30                            |
| Pim           | Carpenter and bridge-builder   | Burl Row carpentry               | Woodworking Trial 30                        |
| Wick          | Lamplighter                    | The four arches, the Root Walk   | Survival Trial 30, the lantern posts        |
| Greythorn     | Ranger and mapper              | Wardens' Lodge                   | Cartography Trial 30                        |
| Nightjar      | A quiet one in the canopy      | Mossgate's crown (overhead walk) | Stealth Trial 30                            |
| Ondine        | Rune-reader                    | Burl Row rune house              | Hexing Trial 30                             |
| Liss          | Apothecary                     | Burl Row apothecary              | Mending Trial 30                            |
| Kestrel       | Wind-reader                    | Lookout Pine                     | Gale Trial 30                               |
| Tansy         | Innkeeper                      | The Lantern Hollow               | Performance Trial 30, the Wardens' old song |
| Osric         | Merchant                       | Bough Market counter             | Shop, requests                              |
| Edwy          | Smith                          | Burl Row smithy                  | Requests, tier 2 to 3 smithing stock        |
| Wynn          | Silk weaver                    | Burl Row silk loom               | Requests, silk                              |
| Fidget        | Tinker                         | Burl Row tinker's shed           | Requests, lanterns                          |
| Marrow        | Fisher                         | Glimmerpool                      | Requests, the Fogking                       |
| Mother Agaric | Hermit, mushroom-wife          | Hermit's Stump, deep wood        | A Singular (section 11)                     |

Rank 30 Trials here: 12 (Foraging, Taming, Archery, Logging, Woodworking, Survival, Cartography, Stealth, Hexing, Mending, Gale, Performance). Rank 50 Trials here: 3 (Foraging, Taming, Archery). Saltreach and Ironvale set rank 30 for the other 23 wired skills (their docs), and POW-M8-09 covers any gap, so every wired skill has a rank 30 Trial by the end of M8.

Partners: Pim, Wynn, Marrow and Tansy are eligible under design/13's rule. Thessaly, Ysolde, Wick and Mother Agaric are not (Threads and Singulars name them).

## 10. Requests and Threads

25 authored requests, 5 Threads. At least 8 have a non-combat solution (NC).

| #   | Title (working)           | Giver     | Shape                                                | NC  | est |
| --- | ------------------------- | --------- | ---------------------------------------------------- | --- | --- |
| r1  | Lamp Oil for the Walk     | Wick      | Alchemy oil for ten lantern posts                    | NC  | 10  |
| r2  | Squirrels in the Stores   | Tansy     | Clear m1 or bait the squirrels out                   | NC  | 10  |
| r3  | Fletching                 | Hob       | Gather Driftgull feathers (or trade for them)        | NC  | 8   |
| r4  | A Bow for the Range       | Hob       | Woodworking: a tier 2 bow of Fine quality            | NC  | 12  |
| r5  | Morels After Rain         | Sorrel    | Forage morels in the old wood after rain             | NC  | 8   |
| r6  | The Lost Fawn             | Ysolde    | Find a Moss Deer fawn in the Eaves fog; lead it home | NC  | 12  |
| r7  | Wolves at the Pens        | Ysolde    | Drive off a Fog Wolf pack at night                   |     | 12  |
| r8  | Props for the Sawpit      | Corran    | Clear m2's roof (Woodworking) or its creatures       |     | 10  |
| r9  | A Bridge Plank Short      | Pim       | Saw and plane six planks                             | NC  | 8   |
| r10 | Silk from the Deep        | Wynn      | Bring Gloom Spider silk from Spinner's Deep          |     | 15  |
| r11 | A Lantern That Lasts      | Fidget    | Tinker a lantern with a Fine wick                    | NC  | 10  |
| r12 | Moth Season               | Fidget    | Catch three Lantern Moths at night (net)             | NC  | 8   |
| r13 | The Crayfish Took My Line | Marrow    | Clear the jetty of Pale Crayfish                     |     | 8   |
| r14 | Smoke for the Racks       | Marrow    | Fell cherrywood and stack the smoking racks          | NC  | 8   |
| r15 | Greythorn's Missing Map   | Greythorn | Find the map dropped in the Wending                  |     | 15  |
| r16 | A Chart of the Sinks      | Greythorn | Map four chunks of the Sinks (Cartography)           | NC  | 12  |
| r17 | Readings at the Fog Ring  | Ondine    | Copy the carvings on the white stones (Deciphering)  | NC  | 12  |
| r18 | A Remedy for Thessaly     | Liss      | Brew a tier 2 tonic of Fine quality                  | NC  | 10  |
| r19 | The Owl in the Tower      | Kestrel   | Clear or pass m3 to reach the signal fire            |     | 10  |
| r20 | Stock for the Bough       | Osric     | Sell 10 Whisperwood goods                            | NC  | 10  |
| r21 | Honey for the Bear's Path | Osric     | Gather wild honey in the old wood                    | NC  | 8   |
| r22 | Edwy's Charcoal           | Edwy      | Burn charcoal at the sawpit kiln                     | NC  | 8   |
| r23 | The Thing at the Sinks    | Wick      | Deal with the tier 3 visitor                         |     | 15  |
| r24 | A Song for the Hollow     | Tansy     | Perform at the inn on a foggy night                  | NC  | 6   |
| r25 | Nightjar's Wager          | Nightjar  | Cross Mossgate's crown unseen by the guards          | NC  | 10  |

Threads (about 45 minutes each):

| #   | Thread                  | Centered on  | Shape                                                                                                                                      |
| --- | ----------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| t1  | Lights on the Root Walk | Wick, Fidget | The lantern posts keep going out. Find why (the Wending), refit them (Tinkering), relight the whole road.                                  |
| t2  | The Wardens' Oath       | Ysolde       | Earn a place with the Wardens: tame, feed, and stand a night watch at the pens. Opens the Lodge's inner hall.                              |
| t3  | The Bowyer's Yew        | Hob, Corran  | A yew old enough for a master bow. Find it, fell it without killing the tree, season the stave, build the bow.                             |
| t4  | The Mapmaker's Road     | Greythorn    | A lost Warden's map of an old road. Follow it across the region's POIs. Cartography and Deciphering.                                       |
| t5  | Silk and Salt           | Osric, Wynn  | A trade run: Whisperwood silk to Port Brine. Bartering, a pack animal through Dawnmeadow and down the coast road, or a boat from the cove. |

## 11. Singulars

Three. None is posted, hinted in a UI string, or marked on the map. Each starts from a trigger in the world.

| Singular          | Trigger                                                                      | Steps (sketch)                                                                                                          | Reward                                                 |
| ----------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| The Mushroom Ring | Stand inside the fairy ring in the old wood at midnight, in fog, three times | Bring Mother Agaric one of each of 9 mushrooms; eat her stew; wake at the ring with a riddle; answer it at the Fog Ring | A Hexing technique's second source, a mushroom cap hat |
| Twelve Lanterns   | Hang your own lantern in 12 different chunks of the deep wood                | Leave them lit for one night; follow the moths that gather to a thirteenth lantern no one hung                          | The Moth Lantern (unique light, never draws moths)     |
| The White Fawn    | Feed a Moss Deer by hand on 5 different days without hurting a deer          | A white fawn appears in the Eaves at dawn; follow it through fog to a glade outside the map; stay until noon            | A unique tameable look for Moss Deer, Taming XP        |

## 12. Points of interest (30)

| Kind     | Count | Examples                                                                                                                                           |
| -------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shrines  | 6     | The Moss Shrine (Mending), a root shrine to the Bole, a wind chime glade (Gale), the stag stone, a spring shrine at Glimmerpool, the Fog Ring      |
| Vistas   | 6     | The Lookout Pine, the Fern ledge, the Hollow Oak's crown, the Glimmerpool shine at noon, the cove cliffs, the causeway's first gatehouse roof      |
| Wrecks   | 4     | A fallen giant tree you walk through, a collapsed bridge on the Hushbrook, a beached longboat at the cove, an abandoned Warden camp                |
| Hermits  | 4     | Mother Agaric's stump, a beekeeper in the old wood, a woodcarver who never speaks, a lost Traveler's camp (M8-10 fills it)                         |
| Puzzles  | 6     | Echo stones that answer a song, a root gate that opens to Mending, a moth-lit path, a deer-stone circle, a weighted log bridge, a mushroom clock   |
| Oddities | 4     | A tree with a door and nothing behind it, a hanging garden of glass bottles, a stump with a hundred carved names, a fox that follows you for a day |

The bake check (POW-M4-11) still requires every land chunk to hold at least one discoverable. Node clusters cover the rest, and in Whisperwood they lean to the region's supply (flax, briar, glowcaps, nightshade, river banks, silk webs; `src/content/world/regions.ts`) and the tier 2 to 3 woods.

## 13. Secrets and lore slots

Return-visit secrets: one per dungeon (section 8).

Region secrets (more than a fifth reached by a non-combat skill):

| Secret                         | How                                                    |
| ------------------------------ | ------------------------------------------------------ |
| The glade outside the map      | The White Fawn (section 11), or Cartography 30         |
| The echo stones' chamber       | A Performance song at rank 30                          |
| The Hushbrook's falls cave     | Swim the falls pool at Athletics 25                    |
| The woodcarver's workshop      | Bring him a Fine carving; he lets you in               |
| The Fog Ring's hidden approach | The key from m12, or walk in only when the fog is down |
| The drowned gatehouse cellar   | Tide technique lowers the water, or Delving            |

Lore fragment slots (content arrives in M10): WW-F01 the Great Bole's crown, WW-F02 Thessaly's house, WW-F03 the Fog Ring, WW-F04 the stag stone, WW-F05 the Wending fogless room, WW-F06 Spinner's Deep silk vault, WW-F07 the woodcarver's workshop, WW-F08 the Hollow Oak heartwood, WW-F09 the causeway toll-keeper's room, WW-F10 the drowned gatehouse cellar, WW-F11 the abandoned Warden camp, WW-F12 the fallen giant tree, WW-F13 the echo stones' chamber, WW-F14 the Hushbrook falls cave, WW-F15 the drowned bell tower sightline, WW-F16 the beached longboat, WW-F17 the glade outside the map, WW-F18 the Lookout Pine top.

## 14. Pacing

Planning estimates, summed by `tools/pacing-ledger` per region.

| Source                        | Count | Minutes each | Minutes                |
| ----------------------------- | ----- | ------------ | ---------------------- |
| Dungeons                      | 4     | 20 to 35     | 130                    |
| Mini-dungeons                 | 12    | 8            | 96                     |
| Points of interest            | 30    | 4            | 120                    |
| Requests                      | 25    | about 10     | 255                    |
| Threads                       | 5     | 45           | 225                    |
| Rank 30 Trials                | 12    | 10           | 120                    |
| Rank 50 Trials                | 3     | 15           | 45                     |
| Singulars                     | 3     | 30           | 90                     |
| Field boss, Waystones, routes |       |              | 90                     |
| **Authored total**            |       |              | **1,171 (about 20 h)** |

The last line is Greymaw (30), the six Waystones (5 each, 30) and the two harder ways in, the Reedwalk and the Fog Ring's hidden approach (15 each, 30).

First pass target (about 6 hours): arrive, Mossgate, one dungeon, a handful of requests, one Thread, the Causeway. Regional 100% target (about 20 hours): the authored total plus skill time toward the Trials.
