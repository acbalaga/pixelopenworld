import { describe, expect, it, vi } from 'vitest';
import { MUSIC_TUNABLES as M } from '../../src/content/balance/audio';
import { BANDS, INSTRUMENTS } from '../../src/content/audio/instruments';
import { SFX } from '../../src/content/audio/sfx';
import { LAND_MUSIC, TRACKS } from '../../src/content/audio/tracks';
import { TUNES } from '../../src/content/audio/tunes';
import { OUTDOORS } from '../../src/content/world/rooms';
import { Conductor, fightMusic, placeMusic, type Scene } from '../../src/platform/audio/conductor';
import { sceneOf } from '../../src/platform/audio/scene';
import { arrange, RANGE } from '../../src/platform/audio/score/arrange';
import type { SoundReply } from '../../src/platform/audio/maker';
import { renderEffect } from '../../src/platform/audio/score/effects';
import { mix, stream } from '../../src/platform/audio/score/mix';
import {
  hzOf,
  midiOf,
  readChords,
  readFigure,
  readLine,
  scaleOf,
  scaleStep,
} from '../../src/platform/audio/score/notation';
import { playNote } from '../../src/platform/audio/score/voices';
import { findAvatar } from '../../src/shared/summary';
import { createDemoState } from '../../src/sim/state';
import { spawnCreature } from '../../src/sim/combat/enemy';

const PHRASES = ['a1', 'a2', 'a3', 'b1', 'b2'] as const;
const RATE = 16_000;

describe('notation', () => {
  it('reads notes, rests, rows and stress', () => {
    expect(midiOf('A4')).toBe(69);
    expect(hzOf(midiOf('C4'))).toBeCloseTo(261.63, 1);
    const l = readLine('D5! F5:2 . | A3+C4:3 G4,');
    expect(l.rows).toBe(8);
    expect(l.notes.map((n) => [n.row, n.rows, n.midi])).toEqual([
      [0, 1, 74],
      [1, 2, 77],
      [4, 3, 57],
      [4, 3, 60],
      [7, 1, 67],
    ]);
    expect(l.notes[0]!.vel).toBeGreaterThan(l.notes[1]!.vel);
    expect(l.notes[4]!.vel).toBeLessThan(l.notes[1]!.vel);
    expect(() => readLine('H5')).toThrow();
    expect(() => readLine('D5:x')).toThrow();
  });

  it('plays a figure over chords, and splits a bar between two', () => {
    const c = readChords('Dm F_C', 6);
    expect(c.map((x) => x.rows)).toEqual([6, 3, 3]);
    const f = readFigure(c, 'b--2.(02)', 'D3', 0.6);
    expect(f.rows).toBe(12);
    // D in the bass and held, then the fifth, then two at once.
    expect(f.notes.slice(0, 4).map((n) => [n.row, n.rows, n.midi])).toEqual([
      [0, 3, 50],
      [3, 1, 57],
      [5, 1, 50],
      [5, 1, 57],
    ]);
    expect(() => readFigure(c, 'b?', 'D3', 0.6)).toThrow();
    expect(() =>
      readChords('Dm', 6).map((x) => readFigure([{ ...x, name: 'H' }], 'b', 'D3', 1)),
    ).toThrow();
  });

  it('finds a second voice within the scale', () => {
    const d = scaleOf('D E F G A B C');
    expect(scaleStep(d, midiOf('D5'), -5)).toBe(midiOf('F4'));
    expect(scaleStep(d, midiOf('B4'), 2)).toBe(midiOf('D5'));
    expect(scaleStep(d, midiOf('C#5'), 2)).toBeNull();
  });
});

describe('the tunes', () => {
  it.each(Object.entries(TUNES))('%s: every phrase is four full bars, in its scale', (_, t) => {
    const scale = scaleOf(t.scale);
    for (const p of PHRASES) {
      const bars = t[p].split('|').map((b) => readLine(b).rows);
      expect(bars, p).toEqual([t.bar, t.bar, t.bar, t.bar]);
      expect(
        readChords(t.chords[p], t.bar).reduce((n, c) => n + c.rows, 0),
        p,
      ).toBe(4 * t.bar);
      for (const n of readLine(t[p]).notes) expect(scale, p).toContain(n.midi % 12);
    }
    // It ends where it began to be at home.
    const last = readLine(t.a3).notes.at(-1)!;
    expect(last.midi % 12).toBe(scale[0]);
  });

  it('no two are the same melody', () => {
    const shapes = Object.values(TUNES).map((t) =>
      readLine(t.a1)
        .notes.map((n, _, all) => `${n.midi - all[0]!.midi}:${n.rows}`)
        .join(' '),
    );
    expect(new Set(shapes).size).toBe(shapes.length);
  });
});

describe('the tracks', () => {
  it('are about as many as the plan asks for, each with its own id', () => {
    expect(TRACKS.length).toBeGreaterThanOrEqual(40);
    expect(new Set(TRACKS.map((t) => t.id)).size).toBe(TRACKS.length);
  });

  it.each(TRACKS.map((t) => [t.id, t] as const))(
    '%s is half a minute or more, in range',
    (_, t) => {
      const s = arrange(t);
      expect(s.sec).toBeGreaterThanOrEqual(30);
      // Past this one tune would be most of what a phone is asked to keep.
      expect(s.sec).toBeLessThanOrEqual(90);
      let notes = 0;
      for (const p of s.parts)
        for (const n of p.notes) {
          notes++;
          expect(n.at).toBeLessThan(s.sec);
          expect(n.vel).toBeGreaterThan(0);
          expect(n.midi).toBeGreaterThanOrEqual(RANGE.low - 2);
          expect(n.midi).toBeLessThanOrEqual(RANGE.high);
        }
      expect(notes).toBeGreaterThan(100);
    },
  );

  it('every land has a day, a night and a fight, and every part of a band is an instrument', () => {
    const ids = new Set(TRACKS.map((t) => t.id));
    for (const [land, m] of Object.entries(LAND_MUSIC))
      for (const id of Object.values(m)) expect(ids.has(id), `${land} ${id}`).toBe(true);
    for (const b of Object.values(BANDS))
      for (const k of ['lead', 'second', 'pluck', 'bright', 'drum', 'tick', 'shake'] as const)
        expect(Object.keys(INSTRUMENTS)).toContain(b[k]);
  });

  it('a loop is whole: even, never clipped, and its end runs into its start', () => {
    const t = TRACKS.find((x) => x.id === 'music.whisperwood_fight')!;
    const s = arrange(t);
    const play = () =>
      mix(s.parts, { rate: RATE, sec: s.sec, hall: s.hall, level: s.level, seed: 7 });
    const [l, r] = play();
    expect(l.length).toBe(Math.round(s.sec * RATE));
    let peak = 0;
    let step = 0;
    for (const x of [l, r])
      for (let i = 0; i < x.length; i++) {
        peak = Math.max(peak, Math.abs(x[i]!));
        if (i) step = Math.max(step, Math.abs(x[i]! - x[i - 1]!));
      }
    expect(peak).toBeGreaterThan(0.2);
    expect(peak).toBeLessThan(0.96);
    expect(Math.abs(l[0]! - l[l.length - 1]!)).toBeLessThan(step);
    // The same tune every time it is made.
    expect(play()[0].subarray(0, 4000)).toEqual(l.subarray(0, 4000));
  });
});

describe('the audio worker', () => {
  it('hands a tune over in pieces that make the whole, the one asked for last first', async () => {
    let ask: (e: { data: unknown }) => void = () => {};
    const got: SoundReply[] = [];
    vi.stubGlobal('self', {
      addEventListener: (_: string, f: typeof ask) => (ask = f),
      postMessage: (r: SoundReply) => got.push(r),
    });
    await import('../../src/platform/audio/audioWorker');
    ask({ data: { type: 'effect', id: 'sfx.ui_tap' } });
    ask({ data: { type: 'tune', id: 'music.nowhere' } });
    ask({ data: { type: 'tune', id: 'music.saltreach_night' } });
    await vi.waitFor(() => expect(got.at(-1)?.id).toBe('music.nowhere'), { timeout: 10_000 });
    vi.unstubAllGlobals();
    expect([...new Set(got.map((r) => r.id))]).toEqual([
      'sfx.ui_tap',
      'music.saltreach_night',
      'music.nowhere',
    ]);
    expect(got.at(-1)!.sides).toEqual([]);
    const pieces = got.slice(1, -1);
    expect(pieces.length).toBeGreaterThan(10);
    let at = 0;
    for (const p of pieces) {
      expect(p.sides).toHaveLength(2);
      expect(p.at).toBe(at);
      at += p.sides[0]!.length;
    }
    expect(at).toBe(pieces[0]!.of);
  });
});

describe('the instruments', () => {
  /** Cents from `hz`, by how well the sound matches itself many periods on. */
  function cents(x: Float32Array, hz: number): number {
    const from = Math.floor(0.1 * RATE);
    const n = Math.floor(0.15 * RATE);
    const turns = Math.max(1, Math.round(0.08 * hz));
    const like = (lag: number): number => {
      let s = 0;
      for (let i = 0; i < n; i++) s += x[from + i]! * x[from + i + lag]!;
      return s;
    };
    const about = Math.round((RATE / hz) * turns);
    let best = about;
    const half = Math.ceil(RATE / hz / 2);
    for (let lag = about - half; lag <= about + half; lag++) if (like(lag) > like(best)) best = lag;
    const [a, b, c] = [like(best - 1), like(best), like(best + 1)];
    return 1200 * Math.log2(hz / (RATE / ((best + (a - c) / (2 * (a - 2 * b + c))) / turns)));
  }
  it.each(['lute', 'harp', 'oud', 'flute', 'whistle', 'reed', 'fiddle', 'dulcimer'] as const)(
    '%s is in tune',
    (id) => {
      for (const note of ['D3', 'A3', 'D4', 'A4', 'D5']) {
        const hz = hzOf(midiOf(note));
        const x = playNote({ rate: RATE, rand: stream(3) }, INSTRUMENTS[id], hz, 0.6, 0.8);
        expect(Math.abs(cents(x, hz)), note).toBeLessThan(6);
      }
    },
  );
});

describe('the effects', () => {
  it.each(SFX.map((s) => [s.id, s] as const))(
    '%s can be heard, is short, and never clips',
    (_, s) => {
      const x = renderEffect(s, RATE);
      let peak = 0;
      for (const v of x) peak = Math.max(peak, Math.abs(v));
      expect(peak).toBeGreaterThan(0.02);
      expect(peak).toBeLessThan(1);
      expect(x.length / RATE).toBeLessThan(2.5);
      // It starts and ends at nothing, so it never clicks.
      expect(Math.abs(x[0]!)).toBeLessThan(0.05);
      expect(Math.abs(x[x.length - 1]!)).toBeLessThan(0.05);
    },
  );
});

const walk = (over: Partial<Scene> = {}): Scene => ({
  region: 'whisperwood',
  night: false,
  spot: 'open',
  foes: 0,
  great: false,
  ...over,
});

describe('what is heard where', () => {
  it('a land by day and by night, its town, its dungeons, the sea, a fair and a room', () => {
    expect(placeMusic(walk())).toBe('music.whisperwood_day');
    expect(placeMusic(walk({ night: true }))).toBe('music.whisperwood_night');
    expect(placeMusic(walk({ spot: 'town' }))).toBe('music.whisperwood_town');
    expect(placeMusic(walk({ spot: 'town', night: true }))).toBe('music.whisperwood_night');
    expect(placeMusic(walk({ spot: 'below' }))).toBe('music.halls');
    expect(placeMusic(walk({ spot: 'below', region: 'frostspine' }))).toBe('music.wells');
    expect(placeMusic(walk({ spot: 'below', region: 'ironvale' }))).toBe('music.works');
    expect(placeMusic(walk({ spot: 'below', region: 'undercroft' }))).toBe('music.undercroft_day');
    expect(placeMusic(walk({ spot: 'indoors' }))).toBe('music.home');
    expect(placeMusic(walk({ spot: 'sea', region: 'saltreach' }))).toBe('music.sea');
    expect(placeMusic(walk({ spot: 'fair', night: true }))).toBe('music.fair');
  });
  it('nothing where the dark listens, and nothing past the edge', () => {
    expect(placeMusic(walk({ spot: 'hush' }))).toBeNull();
    expect(fightMusic(walk({ spot: 'hush', great: true }))).toBeNull();
    expect(placeMusic(walk({ region: 'unwritten' }))).toBeNull();
    expect(fightMusic(walk({ region: 'unwritten' }))).toBeNull();
  });
});

describe('the conductor', () => {
  const DAY = 'music.whisperwood_day';
  /** Plays scenes a quarter second at a time, and lists each change with when it came. */
  function play(scenes: [Partial<Scene>, number][], rounds = () => 0): [number, string | null][] {
    const c = new Conductor();
    const out: [number, string | null][] = [];
    let now = 0;
    let on: string | null = null;
    for (const [s, sec] of scenes)
      for (const end = now + sec; now < end; now += 0.25) {
        const { track } = c.step(walk(s), now, on ? { id: on, rounds: rounds() } : null);
        if (track !== on || out.length === 0) out.push([now, (on = track)]);
      }
    return out;
  }

  it('starts with the place, and a step through a gate and back changes nothing', () => {
    expect(
      play([
        [{}, 5],
        [{ spot: 'town' }, 2],
        [{}, 5],
      ]),
    ).toEqual([[0, DAY]]);
    const [, town] = play([
      [{}, 5],
      [{ spot: 'town' }, 9],
    ]);
    expect(town).toEqual([5 + M.settle, 'music.whisperwood_town']);
  });

  it('a brush with one creature changes nothing; a real fight does, and outlasts the last blow', () => {
    expect(
      play([
        [{}, 5],
        [{ foes: 1 }, 2],
        [{}, 10],
      ]),
    ).toHaveLength(1);
    expect(
      play([
        [{}, 5],
        [{ foes: 1 }, 10],
        [{}, 10],
      ]),
    ).toEqual([
      [0, DAY],
      [5 + M.brush, 'music.whisperwood_fight'],
      [14.75 + M.linger, DAY],
    ]);
    // A crowd is a fight at once.
    expect(
      play([
        [{}, 5],
        [{ foes: M.crowd }, 1],
      ])[1],
    ).toEqual([5, 'music.whisperwood_fight']);
  });

  it('a great foe takes over from a small fight, and holds the music to the end', () => {
    expect(
      play([
        [{ foes: 3 }, 3],
        [{ foes: 2, great: true }, 3],
        [{ foes: 1 }, 3],
      ]),
    ).toEqual([
      [0, 'music.whisperwood_fight'],
      [3, 'music.boss'],
    ]);
  });

  it('rests after a tune has gone round, and a new place ends the rest', () => {
    let r = 0;
    const turns = (): number => r;
    const c = new Conductor();
    expect(c.step(walk(), 0, null).track).toBe(DAY);
    r = M.rounds;
    expect(c.step(walk(), 100, { id: DAY, rounds: turns() }).track).toBeNull();
    expect(c.step(walk(), 100 + M.rest - 1, null).track).toBeNull();
    expect(c.step(walk(), 100 + M.rest, null).track).toBe(DAY);
    c.step(walk(), 200, { id: DAY, rounds: M.rounds });
    c.step(walk({ spot: 'town' }), 201, null);
    expect(c.step(walk({ spot: 'town' }), 201 + M.settle, null).track).toBe(
      'music.whisperwood_town',
    );
  });
});

describe('the scene read from the game', () => {
  const room = { ...OUTDOORS };
  it('counts who is fighting the player, and nobody else', () => {
    const s = createDemoState(1, 0, 'slice');
    const me = findAvatar(s)!;
    expect(sceneOf(s, me, room)).toMatchObject({ region: 'dawnmeadow', foes: 0, great: false });
    const a = spawnCreature(s, 'creature.mossling', 200, 200, -1);
    const b = spawnCreature(s, 'creature.mossling', 220, 200, -1);
    Object.assign(s.entities.comps.ai[a]!, { target: me, state: 'approach' });
    Object.assign(s.entities.comps.ai[b]!, { target: me, state: 'warn' });
    expect(sceneOf(s, me, room).foes).toBe(1);
    s.entities.comps.fighter[a]!.state = 'dead';
    expect(sceneOf(s, me, room).foes).toBe(0);
  });
  it('knows a dungeon, and the dark that listens', () => {
    const s = createDemoState(1, 0, 'slice');
    const me = findAvatar(s)!;
    const cave = { id: 'room.x', x0: 0, y0: 0, x1: 9, y1: 9 };
    expect(sceneOf(s, me, cave).spot).toBe('below');
    expect(sceneOf(s, me, { ...cave, deaf: true as const }).spot).toBe('hush');
  });
});
