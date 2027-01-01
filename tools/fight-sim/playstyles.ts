import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import { OFF_HAND_ITEMS } from '../../src/content/items/offHand';
import { CROWN_BOSSES } from '../../src/content/regions/crown/bosses';
import { FROST_BOSSES } from '../../src/content/regions/frostspine/bosses';
import { DESERT_BOSSES } from '../../src/content/regions/glass_desert/bosses';
import { IRONVALE_BOSSES } from '../../src/content/regions/ironvale/bosses';
import { SALTREACH_BOSSES } from '../../src/content/regions/saltreach/bosses';
import { MIRE_BOSSES } from '../../src/content/regions/sunken_mire/bosses';
import { UNDERCROFT_BOSSES } from '../../src/content/regions/undercroft/bosses';
import { WHISPERWOOD_BOSSES } from '../../src/content/regions/whisperwood/bosses';
import { CREATURES } from '../../tests/support/content';
import { ARMOR, BUILDS, MORE_BUILDS, OFF_HAND_FOR, type Build, type SimTier } from './builds';
import { runScript } from './harness';

/**
 * Every playstyle side by side (POW-M9-22): each weapon line and each school of magic against every
 * boss, at the par of the boss's own tier, with an empty off hand, with its own off-hand piece, and
 * with that and the best runes of the tier.
 * One table says who is slow and who falls. The Sleeper is left out: it is met by lamplight.
 */
export const BOSSES = [
  ...WHISPERWOOD_BOSSES,
  ...SALTREACH_BOSSES,
  ...IRONVALE_BOSSES,
  ...MIRE_BOSSES,
  ...FROST_BOSSES,
  ...DESERT_BOSSES,
  ...CROWN_BOSSES,
  ...UNDERCROFT_BOSSES.filter((b) => b.id !== 'boss.sleeper'),
];

export interface Score {
  /** Its time to win over the typical build's, percent, averaged over the bosses it beat. */
  time: number;
  /** Fights it fell in, percent. */
  falls: number;
}

/** The median seconds of a won fight against each boss, and the share of fights lost. */
function against(
  b: Build,
  off: boolean,
  runed: boolean,
  seeds: number,
): { mid: (number | null)[]; falls: number } {
  let fell = 0;
  const mid = BOSSES.map((x) => {
    const tier = CREATURES[x.creature]!.tier as SimTier;
    const piece = OFF_HAND_ITEMS.find(
      (i) => i.tier === tier && i.equip!.doll!.offHand === OFF_HAND_FOR[b.id],
    )!.id;
    const rs = Array.from({ length: seeds }, (_, i) =>
      runScript({
        build: b,
        tier,
        rank: SKILLS_BALANCE.challenge.parRank[tier] as number,
        seed: i + 1,
        start: 'engaged',
        runed,
        armor: [...(b.armor?.[tier] ?? ARMOR[tier]), ...(off ? [piece] : [])],
        encounters: [{ creature: x.creature, count: 1, boss: x.id }],
      }),
    );
    fell += rs.filter((r) => r.died).length;
    const won = rs.filter((r) => r.won === 1).map((r) => r.seconds[0] as number);
    won.sort((p, q) => p - q);
    return won.length === 0 ? null : (won[won.length >> 1] as number);
  });
  return { mid, falls: Math.round((100 * fell) / (seeds * BOSSES.length)) };
}

export function runPlaystyles(seeds: number, out: string, write: boolean): void {
  const builds = [...BUILDS, ...MORE_BUILDS];
  const bare = builds.map((b) => against(b, false, false, seeds));
  const held = builds.map((b) => against(b, true, false, seeds));
  const runed = builds.map((b) => against(b, true, true, seeds));
  // The typical build is the middle one of the eight with a band, boss by boss, off hand empty.
  const typical = BOSSES.map((_, k) => {
    const xs = bare.slice(0, BUILDS.length).flatMap((r) => (r.mid[k] === null ? [] : [r.mid[k]!]));
    xs.sort((p, q) => p - q);
    return xs[xs.length >> 1] as number;
  });
  const score = (r: { mid: (number | null)[]; falls: number }): Score => {
    const logs = r.mid.flatMap((m, k) => (m === null ? [] : [Math.log(m / typical[k]!)]));
    const mean = logs.reduce((p, q) => p + q, 0) / Math.max(1, logs.length);
    return { time: Math.round(100 * Math.exp(mean)), falls: r.falls };
  };
  const rows = builds.map((b, i) => {
    const p = score(bare[i]!);
    const q = score(held[i]!);
    const r = score(runed[i]!);
    return `| ${b.label} | ${p.time}% | ${p.falls}% | ${OFF_HAND_FOR[b.id]} | ${q.time}% | ${q.falls}% | ${r.time}% | ${r.falls}% |`;
  });
  const md = `# Fight simulator: every playstyle

Made by \`npm run fight-sim -- --playstyles\` (POW-M9-22). Do not edit by hand. ${seeds} seeds per boss, ${BOSSES.length} bosses, each met at the par of its own tier by a character who has trained one skill only, trades blows, and uses none of what the room offers. Time is against the typical build with an empty off hand: 100% is typical, less is faster. Falls is the share of fights lost. Runes are the best the rune stone makes up to that tier, two kinds on every piece that holds two. Shown, not checked.

| Playstyle | Time | Falls | Off hand | Time with it | Falls with it | Time with it and runes | Falls with both |
| --- | --- | --- | --- | --- | --- | --- | --- |
${rows.join('\n')}
`;
  if (write) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, md);
  }
  console.log(md);
}
