/** Behavior archetype tunables (design/04 Enemies, POW-M4-05). Times are sim ticks (30 per second). */
export const ARCHETYPE = {
  /** Skirmisher: after a strike it backs off, then comes in again. */
  skirmisher: {
    retreatTicks: 24,
    retreatSpeedPct: 130,
    /** How much of the retreat is sideways, percent of the way back. 0 is straight back. */
    sidePct: 0,
  },
  /**
   * Flyer (POW-M8-22): a flyer that strikes up close swoops on through and wheels round, so it
   * comes back from another side. One that shoots drifts back when the player closes in.
   */
  flyer: {
    retreatTicks: 14,
    retreatSpeedPct: 130,
    sidePct: 45,
    /** A shooting flyer gives ground inside this share of its shortest range, percent. */
    hoverPct: 55,
  },
  /**
   * Charger (POW-M8-22): with a charge coming up it gives ground to `laneDist` and charges from
   * there, so the lane shows and can be stepped out of. Never a boss: those follow their patterns.
   */
  charger: {
    retreatTicks: 20,
    retreatSpeedPct: 120,
    sidePct: 0,
    laneDist: 48,
    /** It backs off only when the charge is ready within this many ticks. */
    readyWithin: 20,
  },
  /** Swarm (POW-M8-22): how many of a kind strike at one target at once. The rest circle. */
  swarm: { attackers: 3 },
  /** Burrower: tunnels under ground, then rises to strike and sinks again. */
  burrower: {
    /** Tunnels at this percent of its walking speed. */
    tunnelSpeedPct: 150,
    /** Rises when it is this close to its target, px. */
    surfaceDist: 22,
    /** Ticks it spends tunnelling in place under the target before it rises. */
    digTicks: 12,
    /** Ticks it stays up for before it sinks again if it has not struck. */
    exposedTicks: 60,
  },
} as const;
