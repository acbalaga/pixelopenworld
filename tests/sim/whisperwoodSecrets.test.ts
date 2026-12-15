import { describe, expect, it } from 'vitest';
import { TIME } from '../../src/content/balance/time';
import { FOG_RING_KEY_FLAG } from '../../src/content/world/dungeons/whisperwoodMinis';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { getComp } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { dungeonSystem } from '../../src/sim/systems/dungeon';
import { spawnFixture } from '../../src/sim/systems/fixtures';

const OPEN = { solidAt: (): number => 0 };
function world(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = OPEN;
  s.region = 'whisperwood';
  s.weatherOverride = 'clear';
  const f = feetAt(10, 10);
  return { s, me: createAvatar(s, f.x, f.y) };
}
const flags = (s: SimState, me: number): string[] => getComp(s.entities, me, 'journal')!.flags;
const at = (s: SimState, tick: number): void => {
  s.worldTick = tick - (tick % 15);
  dungeonSystem(s);
};
const minute = (m: number): number => ((m - TIME.startMinute + 48) % 48) * TIME.ticksPerMinute;

describe('Whisperwood secret vigils (POW-M8-03C3)', () => {
  it('Fog Ring approach: wakes only when the fog is down, and sets the m12 key flag', () => {
    const { s, me } = world();
    spawnFixture(s, 'fixture.sec_ww_fog_vigil', 10, 10);
    s.weatherOverride = 'fog';
    at(s, minute(10));
    expect(flags(s, me)).not.toContain(FOG_RING_KEY_FLAG);
    s.weatherOverride = 'clear';
    at(s, minute(10));
    expect(flags(s, me)).toContain(FOG_RING_KEY_FLAG);
  });

  it('glade, echo stones, falls and cellar: want Cartography 30, Performance 30, Athletics 25, Tide 20', () => {
    const { s, me } = world();
    for (const k of ['glade', 'echo', 'falls', 'cellar'])
      spawnFixture(s, `fixture.sec_ww_${k}_vigil`, 10, 10);
    const want = ['secret.ww_glade', 'secret.ww_echo', 'secret.ww_falls', 'secret.ww_cellar'];
    const sk = getComp(s.entities, me, 'skills')!;
    sk.points['skill.cartography'] = 29;
    sk.points['skill.performance'] = 29;
    sk.points['skill.athletics'] = 24;
    sk.points['skill.tide'] = 19;
    at(s, minute(5));
    for (const f of want) expect(flags(s, me)).not.toContain(f);
    sk.points['skill.cartography'] = 30;
    sk.points['skill.performance'] = 30;
    sk.points['skill.athletics'] = 25;
    sk.points['skill.tide'] = 20;
    at(s, minute(5));
    for (const f of want) expect(flags(s, me)).toContain(f);
  });
});
