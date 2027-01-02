# 04 Combat

Real-time, top-down, readable on a small screen, playable with one thumb. Fights are short (5 to 20 seconds for common enemies, 2 to 5 minutes for bosses).

## Control schemes

Two schemes ship. Both are always available in settings. Gate G1 (2026-11-17) set the defaults: Flow in portrait, Classic in landscape and on gamepad or keyboard.

### Flow (one thumb, portrait default)

| Gesture                                   | Action                                                                                                                                                                                                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Touch and drag anywhere in the lower zone | Floating stick appears under the thumb. Move.                                                                                                                                                                                                                     |
| Basic attack                              | Automatic. While an enemy is in weapon reach and in the facing arc, the avatar attacks on the weapon's cadence, including while moving.                                                                                                                           |
| Tap an enemy                              | Lock target. Avatar faces it. Tap empty ground to unlock.                                                                                                                                                                                                         |
| Tap the dodge button                      | Dodge in the direction the stick is held, or the way the avatar faces when the stick is released. Costs Stamina. Has invulnerable frames. A fast swipe does not dodge: flick dodge was removed after the G1 playtest because it fired by accident while steering. |
| Tap one of four technique buttons         | Use technique. Buttons sit in an arc above the thumb rest. When the thumb leaves the stick the avatar keeps its heading for 200 ms so a tap does not stop movement dead.                                                                                          |
| Hold a technique button                   | Aim (shows a cone or line), release to fire.                                                                                                                                                                                                                      |
| Tap the context button                    | Interact, gather, talk, pick up. Appears only when something is in range.                                                                                                                                                                                         |

Skill in Flow is positioning, dodge timing, and technique choice. Not button mashing.

### Classic (two thumbs)

Fixed stick left, attack, dodge, and four technique buttons right. Basic attack is manual with a three-hit combo. Same damage outcomes as Flow at equal play. Default in landscape and on gamepad or keyboard.

Both schemes get: left-handed mirror, adjustable button size and opacity, haptic ticks on hit and on perfect dodge.

## Resources

- **Health.** Regenerates only out of combat, slowly. Food and Mending restore it.
- **Stamina.** Dodge, sprint, weapon techniques. Regenerates fast. Running dry means no dodge. That is the main way players die.
- **Focus.** Magic and special techniques. Regenerates slowly. Faster while standing still.

## Weapons

Five arms families, and one for magic (below), each tied to an Arms skill, each with a distinct cadence, reach, and one built-in property.

| Family                     | Skill      | Feel                  | Property                                          |
| -------------------------- | ---------- | --------------------- | ------------------------------------------------- |
| Swords, daggers            | Blades     | Fast, short reach     | Bonus damage from behind and on staggered targets |
| Hammers, axes, greatswords | Heavy Arms | Slow, wide arc        | Builds stagger fast, breaks guards                |
| Spears                     | Polearms   | Medium, long reach    | Hits two tiles deep, keeps enemies out            |
| Bows, slings               | Archery    | Ranged, needs space   | Charge by standing still                          |
| Fists, claws               | Unarmed    | Very fast, tiny reach | Hits refund Stamina                               |

**Magic weapons (POW-M9-18, owner 2026-12-25).** Staves moved here from Polearms. Their own blows practice the holder's strongest magic school and start no reaction.

| Weapon    | Own blow              | What it does for spells                      | A blow costs                      | Signature move                                                                         |
| --------- | --------------------- | -------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------- |
| Staff     | Bolt, long reach      | Spells hit harder: the most power for a tier | 6 Focus at tier 1 to 13 at tier 8 | **Orb**: slow and heavy, bursts on all near where it lands (35 Focus)                  |
| Wand      | Quick bolt, mid reach | Spells cost 25% less Focus                   | 4 Focus at tier 1 to 8 at tier 8  | **Quickfire**: five bolts down one line (24 Focus, less with a wand's own discount)    |
| Spell rod | Sweep, close          | Each hit gives 4 Focus back (two at most)    | Nothing                           | **Siphon**: strikes all around, 8 Focus back for each hit, Warded for 5 s (30 Stamina) |

**What a bolt costs (POW-M9-19, owner 2026-12-25).** A bow pays for a shot in arrows, so a wand and a staff pay for a bolt in Focus, and a better weapon asks for more, as a better arrow costs more coin. The last quarter of the pool is kept for spells: a bolt that would eat into it costs nothing, does half damage and flies with a short tail. So a mage is never disarmed, and never left with nothing to cast. Like every weapon, a magic weapon has a signature move on the first button. It comes with the weapon, needs no magic learned, and is of the holder's strongest school. Numbers are in `src/content/balance/magic.ts`.

Off-hand: shield (Shieldcraft, hold to block, timed block parries), a support piece (below), tool (lantern, instrument), or nothing (faster dodge recovery).

**Support pieces (POW-M9-22, owner 2026-12-26).** Five kinds, one of each at every tier. A shield stops a blow, and a support piece gives that up for something else. Any piece goes with any weapon, and does only what its line says. Putting gear on or taking it off never heals. Numbers are in `src/content/balance/offHand.ts`.

| Piece      | For                 | Tier 1 to tier 8                                                     | Made at      |
| ---------- | ------------------- | -------------------------------------------------------------------- | ------------ |
| Orb        | Mages who strike    | Spells hit 6% to 13% harder                                          | Tinker bench |
| Tome       | Mages who last      | 8 to 32 more Focus, faster Focus, and 8 to 36 more Health            | Loom         |
| Side blade | Blades, quick hands | 6% to 13% more critical hits, a dodge costs 10% to 24% less          | Anvil        |
| Quiver     | Archers             | Arrows hit 3% to 6% harder, and 20% to 35% of them are not spent     | Loom         |
| Bracer     | Close fighters      | Blows stagger 20% to 35% more, 6 to 27 more Health, and some defense | Tinker bench |

Two accessories are worn at once, never two of a kind (POW-M12-20), so a character picks a pair. Each of the ten kinds comes in every tier, is made at the tinker bench, and is for one way to play: different, not stronger. A hat, a cloak or a ring found once is a kind of its own. The numbers are in `src/content/balance/accessories.ts`.

| Kind     | For                 | Tier 1 to tier 8                                                   | Goes with the metal   |
| -------- | ------------------- | ------------------------------------------------------------------ | --------------------- |
| Ring     | Anyone who strikes  | 2% to 6% more critical hits                                        | A gem                 |
| Belt     | Anyone              | The most defense, and 6 to 27 more Health                          | Leather, cloth, rivet |
| Charm    | Mages               | 6 to 28 more Focus                                                 | A gem                 |
| Clasp    | Shield bearers      | A block costs 10% to 24% less Stamina                              | Rough hide            |
| Feather  | Quick feet          | A perfect dodge gives back 2 to 9 Health                           | Duck feather          |
| Thorn    | Burn, bleed, poison | They do 20% to 60% more                                            | Nightshade            |
| Bell     | Singers and menders | Songs last 10% to 24% longer, healing is worth 5% to 12% more      | Clay                  |
| Whistle  | Tamers              | A companion hits 6% to 20% harder                                  | Oak plank             |
| Veil pin | Quiet walkers       | Creatures notice from 8% to 22% less far                           | Linen cloth           |
| Loupe    | Gatherers, makers   | A wider sweet spot by 1 to 3 ticks, and better odds of a Fine make | Quartz                |

With a shield equipped, a Guard button appears next to dodge in both schemes. Hold it to block (slower walk, frontal hits reduced, Stamina per blocked hit). A block begun just before an impact is a parry. In Flow, the hold-versus-toggle setting lets the player guard while moving without a second touch. Bows spend arrows from a quiver: a count per tier on the avatar, not Bag slots, fletched 100 a batch at the workbench (D32). Slings need no ammunition.

Within a family, each weapon has a speed (quick, steady, heavy) that scales its windup and recovery, not its active frames (D32). There are still no character stats.

Two loadouts can be saved and swapped with one tap out of combat, with a short lockout in combat.

## Magic

Six schools. Each is a skill. Spells are techniques. A spell's damage grows with the rank of its school, never with the arms skill of the weapon held.

Cloth robes, hoods and skirts from the scholar's robe up are caster cloth: a set trades defense for a deeper Focus pool, faster Focus, stronger spells and some Health, since ranks in magic do not toughen a body as ranks in arms do. Charms and amulets add Focus. Everyday wool and linen, leather and metal do not. The numbers are in `src/content/balance/magic.ts`.

| School  | Role                              | Interacts with world                        |
| ------- | --------------------------------- | ------------------------------------------- |
| Ember   | Damage over time, area            | Burns brush, lights torches, melts ice      |
| Tide    | Control, pushes, soaking          | Douses fire, fills basins, grows crops      |
| Gale    | Mobility, knockback, ranged       | Spins windmills, clears fog and sand        |
| Stone   | Defense, walls, heavy single hits | Makes platforms, blocks beams, holds plates |
| Mending | Heals, cleanses, wards            | Revives withered plants, soothes creatures  |
| Hexing  | Debuffs, drains, summons          | Reveals hidden things, speaks with echoes   |

### Reactions

Kept to a small, learnable table. Wet plus Ember makes Steam (obscures, light damage). Wet plus Gale makes Chill (slow). Chill plus Stone makes Shatter (burst). Burning plus Gale spreads fire. Hexed targets take extended status durations. Reactions work on the environment and on the player too.

## Statuses

Burning, Wet, Chilled, Staggered, Poisoned, Hexed, Rooted, Dazed, Warded, Fed (food buff), Rested. Each has one icon and one clear rule. Maximum of four shown per unit.

What a burn, a bleed or a poison of the player's does grows with the weapon in hand and the rank behind it, and the target's defense takes from it, as with a blow (POW-M12-20, `src/sim/dot.ts`). It never does less than the flat bite it once had. What creatures put on the player stays flat.

Three poisons brewed at the alchemy table go on a blade, arrows or fists from the Bag. For a minute every blow poisons. They do nothing for spells.

## Stagger

Every enemy has a stagger bar under its health bar. Fill it and the enemy is helpless for a moment and takes bonus damage. Heavy Arms and parries fill it fastest. This gives melee a tactical goal beyond the health bar and gives bosses phases the player controls.

## Damage model

Kept simple so the player can reason about it and so the offline settlement can estimate fights without simulating them.

`damage = (weaponPower * techniqueMultiplier * skillFactor) * elementFactor * (100 / (100 + targetDefense))`, then crit and situational multipliers.

`skillFactor` runs from 1.0 at rank 0 to 2.0 at rank 100. All coefficients live in `src/content/balance/combat.ts`. A balance harness (POW-M3-12) simulates fights from data to check time-to-kill targets per tier.

Time-to-kill targets at par: common enemy 4 to 8 seconds, elite 20 to 40 seconds, miniboss 60 to 90 seconds, regional boss 3 to 5 minutes.

## Enemies

About 160 creatures built from 12 behavior archetypes: Chaser, Skirmisher, Charger, Shooter, Lobber, Guard, Burrower, Flyer, Swarm, Caster, Mimic, Summoner. A creature is an archetype plus stats, element, telegraph timings, drops, and one quirk.

Rules:

- Every attack has a telegraph. Ground markers for area attacks, a flash and wind-up for melee. Minimum 350 ms at tier 1, tightening to 200 ms at tier 8.
- No more than six active attackers engage at once. Others circle.
- Enemies leash to their zone and reset if pulled too far.
- Creatures have non-combat interactions. Many can be fed, soothed, tamed, sneaked past, or scared off. Whether they attack first is their temperament (below).

## Temperament

Aggro follows a creature's nature (D20). Every creature has one temperament, set in its data, and the AI reads it before it ever chases.

| Temperament | Attacks first?                                                               | Tell before it attacks                                           | Typical                                   |
| ----------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------- |
| Hostile     | Yes, on notice                                                               | Notice sound and a "!" over its head                             | Predators, undead, things that guard loot |
| Territorial | Only if the player stays inside its territory radius past a warning time     | A warning pose and sound at the territory edge, then a 2 s grace | Nesting animals, plants, boars            |
| Defensive   | No. Fights back when hit, or when a packmate within range is hit             | None needed                                                      | Grazers, workers, most wildlife           |
| Skittish    | No. Flees on notice, fights only when cornered or below its flee Health      | Ears up, then a run                                              | Rabbits, birds, small prey                |
| Passive     | Never                                                                        | None                                                             | Livestock, dummies, ambient life          |
| Curious     | No. Approaches to a set distance, follows a while, turns hostile only if hit | Head tilt                                                        | Mosslings by day, spirits, foxes          |

Modifiers, all optional in data:

- **Night.** A second temperament from dusk to dawn (a Mossling is curious by day and territorial at night).
- **Pack.** A pack id. When one member is hit, members within the pack radius take the hit as provocation.
- **Tier gap.** A creature at least two tiers above the region the player has "proven" (the highest tier where they have passed a rank 15 Trial or beaten a field boss) is one step more aggressive. Early is allowed, and it hurts (design/02).
- **Hunger and weather** arrive with their systems (M6 husbandry, M4-09 weather) as data hooks, not new rules.

Rules:

- A creature that has not attacked first never starts a fight by itself. Defensive and curious creatures never chase farther than their leash after being hit.
- Territorial warnings always telegraph with a sound, a pose and an edge marker on the ground, so a player can back off. The warning is long enough to read (at least 1 s at tier 1).
- Hide halves notice for every temperament. The Pacifist Path and the Mossfriend gift turn "attacks first" off for the kinds they name.
- The Bestiary lists a creature's temperament once the player has seen it act on it.

## Bosses

- 8 regional bosses, 8 field bosses, about 30 dungeon and mini bosses, plus Undercroft and hidden bosses.
- Three phases maximum. Each phase adds one mechanic. Nothing is a pure damage check.
- **Non-combat resolutions.** Each regional boss can also be passed by a second authored route: out-cooked, out-played in song, tamed, sneaked around, bargained with, or solved as a puzzle. The alternate route is as hard as the fight and uses skill at rank 30 to 75 depending on tier. This is what makes a pacifist merchant playthrough real.

## Companions in combat

Party members (Travelers, tamed creatures, hired hands) fight by simple role AI: Vanguard, Striker, Support. They follow the player's target lock. They cannot die permanently. Downed companions revive after the fight.

**Party difficulty (D29).** A creature that fights a party gets more Health for each companion in it, weighted by that companion's competence, so a party of skilled members faces a much tougher creature and a party of Newbies only a little tougher one. Damage, XP and drops stay the same as solo. The scale is fixed when the creature first engages and never drops mid-fight.

## Death

In-fiction the player "desyncs" and respawns.

- Respawn at the last touched Waystone or bed.
- Carried coin: 20%, and never more than 2,500, is left at the death spot as an Echo, recoverable (POW-M12-23). A second death before recovery loses it.
- Equipped gear takes a durability hit (15% of maximum). Nothing is destroyed. Repair at any smith or by Smithing.
- The player respawns Shaken: for a few minutes of play, maximum Focus and Stamina are lower (D32).
- Dungeon progress stays.
- No XP loss ever.

## Difficulty and assists

No difficulty select. Region tiers are the difficulty. Assist options in settings, all free to toggle and none flagged or penalized: longer telegraphs, auto-dodge on first hit per fight, slower enemy cadence, stronger aim assist.
