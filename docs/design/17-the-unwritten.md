# The Unwritten

The land past the Continent's edge. It never ends. One rule holds for all of it: **there is always something worth walking to.**

The owner answered the plan's five choices on December 28, 2026 (below). Tickets: [M11](../tickets/M11-unwritten.md). Nothing here is built before Gate G10 has its verdict.

Executors do not need design/08 for this document. A few odd things are out there; they are in design/08 and belong to POW-M11-05 alone. Nothing else in M11, and no PR text, play sheet or message to the owner, says what they are.

## The choices that shape it

1. **The same land for everyone.** One fixed seed, not the save's. Handmade places have fixed spots, and the ground near the ways out is checked before it ships. A new character meets the same land again.
2. **It climbs to about tier 10 and stays there.** Gear still stops at tier 8. Owner: "make it difficult but increase the plateau as if there's tier 10 to tell the player not to venture beyond what they can take on."
3. **Outposts lie at random spots and are found.** Owner: "make it random outposts with Waystones the only defined point in the map, it's like the other side of the moon."
4. **Caravans** run between towns and claimed outposts, and between two towns.
5. **The owner walks it halfway,** after the ways open and before outposts can be claimed.

## Ways out

The Unwritten is one more region (`unwritten`) with its own map, reached by crossings as every land is (`content/world/crossings.ts`), with the same short loading screen. It is one land all the way round, with the Continent's footprint cut out of it as a true wall, and the sea to the east and along the rest of the south.

| #   | From                                 | Asks for                                |
| --- | ------------------------------------ | --------------------------------------- |
| 1   | Sunken Mire, west of Peatcut         | Nothing                                 |
| 2   | Sunken Mire, south of the Last Posts | Wading, or stilts                       |
| 3   | Glass Desert, west over the salt pan | Nothing. The Desert's heat is the price |
| 4   | Frostspine, north over the White     | One of the four climbing walls below it |

Each way out has a landing on the far side in the matching land, and an **old track** that runs from it for about two minutes to the first outpost, then stops.

Three sights in the region docs point past the edge: tall shapes in the fog off the Mire (drawn), a light that moves north of Frostspine, and one light seen from the Crown's palace (neither drawn). M11 draws the other two, and each of the three is a handmade place to walk to.

## Distance and difficulty

A walk covers about nine chunks a minute. Distance is counted in chunks from the nearest edge of the Continent, in integers.

| Minutes | Chunks    | Creatures                                          | What changes                           |
| ------- | --------- | -------------------------------------------------- | -------------------------------------- |
| 0 to 2  | 0 to 17   | The tier of the land beside it (5, 6 or 7)         | The track, handmade places beside it   |
| 2 to 5  | 18 to 43  | Up one tier at a time to 8                         | New lands. One twist on some creatures |
| 5 to 8  | 44 to 69  | Tier 8                                             | Great foes                             |
| 8 to 12 | 70 to 104 | "Tier 9": tier 8 at 125% Health, Power and Defense | Great foes, more pairs                 |
| Past 12 | 105 on    | "Tier 10": tier 8 at 156%, and no more however far | Twos and threes, some with two twists  |

Tiers 9 and 10 are steps on tier 8's numbers, not new content tiers: no gear, material, recipe or par rank goes past 8.

**What it means for a player.** Measured with the fight simulator's plain policy, tier 8 gear at rank 70, the Crown's own creatures scaled as above (3 to 12 seeds a cell; POW-M11-03 makes it a report):

| Fights lost   | Tier 8 | Tier 9 | Tier 10 |
| ------------- | ------ | ------ | ------- |
| One common    | 0%     | 0%     | 5%      |
| Two commons   | 12%    | 32%    | 55%     |
| Three commons | 47%    | 62%    | 80%     |
| One elite     | 4%     | 18%    | 40%     |

At rank 100 an elite at tier 10 still wins 26% of the time and three commons 68%. So one creature is always a fair fight, and the plateau tells on whoever takes on two. That is the point: the far land says no by being hard, never with a wall.

**The land warns before it kills.**

- The first creatures met at each new tier stand and give a warning, and leave alone whoever backs off. They attack whoever comes on.
- A creature two tiers or more above the weapon in hand has a mark by its name (a shape, not a color alone).
- Empty camps and dropped packs get more common as it gets harder.
- Touching a Waystone says in words how hard the land round it is against what the player wears.

Harder land gives more of the tier 7 and 8 materials, never anything better.

## Six lands

None runs on for more than about three minutes' walk. Each has one idea and two creatures of its own (twelve in all).

| Land        | Looks like                            | Idea                                                             |
| ----------- | ------------------------------------- | ---------------------------------------------------------------- |
| Grey Marsh  | The Mire with nobody in it            | Firm ground shows only by what grows on it                       |
| White Fells | Bare snow and black rock              | Wind to shelter from, or walk with                               |
| Red Waste   | Old red stone and long shadows        | Shade moves through the day, and you move with it                |
| Long Grass  | Grass taller than you, to the skyline | It hides you and it hides them. A cut path stays cut for a day   |
| Stone Wood  | A forest turned to stone              | No weather gets in, and the ore is in the trunks                 |
| Warm Ground | Steam, hot pools, orange mud          | Vents blow on a beat: cook on them, warm by them, lure over them |

The land beside a way out is always the one that grows out of it: Grey Marsh by the Mire, Red Waste by the Desert, White Fells by Frostspine.

**Twists** go on creatures of tiers 5 to 8 from the Continent. Eight, each with a look that can be spotted and one rule: Old (twice the size, slow), Paired (two, back to back), Loud (calls others), Shelled (hurt only from behind or when staggered), Restless (never stands still), Bright (lights the ground round it, sees further), Thieving (takes an item and runs), Buried (waits under the ground, with a mound that shows).

## Never empty

The Crown felt empty when the owner first walked it. These are rules with a test each:

1. Every block of 3 x 3 chunks holds a place.
2. Every chunk holds something alive or something to gather.
3. Every place has a sign toward another one: a track, smoke by day, a light at night, birds. Signs are things in the world, never icons at the screen's edge (owner, 2026-12-25, POW-M8-37).
4. On a hundred straight ten-minute walks from the four ways out, no stretch of more than 30 seconds has nothing in view.

## Places

**Built from pieces:** about 120 stamps make camps, ruins, wells, wrecks, dens, gardens gone wild, and small dungeons of three to six rooms (one place in eight). The dungeons come from 500 layouts made and checked when the game is built, so no phone runs the dungeon validator and none can shut a player in. The same layout is never used twice within ten minutes' walk.

**Handmade: forty,** each standing once at a fixed spot. Eight stand alone, the three sights among them. Thirty-two make **eight trails**.

**A trail** is three finds with one clue each, then the place they lead to. The owner liked Dawnmeadow's scattered notes for the itch to solve them and found them too much at once, so:

- one clue to a find, two lines at most;
- a clue counts from a Waystone or from something that can be seen, since the map will not help;
- the journal keeps each trail's clues together, apart from the others;
- trails start at least two minutes' walk apart, one of them on each old track;
- each ends in a piece that exists nowhere else, different and not stronger.

Trails tell small stories of their own (surveyors, trappers, a lost cook). They carry no lore fragments, and their text is not evidence for anything in design/08.

## The dark map

The map of the Unwritten does not draw itself. It is black and shows only:

- the Waystones the player has mended, by name;
- the four ways out;
- a dot for the player, so there is a way home (the design authority's addition, told to the owner).

No fog is kept. Cartography still pays its XP for new chunks. Everything else that is found is listed in the journal by name, with the Waystone it is nearest to.

**Leaning stones:** old stones, about one to each 3 x 3 block, lean toward the nearest outpost. A lost player can follow them.

## Outposts

- One in each cell of a lattice about 22 chunks across, moved off its center by up to 7 either way, so about two to three minutes apart in no pattern. The first four stand at the ends of the old tracks.
- Each is a ruin from one of eight forms, with a broken Waystone, a fire ring and a bed. Something may live there.
- **Mending the Waystone** (materials of tier 5, once) lights it and puts it on the map. Then it works as every Waystone does: it heals, it is where the player wakes, and trips between mended stones cost coin by distance. Nothing hostile steps inside its ring.
- **Claiming** clears one chunk to build on. Three claims at a time, at 5,000, 10,000 and 20,000 coin (first guesses). It holds up to 8 plots, 1 pen, 1 workshop and 1 storehouse, by the homestead's rules and costs. Giving a claim up returns what was built, and the coin of the claim is not returned.
- **Routines** run at a claimed outpost by the rules of design/06, once the great foe of that kind of land has been settled.
- Nothing is robbed, raided or lost while the player is away.
- The player does not plant Waystones. The homestead's own stays as it is.

## Caravans

A worker with a cart, on a route between two ends. Each end is a hub where the player has Renown 10, or a claimed outpost with a storehouse.

- Each hub is short of three kinds of goods, chosen anew each season, and pays over the market for them.
- What a hub pays stays under what the same goods cost to buy anywhere, so no circle of buying and selling gains coin. The integrity validator holds it to that.
- A round trip between neighboring hubs takes about one in-game day. A far outpost takes longer, by distance. A storm makes it late.
- A caravan is never robbed or lost.
- It asks for Bartering 30, a wage and one of the worker slots. It settles offline inside the same cap as Routines.

## Reasons to go

- **Bounties:** three a day on the boards at Stiltwater, Highhearth and Mirage. Each names a creature and its twist, and a rough direction from a mended Waystone or a way out.
- **Six great foes,** one to a kind of land, in the tier 8 and 9 bands. Each leaves signs that can be tracked, and has a way past it that is not a fight. The first time one is settled it gives a piece that exists nowhere else. A week later it is somewhere new, with a twist.
- **The journal's page:** how far out, which lands, the trails, the foes settled, the outposts found.
- **A ranking** for the furthest out. Travelers are seldom met out here.

None of it counts toward 100% (design/10). New items, creatures and places are left out of the tally and out of `tools/audit-100`.

## Save and phone

- The save keeps: mended Waystones, claims and what stands on them, caravans, trail finds, foes, the furthest distance, and deltas for claimed chunks. A delta in an unclaimed chunk is dropped when its nodes have grown back or after seven in-game days, except chests and dungeon puzzles that were opened.
- At most 60 KB gzipped on top of a full save (195 KB on December 28, limit 500 KB).
- Chunks are made in the chunk worker from the seed: under 30 ms each on the reference phone, the same bytes in any order. The bake's own terrain and scatter fill took 1 to 2 ms a chunk in Node on December 28.
- Code, art and content are a region pack of their own, inside the region pack budgets of tech/04. Play-ready JS keeps its limit.

## Not in M11

The town office, founding a guild, sailing past the eastern sea (all after 1.0). Gear past tier 8 and Waystones the player plants (dropped).
