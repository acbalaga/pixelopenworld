import { fork } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname } from 'node:path';
import type { AccessoryKind } from '../../src/content/balance/accessories';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { ITEMS } from '../../src/content/items';
import { OFF_HAND_ITEMS } from '../../src/content/items/offHand';
import { VENOM_ITEMS } from '../../src/content/items/venoms';
import { CREATURES } from '../../tests/support/content';
import { ARMOR, BUILDS, MORE_BUILDS, OFF_HAND_FOR, type Build, type SimTier } from './builds';
import { runScript } from './harness';
import { BOSSES } from './playstyles';

/**
 * Two accessories on every playstyle (POW-M12-20), against every boss at the par of its own tier, with
 * the playstyle's own off-hand piece. Each row is held against the same character with none, so it says
 * what the pair is worth. The kinds a fight here cannot show (a clasp wants a shield held up, a whistle
 * a companion, a veil pin a creature that has not seen you, a loupe a seam of ore) have rules tests.
 */
interface Kit {
  label: string;
  pair: readonly AccessoryKind[];
  /** A poison on the weapon from the first blow to the last, as if another were used in time. */
  coat?: boolean;
}

const MAGIC_PAIR: Kit = { label: 'charm and belt', pair: ['charm', 'belt'] };
const WEAPON_PAIR: Kit = { label: 'ring and belt', pair: ['ring', 'belt'] };
const THORN: Kit = { label: 'thorn and belt', pair: ['thorn', 'belt'] };
const FEATHER: Kit = { label: 'feather and ring', pair: ['feather', 'ring'] };
const COAT: Kit = { label: 'none, poison on the weapon', pair: [], coat: true };
const COAT_THORN: Kit = {
  label: 'thorn and belt, poison too',
  pair: ['thorn', 'belt'],
  coat: true,
};

const builds = [...BUILDS, ...MORE_BUILDS];
const kitsOf = (b: Build): Kit[] => [
  { label: 'none', pair: [] },
  ...(b.kind === 'magic'
    ? [
        MAGIC_PAIR,
        ...(b.id === 'ember' || b.id === 'hexing' ? [THORN] : []),
        ...(b.id === 'mending' ? [{ label: 'bell and belt', pair: ['bell', 'belt'] } as Kit] : []),
      ]
    : [WEAPON_PAIR, FEATHER, COAT, COAT_THORN]),
];

interface Job {
  build: string;
  kit: number;
  boss: number;
}
interface Got {
  /** The median seconds of a won fight, or null. */
  mid: number | null;
  fell: number;
}
const keyOf = (j: Job): string => [j.build, j.kit, j.boss].join('|');
const jobs = (): Job[] =>
  builds.flatMap((b) =>
    kitsOf(b).flatMap((_, kit) => BOSSES.map((_b, boss) => ({ build: b.id, kit, boss }))),
  );

const pieceOf = (kind: AccessoryKind, tier: number): string =>
  Object.values(ITEMS).find((i) => i.equip?.kind === kind && i.tier === tier)!.id;

function runJob(j: Job, seeds: number): Got {
  const b = builds.find((x) => x.id === j.build)!;
  const kit = kitsOf(b)[j.kit]!;
  const boss = BOSSES[j.boss]!;
  const tier = CREATURES[boss.creature]!.tier as SimTier;
  const off = OFF_HAND_ITEMS.find(
    (i) => i.tier === tier && i.equip!.doll!.offHand === OFF_HAND_FOR[b.id],
  )!.id;
  const coat = [...VENOM_ITEMS].reverse().find((v) => v.tier <= Math.max(2, tier))!.id;
  const rs = Array.from({ length: seeds }, (_, i) =>
    runScript({
      build: b,
      tier,
      rank: SKILLS_BALANCE.challenge.parRank[tier] as number,
      seed: i + 1,
      start: 'engaged',
      armor: [
        ...(b.armor?.[tier] ?? ARMOR[tier]),
        off,
        ...kit.pair.map((kind) => pieceOf(kind, tier)),
      ],
      ...(kit.coat ? { coat } : {}),
      encounters: [{ creature: boss.creature, count: 1, boss: boss.id }],
    }),
  );
  const won = rs.filter((r) => r.won === 1).map((r) => r.seconds[0] as number);
  won.sort((p, q) => p - q);
  return { mid: won[won.length >> 1] ?? null, fell: rs.filter((r) => r.died).length };
}

/** One share of the jobs, sent back to the run that asked for it. */
export function runAccessoriesPart(seeds: number, part: string): Promise<void> {
  const [i, n] = part.split('/').map(Number) as [number, number];
  const got = jobs()
    .filter((_, k) => k % n === i)
    .map((j) => [keyOf(j), runJob(j, seeds)] as const);
  return new Promise((done) => process.send!(got, () => done()));
}

/** Every job over the machine's cores, this same script started once for each with its share. */
async function runAll(seeds: number): Promise<Map<string, Got>> {
  const n = Math.max(1, availableParallelism());
  const parts = await Promise.all(
    Array.from(
      { length: n },
      (_, i) =>
        new Promise<[string, Got][]>((done, fail) => {
          const args = ['--accessories', '--seeds', String(seeds), '--part', `${i}/${n}`];
          const child = fork(process.argv[1] as string, args);
          let got: [string, Got][] | null = null;
          child.on('message', (m) => (got = m as [string, Got][]));
          child.on('exit', (code) =>
            got && code === 0 ? done(got) : fail(new Error(`part ${i} ended with ${code}`)),
          );
        }),
    ),
  );
  return new Map(parts.flat());
}

export async function runAccessories(seeds: number, out: string, write: boolean): Promise<void> {
  const got = await runAll(seeds);
  const rows = builds.flatMap((b) => {
    const at = (kit: number, boss: number): Got => got.get(keyOf({ build: b.id, kit, boss }))!;
    return kitsOf(b).map((kit, k) => {
      const logs = BOSSES.flatMap((_, x) => {
        const [mine, plain] = [at(k, x).mid, at(0, x).mid];
        return mine === null || plain === null ? [] : [Math.log(mine / plain)];
      });
      const time = Math.round(
        100 * Math.exp(logs.reduce((p, q) => p + q, 0) / Math.max(1, logs.length)),
      );
      const fell = BOSSES.reduce((n, _, x) => n + at(k, x).fell, 0);
      const falls = Math.round((100 * fell) / (seeds * BOSSES.length));
      return `| ${k === 0 ? b.label : ''} | ${kit.label} | ${time}% | ${falls}% |`;
    });
  });
  const md = `# Fight simulator: accessories

Made by \`npm run fight-sim -- --accessories\` (POW-M12-20). Do not edit by hand. ${seeds} seeds per boss, ${BOSSES.length} bosses, each met at the par of its own tier by a character who has trained one skill only and holds its own off-hand piece. Time is against the same character with no accessory: less is faster. Falls is the share of fights lost. Shown, not checked.

| Playstyle | Accessories | Time | Falls |
| --- | --- | --- | --- |
${rows.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md);
}
