import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { WHISPERWOOD_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { WHISPERWOOD_TRIALS, rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/whisperwood/people/friendship';
import { WHISPERWOOD } from '../../src/content/world/regions/whisperwood/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { MOSSGATE_PARTS } from '../../src/content/world/stamps/whisperwood';
import { whereIs } from '../../src/sim/people';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/02-whisperwood section 9: name, role words, and the Trials each tests. */
const SECTION_9: readonly [string, string, Record<string, readonly (30 | 50)[]>][] = [
  ['Thessaly', 'Elder', {}],
  ['Sorrel', 'Forager', { foraging: [30, 50] }],
  ['Ysolde', 'Wardens', { taming: [30, 50] }],
  ['Hob', 'Bowyer', { archery: [30, 50] }],
  ['Corran', 'Woodcutter', { logging: [30, 50] }],
  ['Pim', 'Carpenter', { woodworking: [30, 50] }],
  ['Wick', 'Lamplighter', { survival: [30, 50] }],
  ['Greythorn', 'Ranger', { cartography: [30, 50] }],
  ['Nightjar', 'crown', { stealth: [30, 50] }],
  ['Ondine', 'Rune-reader', { hexing: [30, 50] }],
  ['Liss', 'Apothecary', { mending: [30, 50] }],
  ['Kestrel', 'Wind-reader', { gale: [30, 50] }],
  ['Tansy', 'Innkeeper', { performance: [30, 50] }],
  ['Osric', 'Merchant', {}],
  ['Edwy', 'Smith', {}],
  ['Wynn', 'Silk weaver', {}],
  ['Fidget', 'Tinker', {}],
  ['Hale', 'Fisher', {}],
  ['Mother Agaric', 'Hermit', {}],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'whisperwood');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of Whisperwood (POW-M8-03C)', () => {
  it('are the nineteen of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(WHISPERWOOD_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const [name, role] of SECTION_9) {
      const p = byName(name);
      expect(p.role, name).toContain(role);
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
          // The Skills tab line names the giver.
          expect(DIALOGUE_STRINGS[t!.hint], id).toContain(name.split(' ')[0]!);
          expect(DIALOGUE_STRINGS[t!.intro], id).toBeTruthy();
        }
    // Twelve at rank 30 and twelve at rank 50 (POW-M8-09 part D: every giver sets both).
    expect(want).toHaveLength(24);
    const ranked = Object.values(TRIALS).filter(
      (t) =>
        (t.threshold === 30 || t.threshold === 50) &&
        'npc' in t.giver &&
        indexedRegion('npc', t.giver.npc) === 'whisperwood',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, rank 50 only once rank 30 is passed', () => {
    for (const t of WHISPERWOOD_TRIALS) {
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

  it('keeps shops for Osric and Edwy only, priced for Whisperwood', () => {
    const shops = Object.values(SHOPS).filter((s) => s.region === 'whisperwood');
    expect(shops.map((s) => s.npc).sort()).toEqual(['npc.edwy', 'npc.osric']);
  });

  it('lets Pim, Wynn, Hale and Tansy be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Hale', 'Pim', 'Tansy', 'Wynn']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(WHISPERWOOD_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours their roles name', () => {
    expect(whereIs('npc.sorrel', 'dawn', 'clear')).toBe('whisperwood.eaves');
    expect(whereIs('npc.sorrel', 'day', 'clear')).toBe('mossgate.stalls');
    expect(whereIs('npc.wick', 'dusk', 'clear')).toBe('mossgate.east_arch');
    expect(whereIs('npc.wick', 'night', 'clear')).toBe('whisperwood.root_walk');
    expect(whereIs('npc.wick', 'day', 'clear')).toBe('mossgate.home_3');
    expect(whereIs('npc.nightjar', 'night', 'clear')).toBe('mossgate.crown');
    expect(whereIs('npc.hob', 'day', 'clear')).toBe('barkhollow.range');
    expect(whereIs('npc.hob', 'day', 'rain')).toBe('barkhollow.bowyer_shed');
    expect(whereIs('npc.hale', 'day', 'clear')).toBe('glimmerpool.jetty');
    expect(whereIs('npc.kestrel', 'day', 'clear')).toBe('lodge.lookout');
    expect(whereIs('npc.agaric', 'night', 'clear')).toBe('whisperwood.hermit_stump');
    expect(whereIs('npc.tansy', 'dusk', 'rain')).toBe('mossgate.inn');
  });
});

describe('Whisperwood places (POW-M8-03C)', () => {
  const files = bakeRegion(WHISPERWOOD, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^whisperwood\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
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
        `whisperwood/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter(
    (p) => indexedRegion('place', p.id) === 'whisperwood',
  );

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(
      Object.keys(WHISPERWOOD_PACK.places.defs).sort(),
    );
    for (const p of places) {
      const { rect, slots } = p.spot!;
      expect(slots.length, p.id).toBeGreaterThanOrEqual(3);
      for (const [x, y] of slots) {
        expect(solid(x, y), `${p.id} slot ${x},${y}`).toBe(false);
        expect(x, p.id).toBeGreaterThanOrEqual(rect.x - 1);
        expect(x, p.id).toBeLessThanOrEqual(rect.x + rect.w);
        expect(y, p.id).toBeGreaterThanOrEqual(rect.y);
        expect(y, p.id).toBeLessThanOrEqual(rect.y + rect.h + 2);
      }
    }
  });

  it("holds a Mossgate place named for a stamp part to that part's rectangle", () => {
    const origin = WHISPERWOOD.placements.find((p) => 'stamp' in p && p.stamp === 'mossgate')!;
    let n = 0;
    for (const part of MOSSGATE_PARTS) {
      const p = PLACES[`mossgate.${part.id}`];
      if (!p) continue;
      n++;
      expect(p.spot!.rect, part.id).toEqual({
        x: origin.x + part.rect.x,
        y: origin.y + part.rect.y,
        w: part.rect.w,
        h: part.rect.h,
      });
    }
    expect(n).toBeGreaterThanOrEqual(18);
  });

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter((o) => o.kind.startsWith('npc.'));
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });
});
