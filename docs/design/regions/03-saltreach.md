# Region 3: Saltreach

Tier 3. Coast, cliffs, islands. Hub: Port Brine, the largest town in the game and home of the Market. The sea is the region's other half.

This document follows the pattern set by [01-dawnmeadow](01-dawnmeadow.md): same sections, same order. The region spec (`src/content/regions/saltreach/`, POW-M8-04) is authoritative for coordinates. This doc is authoritative for intent, names and counts. If the two disagree, raise a Design Query.

Executors do not need design/08 for this document. Lore fragment slots are listed by position only.

## 1. Identity

- **Feeling.** Salt wind, gulls, a harbor bell, a town that is always busier than the player. Bright days, sudden storms. The tide comes in and out twice a day, and the land changes with it.
- **Signature activities.** Fishing, Bartering, sailing. The Market hall is here, and so is market day. Every Trial at ranks 30 and 50 for Fishing and Bartering lives in Saltreach.
- **What the player leaves with.** A boat, tier 3 to 4 gear, a place on the Market, a dozen more skills past 30, a feel for the tide clock, and the cliff stair north to Ironvale.

## 2. Map sketch

12 x 12 chunks (384 x 384 tiles), more than a third of it sea. One cell is one chunk. North is up. Saltreach's west edge meets Dawnmeadow's coast road (Dawnmeadow chunks 11,4 to 11,7).

```
      0   1   2   3   4   5   6   7   8   9  10  11
  0   ^   ^   ^   ^   ^   ^   P   ^   ^   ^   ^   ^     ^  foothill cliffs (true wall but for P)
  1   ^   h   h   k   k   k   k   G   k   ^   ~   ~     P  the Wyrmstair (pass, north)
  2   h   h   f   f   k   k   c   c   c   ~   ~   ~     h  heath            k  cliff top
  3   h   f   F   f   b   B   B   B   S   ~   ~   ~     G  Gullrock         c  cliffs and sea stacks
  4   E   f   f   s   B   B   B   H   ~   ~   T   ~     S  the Shrieking Stacks
  5   E   s   s   s   B   B   B   H   ~   ~   ~   ~     f  Brinefield farms F  Brinefield (hamlet)
  6   E   d   d   s   s   t   t   ~   ~   W   ~   ~     B  Port Brine (hub) H  harbor piers
  7   E   d   d   d   t   t   L   ~   ~   ~   ~   ~     b  town fields      s  salt pans
  8   ~   d   d   ~   ~   ~   ~   ~   g   ~   ~   ~     d  dunes            t  tide flats
  9   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~     L  Lampwick Isle    T  the Twins
 10   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~     W  Wreck Isle       g  Gannet Rock
 11   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~   ~     E  coast road from Dawnmeadow   ~  sea
```

Roads: the coast road comes in from Dawnmeadow at E, runs past the dunes and the salt pans, and enters Port Brine's west gate. A farm road north to Brinefield. The cliff road from Port Brine's north gate up to Gullrock and along the cliff top to the foot of the Wyrmstair. A causeway path across the tide flats to Lampwick Isle, walkable only at low tide.

The open sea to the east and south is for boats (POW-M8-05). The western sea route runs along Dawnmeadow's south coast to Whisperwood's Driftwood Cove.

## 3. Zones and spawn ramp

Sub-steps inside tier 3 are a, b and c.

| Zone             | Chunks (rough) | Step | Day roster (temperament)                                                                                | Night roster (temperament)                                      |
| ---------------- | -------------- | ---- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Dunes and road   | E, d           | a    | Sand Hopper (skittish, swarm), Shore Otter (curious), Shellback Tortoise (defensive)                    | Saltwisp (curious, flyer), Dune Jackal (hostile, pack)          |
| Salt pans        | s              | a    | Saltcrab (defensive, guard), Brine Slug (territorial), Sand Hopper (skittish)                           | Saltwisp (curious), Brine Slug (territorial)                    |
| Brinefield farms | f, F, b        | a    | Cliff Goat (skittish, herd), Gull Raider (skirmisher, flyer, steals fish), Dune Jackal (hostile, pack)  | Dune Jackal (hostile, pack), Wreck Rat (hostile, swarm, barns)  |
| Tide flats       | t              | b    | Saltcrab (defensive), Kelp Lurker (hostile, waits in tide pools), Jellyfloat (territorial, shallows)    | Drowned Sailor (hostile), Kelp Lurker (hostile)                 |
| Heath            | h              | b    | Cliff Goat (skittish), Storm Petrel (skittish, flyer flock), Barnacle Brute (territorial, guard, rocks) | Dune Jackal (hostile, pack), Saltwisp (curious)                 |
| Cliff top        | k, c, G        | c    | Razorbeak (territorial, flyer, at nests), Cliff Goat (skittish), **Slagback** (hostile, tier 4 visitor) | Razorbeak (territorial), Drowned Sailor (hostile, near wrecks)  |
| Islands          | L, T, W, g     | c    | Barnacle Brute (territorial, guard), Razorbeak (territorial), Wreck Rat (hostile, swarm)                | Drowned Sailor (hostile), Saltwisp (curious)                    |
| Open sea         | ~              | b    | Reef Eel (hostile, near rocks), Jellyfloat (territorial)                                                | Reef Eel (hostile), **Coilback** (hostile, sea serpent, storms) |

Dungeon-only creatures: Coral Crawler (hostile, burrower), Cave Shrieker (territorial, flyer, dark rooms only).

Sea creatures and hazards are authored here and wired with boats (POW-M8-05): Reef Eel, Jellyfloat, Coilback, and the Reef Shark (hostile, open sea, far from land).

Total distinct creatures: 21 tier 3 and one tier 4 visitor (Slagback, from Ironvale's foothills). Bosses are in section 8.

Rules (Dawnmeadow's rules hold, plus these):

- No hostile or territorial spawn within 12 tiles of a road, a Waystone, Port Brine's walls or a dock.
- The tide flats and the lower beaches flood at high tide. Nothing that spawns there can strand the player: the tide warns by a bell from Lampwick Isle one in-game hour (two real minutes) before the flats close, and a player caught on the flats is floated to the nearest shore at the cost of their stamina, never drowned.
- The Slagback on the cliff top is a tier 4 creature visiting tier 3 land, the region's "early is allowed, and it hurts" sample.

### The tide clock

The tide is a daily cycle (POW-M8-04): low tide twice a day, at in-game times that move by about an hour a day, so the week has early and late tides. The range swells and shrinks over the week: some lows are shallow, and one low each week is the lowest, which a few secrets wait for. Low tide opens the Lampwick causeway, the sunken chapel (m7), tide pools full of shellfish, and two beach caves. High tide floods them and brings fish in close. The tide table is a POI in Port Brine's square (a carved board that always shows the next two tides), and the harbor bell rings at each turn.

## 4. Settlements

### Port Brine (hub)

About 3 x 3 chunks of town on the land, walled on the landward side, plus the harbor piers along its east edge. Laid out by the hub rules in design/02 (D18). It is the largest hub: more homes, more stalls, and the Market hall.

```
                       N gate (cliff road)
            +-----------------||------------------+
            | [h][h]  ROPEWALK STREET (craft row)  |~~ piers
            |  [smithy][shipwright][sail loft]     |== [Quiet Hooks hall, long pier]
            |  [apothecary][tinker][rune house]    |== [boat docks]
  W gate ===|  [h]     HARBOR SQUARE       [h][h]  |== [fish market quay]
  (coast    |   [Waystone][board][wall][tide board]|
   road)    |  [INN: the Salted Anchor]  [Ledger   |
            |  [MARKET HALL]  [quay stalls]  house]|
            |  [h][h][h]   [h][h]   [h][h]         |
            +-----------------||------------------+
                       S gate (salt pans, flats)
```

| District        | Holds                                                                                                         | People                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Harbor Square   | Waystone, request board, guild notice wall, fountain, the tide board, the harbor bell                         | Harbormaster Quill (by day)               |
| Ropewalk Street | Smithy, shipwright's yard (workbench, boat building), sail loft (loom), apothecary, tinker's shed, rune house | Iona, Dunstan, Perrin, Vell, Tibbet, Juno |
| Inn             | The Salted Anchor: bed, storage chest, cook pot, mirror                                                       | Dagny                                     |
| Market Hall     | The Market's hub (design/05): a large hall of counters and the main terminal. Market day fills it             | Orrin (clerk)                             |
| Quay stalls     | Day stalls along the quay, stock by weekday, the fish market at dawn                                          | Traveler sellers                          |
| Ledger house    | Hall of the Brine Ledger Company (design/12, guild 6)                                                         | Ottilie                                   |
| Piers           | Long pier with the Quiet Hooks hall (guild 5), boat docks, fish market quay                                   | Gannet                                    |
| Homes           | Twelve houses and two house plots for the player (M6 rules, Renown)                                           |                                           |

Landmarks: the harbor bell tower, the Market Hall's copper roof, the long pier's lamp at night.

Market day (design/07): weekly. Port Brine fills with Travelers, rare goods come up on the Market, and the quay stalls double. The hub must hold the frame budget on market day (POW-M8-04 acceptance).

### Brinefield (farming hamlet)

Salt-wind farms on the heath edge, fed with kelp. Three farms, a barn, goat pens. Waystone by the well. Ruth. The region's best farmland for coastal crops, and leased plots after Farming 15.

### Gullrock (cliff village)

Houses clinging to the cliff top above the sea stacks, rope ladders down to egg ledges. Waystone at the lookout. Maren. The cliff road north to the Wyrmstair starts here.

### Lampwick Isle (lighthouse)

A tidal island with a lighthouse, reached on foot at low tide or by boat. Waystone at the lighthouse door. Abel the keeper. The Tidewell dungeon is under it.

## 5. Wake points

None. New characters wake only in Dawnmeadow (D19).

Arrival points:

| #   | Arrival point        | Chunk | Comes from                                  | Walk to Port Brine | On the way                                      |
| --- | -------------------- | ----- | ------------------------------------------- | ------------------ | ----------------------------------------------- |
| A1  | Coast road milestone | 0,5   | Dawnmeadow's coast road from Reedmouth      | 2.5 min            | Dunes, the salt pans, Port Brine's bell in view |
| A2  | Port Brine docks     | 7,4   | Any boat, including from Whisperwood's cove | 0 min              | The harbor                                      |

## 6. Waystones

Six: Harbor Square, Brinefield well, Gullrock lookout, Lampwick lighthouse door (reachable on foot only at low tide), the salt pans' weigh house, and Wreck Isle (by boat only). No walk on land is longer than about two minutes from an attuned stone.

## 7. Routes out (freedom of route)

| Exit     | Leads to         | Easy way                                         | Harder ways                                                                                                                                                        |
| -------- | ---------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| West     | Dawnmeadow (T1)  | The coast road, open both ways                   | By boat along the south coast.                                                                                                                                     |
| North    | Ironvale (T4)    | The Wyrmstair pass dungeon and its regional boss | The goat path up the Gullrock cliffs (Athletics 30, or riding a tamed Cliff Goat); the old salt mine's flooded drift (Delving, or Tide 30 to hold the water back). |
| East     | Open sea         | Boats (POW-M8-05)                                | None. Islands with secrets; the far sea stays closed in M8.                                                                                                        |
| South    | Open sea         | Boats                                            | None.                                                                                                                                                              |
| Sea west | Whisperwood (T2) | Boat to Driftwood Cove                           | None.                                                                                                                                                              |

Above-tier sights, at least three:

1. The furnace glow of Ironvale's Anvil Rest on the northern skyline at night, seen from Gullrock (tier 4).
2. The floating stones of the Crown, faint in the far north-west on a clear day from the cliff top.
3. Coilback's back in a storm, and once a season a ship's lantern far out at sea where no boat can yet go.

## 8. Dungeons and bosses

Four dungeons, twelve mini-dungeons, one field boss, one regional boss, on the POW-M4-08 framework. Target loadout for the three main dungeons: any weapon skill at 25 to 32, crafted tier 3 armor, three tier 3 dishes.

### The Tidewell

Under Lampwick lighthouse, a well shaft and sea caves. **Idea:** the tide clock. The dungeon floods and drains with the real tide (section 3): some rooms are only open at low tide, some only reachable by swimming at high tide. The player plans the descent around the turn. Twist: the old keeper's sluice can hold the water for one turn, once per visit. Boss: **the Sea Hag's Crab**, a giant hermit crab in a wrecked bell, fought at low tide on open sand or at high tide in the water (where it is faster). Return secret: the deepest grotto, open only at the lowest tide of the week, holding a fragment slot (SR-F06) and a Tide manual's second source. 25 to 35 minutes, plus any wait for the tide.

### The Wreck of the Merrow

A ship graveyard on Wreck Isle, hulls lashed together into one ruin. **Idea:** weight and tilt. Decks list when cargo moves: push barrels to one side and the deck tips, sliding loose things (and creatures) the other way. Twist: the player's own weight counts on the smallest boats. Boss: **the Drowned Captain**, who fights on a deck the player can tip by cutting ballast lines; at each tip he slides and is open. Return secret: the captain's sea chest, reached by tilting the whole flagship, which needs two barrels the player brings from Port Brine. 25 to 35 minutes.

### The Shrieking Stacks

Sea stacks off Gullrock, joined by rope bridges and caves through the rock. **Idea:** wind. Gusts come on a rhythm and push the player across bridges and ledges. Read the rhythm (flags show it), shelter behind rock, or cancel a gust with a Gale technique. Twist: some gaps can only be crossed by riding a gust. Boss: **the Razorbeak Queen**, who rides the wind and dives on the gust beats. Non-combat route: Stealth past the nests at the gust beats. Return secret: the eye of the stack, a cave open only in a storm (Gale 30 holds the door against the wind). 20 to 30 minutes.

### The Wyrmstair (pass dungeon)

A carved stair through the cliffs north to Ironvale's foothills, half flooded, where a sea serpent has made its nest. **Idea:** a living floor. Old Coil's body runs through the stair's caves, and its coils are bridges, walls and lifts that move as it breathes. Ride a coil up to a ledge, wait for it to pass, never stand on it when it wakes. Regional boss: **Old Coil**, a great sea serpent. Three phases: strikes from the water with long tells; drags its coils across the arena as moving walls; floods the cave and fights from the surface. 3 to 5 minutes at par.

Non-combat resolution: **the Feeding Pool.** The stair's old keepers fed the serpent. Fill the feeding pool at the stair's foot with five rare fish, each caught at its own tide and weather (Fishing 30), then sing the keepers' shanty (the words are on a plaque in the Quiet Hooks hall). Old Coil eats and sleeps, and its coils become a still bridge. Same reward as the fight, different title line.

Return secret: the keepers' room at the top of the stair, reached only by the goat path from outside.

### Mini-dungeons (12)

| #   | Name                | Where       | Idea (5 to 10 min)                                                   |
| --- | ------------------- | ----------- | -------------------------------------------------------------------- |
| m1  | Harbor Cellar       | Port Brine  | Wreck Rats in the fish stores; ice blocks to push into a choke       |
| m2  | Rope Loft           | Port Brine  | Climb the rigging of a ship in dry dock; loose ropes swing           |
| m3  | Old Salt Mine       | Salt pans   | Brine pools that heal and hurt; the flooded drift north (section 7)  |
| m4  | Smugglers' Run      | Dunes       | A tunnel that opens only at low tide, with a cart on rails           |
| m5  | Gull Tower          | Cliff top   | Gull Raiders steal an item and fly to the top; climb after it        |
| m6  | Kelp Forest Grotto  | Tide flats  | Swim between air pockets at high tide                                |
| m7  | Sunken Chapel       | Tide flats  | Open at low tide only; Barnacle Brutes asleep in the pews            |
| m8  | Crab Warren         | Gannet Rock | Saltcrab tunnels; one guard crab for each door                       |
| m9  | Customs House Vault | Port Brine  | A locked vault; three ledgers to read for the code (Deciphering XP)  |
| m10 | The Bell Buoy       | Open sea    | A buoy with a hatch; boat only; a ladder down into a sunken room     |
| m11 | Hermit's Sea Cave   | Gullrock    | A hermit's notes on the tides; climb out at low tide or swim at high |
| m12 | Goat Path Lookout   | Heath       | A watch hut; the key to the goat path's last rest point              |

### Field boss

**Kingclaw**, a saltcrab the size of a fishing boat, walks the tide line from the salt pans to the dunes at every low tide and digs in at high tide. Territorial. Two phases (claws and a shell spin; then it digs and erupts under the player). Can be avoided by watching the tide. Can be calmed with Taming 30 and a basket of fresh fish, at low tide only.

## 9. People

18 named people. Schedules, homes, likes and friendship content are authored with POW-M8-06.

| Name       | Role                               | Home / work                              | Teaches or tests                           |
| ---------- | ---------------------------------- | ---------------------------------------- | ------------------------------------------ |
| Quill      | Harbormaster                       | Harbor Square, the bell tower            | Threads, Renown                            |
| Gannet     | Master of the Quiet Hooks          | The long pier                            | **Fishing Trials 30 and 50**               |
| Ottilie    | Factor of the Brine Ledger Company | The Ledger house                         | **Bartering Trials 30 and 50**             |
| Sister Ebb | Keeper of the sea shrine           | The shrine on the tide flats             | Tide Trial 30                              |
| Dagny      | Cook and innkeeper                 | The Salted Anchor                        | Cooking Trial 30                           |
| Perrin     | Sailmaker                          | Ropewalk Street sail loft                | Tailoring Trial 30, boat sails             |
| Vell       | Apothecary                         | Ropewalk Street apothecary               | Alchemy Trial 30                           |
| Halvard    | Sergeant of the harbor guard       | West gate, the guard house               | Polearms Trial 30                          |
| Brannagh   | Dockhand and pit fighter           | The quay                                 | Unarmed Trial 30                           |
| Sprat      | Ropewalker and acrobat             | The Rope Loft, market days in the square | Evasion Trial 30                           |
| Maren      | Egg climber                        | Gullrock                                 | Athletics Trial 30                         |
| Abel       | Lighthouse keeper                  | Lampwick Isle                            | Deciphering Trial 30 (the old signal logs) |
| Ruth       | Farmer                             | Brinefield                               | Farming Trial 30                           |
| Dunstan    | Shipwright                         | Ropewalk Street shipwright's yard        | Boats (POW-M8-05), requests                |
| Orrin      | Market clerk                       | Market Hall                              | The Market, market day                     |
| Iona       | Smith                              | Ropewalk Street smithy                   | Requests, tier 3 to 4 stock                |
| Tibbet     | Tinker                             | Ropewalk Street tinker's shed            | Requests, the tide board, boat fittings    |
| Juno       | Rune-reader                        | Ropewalk Street rune house               | Requests, the lighthouse code              |

Rank 30 Trials here: 12 (Fishing, Bartering, Tide, Cooking, Tailoring, Alchemy, Polearms, Unarmed, Evasion, Athletics, Deciphering, Farming). Rank 50 Trials here: 2 (Fishing, Bartering). With Whisperwood's 12, Ironvale's 11 and POW-M8-09, every wired skill has a rank 30 Trial by the end of M8.

Partners: Dagny, Perrin, Sprat and Iona are eligible under design/13's rule. Quill, Gannet, Ottilie and Abel are not (Threads and the pass resolution name them).

## 10. Requests and Threads

25 authored requests, 5 Threads. At least 8 have a non-combat solution (NC).

| #   | Title (working)           | Giver      | Shape                                                 | NC  | est |
| --- | ------------------------- | ---------- | ----------------------------------------------------- | --- | --- |
| r1  | Fresh for the Fish Market | Gannet     | Land six fish at dawn                                 | NC  | 8   |
| r2  | Rats in the Ice House     | Dagny      | Clear m1 or set Snares                                | NC  | 10  |
| r3  | A Chowder Worth the Name  | Dagny      | Cook a tier 3 chowder of Fine quality                 | NC  | 10  |
| r4  | Canvas for the Merrow     | Perrin     | Tailor a sail from tier 3 canvas                      | NC  | 12  |
| r5  | A Hull Patch              | Dunstan    | Woodworking: six tarred planks                        | NC  | 10  |
| r6  | Pitch from the Pines      | Dunstan    | Gather resin on the heath and boil pitch              | NC  | 8   |
| r7  | The Gull Thief            | Quill      | Recover the harbor seal from m5                       |     | 10  |
| r8  | Jackals at the Pens       | Ruth       | Drive off a Dune Jackal pack at night                 |     | 12  |
| r9  | Kelp for the Fields       | Ruth       | Gather kelp at low tide                               | NC  | 8   |
| r10 | A Price on Salt           | Ottilie    | Buy low, sell high: turn a profit on salt over a week | NC  | 12  |
| r11 | The Short Ledger          | Ottilie    | Find the missing page in the Customs House Vault (m9) | NC  | 12  |
| r12 | Lamp Oil for Lampwick     | Abel       | Alchemy oil, carried over at low tide                 | NC  | 10  |
| r13 | The Signal Log            | Abel       | Read three old signal logs (Deciphering)              | NC  | 12  |
| r14 | A Tonic for the Crossing  | Vell       | Brew a seasickness tonic                              | NC  | 8   |
| r15 | Eggs from the Ledges      | Maren      | Climb for razorbeak eggs without breaking any         | NC  | 10  |
| r16 | Crabs on the Causeway     | Halvard    | Clear the causeway of Saltcrabs before the tide       |     | 10  |
| r17 | A Pike for the Watch      | Halvard    | Craft a tier 3 polearm of Fine quality                | NC  | 12  |
| r18 | Brannagh's Challenge      | Brannagh   | Win three rounds at the quay ring                     |     | 8   |
| r19 | Sprat's Wire              | Sprat      | Cross the Rope Loft without a fall                    | NC  | 8   |
| r20 | Market Day Rush           | Orrin      | Fill five buy orders on market day                    | NC  | 10  |
| r21 | Nails and Rivets          | Iona       | Smith 40 tier 3 nails for the yard                    | NC  | 8   |
| r22 | Fix the Tide Board        | Tibbet     | Tinker the tide board's gears                         | NC  | 10  |
| r23 | What Walks the Cliff      | Maren      | Deal with the tier 4 visitor                          |     | 15  |
| r24 | Offerings for the Shrine  | Sister Ebb | Leave shells at the shrine at three low tides         | NC  | 8   |
| r25 | A Song on the Pier        | Gannet     | Perform the keepers' shanty on the long pier at dusk  | NC  | 6   |

Threads (about 45 minutes each):

| #   | Thread                  | Centered on        | Shape                                                                                                          |
| --- | ----------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------- |
| t1  | Your First Keel         | Dunstan, Perrin    | Build the player's first boat: timber, pitch, a sail, and a maiden run to the Twins. The way into sailing.     |
| t2  | The Light Goes Out      | Abel               | Lampwick's lamp fails on stormy nights. Find why (the Tidewell), fix the lens (Tinkering), keep a storm watch. |
| t3  | A Seat at the Ledger    | Ottilie, Orrin     | Earn a trading seat: a week of Market deals, a rival house, and a bargain struck on market day.                |
| t4  | The Wreck of the Merrow | Quill              | What sank the Merrow. Salvage, logs and the Drowned Captain.                                                   |
| t5  | The Keepers' Shanty     | Gannet, Sister Ebb | Gather the shanty's verses from the islands' POIs. Leads to the Feeding Pool.                                  |

## 11. Singulars

Three. None is posted, hinted in a UI string, or marked on the map. Each starts from a trigger in the world.

| Singular              | Trigger                                                           | Steps (sketch)                                                                                                                   | Reward                                                   |
| --------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| The Message in Glass  | Pick up a bottle on the dunes at the week's lowest tide           | The note names a place in a code (Deciphering); find six more bottles on six islands and beaches; meet the writer's boat at dawn | A unique boat pennant, a map of a sea cave               |
| The Gull Who Owes You | Feed the one-legged gull on the long pier on 7 days in a row      | It starts bringing you things; on the seventh day it leads you to a cliff ledge nobody can reach on foot                         | A Gale technique's second source, a gull-feather trinket |
| Every Tide Table      | Stand on the tide board at each of the four tide turns in one day | Sleep on Lampwick Isle; at the lowest tide a stair appears below the lighthouse                                                  | The Keeper's Coat (unique look, warmer in storms)        |

## 12. Points of interest (30)

| Kind     | Count | Examples                                                                                                                                   |
| -------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Shrines  | 6     | The sea shrine on the flats (Tide), a cliff cairn (Gale), a fishers' idol on the pier, a salt shrine, a drowned bell, a shell circle       |
| Vistas   | 6     | Gullrock lookout, the lighthouse gallery, the Market Hall roof, the Wyrmstair's first landing, Gannet Rock's summit, the dunes at sunset   |
| Wrecks   | 4     | A whaler's ribs on the dunes, a capsized ferry at the Twins, an anchor in the salt pans, a lifeboat on the cliff top                       |
| Hermits  | 4     | A beachcomber, a retired captain, a kelp-wife, a lost Traveler's camp (M8-10 fills it)                                                     |
| Puzzles  | 6     | Bells on the stacks rung by the wind, a tide-gated door, a lantern code at the pier, a weighted crane, a shell mosaic, a ship's wheel lock |
| Oddities | 4     | A rowboat that drifts back every dawn, a gull that wears a hat, a room in the Ledger house with no door, a fish market sign that changes   |

Islands are POIs and secrets. The Twins, Wreck Isle, Gannet Rock and Lampwick Isle each hold at least two discoverables.

## 13. Secrets and lore slots

Return-visit secrets: one per dungeon (section 8).

Region secrets (more than a fifth reached by a non-combat skill):

| Secret                       | How                                                                    |
| ---------------------------- | ---------------------------------------------------------------------- |
| The bells on the stacks      | Ring them in the order the wind plays them (Performance)               |
| The tide-gated door          | Open it at the week's lowest tide                                      |
| The retired captain's chart  | Bring him a Fine fish pie; he tells you the bearing                    |
| The Twins' hidden cove       | Sail between the Twins at high tide (Cartography 30 shows the channel) |
| The salt mine's crystal room | Mine the salt wall at Mining 30                                        |
| The Market's old floor       | A Bartering 50 favor from Ottilie opens the cellar                     |

Lore fragment slots (content arrives in M10): SR-F01 the harbor bell tower, SR-F02 the Market Hall cellar, SR-F03 the tide board, SR-F04 the Ledger house's doorless room, SR-F05 Lampwick lighthouse gallery, SR-F06 the Tidewell's deepest grotto, SR-F07 the Merrow's captain's chest, SR-F08 the eye of the stack, SR-F09 the Wyrmstair keepers' room, SR-F10 the sea shrine, SR-F11 the salt mine's crystal room, SR-F12 the whaler's ribs, SR-F13 the Twins' hidden cove, SR-F14 Gannet Rock's summit, SR-F15 the far lantern sightline, SR-F16 the capsized ferry, SR-F17 the drowned bell, SR-F18 the retired captain's house.

## 14. Pacing

Planning estimates, summed by `tools/pacing-ledger` per region.

| Source                        | Count | Minutes each | Minutes                |
| ----------------------------- | ----- | ------------ | ---------------------- |
| Dungeons                      | 4     | 20 to 35     | 125                    |
| Mini-dungeons                 | 12    | 8            | 96                     |
| Points of interest            | 30    | 4            | 120                    |
| Requests                      | 25    | about 10     | 247                    |
| Threads                       | 5     | 45           | 225                    |
| Rank 30 Trials                | 12    | 10           | 120                    |
| Rank 50 Trials                | 2     | 15           | 30                     |
| Singulars                     | 3     | 30           | 90                     |
| Field boss, Waystones, routes |       |              | 90                     |
| **Authored total**            |       |              | **1,143 (about 19 h)** |

The last line is Kingclaw (30), the six Waystones (5 each, 30) and the two harder ways north, the goat path and the salt mine's drift (15 each, 30). Sailing time between islands is not counted here; POW-M8-05 measures it.

First pass target (about 6 hours): the coast road, Port Brine, the Market, a first boat, one dungeon, a handful of requests, one Thread, the Wyrmstair. Regional 100% target (about 19 hours): the authored total plus skill time toward the Trials.
