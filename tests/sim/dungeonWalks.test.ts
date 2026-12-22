import { describe, expect, it } from 'vitest';
import { ALL_BUILT_DUNGEONS } from '../../src/content/world/dungeons/registry';
import { DungeonBot } from '../support/dungeonBot';

/**
 * Every dungeon, walked from its mouth to its last room and out again, with real movement and the
 * tools that lie in the rooms (POW-M8-12). A step reads as a player would tell it.
 */
export const WALKS: Readonly<Record<string, readonly string[]>> = {
  rootway: [
    'go r2',
    'go r3a',
    'go r4',
    'go r5',
    'step 6,6',
    'wait 200',
    'go r6',
    // The first stump leaves the light sideways, then off the line. The second just steps aside.
    'push rw_stump_a e',
    'push rw_stump_a s',
    'push rw_stump_b n',
    'use rw_glass',
    'use rw_chest_key',
    'go r7',
    'use rw_door_den',
    'go r8',
    'boss',
    'use rw_chest_den',
    'go r1',
    'go out',
  ],
  undermill: [
    'go u2',
    // High water: the raft is up. Then down, and the race is dry.
    'step 5,8',
    'shut B',
    'use um_sluice_a',
    'go u3',
    'shut C',
    'use um_sluice_b',
    'step 9,9',
    'use um_sluice_b',
    'go u4',
    'shut D',
    'use um_chest_key',
    'use um_door',
    'go u5',
    'boss',
    'use um_chest_den',
    'go u1',
    'go out',
  ],
  deeps: [
    'go d2',
    'shut B',
    'push sd_cart_a e',
    'push sd_cart_a n',
    'push sd_cart_b n',
    'push sd_cart_b w',
    'go d3',
    'shut C',
    'push sd_cart_c e',
    'push sd_cart_c s',
    'go d4',
    'shut D',
    'use sd_chest_key',
    'use sd_door',
    'go d5',
    'boss',
    'use sd_chest_den',
    'go d1',
    'go out',
  ],
  thornwall: [
    'go t2',
    'shut B',
    'push tw_basket n 5',
    'push tw_basket e 3',
    'push tw_basket n 2',
    'push tw_basket n 1',
    'go t3',
    'use tw_order',
    'go t5',
    'boss',
    'use tw_chest_grove',
    'go t6',
    'go t5',
    'go t3',
    'go t2',
    'go t1',
    'go out',
  ],
};

describe('dungeon walks', () => {
  for (const [id, script] of Object.entries(WALKS))
    it(`${id}: from the mouth to the end and out`, () => {
      const d = ALL_BUILT_DUNGEONS.find((x) => x.def.id === `dungeon.${id}`)!;
      const bot = new DungeonBot(d).play(script);
      expect(bot.log.at(-1)).toBe('out');
    });
});
