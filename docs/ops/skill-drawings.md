# Drawings of spells and skills (POW-M9-21)

Owner playtest, 2026-12-26: "Check all spells and skills if they have drawn sprites and animations. Case in point, the fire/flame ring doesn't have any drawing or sprite. Other spells too".

Every technique was used once on a test stage in the real game code, and what showed was written down. There are 84: 60 you use, and 24 that work by themselves.

What was missing:

- 43 of the 60 drew nothing of their own when they went off. The hits landed and the numbers showed, and the ground stayed empty. Flame Ring was one.
- 28 of the 60 left the body standing still: every one without a swing.
- 68 of the 84 had no icon of their own. 46 were another skill's icon with a small badge in the corner, 21 shared one star, and Light Feet had the dodge button's.
- Nothing showed on a body that was warded, hexed, hidden, wet, burning, bleeding, rooted or dazed.
- Fire Field, Falling Star and Arrowfall were drawn as a flat oval, though they hit in a full circle. The Fire Field's flames also stacked in the wrong order.
- Pinning Shot looked like any arrow and Bubble like any water bolt. A Gale bolt was green, the color of poison.

What keeps it so: `tests/unit/skillDrawings.test.ts` uses every active technique and fails if one shows nothing, moves nothing on the body or has no entry in `src/content/combat/skillFx.ts`. `tests/unit/techniqueIcons.test.ts` fails if a technique has no icon or has one that is a copy with a mark on it.

To see them: `npm run skill-sheet -- out.png` draws all 60 on one sheet, and `npm run skill-sheet -- out.png ember_flame_ring` draws one as a strip in time. Add `--still` for reduced motion.

The size of a ring, a cone or a line is read from the hit shape in `attacks.ts`, so a change of reach changes the drawing too. With reduced motion a drawing stands at its full size and fades.

## Every technique

"Works by itself" is a passive with nothing to show in a fight. The number after the skill is the rank it comes at.

| Technique         | Skill           | Icon before        | Icon now | Body before | Body now    | In the world before     | In the world now                             |
| ----------------- | --------------- | ------------------ | -------- | ----------- | ----------- | ----------------------- | -------------------------------------------- |
| Lunge             | Blades, 0       | own                | own      | swings      | swings      | nothing                 | thrust, dust (trail)                         |
| Crosscut          | Blades, 15      | copy with a badge  | own      | swings      | swings      | nothing                 | blade sweep                                  |
| Overhead          | Heavy arms, 0   | own                | own      | swings      | swings      | nothing                 | rock and dust (ring)                         |
| Whirl             | Heavy arms, 15  | own                | own      | swings      | swings      | nothing                 | blade sweep, dust (ring)                     |
| Lunge             | Polearms, 0     | copy with a badge  | own      | swings      | swings      | nothing                 | thrust, dust (trail)                         |
| Sweep             | Polearms, 15    | copy with a badge  | own      | swings      | swings      | nothing                 | blade sweep, dust (cone)                     |
| Aimed Shot        | Archery, 0      | own                | own      | swings      | swings      | its shot                | star (in front)                              |
| Scatter           | Archery, 15     | copy with a badge  | own      | swings      | swings      | its shot                | star (cone)                                  |
| Palm              | Unarmed, 0      | own                | own      | swings      | swings      | nothing                 | blade sweep, hand (in front)                 |
| Flurry            | Unarmed, 15     | copy with a badge  | own      | swings      | swings      | nothing                 | star (cone)                                  |
| Bash              | Shieldcraft, 0  | copy with a badge  | own      | swings      | swings      | nothing                 | plate (in front), star (cone)                |
| Bulwark           | Shieldcraft, 15 | copy with a badge  | own      | nothing     | casts       | nothing                 | plate (ring)                                 |
| Light Feet        | Evasion, 0      | the dodge button's | own      | none needed | none needed | works by itself         | works by itself                              |
| Shadowstep        | Evasion, 15     | copy with a badge  | own      | nothing     | leaps       | nothing                 | smoke (trail), smoke (ring)                  |
| Ember Bolt        | Ember, 0        | own                | own      | swings      | swings      | its shot                | flame (in front)                             |
| Flame Ring        | Ember, 15       | copy with a badge  | own      | swings      | swings      | nothing                 | glow, flame (ring)                           |
| Splash            | Tide, 0         | own                | own      | swings      | swings      | nothing                 | wave and drop (cone)                         |
| Undertow          | Tide, 15        | copy with a badge  | own      | swings      | swings      | nothing                 | wave and drop (line)                         |
| Gust              | Gale, 0         | own                | own      | swings      | swings      | nothing                 | wind and dust (line)                         |
| Tailwind          | Gale, 15        | copy with a badge  | own      | nothing     | casts       | nothing                 | wind (ring)                                  |
| Stone Fist        | Stone, 0        | own                | own      | swings      | swings      | its shot                | dust (cone)                                  |
| Earth Wall        | Stone, 15       | copy with a badge  | own      | nothing     | casts       | what it raises          | dust (cone)                                  |
| Mend              | Mending, 0      | own                | own      | nothing     | casts       | nothing                 | glow, mote (ring)                            |
| Ward              | Mending, 15     | copy with a badge  | own      | nothing     | casts       | nothing                 | glow, pane (ring)                            |
| Hex               | Hexing, 0       | own                | own      | swings      | swings      | its shot                | hex (in front)                               |
| Drain             | Hexing, 15      | copy with a badge  | own      | swings      | swings      | nothing                 | hex and sliver (line)                        |
| Hide              | Stealth, 0      | own                | own      | nothing     | casts       | nothing                 | smoke (ring)                                 |
| Ambush            | Stealth, 15     | copy with a badge  | own      | swings      | swings      | nothing                 | blade sweep, star (in front), smoke (rising) |
| Hum of Courage    | Performance, 0  | own                | own      | nothing     | plays       | nothing                 | note (rising)                                |
| Lullaby           | Performance, 15 | copy with a badge  | own      | nothing     | plays       | nothing                 | lull (rising)                                |
| Rend              | Blades, 30      | copy with a badge  | own      | swings      | swings      | nothing                 | blade sweep, sliver (cone)                   |
| Quake             | Heavy arms, 30  | copy with a badge  | own      | swings      | swings      | nothing                 | rock and dust (line)                         |
| Vault             | Polearms, 30    | copy with a badge  | own      | swings      | swings      | nothing                 | blade sweep, dust (ring), dust (trail)       |
| Pinning Shot      | Archery, 30     | copy with a badge  | own      | swings      | swings      | its shot                | star (in front), dust (cone)                 |
| Counter Grip      | Unarmed, 30     | copy with a badge  | own      | nothing     | casts       | nothing                 | star (ring)                                  |
| Reflect           | Shieldcraft, 30 | copy with a badge  | own      | nothing     | casts       | nothing                 | star (cone)                                  |
| Riposte           | Evasion, 30     | copy with a badge  | own      | none needed | none needed | nothing                 | a star over the head while it is ready       |
| Fire Field        | Ember, 30       | copy with a badge  | own      | nothing     | casts       | its cloud               | flame (line)                                 |
| Bubble            | Tide, 30        | copy with a badge  | own      | swings      | swings      | its shot                | drop (cone)                                  |
| Cyclone           | Gale, 30        | copy with a badge  | own      | swings      | swings      | nothing                 | wind and dust (ring)                         |
| Stoneskin         | Stone, 30       | copy with a badge  | own      | nothing     | casts       | nothing                 | rock and dust (ring)                         |
| Cleanse           | Mending, 30     | copy with a badge  | own      | nothing     | casts       | nothing                 | glow, mote and drop (ring)                   |
| Echo              | Hexing, 30      | copy with a badge  | own      | nothing     | casts       | nothing                 | spark (ring)                                 |
| Pickpocket        | Stealth, 30     | copy with a badge  | own      | nothing     | casts       | nothing                 | star (in front)                              |
| Rally             | Performance, 30 | copy with a badge  | own      | nothing     | plays       | nothing                 | rally (ring), rally (rising)                 |
| Thousand Cuts     | Blades, 75      | copy with a badge  | own      | swings      | swings      | nothing                 | blade sweep                                  |
| Fault Line        | Heavy arms, 75  | copy with a badge  | own      | swings      | swings      | nothing                 | crack, rock and dust (line)                  |
| Hold the Line     | Polearms, 75    | copy with a badge  | own      | nothing     | casts       | nothing                 | dust (ring)                                  |
| Arrowfall         | Archery, 75     | copy with a badge  | own      | nothing     | casts       | its cloud               | star (rising)                                |
| Open Hand         | Unarmed, 75     | copy with a badge  | own      | nothing     | casts       | nothing                 | hand (in front), wind (line)                 |
| Gatehouse         | Shieldcraft, 75 | copy with a badge  | own      | nothing     | casts       | its cloud               | pane (cone)                                  |
| Afterimage        | Evasion, 75     | copy with a badge  | own      | none needed | none needed | colored blocks          | a pale copy of the player                    |
| Falling Star      | Ember, 75       | copy with a badge  | own      | nothing     | casts       | its cloud               | star (ring)                                  |
| Spring Tide       | Tide, 75        | copy with a badge  | own      | swings      | swings      | nothing                 | glow, wave and drop (ring)                   |
| Skystep           | Gale, 75        | copy with a badge  | own      | nothing     | leaps       | nothing                 | wind (trail), wind (ring)                    |
| Standing Stones   | Stone, 75       | copy with a badge  | own      | nothing     | casts       | what it raises          | dust (ring)                                  |
| Second Breath     | Mending, 75     | copy with a badge  | own      | nothing     | casts       | nothing                 | glow, mote and star (ring)                   |
| Borrowed Shadow   | Hexing, 75      | copy with a badge  | own      | nothing     | casts       | the shadow              | smoke and hex (ring)                         |
| Vanish            | Stealth, 75     | copy with a badge  | own      | nothing     | casts       | nothing                 | smoke (ring), smoke (rising)                 |
| The Whole Room    | Performance, 75 | copy with a badge  | own      | nothing     | plays       | nothing                 | note and rally (rising)                      |
| Deep Ring         | Mining, 75      | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| One Stroke        | Logging, 75     | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Second Bloom      | Foraging, 75    | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Read the Water    | Fishing, 75     | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Long Season       | Farming, 75     | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Good Name         | Husbandry, 75   | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Maker's Mark      | Smithing, 75    | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Nothing Wasted    | Woodworking, 75 | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Lined             | Tailoring, 75   | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| House Dish        | Cooking, 75     | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Two in One        | Alchemy, 75     | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Third Rune        | Enchanting, 75  | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Spare Hand        | Tinkering, 75   | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| First Name        | Bartering, 75   | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Well Led          | Leadership, 75  | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Two at Heel       | Taming, 75      | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Nothing Out There | Survival, 75    | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| No Ledge Needed   | Athletics, 75   | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| The Lie of It     | Cartography, 75 | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Old Hand          | Deciphering, 75 | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Room Sense        | Delving, 75     | one star for all   | own      | none needed | none needed | works by itself         | works by itself                              |
| Orb               | Magic weapon, 0 | own                | own      | swings      | swings      | its shot, a dotted ring | spark (ring)                                 |
| Quickfire         | Magic weapon, 0 | own                | own      | swings      | swings      | its shot                | spark (in front)                             |
| Siphon            | Magic weapon, 0 | own                | own      | swings      | swings      | a dotted ring           | spark (ring)                                 |
