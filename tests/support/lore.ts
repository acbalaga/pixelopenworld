import { fragmentFixture } from '../../src/content/lore/fragments';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import type { Command } from '../../src/sim/kernel/commands';
import { destroy } from '../../src/sim/kernel/entities';
import { createDemoState, type SimState } from '../../src/sim/state';
import { stepWorld } from '../../src/sim/step';
import { spawnFixture } from '../../src/sim/systems/fixtures';

export interface LoreRig {
  s: SimState;
  me: number;
  /** Stands a piece at the player's feet and has them look at it, as a tap does. */
  find: (id: string) => void;
  mark: (mark: string, as: string | null) => void;
  points: (deciphering: number) => void;
  count: (type: string) => number;
}

/** A player on open ground who can come upon old writing (POW-M10-02). */
export function rig(): LoreRig {
  const s = createDemoState(51, 0, 'slice');
  s.world = { solidAt: () => 0 };
  const f = feetAt(5, 5);
  const me = createAvatar(s, f.x, f.y);
  const seen: string[] = [];
  const step = (commands: Command[] = []): void => {
    stepWorld(s, me, { commands });
    seen.push(...s.events.list.map((e) => e.type));
  };
  return {
    s,
    me,
    find: (id) => {
      const it = spawnFixture(s, fragmentFixture(id), 5, 6);
      step([{ type: 'interact' }]);
      step();
      destroy(s.entities, it);
      step();
    },
    mark: (mark, as) => step([{ type: 'loreMark', mark, as }]),
    points: (n) => {
      s.entities.comps.skills[me]!.points['skill.deciphering'] = n;
    },
    count: (type) => seen.filter((t) => t === type).length,
  };
}
