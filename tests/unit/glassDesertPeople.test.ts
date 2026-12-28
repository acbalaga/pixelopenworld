import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { DESERT_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { GLASS_DESERT_TRIALS } from '../../src/content/skills/glassDesertTrials';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/glass_desert/people/friendship';
import { ORIGIN } from '../../src/content/regions/glass_desert/people/placeSpots';
import { AT, GLASS_DESERT } from '../../src/content/world/regions/glass_desert/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { MIRAGE_PARTS } from '../../src/content/world/stamps/mirage';
import { whereIs } from '../../src/sim/people';
import { newNpc } from '../../src/sim/trade';
import { campOn } from '../../src/content/world/camps';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/07-glass_desert section 9: name, role words, and the skill each tests at rank 75. */
const SECTION_9: readonly [string, string, Record<string, readonly 75[]>][] = [
  ['Oriel', 'Caravan master', { bartering: [75] }],
  ['Idris', 'Reader of inscriptions', { deciphering: [75] }],
  ['Marlo', 'Cook', { cooking: [75] }],
  ['Joss', 'Wagon-maker', { woodworking: [75] }],
  ['Sabeth', 'Weaver', { tailoring: [75] }],
  ['Amara', 'gardens', { farming: [75] }],
  ['Cyprian', 'Lamplighter', { ember: [75] }],
  ['Linnet', 'Hunter', { archery: [75] }],
  ['Corvin', 'Folded Map', {}],
  ['Senna', 'Rune-carver', { enchanting: [75] }],
  ['Leda', 'Smith', { smithing: [75] }],
  ['Haddon', 'Gadget', { tinkering: [75] }],
  ['Farrow', 'Salt cutter', { mining: [75] }],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'glass_desert');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of Glass Desert (POW-M9-07 part B)', () => {
  it('are the thirteen of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(DESERT_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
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
    expect(want).toHaveLength(12);
    const ranked = Object.values(TRIALS).filter(
      (t) =>
        t.threshold === 75 &&
        'npc' in t.giver &&
        indexedRegion('npc', t.giver.npc) === 'glass_desert',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, once rank 50 is passed', () => {
    for (const t of GLASS_DESERT_TRIALS) {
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

  it('keeps shops for Oriel, Leda, Haddon, Sabeth and Marlo', () => {
    const shops = Object.values(SHOPS).filter((x) => x.region === 'glass_desert');
    expect(shops.map((x) => x.npc).sort()).toEqual([
      'npc.haddon',
      'npc.leda',
      'npc.marlo',
      'npc.oriel',
      'npc.sabeth',
    ]);
  });

  it('lets Senna, Leda, Haddon and Farrow be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Farrow', 'Haddon', 'Leda', 'Senna']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(DESERT_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours their roles name', () => {
    expect(whereIs('npc.oriel', 'day', 'clear')).toBe('mirage.market');
    expect(whereIs('npc.oriel', 'day', 'sandstorm')).toBe('mirage.home_1');
    expect(whereIs('npc.idris', 'day', 'clear')).toBe('buried_city.court');
    expect(whereIs('npc.idris', 'day', 'sandstorm')).toBe('buried_city.readers_tent');
    expect(whereIs('npc.marlo', 'night', 'clear')).toBe('mirage.inn');
    // Lantern Steps is awake at night, and so is the rune wagon.
    expect(whereIs('npc.cyprian', 'day', 'clear')).toBe('lantern_steps.lamp_room');
    expect(whereIs('npc.cyprian', 'night', 'clear')).toBe('lantern_steps.terrace');
    expect(whereIs('npc.linnet', 'night', 'clear')).toBe('lantern_steps.stair');
    expect(whereIs('npc.senna', 'night', 'clear')).toBe('mirage.rune_house');
    expect(whereIs('npc.farrow', 'day', 'clear')).toBe('saltcamp.saws');
  });
});

describe('Glass Desert places (POW-M9-07 part B)', () => {
  it('stand where the region spec puts their stamps', () => {
    for (const k of Object.keys(ORIGIN) as (keyof typeof ORIGIN)[])
      expect(ORIGIN[k], k).toEqual(AT[k]);
  });

  const files = bakeRegion(GLASS_DESERT, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^glass_desert\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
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
        `glass_desert/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter(
    (p) => indexedRegion('place', p.id) === 'glass_desert',
  );

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(Object.keys(DESERT_PACK.places.defs).sort());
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

  it("holds a Mirage place named for a stamp part to that part's rectangle", () => {
    let n = 0;
    for (const part of MIRAGE_PARTS) {
      const p = PLACES[`mirage.${part.id}`];
      if (!p) continue;
      n++;
      expect(p.spot!.rect, part.id).toEqual({
        x: AT.mirage.x + part.rect.x,
        y: AT.mirage.y + part.rect.y,
        w: part.rect.w,
        h: part.rect.h,
      });
    }
    expect(n).toBeGreaterThanOrEqual(5);
  });

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter(
      (o) => o.kind.startsWith('npc.') && indexedRegion('npc', o.kind) === 'glass_desert',
    );
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });

  it('puts goods from one well on the trading wagon only while the city stands there', () => {
    const shop = SHOPS['shop.oriel']!;
    const wells = shop.stock.filter((l) => l.well);
    expect(new Set(wells.map((l) => l.well)).size).toBe(3);
    // Days 0 and 1 are South Well's, 2 to 4 West Well's, 5 and 6 Old Gate Well's.
    for (let day = 0; day < 7; day++) {
      const here = campOn(day).id;
      const stock = newNpc('npc.oriel', day).stock;
      for (const l of shop.stock)
        expect(stock[l.item], `${l.item} on day ${day}`).toBe(
          !l.well || l.well === here ? l.max : 0,
        );
    }
  });
});
