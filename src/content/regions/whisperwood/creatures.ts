import type { CreatureDef, SpawnerDef } from '../../creatures/types';

/**
 * Whisperwood's creatures (tier 2, M3-12). Outside the first map. The same bodies and the same
 * tells, with the health and the bite a tier 2 gear set and rank 15 are made to meet. A character
 * who arrives without them is not given the time to learn. Whisperwood's pack (POW-M8-00).
 */
export const WHISPERWOOD_CREATURES: Readonly<Record<string, CreatureDef>> = {
  'creature.thornling': {
    id: 'creature.thornling',
    name: 'Thornling',
    temperament: 'hostile',
    archetype: 'chaser',
    tier: 2,
    // Met at step c in Whisperwood (120%), where it is 190 Health and 23 Power (POW-M8-03).
    hp: 158,
    defense: 12,
    power: 19,
    speed: 240,
    notice: 110,
    lose: 160,
    leash: 190,
    wander: true,
    staggerMax: 55,
    bodyW: 12,
    bodyH: 8,
    sprite: 'creature.thornling',
    attacks: [{ attack: 'attack.creature_swipe', range: 22, cooldown: 22 }],
    drops: [
      { item: 'item.essence_stone', chance: 20, min: 1, max: 1 },
      { item: 'item.nightshade', chance: 30, min: 1, max: 2 },
      { item: 'item.coin', chance: 60, min: 3, max: 6 },
    ],
    sounds: { notice: 'sfx.creature_notice', die: 'sfx.creature_die' },
  },
  'creature.fogcap': {
    id: 'creature.fogcap',
    name: 'Fogcap',
    temperament: 'territorial',
    territory: { radius: 90, warnTicks: 36 },
    archetype: 'shooter',
    tier: 2,
    // Met at step b in Whisperwood (110%), where it is 162 Health and 20 Power (POW-M8-03).
    hp: 147,
    defense: 8,
    power: 18,
    speed: 0,
    notice: 130,
    lose: 160,
    leash: 140,
    wander: false,
    staggerMax: 40,
    bodyW: 12,
    bodyH: 8,
    sprite: 'creature.fogcap',
    keepRange: { min: 0, max: 120 },
    attacks: [{ attack: 'attack.spitbloom_seed', range: 120, cooldown: 40 }],
    drops: [
      { item: 'item.glowcap', chance: 50, min: 1, max: 2 },
      { item: 'item.essence_tide', chance: 20, min: 1, max: 1 },
      { item: 'item.essence_gale', chance: 20, min: 1, max: 1 },
      { item: 'item.coin', chance: 50, min: 3, max: 6 },
    ],
    sounds: { notice: 'sfx.creature_notice', die: 'sfx.creature_die' },
  },
  'creature.cinderback_boar': {
    id: 'creature.cinderback_boar',
    name: 'Cinderback Boar',
    temperament: 'hostile',
    archetype: 'charger',
    tier: 2,
    // Met at step b in Whisperwood (110%), where it is 126 Health and 27 Power (POW-M8-03).
    hp: 115,
    defense: 14,
    power: 25,
    speed: 210,
    notice: 120,
    lose: 170,
    leash: 200,
    wander: true,
    staggerMax: 65,
    bodyW: 16,
    bodyH: 10,
    sprite: 'creature.cinderback_boar',
    attacks: [
      { attack: 'attack.boar_gore', range: 24, cooldown: 28 },
      { attack: 'attack.boar_charge', range: 100, cooldown: 65 },
    ],
    drops: [
      { item: 'item.raw_meat', chance: 70, min: 1, max: 2 },
      { item: 'item.hide_rough', chance: 60, min: 1, max: 1 },
      { item: 'item.bone_shard', chance: 40, min: 1, max: 2 },
      { item: 'item.essence_ember', chance: 20, min: 1, max: 1 },
      { item: 'item.coin', chance: 60, min: 4, max: 8 },
    ],
    sounds: { notice: 'sfx.creature_notice', die: 'sfx.creature_die' },
  },
};

/** Their spawners, as Whisperwood's map will place them. */
export const WHISPERWOOD_SPAWNERS: Readonly<Record<string, SpawnerDef>> = {
  'spawner.thornling': {
    kind: 'spawner.thornling',
    creature: 'creature.thornling',
    cap: 4,
    respawn: 420,
    radius: 40,
  },
  'spawner.fogcap': {
    kind: 'spawner.fogcap',
    creature: 'creature.fogcap',
    cap: 3,
    respawn: 600,
    radius: 24,
  },
  'spawner.cinderback_boar': {
    kind: 'spawner.cinderback_boar',
    creature: 'creature.cinderback_boar',
    cap: 2,
    respawn: 800,
    radius: 40,
  },
};
