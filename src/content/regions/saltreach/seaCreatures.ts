import type { CreatureDef, DropDef, SpawnerDef } from '../../creatures/types';

/**
 * The four creatures of the sea (POW-M8-05 part C, regions/03-saltreach section 3). Every body is an
 * existing archetype and every attack an existing one, so the tells are ones the player has met.
 * What they hit while the player is aboard lands on the hull, at `SEA.hullHitPct` of the damage it
 * would do to a person; the creature does not know the difference. They move on water only
 * (`habitat: 'sea'`). Drops are items that exist: the sea's own materials arrive with POW-M8-06.
 * Stats are the step "a" values at tier 3.
 */
const drop = (item: string, chance: number, min = 1, max = min): DropDef => ({
  item,
  chance,
  min,
  max,
});

type Entry = Omit<
  CreatureDef,
  'tier' | 'wander' | 'staggerMax' | 'sounds' | 'sprite' | 'habitat'
> & {
  staggerMax?: number;
  voice: string;
};

function make(c: Entry): CreatureDef {
  const { voice, ...rest } = c;
  return {
    tier: 3,
    wander: true,
    staggerMax: 60,
    ...rest,
    sprite: c.id,
    habitat: 'sea',
    sounds: { notice: `sfx.${voice}_notice`, die: `sfx.${voice}_die` },
  } as CreatureDef;
}

export const SEA_CREATURES: readonly CreatureDef[] = [
  // Reef Eel: hostile, near rocks, coastal and open. It lies by a rock and snaps at what passes.
  make({
    id: 'creature.reef_eel',
    name: 'Reef Eel',
    temperament: 'hostile',
    archetype: 'chaser',
    hp: 200,
    defense: 12,
    power: 28,
    speed: 520,
    notice: 120,
    lose: 200,
    leash: 170,
    bodyW: 14,
    bodyH: 8,
    attacks: [{ attack: 'attack.eel_snap', range: 34, cooldown: 60 }],
    drops: [drop('item.raw_meat', 70, 1, 2), drop('item.salt', 40), drop('item.coin', 60, 4, 9)],
    voice: 'squelch',
  }),
  // Jellyfloat: territorial, drifts in the shallows, stings a swimmer and bumps a hull that drifts in.
  make({
    id: 'creature.jellyfloat',
    name: 'Jellyfloat',
    temperament: 'territorial',
    territory: { radius: 52, warnTicks: 45 },
    archetype: 'guard',
    tether: 70,
    hp: 170,
    defense: 4,
    power: 22,
    speed: 160,
    notice: 90,
    lose: 150,
    leash: 120,
    bodyW: 12,
    bodyH: 10,
    attacks: [{ attack: 'attack.sting', range: 22, cooldown: 50 }],
    drops: [drop('item.essence_tide', 35), drop('item.coin', 40, 3, 7)],
    voice: 'wisp',
  }),
  // Reef Shark: hostile, open sea far from land. It circles a boat and bites the hull, strikes and
  // backs off. A little slower than a skiff, so a skiff can leave it, a boat that is hit cannot ignore it.
  make({
    id: 'creature.reef_shark',
    name: 'Reef Shark',
    temperament: 'hostile',
    archetype: 'skirmisher',
    hp: 660,
    defense: 16,
    power: 36,
    speed: 700,
    notice: 220,
    lose: 360,
    leash: 420,
    staggerMax: 90,
    bodyW: 20,
    bodyH: 10,
    attacks: [{ attack: 'attack.bite', range: 26, cooldown: 54 }],
    drops: [
      drop('item.raw_meat', 80, 2, 3),
      // Its hide is Saltreach's tier 3 leather (design/14 section 2).
      drop('item.sharkskin', 75, 1, 2),
      drop('item.essence_tide', 30),
      drop('item.coin', 70, 8, 16),
    ],
    voice: 'snort',
  }),
  // Coilback: hostile sea serpent, open sea, at night in storms only. It breaks hulls. Faster than a
  // Sloop and slower than a Cutter, so only the Cutter outruns it.
  make({
    id: 'creature.coilback',
    name: 'Coilback',
    temperament: 'hostile',
    archetype: 'chaser',
    hp: 900,
    defense: 22,
    power: 46,
    speed: 1000,
    notice: 260,
    lose: 420,
    leash: 520,
    staggerMax: 120,
    bodyW: 24,
    bodyH: 12,
    attacks: [
      { attack: 'attack.eel_lash', range: 70, cooldown: 110 },
      { attack: 'attack.eel_snap', range: 34, cooldown: 70 },
    ],
    drops: [
      drop('item.essence_tide', 80, 1, 2),
      drop('item.raw_meat', 90, 3, 4),
      drop('item.coin', 90, 20, 36),
    ],
    voice: 'roar',
  }),
];

export const SEA_SPAWNERS: readonly SpawnerDef[] = [
  { kind: 'spawner.sr_reef_eel', creature: 'creature.reef_eel', cap: 1, respawn: 1500, radius: 32 },
  {
    kind: 'spawner.sr_jellyfloat',
    creature: 'creature.jellyfloat',
    cap: 2,
    respawn: 1200,
    radius: 40,
  },
  {
    kind: 'spawner.sr_reef_shark',
    creature: 'creature.reef_shark',
    cap: 1,
    respawn: 3600,
    radius: 80,
  },
  {
    kind: 'spawner.sr_coilback',
    creature: 'creature.coilback',
    cap: 1,
    respawn: 1800,
    radius: 96,
    when: 'night',
    weather: 'storm',
  },
];
