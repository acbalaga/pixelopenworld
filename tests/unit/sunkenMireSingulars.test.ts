import { describe, expect, it } from 'vitest';
import { STEALTH_WATCH } from '../../src/content/balance/watchers';
import { GOALS, GUILD, POST_DOORS } from '../../src/content/balance/guilds';
import {
  SM_BELL,
  SM_HIDDEN_FLAGS,
  SM_LIGHT_JAR,
  SM_REED_SHRINE,
  SM_SINGULAR_SITES,
} from '../../src/content/pois/sunkenMireSingularSites';
import { indexedRegion } from '../../src/content/regionIndex';
import { findPlace } from '../../src/content/registry';
import { SINGULARS } from '../../src/content/singulars';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { GUILDS } from '../../src/content/travelers/guilds';
import { FIXTURES } from '../../src/content/world/fixtures';
import { SUNKEN_MIRE } from '../../src/content/world/regions/sunken_mire/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { TIME } from '../../src/content/balance/time';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { useGadget } from '../../src/sim/gadgets';
import {
  atOwnHall,
  currentGoals,
  goalsFor,
  guildSystem,
  joinGuild,
  postDoor,
} from '../../src/sim/guild';
import { addItem, countItem } from '../../src/sim/items';
import { destroy } from '../../src/sim/kernel/entities';
import { clearEvents, emit } from '../../src/sim/kernel/events';
import { px, SUBPX } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { spawnNpc } from '../../src/sim/systems/npcs';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { DAY_TICKS } from '../../src/sim/time';
import { sightPx, watcherOf } from '../../src/sim/watchers';
import { CHUNK_TILES, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/** Sunken Mire's hidden quests, the night post and who sees it (POW-M9-03 part B, regions/05 9 and 11). */
function game(): { s: SimState; me: number } {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'sunken_mire';
  s.world = { solidAt: () => 0 };
  const f = feetAt(300, 300);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const progress = (s: SimState, me: number, id: string) =>
  s.entities.comps.journal[me]!.singulars[id];
const used = (s: SimState, me: number, id: number, kind: string): void => {
  clearEvents(s.events);
  emit(s.events, { type: 'fixtureUsed', id, who: me, kind });
  singularsSystem(s);
};
const bagOf = (s: SimState, me: number) => s.entities.comps.inventory[me]!;
/** A tick a minute into `phase` of `day`. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

describe('Sunken Mire hidden quests', () => {
  it('are four, each with its text, and none says how it starts', () => {
    const mine = Object.values(SINGULARS).filter((d) => d.region === 'sunken_mire');
    // With those that end in a shape (POW-M10-09, tests/sim/forms).
    expect(mine.map((d) => d.id).sort()).toEqual([
      'singular.bell_below',
      'singular.same_step',
      'singular.still_pool',
      'singular.ten_lights',
    ]);
    for (const d of mine) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t.steps.length, d.id).toBe(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join('\n')).not.toMatch(/[—–]/);
    }
  });

  it('The Bell Below: rung at dusk on three different days, and at no other hour', () => {
    const { s, me } = game();
    const bell = spawnFixture(s, SM_BELL, 20, 20);
    const id = 'singular.bell_below';
    s.worldTick = tickOf(1, 'day');
    used(s, me, bell, SM_BELL);
    expect(progress(s, me, id)).toBeUndefined();
    for (const day of [1, 1, 2]) {
      s.worldTick = tickOf(day, 'dusk');
      used(s, me, bell, SM_BELL);
    }
    expect(progress(s, me, id)).toMatchObject({ step: 0, done: false });
    used(s, me, bell, SM_BELL);
    expect(progress(s, me, id)!.done).toBe(false);
    s.worldTick = tickOf(5, 'dusk');
    used(s, me, bell, SM_BELL);
    expect(progress(s, me, id)!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.hand_bell')).toBe(1);
  });

  it('The Same Step: a Row Sentry watched for five whole rounds', () => {
    const { s, me } = game();
    const round = (kind: string): void => {
      clearEvents(s.events);
      emit(s.events, { type: 'roundWatched', who: me, id: 1, kind });
      singularsSystem(s);
      s.tick++;
    };
    round('creature.the_sexton');
    expect(progress(s, me, 'singular.same_step')).toBeUndefined();
    for (let i = 0; i < 4; i++) round('creature.row_sentry');
    expect(progress(s, me, 'singular.same_step')!.done).toBe(false);
    round('creature.row_sentry');
    expect(progress(s, me, 'singular.same_step')!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.grey_cloak')).toBe(1);
    expect(countItem(bagOf(s, me), 'item.manual_ambush')).toBe(1);
  });

  it('Ten Small Lights: ten jars, then the empty shrine after dark', () => {
    const { s, me } = game();
    const jars = Array.from({ length: 10 }, (_, i) =>
      spawnFixture(s, SM_LIGHT_JAR, 20 + i * 2, 20),
    );
    const shrine = spawnFixture(s, SM_REED_SHRINE, 20, 40);
    for (const j of [jars[0]!, ...jars.slice(0, 9)]) used(s, me, j, SM_LIGHT_JAR);
    expect(s.entities.comps.journal[me]!.flags).not.toContain(SM_HIDDEN_FLAGS.freed);
    used(s, me, jars[9]!, SM_LIGHT_JAR);
    expect(s.entities.comps.journal[me]!.flags).toContain(SM_HIDDEN_FLAGS.freed);
    s.worldTick = tickOf(3, 'day');
    used(s, me, shrine, SM_REED_SHRINE);
    expect(progress(s, me, 'singular.ten_lights')!.done).toBe(false);
    s.worldTick = tickOf(3, 'night');
    used(s, me, shrine, SM_REED_SHRINE);
    expect(progress(s, me, 'singular.ten_lights')!.done).toBe(true);
    expect(countItem(bagOf(s, me), 'item.candle_hat')).toBe(1);
  });

  it('stand on open ground in the baked map, ten jars among them', () => {
    const files = bakeRegion(SUNKEN_MIRE, STAMPS);
    expect(SM_SINGULAR_SITES.filter((x) => x.kind === SM_LIGHT_JAR)).toHaveLength(10);
    for (const site of SM_SINGULAR_SITES) {
      expect(FIXTURES[site.kind], site.kind).toBeDefined();
      const c = decodeChunk(
        files.get(
          `sunken_mire/chunk-${Math.floor(site.x / CHUNK_TILES)}-${Math.floor(site.y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      expect
        .soft(
          c.collision[(site.y % CHUNK_TILES) * CHUNK_TILES + (site.x % CHUNK_TILES)],
          `${site.kind} ${site.x},${site.y}`,
        )
        .toBe(0);
    }
  });

  it('the hand bell makes a hunter lose track, is kept, and rests between rings', () => {
    const { s, me } = game();
    const inv = bagOf(s, me);
    addItem(inv, 'item.hand_bell', 1);
    const slot = inv.slots.findIndex((x) => x?.item === 'item.hand_bell');
    const p = s.entities.comps.pos[me]!;
    const foe = spawnCreature(s, 'creature.mire_hound', p.x / SUBPX + 40, p.y / SUBPX, -1);
    const ai = s.entities.comps.ai[foe]!;
    ai.target = me;
    ai.state = 'chase' as typeof ai.state;
    expect(useGadget(s, me, slot)).toBe(true);
    expect(ai.target).toBeNull();
    expect(countItem(inv, 'item.hand_bell')).toBe(1);
    ai.target = me;
    useGadget(s, me, slot);
    expect(ai.target).toBe(me);
  });
});

describe('who sees a quiet hand', () => {
  it('someone near who faces the avatar, and nobody behind their back or far off', () => {
    const { s, me } = game();
    const p = s.entities.comps.pos[me]!;
    // A person looks out from their door, toward the bottom of the screen.
    const who = spawnNpc(s, 'npc.bede', 0, 0);
    const put = (dx: number, dy: number): void => {
      s.entities.comps.pos[who] = { x: p.x + dx * SUBPX, y: p.y + dy * SUBPX };
    };
    put(0, -40);
    expect(watcherOf(s, me)).toBe(who);
    put(0, 40);
    expect(watcherOf(s, me)).toBeNull();
    put(0, -(STEALTH_WATCH.reachPx + 8));
    expect(watcherOf(s, me)).toBeNull();
    destroy(s.entities, who);
  });

  it('Stealth shortens it, and running or stilts lengthen it', () => {
    const { s, me } = game();
    const base = sightPx(s, me);
    s.entities.comps.skills[me]!.points['skill.stealth'] = 50;
    expect(sightPx(s, me)).toBeLessThan(base);
    s.stilts = me;
    const up = sightPx(s, me);
    s.entities.comps.vel[me] = { x: 1000, y: 0 };
    expect(sightPx(s, me)).toBeGreaterThan(up);
  });
});

describe("the Stiltwalkers' hall and night post (guild 11)", () => {
  const post = GOALS[11]!.find((g) => g.kind === 'post')!;

  it('is at Halfway House, with a post of its own', () => {
    expect(GUILDS.find((g) => g.id === 11)!.hall).toBe('halfway.hall');
    const s = createDemoState(5, 0, 'slice');
    s.world = { solidAt: () => 0 };
    spawnFixture(s, 'fixture.guild_hall_stiltwalkers', 10, 10);
    const me = createAvatar(s, px(10 * 16 + 8), px(11 * 16 + 14));
    s.entities.comps.avatar[me]!.facing = 0;
    s.entities.comps.skills[me]!.points['skill.stealth'] = 25;
    expect(joinGuild(s, me, 11)).toBe(true);
    expect(atOwnHall(s, me)).toBe(true);
    expect(FIXTURES['fixture.sm_hall_loft_door']!.opensFor).toEqual({
      request: 'request.post_three_doors',
      guild: 11,
    });
  });

  it('goes to doors of the Mire that stand on its map', () => {
    for (const d of POST_DOORS) {
      expect(indexedRegion('place', d), d).toBe('sunken_mire');
      expect(findPlace(d)?.spot, d).toBeDefined();
    }
  });

  it('leaves one antidote at each door in turn, after dark, with nobody looking', () => {
    const { s, me } = game();
    s.guild.id = 11;
    let week = 0;
    while (!goalsFor(s.seed, 11, week).some((g) => g.kind === 'post')) week++;
    s.guild.week = week;
    s.guild.progress = Array.from({ length: GUILD.goalsPerWeek }, () => 0);
    s.guild.paid = Array.from({ length: GUILD.goalsPerWeek }, () => 0);
    delete s.clock;
    const i = currentGoals(s).findIndex((g) => g.def.kind === 'post');
    addItem(bagOf(s, me), post.thing, post.qty + 1);
    const step = (door: string): number => {
      const r = findPlace(door)!.spot!.rect;
      s.entities.comps.pos[me] = feetAt(r.x + 1, r.y + r.h + 1);
      clearEvents(s.events);
      guildSystem(s);
      return s.guild.progress[i]!;
    };
    s.worldTick = tickOf(1, 'day');
    expect(step(postDoor(week, 0)), 'by day').toBe(0);
    s.worldTick = tickOf(1, 'night');
    // Somebody on the step, looking.
    const r = findPlace(postDoor(week, 0))!.spot!.rect;
    const who = spawnNpc(s, 'npc.bede', r.x + 1, r.y + r.h - 1);
    expect(step(postDoor(week, 0)), 'watched').toBe(0);
    destroy(s.entities, who);
    for (let n = 0; n < post.qty; n++) {
      expect(step(postDoor(week, n)), `door ${n + 1}`).toBe(n + 1);
      expect(step(postDoor(week, n)), 'the same door again').toBe(n + 1);
    }
    expect(countItem(bagOf(s, me), post.thing)).toBe(1);
  });
});
