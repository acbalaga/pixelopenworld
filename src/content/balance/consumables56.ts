/** Elixirs and bombs (design/15 section 4, POW-M9-10A). Ticks at 30 a second, distances in px. */
export const CONSUMABLES56 = {
  /** How long an elixir lasts: five minutes of play. */
  elixirTicks: 5 * 60 * 30,
  /** Stillwater: Focus comes back this much faster. */
  focRegenPct: 50,
  /** Long breath: swimming costs this much less Stamina. */
  swimDrainPct: -50,
  /** Quiet step: creatures notice from this much closer. */
  noticedPct: -40,
  /** Steady hands: ticks added to every gathering sweep's sweet window. */
  sweetTicks: 3,
  bomb: {
    /** How far ahead a foe can be for the throw to find it, and how far it flies at nothing. */
    range: 96,
    empty: 56,
    fire: { radius: 28, ticks: 150 },
    /** Smoke blocks sight, and what it lands on loses track of its quarry. */
    smoke: { radius: 36, ticks: 210 },
    /** Frost chills, and roots what was already Wet. */
    frost: { radius: 34, chillTicks: 180, rootTicks: 45, showTicks: 20 },
    /** Flash dazes. A miniboss or a boss shakes it off sooner. */
    flash: { radius: 40, dazeTicks: 45, greatTicks: 12, showTicks: 10 },
  },
} as const;
