import { NPCS, REQUESTS, CREATURES } from './content';
import { honestState } from './saves';
import { DEEDS } from '../../src/content/paths/deeds';
import { PATHS } from '../../src/content/paths';
import { FISH } from '../../src/content/fishing/fish';
import { INDEX_REGIONS } from '../../src/content/regionIndex';
import { RECIPES } from '../../src/content/items/recipes';
import { SINGULARS } from '../../src/content/singulars';
import { SKILLS, TRIALS, trialKey } from '../../src/content/skills';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { WAYSTONES } from '../../src/content/world/waystones';
import { learnedFlag } from '../../src/sim/combat/knowledge';
import type { SimState } from '../../src/sim/state';
import { FULL_CHUNK } from '../../src/sim/world/fog';

import { tileOfSpot } from '../../src/content/completion/types';
import { ITEMS } from '../../src/content/items';
import { TALLIES } from '../../src/content/late/lands';
import { FRAGMENTS } from '../../src/content/lore/fragments';
import { PLACES } from '../../src/content/lore/theory';
import { INDEX_BOSSES } from '../../src/content/regionIndex';
import { loreFor } from '../../src/sim/lore';
import { BOSS_CLEARED } from '../../src/sim/systems/dungeon';
import { chunkKeyOfTile, objectKey } from '../../src/sim/world/deltas';

/**
 * The state of somebody who has done everything the game holds (POW-M9-11, POW-M10-10): what the tally
 * counts, and what lies beyond it.
 */
export function wholeState(): { s: SimState; me: number } {
  const s = honestState();
  const me = Number(Object.keys(s.entities.comps.avatar)[0]);
  const regions = INDEX_REGIONS.map((r) => r.id).filter((r) => r !== 'slice');

  // Every land walked, and something taken or opened in every chunk of it (12 x 12 to a land).
  s.elsewhere = {};
  s.visited = regions.slice(1);
  for (const r of regions) {
    const fog = (s.map.fog[r] = {} as Record<string, string>);
    const deltas = (s.elsewhere[r] = {} as NonNullable<typeof s.elsewhere>[string]);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 13; x++) {
        fog[`${x},${y}`] = FULL_CHUNK;
        const objects: Record<string, object> = {};
        for (let i = 0; i < 24; i++)
          objects[`node.thing_${i % 7}@${(i * 11) % 32},${(i * 7) % 32}`] = {
            until: 100_000 + x * 977 + y * 31 + i * 7,
          };
        deltas[`${x},${y}`] = { objects } as never;
      }
    for (const w of WAYSTONES[r] ?? []) s.map.waystones.push(`${r}:${w.id}`);
  }

  const sk = s.entities.comps.skills[me]!;
  for (const id of Object.keys(SKILLS)) {
    sk.points[id] = 100;
    if (!sk.awake.includes(id)) sk.awake.push(id);
  }
  sk.passed = Object.values(TRIALS).map((t) => trialKey(t.skill, t.threshold));
  for (const r of Object.values(RECIPES)) sk.seen.push(`skill.cooking:craft:${r.id}`);
  for (const c of Object.keys(CREATURES)) sk.seen.push(`skill.blades:kill:${c}`);

  const j = s.entities.comps.journal[me]!;
  j.flags.push(...Object.keys(TECHNIQUES).map(learnedFlag));
  for (const q of Object.keys(REQUESTS)) {
    j.requests[q] = { ...Object.values(j.requests)[0]!, state: 'done' };
    j.flags.push(`done.${q}`);
  }
  for (const c of Object.keys(CREATURES)) {
    j.bestiary[c] = { seen: ['skittish', 'bold'] } as never;
    s.ledger.kills[c] = 1234;
  }
  for (const g of Object.keys(SINGULARS)) j.singulars[g] = { step: 9, done: true } as never;

  s.entities.comps.inventory[me]!.recipes = Object.keys(RECIPES);
  for (const r of Object.keys(RECIPES)) s.ledger.crafts[r] = 321;
  for (const n of Object.keys(NPCS)) {
    s.friends.points[n] = 1000;
    s.friends.talked[n] = 400;
    s.friends.gifted[n] = 400;
    for (let h = 1; h <= 5; h++) s.friends.fired.push(`${n}:${h}`);
  }
  for (const f of FISH) s.fishing.records[f.item] = { n: 55, best: 60 } as never;
  const d = s.entities.comps.deeds[me]!;
  for (const x of Object.values(DEEDS))
    if (x.kind === 'distinct' || x.store === 'distinct')
      d.distinct[x.id] = Array.from({ length: 200 }, (_, i) => `recipe.some_long_name_${i}`);
    else d.counts[x.id] = 123_456;
  s.entities.comps.paths[me]!.earned = Object.keys(PATHS);

  // What the tally asks for: everything made or found once, every chest open, every keeper beaten.
  for (const id of Object.keys(ITEMS)) (s.ledger.itemsMade.loot ??= {})[id] = 1;
  for (const b of INDEX_BOSSES) {
    j.flags.push(`${BOSS_CLEARED}${b.id}`);
    s.ledger.kills[b.id] = 1;
  }
  for (const l of TALLIES.lands) {
    const deltas = l.region === s.region ? s.deltas : s.elsewhere[l.region]!;
    for (const spot of l.dungeons.flatMap((d) => d.chests)) {
      const [tx, ty] = tileOfSpot(spot);
      (deltas[chunkKeyOfTile(tx, ty)] ??= { objects: {} }).objects[
        objectKey('fixture.chest', tx, ty)
      ] = { fixture: { kind: 'fixture.chest', open: true } };
    }
  }
  const lore = loreFor(s);
  lore.found = FRAGMENTS.map((f, i) => ({ id: f.id, day: i }));
  lore.opened = Array.from({ length: PLACES }, (_, i) => i + 1);
  lore.been = [...lore.opened];
  return { s, me };
}
