# Ironvale dungeons, part B2: the Forge of Ash, the Highgate and the mini-dungeons (paper design)

Status: draft for POW-M8-08 part B2. It keeps the rules of part B1's design (`04-ironvale-dungeons-b1.md`): no plain rectangles, a theme of its own per dungeon, phone first (every decision made inside one portrait screen, about 12 by 22 tiles), one idea per level, said by the room before it is tested. Numbers live in `balance/`, not here.

Part B2 splits along its seams into three PRs, in order:

- **B2a:** heat rooms, the `molten` fixture, the Forge of Ash and the Slag Golem. It also closes part B1's gap: the gorge door and its key in the Switchyard terminus.
- **B2b:** the Highgate, the Gatekeeper and the Master Key, on the `mover` fixture Saltreach already uses.
- **B2c:** the `unseen` behaviour for the Stone Sentinels, and the twelve mini-dungeons.

## New rules

- **Heat (`hot` room flag).** Standing in a hot room drains Stamina on a steady beat. Each piece of heat cloth gear worn (hood, robe, skirt) cuts the drain by a third, so the full set stops it. The drain never takes Stamina below zero and never hurts Health. A smell line and a shimmer at the room's edge say it before it bites.
- **Molten flow (`molten` fixture).** A tile of slag or metal that blocks the way and burns what touches its edge. A Tide technique cast on it, or a steam valve (a `switch`) that covers it, quenches it into a dark crust that can be walked for a time, then it glows and melts again. A unit standing on the crust when it melts is moved to the nearest safe tile and burned. The melt alone never kills: the burn stops at 1 Health.
- **Watching statues (`unseen` behaviour, B2c).** A Stone Sentinel moves only while it is outside the avatar's facing cone, or while the room is dark. In view it freezes mid-step.

## The Forge of Ash: heat and quenching

Under Cinderwell's largest spring, an ancient smelter the springs grew over. Five rooms. 30 to 40 minutes.

**Theme: brick and slag.** Floors of fire brick worn to a hollow; walls of black slag set in courses, with iron bands; channels where the metal ran, some still bright. Props: tuyeres, broken crucibles, quench tubs, bellows the size of a cart, tongs on hooks, ingot moulds. **Light:** its own, from the flows: orange where metal runs, dull red where it crusts.

1. **The cold hall (teach).** The way in from the spring cave drops into a long hall with one channel across it, crusted and dark. A steam valve on the wall quenches a second channel ahead as the player watches it glow back. Idea: crust can be walked, then melts.
2. **The bellows gallery (the rule).** A hot room, tall and narrow, bellows along one wall. Two molten channels cross it. A valve at the bottom quenches the first for long enough to cross; the second needs Tide cast from the bank, or the valve on the far side. Ember Sprites and Furnace Toads in the side bays.
3. **The working forge (the twist).** The forge still burns. A sign on the anvil gives the old key pattern. With Smithing 25 the player smiths the forge key here from the iron on the bench; it opens a side door to the moulding floor's back way, a shortcut to the boss door. Without it, the long way round through room 4.
4. **The moulding floor.** A broad floor of ingot moulds in rows, metal running between them on a slow cycle (valves upstream switch which rows run). Read the cycle, cross on the crusted rows.
5. **The pour (boss).** A round casting pit under the great crucible, three quench tubs on the rim and a ring of channels.
   - **Boss: the Slag Golem.** Hot, it is fast and its body shrugs most of a hit. Quench it (Tide, or knock it into a quench tub when it charges past one) and it slows, cracks and takes full hits, until it heats again at the crucible.
   - Phases: hot and quenched alternate; at half Health it tips the crucible and the floor's channels run, so the quench tubs matter more.

**Return secret: the master smith's anvil.** In a niche off the cold hall, an anvil with a cold forge. Strike it with a Fine tier 4 hammer and the forge wakes: a Smithing manual's second source, and fragment slot IV-F08.

## The Highgate (pass dungeon): machines (B2b)

A fortified gate and tunnel through the mountains north toward Frostspine. **Theme: iron and stone.** Dressed granite, iron gear wheels set in the walls, counterweights on chains, piston heads polished by use. **Light:** lamps in iron cages along the gear shafts.

- **Movers:** gears, counterweights and pistons move doors and floors on a cycle. Read the cycle, stop it at a lever, or fix it.
- Three towers, each a short climb on lifts that run on a counterweight cycle; each holds one of the Gatekeeper's control parts.
- **The Gatekeeper,** three phases: a sweeping arm on a fixed rhythm; pistons that raise and drop the arena floor; overdrive, faster, with vents that scald. 3 to 5 minutes at par.
- **The Master Key:** the three control parts, the key blank forged (Smithing 30), cut to the gate's pattern (Tinkering 30), turned in the Gatekeeper's chest plate while it rests between cycles. It stands down and opens the gate. Same reward as the fight, a different title line. Resolving it opens the closed landing yard toward Frostspine.
- **Return secret:** the engineers' room above the gate, reached only by the ice chimney (IV-F09).

## Mini-dungeons (B2c)

The twelve of the region doc's section 8, each one or two rooms, 5 to 10 minutes, each built round its one idea: m2 is pumped out (Tinkering) or dived; m3's hammers fall on a rhythm; m7's Stone Sentinels are `unseen`.

## Calls made here

- The full heat cloth set stops the drain, rather than only slowing it, so Cass's requests for heat cloth have a clear payoff.
- The forge key is smithed from iron on the bench, so the side way needs the skill and not a material the player may not carry.
