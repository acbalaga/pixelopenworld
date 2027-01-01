/**
 * Writes the ways Travelers walk (POW-M12-16, `npm run crowd-ways`): for each land, open ground round
 * its waysides, and the roads and tracks between the places its crowd uses, from the baked map. With
 * `--check`, fails when what is committed is not what the map gives.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { REGION_CROWD } from '../../src/content/balance/travelers';
import { inMirage } from '../../src/content/world/camps';
import { bends, cost, nearestOpen, spread, type Ground, type Xy } from './find';
import { readGround } from './ground';
import { SITES } from './sites';

/** Places this near the hub's square are in the town: people walk to them from the square. */
const TOWN = 54;
/** The longest straight line between two bends, in tiles. */
const SPAN = 14;
/** A way of its own is kept when going round by others is this much longer. */
const DETOUR = 1.3;

type Spot = {
  rect: { x: number; y: number; w: number; h: number };
  slots: readonly Xy[];
  focus?: Xy;
};

/** Six open tiles round a fire, two away first, that a walker steps between. */
function wayside(g: Ground, [x, y]: Xy): Spot {
  const at = nearestOpen(g, x, y + 1, 3)!;
  const fire = cost(g, x, y) === Infinity;
  const walk = spread(g, at, 30).dist;
  const near: { p: Xy; r: number }[] = [];
  for (let a = x - 3; a <= x + 3; a++)
    for (let b = y - 2; b <= y + 3; b++) {
      const r = Math.hypot(a - x, b - y);
      if ((fire && r < 1.5) || !walk.has(b * 4096 + a)) continue;
      if (g.taken.has(`${a},${b}`)) continue;
      near.push({ p: [a, b], r: Math.abs(r - 2) });
    }
  near.sort((p, q) => p.r - q.r || p.p[1] - q.p[1] || p.p[0] - q.p[0]);
  const slots: Xy[] = [];
  for (const gap of [2, 1.4, 1])
    for (const n of near)
      if (slots.length < 6 && slots.every((s) => Math.hypot(s[0] - n.p[0], s[1] - n.p[1]) >= gap))
        slots.push(n.p);
  return {
    rect: { x: x - 3, y: y - 3, w: 7, h: 7 },
    slots,
    ...(fire ? { focus: [x, y] as const } : {}),
  };
}

async function build(region: string): Promise<string> {
  const g = readGround(region);
  const mod = (await import(`../../src/content/regions/${region}/people/placeSpots`)) as {
    PLACE_SPOTS: Record<string, Spot>;
  };
  const sites = Object.fromEntries(
    Object.entries(SITES[region] ?? {}).map(([id, p]) => [id, wayside(g, p)]),
  );
  const spots: Record<string, Spot> = { ...mod.PLACE_SPOTS, ...sites };
  const rc = REGION_CROWD[region]!;
  const used = new Set<string>();
  const walk = (v: unknown): void => {
    if (typeof v === 'string') {
      if (spots[v]) used.add(v);
    } else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(rc);
  for (const id of Object.keys(sites)) used.add(id);
  const mid = (s: Spot): Xy => [s.rect.x + (s.rect.w >> 1), s.rect.y + (s.rect.h >> 1)];
  const hub = spots[rc.square]!;
  const nodes: { id: string; at: Xy }[] = [];
  for (const id of [rc.square, ...[...used].filter((u) => u !== rc.square).sort()]) {
    const s = spots[id]!;
    const far = Math.hypot(mid(s)[0] - mid(hub)[0], mid(s)[1] - mid(hub)[1]);
    if (id !== rc.square && far <= TOWN) continue;
    if (inMirage(region, mid(s)[0], mid(s)[1])) continue;
    const open = s.slots.find((p) => cost(g, p[0], p[1]) < Infinity);
    const at = open ?? nearestOpen(g, ...mid(s));
    if (at) nodes.push({ id, at });
  }
  const from = nodes.map((n) => spread(g, n.at));
  const key = (p: Xy): number => p[1] * 4096 + p[0];
  const pairs: { a: number; b: number; d: number }[] = [];
  nodes.forEach((_, a) =>
    nodes.forEach((n, b) => {
      const d = a < b ? from[a]!.dist.get(key(n.at)) : undefined;
      if (d !== undefined) pairs.push({ a, b, d });
    }),
  );
  pairs.sort((p, q) => p.d - q.d || p.a - q.a || p.b - q.b);
  const best = nodes.map((_, a) => nodes.map((__, b) => (a === b ? 0 : Infinity)));
  const ways: string[] = [];
  const lone = new Set(nodes.map((_, i) => i));
  for (const { a, b, d } of pairs) {
    if (best[a]![b]! <= d * DETOUR) continue;
    lone.delete(a);
    lone.delete(b);
    const line = bends(g, from[a]!.up, nodes[b]!.at, SPAN);
    ways.push(`  '${nodes[a]!.id} ${nodes[b]!.id} ${line.map((p) => p.join(',')).join(' ')}',`);
    for (let i = 0; i < nodes.length; i++)
      for (let j = 0; j < nodes.length; j++)
        best[i]![j] = Math.min(
          best[i]![j]!,
          best[i]![a]! + d + best[b]![j]!,
          best[i]![b]! + d + best[a]![j]!,
        );
  }
  const alone = [...lone].map((i) => nodes[i]!.id);
  console.log(
    `${region}: ${nodes.length} places, ${ways.length} ways${alone.length ? `, no way to ${alone.join(', ')}` : ''}`,
  );
  const spotLines = Object.entries(sites).map(
    ([id, s]) =>
      `  '${id}': {\n    rect: { x: ${s.rect.x}, y: ${s.rect.y}, w: ${s.rect.w}, h: ${s.rect.h} },\n` +
      `${s.focus ? `    focus: [${s.focus.join(', ')}],\n` : ''}    slots: [\n${s.slots.map((p) => `      [${p.join(', ')}],\n`).join('')}    ],\n  },`,
  );
  return (
    `import type { PlaceSpot } from '../../../people/placeTypes';\n\n` +
    `// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run \`npm run crowd-ways\` after the map changes.\n\n` +
    `/** Where Travelers stop out in the land, round a fire or a Waystone. */\n` +
    `export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {\n${spotLines.join('\n')}\n};\n\n` +
    `/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */\n` +
    `export const WAYS: readonly string[] = [\n${ways.join('\n')}\n];\n`
  );
}

const check = process.argv.includes('--check');
let stale = 0;
for (const region of Object.keys(SITES)) {
  const file = `src/content/regions/${region}/people/ways.ts`;
  const text = await build(region);
  if (existsSync(file) && readFileSync(file, 'utf8') === text) continue;
  if (check) {
    console.error(`${file} is not what the map gives: run npm run crowd-ways`);
    stale++;
  } else writeFileSync(file, text);
}
if (stale > 0) process.exit(1);
