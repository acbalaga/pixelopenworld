import { describe, expect, it } from 'vitest';
import '../support/content';
import { FORM, FORM_IDS, formFlag, FORMS, THIN_TILES, type FormId } from '../../src/content/forms';
import { TIME } from '../../src/content/balance/time';
import { ECHO_LINES } from '../../src/content/chat/stories';
import {
  FORM_DIAL,
  FORM_HOWL,
  FORM_LAMP,
  FORM_POOL,
  FORM_SITES,
  FORM_SITTER,
} from '../../src/content/pois/formSites';
import { FORM_SINGULARS } from '../../src/content/singulars/forms';
import { FORM_S } from '../../src/content/strings/forms';
import { SINGULAR_TEXT } from '../../src/content/strings/singulars';
import { TILESET } from '../../src/content/world/tileset';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { hitUnit } from '../support/hit';
import { formNoticePct, formOf, formsKnown } from '../../src/sim/forms';
import type { Command } from '../../src/sim/kernel/commands';
import { clearEvents, emit, type SimEvent } from '../../src/sim/kernel/events';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { swimDrain } from '../../src/sim/swim';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { nudge } from '../../src/sim/systems/movement';
import { singularsSystem } from '../../src/sim/systems/singulars';
import { DAY_TICKS } from '../../src/sim/time';
import { Solid } from '../../src/sim/world/chunk';
import { walk } from '../support/onFoot';

/** The six shapes (POW-M10-09): what each gives, what each takes, and that it can always be put off. */
const tickOf = (day: number, phase: string): number => {
  let m = 0;
  for (const p of TIME.phases) {
    if (p.phase === phase) break;
    m += p.minutes;
  }
  return day * DAY_TICKS + (m + 1) * TIME.ticksPerMinute - TIME.startMinute * TIME.ticksPerMinute;
};

function game(on: FormId | null = null, phase = 'night') {
  const s = createDemoState(11, 0, 'slice');
  s.region = 'dawnmeadow';
  s.world = { solidAt: () => 0 };
  s.weatherOverride = 'clear';
  s.worldTick = tickOf(3, phase);
  const f = feetAt(191, 140);
  const me = createAvatar(s, f.x, f.y);
  const flags = s.entities.comps.journal[me]!.flags;
  if (on) flags.push(formFlag(on));
  const go = (n: number, c: Command[] = []): SimEvent[] => {
    const out: SimEvent[] = [];
    for (let i = 0; i < n; i++) {
      stepWorld(s, me, { commands: i === 0 ? c : [], worldTick: s.worldTick });
      out.push(...s.events.list);
    }
    return out;
  };
  s.tick = 1000;
  go(2);
  if (on) go(1, [{ type: 'form', form: on }]);
  return { s, me, go, flags };
}
const refusals = (e: SimEvent[]): string[] =>
  e.flatMap((x) => (x.type === 'formRefused' ? [x.why] : []));

describe('the six shapes', () => {
  it('each have a name, what they give and what they take, and all but one a body', () => {
    for (const id of FORM_IDS) {
      expect(FORM_S.names[id] && FORM_S.gives[id] && FORM_S.takes[id], id).toBeTruthy();
      expect(FORMS[id].sprite !== undefined, id).toBe(id !== 'echo');
    }
    for (const t of THIN_TILES) expect((TILESET as readonly string[]).includes(t), t).toBe(true);
  });

  it('are taken only when known, and are always put off again', () => {
    const { s, me, go, flags } = game();
    expect(formsKnown(s, me)).toEqual([]);
    go(1, [{ type: 'form', form: 'wolf' }]);
    expect(formOf(s, me)).toBeNull();
    for (const id of FORM_IDS) {
      flags.push(formFlag(id));
      go(FORM.every, [{ type: 'form', form: id }]);
      expect(formOf(s, me)?.id, id).toBe(id);
      const out = go(1, [{ type: 'form', form: null }]);
      expect(formOf(s, me), id).toBeNull();
      expect(out.some((e) => e.type === 'formChanged' && e.lost === null)).toBe(true);
      go(FORM.every);
    }
  });

  it('are not a trick for a fight: a moment has to pass between two', () => {
    const { s, me, go, flags } = game('wolf');
    flags.push(formFlag('stone'));
    expect(refusals(go(1, [{ type: 'form', form: 'stone' }]))).toEqual(['soon']);
    go(FORM.every);
    go(1, [{ type: 'form', form: 'stone' }]);
    expect(formOf(s, me)?.id).toBe('stone');
    s.entities.comps.fighter[me]!.state = 'hurt';
    s.tick += FORM.every;
    expect(refusals(go(1, [{ type: 'form', form: 'wolf' }]))).toEqual(['here']);
    // Oneself again, though, at any moment.
    go(1, [{ type: 'form', form: null }]);
    expect(formOf(s, me)).toBeNull();
  });

  it('are gone when their wearer goes down', () => {
    const { s, me, go } = game('stone');
    s.entities.comps.fighter[me]!.state = 'dead';
    expect(go(1).some((e) => e.type === 'formChanged' && e.lost === 'down')).toBe(true);
    expect(formOf(s, me)).toBeNull();
  });
});

describe('the wolf', () => {
  const speed = (on: FormId | null): number => {
    const { s, me, go } = game(on);
    go(30, [{ type: 'move', dir: 2 }]);
    return s.entities.comps.vel[me]!.x;
  };
  it('runs faster, and so does nobody else', () => {
    expect(speed('wolf') / speed(null)).toBeCloseTo(1.3, 1);
    expect(speed('stone') / speed(null)).toBeCloseTo(0.85, 1);
  });
  it('cannot trade, and can fight', () => {
    const { go } = game('wolf');
    expect(refusals(go(1, [{ type: 'sell', shop: 'shop.x', slot: 0, qty: 1 } as never]))).toEqual([
      'trade',
    ]);
    expect(refusals(go(1, [{ type: 'attack' }]))).toEqual([]);
  });
});

describe('the wisp', () => {
  it('goes through a fence, and not through a wall, a cliff or water', () => {
    const fence = (TILESET as readonly string[]).indexOf('tile.fence_h');
    for (const [solid, object, on, passes] of [
      [Solid.Full, fence, 'wisp', true],
      [Solid.Full, fence, null, false],
      [Solid.Full, 0, 'wisp', false],
      [Solid.Chasm, 0, 'wisp', false],
    ] as const) {
      const { s, me } = game(on);
      s.world = {
        solidAt: (x: number) => (x >= 193 ? solid : 0),
        objectAt: (x: number) => (x >= 193 ? object : 0),
      };
      let moved = 0;
      for (let i = 0; i < 40; i++) moved += nudge(s, me, 256, 0).x;
      moved += Array.from({ length: 60 }, () => nudge(s, me, 256, 0).x).reduce((a, b) => a + b, 0);
      expect(moved === 100 * 256, `${solid} ${object} ${on}`).toBe(passes);
    }
  });
  it('put off inside a fence, stands beside it and can walk away', () => {
    const fence = (TILESET as readonly string[]).indexOf('tile.fence_h');
    for (const into of [200, 2048, 3800])
      for (const dir of [0, 2, 4, 6] as const) {
        const { s, me, go } = game('wisp');
        s.world = {
          solidAt: (_x: number, y: number) => (y === 141 ? Solid.Full : 0),
          objectAt: (_x: number, y: number) => (y === 141 ? fence : 0),
        };
        const p = s.entities.comps.pos[me]!;
        p.y = 142 * 4096 - into;
        go(1, [{ type: 'form', form: null }]);
        const at = { ...p };
        expect(Math.abs(at.y - (142 * 4096 - into))).toBeLessThan(2 * 4096);
        for (let i = 0; i < 40; i++) go(1, [{ type: 'move', dir }]);
        // Away from the fence and along it. Toward it, it is a fence again.
        const south = at.y > 142 * 4096;
        const toward = dir === (south ? 0 : 4);
        expect(Math.abs(p.x - at.x) + Math.abs(p.y - at.y) > 4 * 4096, `${into} ${dir}`).toBe(
          !toward,
        );
      }
  });
  it('has no hands for a weapon, and says so', () => {
    const { s, me, go } = game('wisp');
    s.tick = 1200;
    const out = go(1, [{ type: 'guard', on: true }]);
    expect(refusals(out)).toEqual(['hands']);
    go(1, [{ type: 'attack' }]);
    expect(s.entities.comps.fighter[me]!.state).toBe('idle');
  });
});

describe('the stone and the tide', () => {
  it('a stone takes far less from a blow, and fire hurts a tideling twice as much', () => {
    const taken = (on: FormId | null, elem?: string): number => {
      const { s, me } = game(on);
      s.entities.comps.combatant[me]!.defense = 40;
      return hitUnit(s, me, { power: 200, ...(elem ? { elem } : {}) });
    };
    expect(taken('stone')).toBeLessThan(taken(null) * 0.85);
    const plain = taken(null, 'ember');
    expect(taken('tide', 'ember') / plain).toBeCloseTo(2, 1);
    expect(taken('tide')).toBe(taken(null));
  });
  it('water is a wall to a stone, and it never walks on in', () => {
    const { s, me } = game('stone');
    s.world = { solidAt: (x: number) => (x >= 193 ? Solid.Water : 0) };
    let moved = 0;
    for (let i = 0; i < 100; i++) moved += nudge(s, me, 256, 0).x;
    expect(moved).toBeLessThan(100 * 256);
  });
  it('a tideling does not tire in the water', () => {
    expect(FORMS.tide.mods).toEqual([{ stat: 'swimDrainPct', pct: -100 }]);
    expect(swimDrain(1000, 0, 10, 0)).toBeGreaterThan(0);
  });
});

describe('the shade', () => {
  it('is hardly noticed after dark, and is by day', () => {
    const { s, me } = game('shade');
    expect(formNoticePct(s, me)).toBe(FORM.shadeNoticePct);
    s.worldTick = tickOf(3, 'day');
    expect(formNoticePct(s, me)).toBe(100);
  });
  it('is worn away by daylight, down to a fifth, and then it is over', () => {
    const { s, me, go } = game('shade', 'day');
    const p = s.entities.comps.pools[me]!;
    const out = go(FORM.day.every * 40);
    expect(out.some((e) => e.type === 'formChanged' && e.lost === 'day')).toBe(true);
    expect(p.hp).toBeGreaterThan(0);
    expect(formOf(s, me)).toBeNull();
  });
  it('is safe at night, and under the ground', () => {
    const { s, me, go } = game('shade', 'night');
    const hp = s.entities.comps.pools[me]!.hp;
    go(FORM.day.every * 5);
    s.region = 'undercroft';
    s.worldTick = tickOf(3, 'day');
    go(FORM.day.every * 5);
    expect(s.entities.comps.pools[me]!.hp).toBeGreaterThanOrEqual(hp);
    expect(formOf(s, me)?.id).toBe('shade');
  });
});

describe('the echo', () => {
  it('cannot be answered', () => {
    const { go } = game('echo');
    expect(refusals(go(1, [{ type: 'poke', slot: 4 } as never]))).toEqual(['answer']);
  });
  it('has lines of its own to hear, none of which explains anything', () => {
    expect(new Set(ECHO_LINES).size).toBe(ECHO_LINES.length);
    for (const l of ECHO_LINES)
      expect(l).not.toMatch(/[\u2013\u2014]|\b(echo|keeper|server|bot)\b/i);
  });
});

describe('the hidden quests behind five of them', () => {
  const send = (s: SimState, me: number, e: SimEvent): void => {
    clearEvents(s.events);
    s.tick++;
    emit(s.events, e);
    singularsSystem(s);
  };
  const at = (region: string, kind: string) => {
    const g = game(null);
    g.s.region = region;
    const id = spawnFixture(g.s, kind, 191, 141);
    const use = (day: number, phase: string, weather = 'clear'): void => {
      g.s.worldTick = tickOf(day, phase);
      g.s.weatherOverride = weather as never;
      send(g.s, g.me, { type: 'fixtureUsed', id, who: g.me, kind });
    };
    const sleep = (): void =>
      send(g.s, g.me, { type: 'sleptOutdoors', who: g.me, wake: null } as SimEvent);
    const skill = (k: string, n: number): void => {
      g.s.entities.comps.skills[g.me]!.points[k] = n;
    };
    return { ...g, id, use, sleep, skill };
  };

  it('are written like the others, and give nothing away', () => {
    expect(
      FORM_SINGULARS.map((d) => d.reward.flatMap((r) => ('setFlag' in r ? [r.setFlag] : []))),
    ).toEqual(['tide', 'wolf', 'stone', 'wisp', 'shade'].map((f) => [formFlag(f as FormId)]));
    for (const d of FORM_SINGULARS) {
      const t = SINGULAR_TEXT[d.id]!;
      expect(t.steps, d.id).toHaveLength(d.steps.length);
      expect([...t.steps, t.done, t.chronicle].join(' ')).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it('stand where a walk can reach them', () => {
    for (const [region, sites] of Object.entries(FORM_SITES)) {
      const near = walk(region);
      for (const v of sites) expect(near([v.x, v.y]), v.kind).toBe(true);
    }
  });

  it('the pool: three wet days, a night beside it, and under, for a swimmer', () => {
    const g = at('sunken_mire', FORM_POOL);
    for (const d of [1, 2]) g.use(d, 'day', 'rain');
    g.use(3, 'day', 'clear');
    g.sleep();
    g.skill('skill.athletics', 60);
    g.use(3, 'night');
    expect(formsKnown(g.s, g.me)).toEqual([]);
    g.use(4, 'day', 'rain');
    g.sleep();
    g.skill('skill.athletics', 39);
    g.use(4, 'night');
    expect(formsKnown(g.s, g.me)).toEqual([]);
    g.skill('skill.athletics', 40);
    g.use(4, 'night');
    expect(formsKnown(g.s, g.me)).toEqual(['tide']);
  });

  it('the scratched stone: meat three nights running, a night there, and an answer in the snow', () => {
    const g = at('frostspine', FORM_HOWL);
    const meat = (day: number): void => {
      g.s.worldTick = tickOf(day, 'night');
      const e = { type: 'itemDropped', who: g.me, item: 'item.raw_meat', qty: 1, pickup: -1 };
      send(g.s, g.me, e as unknown as SimEvent);
    };
    for (const d of [1, 2, 4, 5, 6]) meat(d);
    g.sleep();
    g.skill('skill.survival', 40);
    g.use(7, 'night', 'clear');
    expect(formsKnown(g.s, g.me)).toEqual([]);
    g.use(7, 'night', 'snow');
    expect(formsKnown(g.s, g.me)).toEqual(['wolf']);
  });

  it('the sitter: five dawns running, a night of snow, and one more dawn', () => {
    const g = at('frostspine', FORM_SITTER);
    for (const d of [1, 2, 3, 4, 5]) g.use(d, 'dawn');
    g.use(5, 'night', 'snow');
    g.use(6, 'dawn');
    expect(formsKnown(g.s, g.me)).toEqual([]);
    g.skill('skill.delving', 40);
    g.use(6, 'dawn');
    expect(formsKnown(g.s, g.me)).toEqual(['stone']);
  });

  it('the lamp: lit at three dusks, put out at dawn, and a light hung beside it', () => {
    const g = at('glass_desert', FORM_LAMP);
    for (const d of [1, 2, 5]) g.use(d, 'dusk');
    g.use(6, 'dawn');
    g.s.worldTick = tickOf(6, 'night');
    send(g.s, g.me, { type: 'lanternHung', who: g.me, x: 191, y: 142 } as SimEvent);
    expect(formsKnown(g.s, g.me)).toEqual(['wisp']);
  });

  it('the dial: three days, a dusk and a night, for someone quiet', () => {
    const g = at('crown', FORM_DIAL);
    for (const d of [1, 2, 3]) g.use(d, 'day');
    g.use(3, 'dusk');
    g.skill('skill.stealth', 40);
    g.use(3, 'night');
    expect(formsKnown(g.s, g.me)).toEqual(['shade']);
  });
});
