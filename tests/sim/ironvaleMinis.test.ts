import { describe, expect, it } from 'vitest';
import { FIXTURES } from '../../src/content/world/fixtures';
import {
  IV_MINIS,
  IV_MOUTHS,
  PASS_SHELTER_FLAG,
  ivMouthPortal,
} from '../../src/content/world/dungeons/ironvaleMinis';
import { IRONVALE_BUILT } from '../../src/content/world/dungeons/registry';
import { IRONVALE } from '../../src/content/world/regions/ironvale/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { createSpawner } from '../../src/sim/systems/spawner';
import { isUnseen, watched } from '../../src/sim/systems/unseen';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';
import { validateDungeon } from '../../tools/bake-world/validateDungeon';
import '../support/content';

/** Ironvale's twelve mini-dungeons and the Old Works Hall's watching statues (POW-M8-08 part B2c). */

describe("Ironvale's twelve mini-dungeons", () => {
  it('each is a mini, passes the validator, has its own mouth and a chest, and is built', () => {
    expect(IV_MINIS).toHaveLength(12);
    const portals = new Set<string>();
    for (const d of IV_MINIS) {
      expect(d.def.mini, d.def.id).toBe(true);
      expect(d.def.region).toBe('ironvale');
      expect(validateDungeon(d.def), d.def.id).toEqual([]);
      const n = d.def.id.replace('dungeon.', '');
      expect(IV_MOUTHS[n], n).toBeDefined();
      const at = ivMouthPortal(n);
      portals.add(`${at.x},${at.y}`);
      expect(FIXTURES[`fixture.${n}_mouth`]?.type).toBe('portal');
      expect(FIXTURES[`fixture.${n}_chest`]?.type, n).toBe('chest');
      expect(IRONVALE_BUILT).toContain(d);
    }
    expect(portals.size).toBe(12);
  });

  it('open on open ground in the baked region, each mouth with its way out free', () => {
    const files = bakeRegion(IRONVALE, STAMPS);
    const open = (x: number, y: number): boolean => {
      const c = decodeChunk(
        files.get(
          `ironvale/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
        ) as Uint8Array,
      );
      return c.collision[(y % CHUNK_TILES) * CHUNK_TILES + (x % CHUNK_TILES)] === Solid.None;
    };
    for (const d of IV_MINIS) {
      const n = d.def.id.replace('dungeon.', '');
      const at = ivMouthPortal(n);
      expect.soft(open(at.x, at.y + 1), `${n} below its mouth`).toBe(true);
    }
  });

  it("the three in Anvil Rest open in the town's lanes, and the storm hut by the pass shelter", () => {
    for (const n of ['im1', 'im3', 'im9']) {
      const at = ivMouthPortal(n);
      expect(at.x, n).toBeGreaterThanOrEqual(128);
      expect(at.x, n).toBeLessThan(224);
      expect(at.y, n).toBeGreaterThanOrEqual(128);
      expect(at.y, n).toBeLessThan(224);
      expect(IV_MOUTHS[n]!.stamp, n).toBeUndefined();
    }
    const hut = ivMouthPortal('im12');
    expect(Math.abs(hut.x - 210)).toBeLessThan(10);
    expect(Math.abs(hut.y - 43)).toBeLessThan(12);
  });

  it("the storm hut's chest holds the key to the ice chimney's last rest point", () => {
    expect(FIXTURES['fixture.im12_chest']?.setsFlag).toBe(PASS_SHELTER_FLAG);
  });

  it('asks a skill where the region doc does: Tinkering for the pump, Woodworking for the trestle', () => {
    expect(FIXTURES['fixture.im2_pump']?.needs).toEqual({ skill: 'skill.tinkering', points: 25 });
    expect(FIXTURES['fixture.im10_timbers']?.needs).toEqual({
      skill: 'skill.woodworking',
      points: 25,
    });
  });
});

describe('the Stone Sentinels (watching statues)', () => {
  /** A sentinel at tile 20, 20 and the avatar four tiles south of it, facing `facing`. */
  function rig(facing: number): { s: SimState; me: number; statue: number } {
    const s = createDemoState(9, 0, 'slice');
    s.region = 'ironvale';
    s.world = { solidAt: () => 0 };
    const f = feetAt(20, 24);
    const me = createAvatar(s, f.x, f.y);
    getComp(s.entities, me, 'avatar')!.facing = facing as 0;
    const sp = createSpawner(s, 'spawner.ivu_stone_sentinel', 20 * 16 + 8, 20 * 16 + 8);
    stepWorld(s, me, { commands: [] });
    const statue = getComp(s.entities, sp, 'spawner')!.members[0]!;
    return { s, me, statue };
  }
  const yOf = (r: ReturnType<typeof rig>): number => getComp(r.s.entities, r.statue, 'pos')!.y;
  const run = (r: ReturnType<typeof rig>, n: number): void => {
    // The avatar holds its facing: a step with no commands keeps it.
    for (let i = 0; i < n; i++) stepWorld(r.s, r.me, { commands: [] });
  };

  it('come from a spawner that marks them unseen', () => {
    const r = rig(0);
    expect(r.statue).toBeDefined();
    expect(isUnseen(r.s, r.statue)).toBe(true);
  });

  it('stand still while the avatar looks at them', () => {
    const r = rig(0);
    expect(watched(r.s, r.statue)).toBe(true);
    const y = yOf(r);
    run(r, 180);
    expect(yOf(r)).toBe(y);
  });

  it('come on while the avatar looks away', () => {
    const r = rig(4);
    expect(watched(r.s, r.statue)).toBe(false);
    const y = yOf(r);
    run(r, 180);
    expect(yOf(r)).toBeGreaterThan(y);
  });
});
