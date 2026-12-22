# How to draw a dungeon

A dungeon is a `defineDungeon({...})` call (`build.ts`): rooms, the ways between them, and its own
puzzle fixtures. Worked example with a map for every room, carts, plates, a one way plate and a key
door: `deeps.ts`. Light beams: `rootway.ts`. Rising water: `undermill.ts`. A fire basket: `thornwall.ts`.

## Rooms are pictures

```ts
const M = roomMaps({
  a1: ['#######', '###B###', '#..o..#', '#..k..#', '###X###', '#######'],
  a2: [ ... ],
});
```

| Character               | Meaning                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `#` `.` `O`             | wall, floor, pillar                                                                                                                              |
| `~` `_`                 | the room's `pool` (water unless it says fen, brine, mud or honey), a drop (shots cross it, people do not)                                        |
| a capital not in `keys` | a mark, by custom the two ends of a way: `M.join('a1', 'a2', 'B')` is the edge between the two `B`s, `M.at('a1', 'X')` a tile                    |
| anything in `keys`      | a fixture (`fixture.x`), `spawner.x`, `node.x`, `marker.x`, a piece of furniture by bare name (`setDressing.ts`), or a flat tile (`tile.rail_h`) |

`keys` on the dungeon hold for every room, `keys` on a room add to them. Wall faces, rims, doorways,
pool edges and loose litter are worked out. Spread `...M.size('a1')` into the room's spec.

- Rooms are at most 30 tiles a side (32 tile cells), or 14 with `cell: 16`.
- A phone shows about 12 by 22 tiles in portrait. Keep a puzzle and what it opens within 13 tiles of
  each other, and never more than 13 wide.
- Leave a floor tile between a portal and a gate or locked door, or people land inside it.
- A boss needs about 6 clear tiles of floor on every side.

Small dungeons are made with `miniMaker` (`miniKit.ts`): give the maps, the ways between them by
mark, and the parts. `'+gate'` in its `keys` is short for the dungeon's own `fixture.<n>_gate`, `X` is
the way out, and `r` and `z` are a rest point and a reset post. See `minis.ts`.

## Themes

`theme` picks a row of `themes.ts`: floor, wall, their tones, the looks of gates, plates, blocks and
levers (a part that uses `prop.gate`, `prop.block`, `prop.plate` or `prop.torch` is dressed by itself),
litter, and the colour of the air. For new dungeons append rows at the end, then append
`...DUNGEON_THEMES.slice(48, n).flatMap((t) => themeTiles(t.id))` at the end of `TILESET`. Never insert
in the middle: chunk files store tile ids by position. Then run `npm run bake` and
`npm run bake:world`.

## Parts a puzzle can use

| Part         | Fields                                                        | Does                                                                                       |
| ------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Lamp         | `type: 'beam'`, `beam: { dir, needs? }`                       | throws a beam; dark until `needs` is on                                                    |
| Mirror       | `type: 'switch'`, `prism: true`                               | turns a beam a quarter, one way or the other                                               |
| Lens         | `type: 'lens'`                                                | counts as a pressed plate while a beam reaches it                                          |
| Cart         | `type: 'block'`, `rolls: true`                                | rolls until something stops it                                                             |
| Fire basket  | `type: 'block'`, `brazier: true`                              | lights torches and burns what is beside it                                                 |
| Bolt thrower | `type: 'switch'`, `fires: { dir }`                            | looses a shot that breaks targets                                                          |
| Channel      | `type: 'flood'`, `flood: { w, h }`, `water: { sluice, when }` | `low` drains to a way across, `high` floats a raft; its map character is the top left tile |
| Bells        | `bell: { group, order }`                                      | rung or lit in turn; one out of turn silences the group. The gate names the last           |
| Waylight     | `glows: true`, `latch: true`                                  | lights a dark room for good, and shows as a spark before that                              |
| Vent         | `type: 'vent'`, `vent: { ..., damper? }`                      | bursts on a beat, until the damper (any kind that can be on) is on                         |
| Web          | `type: 'breakable'`, `fuse: true`                             | burns, and passes the fire to the strands beside it                                        |
| Current      | `type: 'gust'`, `crossing: { dx, dy }`                        | carries whoever stands in its lane over water or a drop                                    |
| Tide gate    | `tide`, `tideHold: '<switch>'`                                | the switch holds it open, so nobody waits for the clock                                    |

A gate's `plate` may name a plate, a switch, a lens, a torch or a breakable target. The floor shows a
line of studs from it to the gate by itself. Rooms with blocks need a `fixture.reset_post` and
`extra: { reset: true }`. `extra: { dark: true }` is a room that needs a light: without one a person
sees the tiles round their feet and the warnings of attacks, and no more.

## Prove it

Add a script to `tests/sim/dungeonWalks.test.ts`: the bot plays the dungeon from its mouth to the boss
and out with real movement, and checks that each gate is shut before its puzzle is solved.

A room that is redrawn moves its pieces under people's saves. `sim/world/dungeonRepair.ts` fits a save
to the new room by fixture kind, so keep the kind of anything that lasts (a chest, a door, a gate) and
the room's id and cell. `tests/sim/dungeonSaves.test.ts` loads a save from every room as it was.
