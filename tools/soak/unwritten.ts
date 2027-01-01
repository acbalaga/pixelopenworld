/**
 * The soak out in the Unwritten (POW-M11-10). Somebody goes outward from a way out, from place to place for
 * hours, with the ground made ahead of them and let go behind. They open what a place has and touch what
 * Waystones they meet. Every in-game hour it is saved, loaded back and checked by the save validator.
 *
 * It reports memory after a full collection, what is alive, the save's size raw and gzipped, how long a tick
 * took, and any reason the validator gave. The save size is carried to 200 hours of play
 * out there, against the 500 KB budget (tech/04).
 *
 * Run with `node --expose-gc --import tsx tools/soak/unwritten.ts [--hours N] [--no-write]`.
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { FAR } from '../../src/content/balance/unwritten';
import { FAR_WAYS, farLanding } from '../../src/content/world/unwritten/ways';
import { validateSave } from '../../src/save/integrity';
import { getComp, query } from '../../src/sim/kernel/entities';
import { deserializeState, serializeState } from '../../src/sim/state';
import type { TileWorld } from '../../src/sim/world/world';
import { siteOf } from '../../src/sim/world/far/places';
import { FarBot } from '../../tests/support/farBot';
import { plainFor, T0 } from '../../tests/support/saves';
import '../../tests/support/content';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const HOURS = Number(arg('--hours') ?? 30);
/** An in-game hour is 120 real seconds. */
const HOUR_TICKS = 120 * 30;
/** What the streamer keeps round a player, chunks each way. */
const KEEP = 4;
/** A place every two minutes, for 200 hours of play. */
const PLACES_200 = 6000;
const T = 32;
/** What can be opened or read: chests, packs, stones and the like. */
const OPENS = /far_(chest|hoard|pack|stone|lamp)/;
const gc = (globalThis as { gc?: () => void }).gc;
const r1 = (n: number): number => Math.round(n * 10) / 10;

interface Row {
  hour: number;
  out: number;
  heapMb: number;
  alive: number;
  chunks: number;
  rawKb: number;
  gzKb: number;
  tickMs: number;
}

/** The block a tile is in. */
const blockAt = (v: number, from: number): number => Math.floor((Math.floor(v / T) - from) / 3);

/** Lets go of the ground that is far off, as the streamer does. `made` is every chunk now held. */
function letGo(bot: FarBot, made: Set<string>): void {
  const [cx, cy] = [Math.floor(bot.tile.x / T), Math.floor(bot.tile.y / T)];
  for (const key of made) {
    const [x, y] = key.split(',').map(Number) as [number, number];
    if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= KEEP) continue;
    (bot.s.world as TileWorld).remove(x, y);
    made.delete(key);
  }
}

/** How big each part of a save is, KB, with what stands in the world by its kind. */
function parts(raw: string): Record<string, number> {
  const s = JSON.parse(raw) as Record<string, unknown> & {
    entities: { comps: Record<string, unknown> };
  };
  const { entities, ...rest } = s;
  const { comps, ...ids } = entities;
  const all = { ...rest, ids, ...comps };
  return Object.fromEntries(
    Object.entries(all).map(([k, v]) => [k, (JSON.stringify(v) ?? '').length / 1024]),
  );
}

/** Opens whatever here can be walked up to and opened. */
function openAll(bot: FarBot): void {
  const kinds = new Set<string>();
  for (const id of query(bot.s.entities, 'fixture', 'pos')) {
    const kind = getComp(bot.s.entities, id, 'fixture')!.kind;
    if (OPENS.test(kind)) kinds.add(kind);
  }
  for (const kind of kinds)
    try {
      bot.use(kind);
    } catch {
      // Behind water, or shut in a room: the walker passes it by.
    }
}

function main(): void {
  const start = farLanding(FAR_WAYS[0]!);
  const bot = new FarBot(start);
  const [bx, by] = [blockAt(start.x, FAR.footprint.x), blockAt(start.y, FAR.footprint.y)];
  const made = new Set<string>();
  const world = bot.s.world as TileWorld;
  const set = world.set.bind(world);
  world.set = (c) => {
    made.add(`${c.cx},${c.cy}`);
    set(c);
  };
  const sizes: Record<string, number>[] = [];
  const rows: Row[] = [];
  const reasons = new Set<string>();
  let places = 0;
  let ms = 0;
  let ticks = 0;
  let n = 0;
  let next = bot.s.tick + HOUR_TICKS;
  // Out in a widening sweep: a place at a time, each beside the last, so the ground is always new.
  while (rows.length < HOURS) {
    const a = n * 0.05;
    const reach = 2 + n * 0.25;
    const site = siteOf(bx + Math.round(Math.cos(a) * reach), by + Math.round(Math.sin(a) * reach));
    n++;
    if (!site) continue;
    places++;
    bot.move({ x: site.x, y: site.y });
    const pools = getComp(bot.s.entities, bot.me, 'pools')!;
    pools.hp = pools.hpMax;
    openAll(bot);
    const t0 = performance.now();
    const from = bot.s.tick;
    bot.wait(600);
    ms += performance.now() - t0;
    ticks += bot.s.tick - from;
    letGo(bot, made);
    if (bot.s.tick < next) continue;
    next = bot.s.tick + HOUR_TICKS;
    const plain = plainFor(bot.s, { createdAt: T0 + (bot.s.tick / 30) * 1000 });
    for (const x of validateSave(plain).reasons) reasons.add(`${x.code}: ${x.detail}`);
    const raw = serializeState(bot.s);
    if (serializeState(deserializeState(raw)) !== raw) reasons.add('the save read back differs');
    sizes.push(parts(raw));
    gc?.();
    rows.push({
      hour: rows.length + 1,
      out: bot.s.far?.furthest ?? 0,
      heapMb: r1(process.memoryUsage().heapUsed / 1048576),
      alive: bot.s.entities.alive.filter(Boolean).length,
      chunks: (bot.s.world as TileWorld).size,
      rawKb: r1(raw.length / 1024),
      gzKb: r1(gzipSync(raw).length / 1024),
      tickMs: Math.round((ms / ticks) * 1000) / 1000,
    });
    [ms, ticks] = [0, 0];
    console.log(JSON.stringify(rows.at(-1)));
  }
  const [first, last] = [rows[Math.min(9, rows.length - 1)]!, rows.at(-1)!];
  // What is remembered of the land is all that goes on growing. The bag fills, and what stands round the
  // player comes and goes.
  const far = JSON.stringify(bot.s.far ?? {});
  const perPlace = gzipSync(far).length / places;
  const at200 = Math.round(last.gzKb + (perPlace * PLACES_200) / 1024);
  const grew = r1(last.heapMb - first.heapMb);
  const [was, is] = [sizes[first.hour - 1]!, sizes.at(-1)!];
  const grown = Object.entries(is)
    .map(([k, v]) => [k, r1(v - (was[k] ?? 0))] as const)
    .filter(([, v]) => v >= 0.5)
    .sort((a, b) => b[1] - a[1]);
  const lines = [
    '# Soak of the Unwritten (POW-M11-10)',
    '',
    'Written by `node --expose-gc --import tsx tools/soak/unwritten.ts`. Do not edit by hand.',
    '',
    `${HOURS} in-game hours out there, from place to place in a widening sweep: ${places} places, as far as ${Math.max(...rows.map((x) => x.out))} chunks from the Continent. A save every in-game hour, loaded back and checked by the save validator.`,
    '',
    `**Validator:** ${reasons.size === 0 ? 'no reason given on any save' : [...reasons].join('; ')}.`,
    `**Memory:** ${grew >= 0 ? '+' : ''}${grew} MB from hour ${first.hour} to hour ${last.hour}${gc ? '' : ' (run without --expose-gc, so not collected first)'}.`,
    `**Save size:** ${last.gzKb} KB gzipped after ${places} places. What grew from hour ${first.hour} on, before it is packed: ${grown.map(([k, v]) => `${k} ${v} KB`).join(', ') || 'nothing'}. Only what is remembered of the land goes on growing: ${Math.round(perPlace)} bytes a place, so ${PLACES_200} places (one every two minutes for 200 hours) would bring this save to ${at200} KB, against a budget of 500 KB.`,
    '',
    '| Hour | Chunks out | Heap MB | Live entities | Chunks held | Save KB | Gzipped KB | Tick ms |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows
      .filter((x) => x.hour === 1 || x.hour % 5 === 0)
      .map(
        (x) =>
          `| ${x.hour} | ${x.out} | ${x.heapMb} | ${x.alive} | ${x.chunks} | ${x.rawKb} | ${x.gzKb} | ${x.tickMs} |`,
      ),
    '',
  ];
  console.log(lines.join('\n'));
  if (!process.argv.includes('--no-write'))
    writeFileSync('reports/soak-unwritten.md', lines.join('\n'));
}

main();
