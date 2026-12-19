/**
 * The harder ways out of a region (regions/01-dawnmeadow section 7, freedom of route). They count
 * under the pacing ledger's extras: the minutes are what the route costs over the easy way.
 */
export interface RouteDef {
  id: string;
  region: string;
  /** Minutes the route takes, planning estimate. */
  estMinutes: number;
}

export const ROUTES: readonly RouteDef[] = [
  // Athletics 25 and four ledges, two rest points (the Fernside climb stamp).
  { id: 'route.fernside_climb', region: 'dawnmeadow', estMinutes: 15 },
  // The Badger Sett's back door, past the sleeping sett mother (the badger tunnels).
  { id: 'route.badger_tunnels', region: 'dawnmeadow', estMinutes: 15 },
  // regions/02-whisperwood section 14: the two harder ways in (POW-M8-03C3).
  // Survival 30 across the Sinks at night, poles and two rest points (the Reedwalk stamp).
  { id: 'route.reedwalk', region: 'whisperwood', estMinutes: 15 },
  // The Fog Ring's hidden approach, opened by the clear-weather vigil (secret `ww_fog_approach`).
  { id: 'route.fog_ring_approach', region: 'whisperwood', estMinutes: 15 },
  // regions/03-saltreach section 14: the two harder ways north (POW-M8-06 C2e).
  // The goat path up the cliff, with its rest points (the goat path stamp).
  { id: 'route.goat_path', region: 'saltreach', estMinutes: 15 },
  // The salt mine's drift, through the workings to the cliff top (the salt mine mouth).
  { id: 'route.salt_mine_drift', region: 'saltreach', estMinutes: 15 },
];
