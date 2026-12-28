/**
 * The whole-world soak (POW-M8-10 part C, all nine lands since POW-M9-11). A scripted player in the real
 * sim goes round every region and the Undercroft in turn: Waystone trips, a boat across the sea to Driftwood Cove and back, and a few
 * in-game hours of play in each (gathering, cooking, sprints, fights, time passing while the crowd
 * of Travelers lives its days). Every in-game hour it saves through the save manager, loads the
 * save back and runs the save validator on it.
 *
 * It reports, per lap: memory after a full collection, live entities, the save's size raw and
 * gzipped, and any reason the validator gave. The save size is then carried to 200 hours of play
 * at the rate it grew between the first and last lap, against the 500 KB budget (tech/04).
 *
 * Run with `node --expose-gc --import tsx tools/soak/index.ts [--laps N] [--no-write]`.
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { DOCK_BY_ID, SEA_CROSSING } from '../../src/content/boats';
import { TALLIES } from '../../src/content/late/lands';
import { WAYSTONES } from '../../src/content/world/waystones';
import { validateSave } from '../../src/save/integrity';
import { newBoat } from '../../src/sim/boatState';
import { tally, wholePct } from '../../src/sim/completion';
import { crossRegion, placeOf } from '../../src/sim/regionCross';
import { serializeState } from '../../src/sim/state';
import { BOAR, E, MOSSLING, Run, TPS } from '../../tests/support/bots';
import '../../tests/support/content';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const LAPS = Number(arg('--laps') ?? 6);
/** In-game hours of play in each region per lap. An in-game hour is 120 real seconds. */
const HOURS_PER_REGION = 2;
const HOUR_TICKS = 120 * TPS;
const ORDER = [
  'dawnmeadow',
  'saltreach',
  'whisperwood',
  'ironvale',
  'sunken_mire',
  'frostspine',
  'glass_desert',
  'crown',
  'undercroft',
] as const;
const gc = (globalThis as { gc?: () => void }).gc;

interface Row {
  lap: number;
  region: string;
  playHours: number;
  heapMb: number;
  alive: number;
  rawKb: number;
  gzKb: number;
  reasons: string[];
}

const stoneOf = (region: string): { x: number; y: number } => {
  const w = WAYSTONES[region]?.find((s) => !s.built);
  if (!w) throw new Error(`soak: no Waystone in ${region}`);
  return { x: w.x, y: w.y + 1 };
};

/** A few in-game hours of the plain loop: gather, cook, sprint, fight, then let time pass. */
async function play(r: Run, hours: number): Promise<string[]> {
  const reasons: string[] = [];
  const end = r.s.tick + hours * HOUR_TICKS;
  let n = 0;
  while (r.s.tick < end) {
    switch (n++ % 5) {
      case 0:
        r.gather(25, 30, true);
        break;
      case 1:
        r.cook(['item.sunwort', 'item.dewmint']);
        break;
      case 2:
        r.sprint(60);
        break;
      case 3:
        if (r.hp > 40) r.fight(n % 2 ? MOSSLING : BOAR, { maxTicks: 40 * TPS });
        r.recover();
        break;
      default:
        r.run(30 * TPS, { type: 'move', dir: null });
    }
    if (r.dead) r.recover();
    if (r.s.tick - (r.snapshots.at(-1)?.tick ?? 0) >= HOUR_TICKS) {
      await r.save();
      const got = r.snapshots.at(-1)!.loaded;
      const v = validateSave(got.plain, { chain: got.report.chain });
      for (const x of v.reasons) reasons.push(`${x.code}: ${x.detail}`);
      // The harness keeps every snapshot it loads; the soak needs only the last, so the memory
      // measured is the game's and not the harness's.
      r.snapshots.splice(0, r.snapshots.length - 1);
    }
  }
  return reasons;
}

async function main(): Promise<void> {
  const r = new Run(808);
  r.s.region = 'dawnmeadow';
  r.s.place = 'dawnmeadow';
  r.getAxe();
  r.s.boats.owned.skiff = newBoat('skiff');
  const rows: Row[] = [];
  for (let lap = 1; lap <= LAPS; lap++) {
    const reasons: string[] = [];
    for (const region of ORDER) {
      if (region === 'whisperwood' && placeOf(r.s) === 'saltreach') {
        // By boat: out past the west sea edge to the cove, as the sea system crosses.
        const cove = DOCK_BY_ID[SEA_CROSSING.to]!;
        crossRegion(r.s, 'whisperwood', cove, { tier: 'skiff', berth: cove.id });
      } else if (placeOf(r.s) !== region) {
        crossRegion(r.s, region, stoneOf(region));
      }
      reasons.push(...(await play(r, HOURS_PER_REGION)));
      // Sail the skiff back on the next lap from wherever it lies: it goes home on the next trip.
    }
    r.tick({ type: 'move', dir: E });
    r.tick({ type: 'move', dir: null });
    await r.save();
    r.snapshots.splice(0, r.snapshots.length - 1);
    gc?.();
    const raw = serializeState(r.s);
    rows.push({
      lap,
      region: placeOf(r.s),
      playHours: Math.round((r.s.tick / TPS / 3600) * 100) / 100,
      heapMb: Math.round((process.memoryUsage().heapUsed / 1048576) * 10) / 10,
      alive: r.s.entities.alive.filter(Boolean).length,
      rawKb: Math.round(raw.length / 102.4) / 10,
      gzKb: Math.round(gzipSync(raw).length / 102.4) / 10,
      reasons: [...new Set(reasons)],
    });
    console.log(JSON.stringify(rows.at(-1)));
  }
  const first = rows[0]!;
  const last = rows.at(-1)!;
  const perHour = (last.gzKb - first.gzKb) / Math.max(0.01, last.playHours - first.playHours);
  const at200 = Math.round(last.gzKb + perHour * (200 - last.playHours));
  const growth = Math.round((last.heapMb - rows[1]!.heapMb) * 10) / 10;
  const flags = rows.flatMap((x) => x.reasons);
  const cs = tally(r.s, r.me, TALLIES);
  const lines = [
    '# Whole-world soak (POW-M9-11)',
    '',
    'Written by `node --expose-gc --import tsx tools/soak/index.ts`. Do not edit by hand.',
    '',
    `${LAPS} laps of all eight regions and the Undercroft (Whisperwood by boat from Saltreach), ${HOURS_PER_REGION} in-game hours of play in each. A save every in-game hour, loaded back and checked by the save validator.`,
    '',
    `**Validator:** ${flags.length === 0 ? 'no reason given on any save' : `${flags.length} reasons: ${[...new Set(flags)].join('; ')}`}.`,
    `**Memory:** ${growth >= 0 ? '+' : ''}${growth} MB from lap 2 to lap ${LAPS}${gc ? '' : ' (run without --expose-gc, so not collected first)'}.`,
    `**Save size:** ${last.gzKb} KB gzipped after ${last.playHours} hours of play, growing ${Math.round(perHour * 10) / 10} KB an hour: about ${at200} KB at 200 hours, against a budget of 500 KB.`,
    '',
    `**The Chronicle's tally after it:** ${wholePct(cs)}% (${cs.map((c) => `${c.id} ${c.have} of ${c.total}`).join(', ')}). The rest is out of the bot's reach by what it can do, and \`reports/audit-100.md\` shows that each of it can be had.`,
    '',
    'The bot plays in a small field in each region, so its map, its changes to the world and its journal stay small. A player who does everything saves more than this (`tests/sim/fullSave.test.ts` measures that save); the figure shows that nothing in the save grows on its own with time, region changes or the crowd.',
    '',
    '| Lap | Ends in | Play hours | Heap MB | Live entities | Save KB | Gzipped KB |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...rows.map(
      (x) =>
        `| ${x.lap} | ${x.region} | ${x.playHours} | ${x.heapMb} | ${x.alive} | ${x.rawKb} | ${x.gzKb} |`,
    ),
    '',
  ];
  console.log(lines.join('\n'));
  if (!process.argv.includes('--no-write')) writeFileSync('reports/soak.md', lines.join('\n'));
}

void main();
