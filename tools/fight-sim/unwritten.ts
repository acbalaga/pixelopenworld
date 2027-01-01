import { fork } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname } from 'node:path';
import { FAR_LIFE } from '../../src/content/balance/unwritten';
import { UNWRITTEN_CREATURES } from '../../src/content/regions/unwritten/creatures';
import { FAR_ELITES } from '../../src/content/world/unwritten/life';
import { FAR_FOES, foeOf } from '../../src/content/world/unwritten/foes';
import { FAR_TWISTS, FAR_TWIST_IDS, type FarTwist } from '../../src/content/world/unwritten/twists';
import { CREATURES } from '../../tests/support/content';
import { BUILDS } from './builds';
import { runScript } from './harness';

/**
 * The Unwritten (POW-M11-03): every build in tier 8 gear, at rank 70 and at 100, against what lives out
 * there at tier 8, 9 and 10, alone and in as many as start a fight at one place. Nobody has better gear than
 * this, so the numbers are how far out a character can go, not a par to hold.
 */
const RANKS = [70, 100] as const;
const TIERS = [8, 9, 10] as const;
/** The most of a common that stand together at each tier. */
const GROUP: Readonly<Record<number, number>> = {
  8: FAR_LIFE.group.near,
  9: FAR_LIFE.group.nine,
  10: FAR_LIFE.group.ten,
};

const OWN = Object.keys(UNWRITTEN_CREATURES).filter((c) => !FAR_ELITES.has(c) && !foeOf(c));
/** The six great foes, met where their dens are (POW-M11-08). */
const GREAT = Object.values(FAR_FOES).map((f) => f.creature);
const DENS = [8, 9] as const;
const ELITES = [...FAR_ELITES];
/** Some of the Continent's, one from each tier, as the land has raised them. */
const MET = [
  'creature.peatman',
  'creature.rime_wolf',
  'creature.glass_scorpion',
  'creature.gargoyle',
];

interface Sum {
  fights: number;
  fell: number;
  unwon: number;
  secs: number[];
}
const none = (): Sum => ({ fights: 0, fell: 0, unwon: 0, secs: [] });
const add = (to: Sum, from: Sum): void => {
  to.fights += from.fights;
  to.fell += from.fell;
  to.unwon += from.unwon;
  to.secs.push(...from.secs);
};
const lost = (s: Sum): number => (s.fights === 0 ? 0 : (100 * s.fell) / s.fights);
const mid = (s: Sum): string =>
  s.secs.length === 0
    ? 'never'
    : ([...s.secs].sort((a, b) => a - b)[Math.floor(s.secs.length / 2)] as number).toFixed(1) +
      ' s';
const cell = (s: Sum): string => `${lost(s).toFixed(0)}% (${mid(s)})`;

/** One cell of the tables: a build at a rank against so many of a creature at a tier. */
interface Job {
  build: string;
  rank: number;
  creature: string;
  count: number;
  tier: number;
  twists: readonly FarTwist[];
}
const keyOf = (j: Job): string =>
  [j.build, j.rank, j.creature, j.count, j.tier, ...j.twists].join('|');

function jobs(): Job[] {
  const all = new Map<string, Job>();
  const want = (j: Job): void => void all.set(keyOf(j), j);
  for (const { id: build } of BUILDS) {
    for (const rank of RANKS)
      for (const tier of TIERS) {
        for (const creature of [...OWN, ...MET])
          for (let count = 1; count <= (GROUP[tier] as number); count++)
            want({ build, rank, creature, count, tier, twists: [] });
        if (tier < 10)
          for (const creature of GREAT) want({ build, rank, creature, count: 1, tier, twists: [] });
        for (const creature of ELITES) want({ build, rank, creature, count: 1, tier, twists: [] });
      }
    for (const t of FAR_TWIST_IDS)
      for (const creature of MET)
        want({ build, rank: 70, creature, count: t === 'paired' ? 2 : 1, tier: 10, twists: [t] });
  }
  return [...all.values()];
}

function runJob(j: Job, seeds: number): Sum {
  const s = none();
  const build = BUILDS.find((b) => b.id === j.build)!;
  for (let seed = 1; seed <= seeds; seed++) {
    const r = runScript({
      build,
      tier: 8,
      rank: j.rank,
      seed,
      start: 'engaged',
      encounters: [
        { creature: j.creature, count: j.count, far: { tier: j.tier, twists: j.twists } },
      ],
    });
    s.fights++;
    if (r.died) s.fell++;
    else if (r.ttk === null) s.unwon++;
    else s.secs.push(r.ttk);
  }
  return s;
}

/** Every job over the machine's cores, this same script started once for each with its share. */
async function runAll(seeds: number): Promise<Map<string, Sum>> {
  const n = Math.max(1, availableParallelism());
  const parts = await Promise.all(
    Array.from(
      { length: n },
      (_, i) =>
        new Promise<[string, Sum][]>((done, fail) => {
          const args = ['--unwritten', '--seeds', String(seeds), '--part', `${i}/${n}`];
          const child = fork(process.argv[1] as string, args);
          let got: [string, Sum][] | null = null;
          child.on('message', (m) => (got = m as [string, Sum][]));
          child.on('exit', (code) =>
            got && code === 0 ? done(got) : fail(new Error(`part ${i} ended with ${code}`)),
          );
        }),
    ),
  );
  return new Map(parts.flat());
}

/** One share of the jobs, sent back to the run that asked for it. */
export function runUnwrittenPart(seeds: number, part: string): Promise<void> {
  const [i, n] = part.split('/').map(Number) as [number, number];
  const got = jobs()
    .filter((_, k) => k % n === i)
    .map((j) => [keyOf(j), runJob(j, seeds)] as const);
  return new Promise((done) => process.send!(got, () => done()));
}

export async function runUnwritten(seeds: number, out: string, write: boolean): Promise<void> {
  const results = await runAll(seeds);
  /** The sum of every cell a test picks. */
  const sumOf = (pick: (j: Job) => boolean): Sum => {
    const s = none();
    for (const j of jobs()) if (pick(j)) add(s, results.get(keyOf(j))!);
    return s;
  };
  const kindOf = (j: Job): string =>
    foeOf(j.creature) ? 'foe' : FAR_ELITES.has(j.creature) ? 'elite' : String(j.count);
  const twists = FAR_TWIST_IDS.map((t) => {
    const n = t === 'paired' ? 2 : 1;
    const at10 = (twisted: boolean): Sum =>
      sumOf(
        (j) =>
          j.rank === 70 &&
          j.tier === 10 &&
          j.count === n &&
          MET.includes(j.creature) &&
          (twisted ? j.twists[0] === t : j.twists.length === 0),
      );
    return `| ${FAR_TWISTS[t].name} | ${n} | ${cell(at10(false))} | ${cell(at10(true))} |`;
  });

  const at = (rank: number, tier: number, kind: string): string => {
    const s = sumOf(
      (j) => j.rank === rank && j.tier === tier && j.twists.length === 0 && kindOf(j) === kind,
    );
    return s.fights > 0 ? cell(s) : '-';
  };
  const KINDS = [
    ['1', 'One'],
    ['2', 'Two'],
    ['3', 'Three'],
    ['elite', 'One of the two great ones'],
  ] as const;
  const table = (rank: number): string =>
    [
      `| Met | ${TIERS.map((t) => `Tier ${t}`).join(' | ')} |`,
      `| --- | ${TIERS.map(() => '---').join(' | ')} |`,
      ...KINDS.map(
        ([k, label]) => `| ${label} | ${TIERS.map((t) => at(rank, t, k)).join(' | ')} |`,
      ),
    ].join('\n');
  const builds = BUILDS.map(
    (b) =>
      `| ${b.label} | ${RANKS.flatMap((r) =>
        KINDS.map(
          ([k]) =>
            `${lost(sumOf((j) => j.build === b.id && j.rank === r && j.tier === 10 && j.twists.length === 0 && kindOf(j) === k)).toFixed(0)}%`,
        ),
      ).join(' | ')} |`,
  );
  const creatures = [...OWN, ...ELITES, ...MET].map(
    (c) =>
      `| ${CREATURES[c]?.name ?? c} | ${TIERS.map((t) => cell(sumOf((j) => j.creature === c && j.count === 1 && j.rank === 70 && j.tier === t && j.twists.length === 0))).join(' | ')} |`,
  );
  const foes = GREAT.map(
    (c) =>
      `| ${CREATURES[c]?.name ?? c} | ${RANKS.flatMap((r) => DENS.map((t) => cell(sumOf((j) => j.creature === c && j.rank === r && j.tier === t)))).join(' | ')} |`,
  );
  const foeBuilds = BUILDS.map(
    (b) =>
      `| ${b.label} | ${RANKS.flatMap((r) => DENS.map((t) => cell(sumOf((j) => j.build === b.id && kindOf(j) === 'foe' && j.rank === r && j.tier === t)))).join(' | ')} |`,
  );
  /** Builds that lose fewer fights against a harder tier, past what the seeds alone move a number. */
  const NOISE = 5;
  const odd = BUILDS.flatMap((b) =>
    RANKS.flatMap((rank) =>
      (['1', '2', 'elite'] as const).flatMap((kind) =>
        TIERS.slice(1).flatMap((tier) => {
          const of = (t: number): Sum =>
            sumOf(
              (j) =>
                j.build === b.id &&
                j.rank === rank &&
                j.tier === t &&
                j.twists.length === 0 &&
                kindOf(j) === kind,
            );
          const [low, high] = [of(tier - 1), of(tier)];
          return low.fights > 0 && lost(high) + NOISE < lost(low)
            ? [`${b.label} at rank ${rank}, tier ${tier}`]
            : [];
        }),
      ),
    ),
  );
  const md = `# Fight simulator: the Unwritten

Made by \`npm run fight-sim -- --unwritten\` (POW-M11-03). Do not edit by hand. ${seeds} seeds per cell. Every build in tier 8 gear, the best there is, against the ten commons and the two great ones that live only out there, and four of the Continent's as the land has raised them. A cell is the share of fights lost, then the median time to win one. The character trades blows, eats when hurt and never runs, which out there is the wrong thing to do.

Builds that do better against a harder tier (past ${NOISE} points of noise): ${odd.length > 0 ? odd.join(', ') : 'none'}.

## Rank 70, the par of tier 8

${table(70)}

## Rank 100

${table(100)}

## Fights lost at tier 10, by build

| Build | One, rank 70 | Two | Three | Great one | One, rank 100 | Two | Three | Great one |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${builds.join('\n')}

## Each creature alone, at rank 70

| Creature | Tier 8 | Tier 9 | Tier 10 |
| --- | --- | --- | --- |
${creatures.join('\n')}

## The great foes

Each has a way past it that is not a fight. This is the fight, toe to toe, at the tier its den can lie in.

| Foe | Rank 70, tier 8 | Tier 9 | Rank 100, tier 8 | Tier 9 |
| --- | --- | --- | --- | --- |
${foes.join('\n')}

| Build | Rank 70, tier 8 | Tier 9 | Rank 100, tier 8 | Tier 9 |
| --- | --- | --- | --- | --- |
${foeBuilds.join('\n')}

## Twists at tier 10, at rank 70

The Continent's four, as they are and with the twist.

| Twist | Met | Plain | Twisted |
| --- | --- | --- | --- |
${twists.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md);
}
