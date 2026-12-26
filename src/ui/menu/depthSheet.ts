/**
 * A depth of the Undercroft on the map (POW-M9-09): which one it is, how many of its lamps are lit, and
 * where the lit ones hang, with the stairs and the lift in the rooms entered so far. With a Cellar Cat along, the
 * lamps still to light in those rooms show too. No DOM.
 */
import { derived } from '../../content/registry';
import { fill } from '../../content/strings/skills';
import { MAP_STRINGS as S } from '../../content/strings/map';
import { builtDungeonsOf } from '../../content/world/dungeons/loaded';
import { FIXTURES } from '../../content/world/fixtures';
import { INDEX_REGIONS } from '../../content/regionIndex';
import { UNDERCROFT } from '../../content/world/undercroftStairs';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';
import type { MineSheet } from './mineSheet';

interface Spot {
  x: number;
  y: number;
}
interface Depth {
  lamps: (Spot & { flag: string })[];
  ways: (Spot & { kind: 'ladder' | 'lift'; text: string })[];
}

const depths = derived(() => new Map<string, Depth>());

function depthOf(id: string): Depth | undefined {
  const known = depths().get(id);
  if (known) return known;
  const all = builtDungeonsOf(UNDERCROFT);
  const n = all.findIndex((d) => d.spec.id === id);
  const d = all[n];
  if (!d) return undefined;
  const out: Depth = { lamps: [], ways: [] };
  for (const r of d.spec.rooms) {
    const keys = { ...d.spec.keys, ...r.keys };
    r.map?.forEach((row, y) =>
      [...row].forEach((c, x) => {
        const def = FIXTURES[keys[c] ?? ''];
        if (def?.ring && def.setsFlag)
          out.lamps.push({ ...d.regionTile(r.id, { x, y }), flag: def.setsFlag });
      }),
    );
    for (const o of r.objects ?? []) {
      const to = FIXTURES[o.kind]?.cross?.region;
      const name = INDEX_REGIONS.find((q) => q.id === to)?.name;
      if (name)
        out.ways.push({
          ...d.regionTile(r.id, o),
          kind: 'ladder',
          text: fill(S.stairUp, { region: name }),
        });
    }
  }
  const next = all[n + 1]?.spec.mouth.at;
  if (next) out.ways.push({ ...next, kind: 'ladder', text: S.stairDown });
  const lift = d.spec.doors?.find((o) => o.kind.endsWith('_lift'));
  if (lift) out.ways.push({ ...d.regionTile(lift.room, lift.tile), kind: 'lift', text: S.lift });
  depths().set(id, out);
  return out;
}

/** Whether a Cellar Cat is out with the player: it knows where the lamps are. */
const catAlong = (state: SimState): boolean =>
  state.taming.owned.some(
    (c) =>
      c.kind === 'creature.cellar_cat' &&
      (c.id === state.taming.active || c.id === state.taming.second),
  );

/** A sheet of the Undercroft with its lamps and stairs on it. Any other sheet as it is. */
export function withLamps(
  state: SimState,
  who: EntityId,
  sheet: MineSheet | null,
): MineSheet | null {
  if (!sheet || state.region !== UNDERCROFT) return sheet;
  const d = depthOf(sheet.mine);
  if (!d) return { ...sheet, label: S.shaftHall };
  const flags = getComp(state.entities, who, 'journal')?.flags ?? [];
  const cat = catAlong(state);
  const shown = (p: Spot): boolean =>
    sheet.rooms.some((r) => p.x >= r.x0 && p.x < r.x1 && p.y >= r.y0 && p.y < r.y1);
  const lit = d.lamps.filter((l) => flags.includes(l.flag)).length;
  return {
    ...sheet,
    label: `${sheet.label}. ${fill(S.lampsLit, { n: String(lit), of: String(d.lamps.length) })}`,
    ways: [...sheet.ways, ...d.ways.filter(shown).map((w) => ({ ...w, room: sheet.mine, to: 0 }))],
    lamps: d.lamps
      .filter(shown)
      .map((l) => ({ x: l.x, y: l.y, lit: flags.includes(l.flag) }))
      .filter((l) => l.lit || cat),
  };
}
