import { describe, expect, it } from 'vitest';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { createDemoState } from '../../src/sim/state';
import { ITEMS } from '../../src/content/items';
import type { TacticRule } from '../../src/sim/automationState';
import { checkRules, tacticsSlots } from '../../src/sim/tactics/rules';
import {
  assistLine,
  fitRule,
  freshRule,
  moveRule,
  readySets,
  ruleNote,
  tacticsShown,
  tacticsView,
  valuesOf,
} from '../../src/ui/menu/tacticsModel';
import { sanitizeSettings } from '../../src/platform/settingsStorage';

function fresh(): { s: ReturnType<typeof createDemoState>; me: number } {
  const s = createDemoState(3, 0, 'slice');
  const f = feetAt(30, 30);
  return { s, me: createAvatar(s, f.x, f.y, 'Sim_1') };
}

describe('the Tactics editor model (POW-M7-05)', () => {
  it('shows from the first weapon or magic skill awake', () => {
    const { s, me } = fresh();
    expect(tacticsShown(s, me)).toBe(false);
    s.entities.comps.skills[me]!.points['skill.blades'] = 1;
    expect(tacticsShown(s, me)).toBe(true);
  });

  it('lists locked conditions with their unlock in words, and opens them at rank 15', () => {
    const { s, me } = fresh();
    const v = tacticsView(s, me, []);
    const foc = v.conditions.find((c) => c.id === 'selfFocBelow')!;
    expect(foc.locked).toBe(true);
    expect(foc.label).toContain('rank 15');
    const pet = v.conditions.find((c) => c.id === 'companionHpBelow')!;
    expect(pet.locked).toBe(true);
    expect(pet.label).toContain('Taming');
    s.entities.comps.skills[me]!.points['skill.blades'] = 15;
    expect(tacticsView(s, me, []).conditions.find((c) => c.id === 'selfFocBelow')!.locked).toBe(
      false,
    );
  });

  it('counts the slots, says when it is full, and when the draft is unsaved', () => {
    const { s, me } = fresh();
    const three = [freshRule(), freshRule(), freshRule()];
    const v = tacticsView(s, me, three);
    expect(v.slots).toBe('3 of 3 rules.');
    expect(v.full).toBe(true);
    expect(v.dirty).toBe(true);
    expect(v.why).toBeNull();
    s.automation.tactics.rules = three;
    expect(tacticsView(s, me, three).dirty).toBe(false);
    expect(tacticsView(s, me, [...three, freshRule()]).why).toBe(
      'There are more rules than rule slots.',
    );
  });

  it('keeps a rule whole as its condition and action change', () => {
    expect(valuesOf('selfHpBelow')).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90]);
    expect(valuesOf('foesNear')).toEqual([2, 3, 4]);
    expect(valuesOf('telegraphNear')).toBeNull();
    expect(freshRule()).toEqual({ when: 'selfHpBelow', value: 40, act: 'eat' });
    expect(fitRule({ when: 'telegraphNear', value: 40, act: 'technique' })).toEqual({
      when: 'telegraphNear',
      act: 'technique',
      slot: 1,
    });
    expect(fitRule({ when: 'foesNear', value: 40, act: 'eat', slot: 2 })).toEqual({
      when: 'foesNear',
      value: 2,
      act: 'eat',
    });
  });

  it('says what Tactics is doing now, off first of all (POW-M8-29)', () => {
    const { s, me } = fresh();
    expect(assistLine(s, me, false)).toMatchObject({ id: 'off' });
    s.automation.tactics.rules = [freshRule()];
    expect(assistLine(s, me, false).text).toBe(
      'Off. Nobody follows your rules until you turn this on.',
    );
    expect(assistLine(s, me, true)).toMatchObject({ id: 'ready' });
    expect(assistLine(s, me, true).text).toContain('for 2 seconds');
  });

  it('says why a rule would be passed over (POW-M8-29)', () => {
    const { s, me } = fresh();
    const eat = freshRule();
    s.entities.comps.inventory[me]!.slots.fill(null);
    expect(ruleNote(s, me, eat)).toContain('No food');
    const food = Object.values(ITEMS).find((i) => (i.food?.hp ?? 0) > 0)!;
    s.entities.comps.inventory[me]!.slots[0] = { item: food.id, qty: 1 };
    expect(ruleNote(s, me, eat)).toBeNull();
    const cast = { when: 'always', act: 'technique', slot: 3 };
    s.entities.comps.fighter[me]!.slots[3] = null;
    expect(ruleNote(s, me, cast)).toContain('No technique in this slot');
    expect(ruleNote(s, me, { when: 'always', act: 'attack' }, false)).toContain('never reached');
    expect(ruleNote(s, me, { when: 'always', act: 'attack' }, true)).toBeNull();
  });

  it('offers ready-made sets that save as they stand, cut to the slots there are (POW-M8-29)', () => {
    const { s, me } = fresh();
    const sets = readySets(s, me);
    expect(sets.length).toBeGreaterThan(1);
    for (const x of sets) {
      expect(x.name).not.toBe(x.id);
      expect(x.rules.length).toBeLessThanOrEqual(tacticsSlots(s, me));
      expect(checkRules(s, me, x.rules)).toBeNull();
    }
  });

  it('keeps an action nothing can do out of the picker unless a set already has it', () => {
    const { s, me } = fresh();
    const acts = (r: TacticRule) => tacticsView(s, me, [r]).rows[0]!.actions.map((a) => a.id);
    expect(acts(freshRule())).not.toContain('feedCompanion');
    expect(acts({ when: 'always', act: 'feedCompanion' })).toContain('feedCompanion');
  });

  it('moves a rule up and down', () => {
    const a = freshRule('selfHpBelow');
    const b = freshRule('selfStaBelow');
    const c = freshRule('telegraphNear', 'dodgeAway');
    expect(moveRule([a, b, c], 2, 1)).toEqual([a, c, b]);
    expect(moveRule([a, b, c], 0, 2)).toEqual([b, c, a]);
    expect(moveRule([a, b, c], 0, -1)).toEqual([a, b, c]);
  });

  it('keeps the Assist setting through storage, off unless set', () => {
    expect(sanitizeSettings({ tacticsAssist: true }).tacticsAssist).toBe(true);
    expect(sanitizeSettings({ tacticsAssist: 'yes' }).tacticsAssist).toBeUndefined();
  });
});
