# G6a playtest, first feedback: what was fixed and what needs a decision

**Written by:** an executor session, 2026-11-29, from the owner's first phone playtest notes of the G6a build (inn room, farming, cooking, fishing).
**Audience:** the owner, then the planning agent for anything marked Design Query. Nothing in `docs/design/` or `docs/tech/` was changed.

## 1. Fixed in this branch

| Note                                              | What changed                                                                                                                                                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Knockback on strikes                              | New `COMBAT.knockPct` (45). Every attack's `knock` is scaled by it. Polearm keep-out is unchanged. Pulls (Undertow) are unchanged.                                                                                                    |
| Sprites for magic and arrows                      | Projectiles were colored squares. New `proj.archery` (eight facings), `proj.ember`, `proj.hexing`, `proj.stone` and `proj.none` (creature spit), drawn in `src/content/sprites/gen/projectiles.ts`.                                   |
| Workbench and loom at Millbrook                   | One of each between the mill and the barn.                                                                                                                                                                                            |
| NPC blocking the left of the inn yard             | The cook moved from (10, 52) to (11, 48), beside the oven, off the lane between the gap, the chest and the guild post. Read as the inn cook because it is the only NPC in that yard. Tell me if you meant a different one.            |
| Extra cover at the Spitbloom                      | Read "hay" as cover. The Rootway Spitbloom room had one pillar. It now has three. Tell me if you meant something else (a drop, a hay bale prop).                                                                                      |
| Walking that never stopped                        | Keyboard: all keys drop on tab hide, context menu and Meta release (browsers swallow the keyup there). Touch: a new finger in the stick zone takes the stick over, a lost pointer capture ends the stick and its coast.               |
| Gathering sprite sitting left of the item         | Dropped items were centered as if every icon were 12 px wide. They now center by the icon's own width and stand on their feet like nodes do.                                                                                          |
| Magic is weak, Focus requirement                  | Focus regenerated 1 tenth every 6 ticks (a 30 point bolt took about a minute to earn back). Now 2 tenths every 2 ticks moving and every tick still: about 10 s moving and 5 s standing still per bolt. Costs are unchanged.           |
| Quests sent people to places the map did not show | The map now marks Hearthford, the reeve's field, Millbrook, the mill, both farms, the fields, the barn, Reedmouth, Stonecrop and the quarry once their ground is uncovered (`content/world/mapPlaces.ts`).                            |
| Fishing spots too close together                  | River spots spread along the whole river (five, from the upper bend to the south reach). Millbrook lake spots on three shores. Reedmouth marsh spots one on the jetty, one on the south bank.                                         |
| Waystone abuse                                    | Travel now costs coin: one per 14 tiles of straight distance, at least 2 (`WORLD_TUNABLES.travel`). New `travel` coin sink in the ledger. The map shows the cost and refuses with "Not enough coin for the trip." Needs no save bump. |
| Fish cooked with salt gave a burnt mess           | Any catch except bait and the legend baked with salt is now Baked Fish. No new recipe records: the lookup in `recipeFor` falls back to it, so the fixed recipe counts hold.                                                           |
| Household recipes taught up front                 | All eight furniture recipes are now `experiment` (found by trying the materials at the bench or loom). Books are not built: see 2.9.                                                                                                  |
| The inn is a hole in the ground                   | The cave arch is gone. A small stair house with a real door stands east of the yard, entered from the tile in front of it. Inside, the room's door is a lit timber doorway. Doorway art is a setting on interiors (`doorway`).        |
| Durability at zero                                | Answered from the code, no change: a broken item is never removed. It keeps its slot, shows a "Broken" tag and works at half strength until repaired (`brokenPct`). Design/04 says nothing is destroyed.                              |

Two tests were rewritten because a number they pin was meant to change: the combat knockback distance and the start-recipe count (32 to 24). Map and waystone tests now carry coin.

## 2. Design Queries

### 2.1 The isolated cooking pot on the market street (not removed)

It is the old cook pot on the porch of the empty house. It is a hidden Singular (M4-20): use it at dawn three times. The singular, the travelers' place table and the area list all point at it. Removing it deletes a secret.
Options: (a) keep it, and put a fence or a crate by it so it reads as placed; (b) move it somewhere a player will find it, such as behind the inn; (c) remove it and the singular.
Recommendation: (a).

### 2.2 Plots at Millbrook

The six plots are `field_plot_0` to `field_plot_5` in `state.farm.plots`, and the giant squares, the lease and the ledger all assume six. More plots means a save schema bump, a migration with a fixture, new ledger bounds, and a decision on whether the lease covers them.
Options: (a) move all six to Millbrook and leave the reeve's field as a fence and path; (b) keep six at the reeve's field and add six "better" plots at Millbrook (richer soil, a second lease); (c) leave as is and make the Millbrook field barley decoration read as decoration.
Recommendation: (b), as its own ticket, because "better" needs a definition (soil cap, growth speed, lease price).

### 2.3 Rest: hours, time skip, calendar, and "Sleep here" far from a bedroll

Three separate things.

- "Sleep here" on the Character tab shows at dusk and night anywhere outdoors. That is intended (M4-20): sleeping on open ground pays Survival XP and feeds a Singular that reads where you slept. It is not tied to a bedroll on purpose. If it reads as a bug, the fix is wording, not removal.
- Time skip conflicts with tech/02: the world clock is trusted real time and runs while the game is closed, and every system reads `worldTick`. A skip would have to move the clock, which breaks crops, the crowd and the anti-cheat. It cannot be a rest option as asked.
- A calendar of the date (season, day, year) has no screen today. The menu has the world-event calendar only.
  Options: (a) leave rest as is, add a date line to the HUD clock and a season and day readout to the Chronicle; (b) sleeping chooses a number of hours and gives Rested and heals over that many real minutes, no clock change; (c) a time skip that only fast-forwards the player's own visuals (light), not the clock.
  Recommendation: (a) plus (b) later.

### 2.4 Penalties on dying

Design/04 says "No XP loss ever" and today a death costs 10% of carried coin as a recoverable Echo and a durability hit of 10% of maximum on worn gear.
Options: (a) keep XP safe, raise the Echo to 20% and the durability hit to 15%; (b) add a short Shaken status after respawn (a few minutes at reduced maximum Focus and Stamina), no XP, no item loss; (c) lose skill XP.
Recommendation: (a) and (b). (c) works against "thumb and clock" in principle 4 of the master plan: a mobile session that ends in a death should not undo the session.

### 2.5 A quiver

Yes, it is a good idea, and arrows already exist as items. It needs a decision on shape before it is built.
Proposal: arrows leave the Bag slots and live in a Quiver count on the avatar, capped at 999. Fletching: one plank and one ingot make a bundle of 20 at the workbench. Buying and finding arrows adds to the quiver. A bow with an empty quiver cannot shoot. This adds avatar state, so it needs a schema bump and migration, a ledger source for made arrows, and a fixture for the old bag arrows (move them to the quiver on load).
Recommendation: build it as its own ticket after G6a.

### 2.6 Character stats and weapon speed

Design/03 says there are no stat points and no character level. Health, Stamina and Focus come from skill ranks (M1-05) and builds come from skills, Paths and Forms. So there is no "stats" milestone to find. What the playtest found is real, though: every weapon in a family swings at the same speed.
Options: (a) add a `speed` per weapon item (a percent on the attack's windup and recover) so daggers are quicker than swords and swords quicker than greatswords; (b) leave speed to the family and tune only by power; (c) tie speed to the Forms in M10.
Recommendation: (a). It is a data field and a combat change, but it touches the fight-sim baselines, so it needs its own ticket and a `balance:ci` run.

### 2.7 The water below the map and the uncovered percent

The percent divides by every block in every chunk, so open water the player cannot reach is in the total. Fixing it means the bake must record how many blocks are reachable and the reveal radius near a shore must not count blocks outside that set. That is a bake format change, so I left it.
Options: (a) bake `reachableBlocks` into the region manifest and use it as the divisor; (b) keep the number and rename it "of the map".
Recommendation: (a), small ticket.

### 2.8 Entering the plots near the town center: not reproduced

I drove the reeve's field in a browser with crops staged, by keyboard, through the plots, with sheets open and closed. The plots have no body and the tiles are walkable, so movement works. The most likely cause is the same stuck stick as the diagonal bug: a finger lift that a toast or a sheet swallowed, which left the stick owned by a pointer that was gone. That is fixed above. If it still happens, I need what you were pressing (touch or keyboard), whether a sheet or a toast was open, and the plot.

### 2.9 Recipe books

Household recipes are now found by experiment. A "carpenter's pattern book" and a "weaver's pattern book" that teach some of them need a place to be found or bought, which is a content call (Brin's shop, a chest at Millbrook). I did not invent one.

### 2.10 Quests outside the town center

The map now marks the places that quests mention once the ground is uncovered. It does not point at a quest's destination before the player has seen it. A quest marker (the giver's place, shown on the map when the request is accepted) is a small change, but it changes how "found, not told" works for requests.
Recommendation: show it only for requests that name a settlement, and leave the hidden layer alone.
