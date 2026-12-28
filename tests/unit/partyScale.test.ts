import { ODD } from '../../src/content/lore/oddities';
import { describe, expect, it } from 'vitest';
import { PARTY } from '../../src/content/balance/party';
import { createAvatar } from '../../src/sim/avatar';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { query } from '../../src/sim/kernel/entities';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimEvent } from '../../src/sim/kernel/events';
import { px } from '../../src/sim/kernel/fixed';
import { addMember, memberOf } from '../../src/sim/party';
import { spawnBoss } from '../../src/sim/systems/boss';
import { equip, give } from '../../src/sim/items';
import { recomputePools } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { crowdOf } from '../../src/sim/travelers/crowd';
import { standPx } from '../../src/sim/travelers/entities';
import { PLACE_LIST, SKILL_LIST } from '../../src/sim/travelers/lists';
import { partyScale } from '../../src/sim/partyScale';
import { findAvatar } from '../../src/shared/summary';

/**
 * Parties (POW-M5-07): the finder, answers, role AI and competence, downs, loot and departures.
 * Every fight here runs on the real sim (`stepWorld`), the clock following at 30 ticks a second.
 */
const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);
const EVENING = (MON + 2) * 86_400_000 + 20 * 3_600_000;
const OPEN = { solidAt: (): number => 0 };
const FOOD = 'item.dish_bread';
const SQUARE = standPx(0, PLACE_LIST.indexOf('hearthford.square'))!;

function world(seed: number, at = SQUARE): SimState {
  const s = createDemoState(seed, 0, 'slice');
  s.world = OPEN;
  s.weatherOverride = 'clear';
  createAvatar(s, px(at.x), px(at.y));
  s.worldTick = 9000;
  s.clock = { nowMs: EVENING, epochMs: EVENING - 5 * 86_400_000, tzOffsetMin: 0 };
  return s;
}

/** Runs ticks on the real sim. `policy` gives the avatar's commands each tick. */
function run(
  s: SimState,
  ticks: number,
  policy?: (s: SimState) => Command[],
  seen?: (e: SimEvent) => void,
): void {
  const me = findAvatar(s)!;
  for (let i = 0; i < ticks; i++) {
    const clock = { ...s.clock!, nowMs: s.clock!.nowMs + 33 };
    stepWorld(s, me, { commands: policy ? policy(s) : [], worldTick: s.worldTick + 1, clock });
    if (seen) for (const e of s.events.list) seen(e);
  }
}

/**
 * Online, free Travelers, for a party made by hand. Not the four who keep their own hours (POW-M10-06):
 * they are on in every seed, and the scale is judged over a party of anybody.
 */
const OWN_HOURS: readonly number[] = [ODD.mira.slot, ...ODD.clock.slots];
function freeSlots(s: SimState, n: number, want?: (slot: number) => boolean): number[] {
  const c = crowdOf(s);
  const out: number[] = [];
  for (let i = 0; i < 240 && out.length < n; i++)
    if (c.online[i] && !OWN_HOURS.includes(i) && !memberOf(s, i) && (!want || want(i))) out.push(i);
  return out;
}

function setRank(s: SimState, slot: number, skill: string, points: number): void {
  const idx = SKILL_LIST.indexOf(skill);
  const life = s.travelers[slot]!;
  life.build = life.build.filter(([k]) => k !== idx && k !== SKILL_LIST.indexOf('skill.mending'));
  life.build = life.build.map(([k, p]) => [k, Math.min(p, points)] as [number, number]);
  life.build.push([idx, points]);
  life.build.sort((a, b) => a[0] - b[0]);
}

const dist = (s: SimState, a: number, b: number): number => {
  const p = s.entities.comps.pos[a]!;
  const q = s.entities.comps.pos[b]!;
  return Math.hypot((p.x - q.x) / 256, (p.y - q.y) / 256);
};

/** The fights of the Rootway's Root Hall route, room by room, then Old Bramblehide (tools/fight-sim). */
const ROOTWAY_FIGHTS: { creature: string; count: number; boss?: string }[] = [
  { creature: 'creature.mossling', count: 3 },
  { creature: 'creature.mossling', count: 3 },
  { creature: 'creature.spitbloom', count: 1 },
  { creature: 'creature.glowcap', count: 3 },
  { creature: 'creature.root_grub', count: 3 },
  { creature: 'creature.bramble_boar', count: 1 },
  { creature: 'creature.old_bramblehide', count: 1, boss: 'boss.old_bramblehide' },
];

/** The plain player policy: lock the nearest, close in, swing, eat when hurt. */
function playerPolicy(s: SimState): Command[] {
  const me = findAvatar(s)!;
  const mp = s.entities.comps.pos[me]!;
  let best = -1;
  let bestD = 400;
  for (const id of query(s.entities, 'ai', 'fighter', 'pos')) {
    const f = s.entities.comps.fighter[id]!;
    if (f.team !== 1 || f.state === 'dead' || !s.entities.alive[id]) continue;
    const d = dist(s, id, me);
    if (d < bestD) {
      best = id;
      bestD = d;
    }
  }
  if (best < 0) return [{ type: 'move', dir: null }];
  const fp = s.entities.comps.pos[best]!;
  const dx = (fp.x - mp.x) / 256;
  const dy = (fp.y - mp.y) / 256;
  const cmds: Command[] = [];
  if (s.entities.comps.fighter[me]!.lock !== best)
    cmds.push({ type: 'lock', x: Math.round(fp.x / 256), y: Math.round(fp.y / 256 - 6) });
  const pools = s.entities.comps.pools[me]!;
  if (pools.hp < pools.hpMax * 0.4 && s.tick % 30 === 0) {
    const slot = s.entities.comps.inventory[me]!.slots.findIndex((x) => x?.item === FOOD);
    if (slot >= 0) cmds.push({ type: 'use', slot });
  }
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 6) : dy > 0 ? 4 : 0;
  if (bestD > 16) cmds.push({ type: 'move', dir: dir as 0 | 2 | 4 | 6 });
  else {
    cmds.push({ type: 'move', dir: null });
    cmds.push({ type: 'attack' });
  }
  return cmds;
}

function spawnFight(s: SimState, f: (typeof ROOTWAY_FIGHTS)[number]): number[] {
  const me = findAvatar(s)!;
  const mp = s.entities.comps.pos[me]!;
  const ids: number[] = [];
  for (let k = 0; k < f.count; k++) {
    const x = Math.round(mp.x / 256) + 40 + (k % 2) * 10;
    const y = Math.round(mp.y / 256) + (k - (f.count - 1) / 2) * 20;
    const id = f.boss ? spawnBoss(s, f.boss, x, y) : spawnCreature(s, f.creature, x, y, -1);
    const ai = s.entities.comps.ai[id];
    if (ai) {
      ai.provoked = true;
      ai.target = me;
    }
    ids.push(id);
  }
  return ids;
}

/** Down, or gone: an id can be taken by something new once a creature is gone, so the kind must match. */
const down = (s: SimState, id: number, kind: string): boolean =>
  !s.entities.alive[id] ||
  s.entities.comps.combatant[id]?.kind !== kind ||
  s.entities.comps.fighter[id]?.state === 'dead';

/** The Health scale of POW-M6-22: fixed at first engagement, 1 solo. */
function ready(seed: number, withParty: number, rank: number): { s: SimState; me: number } {
  const s = world(seed);
  run(s, 60);
  const me = findAvatar(s)!;
  s.entities.comps.skills[me]!.points['skill.blades'] = 8;
  for (const item of [
    'item.sword_rusty',
    'item.cap_leather',
    'item.jerkin_leather',
    'item.chaps_leather',
  ]) {
    give(s, me, item, 1, 'start');
    const inv = s.entities.comps.inventory[me]!;
    equip(
      s,
      me,
      inv.slots.findIndex((x) => x?.item === item),
    );
  }
  give(s, me, FOOD, 3, 'start');
  recomputePools(s, me);
  s.entities.comps.pools[me]!.hp = s.entities.comps.pools[me]!.hpMax;
  const slots = freeSlots(s, withParty);
  const skills = ['skill.shieldcraft', 'skill.blades', 'skill.mending'];
  slots.forEach((slot, i) => setRank(s, slot, skills[i % 3]!, rank));
  for (const slot of slots) addMember(s, slot, 'dungeon.rootway');
  run(s, 60);
  return { s, me };
}

/**
 * Seconds the Rootway's fights take, room by room, with a breather between. The player is kept on
 * their feet, so this measures how fast the room is cleared, which is what the scale is for. How
 * likely a fall is belongs to the fight-sim.
 */
function clearTimes(s: SimState, me: number): number[] {
  const times: number[] = [];
  for (const f of ROOTWAY_FIGHTS) {
    const foes = spawnFight(s, f);
    let t = 0;
    while (t < 30 * 300 && !foes.every((id) => down(s, id, f.creature))) {
      run(s, 30, playerPolicy);
      const pl = s.entities.comps.pools[me]!;
      pl.hp = pl.hpMax;
      t += 30;
      if (s.entities.comps.fighter[me]!.state === 'dead') return times;
    }
    times.push(t / 30);
    run(s, PARTY.reviveTicks + 30);
  }
  return times;
}

/** The entity of a member's slot. */
const entOfSlot = (s: SimState, slot: number): number => s.crowd?.entOf[slot] ?? -1;

describe('creatures scale with the party (POW-M6-22)', () => {
  it('the formula: solo is 1, three rank 0 Travelers 1.72, three at rankFull 2.8, bosses use their own', () => {
    const s = world(31);
    run(s, 60);
    expect(partyScale(s, false)).toBe(1);
    const slots = freeSlots(s, 3);
    slots.forEach((slot) => setRank(s, slot, 'skill.blades', 0));
    for (const slot of slots) addMember(s, slot, 'dungeon.rootway');
    expect(partyScale(s, false)).toBeCloseTo(1 + 3 * 0.6 * 0.4, 10);
    expect(partyScale(s, false)).toBeCloseTo(1.72, 10);
    expect(partyScale(s, true)).toBeCloseTo(1 + 3 * 0.5 * 0.4, 10);
    slots.forEach((slot) => setRank(s, slot, 'skill.blades', PARTY.rankFull));
    expect(partyScale(s, false)).toBeCloseTo(2.8, 10);
    expect(partyScale(s, true)).toBeCloseTo(1 + 3 * 0.5, 10);
  });

  it('a solo player never scales anything', () => {
    const { s, me } = ready(32, 0, 0);
    const foe = spawnCreature(s, 'creature.mossling', 40, 0, -1);
    const base = s.entities.comps.pools[foe]!.hpMax;
    s.entities.comps.ai[foe]!.target = me;
    run(s, 5);
    expect(s.entities.comps.pools[foe]!.hpMax).toBe(base);
    expect(s.entities.comps.ai[foe]!.pscale).toBeUndefined();
  });

  it('fixes the scale at first engagement and ignores members joining, leaving or falling', () => {
    const { s, me } = ready(33, 3, 0);
    const mp = s.entities.comps.pos[me]!;
    const foe = spawnCreature(
      s,
      'creature.bramble_boar',
      Math.round(mp.x / 256) + 60,
      Math.round(mp.y / 256),
      -1,
    );
    const base = s.entities.comps.pools[foe]!.hpMax;
    const ai = s.entities.comps.ai[foe]!;
    ai.target = me;
    run(s, 2);
    expect(ai.pscale!.x).toBeCloseTo(1.72, 10);
    expect(s.entities.comps.pools[foe]!.hpMax).toBe(Math.round(base * 1.72));
    const fixed = s.entities.comps.pools[foe]!.hpMax;
    // A member leaves, another is downed, a rank jump: nothing moves.
    s.party!.members.pop();
    const m = s.party!.members[0]!;
    const ent = s.entities.comps.fighter[entOfSlot(s, m.slot)];
    if (ent) ent.state = 'dead';
    setRank(s, s.party!.members[1]!.slot, 'skill.blades', 50);
    run(s, 5);
    expect(s.entities.comps.pools[foe]!.hpMax).toBe(fixed);
    expect(ai.pscale!.x).toBeCloseTo(1.72, 10);
  });

  it('a creature that resets drops its scale and takes a new one next time', () => {
    const { s, me } = ready(34, 3, 0);
    const mp = s.entities.comps.pos[me]!;
    const foe = spawnCreature(
      s,
      'creature.mossling',
      Math.round(mp.x / 256) + 60,
      Math.round(mp.y / 256),
      -1,
    );
    const base = s.entities.comps.pools[foe]!.hpMax;
    const ai = s.entities.comps.ai[foe]!;
    ai.target = me;
    run(s, 2);
    expect(s.entities.comps.pools[foe]!.hpMax).toBeGreaterThan(base);
    // It loses the target and walks home.
    ai.target = null;
    ai.state = 'leash';
    for (let i = 0; i < 600 && ai.pscale; i++) run(s, 1);
    expect(ai.pscale).toBeUndefined();
    expect(s.entities.comps.pools[foe]!.hpMax).toBe(base);
    // A smaller party now: it rescales from the new party.
    s.party!.members.length = 1;
    ai.target = me;
    run(s, 2);
    expect(ai.pscale!.x).toBeCloseTo(1 + 0.6 * 0.4, 10);
  });

  it('scenario: the Rootway with three rank matched Travelers takes 0.7 to 1.3 times the solo time', () => {
    const total = (ts: number[]): number => ts.reduce((a, b) => a + b, 0);
    // Four seeds: each run is one dice sequence, so the ratio is judged over the lot.
    const seeds = [21, 22, 23, 24];
    let solo = 0;
    let party = 0;
    const lines: string[] = [];
    for (const seed of seeds) {
      const a = ready(seed, 0, 8);
      const at = clearTimes(a.s, a.me);
      const b = ready(seed, 3, 8);
      const bt = clearTimes(b.s, b.me);
      expect(at).toHaveLength(ROOTWAY_FIGHTS.length);
      expect(bt).toHaveLength(ROOTWAY_FIGHTS.length);
      solo += total(at);
      party += total(bt);
      lines.push(`seed ${seed}: solo ${total(at)} s, party ${total(bt)} s`);
    }
    const ratio = party / solo;
    console.log(`Rootway clear, ${lines.join('; ')}; party over solo ${ratio.toFixed(2)}`);
    expect(ratio).toBeGreaterThanOrEqual(0.7);
    expect(ratio).toBeLessThanOrEqual(1.3);
  });
});
