import { afterEach, describe, expect, it } from 'vitest';
import { registerPack, resetRegistry } from '../../src/content/registry';
import { createAvatar } from '../../src/sim/avatar';
import { friendFair, friendTalk, normalFriends } from '../../src/sim/friendship';
import { offerTrial } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { peopleView, personSheetView } from '../../src/ui/menu/peopleModel';
import { requestGoal } from '../../src/ui/menu/questMarks';
import { TRIALS } from '../../src/content/skills';
import { DAWNMEADOW_PACK, registerBootPacks } from '../support/packs';

/** The Chronicle's list of people met (POW-M8-30). */
function game(): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.region = 'dawnmeadow';
  s.world = { solidAt: () => 0 };
  return { s, me: createAvatar(s, 0, 0) };
}
const names = (s: SimState, me: number): string[] =>
  peopleView(s, me).flatMap((g) => g.rows.map((r) => r.name));

afterEach(() => {
  resetRegistry();
  registerBootPacks();
});

describe('people met', () => {
  it('starts empty, and a talk puts someone on it with their job and hearts', () => {
    const { s, me } = game();
    expect(peopleView(s, me)).toEqual([]);
    friendTalk(s, me, 'npc.guard');
    expect(peopleView(s, me)).toMatchObject([
      { label: 'Dawnmeadow', rows: [{ name: 'Orla', role: 'Gate guard', badge: false }] },
    ]);
  });

  it('knows the people of an older save from the requests and Trials taken from them', () => {
    const { s, me } = game();
    s.entities.comps.journal[me]!.requests['request.bread_road'] = {
      state: 'done',
      solution: null,
      prog: {},
      progress: 0,
    };
    const trial = Object.values(TRIALS).find(
      (t) => 'npc' in t.giver && t.giver.npc === 'npc.smith',
    )!;
    expect(offerTrial(s, me, trial.id)).toBe(true);
    expect(names(s, me)).toEqual(['Hesper', 'Tobin']);
  });

  it('does not count someone the player only shared a festival with', () => {
    const { s, me } = game();
    friendFair(s, me);
    expect(s.friends.points['npc.guard']).toBeGreaterThan(0);
    expect(names(s, me)).toEqual([]);
    expect(personSheetView(s, me, 'npc.guard')).toBeNull();
  });

  it('marks someone who waits for a hand-in, and lists their requests', () => {
    const { s, me } = game();
    friendTalk(s, me, 'npc.cook');
    s.entities.comps.journal[me]!.requests['request.bread_road'] = {
      state: 'ready',
      solution: null,
      prog: {},
      progress: 0,
    };
    expect(peopleView(s, me)[0]!.rows[0]).toMatchObject({ badge: true });
    const v = personSheetView(s, me, 'npc.cook')!;
    expect(v.requests).toHaveLength(1);
    expect(v.lines).toContain('Now at the inn');
    expect(v.lines).toContain('Keeps a shop');
    expect(v.lines.join()).toContain('Cooking to 15');
  });

  it('keeps people of other regions when only the home region is loaded', () => {
    const { s, me } = game();
    friendTalk(s, me, 'npc.sorrel');
    friendTalk(s, me, 'npc.guard');
    resetRegistry();
    registerPack(DAWNMEADOW_PACK);
    // A load used to drop everyone whose region was not loaded, hearts and all.
    s.friends = normalFriends(JSON.parse(JSON.stringify(s.friends)) as typeof s.friends);
    expect(s.friends.points['npc.sorrel']).toBeGreaterThan(0);
    expect(peopleView(s, me).map((g) => g.label)).toEqual(['Dawnmeadow', 'Whisperwood']);
    expect(personSheetView(s, me, 'npc.sorrel')).toMatchObject({ name: 'Sorrel', next: '' });
    const ctx = {
      region: 'dawnmeadow',
      regionName: 'Dawnmeadow',
      chunks: { w: 12, h: 16 },
      landmarks: [],
      waystones: [],
    };
    expect(
      requestGoal(
        s,
        me,
        'request.bread_road',
        { state: 'ready', solution: null, prog: {}, progress: 0 },
        ctx,
      ),
    ).toMatchObject({ goals: [{ name: 'Hesper' }] });
  });
});
