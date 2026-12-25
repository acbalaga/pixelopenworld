# Region 4: Ironvale

Tier 4. Foothills, mines, quarries. Hub: Anvil Rest, a mining town of forges and rail yards. The first big guild halls outside Hearthford.

This document follows the pattern set by [01-dawnmeadow](01-dawnmeadow.md): same sections, same order. The region spec (`src/content/regions/ironvale/`, POW-M8-07) is authoritative for coordinates. This doc is authoritative for intent, names and counts. If the two disagree, raise a Design Query.

Executors do not need design/08 for this document. Lore fragment slots are listed by position only.

## 1. Identity

- **Feeling.** Smoke and stone, a hammer always ringing somewhere, rails that tick as carts go by, steam off the hot springs on a cold morning. Hard work and the people proud of it. Underground is half the region.
- **Signature activities.** Mining, Smithing, Tinkering. Claimable mine shafts make Ironvale the first place Routines feel like a business. Every Trial at ranks 30 and 50 for the three signature skills lives here.
- **What the player leaves with.** Tier 4 to 5 gear they forged themselves, a claimed shaft with workers on it, a seat in a guild hall, the rest of their skills past 30, and the Highgate open toward Frostspine.

## 2. Map sketch

12 x 12 chunks (384 x 384 tiles). One cell is one chunk. North is up. Ironvale's south edge meets the top of Saltreach's Wyrmstair (Saltreach chunk 6,0).

```
      0   1   2   3   4   5   6   7   8   9  10  11
  0   ^   ^   ^   ^   ^   P   ^   ^   ^   ^   ^   ^     ^  peaks and scarps (true walls but for P)
  1   ^   x   x   f   f   p   p   f   f   O   f   ^     P  the Highgate (pass, north)
  2   ^   x   q   q   f   f   p   f   f   f   f   ^     p  high pass approach  O  Oathhold
  3   ^   q   q   Q   m   m   f   w   w   C   F   ^     f  the Fells           x  old works
  4   ^   q   m   m   m   A   A   A   w   w   w   ^     q  quarries            Q  the Quarry Cut
  5   ^   m   N   m   A   A   A   A   r   r   f   ^     m  mine heads          N  Number Nine
  6   ^   m   m   K   A   A   A   r   S   r   f   ^     w  hot springs         C  Cinderwell
  7   ^   g   m   m   r   r   r   r   r   f   f   ^     F  the Forge of Ash    A  Anvil Rest (hub)
  8   ^   g   g   l   l   l   l   l   l   f   f   ^     K  Copperbottom        r  rail yards
  9   ^   ^   g   l   l   l   l   l   l   l   ^   ^     S  the Switchyard      g  the gorge
 10   ^   ^   ^   l   l   l   l   l   l   ^   ^   ^     l  lower hills
 11   ^   ^   ^   ^   ^   ^   1   ^   ^   ^   ^   ^     1  top of the Wyrmstair
```

Roads: the stair road climbs from the Wyrmstair's top at 1 through the lower hills to Anvil Rest's south gate. A west road to Copperbottom and the mine heads. An east road to Cinderwell and the hot springs. A north road over the Fells to Oathhold, branching to the high pass approach and the Highgate.

Rails: a minecart network (POW-M8-07) links the rail yards, the mine heads, Copperbottom, the Quarry Cut and Cinderwell. Riding a cart is a traversal toy: faster than walking, set routes, switch levers at the junctions. Carts never leave the rails, never run off the map edge, and always stop at a buffer.

The Emberrun stream rises in the hot springs, runs warm past Anvil Rest and down the gorge.

## 3. Zones and spawn ramp

Sub-steps inside tier 4 are a, b and c.

| Zone                | Chunks (rough) | Step | Day roster (temperament)                                                                                | Night roster (temperament)                                 |
| ------------------- | -------------- | ---- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Lower hills         | l, 1           | a    | Hill Pony (skittish, herd), Fell Ibex (skittish), Rock Beetle (defensive, guard)                        | Fell Wolf (hostile, pack), Glowworm Grub (skittish)        |
| Rail yards          | r, round A     | a    | Ore Hound (curious), Tunnel Rat (hostile, swarm, only in sheds), Rock Beetle (defensive)                | Tunnel Rat (hostile, swarm), Soot Bat (territorial, flyer) |
| Mine heads          | m, K, N        | b    | Slagback (hostile), Scree Snake (hostile, waits in cover), Gravel Golem (territorial, guard)            | Soot Bat (territorial, swarm, flyer), Slagback (hostile)   |
| Quarries            | q, Q           | b    | Gravel Golem (territorial, guard), Ashhawk (territorial, flyer, at nests), Fell Ibex (skittish)         | Fell Wolf (hostile, pack), Scree Snake (hostile)           |
| Hot springs         | w, C, F        | b    | Furnace Toad (defensive), Ember Sprite (territorial, shooter, flyer), Sulfur Slime (territorial, swarm) | Ember Sprite (territorial), Glowworm Grub (skittish)       |
| The Fells           | f, O           | c    | Crag Bear (hostile), Hill Pony (skittish), Ashhawk (territorial), **Cinderwing** (field boss)           | Fell Wolf (hostile, pack), Crag Bear (hostile)             |
| Old works and gorge | x, g           | c    | Stone Sentinel (territorial, guard, ruins), Scree Snake (hostile), Gravel Golem (territorial)           | Stone Sentinel (hostile at night), Soot Bat (territorial)  |
| High pass approach  | p              | c    | Crag Bear (hostile), **Rimeback** (hostile, tier 5 visitor)                                             | Fell Wolf (hostile, pack), Rimeback (hostile)              |

Dungeon-only creatures: Tunnel Crawler (hostile, burrower), Deep Shrieker (territorial, flyer, dark rooms only).

Total distinct creatures: 19 tier 4 and one tier 5 visitor (Rimeback, down from the high passes). Slagback also visits Saltreach's cliff top as that region's tier 4 sample. Bosses are in section 8.

Rules (Dawnmeadow's rules hold, plus these):

- No hostile or territorial spawn within 12 tiles of a road, a rail line, a Waystone or a settlement.
- No spawn on a rail or within 2 tiles of one, so a cart ride is never stopped by a creature standing on the track.
- The Rimeback on the high pass approach is a tier 5 creature visiting tier 4 land, the region's "early is allowed, and it hurts" sample.

### Underground

Mines are interiors (POW-M8-07, multi-level mine interiors), each a stack of levels joined by ladders, lifts and cart shafts. A mine level is a room graph on the POW-M4-08 framework, the same as a dungeon's. Lifts and ladders always work both ways, so a player can never be stranded below. Light matters: deep levels are dark unless lit by a lantern, an Ember technique or a lit fixture.

### Claimable shafts

Six mine shafts outside the dungeons can be claimed for Routines (POW-M8-08, design/06): two at Copperbottom, two at the mine heads, one in the Quarry Cut, one at the old works. Claiming needs Renown in Ironvale and a lease paid to the mayor. A claimed shaft takes up to the existing hired-hand limits and pays in ore by tier. Numbers live in `src/content/balance/automation.ts` and are tuned in POW-M8-08, not here.

## 4. Settlements

### Anvil Rest (hub)

About 3 x 3 chunks, walled in dressed stone, with the rail yards hard against its east side. Laid out by the hub rules in design/02 (D18).

```
                        N gate (Fells road)
            +-----------------||------------------+
            |  [h][h]   FORGE STREET (craft row)   |
            |  [great forge][carpentry][tailor]    |
            |  [apothecary][Brass Union works]     |
            |  [rune house]                        |
  W gate ===|  [h]      STAMP SQUARE      [h][h]   |=== E gate, rail yards
  (Copper-  |   [Waystone][board][wall][stamp mill]|    (Cinderwell road)
   bottom)  |  [INN: the Broken Pick]  [h]         |
            |  [Assay Row: shop, stalls, terminal] |
            |  [h][h]  [mayor's house]  [h][h]     |
            +-----------------||------------------+
                        S gate (stair road)
```

| District          | Holds                                                                                                                | People                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Stamp Square      | Waystone, request board, guild notice wall, a fountain fed from the springs, benches, the old stamp mill as landmark | Greta (by day)                     |
| Forge Street      | The great forge (anvil, forge, the region's best smithy), carpentry, tailor, apothecary, rune house                  | Brannoc, Fen, Lark, Sabine, Vintor |
| Brass Union works | The Brass Union's hall (design/12, guild 2) and the region's tinker benches                                          | Ada                                |
| Inn               | The Broken Pick: bed, storage chest, cook pot, mirror                                                                | Hogg                               |
| Assay Row         | Marta's counter, an assay office (ore graded and bought), two day stalls, market terminal                            | Marta                              |
| Homes             | Ten stone houses and two house plots for the player (M6 rules, Renown)                                               |                                    |
| Rail yards        | The cart depot, the main switch tower, the rail network's start                                                      | Jory                               |

Landmarks: the great forge's chimney (smoke by day, glow by night, seen from Saltreach's cliffs), the stamp mill's wheel, the switch tower.

### Copperbottom (mine camp)

Huts and a canteen at the mine heads west of town, cart rails running between them. Waystone at the canteen. Dirk and Nan. Two claimable shafts. Number Nine is the old mine above the camp.

### Cinderwell (hot springs)

Bathhouses and smelters around steaming pools on the east road. Waystone at the main pool. Cass and Sulla. Fishing in the hot springs (ember carp, sulfur eel, the Furnace Koi). The Forge of Ash is under the largest spring.

### Oathhold (guild fort)

A walled hilltop fort on the Fells, home of the Iron Oath (design/12, guild 1), with a training yard and a raid muster ground. Waystone in the yard. Gunnhild, Bjarte and Teodor. The north road to the Highgate passes its gate.

## 5. Wake points

None. New characters wake only in Dawnmeadow (D19).

Arrival points:

| #   | Arrival point        | Chunk | Comes from                                        | Walk to Anvil Rest | On the way                                          |
| --- | -------------------- | ----- | ------------------------------------------------- | ------------------ | --------------------------------------------------- |
| A1  | Top of the Wyrmstair | 6,11  | Saltreach's Wyrmstair, after Old Coil is resolved | 3 min              | The forge chimney in view, Hill Ponies, a cart line |
| A2  | Goat path cairn      | 4,10  | Saltreach's goat path up the Gullrock cliffs      | 3.5 min            | A rest hut, the lower hills                         |
| A3  | Drift mouth          | 2,9   | Saltreach's old salt mine drift                   | 4 min              | The gorge, a Scree Snake to watch first             |

## 6. Waystones

Six: Stamp Square, Copperbottom canteen, Cinderwell main pool, Oathhold yard, the Quarry Cut's crane, and the Highgate approach (a shelter hut below the pass, hard to reach). Rail stations count as quick travel inside the network but are not Waystones.

## 7. Routes out (freedom of route)

| Exit  | Leads to        | Easy way                                                     | Harder ways                                                                                                                                                                                                                               |
| ----- | --------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| South | Saltreach (T3)  | The Wyrmstair down, open both ways once Old Coil is resolved | The goat path and the salt mine drift (from this side, no checks going down).                                                                                                                                                             |
| North | Frostspine (T6) | The Highgate pass dungeon and its regional boss              | The ice chimney beside the pass, open to anyone who walks up it (POW-M8-36, two rest points); the deep rail line through Number Nine's lowest level (Delving 30). Until Frostspine is built (M9), all three end at a closed landing yard. |
| West  | The Crown       | None. The Crown's eastern scarp is a true wall.              | None in M8. A rail line runs into the scarp and stops at a sealed iron door (an above-tier sight).                                                                                                                                        |
| East  | The Ironspine   | None. The range is a true wall.                              | None.                                                                                                                                                                                                                                     |

Above-tier sights, at least three:

1. The sealed iron door at the end of the west rail line, into the Crown's scarp.
2. Frostspine's peaks and its monastery's lights, seen from Oathhold's wall on a clear night (tier 6).
3. A great beast's shape moving in the high pass approach's blizzards, too far to reach.

## 8. Dungeons and bosses

Four dungeons, twelve mini-dungeons, one field boss, one regional boss, on the POW-M4-08 framework. Target loadout for the three main dungeons: any weapon skill at 32 to 40, crafted tier 4 armor, three tier 4 dishes.

### Number Nine (deep mine)

The old mine above Copperbottom, closed after a fire. Five levels. **Idea:** bad air. Pockets of firedamp hang in low galleries, shown by a shimmer and a smell line. Open flame (an Ember technique, a lit torch) near firedamp sets it off. Lanterns with a glass guard (Tinkering) are safe. Twist: the player can set off a pocket on purpose to blast a rock fall clear, if they get out of the way. Boss: **the Firedamp**, a creature of living gas that drifts and ignites; fight it in the flooded level where it cannot burn, or with no flame at all. Return secret: the fire's cause, a sealed lowest level reached by the deep rail line, holding a fragment slot (IV-F06) and the start of the Delving 30 route north. 30 to 40 minutes.

### The Switchyard

A buried rail junction under the rail yards, where an old line was lost. **Idea:** switches and carts. The player rides carts through a web of track, setting switches to choose a route; some rooms are only reached at cart speed, some only on foot. Twist: creatures can ride carts too, and a well-set switch sends them away. Boss: **Clatterjaw**, a rock beetle the size of a cart that charges along the rails. Set the switches to run it into a dead end, then fight it while it is stunned. Non-combat route: Tinkering 25 to repair a brake line and stop it for good. Return secret: the lost line's terminus, which needs the player to ride the whole network in one run. 25 to 35 minutes.

### The Forge of Ash

Under Cinderwell's largest spring, an ancient smelter. **Idea:** heat and quenching. Hot rooms drain stamina, molten flows block ways, and water (Tide techniques, or steam valves) cools a flow into a bridge for a short time. Twist: the forge still works, and a player who smiths a key here (Smithing 25) opens a side way. Boss: **the Slag Golem**, made of cooling slag; hot, it is fast and hard to hurt; quenched, it is slow and cracks. Return secret: the master smith's anvil, which needs a Fine tier 4 hammer to wake, holding a Smithing manual's second source and a fragment slot (IV-F08). 30 to 40 minutes.

### The Highgate (pass dungeon)

A fortified gate and tunnel through the mountains north toward Frostspine, built by old engineers and still guarded by their machine. **Idea:** machines. Gears, counterweights and pistons move doors and floors on a cycle. Read the cycle, stop it, or fix it. Regional boss: **the Gatekeeper**, an iron guardian the height of the gate. Three phases: sweeping arm strikes on a fixed rhythm; pistons that change the arena floor; overdrive, faster with vents that scald. 3 to 5 minutes at par.

Non-combat resolution: **the Master Key.** The Gatekeeper's control core is missing three parts, kept in the gate's three towers. Bring them back, forge the key blank (Smithing 30), cut it to the gate's pattern (Tinkering 30) and turn it in the Gatekeeper's chest plate while it rests between cycles. It stands down and opens the gate. Same reward as the fight, different title line.

Return secret: the engineers' room above the gate, reached only by the ice chimney from outside.

### Mini-dungeons (12)

| #   | Name                 | Where              | Idea (5 to 10 min)                                                  |
| --- | -------------------- | ------------------ | ------------------------------------------------------------------- |
| m1  | Broken Pick Cellar   | Anvil Rest         | Tunnel Rats in the ale stores; barrels to roll down a slope         |
| m2  | Copperbottom Shaft 2 | Copperbottom       | A flooded shaft; pump it out (Tinkering) or dive                    |
| m3  | Stamp Mill           | Anvil Rest         | Hammers falling on a rhythm; walk the gaps                          |
| m4  | Ashhawk Spire        | Quarries           | A quarried stone spire with nests; climb or shoot the perches       |
| m5  | Glowworm Grotto      | Lower hills        | Dark caves lit only by grubs that go out when startled              |
| m6  | Smelter Ruin         | Cinderwell         | Steam vents on a cycle; Sulfur Slimes in the pipes                  |
| m7  | Old Works Hall       | Old works          | Stone Sentinels that move only when you are not looking at them     |
| m8  | Bear Cave            | The Fells          | A Crag Bear's den; honey and a quiet exit, or a fight               |
| m9  | Assay Vault          | Anvil Rest         | Read the old assay ledgers for the lock code (Deciphering XP)       |
| m10 | The Gorge Bridge     | The gorge          | A broken trestle bridge; rebuild it (Woodworking) or climb under it |
| m11 | Cart Graveyard       | Rail yards         | A siding full of wrecked carts; Tunnel Crawlers nest in them        |
| m12 | Pass Shelter         | High pass approach | A storm hut; the key to the ice chimney's last rest point           |

### Field boss

**Cinderwing**, a quarry drake, roams the Fells and the quarries by day and roosts on the Ashhawk Spire at night. Territorial. Two phases (cinder breath in a cone with a long tell; then takes to the air and dives). Can be avoided by watching its route. Can be calmed with Taming 30 and a whole roast, while it roosts.

## 9. People

19 named people. Schedules, homes, likes and friendship content are authored with POW-M8-08.

| Name     | Role                          | Home / work                     | Teaches or tests               |
| -------- | ----------------------------- | ------------------------------- | ------------------------------ |
| Greta    | Mayor of Anvil Rest           | Stamp Square, the mayor's house | Threads, Renown, shaft leases  |
| Dirk     | Mine captain                  | Copperbottom                    | **Mining Trials 30 and 50**    |
| Brannoc  | Master smith                  | The great forge                 | **Smithing Trials 30 and 50**  |
| Ada      | Master of the Brass Union     | Brass Union works               | **Tinkering Trials 30 and 50** |
| Gunnhild | Captain of the Iron Oath      | Oathhold                        | Heavy Arms Trial 30            |
| Bjarte   | Shieldwarden of the Iron Oath | Oathhold, the training yard     | Shieldcraft Trial 30           |
| Teodor   | Sword-master                  | Oathhold                        | Blades Trial 30                |
| Hask     | Quarry stonecaller            | The Quarry Cut                  | Stone Trial 30                 |
| Cass     | Furnace keeper                | Cinderwell smelters             | Ember Trial 30                 |
| Vintor   | Enchanter                     | Forge Street rune house         | Enchanting Trial 30            |
| Nan      | Old delver                    | Copperbottom canteen            | Delving Trial 30               |
| Bryn     | Pony herder                   | The Fells, the pony pens        | Husbandry Trial 30             |
| Hogg     | Innkeeper                     | The Broken Pick                 | Requests                       |
| Marta    | Assayer and shopkeeper        | Assay Row                       | Shop, the assay office         |
| Jory     | Railwright                    | Rail yards, the switch tower    | Carts, requests                |
| Sulla    | Bathhouse keeper              | Cinderwell                      | Requests, hot spring fishing   |
| Fen      | Carpenter                     | Forge Street carpentry          | Requests, pit props            |
| Lark     | Tailor                        | Forge Street tailor             | Requests, heat cloth           |
| Sabine   | Apothecary                    | Forge Street apothecary         | Requests, burn salves          |

Rank 30 Trials here: 11 (Mining, Smithing, Tinkering, Heavy Arms, Shieldcraft, Blades, Stone, Ember, Enchanting, Delving, Husbandry). Rank 50 Trials here: 3 (Mining, Smithing, Tinkering). With Whisperwood's 12 and Saltreach's 12, all 35 wired skills have a rank 30 Trial. POW-M8-09 holds the check and any rank 50 Trials not hosted by a region.

Partners: Hogg, Fen, Lark and Sabine are eligible under design/13's rule. Greta, Ada, Gunnhild and Jory are not (Threads and the pass resolution name them).

## 10. Requests and Threads

25 authored requests, 5 Threads. At least 8 have a non-combat solution (NC).

| #   | Title (working)            | Giver    | Shape                                                | NC  | est |
| --- | -------------------------- | -------- | ---------------------------------------------------- | --- | --- |
| r1  | Ore for the Assay          | Marta    | Bring ten tier 4 ore of graded quality               | NC  | 10  |
| r2  | Rats in the Ale            | Hogg     | Clear m1 or set Snares                               | NC  | 10  |
| r3  | A Stew for the Night Shift | Hogg     | Cook a tier 4 stew of Fine quality                   | NC  | 10  |
| r4  | Pit Props                  | Fen      | Woodworking: twelve props for Copperbottom           | NC  | 10  |
| r5  | Shaft 2 Is Flooded         | Dirk     | Pump out m2 or dive for the lost pick                | NC  | 12  |
| r6  | The Canary Went Quiet      | Nan      | Find what went wrong on a level of Number Nine       |     | 15  |
| r7  | Heat Cloth                 | Lark     | Tailor heat cloth from spring-felted wool            | NC  | 10  |
| r8  | Burn Salve                 | Sabine   | Brew a tier 4 salve                                  | NC  | 8   |
| r9  | A Brake for Cart Six       | Jory     | Tinker a cart brake of Fine quality                  | NC  | 10  |
| r10 | Switch Tower Signals       | Jory     | Set the yard switches to a timetable                 | NC  | 8   |
| r11 | Bolts for the Union        | Ada      | Smith and fit 30 tier 4 bolts                        | NC  | 10  |
| r12 | Steel for the Oath         | Brannoc  | Forge a tier 4 blade for Gunnhild                    | NC  | 12  |
| r13 | Wolves on the Fells        | Bryn     | Drive off a Fell Wolf pack from the pony pens        |     | 12  |
| r14 | A Pony Gone Astray         | Bryn     | Find and lead a pony back from the quarries          | NC  | 10  |
| r15 | Muster at Oathhold         | Gunnhild | Join a raid muster and clear the old works hall (m7) |     | 15  |
| r16 | The Shieldwall Drill       | Bjarte   | Hold a block line against three waves in the yard    |     | 10  |
| r17 | Teodor's Bout              | Teodor   | Win a first-touch duel with blades                   |     | 8   |
| r18 | Stone Songs                | Hask     | Shape three quarry blocks with Stone techniques      | NC  | 10  |
| r19 | Cinders for the Smelter    | Cass     | Gather ember coal at the vents                       | NC  | 8   |
| r20 | The Assay Vault Code       | Marta    | Read the old ledgers (Deciphering) and open m9       | NC  | 10  |
| r21 | Runes on the Gate Stones   | Vintor   | Copy runes at the Highgate approach                  | NC  | 12  |
| r22 | Koi for the Bathhouse      | Sulla    | Catch three ember carp in the hot springs            | NC  | 8   |
| r23 | What Came Down the Pass    | Greta    | Deal with the tier 5 visitor                         |     | 15  |
| r24 | The Gorge Bridge           | Greta    | Rebuild m10's trestle                                | NC  | 12  |
| r25 | A Song at the Broken Pick  | Hogg     | Perform a miners' song at the inn after shift        | NC  | 6   |

Threads (about 45 minutes each):

| #   | Thread                  | Centered on   | Shape                                                                                                      |
| --- | ----------------------- | ------------- | ---------------------------------------------------------------------------------------------------------- |
| t1  | Your Own Shaft          | Greta, Dirk   | Lease a shaft: earn Renown, clear it, prop it, hire hands. Ends with the first ore delivered by a Routine. |
| t2  | The Fire in Number Nine | Nan           | Why the old mine burned. Witnesses, the levels, the Firedamp.                                              |
| t3  | The Union and the Oath  | Ada, Gunnhild | The two guilds fall out over a contract. Settle it with a deal (Bartering) or a contest of crafts.         |
| t4  | The Lost Line           | Jory          | An old rail map. Ride and repair the network to the Switchyard's terminus.                                 |
| t5  | The Master's Anvil      | Brannoc       | A master's last commission. Ore from three mines, a heat at Cinderwell, the anvil in the Forge of Ash.     |

## 11. Singulars

Three. None is posted, hinted in a UI string, or marked on the map. Each starts from a trigger in the world.

| Singular           | Trigger                                                                     | Steps (sketch)                                                                                              | Reward                                                       |
| ------------------ | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| The Canary's Grave | Leave a seed at the small cairn behind the canteen on 3 different days      | Nan tells a story once you have; find the miner's tags in five mines; ring the shift bell at midnight       | A Delving technique's second source, a canary pin            |
| Every Junction     | Throw every switch in the rail network at least once                        | A hidden switch appears in the switch tower; it sends a cart down a line that is on no map                  | A unique cart look and a rail line to a private siding       |
| The Cold Forge     | Strike the great forge's anvil when the forge is cold, at dawn, three times | Find three lost tongs (Number Nine, the Forge of Ash, the old works); have Brannoc set them; strike at dawn | The Cold Hammer (unique tool), a recipe with no other source |

## 12. Points of interest (30)

| Kind     | Count | Examples                                                                                                                                       |
| -------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Shrines  | 6     | The miners' shrine at the mine heads (Stone), a spring altar (Tide), a furnace idol (Ember), a cairn on the Fells, a gate shrine, a rune stone |
| Vistas   | 6     | Oathhold's wall, the Quarry Cut's crane, the switch tower top, the gorge rim, the Ashhawk Spire, the high pass shelter                         |
| Wrecks   | 4     | A derailed ore train, a burnt winding house, a collapsed quarry crane, a frozen supply cart below the pass                                     |
| Hermits  | 4     | A retired engineer, a prospector who pans the Emberrun, a bear-keeper, a lost Traveler's camp (M8-10 fills it)                                 |
| Puzzles  | 6     | A counterweight lift, a gear door, a rail turntable, a weighed-ore scale lock, a bell code at the canteen, a steam organ                       |
| Oddities | 4     | A cart that runs by itself at midnight, a vein of ore shaped like a face, a forge that is always warm, a door in the gorge wall with no handle |

## 13. Secrets and lore slots

Return-visit secrets: one per dungeon (section 8).

Region secrets (more than a fifth reached by a non-combat skill):

| Secret                        | How                                                                         |
| ----------------------------- | --------------------------------------------------------------------------- |
| The steam organ's hidden pipe | Play the organ's tune at rank 30 Performance                                |
| The face in the vein          | Mine it at Mining 40 without breaking it                                    |
| The engineer's workshop       | Bring him a Fine tier 4 gear; he lets you in                                |
| The gorge door                | Open it with a key from the Switchyard's terminus                           |
| The prospector's best spot    | Follow him at dawn without being seen (Stealth)                             |
| The rail turntable's pit      | Turn it to the four tracks in order (the order is on the canteen bell code) |

Lore fragment slots (content arrives in M10): IV-F01 the mayor's house, IV-F02 the stamp mill, IV-F03 the Brass Union works, IV-F04 Oathhold's chapel, IV-F05 the switch tower, IV-F06 Number Nine's sealed level, IV-F07 the Switchyard terminus, IV-F08 the master smith's anvil, IV-F09 the Highgate engineers' room, IV-F10 the miners' shrine, IV-F11 the derailed ore train, IV-F12 the gorge door, IV-F13 the engineer's workshop, IV-F14 the steam organ, IV-F15 the sealed iron door sightline, IV-F16 the burnt winding house, IV-F17 the frozen supply cart, IV-F18 the rail turntable's pit.

## 14. Pacing

Planning estimates, summed by `tools/pacing-ledger` per region.

| Source                        | Count | Minutes each | Minutes                |
| ----------------------------- | ----- | ------------ | ---------------------- |
| Dungeons                      | 4     | 25 to 40     | 140                    |
| Mini-dungeons                 | 12    | 8            | 96                     |
| Points of interest            | 30    | 4            | 120                    |
| Requests                      | 25    | about 10     | 261                    |
| Threads                       | 5     | 45           | 225                    |
| Rank 30 Trials                | 11    | 10           | 110                    |
| Rank 50 Trials                | 3     | 15           | 45                     |
| Singulars                     | 3     | 30           | 90                     |
| Field boss, Waystones, routes |       |              | 90                     |
| **Authored total**            |       |              | **1,177 (about 20 h)** |

The last line is Cinderwing (30), the six Waystones (5 each, 30) and the two harder ways north, the ice chimney and the deep rail line (15 each, 30). Time spent running a claimed shaft is Routine time and is not counted here.

First pass target (about 6 hours): the stair road, Anvil Rest, a cart ride, one dungeon, a handful of requests, one Thread, a leased shaft, the Highgate. Regional 100% target (about 20 hours): the authored total plus skill time toward the Trials.
