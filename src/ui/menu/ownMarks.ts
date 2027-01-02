import { HOMESTEAD as HS, type HomeKind } from '../../content/balance/housing';
import { CLAIM_STRINGS } from '../../content/strings/claims';
import { HOMESTEAD_STRINGS as S } from '../../content/strings/homestead';
import { MAP_STRINGS } from '../../content/strings/map';
import { CLAIMS, claimRegion } from '../../content/world/claims';
import { fill } from '../../shared/text';
import { footprint } from '../../sim/homestead';
import { sitesOf, type Rect } from '../../sim/sites';
import type { SimState } from '../../sim/state';

/** Something of the player's that stands on a map (POW-M12-35): a building, a bed of plots or a claim. */
export interface OwnMark {
  key: string;
  name: string;
  /** Its middle, in tiles. */
  x: number;
  y: number;
}

/** The ground a building takes, for the map's picture. `planned` is on the plan and does not stand yet. */
export interface OwnGround extends Rect {
  kind: HomeKind;
  planned?: boolean;
}

/** What a structure is called: a workshop by its station. */
export const structureName = (b: { kind: HomeKind; station?: string }): string =>
  (b.station && S.stations[b.station]) || S.kinds[b.kind];

export function ownGround(state: SimState, region: string): OwnGround[] {
  const here = sitesOf(state).filter((s) => s.region === region);
  return [
    ...here.flatMap((s) => s.built.map((b) => ({ kind: b.kind, ...footprint(b) }))),
    ...(state.homestead.plan ?? [])
      .filter((p) => here.some((s) => s.id === p.site))
      .map((p) => ({ kind: p.kind, planned: true, ...footprint(p) })),
  ];
}

/** How far apart plots stand and are still one bed, in tiles. */
const BED_GAP = 2;

/** Plots that stand together are one mark: a dozen names on a dozen plots cover the land. */
function beds(plots: readonly Rect[]): Rect[][] {
  const out: Rect[][] = [];
  for (const p of plots) {
    const near = out.filter((bed) =>
      bed.some(
        (q) =>
          p.x <= q.x + q.w + BED_GAP &&
          q.x <= p.x + p.w + BED_GAP &&
          p.y <= q.y + q.h + BED_GAP &&
          q.y <= p.y + p.h + BED_GAP,
      ),
    );
    const bed = [...near.flat(), p];
    for (const n of near) out.splice(out.indexOf(n), 1);
    out.push(bed);
  }
  return out;
}

const middle = (rs: readonly Rect[]): { x: number; y: number } => {
  const x0 = Math.min(...rs.map((r) => r.x));
  const y0 = Math.min(...rs.map((r) => r.y));
  const x1 = Math.max(...rs.map((r) => r.x + r.w));
  const y1 = Math.max(...rs.map((r) => r.y + r.h));
  return { x: Math.floor((x0 + x1 - 1) / 2), y: Math.floor((y0 + y1 - 1) / 2) };
};

/**
 * Everything of the player's in a region, by name. The Waystone is not here: the map has a kind of its own
 * for stones. `seen` says whether a tile's ground is uncovered, for the claims still for sale.
 */
export function ownMarks(
  state: SimState,
  region: string,
  seen: (x: number, y: number) => boolean,
): OwnMark[] {
  const out: OwnMark[] = [];
  for (const s of sitesOf(state)) {
    if (s.region !== region) continue;
    for (const b of s.built)
      if (b.kind !== 'plot' && b.kind !== 'waystone')
        out.push({ key: `own.${b.id}`, name: structureName(b), ...middle([footprint(b)]) });
    for (const [i, bed] of beds(s.built.filter((b) => b.kind === 'plot').map(footprint)).entries())
      out.push({
        key: `own.${s.id}.bed.${i}`,
        name: bed.length === 1 ? S.kinds.plot : fill(MAP_STRINGS.ownPlots, { n: bed.length }),
        ...middle(bed),
      });
  }
  for (const c of Object.values(CLAIMS)) {
    if (claimRegion(c) !== region) continue;
    const mine = !!state.automation.claims[c.id];
    if (!mine && !seen(...c.at)) continue;
    const name = CLAIM_STRINGS[c.name] ?? c.id;
    out.push({
      key: `own.claim.${c.id}`,
      name: fill(mine ? MAP_STRINGS.ownClaim : MAP_STRINGS.claimForSale, { name }),
      x: c.at[0],
      y: c.at[1],
    });
  }
  return out;
}

/** The homestead's own Waystone, once it is built. */
export const homeStone = (state: SimState): { x: number; y: number } | null =>
  state.homestead.built.some((b) => b.kind === 'waystone') ? HS.waystoneAt : null;
