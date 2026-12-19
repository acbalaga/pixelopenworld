/** `npx tsx tools/sea-report/report.ts`: sailing seconds between Saltreach docks, per tier. */
import {
  BOATS_BALANCE as BOATS,
  type BoatTierId as BoatTier,
} from '../../src/content/balance/boats';
import { DOCKS, sailTiles } from './graph';

const SUBPX = 256,
  TILE = 16,
  HZ = 30;
const tiers: BoatTier[] = ['skiff', 'sloop', 'cutter'];
const secs = (tiles: number, tier: BoatTier): number =>
  Math.round((tiles * TILE * SUBPX) / BOATS[tier].topSpeed / HZ);

/** The sailing-time table as markdown rows: from the home dock to every other dock, per tier. */
export function sailingTable(): string {
  const home = DOCKS[0]!;
  const out = [
    `| from ${home.id} to | tiles | ${tiers.map((t) => t + ' s').join(' | ')} |`,
    `|---|---|${tiers.map(() => '---').join('|')}|`,
  ];
  for (const d of DOCKS.slice(1)) {
    const ns = tiers.map((t) => sailTiles(home, d, t));
    const cells = ns.map((n, i) => (n === null ? '-' : secs(n, tiers[i] as BoatTier)));
    out.push(`| ${d.id} | ${ns.map((n) => n ?? 'none').join(' / ')} | ${cells.join(' | ')} |`);
  }
  return out.join('\n');
}

if (process.argv[1]?.endsWith('report.ts')) console.log(sailingTable());
