import type { Placement } from './regions/types';

/**
 * The caravan city that moves (POW-M9-06, regions/07 section "The town that moves"). Mirage is built
 * once, in rows of the map no road reaches, and its gate stands at one of three wells by the day of
 * the week. Everything here is data and pure functions of the day, so the sim, the map and the tests
 * agree on where it is.
 */
export type CampId = 'south_well' | 'west_well' | 'old_gate_well';

export interface CampDef {
  id: CampId;
  /** Top left of the well's stamp, in region tiles. */
  x: number;
  y: number;
  /** Days of the week (1 to 7) the city stands here. */
  days: readonly number[];
}

export const CAMP_REGION = 'glass_desert';

/** The wells, in the order the caravan goes round them. */
export const CAMPS: readonly CampDef[] = [
  { id: 'south_well', x: 156, y: 318, days: [1, 2] },
  { id: 'west_well', x: 92, y: 256, days: [3, 4, 5] },
  { id: 'old_gate_well', x: 188, y: 96, days: [6, 7] },
];

/** The size of a well's stamp, and in stamp tiles the well, the city's gate and its ring of wagons. */
export const CAMP_SIZE = { w: 40, h: 32 } as const;
export const CAMP_WELL = { x: 24, y: 19 } as const;
export const CAMP_GATE = { x: 19, y: 12 } as const;
/** Each wagon of the ring stands on its middle tile; which of the two pictures it has. */
export const CAMP_WAGONS: readonly { x: number; y: number; look: 0 | 1 }[] = [
  { x: 7, y: 12, look: 0 },
  { x: 12, y: 9, look: 1 },
  { x: 26, y: 9, look: 0 },
  { x: 31, y: 12, look: 1 },
];
/** The ground the camp takes up, in stamp tiles: whoever stands on it at dawn is moved clear of it. */
export const CAMP_RING = { x: 5, y: 6, w: 29, h: 7 } as const;

/** Mirage's own ground: three chunks square, in the rows under the land. */
export const MIRAGE_AT = { x: 0, y: 384 } as const;
export const MIRAGE_SIZE = 96;

/** The well the city stands at on a day (`dayIndex`): days run 1 to 7 from the first dawn. */
export function campOn(day: number): CampDef {
  const d = (((day % 7) + 7) % 7) + 1;
  return CAMPS.find((c) => c.days.includes(d)) as CampDef;
}

/** The tile of a camp's gate, in region tiles. */
export const campGate = (c: CampDef): { x: number; y: number } => ({
  x: c.x + CAMP_GATE.x,
  y: c.y + CAMP_GATE.y,
});

/** True on a tile of the city itself. */
export const inMirage = (region: string | undefined, tx: number, ty: number): boolean =>
  region === CAMP_REGION &&
  tx >= MIRAGE_AT.x &&
  tx < MIRAGE_AT.x + MIRAGE_SIZE &&
  ty >= MIRAGE_AT.y &&
  ty < MIRAGE_AT.y + MIRAGE_SIZE;

/** Where a tile of the region is on the land: a tile of the city is at its gate, wherever that is now. */
export const onLand = (
  region: string | undefined,
  t: { x: number; y: number },
  day: number,
): { x: number; y: number } => (inMirage(region, t.x, t.y) ? campGate(campOn(day)) : t);

export const campGateKind = (id: CampId): string => `fixture.mirage_gate_${id}`;
export const MIRAGE_WAY_OUT = 'fixture.mirage_way_out';

/** What each well's stamp cannot carry itself: the gate and the wagons, which know their well. */
export const CAMP_PLACEMENTS: readonly Placement[] = CAMPS.flatMap((c) => [
  { kind: campGateKind(c.id), ...campGate(c) },
  ...CAMP_WAGONS.map((w, i) => ({
    kind: `fixture.mirage_ring_${c.id}_${i}`,
    x: c.x + w.x,
    y: c.y + w.y,
  })),
]);
