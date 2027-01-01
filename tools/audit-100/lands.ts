import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAP_BALANCE } from '../../src/content/balance/map';
import { spotOf, type LandTally, type Tallies } from '../../src/content/completion/types';
import { FISH } from '../../src/content/fishing/fish';
import { ITEMS } from '../../src/content/items';
import { FOE_ITEMS, TRAIL_ITEMS } from '../../src/content/items/unwritten';
import { FRAGMENTS, fragmentFixture } from '../../src/content/lore/fragments';
import { friendList, requestTable, threadList } from '../../src/content/registry';
import { INDEX_REGIONS, UNCOUNTED_REGIONS, indexedRegion } from '../../src/content/regionIndex';
import { dungeonOfRoom } from '../../src/content/world/dungeons';
import { FIXTURES } from '../../src/content/world/fixtures';
import { roomAt } from '../../src/content/world/rooms';
import { whereFrom } from '../../src/save/integrity/sources';
import { decodeChunk } from '../../src/sim/world/chunk';
import { CHUNK_TILES } from '../../src/sim/world/chunk';
import { DUNGEONS } from '../../tests/support/content';

const baked = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'baked', 'world');

export interface Placed {
  kind: string;
  tx: number;
  ty: number;
}

/** Everything the map of a land places, from its baked chunks. */
export function placedIn(region: string): Placed[] {
  const out: Placed[] = [];
  for (const name of readdirSync(join(baked, region))) {
    const m = /^chunk-(\d+)-(\d+)\.bin$/.exec(name);
    if (!m) continue;
    const c = decodeChunk(new Uint8Array(readFileSync(join(baked, region, name))));
    for (const o of c.objects)
      out.push({
        kind: o.kind,
        tx: Number(m[1]) * CHUNK_TILES + o.x,
        ty: Number(m[2]) * CHUNK_TILES + o.y,
      });
  }
  return out;
}

/** The chunks with ground that can be stood on, as rows of hex, a bit to a chunk, west first. */
function chunkRows(region: string): string[] {
  const { reachableBlocks } = JSON.parse(
    readFileSync(join(baked, region, 'manifest.json'), 'utf8'),
  ) as { reachableBlocks: { fog: Record<string, string> } };
  const rows: number[] = [];
  for (const [key, bits] of Object.entries(reachableBlocks.fog)) {
    if (/^0*$/.test(bits)) continue;
    const [x, y] = key.split(',').map(Number) as [number, number];
    while (rows.length <= y) rows.push(0);
    rows[y]! |= 1 << x;
  }
  return rows.map((r) => r.toString(16));
}

const bare = (prefix: string, ids: readonly string[]): string[] =>
  ids.map((id) => (id.startsWith(prefix) ? id.slice(prefix.length) : id));

/** Where an item may come from and still count: anything a player can do again, or meets on the way. */
const APART = new Set(['singular', 'grant', 'start', 'buyback', 'mailGift']);

export function buildTallies(): Tallies {
  const requests = Object.values(requestTable());
  const lands = INDEX_REGIONS.filter((r) => !UNCOUNTED_REGIONS.has(r.id)).map(
    ({ id: region }): LandTally => {
      const placed = placedIn(region);
      const chests = new Map<string, number[]>();
      for (const o of placed) {
        const def = FIXTURES[o.kind];
        if (def?.type !== 'chest') continue;
        const room = roomAt(o.tx, o.ty, region);
        const dungeon = room ? dungeonOfRoom(room.id) : null;
        if (dungeon)
          (chests.get(dungeon) ?? chests.set(dungeon, []).get(dungeon)!).push(spotOf(o.tx, o.ty));
      }
      return {
        region,
        chunks: chunkRows(region),
        requests: bare(
          'request.',
          requests.filter((r) => r.region === region && !r.thread).map((r) => r.id),
        ),
        threads: threadList()
          .map((t) => requests.filter((r) => r.thread === t.id && r.region === region))
          .filter((l) => l.length > 0)
          .map((l) =>
            bare(
              'request.',
              l.map((r) => r.id),
            ),
          ),
        dungeons: Object.values(DUNGEONS)
          .filter((d) => d.region === region)
          .map((d) => ({
            ...(d.boss ? { boss: d.boss } : {}),
            chests: (chests.get(d.id) ?? []).sort((a, b) => a - b),
          })),
        people: bare(
          'npc.',
          friendList()
            .filter((f) => indexedRegion('npc', f.npc) === region)
            .map((f) => f.npc),
        ),
        halls: placed
          .filter((o) => FIXTURES[o.kind]?.type === 'guildHall')
          .map((o) => [
            Math.floor(o.tx / MAP_BALANCE.blockTiles),
            Math.floor(o.ty / MAP_BALANCE.blockTiles),
          ]),
        lore: FRAGMENTS.filter((f) => placed.some((o) => o.kind === fragmentFixture(f.id))).map(
          (f) => f.id,
        ),
      };
    },
  );
  // Beyond the tally, as everything of the Unwritten is, and the sample dungeon's key, which no land has.
  const left = new Set<string>([
    ...FISH.filter((f) => f.legend).map((f) => f.item),
    'item.old_key',
    ...[...TRAIL_ITEMS, ...FOE_ITEMS].map((i) => i.id),
  ]);
  const apart = Object.keys(ITEMS).filter(
    (id) => left.has(id) || whereFrom(id).every((s) => APART.has(s)),
  );
  return { lands, apart: bare('item.', apart) };
}

/** The lists as the module the game reads. Every list is one string of words, which packs far smaller. */
export function talliesSource(t: Tallies): string {
  const words = (l: readonly (string | number)[]): string => `'${l.join(' ')}'`;
  const land = (l: LandTally): string => `  land(
    '${l.region}',
    ${words(l.chunks)},
    ${words(l.requests)},
    ${words(l.threads.map((s) => s.join('+')))},
    ${words(l.dungeons.map((d) => `${d.boss?.slice('boss.'.length) ?? ''}:${d.chests.join('+')}`))},
    ${words(l.people)},
    ${words(l.halls.map((h) => h.join('+')))},
    ${words(l.lore)},
  ),`;
  return `import type { LandTally, Tallies } from '../completion/types';

// Written by \`npx tsx tools/audit-100/index.ts --write\` from the packs and the baked maps. Do not edit:
// \`tests/unit/audit100.test.ts\` holds it to both.

const list = (s: string): string[] => (s === '' ? [] : s.split(' '));

function land(
  region: string,
  chunks: string,
  requests: string,
  threads: string,
  dungeons: string,
  people: string,
  halls: string,
  lore: string,
): LandTally {
  return {
    region,
    chunks: list(chunks),
    requests: list(requests),
    threads: list(threads).map((t) => t.split('+')),
    dungeons: list(dungeons).map((d) => {
      const [boss, chests] = d.split(':') as [string, string];
      return {
        ...(boss ? { boss: \`boss.\${boss}\` } : {}),
        chests: chests === '' ? [] : chests.split('+').map(Number),
      };
    }),
    people: list(people),
    halls: list(halls).map((h) => h.split('+').map(Number) as [number, number]),
    lore: list(lore),
  };
}

export const TALLIES: Tallies = {
  apart: list(
    ${words(t.apart)},
  ),
  lands: [
${t.lands.map(land).join('\n')}
  ],
};
`;
}
