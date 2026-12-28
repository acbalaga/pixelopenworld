import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { SALTREACH_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { SALTREACH_TRIALS } from '../../src/content/skills/saltreachTrials';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/saltreach/people/friendship';
import { ORIGIN } from '../../src/content/regions/saltreach/people/placeSpots';
import { FARMING } from '../../src/content/balance/farming';
import { AT } from '../../src/content/world/regions/saltreach/spec';
import { SALTREACH } from '../../src/content/world/regions/saltreach/spec';
import { SALTREACH_HOMESTEAD_SITE } from '../../src/content/world/regions/saltreach/homestead';
import { STAMPS } from '../../src/content/world/stamps';
import { PORT_BRINE_PARTS } from '../../src/content/world/stamps/portBrine';
import { BRINEFIELD_PLOTS } from '../../src/content/world/stamps/saltreach';
import { whereIs } from '../../src/sim/people';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/03-saltreach section 9: name, role words, and the Trials each tests. */
const SECTION_9: readonly [string, string, Record<string, readonly (30 | 50)[]>][] = [
  ['Quill', 'Harbormaster', {}],
  ['Gannet', 'Quiet Hooks', { fishing: [30, 50] }],
  ['Ottilie', 'Brine Ledger', { bartering: [30, 50] }],
  ['Sister Ebb', 'shrine', { tide: [30, 50] }],
  ['Dagny', 'innkeeper', { cooking: [30, 50] }],
  ['Perrin', 'Sailmaker', { tailoring: [30, 50] }],
  ['Vell', 'Apothecary', { alchemy: [30, 50] }],
  ['Halvard', 'harbor guard', { polearms: [30, 50] }],
  ['Brannagh', 'pit fighter', { unarmed: [30, 50] }],
  ['Sprat', 'acrobat', { evasion: [30, 50] }],
  ['Maren', 'Egg climber', { athletics: [30, 50] }],
  ['Abel', 'Lighthouse keeper', { deciphering: [30, 50] }],
  ['Ruth', 'Farmer', { farming: [30, 50] }],
  ['Dunstan', 'Shipwright', {}],
  ['Orrin', 'Market clerk', {}],
  ['Iona', 'Smith', {}],
  ['Tibbet', 'Tinker', {}],
  ['Juno', 'Rune-reader', {}],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'saltreach');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of Saltreach (POW-M8-06 part C1)', () => {
  it('are the eighteen of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(SALTREACH_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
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
    // Twelve at rank 30 and twelve at rank 50 (POW-M8-09 part D: every giver sets both).
    expect(want).toHaveLength(24);
    expect(want.filter((w) => w.endsWith('.50'))).toHaveLength(12);
    const ranked = Object.values(TRIALS).filter(
      (t) => 'npc' in t.giver && indexedRegion('npc', t.giver.npc) === 'saltreach',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, rank 50 only once rank 30 is passed', () => {
    for (const t of SALTREACH_TRIALS) {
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

  it('keeps shops for Orrin, Iona, Vell, Perrin and Tibbet, priced for Saltreach', () => {
    const shops = Object.values(SHOPS).filter((s) => s.region === 'saltreach');
    expect(shops.map((s) => s.npc).sort()).toEqual([
      'npc.iona',
      'npc.orrin',
      'npc.perrin',
      'npc.tibbet',
      'npc.vell',
    ]);
  });

  it('lets Dagny, Perrin, Sprat and Iona be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Dagny', 'Iona', 'Perrin', 'Sprat']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(SALTREACH_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours their roles name', () => {
    expect(whereIs('npc.quill', 'day', 'clear')).toBe('portbrine.bell_tower');
    expect(whereIs('npc.gannet', 'day', 'clear')).toBe('piers.long_pier');
    expect(whereIs('npc.gannet', 'day', 'rain')).toBe('piers.quiet_hooks');
    expect(whereIs('npc.ebb', 'day', 'clear')).toBe('tideflats.shrine');
    expect(whereIs('npc.ebb', 'day', 'storm')).toBe('portbrine.home_1');
    expect(whereIs('npc.sprat', 'day', 'clear')).toBe('portbrine.rope_loft');
    expect(whereIs('npc.sprat', 'dusk', 'clear')).toBe('portbrine.harbor_square');
    expect(whereIs('npc.sprat', 'day', 'rain')).toBe('portbrine.home_12');
    expect(whereIs('npc.brannagh', 'dusk', 'clear')).toBe('portbrine.inn');
    expect(whereIs('npc.maren', 'day', 'clear')).toBe('gullrock.ledge');
    expect(whereIs('npc.abel', 'day', 'clear')).toBe('lampwick.lighthouse');
    expect(whereIs('npc.abel', 'night', 'clear')).toBe('lampwick.cottage');
    expect(whereIs('npc.ruth', 'day', 'clear')).toBe('brinefield.yard');
    expect(whereIs('npc.dagny', 'night', 'clear')).toBe('portbrine.inn');
  });
});

describe('Saltreach places (POW-M8-06 part C1)', () => {
  it('stand where the region spec puts their stamps', () => {
    for (const k of Object.keys(ORIGIN) as (keyof typeof ORIGIN)[])
      expect(ORIGIN[k], k).toEqual(AT[k]);
  });

  const files = bakeRegion(SALTREACH, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^saltreach\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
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
        `saltreach/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter((p) => indexedRegion('place', p.id) === 'saltreach');

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(Object.keys(SALTREACH_PACK.places.defs).sort());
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

  it("holds a Port Brine place named for a stamp part to that part's rectangle", () => {
    let n = 0;
    for (const part of PORT_BRINE_PARTS) {
      const p = PLACES[`portbrine.${part.id}`];
      if (!p) continue;
      n++;
      expect(p.spot!.rect, part.id).toEqual({
        x: AT.portBrine.x + part.rect.x,
        y: AT.portBrine.y + part.rect.y,
        w: part.rect.w,
        h: part.rect.h,
      });
    }
    expect(n).toBeGreaterThanOrEqual(24);
  });

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter(
      (o) => o.kind.startsWith('npc.') && indexedRegion('npc', o.kind) === 'saltreach',
    );
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });
});

describe('the Saltreach homestead site (POW-M8-06 part C1)', () => {
  it("is Brinefield's six leased plots, open after the same Farming step as Millbrook's", () => {
    expect(SALTREACH_HOMESTEAD_SITE.plots).toBe(BRINEFIELD_PLOTS);
    expect(BRINEFIELD_PLOTS).toHaveLength(6);
    expect(SALTREACH_HOMESTEAD_SITE.minFarming).toBe(15);
    expect(SALTREACH_HOMESTEAD_SITE.minFarming).toBe(FARMING.millbrook.minFarming);
  });
});
