/**
 * The twelve mini-dungeons each of the regions from Ironvale to the Crown, fight by fight (POW-M8-10,
 * POW-M9-03, 05, 07 and 08, `npm run fight-sim:minis`). Each
 * mini's rooms are fought in order on the real sim with Health and food carried over, every
 * creature its spawners hold (a room's creatures as one encounter each). Each build goes in at
 * the region's par (rank 30 in tier 4 gear, rank 40 in tier 5, rank 50 in tier 6), with its potions and three dishes,
 * and once at the par below, a player who reaches the region early.
 *
 * A mini is a short side trip (5 to 8 minutes): at par it should be won nearly always (at least
 * 90% of runs), and its fights should not drag (median under 90 seconds in all). The early row is
 * shown, not checked: it says how hard the minis are for a player ahead of the curve. Ten runs are
 * few: a build that truly wins 92% loses two of ten one time in five. So a build under the band is run
 * again on 40 seeds and judged on those (POW-M9-18).
 *
 * The Old Works Hall's Stone Sentinels are watching statues: in the game they are held while the
 * player looks at them, and the room is crossed by keeping them in view, not by fighting them. The
 * harness cannot look, so they fight here as plain creatures: shown, not checked.
 *
 *   --seeds N     runs per build (default 10)
 *   --check       exit 1 when a mini at par is under its band
 *   --out PATH    where to write the report (default reports/fight-sim-minis.md)
 *   --no-write    print only
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { CR_MINIS } from '../../src/content/world/dungeons/crownMinis';
import { FS_MINIS } from '../../src/content/world/dungeons/frostspineMinis';
import { GD_MINIS } from '../../src/content/world/dungeons/glassDesertMinis';
import { IV_MINIS } from '../../src/content/world/dungeons/ironvaleMinis';
import { SM_MINIS } from '../../src/content/world/dungeons/sunkenMireMinis';
import { ARMOR, BUILDS, type SimTier } from './builds';
import { runScript, type Encounter } from './harness';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const SEEDS = Number(arg('--seeds') ?? 10);
const OUT = arg('--out') ?? 'reports/fight-sim-minis.md';

/** At par: won in at least this share of runs, and the fights done in this many seconds (median). */
export const MINI_BAND = { winPct: 90, medianSec: 90 } as const;

/** The creatures of each room of a mini, in room order, as encounters. */
export function miniEncounters(
  m:
    | (typeof IV_MINIS)[number]
    | (typeof SM_MINIS)[number]
    | (typeof FS_MINIS)[number]
    | (typeof GD_MINIS)[number]
    | (typeof CR_MINIS)[number],
): Encounter[] {
  const out: Encounter[] = [];
  for (const st of m.stamps) {
    const counts = new Map<string, number>();
    for (const o of st.objects ?? []) {
      const hit = /^spawner\.(?:iv[dur]|smd|fsd|gdd|crd)_(.+)$/.exec(o.kind);
      // A Sentry on its round is met one at a time, if it is met at all.
      const c = hit?.[1] ?? (o.kind.startsWith('spawner.sm_round_') ? 'row_sentry' : undefined);
      if (c) counts.set(`creature.${c}`, (counts.get(`creature.${c}`) ?? 0) + 1);
    }
    for (const [creature, count] of counts) out.push({ creature, count });
  }
  return out;
}

interface Cell {
  wins: number;
  /** Runs the avatar fell in; the rest of the losses ran out of time. */
  fell: number;
  median: number | null;
}

/** Runs a build that missed the band is judged on. */
const RECHECK = 40;

function runMini(
  enc: Encounter[],
  tier: SimTier,
  rank: number,
  builds: readonly (typeof BUILDS)[number][] = BUILDS,
  seeds = SEEDS,
): Cell[] {
  return builds.map((b) => {
    let wins = 0;
    let fell = 0;
    const times: number[] = [];
    for (let seed = 1; seed <= seeds; seed++) {
      const r = runScript({
        build: b,
        tier,
        rank,
        seed,
        start: 'engaged',
        food: 3,
        armor: b.armor?.[tier] ?? ARMOR[tier],
        encounters: enc,
      });
      if (r.won === enc.length) {
        wins++;
        times.push(r.seconds.reduce((a, x) => a + x, 0));
      } else if (r.died) fell++;
    }
    times.sort((a, x) => a - x);
    return {
      wins,
      fell,
      median: times.length ? (times[Math.floor(times.length / 2)] as number) : null,
    };
  });
}

const par = SKILLS_BALANCE.challenge.parRank;
const lines: string[] = [
  '# Fight sim: the mini-dungeons of Ironvale, Sunken Mire, Frostspine, the Glass Desert and the Crown (POW-M8-10, POW-M9-03, 05 and 07 part A, 08 part B)',
  '',
  `${SEEDS} runs per build. Each cell: wins of ${SEEDS}, median seconds of a won run. Par is rank ${par[4]} in tier 4 gear for Ironvale (im) and rank ${par[5]} in tier 5 gear for Sunken Mire (mm), rank ${par[6]} in tier 6 gear for Frostspine (fm) rank ${par[7]} in tier 7 gear for the Glass Desert (gm) and rank ${par[8]} in tier 8 gear for the Crown (cm); early is the tier below.`,
  `Band at par: won in at least ${MINI_BAND.winPct}% of runs, median under ${MINI_BAND.medianSec} s.`,
  '',
  `| Mini | Fights | ${BUILDS.map((b) => b.label).join(' | ')} |`,
  `| --- | --- | ${BUILDS.map(() => '---').join(' | ')} |`,
];
const bad: string[] = [];
/** Under the band on the first runs, inside it on more. */
const rechecked: string[] = [];
/** Creatures that move only unseen, which the harness fights as plain creatures. */
const UNSEEN = new Set(['creature.stone_sentinel']);
for (const [tier, m] of [
  ...IV_MINIS.map((x) => [4, x] as const),
  ...SM_MINIS.map((x) => [5, x] as const),
  ...FS_MINIS.map((x) => [6, x] as const),
  ...GD_MINIS.map((x) => [7, x] as const),
  ...CR_MINIS.map((x) => [8, x] as const),
]) {
  const enc = miniEncounters(m);
  const name = m.def.id.replace('dungeon.', '');
  if (enc.length === 0) {
    lines.push(`| ${name} | none | ${BUILDS.map(() => '').join(' | ')} |`);
    continue;
  }
  const what = enc.map((e) => `${e.count} ${e.creature.replace('creature.', '')}`).join(', ');
  const atPar = runMini(enc, tier, par[tier] as number);
  const early = runMini(enc, (tier - 1) as SimTier, par[tier - 1] as number);
  const cell = (c: Cell): string =>
    `${c.wins}/${SEEDS}${c.fell ? ` (fell ${c.fell})` : ''}, ${c.median === null ? '-' : c.median.toFixed(0)}`;
  lines.push(`| ${name} at par | ${what} | ${atPar.map(cell).join(' | ')} |`);
  lines.push(`| ${name} early | | ${early.map(cell).join(' | ')} |`);
  if (enc.every((e) => UNSEEN.has(e.creature))) continue;
  const under = (c: Cell, n: number): boolean =>
    c.wins * 100 < MINI_BAND.winPct * n || c.median === null || c.median > MINI_BAND.medianSec;
  atPar.forEach((first, i) => {
    if (!under(first, SEEDS)) return;
    const n = Math.max(RECHECK, SEEDS);
    const c = runMini(enc, tier, par[tier] as number, [BUILDS[i]!], n)[0]!;
    const line = `${name}: ${BUILDS[i]!.label} won ${((c.wins * 100) / n).toFixed(0)}% of ${n}, median ${c.median?.toFixed(0) ?? '-'} s`;
    (under(c, n) ? bad : rechecked).push(line);
  });
}
lines.push(
  '',
  bad.length
    ? `Outside the band:\n${bad.map((b) => `- ${b}`).join('\n')}`
    : 'All minis in the band at par.',
  ...(rechecked.length
    ? [
        '',
        `Under it in the first runs and inside it on more:\n${rechecked.map((b) => `- ${b}`).join('\n')}`,
      ]
    : []),
);
const text = lines.join('\n') + '\n';
console.log(text);
if (!process.argv.includes('--no-write')) {
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
}
if (process.argv.includes('--check') && bad.length > 0) process.exit(1);
