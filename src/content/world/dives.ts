/**
 * Dive holes (POW-M9-02, regions/05-sunken-mire section 3): a dark round hole in the water leads to
 * another. Each pair is two fixtures in one region; diving at either comes up at the other. The
 * tiles are region tiles, as crossings hold theirs.
 */
import type { FixtureDef } from './fixtures';

export interface DiveHole {
  x: number;
  y: number;
}
export interface DivePair {
  id: string;
  region: string;
  a: DiveHole;
  b: DiveHole;
}

export const DIVES: readonly DivePair[] = [
  // Under the bad water to the bell tower's island. The holes match the `bell_isle` stamp.
  { id: 'bell', region: 'sunken_mire', a: { x: 283, y: 90 }, b: { x: 267, y: 84 } },
  // Under the Weir pools, from the walk's side to the foot of the cliffs.
  { id: 'weir', region: 'sunken_mire', a: { x: 202, y: 74 }, b: { x: 217, y: 35 } },
  // From the reeds south of the walk toward the lantern reeds, and from there to Halfway House.
  { id: 'reeds', region: 'sunken_mire', a: { x: 201, y: 224 }, b: { x: 234, y: 215 } },
  { id: 'halfway', region: 'sunken_mire', a: { x: 258, y: 279 }, b: { x: 225, y: 301 } },
  // Through a gap in Stiltwater's own boards, to a dry pocket among the stilts (POW-M9-03 part B).
  { id: 'lamp_deck', region: 'sunken_mire', a: { x: 138, y: 187 }, b: { x: 131, y: 184 } },
];

export const diveKind = (id: string, end: 'a' | 'b'): string => `fixture.dive_${id}_${end}`;

/** The holes as fixtures. */
export const DIVE_FIXTURES: readonly FixtureDef[] = DIVES.flatMap((d) =>
  (['a', 'b'] as const).map((end): FixtureDef => ({
    kind: diveKind(d.id, end),
    type: 'dive',
    sprite: 'prop.dive_hole',
    size: 12,
    dive: { pair: d.id, end },
  })),
);

/** The holes that stand in a region, as placements. */
export const divesIn = (region: string): { kind: string; x: number; y: number }[] =>
  DIVES.filter((d) => d.region === region).flatMap((d) => [
    { kind: diveKind(d.id, 'a'), ...d.a },
    { kind: diveKind(d.id, 'b'), ...d.b },
  ]);

/** Where a dive from `end` of a pair goes, and how many tiles it is. */
export function diveTo(pair: string, end: 'a' | 'b'): (DiveHole & { tiles: number }) | null {
  const d = DIVES.find((p) => p.id === pair);
  if (!d) return null;
  const from = d[end];
  const to = end === 'a' ? d.b : d.a;
  return { ...to, tiles: Math.max(1, Math.round(Math.hypot(to.x - from.x, to.y - from.y))) };
}
