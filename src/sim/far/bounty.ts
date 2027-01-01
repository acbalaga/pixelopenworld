import { FAR, FAR_BOUNTY as B } from '../../content/balance/unwritten';
import type { RequestDef } from '../../content/requests/types';
import { creatureName } from '../../content/regionIndex';
import { MAP_STRINGS } from '../../content/strings/map';
import { REQUEST_BALANCE as RB } from '../../content/balance/requests';
import { REQUEST_STRINGS as T } from '../../content/strings/requests';
import { FAR_LIFE_OF, FAR_TIER_OF } from '../../content/world/unwritten/life';
import { FAR_LANDS } from '../../content/world/unwritten/lands';
import { FAR_TWISTS, FAR_TWIST_IDS } from '../../content/world/unwritten/twists';
import { UNWRITTEN } from '../../content/world/unwritten/region';
import type { SimState } from '../state';
import { attunedIn } from '../systems/waystones';
import { stoneIn, stoneName } from '../waystoneAt';
import { farChunk } from '../world/far';
import { LANDINGS } from '../world/far/edge';
import { oddIn } from '../world/far/odd';
import { outpostIn } from '../world/far/outposts';
import {
  ashore,
  farDistance,
  farTier,
  landAt,
  nearLanding,
  trackAt,
  wallAt,
} from '../world/far/place';
import { eighth, siteIn } from '../world/far/places';
import { openGround } from '../world/far/spawns';
import { h32 } from '../world/fill/roll';

/**
 * Bounties (POW-M11-08, design/17, Reasons to go): at each dawn the three boards nearest the ways out each
 * ask for three creatures of the Unwritten: one not far past the edge, one where it is hard, one where it is
 * harder. Each is one creature with one twist, at one spot. The day and the board settle which, by a hash of
 * the save's own seed, so nothing else that is rolled is moved by them.
 */
const TWISTS = FAR_TWIST_IDS.filter((t) => t !== 'paired');
const SALT = 501;

export function bountiesOf(state: SimState, board: string, day: number): RequestDef[] {
  const way = LANDINGS.find((l) => l.way.id === B.boards[board]);
  if (!way) return [];
  return B.reach.flatMap((reach, k) => {
    const ask = (n: number, of: number): number =>
      h32((state.seed + FAR.seed + k * 7919) | 0, day * 64 + LANDINGS.indexOf(way), n, SALT) % of;
    const at = spotFor(way, reach, ask);
    const title = at && nameFor(at, ask);
    if (!at || !title) return [];
    const from = nearestKnown(state, way, at);
    const tier = farTier(Math.floor(at.x / 32), Math.floor(at.y / 32));
    const def: RequestDef = {
      id: `bounty.${board}.${day}.${k}`,
      giver: { board },
      kind: 'bounty',
      region: RB.boards[board] ?? RB.homeRegion,
      titleKey: 'request.bounty.title',
      askKey: 'request.bounty.ask',
      vars: {
        what: title.what,
        n: Math.max(1, Math.round(from.far / B.round)) * B.round,
        dir: MAP_STRINGS.dirs[from.dir]!,
        from: from.name,
        land: FAR_LANDS[landAt(at.x, at.y)].name,
        tier,
      },
      solutions: [
        {
          id: 'way',
          labelKey: 'request.bounty.way',
          steps: [{ kind: 'defeat', creature: title.creature, twist: title.twist, count: 1 }],
        },
      ],
      reward: { coin: B.coin[tier] ?? 0, items: [], renown: B.renown },
      hunt: { ...at, tier },
      estMinutes: 8 + k * 6,
    };
    return [def];
  });
}

interface Spot {
  x: number;
  y: number;
}
type Ask = (n: number, of: number) => number;

/** Open ground where nothing else is, so far out and not too far to either side of the way. */
function spotFor(
  l: (typeof LANDINGS)[number],
  [lo, hi]: readonly [number, number],
  ask: Ask,
): Spot | null {
  const { dir } = l.way;
  for (let t = 0; t < B.tries; t++) {
    const out = lo + ask(t * 40, hi - lo);
    const along = ask(t * 40 + 1, 2 * out + 1) - out;
    const cx = Math.floor(l.x / 32) + dir.x * out + (dir.x === 0 ? along : 0);
    const cy = Math.floor(l.y / 32) + dir.y * out + (dir.y === 0 ? along : 0);
    const [mx, my] = [cx * 32 + 16, cy * 32 + 16];
    const d = farDistance(cx, cy);
    if (d < lo || d >= hi || wallAt(mx, my) || ashore(mx, my) < 40) continue;
    if (
      siteIn(cx, cy) ||
      oddIn(cx, cy) ||
      outpostIn(cx, cy) ||
      trackAt(mx, my, 20) ||
      nearLanding(mx, my, 40)
    )
      continue;
    const c = farChunk(cx, cy);
    for (let k = 0; k < 16; k++) {
      const [x, y] = [6 + ask(t * 40 + 2 + 2 * k, 20), 6 + ask(t * 40 + 3 + 2 * k, 20)];
      if (!openGround(c, x, y)) continue;
      if (c.objects.some((o) => Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) < 5)) continue;
      return { x: cx * 32 + x, y: cy * 32 + y };
    }
  }
  return null;
}

/** What is wanted: one of the land's, as hard as the land or easier, whose whole name fits a title. */
function nameFor(at: Spot, ask: Ask): { creature: string; twist: string; what: string } | null {
  const tier = farTier(Math.floor(at.x / 32), Math.floor(at.y / 32));
  const list = FAR_LIFE_OF[landAt(at.x, at.y)].met
    .filter((c) => (FAR_TIER_OF[c] ?? 9) <= tier)
    .flatMap((creature) =>
      TWISTS.map((twist) => {
        const what = `${FAR_TWISTS[twist].name} ${creatureName(creature) ?? ''}`;
        return { creature, twist, what };
      }),
    )
    .filter((c) => c.what.length <= RB.titleMax);
  return list[ask(5000, Math.max(1, list.length))] ?? null;
}

/** What its place is told from: the nearest Waystone the player has mended out there, or the way out. */
function nearestKnown(
  state: SimState,
  l: (typeof LANDINGS)[number],
  at: Spot,
): { name: string; far: number; dir: number } {
  const off = (p: Spot): number => Math.max(Math.abs(p.x - at.x), Math.abs(p.y - at.y));
  const stones = attunedIn(state, UNWRITTEN)
    .flatMap((id) => {
      const s = stoneIn(UNWRITTEN, id);
      const name = stoneName(UNWRITTEN, id);
      return s && name ? [{ x: s.x, y: s.y, name }] : [];
    })
    .filter((s) => off(s) <= B.fromStone * 32)
    .sort((a, b) => off(a) - off(b));
  const p = stones[0] ?? { x: l.x, y: l.y, name: T[`request.bounty.from.${l.way.id}`]! };
  return { name: p.name, far: off(p), dir: eighth(at.x - p.x, at.y - p.y) };
}
