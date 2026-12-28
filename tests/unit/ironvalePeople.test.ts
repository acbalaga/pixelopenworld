import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { IRONVALE_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { IRONVALE_TRIALS } from '../../src/content/skills/ironvaleTrials';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/ironvale/people/friendship';
import { ORIGIN } from '../../src/content/regions/ironvale/people/placeSpots';
import { AT, IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { ANVIL_REST_PARTS } from '../../src/content/world/stamps/anvilRest';
import { whereIs } from '../../src/sim/people';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/04-ironvale section 9: name, role words, and the Trials each tests. */
const SECTION_9: readonly [string, string, Record<string, readonly (30 | 50)[]>][] = [
  ['Greta', 'Mayor', { leadership: [30, 50] }],
  ['Dirk', 'Mine captain', { mining: [30, 50] }],
  ['Brannoc', 'Master smith', { smithing: [30, 50] }],
  ['Ada', 'Brass Union', { tinkering: [30, 50] }],
  ['Gunnhild', 'Iron Oath', { heavy_arms: [30, 50] }],
  ['Bjarte', 'Shieldwarden', { shieldcraft: [30, 50] }],
  ['Teodor', 'Sword-master', { blades: [30, 50] }],
  ['Hask', 'stonecaller', { stone: [30, 50] }],
  ['Cass', 'Furnace keeper', { ember: [30, 50] }],
  ['Vintor', 'Enchanter', { enchanting: [30, 50] }],
  ['Nan', 'delver', { delving: [30, 50] }],
  ['Bryn', 'Pony herder', { husbandry: [30, 50] }],
  ['Hogg', 'Innkeeper', {}],
  ['Marta', 'Assayer', {}],
  ['Jory', 'Railwright', {}],
  ['Sulla', 'Bathhouse keeper', {}],
  ['Fen', 'Carpenter', {}],
  ['Lark', 'Tailor', {}],
  ['Sabine', 'Apothecary', {}],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'ironvale');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of Ironvale (POW-M8-08 part C1)', () => {
  it('are the nineteen of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(IRONVALE_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const [name, role] of SECTION_9) {
      const p = byName(name);
      expect(p.role.toLowerCase(), name).toContain(role.toLowerCase());
      expect(DIALOGUES[p.npc], name).toBeDefined();
      const greet = DIALOGUE_STRINGS[`dlg.${p.npc.slice(4)}.greet`];
      expect(greet, name).toBeTruthy();
      expect(greet, name).not.toMatch(/[—–]/);
    }
    expect(FRIEND_LIST.map((f) => f.npc).sort()).toEqual(mine.map((p) => p.npc).sort());
    expect(validateDialogue()).toEqual([]);
  });

  it('has every rank 30 and rank 50 Trial giver section 9 names, and no other', () => {
    const want: string[] = [];
    for (const [name, , tests] of SECTION_9)
      for (const [skill, ranks] of Object.entries(tests))
        for (const rank of ranks) {
          const id = `trial.${skill}.${rank}`;
          want.push(id);
          const t = TRIALS[id];
          expect(t, id).toBeDefined();
          expect(SKILLS[t!.skill], id).toBeDefined();
          expect(t!.threshold).toBe(rank);
          expect('npc' in t!.giver && NPCS[t!.giver.npc]?.name, id).toBe(name);
          expect(DIALOGUE_STRINGS[t!.hint], id).toContain(name.split(' ').pop()!);
          expect(DIALOGUE_STRINGS[t!.intro], id).toBeTruthy();
        }
    // Twelve at each rank (POW-M8-09 part D: every giver sets both; POW-M9-08: Greta's).
    expect(want).toHaveLength(24);
    expect(want.filter((w) => w.endsWith('.50'))).toHaveLength(12);
    const ranked = Object.values(TRIALS).filter(
      (t) => 'npc' in t.giver && indexedRegion('npc', t.giver.npc) === 'ironvale',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, rank 50 only once rank 30 is passed', () => {
    for (const t of IRONVALE_TRIALS) {
      const tests = DIALOGUES[t.giver]!.nodes['rq_tests']!;
      const c = tests.choices!.find((x) => x.text === rankTrialButton(t))!;
      const id = `trial.${t.skill.slice(6)}.${t.threshold}`;
      expect(c, id).toBeDefined();
      expect(c.do).toContainEqual({ offerTrial: id });
      const gated = (c.if ?? []).some(
        (x) => 'trial' in x && x.trial === id.replace(/50$/, '30') && x.is === 'passed' && !x.not,
      );
      expect(gated, id).toBe(t.threshold === 50);
      for (const k of [`${id}.intro`, `${id}.hint`, rankTrialButton(t)])
        expect(TRIAL_TEXT[k], k).toMatch(/^[^—–]+$/);
    }
  });

  it('keeps shops for Marta, Brannoc, Ada, Fen, Lark and Sabine, priced for Ironvale', () => {
    // Marta's assay office (part C2) is a second shop of hers; it is checked in ironvaleAssay.test.ts.
    const shops = Object.values(SHOPS).filter((s) => s.region === 'ironvale' && !s.assay);
    expect(shops.map((s) => s.npc).sort()).toEqual([
      'npc.ada',
      'npc.brannoc',
      'npc.fen',
      'npc.lark',
      'npc.marta',
      'npc.sabine',
    ]);
  });

  it('lets Hogg, Fen, Lark and Sabine be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Fen', 'Hogg', 'Lark', 'Sabine']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(IRONVALE_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours their roles name', () => {
    expect(whereIs('npc.greta', 'day', 'clear')).toBe('anvilrest.stamp_square');
    expect(whereIs('npc.greta', 'day', 'rain')).toBe('anvilrest.mayors_house');
    expect(whereIs('npc.dirk', 'day', 'clear')).toBe('copperbottom.yard');
    expect(whereIs('npc.dirk', 'day', 'snow')).toBe('copperbottom.canteen');
    expect(whereIs('npc.brannoc', 'day', 'clear')).toBe('anvilrest.great_forge');
    expect(whereIs('npc.brannoc', 'dusk', 'clear')).toBe('anvilrest.inn');
    expect(whereIs('npc.gunnhild', 'dusk', 'clear')).toBe('oathhold.muster');
    expect(whereIs('npc.hask', 'day', 'clear')).toBe('quarry.cut');
    expect(whereIs('npc.bryn', 'day', 'clear')).toBe('fells.pony_pens');
    expect(whereIs('npc.bryn', 'day', 'fog')).toBe('oathhold.barracks');
    expect(whereIs('npc.jory', 'day', 'clear')).toBe('yards.switch_tower');
    expect(whereIs('npc.hogg', 'night', 'clear')).toBe('anvilrest.inn');
    expect(whereIs('npc.sulla', 'night', 'storm')).toBe('cinderwell.bathhouse');
  });
});

describe('Ironvale places (POW-M8-08 part C1)', () => {
  it('stand where the region spec puts their stamps', () => {
    for (const k of Object.keys(ORIGIN) as (keyof typeof ORIGIN)[])
      expect(ORIGIN[k], k).toEqual(AT[k]);
  });

  const files = bakeRegion(IRONVALE, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^ironvale\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
    if (!m) continue;
    const c = decodeChunk(v as Uint8Array);
    for (const o of c.objects)
      objects.push({ kind: o.kind, x: c.cx * CHUNK_TILES + o.x, y: c.cy * CHUNK_TILES + o.y });
  }
  // People stand on their own slots, so they do not count as in the way.
  const things = new Set(
    objects.filter((o) => !o.kind.startsWith('npc.')).map((o) => `${o.x},${o.y}`),
  );
  const solid = (x: number, y: number): boolean => {
    const c = decodeChunk(
      files.get(
        `ironvale/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter((p) => indexedRegion('place', p.id) === 'ironvale');

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(Object.keys(IRONVALE_PACK.places.defs).sort());
    for (const p of places) {
      const { rect, slots } = p.spot!;
      expect(slots.length, p.id).toBeGreaterThanOrEqual(3);
      for (const [x, y] of slots) {
        expect.soft(solid(x, y), `${p.id} slot ${x},${y}`).toBe(false);
        expect(x, p.id).toBeGreaterThanOrEqual(rect.x - 1);
        expect(x, p.id).toBeLessThanOrEqual(rect.x + rect.w);
        expect(y, p.id).toBeGreaterThanOrEqual(rect.y);
        expect(y, p.id).toBeLessThanOrEqual(rect.y + rect.h + 2);
      }
    }
  });

  it("holds an Anvil Rest place named for a stamp part to that part's rectangle", () => {
    let n = 0;
    for (const part of ANVIL_REST_PARTS) {
      const p = PLACES[`anvilrest.${part.id}`];
      if (!p) continue;
      n++;
      expect(p.spot!.rect, part.id).toEqual({
        x: AT.anvilRest.x + part.rect.x,
        y: AT.anvilRest.y + part.rect.y,
        w: part.rect.w,
        h: part.rect.h,
      });
    }
    expect(n).toBeGreaterThanOrEqual(20);
  });

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter(
      (o) => o.kind.startsWith('npc.') && indexedRegion('npc', o.kind) === 'ironvale',
    );
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });
});
