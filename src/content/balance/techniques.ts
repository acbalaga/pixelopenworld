/**
 * Technique, loadout, Stealth and Performance tunables (M3-13). Ticks are sim ticks (30 per
 * second), distances px. Starting values for M3-12 to tune.
 */
export const TECHNIQUE_BALANCE = {
  /** After a swap in combat, every technique slot and the basic attack lock for this long. */
  loadoutLockTicks: 90,
  /** Hide: how long it lasts if nothing breaks it, notice radius percent, and move speed percent. */
  hide: { ticks: 900, noticePct: 50, speedPct: 60, shadowSpeedPct: 80 },
  /** Hum of Courage: Stamina regen bonus percent while the status lasts, and how long it lingers. */
  courage: { regenPct: 100, ticks: 390 },
  /** Tailwind: move speed and dodge cost percent changes, and how long. */
  tailwind: { speedPct: 30, dodgeCostPct: -40, ticks: 240 },
  /** Mend: Health every `every` ticks for `ticks`. */
  mending: { ticks: 180, every: 15, heal: 3 },
  /** Bulwark and Ward: how long the Warded status lasts. */
  bulwarkTicks: 90,
  wardTicks: 150,
  /** Earth Wall: how long it stands, its size, and how far in front of the caster it rises. */
  earthWall: { ticks: 120, ahead: 22 },
  /** Shadowstep: how far behind the target the caster lands, and the invulnerable ticks on arrival. */
  shadowstep: { behind: 14, iframes: 8 },
  /** Lullaby: radius, the highest creature tier it affects, and how long Dazed lasts. */
  lullaby: { radius: 90, maxTier: 2, ticks: 150 },
  /** Light Feet: ticks added to the perfect dodge window. */
  lightFeetTicks: 2,
  /** Scatter: arrows in the volley and the angle between them, in degrees. */
  scatter: { arrows: 3, spreadDeg: 16 },
  // ---- The third band, rank 30 (POW-M8-09 part B, design/14 section 5) ----
  /** Rend: Bleeding ticks, and the percent it lasts on a Staggered target. */
  rend: { bleedTicks: 180, staggeredPct: 200 },
  /** Quake: how long Dazed lasts on what the shockwave reaches. */
  quake: { dazedTicks: 45 },
  /** Vault: how far the leap goes (three tiles) and the invulnerable ticks in the air. */
  vault: { px: 48, iframes: 10 },
  /** Pinning Shot: how long Rooted lasts. */
  pinning: { rootedTicks: 90 },
  /** Counter Grip: the stance's catch window, the throw distance and how long the thrown one is Dazed. */
  counterGrip: { ticks: 24, throwPx: 36, dazedTicks: 60 },
  /** Reflect: how long the raised shield turns projectiles. */
  reflect: { ticks: 30 },
  /** Riposte: after a perfect dodge, the first attack inside this window is a crit. */
  riposte: { ticks: 30 },
  /** Fire Field: radius, how long it burns, and how far ahead of the caster it is set. */
  fireField: { radius: 30, ticks: 180, ahead: 40 },
  /** Bubble: how long Rooted holds the wrapped target. */
  bubble: { rootedTicks: 45 },
  /** Cyclone: units no larger than this many px across are pulled in. */
  cyclone: { maxBodyPx: 16 },
  /** Stoneskin: hits absorbed, how long it holds, and the move speed change while it does. */
  stoneskin: { hits: 2, ticks: 300, speedPct: -30 },
  /** Cleanse: Health healed, and the radius in which companions are cleansed too. */
  cleanse: { heal: 15, radius: 64 },
  /** Echo: how long the mark lasts, and the percent of the next hit dealt again. */
  echo: { ticks: 240, pct: 50 },
  /** Pickpocket: how close the creature must be, px. */
  pickpocket: { reachPx: 24 },
  /**
   * Rally: radius of the song, and the chance in percent that each Traveler near the player in a
   * town square tips when it ends. A tip is `tipCoin`, inside Performance's daily tip cap.
   */
  rally: { radius: 80, tipPct: 25, tipCoin: 3 },
  /** Busker (M3-08) makes songs last this much longer. Reserved for that ticket's Path. */
  buskerPct: 50,
} as const;
