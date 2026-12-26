import { describe, expect, it } from 'vitest';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { gridFromDef, TRANSPARENT } from '../../src/content/sprites/grid';
import { UI_ICONS } from '../../src/content/sprites/ui/icons';

/** Two icons with less than this share of their pixels different are one picture with a mark on it. */
const APART = 0.35;

describe('technique icons (G4 playtest, POW-M9-21)', () => {
  const all = Object.values(TECHNIQUES);
  const drawn = new Map(UI_ICONS.map((s) => [s.id, s]));

  it('gives every technique its own icon, so swapping one for another changes the button', () => {
    const seen = new Map<string, string>();
    for (const t of all) {
      const other = seen.get(t.icon);
      expect(other, `${t.id} shares ${t.icon} with ${other}`).toBeUndefined();
      seen.set(t.icon, t.id);
    }
  });

  it('draws every icon a technique names', () => {
    for (const t of all) expect(drawn.has(t.icon), `${t.id}: ${t.icon}`).toBe(true);
  });

  it('draws each as a picture of its own, not another one with a badge', () => {
    const art = all.flatMap((t) => {
      const def = drawn.get(t.icon);
      return def ? [{ id: t.icon, px: gridFromDef(def, 'base') }] : [];
    });
    const alike: string[] = [];
    art.forEach((a, i) => {
      for (const b of art.slice(i + 1)) {
        let ink = 0;
        let same = 0;
        a.px.forEach((v, k) => {
          const w = b.px[k] as number;
          if (v === TRANSPARENT && w === TRANSPARENT) return;
          ink++;
          if (v === w) same++;
        });
        if (1 - same / ink < APART) alike.push(`${a.id} and ${b.id}`);
      }
    });
    expect(alike).toEqual([]);
  });
});
