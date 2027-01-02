import { describe, expect, it } from 'vitest';
import { NameTags, keepOut, type NameTag } from '../../src/render/nameTags';

const view = { w: 195, h: 422 };
const you = { x: 97, y: 200 };
const tag = (slot: number, x: number, y: number, title = 0): NameTag => ({
  slot,
  x,
  y,
  name: 40,
  title,
});

describe('names over heads', () => {
  it('names the nearest of two people who stand together', () => {
    const at = new NameTags().place([tag(1, 110, 120), tag(2, 100, 124)], you, view, []);
    expect([...at.keys()]).toEqual([2]);
  });

  it('names both when there is room', () => {
    const at = new NameTags().place([tag(1, 150, 200), tag(2, 60, 200)], you, view, []);
    expect([...at.keys()].sort()).toEqual([1, 2]);
  });

  it('does not swap names back and forth as two people shuffle', () => {
    const tags = new NameTags();
    const named = (...t: NameTag[]): number[] => [...tags.place(t, you, view, []).keys()];
    expect(named(tag(1, 97, 150), tag(2, 110, 148))).toEqual([1]);
    expect(named(tag(1, 110, 148), tag(2, 97, 150))).toEqual([1]);
    // Once the other is plainly nearer, it takes the name.
    expect(named(tag(1, 97, 100), tag(2, 97, 104), tag(3, 110, 108))).toEqual([1]);
    expect(named(tag(1, 97, 140), tag(2, 110, 148 + 32))[0]).toBe(2);
  });

  it('keeps a name whole at the edge of the screen, and leaves out people past it', () => {
    const at = new NameTags().place(
      [tag(1, 3, 200), tag(2, 193, 300), tag(3, 230, 250)],
      you,
      view,
      [],
    );
    expect(at.get(1)!.x).toBe(21);
    expect(at.get(2)!.x).toBe(174);
    expect(at.has(3)).toBe(false);
  });

  it('shows a title on someone near, and only the name where a title has no room', () => {
    const near = new NameTags().place([tag(1, 97, 190, 50), tag(2, 30, 60, 50)], you, view, []);
    expect(near.get(1)).toEqual({ x: 97, title: true });
    expect(near.get(2)!.title).toBe(false);
  });

  it('stays clear of the bars and the buttons', () => {
    const out = keepOut({ x: 0, y: 0, w: 195, h: 422 }, 0.5);
    const at = new NameTags().place(
      [tag(1, 20, 20), tag(2, 170, 50), tag(3, 100, 60)],
      you,
      view,
      out,
    );
    expect([...at.keys()]).toEqual([3]);
  });
});
