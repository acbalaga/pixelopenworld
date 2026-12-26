import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import { SPRITES } from '../../src/content/sprites';
import { OPENING_FRAMES, fixtureFrame, openingFrame } from '../../src/render/fixtureFrame';

// A fixture asks the atlas for a frame by its type. A frame the sprite does not have throws inside
// the render loop and the game stops drawing (a vent on the plate sprite did exactly that).
describe('fixture sprite frames', () => {
  const sheet = new Map(SPRITES.map((s) => [s.id, new Set(Object.keys(s.frames))]));

  it('every fixture that is drawn has the frame its type asks for, shut and open', () => {
    const missing: string[] = [];
    for (const [kind, def] of Object.entries(FIXTURES)) {
      if (!def.sprite || def.type === 'waystone') continue;
      const frames = sheet.get(def.sprite);
      if (!frames) {
        missing.push(`${kind}: no sprite ${def.sprite}`);
        continue;
      }
      for (const open of [false, true]) {
        const f = fixtureFrame(def.type, open);
        if (!frames.has(f)) missing.push(`${kind} (${def.type}, open ${open}): ${def.sprite}#${f}`);
      }
    }
    expect(missing).toEqual([]);
  });

  // The sand hatches of the Glass Desert and the doors of the Crown are drawn shut and open, with
  // nothing between. Opening one asked for `opening_0` and stopped the game.
  it('every door, gate and chest can be drawn at each step of its opening', () => {
    const missing: string[] = [];
    let plain = 0;
    for (const [kind, def] of Object.entries(FIXTURES)) {
      if (!def.sprite || (def.type !== 'door' && def.type !== 'gate' && def.type !== 'chest'))
        continue;
      const frames = sheet.get(def.sprite)!;
      for (let k = 0; k <= OPENING_FRAMES[def.type]; k++) {
        const f = openingFrame(def.type, k, (name) => frames.has(name));
        if (f !== null && !frames.has(f)) missing.push(`${kind}: ${def.sprite}#${f}`);
        if (k === 0 && f === null) plain++;
      }
    }
    expect(missing).toEqual([]);
    expect(plain).toBeGreaterThan(0);
    expect(openingFrame('gate', 1, () => true)).toBe('opening_1');
    expect(openingFrame('gate', 3, () => true)).toBeNull();
  });
});
