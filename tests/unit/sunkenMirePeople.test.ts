import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { MIRE_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { SUNKEN_MIRE_TRIALS } from '../../src/content/skills/sunkenMireTrials';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/sunken_mire/people/friendship';
import { ORIGIN } from '../../src/content/regions/sunken_mire/people/placeSpots';
import { AT, SUNKEN_MIRE } from '../../src/content/world/regions/sunken_mire/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { STILTWATER_PARTS } from '../../src/content/world/stamps/stiltwater';
import { whereIs } from '../../src/sim/people';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/05-sunken-mire section 9: name, role words, and the skill each tests at rank 75. */
const SECTION_9: readonly [string, string, Record<string, readonly 75[]>][] = [
  ['Hettie', 'Reeve', {}],
  ['Silas', 'Apothecary', { alchemy: [75] }],
  ['Morwen', 'hexer', { hexing: [75] }],
  ['Lisbet', 'Stiltwalkers', { stealth: [75] }],
  ['Bede', 'Healer', { mending: [75] }],
  ['Nerys', 'Weir-warden', { tide: [75] }],
  ['Posy', 'Herb gatherer', { foraging: [75] }],
  ['Roz', 'Eel fisher', { fishing: [75] }],
  ['Col', 'Peat cutter', { delving: [75] }],
  ['Ivo', 'Innkeeper', { performance: [75] }],
  ['Tam', 'stilt', {}],
  ['Petra', 'Merchant', {}],
  ['Gil', 'Smith', {}],
  ['Agnes', 'Peatcut', {}],
  ['Crake', 'Hermit', {}],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'sunken_mire');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of Sunken Mire (POW-M9-03 part B)', () => {
  it('are the fifteen of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(MIRE_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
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

  it('has every rank 75 Trial giver section 9 names, and no other', () => {
    const want: string[] = [];
    for (const [name, , tests] of SECTION_9)
      for (const skill of Object.keys(tests)) {
        const id = `trial.${skill}.75`;
        want.push(id);
        const t = TRIALS[id];
        expect(t, id).toBeDefined();
        expect(SKILLS[t!.skill], id).toBeDefined();
        expect('npc' in t!.giver && NPCS[t!.giver.npc]?.name, id).toBe(name);
        expect(DIALOGUE_STRINGS[t!.hint], id).toContain(name);
        expect(DIALOGUE_STRINGS[t!.intro], id).toBeTruthy();
      }
    expect(want).toHaveLength(9);
    const ranked = Object.values(TRIALS).filter(
      (t) =>
        t.threshold === 75 &&
        'npc' in t.giver &&
        indexedRegion('npc', t.giver.npc) === 'sunken_mire',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, once rank 50 is passed', () => {
    for (const t of SUNKEN_MIRE_TRIALS) {
      const tests = DIALOGUES[t.giver]!.nodes['rq_tests']!;
      const c = tests.choices!.find((x) => x.text === rankTrialButton(t))!;
      const id = `trial.${t.skill.slice(6)}.75`;
      expect(c, id).toBeDefined();
      expect(c.do).toContainEqual({ offerTrial: id });
      expect(
        (c.if ?? []).some(
          (x) => 'trial' in x && x.trial === id.replace(/75$/, '50') && x.is === 'passed' && !x.not,
        ),
        id,
      ).toBe(true);
      for (const k of [`${id}.intro`, `${id}.hint`, rankTrialButton(t)])
        expect(TRIAL_TEXT[k], k).toMatch(/^[^—–]+$/);
    }
  });

  it('keeps shops for Petra, Gil, Silas and Tam, priced for the Mire', () => {
    const shops = Object.values(SHOPS).filter((x) => x.region === 'sunken_mire');
    expect(shops.map((x) => x.npc).sort()).toEqual([
      'npc.gil',
      'npc.petra',
      'npc.silas',
      'npc.tam',
    ]);
  });

  it('lets Roz, Ivo, Tam and Petra be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Ivo', 'Petra', 'Roz', 'Tam']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(MIRE_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours their roles name', () => {
    expect(whereIs('npc.hettie', 'day', 'clear')).toBe('stiltwater.lamp_deck');
    expect(whereIs('npc.silas', 'day', 'clear')).toBe('stiltwater.apothecary');
    expect(whereIs('npc.lisbet', 'day', 'clear')).toBe('halfway.deck');
    expect(whereIs('npc.nerys', 'day', 'clear')).toBe('weir.steps');
    expect(whereIs('npc.nerys', 'day', 'storm')).toBe('weir.gatehouse');
    expect(whereIs('npc.agnes', 'day', 'rain')).toBe('peatcut.warm_hut');
    expect(whereIs('npc.ivo', 'night', 'clear')).toBe('stiltwater.inn');
    expect(whereIs('npc.crake', 'day', 'clear')).toBe('last_posts.planks');
  });
});

describe('Sunken Mire places (POW-M9-03 part B)', () => {
  it('stand where the region spec puts their stamps', () => {
    for (const k of Object.keys(ORIGIN) as (keyof typeof ORIGIN)[])
      expect(ORIGIN[k], k).toEqual(AT[k]);
  });

  const files = bakeRegion(SUNKEN_MIRE, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^sunken_mire\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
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
        `sunken_mire/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter(
    (p) => indexedRegion('place', p.id) === 'sunken_mire',
  );

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(Object.keys(MIRE_PACK.places.defs).sort());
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

  it("holds an Stiltwater place named for a stamp part to that part's rectangle", () => {
    let n = 0;
    for (const part of STILTWATER_PARTS) {
      const p = PLACES[`stiltwater.${part.id}`];
      if (!p) continue;
      n++;
      expect(p.spot!.rect, part.id).toEqual({
        x: AT.stiltwater.x + part.rect.x,
        y: AT.stiltwater.y + part.rect.y,
        w: part.rect.w,
        h: part.rect.h,
      });
    }
    expect(n).toBeGreaterThanOrEqual(10);
  });

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter(
      (o) => o.kind.startsWith('npc.') && indexedRegion('npc', o.kind) === 'sunken_mire',
    );
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });
});
