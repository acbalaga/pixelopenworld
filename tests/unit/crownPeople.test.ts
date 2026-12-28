import { describe, expect, it } from 'vitest';
import { DIALOGUES, NPCS, PEOPLE, PLACES, SHOPS } from '../support/content';
import { CROWN_PACK } from '../support/packs';
import { indexedRegion } from '../../src/content/regionIndex';
import { SKILLS, TRIALS } from '../../src/content/skills';
import { CROWN_TRIALS } from '../../src/content/skills/crownTrials';
import { TRIAL_TEXT } from '../../src/content/strings/trials';
import { rankTrialButton } from '../../src/content/skills/whisperwoodTrials';
import { DIALOGUE_STRINGS } from '../../src/content/strings/dialogue';
import { FRIEND_LIST } from '../../src/content/regions/crown/people/friendship';
import { ORIGIN } from '../../src/content/regions/crown/people/placeSpots';
import { AT, CROWN } from '../../src/content/world/regions/crown/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { ISLANDS, UNDER_SPOTS } from '../../src/content/world/drift';
import { CROWN_CITY } from '../../src/content/world/regions/crown/city';
import { whereIs } from '../../src/sim/people';
import { slotFor } from '../../src/sim/systems/schedule';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDialogue } from '../../tools/bake-assets/validateDialogue';

// The stamps build their layout lists when the library is read.
void STAMPS;

/** regions/08-the-crown section 9: name, role words, and the skill each tests at rank 75. */
const SECTION_9: readonly [string, string, Record<string, readonly 75[]>][] = [
  ['Maud', 'walls', { heavy_arms: [75] }],
  ['Aldous', 'Guard', { shieldcraft: [75] }],
  ['Hester', 'drifting stone', { stone: [75] }],
  ['Ambrose', 'Woodward', { logging: [75] }],
  ['Winifred', 'eleven', { leadership: [75] }],
  ['Roswell', 'Lightning House', { taming: [75] }],
];

const mine = Object.values(PEOPLE).filter((p) => indexedRegion('npc', p.npc) === 'crown');
const byName = (name: string) => mine.find((p) => NPCS[p.npc]?.name === name)!;

describe('the people of the Crown (POW-M9-08)', () => {
  it('are the six of section 9, in the pack, each with a role, a greeting and five hearts', () => {
    expect(mine.map((p) => NPCS[p.npc]!.name).sort()).toEqual(SECTION_9.map((r) => r[0]).sort());
    expect(Object.keys(CROWN_PACK.people.defs).sort()).toEqual(mine.map((p) => p.npc).sort());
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
    expect(want).toHaveLength(6);
    const ranked = Object.values(TRIALS).filter(
      (t) =>
        t.threshold === 75 && 'npc' in t.giver && indexedRegion('npc', t.giver.npc) === 'crown',
    );
    expect(ranked.map((t) => t.id).sort()).toEqual(want.sort());
  });

  it('offers each Trial at its giver, once rank 50 is passed', () => {
    for (const t of CROWN_TRIALS) {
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

  it('keeps no shop: there is no town up here', () => {
    expect(Object.values(SHOPS).filter((x) => x.region === 'crown')).toEqual([]);
  });

  it('lets Maud and Roswell be partners, and nobody else here', () => {
    expect(
      mine
        .filter((p) => p.partner)
        .map((p) => NPCS[p.npc]!.name)
        .sort(),
    ).toEqual(['Maud', 'Roswell']);
    for (const f of FRIEND_LIST) expect(!!f.partner, f.npc).toBe(!!PEOPLE[f.npc]!.partner);
    for (const n of Object.keys(CROWN_PACK.people.partnerGifts))
      expect(PEOPLE[n]?.partner, n).toBe(true);
  });

  it('keep the hours of the light', () => {
    expect(whereIs('npc.aldous', 'day', 'clear')).toBe('west_gate.post');
    expect(whereIs('npc.aldous', 'night', 'clear')).toBe('west_gate.guardroom');
    expect(whereIs('npc.winifred', 'dusk', 'clear')).toBe('first_camp.fire');
    expect(whereIs('npc.roswell', 'day', 'storm')).toBe('lightning_house.tower');
    expect(whereIs('npc.hester', 'dawn', 'clear')).toBe('hesters_stone.garden');
  });
});

describe('the Crown places (POW-M9-08)', () => {
  it('stand where the region spec puts their stamps', () => {
    for (const k of Object.keys(ORIGIN) as (keyof typeof ORIGIN)[]) {
      const at =
        k === 'hester'
          ? ISLANDS.hester
          : k === 'arcade'
            ? CROWN_CITY.find((c) => c.kind === 'arcade' && c.x === ORIGIN.arcade.x)!
            : k === 'saddlers'
              ? // Its square's corner is ten tiles west and seven north of where people land in it.
                (() => {
                  const { land } = UNDER_SPOTS.find((s) => s.id === 'saddlers')!;
                  return { x: land.x - 10, y: land.y - 7 };
                })()
              : AT[k];
      expect(ORIGIN[k], k).toEqual({ x: at.x, y: at.y });
    }
  });

  const files = bakeRegion(CROWN, STAMPS);
  const objects: { kind: string; x: number; y: number }[] = [];
  for (const [name, v] of files) {
    const m = /^crown\/chunk-(\d+)-(\d+)\.bin$/.exec(name);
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
        `crown/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    return (
      c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0 ||
      things.has(`${x},${y}`)
    );
  };
  const places = Object.values(PLACES).filter((p) => indexedRegion('place', p.id) === 'crown');

  it('are the pack places, each with a rectangle and three or more open standing tiles', () => {
    expect(places.map((p) => p.id).sort()).toEqual(Object.keys(CROWN_PACK.places.defs).sort());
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

  it('puts every person on the map once, on their own slot at their day place', () => {
    const npcs = objects.filter(
      (o) => o.kind.startsWith('npc.') && indexedRegion('npc', o.kind) === 'crown',
    );
    expect(npcs.map((o) => o.kind).sort()).toEqual(mine.map((p) => p.npc).sort());
    for (const o of npcs) {
      const day = whereIs(o.kind, 'day', 'clear')!;
      expect([o.x, o.y], o.kind).toEqual(slotFor(o.kind, day));
    }
  });
});
