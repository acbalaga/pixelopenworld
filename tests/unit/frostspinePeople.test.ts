import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { FROST_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { FROSTSPINE_TRIALS } from '../../src/content/skills/frostspineTrials';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/frostspine/people/friendship';
import { ORIGIN } from '../../src/content/regions/frostspine/people/placeSpots';
import { AT, FROSTSPINE } from '../../src/content/world/regions/frostspine/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { HIGHHEARTH_PARTS } from '../../src/content/world/stamps/highhearth';
import { whereIs } from '../../src/sim/people';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/06-frostspine section 9: name, role words, and the skill each tests at rank 75. */
const SECTION_9: readonly [string, string, Record<string, readonly 75[]>][] = [
  ['Ursel', 'Abbess', {}],
  ['Eirik', 'guide', { survival: [75] }],
  ['Sunniva', 'Summit Club', { athletics: [75] }],
  ['Bram', 'Ninth Bell', { blades: [75] }],
  ['Kasper', 'fencer', { evasion: [75] }],
  ['Ingrid', 'spear', { polearms: [75] }],
  ['Oswin', 'monk', { unarmed: [75] }],
  ['Yrsa', 'Bell-ringer', { gale: [75] }],
  ['Nils', 'map painter', { cartography: [75] }],
  ['Dorte', 'Herder', { husbandry: [75] }],
  ['Magnus', 'cook', {}],
  ['Astrid', 'Smith', {}],
  ['Jonas', 'Sled', {}],
  ['Signe', 'Merchant', {}],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'frostspine');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of Frostspine (POW-M9-05 part B)', () => {
  it('are the fourteen of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(FROST_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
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
        indexedRegion('npc', t.giver.npc) === 'frostspine',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, once rank 50 is passed', () => {
    for (const t of FROSTSPINE_TRIALS) {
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

  it('keeps shops for Signe, Astrid, Jonas and Magnus', () => {
    const shops = Object.values(SHOPS).filter((x) => x.region === 'frostspine');
    expect(shops.map((x) => x.npc).sort()).toEqual([
      'npc.astrid',
      'npc.jonas',
      'npc.magnus',
      'npc.signe',
    ]);
  });

  it('lets Magnus, Astrid, Jonas and Signe be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Astrid', 'Jonas', 'Magnus', 'Signe']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(FROST_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours their roles name', () => {
    expect(whereIs('npc.ursel', 'day', 'clear')).toBe('highhearth.hearth_court');
    expect(whereIs('npc.eirik', 'day', 'clear')).toBe('base_camp.flagpole');
    expect(whereIs('npc.eirik', 'day', 'snow')).toBe('base_camp.hall');
    expect(whereIs('npc.sunniva', 'day', 'clear')).toBe('base_camp.hall');
    expect(whereIs('npc.bram', 'day', 'clear')).toBe('bell_court.yard');
    expect(whereIs('npc.bram', 'day', 'blizzard')).toBe('bell_court.hall');
    expect(whereIs('npc.dorte', 'day', 'clear')).toBe('snowline.pens');
    expect(whereIs('npc.yrsa', 'night', 'clear')).toBe('highhearth.bell_tower');
    expect(whereIs('npc.magnus', 'night', 'clear')).toBe('highhearth.guesthouse');
  });
});

describe('Frostspine places (POW-M9-05 part B)', () => {
  it('stand where the region spec puts their stamps', () => {
    for (const k of Object.keys(ORIGIN) as (keyof typeof ORIGIN)[])
      expect(ORIGIN[k], k).toEqual(AT[k]);
  });

  const files = bakeRegion(FROSTSPINE, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^frostspine\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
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
        `frostspine/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter((p) => indexedRegion('place', p.id) === 'frostspine');

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(Object.keys(FROST_PACK.places.defs).sort());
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

  it("holds a Highhearth place named for a stamp part to that part's rectangle", () => {
    let n = 0;
    for (const part of HIGHHEARTH_PARTS) {
      const p = PLACES[`highhearth.${part.id}`];
      if (!p) continue;
      n++;
      expect(p.spot!.rect, part.id).toEqual({
        x: AT.highhearth.x + part.rect.x,
        y: AT.highhearth.y + part.rect.y,
        w: part.rect.w,
        h: part.rect.h,
      });
    }
    expect(n).toBeGreaterThanOrEqual(10);
  });

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter(
      (o) => o.kind.startsWith('npc.') && indexedRegion('npc', o.kind) === 'frostspine',
    );
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });
});
