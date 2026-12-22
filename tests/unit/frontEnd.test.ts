import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BROW_COUNT, EYE_COUNT, MARK_COUNT, MOUTH_COUNT } from '../../src/content/dolls/parts';
import { PALETTE } from '../../src/content/sprites/palette';
import { GATE_H, GATE_W, gatePicture, gateStone, OPEN } from '../../src/content/sprites/ui/gate';
import { UI_STRINGS } from '../../src/content/strings/ui';
import { ORIGIN_IDS } from '../../src/content/world/origins';
import { WAYSTONES } from '../../src/content/world/waystones';
import { ORIGIN_SCENERY, SCENERY } from '../../src/ui/dom/scenery';
import { lastPlace } from '../../src/ui/menu/lastPlace';
import { findAvatar } from '../../src/shared/summary';
import { createAvatar } from '../../src/sim/avatar';
import { createDemoState, type SimState } from '../../src/sim/state';
import { splashSvg } from '../../tools/splash/art';

// POW-M12-07C: the loading splash, the title and the setup.
const manifest = JSON.parse(readFileSync('baked/manifest.json', 'utf8')) as {
  sprites: Record<string, { group: string }>;
};

describe('the gate', () => {
  it('is a closed ring round its opening, in palette colors', () => {
    const g = gateStone();
    expect(g).toHaveLength(GATE_H);
    expect(g.every((r) => r.length === GATE_W)).toBe(true);
    for (let y = 1; y < GATE_H - 1; y++)
      for (let x = 1; x < GATE_W - 1; x++)
        if (g[y]![x] === OPEN)
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ] as const)
            expect(g[y + dy]![x + dx], `${x},${y}`).not.toBe(-1);
    for (const t of [0, 3.3, 61])
      expect(gatePicture(t).every((r) => r.every((c) => c >= -1 && c < PALETTE.length))).toBe(true);
  });

  it('is the picture in the page (run `npm run splash` after changing it)', () => {
    expect(readFileSync('index.html', 'utf8')).toContain(splashSvg());
  });
});

describe('scenery', () => {
  it('has a place for every origin, and draws only what every start has loaded', () => {
    for (const id of ORIGIN_IDS) expect(ORIGIN_SCENERY[id], id).toBeDefined();
    expect(new Set(Object.values(ORIGIN_SCENERY)).size).toBe(ORIGIN_IDS.length);
    for (const [id, s] of Object.entries(SCENERY))
      for (const sprite of [...s.ground, ...(s.low?.tiles ?? []), ...s.things.map((t) => t[0])])
        expect(manifest.sprites[sprite]?.group, `${id}: ${sprite}`).toBe('core');
  });
});

describe('setup choices', () => {
  it('names every eye, brow, mouth and mark, each once', () => {
    const S = UI_STRINGS.setup;
    for (const [names, count] of [
      [S.eyeNames, EYE_COUNT],
      [S.browNames, BROW_COUNT],
      [S.mouthNames, MOUTH_COUNT],
      [S.markNames, MARK_COUNT],
    ] as const) {
      expect(names).toHaveLength(count);
      expect(new Set(names).size).toBe(count);
    }
  });
});

describe('the last place', () => {
  /** A state whose avatar stands on a tile. */
  const at = (tx: number, ty: number): SimState => {
    const st = createDemoState(1, 0, 'dawnmeadow');
    st.world = { solidAt: (): number => 0 };
    createAvatar(st, (tx * 16 + 8) * 256, (ty * 16 + 8) * 256);
    return st;
  };

  it('names the Waystone nearby and the region, or the region alone in the wild', () => {
    const w = WAYSTONES.dawnmeadow!.find((s) => s.id === 'millbrook')!;
    expect(lastPlace(at(w.x, w.y + 1), 'dawnmeadow', 'Dawnmeadow')).toEqual({
      name: 'Millbrook, Dawnmeadow',
      scenery: 'town',
    });
    expect(lastPlace(at(240, 330), 'dawnmeadow', 'Dawnmeadow')).toEqual({
      name: 'Dawnmeadow',
      scenery: 'meadow',
    });
    expect(lastPlace(at(20, 20), 'saltreach', 'Saltreach').scenery).toBe('shore');
  });

  it('says something usable for a save with no place in it', () => {
    const lost = at(200, 200);
    lost.entities.comps.pos[findAvatar(lost)!] = null;
    expect(lastPlace(lost, 'dawnmeadow', 'Dawnmeadow')).toEqual({
      name: 'Dawnmeadow',
      scenery: 'meadow',
    });
  });
});
