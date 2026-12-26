import { SKILLS_BALANCE } from '../../src/content/balance/skills';
import type { BossDef } from '../../src/content/creatures/bosses/types';
import { CREATURES } from '../../tests/support/content';
import { ARMOR, BUILDS, type SimTier } from './builds';
import { runScript, type ScriptOptions } from './harness';

/**
 * A dungeon boss with its phases against every build at par, as a table row: the median seconds to put
 * it down, then the fights lost over fights. The build stands and trades blows, and uses nothing the
 * room offers, unless `more` says what stands in it.
 */
export function bossRow(
  x: BossDef,
  tier: SimTier,
  seeds: number,
  more: Pick<ScriptOptions, 'lit' | 'seconds'> = {},
): string {
  const cells = BUILDS.map((b) => {
    const rs = Array.from({ length: seeds }, (_, i) =>
      runScript({
        build: b,
        tier,
        rank: SKILLS_BALANCE.challenge.parRank[tier] as number,
        seed: i + 1,
        start: 'engaged',
        armor: b.armor?.[tier] ?? ARMOR[tier],
        encounters: [{ creature: x.creature, count: 1, boss: x.id }],
        ...more,
      }),
    );
    const won = rs
      .filter((r) => r.won === 1)
      .map((r) => r.seconds[0] as number)
      .sort((p, q) => p - q);
    const m = won.length === 0 ? 'never' : (won[Math.floor(won.length / 2)] as number).toFixed(1);
    return `${m} (${rs.filter((r) => r.died).length}/${rs.length})`;
  });
  return `| ${CREATURES[x.creature]?.name ?? x.id} | ${cells.join(' | ')} |`;
}
