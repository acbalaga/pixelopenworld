# Ironvale dungeons, part B1: Number Nine and the Switchyard (paper design)

Status: draft for POW-M8-08 part B1, written before the shared dungeon kit (room shapes drawn as maps, a theme per dungeon) reaches this branch. Rooms are drawn on that kit when it lands. Nothing here changes `build.ts`.

Rules this design keeps (owner, 2026-12-22: "don't make them generic"):

- **No plain rectangles.** Every room has a shape that says what it was: a gallery bends with the seam, a stope is a tall slot, a junction hall is a fan of tracks.
- **No shared cave tile.** Each dungeon has its own theme: its own floor, wall, edge and prop set, and its own light.
- **Phone first.** A phone shows about 12 by 22 tiles in portrait. Puzzle rooms are tall and narrow and fit in one screen. Corridors may run longer, but every decision is made inside one screen.
- **One idea per level,** said by the room before it is tested.

Numbers (radius, damage, timings) are in `balance/mines.ts` and `balance/rails.ts`, not here.

## Number Nine (deep mine): bad air

The old mine above Copperbottom, shut after the fire. Five levels, top to bottom, joined by ladders and one cage lift (POW-M8-07 part C's mine pieces). 30 to 40 minutes.

**Theme: timber and soot.** Floors of trodden coal dust with tram plates; walls of dark shale held up by timber sets (a post either side, a cap across), charred black where the fire passed. Props: tram plates, abandoned tubs, shovels, canary cages (empty on the upper levels, one with a live canary on level 4), shift boards with names chalked out, ventilation doors of planks and canvas. **Light:** none of its own. The player brings it. Firedamp shows as a pale green shimmer near the floor and a smell line ("It smells of bad eggs down here."). Burnt rooms glow faintly orange at the char.

### Level 1: the shift office (teach)

A shaped entry, not a box: the adit mouth narrows into a timbered passage, opens into the shift office (an L-shaped room around the lamp desk) and drops to the gallery head.

- The lamp desk holds a **note on the lamp rule** (a sign: "No naked flame below the first level. Guarded lamps only.").
- A guarded lantern lies on the desk if the player has none, so the dungeon never locks a player out for lack of Tinkering. It is the only one, and a sign says to bring it back up.
- **Shape:** the gallery head is a 10 x 18 slot; the ladder is at its bottom.

### Level 2: the low gallery (the rule)

One long gallery that follows the coal seam: it bends twice and dips in the middle, where the gas pools. Two side stopes (tall, 6 x 16) branch off.

- **Idea:** firedamp sits in the dip. A shimmer in the low part, a smell line as the player nears.
- A plain lantern or a torch in hand sets it off. A player who walks in with a plain lantern takes the blast once, near the top of the dip, where the damage is survivable and the lesson is clear.
- Tunnel Crawlers in the stopes. A lit wall torch in one stope is far from the dip and safe; one in the other stope sits inside the radius.
- A **rock fall** blocks the second stope. Only a blast clears it, so the reward is to come back once the player knows the trick.

### Level 3: the fall (the twist)

A tall shaft-side room, 12 x 22, the puzzle room of the dungeon. The way down is behind a rock fall at the bottom. A firedamp pocket hangs beside it.

- **Idea:** set it off on purpose. A wall torch sits at the top of the room, out of the radius. The player lights it from range (an Ember technique, or a torch carried down and set in a bracket), then stands clear. Or casts Ember into the pocket from the ledge above.
- The ledge above is reached by a timber stair that curls round the room's wall; standing on it is out of the blast.
- The blast clears the fall and the way down opens. The pocket fills again on its timer, so a second trip down needs the trick again, or the shortcut.
- **Shortcut:** a ventilation door on level 3 opens back onto level 1's gallery head (one side only).

### Level 4: the flooded level (the boss's ground)

The lowest working level, flooded to the knees since the fire. A broad, irregular chamber with pillars of unworked coal left to hold the roof, water between them, and a dry spine of tram plates down the middle.

- **Idea:** water. Firedamp cannot burn over water; the pockets here sit only over the dry spine.
- The live canary in its cage hangs by the last door. It sings while the air is good and goes quiet near a pocket: a second tell for players who cannot see the shimmer well.

**Boss: the Firedamp.** A drifting body of living gas. It moves over the dry spine and ignites around itself on a long tell (the shimmer brightens and rises).

- Fought over water it cannot ignite, so the fight is about keeping it off the spine: Gale techniques push it, a Tide technique wets the spine for a while.
- With no flame at all on the player (a guarded lantern, no Ember), its ignite only hurts if it is over dry ground.
- It never takes a flame from the player as damage; Ember hits feed it.
- Phases: drift and ignite; then it splits into two smaller drifts.

### Level 5: the sealed level (return secret)

Not reached from level 4. Reached only by the deep rail line through Number Nine's lowest drift (POW-M8-07 part D's spur), later, from the Switchyard side.

- The fire's cause: a lamp with its glass smashed, beside a burst pocket, and the shift board with the last names.
- Fragment slot IV-F06.
- The start of the Delving 30 route north: a crawl marked with an old surveyor's arrow.

## The Switchyard: switches and carts

A buried rail junction under the rail yards, where an old line was lost. Built on POW-M8-07 part D's rails: its tracks are a small network of their own, reached through the yards' depot by a cart lift. 25 to 35 minutes.

**Theme: iron and brick.** Floors of iron plate and ballast; brick-arched walls with iron ribs; tracks everywhere. Props: switch levers with painted arms (red and white), buffers with sand drags, signal lamps, coal bunkers, tool lockers, timetables gone yellow. **Light:** its own, from signal lamps. A lamp shows the state of the switch beside it: green straight, amber to the branch. So a player can read every switch from the cart.

### Room 1: the cart lift and platform (teach)

The lift drops into a long brick platform, 8 x 22, with one cart, one switch and a buffer at each end.

- **Idea:** switches choose the way. The switch lamp shows its state before the ride.
- A Tunnel Rat rides a cart in on the far track and is thrown at the buffer, stunned. That shows the twist before the player needs it.

### Room 2: the fan (cart speed only)

A junction hall shaped like a fan: five tracks leave one throat and spread across the room. Only two reach the far side. The rest end in buffers or run under low arches into dark tunnels.

- **Idea:** a route through switches. Three switches, set from the throat platform, pick which track the cart takes.
- Some doors here are reached only at cart speed: a ramp the cart takes and a walker cannot jump.

### Room 3: the sidings (on foot only)

A narrow maze of sidings packed with dead carts, too tight for a rolling cart. The player walks through and climbs over.

- Each siding ends at a switch lever for room 4. Setting them here decides the route the player will ride later.

### Room 4: the loop (the twist)

A loop of track with two switches and a spur to a buffer. Riders come round the loop on carts: Tunnel Crawlers, a rider at a time.

- **Idea:** a well-set switch sends them away. A rider sent down the spur is thrown at the buffer and lies stunned long enough to pass.
- Throwing a lever ahead of a ridden cart sends it down the other branch, so timing matters: the switch lamp changes colour as the player throws it.

### Room 5: Clatterjaw's yard (boss)

A long marshalling yard, three parallel tracks joined by crossovers, a buffer at each dead end, and the lost line's tunnel mouth bricked up at the far end.

**Boss: Clatterjaw**, a rock beetle the size of a cart. It charges along the rails.

- Fight: set the crossovers so its charge ends at a buffer, where it is stunned and open. Three stuns bring it down.
- **Non-combat route:** the yard's old brake line runs under the tracks. With Tinkering 25 the player repairs the brake at the brake house (three parts, found in rooms 2 to 4). The next charge runs onto the repaired line and stops for good. Same reward as the fight, a different title line.

### Return secret: the lost line's terminus

Behind the bricked tunnel mouth. Reached only by riding the whole Switchyard network in one run (every track at least once, without stepping off). The terminus: an old station platform, the key to the gorge door, and fragment slot IV-F07.

## Questions for the owner

None yet: both follow the region doc as approved on 2026-12-13. Two calls were made here and can be changed: the spare guarded lantern on level 1, so no player is stuck for lack of Tinkering, and the canary as a second tell for the gas.
