// `tsx tools/weapon-dps.ts`: damage per second of each weapon's combo at its speed (POW-M6-31).
// Power times the combo's damage multipliers over the combo's length in ticks, hits that land.
import { ATTACKS, WEAPONS } from '../src/content/combat/attacks';
import { ITEMS } from '../src/content/items';
import { clampSpeed, scaleFrames } from '../src/sim/combat/timing';

export interface Row {
  item: string;
  family: string;
  speed: number;
  power: number;
  dps: number;
}

/** The combo's damage per second for a weapon item at `speed`, with `power` (defaults to the item's). */
export function comboDps(item: string, speed?: number, power?: number): Row {
  const def = ITEMS[item]!;
  const w = WEAPONS[def.equip!.weapon!]!;
  const sp = clampSpeed(speed ?? def.equip!.speed);
  const pw = power ?? def.equip!.power ?? w.power;
  let dmg = 0;
  let ticks = 0;
  for (const id of w.combo) {
    const a = ATTACKS[id]!;
    dmg += (a.mult / 100) * (a.hits ?? 1);
    ticks += scaleFrames(a.windup, sp) + a.active + scaleFrames(a.recover, sp);
  }
  return { item, family: w.family, speed: sp, power: pw, dps: (pw * dmg * 30) / ticks };
}

export const WEAPON_IDS = Object.values(ITEMS)
  .filter((i) => i.equip?.slot === 'main' && i.equip.weapon && WEAPONS[i.equip.weapon])
  .map((i) => i.id);

if (process.argv[1]?.endsWith('weapon-dps.ts')) {
  for (const id of WEAPON_IDS) {
    const r = comboDps(id);
    console.log(
      `${r.family.padEnd(9)} ${id.padEnd(22)} speed ${r.speed} power ${r.power} dps ${r.dps.toFixed(2)}`,
    );
  }
}
