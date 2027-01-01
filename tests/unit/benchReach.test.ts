import { describe, expect, it } from 'vitest';
import { FORGE_FLAG } from '../../src/content/balance/crown';
import { RECIPES, expand, ingredientKey } from '../../src/content/items/recipes';
import { STATIONS } from '../../src/content/items/stations';
import type { RecipeDef } from '../../src/content/items/types';
import { INDEX_REGIONS } from '../../src/content/regionIndex';
import { PIECES } from '../../src/content/furniture/pieces';
import { TRIALS } from '../../src/content/skills';
import { UI_STRINGS as S } from '../../src/content/strings/ui';
import { TILESET } from '../../src/content/world/tileset';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { landFor, pastBench, reachOf } from '../../src/sim/benchReach';
import { craftable, crafting, recipeAt, startCraft, stationOf } from '../../src/sim/crafting';
import { applyItemCommand, countItem, give, learnRecipe } from '../../src/sim/items';
import { workshopMakes } from '../../src/sim/automation/impls';
import { homeSite } from '../../src/sim/sites';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { farOf, recipeRows, tryOf } from '../../src/ui/menu/stationModel';
import { readFileSync, readdirSync } from 'node:fs';

const LANDS = INDEX_REGIONS.filter((r) => !['slice', 'undercroft', 'unwritten'].includes(r.id));
const ALL = Object.values(RECIPES);

/** The stations a land's baked map holds, with the kinds of recipe each serves. */
const manifest = (region: string): { grounds?: Record<string, string> } =>
  JSON.parse(readFileSync(`baked/world/${region}/manifest.json`, 'utf8')) as {
    grounds?: Record<string, string>;
  };
const kindsIn = (region: string): Set<string> =>
  new Set(
    Object.keys(manifest(region).grounds ?? {}).flatMap((k) => [...(STATIONS[k]?.serves ?? [])]),
  );
const HERE = new Map(LANDS.map((r) => [r.id, kindsIn(r.id)]));
const made = (region: string, r: RecipeDef): boolean =>
  !pastBench(region, r) && HERE.get(region)!.has(r.station);

/** An avatar in front of a station of a land, with nothing else about. */
function at(region: string, kind: string): { s: SimState; me: number } {
  const s = createDemoState(7, 0, 'slice');
  const p = feetAt(20, 20);
  const me = createAvatar(s, p.x, p.y);
  spawnFixture(s, kind, 20, 21);
  s.entities.comps.avatar[me]!.facing = 4;
  s.region = region;
  // What a bench can make is the matter here, so every recipe is learned.
  for (const r of ALL) learnRecipe(s, me, r.id);
  return { s, me };
}

describe('what a land can make (POW-M9-23)', () => {
  it('is two tiers above the land, and everything at the end of the map', () => {
    expect(LANDS.map((r) => reachOf(r.id))).toEqual([3, 4, 5, 6, 7, 8, 9, 10]);
    expect(ALL.filter((r) => pastBench('crown', r))).toEqual([]);
  });

  it('leaves no recipe without a station, in the land it names', () => {
    for (const r of ALL) expect(made(landFor(r), r), `${r.id} in ${landFor(r)}`).toBe(true);
  });

  it('makes every recipe of the game in the Crown, and with no two alike at one station', () => {
    expect(ALL.filter((r) => !made('crown', r)).map((r) => r.id)).toEqual([]);
    for (const def of Object.values(STATIONS)) {
      const keys = ALL.filter((r) => def.serves.includes(r.station)).map((r) =>
        ingredientKey(expand(r.ingredients)),
      );
      expect(new Set(keys).size, def.kind).toBe(keys.length);
    }
  });

  it('makes everything within its reach in every land with a town', () => {
    for (const land of LANDS.slice(0, 7)) {
      const missing = ALL.filter((r) => !pastBench(land.id, r) && !made(land.id, r));
      // Froststeel and skysteel are worked only at their own forges.
      expect(
        missing.every((r) => STATIONS[r.station]!.lands),
        land.id,
      ).toBe(true);
    }
  });

  it('asks nothing of a Trial that its land cannot make', () => {
    let n = 0;
    for (const t of Object.values(TRIALS)) {
      if (t.objective.kind !== 'craft') continue;
      const r = RECIPES[t.objective.recipe]!;
      // The land whose Trials teach the skill's rank: nothing past the tier the rank belongs to.
      expect(LANDS.some((l) => made(l.id, r))).toBe(true);
      n++;
    }
    expect(n).toBeGreaterThan(20);
  });

  it('refuses a recipe past the bench, and takes nothing for it', () => {
    const r = ALL.find((x) => x.station === 'fixture.anvil' && x.tier === 4)!;
    const { s, me } = at('dawnmeadow', 'fixture.anvil');
    expect(stationOf(s, me)?.kind).toBe('fixture.anvil');
    for (const i of r.ingredients) give(s, me, i.item, i.qty, 'start');
    s.events.list.length = 0;
    applyItemCommand(s, me, { type: 'craft', items: expand(r.ingredients) });
    expect(crafting(s, me)).toBe(false);
    expect(s.events.list).toContainEqual({ type: 'denied', id: me, reason: 'bench' });
    for (const i of r.ingredients)
      expect(countItem(s.entities.comps.inventory[me]!, i.item)).toBe(i.qty);
    // The next land takes it.
    s.region = 'whisperwood';
    expect(startCraft(s, me, expand(r.ingredients))).toBe(true);
  });

  it('works a sword, a bake and froststeel at the camp in the Crown', () => {
    const forge = STATIONS['fixture.crown_forge']!;
    const pot = STATIONS['fixture.cr_camp_pot']!;
    for (const r of ALL) {
      if (r.craft === 'smithing')
        expect(recipeAt(forge, expand(r.ingredients))?.id, r.id).toBe(r.id);
      if (r.craft === 'cooking') expect(recipeAt(pot, expand(r.ingredients))?.id, r.id).toBe(r.id);
    }
    const { s, me } = at('crown', 'fixture.crown_forge');
    expect(stationOf(s, me)).toBeNull();
    // Only once it burns.
    s.entities.comps.journal[me]!.flags.push(FORGE_FLAG);
    const r = RECIPES['recipe.sword_iron']!;
    for (const i of r.ingredients) give(s, me, i.item, i.qty, 'start');
    expect(startCraft(s, me, expand(r.ingredients), { skipStep: true })).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.sword_iron')).toBe(1);
  });

  it('holds a workshop hand to the same reach', () => {
    const { s } = at('dawnmeadow', 'fixture.anvil');
    s.homestead.built.push({
      id: 1,
      kind: 'workshop',
      station: 'fixture.anvil',
    } as (typeof s.homestead.built)[number]);
    const of = (tier: number): RecipeDef =>
      ALL.find((x) => x.station === 'fixture.anvil' && x.tier === tier)!;
    expect(workshopMakes(homeSite(s), of(3))).toBe(true);
    expect(workshopMakes(homeSite(s), of(4))).toBe(false);
  });
});

describe('the station sheet with every recipe learned (POW-M9-23)', () => {
  it('lists them all, with what it cannot make last, and says where to go', () => {
    const { s, me } = at('dawnmeadow', 'fixture.anvil');
    const rows = recipeRows(s, me, 'fixture.anvil');
    const own = ALL.filter((r) => r.station === 'fixture.anvil');
    // The two forges' own steel is told of here too.
    expect(rows.length).toBe(own.length + 2);
    const far = rows.map((r) => r.far !== null);
    expect(far).toEqual([...far].sort((a, b) => Number(a) - Number(b)));
    expect(rows.filter((r) => !r.far).every((r) => r.recipe.tier <= 3)).toBe(true);
    const t4 = rows.find((r) => r.recipe.tier === 4)!;
    expect(t4.far).toEqual({
      land: 'Whisperwood',
      why: S.craft.past.replace('{land}', 'Whisperwood'),
    });
    const frost = rows.find((r) => r.recipe.id === 'recipe.froststeel_ingot')!;
    expect(frost.far?.land).toBe('Frostspine');
    expect(frost.far?.why).toContain('Great hearth');
    expect(rows.every((r) => !r.far || r.can === 0)).toBe(true);
    expect(recipeRows(s, me, 'fixture.anvil', { show: 'far' }).every((r) => r.far)).toBe(true);
  });

  it('puts what is nearly there before what is not begun', () => {
    const { s, me } = at('dawnmeadow', 'fixture.anvil');
    give(s, me, 'item.leather_strip', 1, 'start');
    const first = recipeRows(s, me, 'fixture.anvil')[0]!;
    expect(first.can).toBe(0);
    expect(first.needs.some((n) => n.item === 'item.leather_strip')).toBe(true);
  });

  it('lists the same at every piece of furniture that stands in for a station', () => {
    const { s, me } = at('dawnmeadow', 'fixture.anvil');
    for (const p of PIECES.filter((x) => x.station)) {
      const ids = (k: string): string[] => recipeRows(s, me, k).map((r) => r.recipe.id);
      expect(ids(`fixture.furn_${p.id}`), p.id).toEqual(ids(p.station!));
    }
  });

  it('a try names what it makes, or that it makes nothing', () => {
    const units = expand(RECIPES['recipe.sword_iron']!.ingredients);
    expect(tryOf('fixture.anvil', units)?.id).toBe('recipe.sword_iron');
    expect(tryOf('fixture.anvil', ['item.coal'])).toBeNull();
    expect(tryOf('fixture.anvil', [])).toBeNull();
    const { s, me } = at('crown', 'fixture.crown_forge');
    expect(farOf(s, 'fixture.crown_forge', RECIPES['recipe.sword_iron']!)).toBeNull();
    expect(craftable(s.entities.comps.inventory[me]!, units)).toBe(0);
  });
});

describe('nothing to gather stands in a wall of a town (POW-M9-23)', () => {
  const BUILT = /^tile\.(wall_|roof_|door|home_)/;
  it('in any land', () => {
    const bad: string[] = [];
    for (const land of LANDS) {
      const dir = `baked/world/${land.id}`;
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.bin'))) {
        const c = decodeChunk(new Uint8Array(readFileSync(`${dir}/${f}`)));
        for (const o of c.objects) {
          const i = o.y * CHUNK_TILES + o.x;
          if (o.kind.startsWith('node.') && BUILT.test(TILESET[c.object[i]!] ?? ''))
            bad.push(
              `${land.id} ${o.kind} ${c.cx * CHUNK_TILES + o.x},${c.cy * CHUNK_TILES + o.y}`,
            );
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
