import { describe, expect, it } from 'vitest';
import { SFX } from '../../src/content/audio/sfx';
import { INPUT_TUNABLES as T } from '../../src/content/balance/input';
import { ATTACKS } from '../../src/content/combat/attacks';
import { TECHNIQUE_LIST } from '../../src/content/combat/techniques';
import { hapticFor, sfxFor } from '../../src/platform/combatFx';
import { computeLayout } from '../../src/platform/input/layout';
import { TouchController } from '../../src/platform/input/touch';
import { telegraphOf } from '../../src/render/telegraph';
import { spawnCreature } from '../../src/sim/combat/enemy';
import { startAttack } from '../../src/sim/combat/fighter';
import { inShape } from '../../src/sim/combat/geometry';
import { createDemoState } from '../../src/sim/state';
import { instantButtons } from '../../src/ui/hud/instantButtons';

/** What a fight shows and hears, and buttons that answer the finger (POW-M8-21). */
const layout = computeLayout(390, 844, false, { scheme: 'classic' });
const mid = (b: 'dodge' | 'attack' | 'tech1' | 'quick'): [number, number] => {
  const r = layout.buttons[b]!;
  return [r.x + r.w / 2, r.y + r.h / 2];
};

describe('buttons', () => {
  it('a press of any length short of a hold fires, once', () => {
    for (const b of ['tech1', 'quick', 'dodge'] as const)
      for (const ms of [40, 200, T.tapMaxMs + 1, 320, T.holdMs - 1]) {
        const c = new TouchController(layout);
        c.down(1, ...mid(b), 0);
        c.up(1, ...mid(b), ms);
        expect(c.sample(ms).buttonsPressed, `${b} ${ms}`).toEqual([b]);
        expect(c.sample(ms + 33).buttonsPressed).toEqual([]);
      }
  });
  it('an instant button fires as the finger lands and never twice, however long it is held', () => {
    const c = new TouchController(layout);
    c.setInstant(new Set(['dodge']));
    c.down(1, ...mid('dodge'), 0);
    expect(c.sample(1).buttonsPressed).toEqual(['dodge']);
    const late = c.sample(T.holdMs + 50);
    expect(late.buttonsPressed).toEqual([]);
    expect(late.buttonsHeld.has('dodge')).toBe(false);
    c.up(1, ...mid('dodge'), T.holdMs + 60);
    expect(c.sample(T.holdMs + 61).buttonsPressed).toEqual([]);
  });
  it('a technique that is aimed keeps tap and hold apart; one that is not is instant', () => {
    const aimed = TECHNIQUE_LIST.find((t) => t.kind === 'active' && t.aim === 'line')!;
    const plain = TECHNIQUE_LIST.find((t) => t.kind === 'active' && t.aim !== 'line')!;
    const set = instantButtons([aimed.id, plain.id, null, null]);
    expect([...set].sort()).toEqual(['attack', 'dodge', 'tech2']);
  });
});

describe('every creature attack can be read', () => {
  const creature = Object.values(ATTACKS).filter((a) => a.family === 'creature');
  it.each(creature.map((a) => [a.id, a] as const))('%s marks the ground and sounds', (id, a) => {
    const s = createDemoState(1, 0, 'slice');
    const who = spawnCreature(s, 'creature.mossling', 200, 200, -1);
    expect(startAttack(s, who, id, { x: 260, y: 200 })).toBe(true);
    s.entities.comps.fighter[who]!.t = 0;
    const t = telegraphOf(s, who);
    expect(t).not.toBeNull();
    // The mark covers the ground straight ahead that the blow covers.
    if (t?.kind === 'arc' && a.shape.kind === 'arc') {
      expect(t.reach).toBe(a.shape.reach);
      expect(
        inShape(a.shape, { x: t.dx, y: t.dy }, { x: t.dx * t.reach, y: t.dy * t.reach }, 0),
      ).toBe(true);
    }
    const sound = sfxFor({ type: 'attackStarted', id: who, attack: id }, 0);
    expect(new Set(SFX.map((x) => x.id)).has(sound ?? '')).toBe(true);
  });
  it("the player's own swings cut the air, and nobody else's do", () => {
    const swing = { type: 'attackStarted', id: 0, attack: 'attack.sword_slash' } as const;
    expect(sfxFor(swing, 0)).toBe('sfx.swing');
    expect(sfxFor(swing, 7)).toBeNull();
  });
});

describe('guard feedback', () => {
  it('is felt by the player only', () => {
    expect(hapticFor({ type: 'parried', who: 0, src: 1 }, 0)).not.toBeNull();
    expect(hapticFor({ type: 'parried', who: 3, src: 1 }, 0)).toBeNull();
    expect(sfxFor({ type: 'guardBroken', who: 0 }, 0)).toBe('sfx.hit_heavy');
  });
});
