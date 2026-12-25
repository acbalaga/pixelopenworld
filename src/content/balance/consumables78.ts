/** Tier 7 and 8 elixirs and bombs (design/16 section 4, POW-M9-10B). Ticks at 30 a second, px. */
export const CONSUMABLES78 = {
  /** How long an elixir lasts: five minutes of play. */
  elixirTicks: 5 * 60 * 30,
  /** Cool Head: the sun fills the gauge this much slower. */
  heatFillPct: -50,
  /** Clear Eye: how near a hidden thing glints, px, and how often it is looked for. */
  glint: { radius: 160, every: 45 },
  bomb: {
    /** Sand in the eyes: a group stops where it is looking and forgets who it was after. */
    sand: { radius: 52, ticks: 90, greatTicks: 30, showTicks: 20 },
    /** Sharp ground: what walks over it bleeds. */
    glass: { radius: 30, ticks: 240, every: 30 },
    /** Lightning: the first foe takes `power`, and each jump keeps `keepPct` of it. */
    storm: { power: 90, jumps: 4, reach: 72, keepPct: 75, showTicks: 10 },
    /** A hush: no spell, spit or shot from what is inside. */
    quiet: { radius: 56, ticks: 180, greatTicks: 75, showTicks: 20 },
  },
} as const;
