import { describe, expect, it } from 'vitest';
import { REQUEST_BALANCE } from '../../src/content/balance/requests';
import { placeTable, requestTable } from '../../src/content/registry';
import { DUNGEON_NAMES } from '../../src/content/chat/names';
import { indexed } from '../../src/content/regionIndex';
import { roomsOf } from '../../src/content/world/rooms';
import { SUBPX } from '../../src/sim/kernel/fixed';
import { emit } from '../../src/sim/kernel/events';
import { objectiveText } from '../../src/sim/requestLog';
import { requestsSystem, startRequest } from '../../src/sim/systems/requests';
import { rig, standAt, state, type Rig } from '../support/requestPlay';

/** A song counts where its asker can hear it (POW-M8-26). */
const SONGS = {
  'request.song_inn': 'hearthford.inn',
  'request.deep_room': 'dungeon.rootway',
  'request.ww_hollow_song': 'mossgate.inn',
} as const;

function singer(): Rig {
  const r = rig('npc.cook');
  for (const id of Object.keys(SONGS))
    expect(startRequest(r.s, r.me, requestTable()[id]!), id).toBe(true);
  return r;
}

/** One finished Hum of Courage, where the avatar stands. */
function sing(r: Rig): void {
  r.s.events.list.length = 0;
  emit(r.s.events, { type: 'perform', who: r.me, technique: 'technique.performance_hum' });
  requestsSystem(r.s);
}

const ready = (r: Rig): string[] => Object.keys(SONGS).filter((id) => state(r, id) === 'ready');

describe('songs people ask for', () => {
  it('every song a request asks for says where, and the place is real', () => {
    const at: Record<string, string> = {};
    for (const def of Object.values(requestTable()))
      for (const sol of def.solutions)
        for (const o of sol.steps)
          if (o.kind === 'perform' && o.technique === 'technique.performance_hum') {
            expect(o.at, `${def.id} says where`).toBeDefined();
            at[def.id] = o.at!;
            const name = indexed('place', o.at!)?.name ?? DUNGEON_NAMES[o.at!];
            expect(name).toBeTruthy();
            expect(objectiveText(o)).toContain(name);
          }
    expect(at).toEqual(SONGS);
  });

  it('one song no longer finishes all three: each counts in its own place only', () => {
    const r = singer();
    sing(r);
    expect(ready(r)).toEqual([]);
    for (const [id, place] of Object.entries(SONGS)) {
      const one = singer();
      standAt(one.s, one.me, place);
      sing(one);
      expect(ready(one)).toEqual([id]);
    }
  });

  it('an inn hears its whole yard, and nothing past earshot or in another region', () => {
    const rect = placeTable()['hearthford.inn']!.spot!.rect;
    const at = (x: number, y: number, region = 'dawnmeadow'): string[] => {
      const r = singer();
      r.s.region = region;
      r.s.entities.comps.pos[r.me] = { x: (x * 16 + 8) * SUBPX, y: (y * 16 + 14) * SUBPX };
      sing(r);
      return ready(r);
    };
    const far = REQUEST_BALANCE.songHearTiles;
    // The common room is the seven rows behind the front, from the second.
    expect(at(rect.x + 7, rect.y + 6 + 6)).toEqual(['request.song_inn']);
    expect(at(rect.x - far, rect.y)).toEqual(['request.song_inn']);
    expect(at(rect.x - far - 1, rect.y)).toEqual([]);
    expect(at(rect.x, rect.y + rect.h + far)).toEqual([]);
    // Whisperwood's own ground at the same tiles is not Hearthford.
    expect(at(rect.x - far, rect.y, 'whisperwood')).not.toContain('request.song_inn');
  });

  it('any room of the Rootway will do', () => {
    const rooms = roomsOf('dawnmeadow').filter((q) => q.id.startsWith('dungeon.rootway.'));
    expect(rooms.length).toBeGreaterThan(5);
    for (const q of rooms) {
      const r = singer();
      r.s.region = 'dawnmeadow';
      const mid = (a: number, b: number): number => (Math.floor((a + b) / 2) * 16 + 8) * SUBPX;
      r.s.entities.comps.pos[r.me] = { x: mid(q.x0, q.x1), y: mid(q.y0, q.y1) };
      sing(r);
      expect(ready(r), q.id).toEqual(['request.deep_room']);
    }
  });
});
