/**
 * Fight simulator, tier 3 and 4 mode (POW-M8-09A, `npm run fight-sim -- --tier34`). Each build at
 * the par ranks of tiers 2, 3 and 4, in the gear of that tier, against one of every tier 3 creature
 * with a role. The main report checks tier 3 creatures against a tier 2 build (there was no tier 3
 * build before this ticket); this one shows what the tier 3 gear curve does to the same fights.
 * It informs the curve and is not a CI gate: tier 3 bands are checked at par once the rank 30
 * techniques (POW-M8-09B) give magic builds their own tier 3 spells.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { CREATURES } from '../../tests/support/content';
import { BUILDS, type SimTier } from './builds';
import { fight } from './harness';
import { BANDS, ROLES, STEP_OF, TARGETS, TIER4_PAR } from './targets';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnEnemy } from '../../src/sim/combat/enemy';
import { assign, learnTechnique } from '../../src/sim/combat/techniques';
import { equip, give } from '../../src/sim/items';
import { Dir, type Direction } from '../../src/sim/kernel/fixed';
import { createDemoState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';

/**
 * The damaging techniques of the third band (POW-M8-09B), each beside the band 15 technique of its
 * skill: what one cast does to a tier 3 creature standing still, statuses over time included, at
 * rank 30 in tier 4 gear.
 */
const LINES: readonly [string, string, string | null][] = [
  ['technique.blades_rend', 'technique.blades_crosscut', 'item.sword_deepiron'],
  ['technique.heavy_quake', 'technique.heavy_whirl', 'item.maul_deepiron'],
  ['technique.polearms_vault', 'technique.polearms_sweep', 'item.spear_deepiron'],
  ['technique.archery_pinning', 'technique.archery_scatter', 'item.bow_larch'],
  ['technique.ember_fire_field', 'technique.ember_flame_ring', 'item.sword_deepiron'],
  ['technique.tide_bubble', 'technique.tide_undertow', 'item.sword_deepiron'],
  ['technique.gale_cyclone', 'technique.gale_gust', 'item.sword_deepiron'],
];
const WINDOW = 300;

/** Damage one cast of `id` does to a still creature in `WINDOW` ticks, and its cost. */
function oneCast(id: string, weapon: string | null, target: string): { dmg: number; cost: number } {
  const s = createDemoState(11, 0, 'slice');
  s.world = {
    solidAt: (tx: number, ty: number) => (tx < 0 || ty < 0 || tx > 60 || ty > 60 ? 1 : 0),
  };
  const me = createAvatar(s, feetAt(20, 20).x, feetAt(20, 20).y);
  const t = TECHNIQUES[id]!;
  const sk = s.entities.comps.skills[me]!;
  sk.points[t.skill] = 30;
  if (!sk.awake.includes(t.skill)) sk.awake.push(t.skill);
  if (weapon) {
    give(s, me, weapon, 1, 'start');
    const inv = s.entities.comps.inventory[me]!;
    equip(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === weapon),
    );
    if (weapon.startsWith('item.bow')) give(s, me, 'item.arrow_t0', 20, 'start');
  }
  if (t.source !== 'trial') learnTechnique(s, me, id);
  assign(s, me, 1, id);
  const step = (cmds: Parameters<typeof stepWorld>[2]['commands'] = []) =>
    stepWorld(s, me, { commands: cmds });
  step([{ type: 'scheme', scheme: 'classic' }]);
  step([{ type: 'move', dir: Dir.E as Direction }]);
  step([{ type: 'move', dir: null }]);
  const p = s.entities.comps.pos[me]!;
  const foe = spawnEnemy(s, target, Math.round(p.x / 256) + 28, Math.round(p.y / 256));
  s.entities.comps.pools[foe]!.hp = 1_000_000;
  s.entities.comps.pools[foe]!.hpMax = 1_000_000;
  s.entities.comps.fighter[me]!.lock = foe;
  const pools = s.entities.comps.pools[me]!;
  pools.sta = pools.staMax;
  pools.foc = pools.focMax;
  let dmg = 0;
  for (let i = 0; i < WINDOW; i++) {
    step(i === 0 ? [{ type: 'technique', slot: 1, phase: 'press', aim: null }] : []);
    for (const e of s.events.list) if (e.type === 'damageDealt' && e.dst === foe) dmg += e.amount;
  }
  return { dmg, cost: t.cost?.amount ?? 0 };
}

function techniqueLines(target: string): string {
  const row = (id: string, weapon: string | null): string => {
    const { dmg, cost } = oneCast(id, weapon, target);
    const t = TECHNIQUES[id]!;
    const pool = t.cost?.pool === 'foc' ? 'Focus' : 'Stamina';
    return `| ${id.replace('technique.', '')} | ${t.band} | ${dmg} | ${cost / 10} ${pool} | ${cost ? ((dmg * 1000) / cost).toFixed(1) : 'n/a'} | ${((t.cooldown ?? 0) / 30).toFixed(1)} s |`;
  };
  return [
    '| Technique | Band | Damage in 10 s | Cost | Damage per 100 | Cooldown |',
    '| --- | --- | --- | --- | --- | --- |',
    ...LINES.flatMap(([a, b, w]) => [row(a, w), row(b, w)]),
  ].join('\n');
}

const TIERS: readonly SimTier[] = [2, 3, 4];

export function runTier34(seeds: number, out: string, write: boolean): void {
  const par = SKILLS_BALANCE.challenge.parRank;
  const targets = TARGETS.filter((c) => CREATURES[c]?.tier === 3 && !TIER4_PAR.has(c));
  const median = (xs: number[]): number | null => {
    if (xs.length === 0) return null;
    const a = [...xs].sort((x, y) => x - y);
    return a[Math.floor(a.length / 2)] as number;
  };
  const f1 = (n: number | null): string => (n === null ? 'never' : n.toFixed(1));
  const rows: string[] = [];
  const atPar = { cells: 0, inBand: 0, fell: 0, fights: 0 };
  for (const b of BUILDS)
    for (const c of targets) {
      const role = ROLES[c] as keyof typeof BANDS;
      const [lo, hi] = BANDS[role];
      const cols = TIERS.map((tier) => {
        const rank = par[tier] as number;
        const rs = Array.from({ length: seeds }, (_, i) =>
          fight(b, tier, rank, c, i + 1, 1, 'engaged', STEP_OF[c]),
        );
        const won = rs.filter((r) => r.ttk !== null).map((r) => r.ttk as number);
        const fell = rs.filter((r) => r.died).length;
        const m = median(won);
        if (tier === 3) {
          atPar.cells++;
          if (m !== null && m >= lo - 0.75 && m <= hi + 0.75) atPar.inBand++;
          atPar.fell += fell;
          atPar.fights += rs.length;
        }
        return `${f1(m)} (${fell}/${rs.length})`;
      });
      rows.push(
        `| ${b.label} | ${CREATURES[c]?.name ?? c} (${role}) | ${lo} to ${hi} | ${cols.join(' | ')} |`,
      );
    }
  // Ironvale's roster at tier 4 par (POW-M8-08 part A): rank 30 in tier 4 gear. The Rimeback is a
  // tier 5 creature shown here at tier 4, a tier above the gear the region gives.
  const rows4: string[] = [];
  const atPar4 = { cells: 0, inBand: 0, fell: 0, fights: 0 };
  const out4: string[] = [];
  for (const b of BUILDS)
    for (const c of TARGETS.filter((x) => TIER4_PAR.has(x))) {
      const role = ROLES[c] as keyof typeof BANDS;
      const [lo, hi] = BANDS[role];
      const rs = Array.from({ length: seeds }, (_, i) =>
        fight(b, 4, par[4] as number, c, i + 1, 1, 'engaged', STEP_OF[c]),
      );
      const won = rs.filter((r) => r.ttk !== null).map((r) => r.ttk as number);
      const fell = rs.filter((r) => r.died).length;
      const m = median(won);
      const ok = m !== null && m >= lo - 0.75 && m <= hi + 0.75;
      if (CREATURES[c]?.tier === 4) {
        atPar4.cells++;
        if (ok) atPar4.inBand++;
        else out4.push(`${b.id}|${c} ${f1(m)}`);
        atPar4.fell += fell;
        atPar4.fights += rs.length;
      }
      rows4.push(
        `| ${b.label} | ${CREATURES[c]?.name ?? c} (${role}) | ${lo} to ${hi} | ${f1(m)} (${fell}/${rs.length}) | ${ok ? 'ok' : 'out'} |`,
      );
    }
  const md = `# Fight simulator: tiers 3 and 4

Made by \`npm run fight-sim -- --tier34\` (POW-M8-09A). Do not edit by hand. ${seeds} seeds per cell. Each tier 3 creature with a role, met alone by every build at the par rank of tiers 2, 3 and 4 (${par[2]}, ${par[3]}, ${par[4]}) in that tier's gear (\`tools/fight-sim/builds.ts\`). Each cell is the median time to kill in seconds, then fights lost over fights. Magic builds cast their tier 2 spells at tiers 2 and 3; at tier 4 (rank 30) Ember and Tide add their rank 30 spell (POW-M8-09B).

**At tier 3 par:** ${atPar.inBand} of ${atPar.cells} cells inside the target band (0.75 s of give). The avatar fell in ${atPar.fell} of ${atPar.fights} fights.

| Build | Creature | Target s | Tier 2 | Tier 3 | Tier 4 |
| --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

## Ironvale at tier 4 par (POW-M8-08 part A)

Ironvale's roster met alone by every build at rank ${par[4]} in tier 4 gear, the region's par. The main report leaves these out, as it has no build that high.

**At tier 4 par:** ${atPar4.inBand} of ${atPar4.cells} tier 4 cells inside the target band (0.75 s of give). The avatar fell in ${atPar4.fell} of ${atPar4.fights} fights. The Rimeback is tier 5 and is shown for reference.

| Build | Creature | Target s | Tier 4 | Band |
| --- | --- | --- | --- | --- |
${rows4.join('\n')}

## Technique lines (POW-M8-09B)

One cast at rank 30 in tier 4 gear on a ${CREATURES[targets[0] ?? '']?.name ?? 'tier 3 creature'} that stands still, with the damage its statuses do over the next 10 s, beside the band 15 technique of the same skill. Cost is in whole points.

${techniqueLines(targets[0] ?? 'creature.mossling')}
`;
  if (out4.length > 0) console.log(`tier 4 cells out of band: ${out4.join(', ')}`);
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md);
}
