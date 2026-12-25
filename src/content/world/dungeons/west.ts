/**
 * The older ways west (POW-M4-11, regions/01-dawnmeadow section 7): Thornwall Pass, the Fernside climb
 * and the badger tunnels. Each leads straight into its own corner of Whisperwood (POW-M8-35). They
 * used to come out together in a walled yard on the region's edge, with a gap for each in its far
 * wall. The wood road goes round them all (`content/world/crossings`).
 */
import type { FixtureDef } from '../fixtures';

/** The top of the Fernside climb: its stamp stands at (46, 100), its route at x 49 to 51. */
export const CLIMB_TOP = { x: 50, y: 100 } as const;

/** One end of a way: the tile it stands on, and the tile someone who comes in by it arrives on. */
interface End {
  x: number;
  y: number;
  land: { x: number; y: number };
}

/** A way between a room under Dawnmeadow and Whisperwood. Each end is an arch in the open wood. */
function way(
  id: string,
  room: End,
  wood: End,
): { wood: End; kind: string; fixtures: FixtureDef[] } {
  const kind = `fixture.cross_${id}_whisperwood`;
  return {
    wood,
    kind,
    fixtures: [
      {
        kind: `fixture.cross_${id}_dawnmeadow`,
        type: 'portal',
        cross: { region: 'whisperwood', ...wood.land },
      },
      { kind, type: 'portal', cross: { region: 'dawnmeadow', ...room.land } },
    ],
  };
}

/**
 * The two ways that leave from inside a dungeon. The room ends are region tiles, held to the rooms'
 * own marks by a test (`tests/sim/westRoutes`).
 */
export const WAYS_WEST = {
  /** Thornwall Pass, t6: out at the end of the old Thornwall road. */
  thornwall: way(
    'thornwall',
    { x: 39, y: 483, land: { x: 39, y: 485 } },
    { x: 382, y: 144, land: { x: 380, y: 144 } },
  ),
  /** The Badger Sett, s3: out at the tunnels' mouth. */
  sett: way(
    'sett',
    { x: 275, y: 404, land: { x: 277, y: 404 } },
    { x: 382, y: 208, land: { x: 380, y: 208 } },
  ),
} as const;

/** The three bells on the walls of Thornwall Pass, to be rung in order (their order is carved in the keep). */
export const BELL_ORDER: readonly number[] = [2, 3, 1];

export const WEST_FIXTURES: readonly FixtureDef[] = bellList();

function bellList(): FixtureDef[] {
  return [1, 2, 3].map((n) => ({
    kind: `fixture.tw_bell_${n}`,
    type: 'switch' as const,
    sprite: 'prop.plate',
    size: 12,
    bell: { group: 'thornwall', order: BELL_ORDER.indexOf(n) + 1 },
  }));
}
