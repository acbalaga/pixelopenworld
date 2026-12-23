/**
 * Where boats berth (POW-M8-05 part B). A dock is a structure on the water, a landing a beach. Each
 * is a named position: an open land tile with the sea close by. The numbers repeat the positions in
 * Saltreach's region spec (a unit test holds the two together), because the client must not load a
 * region spec. A boat built in Port Brine has the Port Brine docks as its home berth.
 */
export type DockKind = 'dock' | 'landing';

export interface Dock {
  id: string;
  kind: DockKind;
  region: string;
  /** The land tile a player steps to when leaving the boat here. */
  x: number;
  y: number;
}

export const DOCKS: readonly Dock[] = [
  { id: 'port_brine_docks', kind: 'dock', region: 'saltreach', x: 232, y: 140 },
  { id: 'dunes_beach', kind: 'landing', region: 'saltreach', x: 94, y: 262 },
  { id: 'salt_shore', kind: 'landing', region: 'saltreach', x: 153, y: 252 },
  { id: 'lampwick_landing', kind: 'landing', region: 'saltreach', x: 217, y: 254 },
  { id: 'harbor_beach', kind: 'landing', region: 'saltreach', x: 238, y: 148 },
  { id: 'gullrock_cove', kind: 'landing', region: 'saltreach', x: 278, y: 118 },
  { id: 'twins_beach', kind: 'landing', region: 'saltreach', x: 334, y: 145 },
  { id: 'wreck_isle_beach', kind: 'landing', region: 'saltreach', x: 311, y: 212 },
  { id: 'gannet_ledge', kind: 'landing', region: 'saltreach', x: 273, y: 276 },
  { id: 'bell_buoy_beach', kind: 'landing', region: 'saltreach', x: 293, y: 165 },
  // Whisperwood's Driftwood Cove: the jetty's end, where a boat sailed out of Saltreach's west sea
  // lies until it goes home (POW-M8-10 part A).
  { id: 'driftwood_cove', kind: 'landing', region: 'whisperwood', x: 142, y: 357 },
];

/**
 * The sea way between regions (POW-M8-10 part A): sailing out past Saltreach's west sea edge
 * lands at Driftwood Cove in Whisperwood, and the boat lies at the cove. Boarding it there sails
 * back, to the dunes beach, Saltreach's landing nearest that sea.
 */
export const SEA_CROSSING = {
  region: 'saltreach',
  /** The tile column a boat crosses at, or west of it. */
  edgeX: 1,
  to: 'driftwood_cove',
  back: 'dunes_beach',
} as const;

export const DOCK_BY_ID: Readonly<Record<string, Dock>> = Object.fromEntries(
  DOCKS.map((d) => [d.id, d]),
);

/** The dock every boat is built at and returns to. */
export const HOME_DOCK = 'port_brine_docks';

/** The shipwright's dry dock bay in world tiles (Port Brine's origin plus the stamp's bay). */
export const DRY_DOCK = { region: 'saltreach', x: 144, y: 108, w: 12, h: 8 } as const;
