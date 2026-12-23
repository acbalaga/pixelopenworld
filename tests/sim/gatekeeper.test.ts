import { describe, expect, it } from 'vitest';
import { GATEKEEPER_BOSS } from '../../src/content/regions/ironvale/bosses';
import { HIGHGATE_BUILT } from '../../src/content/world/dungeons/ironvale';
import { getComp, query } from '../../src/sim/kernel/entities';
import { addItem } from '../../src/sim/items';
import { DungeonBot } from '../support/dungeonBot';
import '../support/content';

/**
 * The Gatekeeper (POW-M8-08 part B2b): the fight, or the Master Key. The key needs the three
 * control parts held, then the blank forged (Smithing 30), then cut (Tinkering 30), then turned in
 * the keyhole by the arena's door. Turned out of order, the keyhole does nothing.
 */

function arena(): { bot: DungeonBot; boss: number } {
  const bot = new DungeonBot(HIGHGATE_BUILT, { room: 'h6', at: { x: 11, y: 12 } });
  for (let i = 0; i < 60 && !query(bot.s.entities, 'boss').length; i++) bot.tick();
  const [boss] = query(bot.s.entities, 'boss');
  return { bot, boss: boss! };
}

const open = (bot: DungeonBot, kind: string): void => {
  const id = bot.fixtures(`fixture.${kind}`)[0]!;
  getComp(bot.s.entities, id, 'fixture')!.open = true;
};

describe('the Gatekeeper', () => {
  it('fights in three phases, the pistons and then the vents from two thirds and a third', () => {
    expect(GATEKEEPER_BOSS.phases.map((p) => ('hpPct' in p.enter ? p.enter.hpPct : -1))).toEqual([
      100, 66, 33,
    ]);
    expect(GATEKEEPER_BOSS.phases[1]!.hazards).toHaveLength(1);
    expect(GATEKEEPER_BOSS.phases[2]!.hazards).toHaveLength(2);
  });

  it('stands down to the Master Key: parts, blank, cut, turned', () => {
    const { bot, boss } = arena();
    const inv = getComp(bot.s.entities, bot.me, 'inventory')!;
    for (const part of ['item.hg_cog', 'item.hg_cam', 'item.hg_spring']) addItem(inv, part, 1);
    open(bot, 'hg_blank_forge');
    open(bot, 'hg_key_bench');
    bot.wait(5);
    expect(bot.s.entities.alive[boss]).toBe(true);
    expect(getComp(bot.s.entities, boss, 'boss')!.done).toEqual([
      'cog',
      'cam',
      'spring',
      'blank',
      'cut',
    ]);
    open(bot, 'hg_keyhole');
    bot.wait(5);
    expect(getComp(bot.s.entities, boss, 'boss')?.resolved).toBe('objective');
    const flags = getComp(bot.s.entities, bot.me, 'journal')!.flags;
    expect(flags).toContain('cleared:boss.gatekeeper');
  });

  it('is not stood down by a key cut without the three parts', () => {
    const { bot, boss } = arena();
    open(bot, 'hg_blank_forge');
    open(bot, 'hg_key_bench');
    open(bot, 'hg_keyhole');
    bot.wait(10);
    expect(bot.s.entities.alive[boss]).toBe(true);
  });
});
