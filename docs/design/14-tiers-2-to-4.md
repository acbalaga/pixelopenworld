# 14 Tiers 2 to 4: shared systems content

The shared content that tiers 2 to 4 need and that no single region owns: materials, gear, consumables, the third technique band, Paths, rank 50 Trials, tameables. POW-M8-09 builds it. Region tickets build region-owned content (creatures and their drops, region fish, request items, uniques).

This document is authoritative for names, counts and rules. Numbers are starting values in `src/content/balance/`; fight-sim and the bot tune them. If a region doc and this one disagree, raise a Design Query.

## 1. Who owns what in M8

| Content                                              | Owner                                          |
| ---------------------------------------------------- | ---------------------------------------------- |
| Materials, gear, tools, consumables of tiers 3 and 4 | POW-M8-09 Part A (this doc, sections 2 to 4)   |
| Third technique band                                 | POW-M8-09 Part B (section 5)                   |
| Paths, rank 50 Trials                                | POW-M8-09 Part C (sections 6 and 7)            |
| Tameables, Whisperwood's fish                        | POW-M8-09 Part C (sections 8 and 9)            |
| Saltreach fish                                       | POW-M8-05 Part C (six), POW-M8-06 Part A (ten) |
| Ironvale fish                                        | POW-M8-08 Part A                               |
| Creature drops, request items, uniques, boats        | The region ticket that needs them              |
| Crops of tiers 1 to 4                                | Done (design/13 section 2)                     |

M8 adds about 300 items in total: about 170 here, the rest in region tickets. POW-M8-10 counts them.

## 2. Materials

One line per tier for each material family. Tier 2 exists. Every tier 3 and 4 material has a source in a region (a node, a creature drop, a fish, a crop) and a refining recipe where it needs one.

| Family  | Tier 2 (exists)          | Tier 3 (Saltreach)                                | Tier 4 (Ironvale)                                     |
| ------- | ------------------------ | ------------------------------------------------- | ----------------------------------------------------- |
| Metal   | iron ore, iron ingot     | cobalt ore (salt mine, cliff veins), cobalt ingot | deepiron ore (deep veins, the shafts), deepiron ingot |
| Fuel    | (charcoal)               | sea coal (beaches, cliff seams)                   | ember coal (Cinderwell vents)                         |
| Wood    | ash log, ash plank       | black pine log, black pine plank, pine resin      | larch log, larch plank                                |
| Hide    | boar hide, leather       | sharkskin (Reef Shark), sharkskin leather         | bear hide (Crag Bear), heavy leather                  |
| Cloth   | silk floss, silk cloth   | hemp, rope, sail canvas                           | spring wool (Cinderwell felting), heat cloth          |
| Gem     | quartz                   | sea glass, pearl                                  | garnet, fire opal                                     |
| Essence | ember, tide, gale, stone | (same four, tier 3 strength: "deep")              | (same four, tier 4 strength: "true")                  |
| Binding | (none)                   | pitch (resin boiled), tarred plank                | rivets, brass fittings                                |

About 40 items.

## 3. Gear

Same families as tiers 1 and 2, one step up. Two weapons per weapon family per tier (a common one and a finer one), as tier 2 has for swords and spears.

| Family            | Tier 3                                                  | Tier 4                                                 |
| ----------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| Sword (Blades)    | cobalt sword, cutlass                                   | deepiron sword, oathblade                              |
| Maul (Heavy Arms) | cobalt maul, anchor hammer                              | deepiron maul, forge hammer                            |
| Spear (Polearms)  | cobalt spear, harpoon                                   | deepiron spear, halberd                                |
| Bow (Archery)     | black pine bow, recurve                                 | larch longbow, horn bow                                |
| Wraps (Unarmed)   | sharkskin wraps, knuckle bands                          | heavy wraps, deepiron cestus                           |
| Shield            | cobalt buckler, kite shield                             | deepiron shield, wall shield                           |
| Caster (cloth)    | sailcloth hood, robe, skirt                             | heat cloth hood, robe, skirt                           |
| Light (leather)   | sharkskin cap, jerkin, chaps                            | heavy leather cap, jerkin, chaps                       |
| Heavy (metal)     | cobalt helm, cuirass, greaves                           | deepiron helm, cuirass, greaves                        |
| Accessories       | pearl ring, sea glass charm, rope belt                  | garnet ring, fire opal amulet, rivet band              |
| Tools             | cobalt pick, axe, sickle; black pine rod; cobalt hammer | deepiron pick, axe, sickle; larch rod; deepiron hammer |
| Special tools     | glass-guarded lantern (Tinkering)                       | climbing pick (Smithing, the ice chimney)              |

About 70 items. Weapons and armor follow the stat curve in `balance/items.ts`; a tier is one step of it. The target loadouts in the region docs ("crafted tier 3 armor", "crafted tier 4 armor") mean the common line of this table.

## 4. Consumables

| Family         | Tier 3 | Tier 4 | Notes                                                                                                                                                                                    |
| -------------- | ------ | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dishes         | 12     | 10     | Built on the region fish and the tier 3 and 4 crops. Chowders, pies, stews, roasts. Includes the region docs' named dishes (a tier 3 chowder, a fish pie, a tier 4 stew, a whole roast). |
| Potions        | 6      | 6      | Health, Stamina, Focus at each tier; a seasickness tonic (tier 3); a burn salve (tier 4).                                                                                                |
| Elixirs, bombs | 4      | 4      | Alchemy's 30+ theme: timed buffs (heat resist, water breath), a smoke bomb, a fire bomb.                                                                                                 |
| Gadgets        | 4      | 4      | Tinkering: snares and lures by tier, a cart brake, a lens.                                                                                                                               |
| Bait and lures | 3      | 3      | Sea bait, storm lure; cave grub, ember fly.                                                                                                                                              |

About 56 items. Names follow `strings/items.ts` rules: plain, under 20 characters, no lore.

## 5. The third technique band (rank 30)

One per skill that has actives today. Each uses statuses that exist, except Bleeding (new: damage over time, removed by Cleanse).

| Skill       | Technique        | Kind    | What it does                                                                                 |
| ----------- | ---------------- | ------- | -------------------------------------------------------------------------------------------- |
| Blades      | **Rend**         | Active  | A drawing cut; Bleeding. On a Staggered target, Bleeding lasts twice as long.                |
| Heavy Arms  | **Quake**        | Active  | A slam that runs a shockwave along a line; Dazed, and breaks a raised guard.                 |
| Polearms    | **Vault**        | Active  | Leaps three tiles forward over units (never over walls, water or gaps) and lands in a sweep. |
| Archery     | **Pinning Shot** | Active  | A heavy arrow; Rooted. Charges like Aimed Shot.                                              |
| Unarmed     | **Counter Grip** | Active  | A short stance; a melee hit taken in it is caught, and the attacker is thrown and Dazed.     |
| Shieldcraft | **Reflect**      | Active  | Shield raised for one second turns projectiles back at their source.                         |
| Evasion     | **Riposte**      | Passive | The first attack within one second of a perfect dodge is a crit.                             |
| Ember       | **Fire Field**   | Active  | Sets a circle of ground burning for a time; Burning to anything in it. Lights a dark room.   |
| Tide        | **Bubble**       | Active  | Wraps a target in water; Wet and Rooted for a moment. Quenches `molten` it touches.          |
| Gale        | **Cyclone**      | Active  | A whirlwind that pulls small units to its center. Cancels a `gust` it touches.               |
| Stone       | **Stoneskin**    | Active  | Self: Warded twice over (absorbs the next two hits), slower movement while it holds.         |
| Mending     | **Cleanse**      | Active  | Removes harmful statuses from self and companions, and heals a little.                       |
| Hexing      | **Echo**         | Active  | Marks a Hexed target; the next damage it takes is dealt again at half.                       |
| Stealth     | **Pickpocket**   | Active  | From Hide, takes one roll of an unaware creature's drop table, once per creature.            |
| Performance | **Rally**        | Active  | A channeled song; party and nearby Travelers gain Courage, and Travelers in a town may tip.  |

Region tickets that name "a Gale technique", "a Tide technique" or "an Ember technique" mean any technique of that skill.

## 6. Paths (16, eight opposite pairs)

All standard (none hidden). Requirements use only M8 content. Gifts are small and sideways (design/03: no Path is strictly best).

| Path           | Requirement sketch                                                     | Gift                                                 | Opposite       |
| -------------- | ---------------------------------------------------------------------- | ---------------------------------------------------- | -------------- |
| Sea Legs       | Sail 3 hours in total, and build a Cutter                              | Boats 10% faster                                     | Deep Delver    |
| Deep Delver    | Reach the lowest level of three mines                                  | Dark rooms show their exits                          | Sea Legs       |
| Tidewatcher    | Be on the tide flats at the week's lowest tide in four different weeks | The map shows the next two tides                     | Stormchaser    |
| Stormchaser    | Spend 2 hours outdoors in storms, half of it at sea                    | Storms do not slow you or hurt your hull             | Tidewatcher    |
| Shaftmaster    | Claim three shafts and take 500 ore from their Routines                | Claim crates hold 10 more                            | Hand Miner     |
| Hand Miner     | Mine 2,000 ore by hand with no Routine running                         | Sure Strike's window 2 ticks wider again             | Shaftmaster    |
| Oathsworn      | Join the Iron Oath and answer 10 musters                               | Raid pay 20% higher                                  | Union Hand     |
| Union Hand     | Join the Brass Union and finish 10 quality commissions                 | Fine or better 5 points likelier on any craft        | Oathsworn      |
| Market Maker   | Fill 50 Traveler buy orders                                            | Buy order premiums 10% higher                        | Hard Bargainer |
| Hard Bargainer | Have 20 of your own buy orders filled under the going price            | Your buy orders fill first                           | Market Maker   |
| Fogwalker      | Cross the deep wood in fog with the map closed, 10 times               | The canopy does not hide the minimap within 2 chunks | Lamplighter    |
| Lamplighter    | Hang 50 lanterns over time                                             | Lanterns light twice the radius                      | Fogwalker      |
| Bossbreaker    | Defeat the three M8 regional bosses in a fight                         | Boss telegraphs show a beat earlier                  | Peacemaker     |
| Peacemaker     | Resolve the three M8 regional bosses without a fight                   | Friendship gains with creature-keepers doubled       | Bossbreaker    |
| Strong Stroke  | Swim 5 km                                                              | Swimming drains half the Stamina                     | Cragfoot       |
| Cragfoot       | Climb 50 ledges                                                        | Climbing costs half the Stamina                      | Strong Stroke  |

As built (POW-M8-09 part D, 2026-12-22):

- "Hours" are hours of play (30 ticks a second): sailing counts while aboard and moving, storms while outdoors where the storm is felt (a deck counts). Tunable in `balance/paths.ts`.
- Swimming is counted in tiles, one tile a metre: 5 km is 5,000 tiles.
- Fogwalker counts a crossing of the deep wood in fog that ends at least two chunks from where it began. The sim cannot see whether the map is closed, so that part is not checked. Its gift is on the map's reach: under the canopy the map uncovers as far as in the open.
- Hand Miner's gift widens the sweet window on veins by 2 ticks (there is no Sure Strike technique).
- Hard Bargainer: no other buyer competes for Traveler listings, so "fill first" has nothing to beat. Its gift is that your buy orders see as many sellers every day as on a Market Day.
- Peacemaker's creature-keepers are the people who give the Taming and Husbandry Trials, read from the Trial table.
- Bossbreaker and Peacemaker count the Veiled Stag, Old Coil and the Gatekeeper. Neither can be earned until the Gatekeeper is built (POW-M8-08 part B1).
- Two gifts are read by code another ticket owns: Deep Delver's dark-room exits (the dungeon renderer) and Bossbreaker's earlier telegraphs (the boss telegraph). The mods exist; the hooks are theirs.

## 7. Rank 50 Trials

Every wired skill gets a rank 50 Trial by the end of M8 (35 skills; Leadership is not wired). Eight are hosted by their regions (Foraging, Taming, Archery in Whisperwood; Fishing, Bartering in Saltreach; Mining, Smithing, Tinkering in Ironvale). The other 27 are given by the person who gives that skill's rank 30 Trial:

| Region      | Giver and skill                                                                                                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Whisperwood | Corran (Logging), Pim (Woodworking), Wick (Survival), Greythorn (Cartography), Nightjar (Stealth), Ondine (Hexing), Liss (Mending), Kestrel (Gale), Tansy (Performance)                |
| Saltreach   | Sister Ebb (Tide), Dagny (Cooking), Perrin (Tailoring), Vell (Alchemy), Halvard (Polearms), Brannagh (Unarmed), Sprat (Evasion), Maren (Athletics), Abel (Deciphering), Ruth (Farming) |
| Ironvale    | Gunnhild (Heavy Arms), Bjarte (Shieldcraft), Teodor (Blades), Hask (Stone), Cass (Ember), Vintor (Enchanting), Nan (Delving), Bryn (Husbandry)                                         |

A rank 50 Trial asks for the skill's band 3 technique or 30+ theme where it can (Rend on a Staggered foe, a Pinning Shot that holds, a Cleanse under fire), is about 15 minutes, and counts in its region's pacing ledger.

## 8. Tameables (18)

| Region      | Tameables                                                                                                                  | Rideable                          |
| ----------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Whisperwood | Moss Deer, Root Weasel, Nutcache Squirrel, Mire Toad, Hollow Owl, Willow Wisp, Barkback Beetle, Fog Wolf (pup, from a den) | Moss Deer                         |
| Saltreach   | Shore Otter, Cliff Goat, Storm Petrel, Shellback Tortoise, Saltwisp                                                        | Cliff Goat (climbs the goat path) |
| Ironvale    | Hill Pony, Ore Hound, Fell Ibex, Glowworm Grub, Furnace Toad                                                               | Hill Pony, Fell Ibex              |

Each has a liked food, a taming tier, and for a rideable one a row in `TAMING.mount` (at most `mountMaxSpeed`). The Cliff Goat's row lets it take the goat path's ledges without the Athletics check.

As built (POW-M8-09 part C). Rank is the Taming rank the try needs. The Fog Wolf comes as a pup (`creature.fog_wolf_pup`), found by day in the old wood near where it was born.

| Tameable           | Food          | Condition beyond a calm moment            | Rank | Roles         |
| ------------------ | ------------- | ----------------------------------------- | ---- | ------------- |
| Moss Deer          | moss cake     | no deer hurt by you today                 | 15   | ride, carry   |
| Root Weasel        | grub          | dusk or night, not sprinting              | 10   | sniff, fight  |
| Nutcache Squirrel  | seed pod      | dawn                                      | 10   | gather, sniff |
| Mire Toad          | grub          | rain or fog                               | 10   | gather (fish) |
| Hollow Owl         | raw meat      | night                                     | 20   | fight, sniff  |
| Willow Wisp        | glowcap       | fog                                       | 25   | sniff         |
| Barkback Beetle    | pine resin    | below half Health                         | 15   | carry, fight  |
| Fog Wolf pup       | raw meat      | at its den, no grown Fog Wolf near        | 20   | fight, sniff  |
| Shore Otter        | shrimp        | near low tide                             | 20   | gather (fish) |
| Cliff Goat         | kale          | no goat hurt by you today                 | 25   | ride, carry   |
| Storm Petrel       | sardine       | rain or storm                             | 25   | fight         |
| Shellback Tortoise | cabbage       | dawn                                      | 20   | carry, fight  |
| Saltwisp           | salt          | dusk or night                             | 30   | sniff         |
| Hill Pony          | barley        | no pony hurt by you today                 | 30   | ride, carry   |
| Ore Hound          | raw meat      | below half Health                         | 30   | gather, fight |
| Fell Ibex          | frostroot     | clear weather                             | 35   | ride          |
| Glowworm Grub      | glowcap       | none hurt by you today                    | 30   | sniff         |
| Furnace Toad       | ember coal    | below half Health                         | 35   | fight         |

The goat path has two rows of ledges: Athletics 30 and 30 Stamina on foot, or a tamed Cliff Goat carries the rider up with no check.

## 9. Whisperwood's fish

The eight in design/13 section 4 (fog trout, mossback, root carp, glass minnow, lantern fish at night, spotted grayling, shadow pike, the legendary Fogking once per save), on new water kind `lake` (Glimmerpool) and the existing `river` (the Hushbrook).
