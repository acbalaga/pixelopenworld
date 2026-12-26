import { describe, expect, it } from 'vitest';
import '../support/setup';
import { ATTACKS } from '../../src/content/combat/attacks';
import {
  EVENT_FX,
  HIT_FX,
  PIECES,
  PINNED,
  SCHOOL_PIECE,
  SKILL_FX,
  STATUS_FX,
  WRAPPED,
  type Part,
} from '../../src/content/combat/skillFx';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { SPRITES } from '../../src/content/sprites';
import { SkillFx, type SkillPen } from '../../src/render/skillFx';
import { shotSprite } from '../../src/render/shots';
import { skillStage } from '../support/skillStage';

/**
 * Every spell and skill shows when it is used (POW-M9-21, owner 2026-12-26: "the fire/flame ring
 * doesn't have any drawing or sprite. Other spells too"). A technique added with no drawing fails here.
 */
const ACTIVE = Object.values(TECHNIQUES).filter((t) => t.kind === 'active');
const frames = new Map(SPRITES.map((s) => [s.id, new Set(Object.keys(s.frames))]));
const TICK = 1000 / 30;
/** Everything a phone is asked to draw for one skill at its fullest. */
const MOST = 400;

interface Mark {
  what: string;
  x: number;
  y: number;
}
/** Casts a technique on the stage and writes down everything its drawing put on the screen. */
function cast(id: string, still = false, ticks = 60) {
  const { s, me, tick, press } = skillStage(id);
  const c = s.entities.comps;
  const names: string[] = [];
  const fx = new SkillFx(
    s,
    (sprite, frame) => names.push(`${sprite}#${frame}`) - 1,
    () => 27,
  );
  const at = { x: c.pos[me]!.x / 256, y: c.pos[me]!.y / 256 };
  const shows: Mark[][] = [];
  let posed = false;
  let used = false;
  let shots = 0;
  fx.onTick(tick(), 0);
  for (let t = 1; t <= ticks; t++) {
    const marks: Mark[] = [];
    const pen: SkillPen = {
      drawSprite: (_l, h, x, y) => void marks.push({ what: names[h] as string, x, y }),
      drawRect: (_l, x, y, w, h) => void marks.push({ what: 'rect', x: x + w / 2, y: y + h / 2 }),
      drawLight: (_l, x, y) => void marks.push({ what: 'light', x, y }),
    };
    const events = t === 1 ? tick(press) : tick();
    used ||= events.some((e) => e.type === 'techniqueUsed' && e.who === me);
    fx.onTick(events, t * TICK);
    fx.draw(pen, { x: at.x - 400, y: at.y - 400, w: 800, h: 800 }, t * TICK, still);
    posed ||= c.fighter[me]!.state === 'attack' || fx.pose(me, t * TICK) !== null;
    for (const p of c.projectile.keys()) {
      const pr = c.projectile[p];
      if (!pr) continue;
      shots++;
      expect(frames.has(`proj.${shotSprite(pr)}`), shotSprite(pr)).toBe(true);
    }
    shows.push(marks);
  }
  return { shows, posed, used, shots, at };
}

describe('drawings of spells and skills', () => {
  it('has one for every active technique, and none for anything else', () => {
    expect(Object.keys(SKILL_FX).sort()).toEqual(ACTIVE.map((t) => t.id).sort());
  });

  it('names only pictures that are drawn, with the frames they have', () => {
    for (const [name, n] of Object.entries(PIECES))
      expect(frames.get(`fx.sk_${name}`)?.size, name).toBe(n);
    const parts: Part[] = [
      ...Object.values(SKILL_FX).flatMap((f) => [
        ...(f.cast ?? []),
        ...(f.go ?? []),
        ...(f.song ?? []),
        ...(f.sung ?? []),
      ]),
      ...Object.values(STATUS_FX).flat(),
      ...Object.values(EVENT_FX).flatMap((f) => f.parts),
      ...HIT_FX.spell,
      ...HIT_FX.arms,
      ...PINNED,
      ...WRAPPED,
    ];
    for (const p of parts) if (p.of && p.of !== 'wind') expect(PIECES[p.of], p.of).toBeDefined();
    for (const p of Object.values(SCHOOL_PIECE)) expect(p === 'wind' || p in PIECES).toBe(true);
  });

  it.each(ACTIVE.map((t) => t.id))('%s moves the body and shows on the ground', (id) => {
    const { shows, posed, used } = cast(id);
    expect(used, 'the stage lets it be used').toBe(true);
    expect(posed, 'the body does something').toBe(true);
    const pictures = shows.flat().filter((m) => m.what !== 'light');
    expect(pictures.length, 'something is drawn').toBeGreaterThan(3);
    expect(Math.max(...shows.map((m) => m.length))).toBeLessThanOrEqual(MOST);
    // Its own drawing, and not only the spark that any blow leaves on what it hits.
    const f = SKILL_FX[id];
    expect([...(f?.cast ?? []), ...(f?.go ?? []), ...(f?.song ?? [])].length).toBeGreaterThan(0);
  });

  const rings = ACTIVE.filter(
    (t) =>
      ATTACKS[t.id]?.shape.kind === 'circle' &&
      SKILL_FX[t.id]?.go?.some((p) => p.lay === 'ring' && !p.ink && (p.to ?? 1) === 1),
  );
  it.each(rings.map((t) => t.id))('%s reaches as far as it hits, and no farther', (id) => {
    const shape = ATTACKS[id]?.shape;
    const radius = shape?.kind === 'circle' ? shape.radius : 0;
    const piece = SKILL_FX[id]?.go?.find((p) => p.lay === 'ring' && (p.to ?? 1) === 1)?.of ?? '';
    const { shows, at } = cast(id);
    const far = Math.max(
      ...shows
        .flat()
        .filter((m) => m.what.startsWith(`fx.sk_${piece}`))
        .map((m) => Math.hypot(m.x - at.x, m.y - at.y)),
    );
    expect(far).toBeGreaterThan(radius * 0.85);
    // A foe pushed back carries its own spark a little past the edge.
    if (id === 'technique.ember_flame_ring') expect(far).toBeLessThan(radius + 16);
  });

  it('includes the ring of fire that was asked for', () => {
    expect(rings.map((t) => t.id)).toContain('technique.ember_flame_ring');
    const { shows } = cast('technique.ember_flame_ring');
    expect(
      Math.max(...shows.map((m) => m.filter((x) => /flame/.test(x.what)).length)),
    ).toBeGreaterThan(20);
  });

  it('stands still with reduced motion', () => {
    const ringOf = (still: boolean): string[] =>
      cast('technique.tide_spring_tide', still)
        .shows.map((m) =>
          m
            .filter((x) => /wave/.test(x.what))
            .map((x) => `${x.x},${x.y}`)
            .join(' '),
        )
        .filter((x) => x !== '');
    const [a, b] = [new Set(ringOf(true)), new Set(ringOf(false))];
    expect(a.size).toBeLessThan(4);
    expect(b.size).toBeGreaterThan(8);
  });

  it('gives a shot of every school its own picture', () => {
    const plain = SPRITES.find((s) => s.id === 'proj.none');
    for (const element of ['ember', 'tide', 'gale', 'stone', 'hexing', 'archery'] as const) {
      const art = SPRITES.find((s) => s.id === `proj.${shotSprite({ element })}`);
      expect(art?.id, element).toBe(`proj.${element}`);
      expect(art).not.toBe(plain);
    }
  });
});
