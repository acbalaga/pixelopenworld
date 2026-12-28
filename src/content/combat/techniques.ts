import { TECHNIQUE_BALANCE as TB } from '../balance/techniques';
import type { Mod } from '../items/affixes';
import type { Family } from './attacks';
import type { StatusId } from './statuses';
import type { InsightEvent } from '../skills/types';
import { MAGIC_SIGNATURES } from './magicSignatures';
import { TECHNIQUES_75 } from './techniques75';
import { TECHNIQUES_100 } from './techniques100';

/** Where a technique comes from. */
export type TechniqueSource = 'innate' | 'insight' | 'taught' | 'manual' | 'trial';

/** What a technique does besides the hit its attack carries. */
export type TechniqueEffect =
  /** A status on the caster. `ticks` overrides the status's own length. */
  | { kind: 'selfStatus'; status: StatusId; ticks?: number }
  /** A temporary solid fixture `ahead` px in front of the caster, for `ticks` (Earth Wall). */
  | { kind: 'spawnFixture'; fixture: string; ahead: number; ticks: number }
  /** The caster lands behind the locked target (Shadowstep). */
  | { kind: 'shadowstep' }
  /** At the end of the channel, creatures in range of `maxTier` or lower are Dazed (Lullaby). */
  | { kind: 'dazeNear'; radius: number; maxTier: number; ticks: number }
  // ---- The third band (POW-M8-09 part B) ----
  /** Leaps `px` forward before the attack, over units, never over walls, water or gaps (Vault). */
  | { kind: 'vault'; px: number; iframes: number }
  /** A circle of burning ground `ahead` px in front of the caster, for `ticks` (Fire Field). */
  | { kind: 'fireField'; radius: number; ticks: number; ahead: number }
  /** Harmful statuses off the caster and companions within `radius`, and `heal` Health (Cleanse). */
  | { kind: 'cleanse'; heal: number; radius: number }
  /** Marks the locked target with `status` if it carries `needs` (Echo). */
  | { kind: 'mark'; status: StatusId; needs: StatusId }
  /** One roll of an unaware creature's drop table, once per creature (Pickpocket). */
  | { kind: 'pickpocket'; reach: number }
  /** Courage to party and Travelers near the song; tips in a town square when it ends (Rally). */
  | { kind: 'rally'; radius: number }
  // ---- Rank 75 (POW-M9-10B). Their numbers are in `balance/techniques75.ts`. ----
  | { kind: 'arrowfall' }
  | { kind: 'openHand' }
  | { kind: 'gatehouse' }
  | { kind: 'fallingStar' }
  | { kind: 'springTide' }
  | { kind: 'skystep' }
  | { kind: 'standingStones' }
  | { kind: 'secondBreath' }
  | { kind: 'borrowedShadow' }
  | { kind: 'vanish' }
  | { kind: 'wholeRoom' };

/**
 * What a technique is to the world's fixtures (design/14 section 5): `light` lights a dark room
 * (Fire Field), `quench` quenches `molten` (Bubble), `calm` cancels a `gust` (Cyclone). The fixture
 * rules read the tag, not the technique id.
 */
export type TechniqueTag = 'light' | 'quench' | 'calm';

export interface TechniqueDef {
  /** `technique.<skill>_<name>`. */
  id: string;
  skill: string;
  band: 0 | 15 | 30 | 50 | 75 | 100;
  nameKey: string;
  descKey: string;
  /** Sprite id in the ui atlas. */
  icon: string;
  kind: 'active' | 'passive';
  /**
   * How it becomes known once the skill is awake and the band is reached (design/03): `innate`
   * comes with the weapon or off-hand held, `insight` after a counted amount of practice, `taught`
   * from a person, `manual` from a book found in the world, `trial` by passing the rank's Trial.
   * Taught techniques also have a manual somewhere, and the other way round (design/11).
   */
  source: TechniqueSource;
  /** For `insight`: which happening counts. The count itself is `SKILLS_BALANCE.insight[id]`. */
  insight?: { event: InsightEvent; tag?: string };
  cost?: { pool: 'sta' | 'foc'; amount: number };
  /** Ticks before it can be used again. */
  cooldown?: number;
  /** How it is aimed. `line` is held to aim and released to fire. */
  aim?: 'none' | 'cone' | 'line' | 'circle' | 'target' | 'self';
  /** The AttackDef with the hit data. */
  attack?: string;
  requires?: {
    main?: Family;
    /** This very weapon (`WEAPONS`), where a family's differ (a staff, a wand, a rod). */
    weapon?: string;
    off?: 'shield' | 'instrument';
    outOfCombat?: true;
    /** Only in a fight (Vanish). */
    inFight?: true;
    hidden?: true;
    target?: true;
  };
  effects?: readonly TechniqueEffect[];
  passive?: readonly Mod[];
  /** Ticks of channel, for songs. Moving or being hurt cancels it. */
  channel?: number;
  tags?: readonly TechniqueTag[];
}

/** Items that count as an instrument in the off hand. */
export const INSTRUMENTS: readonly string[] = [
  'item.flute_reed',
  'item.lute_oak',
  'item.drum_hide',
];

const LIST: readonly TechniqueDef[] = [
  // ---- Arms ----
  {
    id: 'technique.blades_lunge',
    skill: 'skill.blades',
    band: 0,
    source: 'insight',
    insight: { event: 'damage', tag: 'blades' },
    ...text('blades_lunge'),
    icon: 'ui.icon_lunge',
    kind: 'active',
    cost: { pool: 'sta', amount: 250 },
    cooldown: 45,
    aim: 'cone',
    attack: 'technique.blades_lunge',
    requires: { main: 'blades' },
  },
  {
    id: 'technique.blades_crosscut',
    skill: 'skill.blades',
    band: 15,
    source: 'trial',
    ...text('blades_crosscut'),
    icon: 'ui.icon_crosscut',
    kind: 'active',
    cost: { pool: 'sta', amount: 300 },
    cooldown: 60,
    aim: 'cone',
    attack: 'technique.blades_crosscut',
    requires: { main: 'blades' },
  },
  {
    id: 'technique.heavy_overhead',
    skill: 'skill.heavy_arms',
    band: 0,
    source: 'insight',
    insight: { event: 'damage', tag: 'heavy' },
    ...text('heavy_overhead'),
    icon: 'ui.icon_slam',
    kind: 'active',
    cost: { pool: 'sta', amount: 350 },
    cooldown: 90,
    aim: 'circle',
    attack: 'technique.heavy_overhead',
    requires: { main: 'heavy' },
  },
  {
    id: 'technique.heavy_whirl',
    skill: 'skill.heavy_arms',
    band: 15,
    source: 'trial',
    ...text('heavy_whirl'),
    icon: 'ui.icon_whirl',
    kind: 'active',
    cost: { pool: 'sta', amount: 500 },
    cooldown: 120,
    aim: 'circle',
    attack: 'technique.heavy_whirl',
    requires: { main: 'heavy' },
  },
  {
    id: 'technique.polearms_lunge',
    skill: 'skill.polearms',
    band: 0,
    source: 'insight',
    insight: { event: 'damage', tag: 'polearms' },
    ...text('polearms_lunge'),
    icon: 'ui.icon_thrust',
    kind: 'active',
    cost: { pool: 'sta', amount: 250 },
    cooldown: 45,
    aim: 'cone',
    attack: 'technique.polearms_lunge',
    requires: { main: 'polearms' },
  },
  {
    id: 'technique.polearms_sweep',
    skill: 'skill.polearms',
    band: 15,
    source: 'trial',
    ...text('polearms_sweep'),
    icon: 'ui.icon_sweep',
    kind: 'active',
    cost: { pool: 'sta', amount: 300 },
    cooldown: 70,
    aim: 'cone',
    attack: 'technique.polearms_sweep',
    requires: { main: 'polearms' },
  },
  {
    id: 'technique.archery_aimed',
    skill: 'skill.archery',
    band: 0,
    source: 'insight',
    insight: { event: 'damage', tag: 'archery' },
    ...text('archery_aimed'),
    icon: 'ui.icon_arrow',
    kind: 'active',
    cost: { pool: 'sta', amount: 300 },
    cooldown: 60,
    aim: 'line',
    attack: 'technique.archery_aimed',
    requires: { main: 'archery' },
  },
  {
    id: 'technique.archery_scatter',
    skill: 'skill.archery',
    band: 15,
    source: 'trial',
    ...text('archery_scatter'),
    icon: 'ui.icon_scatter',
    kind: 'active',
    cost: { pool: 'sta', amount: 400 },
    cooldown: 90,
    aim: 'cone',
    attack: 'technique.archery_scatter',
    requires: { main: 'archery' },
  },
  {
    id: 'technique.unarmed_palm',
    skill: 'skill.unarmed',
    band: 0,
    source: 'insight',
    insight: { event: 'damage', tag: 'unarmed' },
    ...text('unarmed_palm'),
    icon: 'ui.icon_palm',
    kind: 'active',
    cost: { pool: 'sta', amount: 200 },
    cooldown: 40,
    aim: 'cone',
    attack: 'technique.unarmed_palm',
    requires: { main: 'unarmed' },
  },
  {
    id: 'technique.unarmed_flurry',
    skill: 'skill.unarmed',
    band: 15,
    source: 'trial',
    ...text('unarmed_flurry'),
    icon: 'ui.icon_flurry',
    kind: 'active',
    cost: { pool: 'sta', amount: 400 },
    cooldown: 100,
    aim: 'cone',
    attack: 'technique.unarmed_flurry',
    requires: { main: 'unarmed' },
  },
  {
    id: 'technique.shieldcraft_bash',
    skill: 'skill.shieldcraft',
    band: 0,
    source: 'insight',
    insight: { event: 'block' },
    ...text('shieldcraft_bash'),
    icon: 'ui.icon_bash',
    kind: 'active',
    cost: { pool: 'sta', amount: 200 },
    cooldown: 60,
    aim: 'cone',
    attack: 'technique.shieldcraft_bash',
    requires: { off: 'shield' },
  },
  {
    id: 'technique.shieldcraft_bulwark',
    skill: 'skill.shieldcraft',
    band: 15,
    source: 'trial',
    ...text('shieldcraft_bulwark'),
    icon: 'ui.icon_bulwark',
    kind: 'active',
    cost: { pool: 'sta', amount: 300 },
    cooldown: 240,
    aim: 'self',
    requires: { off: 'shield' },
    effects: [{ kind: 'selfStatus', status: 'warded', ticks: TB.bulwarkTicks }],
  },
  {
    id: 'technique.evasion_light_feet',
    skill: 'skill.evasion',
    band: 0,
    source: 'insight',
    insight: { event: 'perfectDodge' },
    ...text('evasion_light_feet'),
    icon: 'ui.icon_light_feet',
    kind: 'passive',
    passive: [{ stat: 'perfectWindow', add: TB.lightFeetTicks }],
  },
  {
    id: 'technique.evasion_shadowstep',
    skill: 'skill.evasion',
    band: 15,
    source: 'trial',
    ...text('evasion_shadowstep'),
    icon: 'ui.icon_shadowstep',
    kind: 'active',
    cost: { pool: 'sta', amount: 300 },
    cooldown: 180,
    aim: 'target',
    requires: { target: true },
    effects: [{ kind: 'shadowstep' }],
  },
  // ---- Magic. Band 0 spells are taught by Wren. ----
  {
    id: 'technique.ember_bolt',
    skill: 'skill.ember',
    band: 0,
    source: 'taught',
    ...text('ember_bolt'),
    icon: 'ui.icon_ember',
    kind: 'active',
    cost: { pool: 'foc', amount: 300 },
    cooldown: 60,
    aim: 'line',
    attack: 'technique.ember_bolt',
  },
  {
    id: 'technique.ember_flame_ring',
    skill: 'skill.ember',
    band: 15,
    source: 'trial',
    ...text('ember_flame_ring'),
    icon: 'ui.icon_flame_ring',
    kind: 'active',
    cost: { pool: 'foc', amount: 450 },
    cooldown: 150,
    aim: 'circle',
    attack: 'technique.ember_flame_ring',
  },
  {
    id: 'technique.tide_splash',
    skill: 'skill.tide',
    band: 0,
    source: 'taught',
    ...text('tide_splash'),
    icon: 'ui.icon_splash',
    kind: 'active',
    cost: { pool: 'foc', amount: 250 },
    cooldown: 50,
    aim: 'cone',
    attack: 'technique.tide_splash',
  },
  {
    id: 'technique.tide_undertow',
    skill: 'skill.tide',
    band: 15,
    source: 'trial',
    ...text('tide_undertow'),
    icon: 'ui.icon_undertow',
    kind: 'active',
    cost: { pool: 'foc', amount: 400 },
    cooldown: 120,
    aim: 'line',
    attack: 'technique.tide_undertow',
  },
  {
    id: 'technique.gale_gust',
    skill: 'skill.gale',
    band: 0,
    source: 'taught',
    ...text('gale_gust'),
    icon: 'ui.icon_gust',
    kind: 'active',
    cost: { pool: 'foc', amount: 250 },
    cooldown: 60,
    aim: 'line',
    attack: 'technique.gale_gust',
  },
  {
    id: 'technique.gale_tailwind',
    skill: 'skill.gale',
    band: 15,
    source: 'trial',
    ...text('gale_tailwind'),
    icon: 'ui.icon_tailwind',
    kind: 'active',
    cost: { pool: 'foc', amount: 350 },
    cooldown: 300,
    aim: 'self',
    effects: [{ kind: 'selfStatus', status: 'tailwind' }],
  },
  {
    id: 'technique.stone_fist',
    skill: 'skill.stone',
    band: 0,
    source: 'taught',
    ...text('stone_fist'),
    icon: 'ui.icon_stone',
    kind: 'active',
    cost: { pool: 'foc', amount: 350 },
    cooldown: 90,
    aim: 'line',
    attack: 'technique.stone_fist',
  },
  {
    id: 'technique.stone_earth_wall',
    skill: 'skill.stone',
    band: 15,
    source: 'trial',
    ...text('stone_earth_wall'),
    icon: 'ui.icon_earth_wall',
    kind: 'active',
    cost: { pool: 'foc', amount: 500 },
    cooldown: 300,
    aim: 'cone',
    effects: [
      {
        kind: 'spawnFixture',
        fixture: 'fixture.earth_wall',
        ahead: TB.earthWall.ahead,
        ticks: TB.earthWall.ticks,
      },
    ],
  },
  {
    id: 'technique.mending_mend',
    skill: 'skill.mending',
    band: 0,
    source: 'taught',
    ...text('mending_mend'),
    icon: 'ui.icon_heart',
    kind: 'active',
    cost: { pool: 'foc', amount: 400 },
    cooldown: 240,
    aim: 'self',
    effects: [{ kind: 'selfStatus', status: 'mending' }],
  },
  {
    id: 'technique.mending_ward',
    skill: 'skill.mending',
    band: 15,
    source: 'trial',
    ...text('mending_ward'),
    icon: 'ui.icon_ward',
    kind: 'active',
    cost: { pool: 'foc', amount: 450 },
    cooldown: 300,
    aim: 'self',
    effects: [{ kind: 'selfStatus', status: 'warded', ticks: TB.wardTicks }],
  },
  {
    id: 'technique.hexing_hex',
    skill: 'skill.hexing',
    band: 0,
    source: 'taught',
    ...text('hexing_hex'),
    icon: 'ui.status_hexed',
    kind: 'active',
    cost: { pool: 'foc', amount: 300 },
    cooldown: 90,
    aim: 'line',
    attack: 'technique.hexing_hex',
  },
  {
    id: 'technique.hexing_drain',
    skill: 'skill.hexing',
    band: 15,
    source: 'trial',
    ...text('hexing_drain'),
    icon: 'ui.icon_drain',
    kind: 'active',
    cost: { pool: 'foc', amount: 450 },
    cooldown: 120,
    aim: 'cone',
    attack: 'technique.hexing_drain',
  },
  // ---- Stealth ----
  {
    id: 'technique.stealth_hide',
    skill: 'skill.stealth',
    band: 0,
    source: 'taught',
    ...text('stealth_hide'),
    icon: 'ui.icon_hide',
    kind: 'active',
    cooldown: 60,
    aim: 'self',
    requires: { outOfCombat: true },
    effects: [{ kind: 'selfStatus', status: 'hidden' }],
  },
  {
    id: 'technique.stealth_ambush',
    skill: 'skill.stealth',
    band: 15,
    source: 'trial',
    ...text('stealth_ambush'),
    icon: 'ui.icon_ambush',
    kind: 'active',
    cost: { pool: 'sta', amount: 250 },
    cooldown: 120,
    aim: 'cone',
    attack: 'technique.stealth_ambush',
    requires: { hidden: true },
  },
  // ---- Performance ----
  {
    id: 'technique.performance_hum',
    skill: 'skill.performance',
    band: 0,
    source: 'taught',
    ...text('performance_hum'),
    icon: 'ui.icon_note',
    kind: 'active',
    cost: { pool: 'foc', amount: 200 },
    cooldown: 150,
    aim: 'self',
    channel: 90,
    effects: [{ kind: 'selfStatus', status: 'courage' }],
  },
  {
    id: 'technique.performance_lullaby',
    skill: 'skill.performance',
    band: 15,
    source: 'trial',
    ...text('performance_lullaby'),
    icon: 'ui.icon_lullaby',
    kind: 'active',
    cost: { pool: 'foc', amount: 300 },
    cooldown: 300,
    aim: 'self',
    channel: 60,
    requires: { off: 'instrument' },
    effects: [
      {
        kind: 'dazeNear',
        radius: TB.lullaby.radius,
        maxTier: TB.lullaby.maxTier,
        ticks: TB.lullaby.ticks,
      },
    ],
  },
  // ---- The third band, rank 30 (POW-M8-09 part B, design/14 section 5). Each is the rank 30
  // Trial's to give: points never reach 30 without it passed. ----
  {
    id: 'technique.blades_rend',
    skill: 'skill.blades',
    band: 30,
    source: 'trial',
    ...text('blades_rend'),
    icon: 'ui.icon_rend',
    kind: 'active',
    cost: { pool: 'sta', amount: 350 },
    cooldown: 90,
    aim: 'cone',
    attack: 'technique.blades_rend',
    requires: { main: 'blades' },
  },
  {
    id: 'technique.heavy_quake',
    skill: 'skill.heavy_arms',
    band: 30,
    source: 'trial',
    ...text('heavy_quake'),
    icon: 'ui.icon_quake',
    kind: 'active',
    cost: { pool: 'sta', amount: 550 },
    cooldown: 150,
    aim: 'line',
    attack: 'technique.heavy_quake',
    requires: { main: 'heavy' },
  },
  {
    id: 'technique.polearms_vault',
    skill: 'skill.polearms',
    band: 30,
    source: 'trial',
    ...text('polearms_vault'),
    icon: 'ui.icon_vault',
    kind: 'active',
    cost: { pool: 'sta', amount: 400 },
    cooldown: 120,
    aim: 'cone',
    attack: 'technique.polearms_vault',
    requires: { main: 'polearms' },
    effects: [{ kind: 'vault', px: TB.vault.px, iframes: TB.vault.iframes }],
  },
  {
    id: 'technique.archery_pinning',
    skill: 'skill.archery',
    band: 30,
    source: 'trial',
    ...text('archery_pinning'),
    icon: 'ui.icon_pinning',
    kind: 'active',
    cost: { pool: 'sta', amount: 400 },
    cooldown: 120,
    aim: 'line',
    attack: 'technique.archery_pinning',
    requires: { main: 'archery' },
  },
  {
    id: 'technique.unarmed_counter_grip',
    skill: 'skill.unarmed',
    band: 30,
    source: 'trial',
    ...text('unarmed_counter_grip'),
    icon: 'ui.icon_counter_grip',
    kind: 'active',
    cost: { pool: 'sta', amount: 250 },
    cooldown: 90,
    aim: 'self',
    requires: { main: 'unarmed' },
    effects: [{ kind: 'selfStatus', status: 'gripping' }],
  },
  {
    id: 'technique.shieldcraft_reflect',
    skill: 'skill.shieldcraft',
    band: 30,
    source: 'trial',
    ...text('shieldcraft_reflect'),
    icon: 'ui.icon_reflect',
    kind: 'active',
    cost: { pool: 'sta', amount: 300 },
    cooldown: 150,
    aim: 'self',
    requires: { off: 'shield' },
    effects: [{ kind: 'selfStatus', status: 'reflecting' }],
  },
  {
    id: 'technique.evasion_riposte',
    skill: 'skill.evasion',
    band: 30,
    source: 'trial',
    ...text('evasion_riposte'),
    icon: 'ui.icon_riposte',
    kind: 'passive',
  },
  {
    id: 'technique.ember_fire_field',
    skill: 'skill.ember',
    band: 30,
    source: 'trial',
    ...text('ember_fire_field'),
    icon: 'ui.icon_fire_field',
    kind: 'active',
    cost: { pool: 'foc', amount: 550 },
    cooldown: 240,
    aim: 'circle',
    tags: ['light'],
    effects: [
      {
        kind: 'fireField',
        radius: TB.fireField.radius,
        ticks: TB.fireField.ticks,
        ahead: TB.fireField.ahead,
      },
    ],
  },
  {
    id: 'technique.tide_bubble',
    skill: 'skill.tide',
    band: 30,
    source: 'trial',
    ...text('tide_bubble'),
    icon: 'ui.icon_bubble',
    kind: 'active',
    cost: { pool: 'foc', amount: 400 },
    cooldown: 120,
    aim: 'line',
    attack: 'technique.tide_bubble',
    tags: ['quench'],
  },
  {
    id: 'technique.gale_cyclone',
    skill: 'skill.gale',
    band: 30,
    source: 'trial',
    ...text('gale_cyclone'),
    icon: 'ui.icon_cyclone',
    kind: 'active',
    cost: { pool: 'foc', amount: 500 },
    cooldown: 180,
    aim: 'circle',
    attack: 'technique.gale_cyclone',
    tags: ['calm'],
  },
  {
    id: 'technique.stone_stoneskin',
    skill: 'skill.stone',
    band: 30,
    source: 'trial',
    ...text('stone_stoneskin'),
    icon: 'ui.icon_stoneskin',
    kind: 'active',
    cost: { pool: 'foc', amount: 450 },
    cooldown: 360,
    aim: 'self',
    effects: [{ kind: 'selfStatus', status: 'stoneskin' }],
  },
  {
    id: 'technique.mending_cleanse',
    skill: 'skill.mending',
    band: 30,
    source: 'trial',
    ...text('mending_cleanse'),
    icon: 'ui.icon_cleanse',
    kind: 'active',
    cost: { pool: 'foc', amount: 400 },
    cooldown: 240,
    aim: 'self',
    effects: [{ kind: 'cleanse', heal: TB.cleanse.heal, radius: TB.cleanse.radius }],
  },
  {
    id: 'technique.hexing_echo',
    skill: 'skill.hexing',
    band: 30,
    source: 'trial',
    ...text('hexing_echo'),
    icon: 'ui.icon_echo',
    kind: 'active',
    cost: { pool: 'foc', amount: 400 },
    cooldown: 180,
    aim: 'target',
    requires: { target: true },
    effects: [{ kind: 'mark', status: 'echoed', needs: 'hexed' }],
  },
  {
    id: 'technique.stealth_pickpocket',
    skill: 'skill.stealth',
    band: 30,
    source: 'trial',
    ...text('stealth_pickpocket'),
    icon: 'ui.icon_pickpocket',
    kind: 'active',
    cooldown: 60,
    aim: 'target',
    requires: { hidden: true },
    effects: [{ kind: 'pickpocket', reach: TB.pickpocket.reachPx }],
  },
  {
    id: 'technique.performance_rally',
    skill: 'skill.performance',
    band: 30,
    source: 'trial',
    ...text('performance_rally'),
    icon: 'ui.icon_rally',
    kind: 'active',
    cost: { pool: 'foc', amount: 350 },
    cooldown: 300,
    aim: 'self',
    channel: 90,
    effects: [
      { kind: 'selfStatus', status: 'courage' },
      { kind: 'rally', radius: TB.rally.radius },
    ],
  },
  ...TECHNIQUES_75,
  ...TECHNIQUES_100,
];

/** Name and description keys: `<id>.name` and `<id>.desc` in `content/strings/techniques.ts`. */
function text(short: string): { nameKey: string; descKey: string } {
  return { nameKey: `technique.${short}.name`, descKey: `technique.${short}.desc` };
}

export const TECHNIQUES: Readonly<Record<string, TechniqueDef>> = Object.fromEntries(
  [...LIST, ...MAGIC_SIGNATURES].map((t) => [t.id, t]),
);

/** Every technique a skill gives, in table order. A magic weapon's signature is only in `TECHNIQUES`. */
export const TECHNIQUE_LIST: readonly TechniqueDef[] = LIST;

/** True for a technique that is held to aim and released to fire. */
export function isAimed(t: TechniqueDef): boolean {
  return t.aim === 'line';
}
