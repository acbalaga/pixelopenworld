import { describe, expect, it } from 'vitest';
import { SINGULARS } from '../../src/content/singulars';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { TIME } from '../../src/content/balance/time';
import { FIXTURES } from '../../src/content/world/fixtures';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { railLever } from '../../src/content/world/rails/ironvale';
import {
  CANARY_FLAGS,
  COLD_FORGE_FLAGS,
  IV_CANARY_CAIRN,
  IV_HIDDEN_SWITCH,
  IV_JUNCTIONS,
  IV_LOST_TONGS,
  IV_MINERS_TAG,
  IV_SHIFT_BELL,
  IV_SINGULAR_SITES,
} from '../../src/content/pois/ironvaleSingularSites';
import { DIALOGUES } from '../support/content';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { countItem } from '../../src/sim/items';
import { clearEvents, emit } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { DAY_TICKS } from '../../src/sim/time';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** Ironvale's Singulars (POW-M8-08 part C2, regions/04-ironvale section 11). */
function game(): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'ironvale';
  s.world = { solidAt: () => 0 };
  const f = feetAt(300, 300);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const stand = (s: SimState, me: number, tx: number, ty: number): void => {
  s.entities.comps.pos[me] = feetAt(tx, ty);
};
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const used = (s: SimState, me: number, id: number, kind: string): void => {
  clearEvents(s.events);
  emit(s.events, { type: 'fixtureUsed', id, who: me, kind });
  singularsSystem(s);
};
const dropped = (s: SimState, me: number, item: string): void => {
  clearEvents(s.events);
  emit(s.events, { type: 'itemDropped', who: me, item, qty: 1, pickup: 9999 } as never);
  singularsSystem(s);
};
/** A tick a minute into `phase` of `day`. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Ironvale Singulars (POW-M8-08C2)', () => {
  it('are the Canary’s Grave, Every Junction and the Cold Forge, each with its text', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'ironvale');
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.canarys_grave',
      'singular.cold_forge',
      'singular.every_junction',
    ]);
    for (const d of mine) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t, d.id).toBeDefined();
      expect(t.steps.length, d.id).toBe(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join('\n')).not.toMatch(/[—–]/);
    }
  });

  it('The Canary’s Grave: seeds at the cairn on three days, Nan, five tags, the bell at night', () => {
    const { s, me } = game();
    spawnFixture(s, IV_CANARY_CAIRN, 20, 20);
    const tags = [30, 40, 50, 60, 70].map((x) => spawnFixture(s, IV_MINERS_TAG, x, 10));
    const bell = spawnFixture(s, IV_SHIFT_BELL, 80, 10);
    stand(s, me, 20, 21);
    const id = 'singular.canarys_grave';
    // Bread is not a seed.
    s.worldTick = tickOf(1, 'day');
    dropped(s, me, 'item.bread');
    expect(progress(s, me, id)).toBeUndefined();
    for (const day of [1, 1, 2, 3]) {
      s.worldTick = tickOf(day, 'day');
      dropped(s, me, 'item.seed_turnip');
    }
    expect(progress(s, me, id)?.step).toBe(0);
    const j = s.entities.comps.journal[me]!;
    expect(j.flags).toContain(CANARY_FLAGS.story);
    // Nan tells it.
    clearEvents(s.events);
    j.flags.push(CANARY_FLAGS.told);
    emit(s.events, { type: 'flagSet', who: me, flag: CANARY_FLAGS.told });
    singularsSystem(s);
    expect(progress(s, me, id)?.step).toBe(1);
    // One tag twice counts once; five different ones finish the step.
    for (const t of [tags[0]!, ...tags]) used(s, me, t, IV_MINERS_TAG);
    expect(progress(s, me, id)?.step).toBe(2);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.miners_tag')).toBe(5);
    // The bell by day does nothing; at night it ends it.
    s.worldTick = tickOf(4, 'day');
    used(s, me, bell, IV_SHIFT_BELL);
    expect(progress(s, me, id)?.done).toBe(false);
    s.worldTick = tickOf(4, 'night');
    used(s, me, bell, IV_SHIFT_BELL);
    expect(progress(s, me, id)?.done).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.canary_pin')).toBe(1);
  });

  it("Nan's door opens only after the trigger, and only until she has told it", () => {
    const greet = DIALOGUES['npc.nan']!.nodes['greet']!;
    const door = greet.choices!.find((c) => c.next === 'canary')!;
    expect(door.if).toEqual([{ flag: CANARY_FLAGS.story }, { flag: CANARY_FLAGS.told, not: true }]);
    expect(door.do).toEqual([{ setFlag: CANARY_FLAGS.told }]);
  });

  it('Every Junction: each junction lever thrown once, then the hidden switch', () => {
    const { s, me } = game();
    const levers = IV_JUNCTIONS.map((n, i) => spawnFixture(s, railLever(n), 10 + i * 3, 30));
    const hidden = spawnFixture(s, IV_HIDDEN_SWITCH, 50, 50);
    const id = 'singular.every_junction';
    const throwIt = (lever: number): void => {
      clearEvents(s.events);
      emit(s.events, { type: 'railLever', id: lever, who: me, branch: true });
      singularsSystem(s);
    };
    // The same lever many times is one lever.
    for (let i = 0; i < 6; i++) throwIt(levers[0]!);
    // Begun (the first lever counts), but its first step is not done.
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    for (const l of levers.slice(1)) throwIt(l);
    expect(progress(s, me, id)?.step).toBe(0);
    used(s, me, hidden, IV_HIDDEN_SWITCH);
    expect(progress(s, me, id)?.done).toBe(true);
    expect(s.entities.comps.journal[me]!.flags).toContain('singular.every_junction.siding');
    expect(countItem(s.entities.comps.inventory[me]!, 'item.gilt_cart_plate')).toBe(1);
  });

  it('The Cold Forge: the great anvil cold at dawn on three days, three tongs, Brannoc, dawn', () => {
    const { s, me } = game();
    const tongs = [30, 40, 50].map((x) => spawnFixture(s, IV_LOST_TONGS, x, 10));
    const id = 'singular.cold_forge';
    const strike = (): void => {
      clearEvents(s.events);
      emit(s.events, { type: 'stationOpened', id: 1, who: me, station: 'fixture.anvil' });
      singularsSystem(s);
    };
    // An anvil outside the great forge does nothing, and so does the great one by day.
    stand(s, me, 60, 60);
    s.worldTick = tickOf(1, 'dawn');
    strike();
    stand(s, me, 134, 147);
    s.worldTick = tickOf(1, 'day');
    strike();
    expect(progress(s, me, id)?.step ?? -1).toBe(-1);
    for (const day of [1, 1, 2, 3]) {
      s.worldTick = tickOf(day, 'dawn');
      strike();
    }
    expect(progress(s, me, id)?.step).toBe(0);
    const j = s.entities.comps.journal[me]!;
    expect(j.flags).toContain(COLD_FORGE_FLAGS.story);
    // One pair twice counts once; three different pairs finish the step.
    for (const t of [tongs[0]!, ...tongs]) used(s, me, t, IV_LOST_TONGS);
    expect(progress(s, me, id)?.step).toBe(1);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.lost_tongs')).toBe(3);
    // Brannoc sets them.
    clearEvents(s.events);
    j.flags.push(COLD_FORGE_FLAGS.set);
    emit(s.events, { type: 'flagSet', who: me, flag: COLD_FORGE_FLAGS.set });
    singularsSystem(s);
    expect(progress(s, me, id)?.step).toBe(2);
    s.worldTick = tickOf(4, 'dusk');
    strike();
    expect(progress(s, me, id)?.done).toBe(false);
    s.worldTick = tickOf(5, 'dawn');
    strike();
    expect(progress(s, me, id)?.done).toBe(true);
    expect(countItem(s.entities.comps.inventory[me]!, 'item.cold_hammer')).toBe(1);
    expect(s.entities.comps.inventory[me]!.recipes).toContain('recipe.anvil_bell');
  });

  it('Brannoc sets the tongs only after the trigger, with all three in hand', () => {
    const greet = DIALOGUES['npc.brannoc']!.nodes['greet']!;
    const door = greet.choices!.find((c) => c.next === 'cold')!;
    expect(door.if).toEqual([
      { flag: COLD_FORGE_FLAGS.story },
      { flag: COLD_FORGE_FLAGS.set, not: true },
    ]);
    const set = DIALOGUES['npc.brannoc']!.nodes['cold']!.choices!.find(
      (c) => c.next === 'cold_set',
    )!;
    expect(set.if).toEqual([{ item: 'item.lost_tongs', atLeast: 3 }]);
    expect(set.do).toEqual([
      { takeItem: 'item.lost_tongs', qty: 3 },
      { setFlag: COLD_FORGE_FLAGS.set },
    ]);
  });

  it('its sites are fixtures placed in the spec, on open ground', () => {
    const files = bakeRegion(IRONVALE, STAMPS);
    const solid = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `ironvale/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] !== 0;
    };
    for (const site of IV_SINGULAR_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      expect(
        IRONVALE.placements.some(
          (p) => 'kind' in p && p.kind === site.kind && p.x === site.x && p.y === site.y,
        ),
        site.kind,
      ).toBe(true);
      expect.soft(solid(site.x, site.y), `${site.kind} at ${site.x},${site.y}`).toBe(false);
    }
  });
});
