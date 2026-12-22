import { describe, expect, it } from 'vitest';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { TILESET } from '../../src/content/world/tileset';

/**
 * G4 playtest: every way on inside a dungeon looked like a secret door, because the portals had no
 * art. Each portal a person can walk through from inside a room now has an arch, in the wall
 * behind it or on its own tile.
 */
describe('dungeon doorways (POW-M5-20)', () => {
  for (const d of ALL_BUILT_DUNGEONS) {
    it(`${d.def.id}: every way on shows an arch`, () => {
      const stamps = d.stamps;
      const archNear = (room: string, t: { x: number; y: number }): boolean => {
        const i = d.def.rooms.findIndex((r) => r.id === room);
        const { legend, layers } = stamps[i]!;
        const rows = layers.object ?? [];
        // An arch by the tile it is, whichever side of the room it is cut into.
        const arch = (c: string | undefined): boolean =>
          /_door_[nesw]$|_arch$|door/.test(TILESET[(legend[c ?? ' ']?.object ?? 0) - 1] ?? '');
        return [
          [0, 0],
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ].some(([dx, dy]) => arch(rows[t.y + dy!]?.[t.x + dx!]));
      };
      const s = d.spec;
      for (const e of s.edges) {
        if (e.via) continue;
        expect(archNear(e.from, e.at), `${e.from} to ${e.to}`).toBe(true);
        if (e.kind === 'open' || e.kind === 'locked')
          expect(archNear(e.to, e.arrive), `${e.to} back to ${e.from}`).toBe(true);
      }
      // A ladder up to the open world (the Switchyard's cage) wears its own art, not an arch.
      if (!s.mouth.via) expect(archNear(s.def.entrance, s.mouth.exit), 'the way out').toBe(true);
    });
  }
});
