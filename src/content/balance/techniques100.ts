/**
 * The capstones (POW-M9-10 part C): what a Grandmaster of each skill has. All work by themselves. Ticks at
 * 30 a second, distances px, Stamina and Focus in percent of the bar.
 */
export const T100 = {
  // ---- What a killing blow, a parry or a spell sets off ----
  /** The Sentence: Stamina a killing blow with a blade gives back. Blade techniques are ready again. */
  blades: { staPct: 15 },
  /** A Wall Coming Down: who stands near a foe felled by a heavy blow is Dazed. */
  heavy: { radius: 44, ticks: 45 },
  /** The Gate: Stamina a parry gives back, and how long the ward after it lasts. */
  shield: { staPct: 20, wardTicks: 60 },
  /** Somewhere Better to Be: what a perfect dodge takes off every technique's rest. */
  evasion: { restTicks: 60 },
  /** Spill: how far the fire jumps from a burning foe that falls. */
  ember: { radius: 48 },
  /** What the Wind Agreed: how long a Gale technique carries you. */
  gale: { ticks: 90 },
  /** Started Already: Stamina each Mending technique gives, to you and friends near. */
  mending: { staPct: 15, radius: 110 },
  /** Signed: how far a hex jumps when its bearer falls. */
  hexing: { radius: 96 },

  // ---- What a blow is worth ----
  /** Where It Will Be: from how far a polearm hits harder, and by how much. */
  polearms: { fromPx: 24, pct: 20 },
  /** The First Word: an arrow into a foe nobody has hurt. */
  archery: { pct: 50 },
  /** Knock: each blow running on one foe adds this much, up to this much, until this long without one. */
  unarmed: { each: 4, max: 32, ticks: 90 },
  /** All the Way Down: what a Wet foe takes on top. */
  tide: { pct: 12 },
  /** From Family: what a blow loses while you stand still. */
  stone: { pct: 15 },
  /** The Same Number: how much harder your party hits. */
  leadership: { pct: 12 },

  // ---- Everything else ----
  /** Steps of soil a harvest counts as better, toward its quality only. */
  farming: { grade: 1 },
  /** What an animal's mood loses in a day, in percent. */
  husbandry: { fallPct: 50 },
  /** How much longer an elixir lasts, in percent. */
  alchemy: { ticksPct: 150 },
  /** How long a gadget rests, in percent. */
  tinkering: { restPct: 60 },
} as const;
