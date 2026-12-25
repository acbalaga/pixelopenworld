import { MAGIC } from '../balance/magic';
import type { TechniqueDef } from './techniques';

/**
 * The signature moves of the magic weapons (POW-M9-19, owner 2026-12-25). Each comes with its weapon
 * and belongs to no school: like the weapon's own bolts it has the rank and practices the skill of its
 * holder's strongest school, carries no element, and works with no magic learned. So they are looked up
 * by id (`TECHNIQUES`) and are in no skill's list.
 */
export const MAGIC_WEAPON_SKILL = 'skill.magic_weapon';

const signature = (
  weapon: 'staff' | 'wand' | 'rod',
  name: string,
  icon: string,
  rest: Pick<TechniqueDef, 'cost' | 'cooldown' | 'aim' | 'effects'>,
): TechniqueDef => ({
  id: `technique.${weapon}_${name}`,
  skill: MAGIC_WEAPON_SKILL,
  band: 0,
  source: 'innate',
  nameKey: `technique.${weapon}_${name}.name`,
  descKey: `technique.${weapon}_${name}.desc`,
  icon,
  kind: 'active',
  attack: `technique.${weapon}_${name}`,
  requires: { main: 'magic', weapon },
  ...rest,
});

export const MAGIC_SIGNATURES: readonly TechniqueDef[] = [
  signature('staff', 'orb', 'ui.icon_orb', {
    cost: { pool: 'foc', amount: 350 },
    cooldown: 120,
    aim: 'cone',
  }),
  signature('wand', 'quickfire', 'ui.icon_quickfire', {
    cost: { pool: 'foc', amount: 240 },
    cooldown: 90,
    aim: 'cone',
  }),
  signature('rod', 'siphon', 'ui.icon_siphon', {
    cost: { pool: 'sta', amount: 300 },
    cooldown: 90,
    aim: 'self',
    effects: [{ kind: 'selfStatus', status: 'warded', ticks: MAGIC.siphon.wardTicks }],
  }),
];
