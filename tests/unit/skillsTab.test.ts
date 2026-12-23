import { describe, expect, it } from 'vitest';
import { TECHNIQUE_LIST } from '../../src/content/combat/techniques';
import { sanitizeSettings } from '../../src/platform/settingsStorage';
import { SettingsStore } from '../../src/platform/settings';
import { createAvatar, feetAt } from '../../src/sim/avatar';
import { assign, knows } from '../../src/sim/combat/techniques';
import { createDemoState } from '../../src/sim/state';
import { barView, picksView, sortedSkills } from '../../src/ui/menu/skillsModel';
import { viewOf, setView } from '../../src/ui/dom/views';

function rig() {
  const s = createDemoState(3, 0, 'slice');
  const me = createAvatar(s, feetAt(30, 30).x, feetAt(30, 30).y, 'Sim_1');
  const sk = s.entities.comps.skills[me]!;
  for (const [id, n] of [
    ['skill.blades', 40],
    ['skill.mining', 12],
    ['skill.evasion', 30],
  ] as const) {
    sk.points[id] = n;
    if (!sk.awake.includes(id)) sk.awake.push(id);
  }
  return { s, me };
}

describe('the Skills tab (POW-M8-29)', () => {
  it('shows the four buttons as the HUD has them', () => {
    const { s, me } = rig();
    const v = barView(s, me);
    expect(v.loadout).toBe(1);
    expect(v.buttons.map((b) => b.n)).toEqual([1, 2, 3, 4]);
    const known = TECHNIQUE_LIST.find((t) => t.kind === 'active' && knows(s, me, t))!;
    expect(assign(s, me, 2, known.id)).toBe(true);
    expect(barView(s, me).buttons[2]!.name).not.toBeNull();
    expect(picksView(s, me).find((p) => p.id === known.id)!.on).toBe(3);
  });

  it('offers only known actives, the ones usable now first', () => {
    const { s, me } = rig();
    const picks = picksView(s, me);
    expect(picks.length).toBeGreaterThan(0);
    for (const p of picks) {
      const t = TECHNIQUE_LIST.find((x) => x.id === p.id)!;
      expect(t.kind).toBe('active');
      expect(knows(s, me, t)).toBe(true);
    }
    const firstIdle = picks.findIndex((p) => p.note !== '');
    if (firstIdle >= 0) expect(picks.slice(firstIdle).every((p) => p.note !== '')).toBe(true);
  });

  it('orders skills by rank, or by how near the next point is', () => {
    const { s, me } = rig();
    const ranks = sortedSkills(s, me, 'rank').map((r) => r.points);
    expect(ranks).toEqual([...ranks].sort((a, b) => b - a));
    s.entities.comps.skills[me]!.xp['skill.mining'] = 1_000_000;
    expect(sortedSkills(s, me, 'next')[0]!.id).toBe('skill.mining');
  });
});

describe('how a Menu tab is arranged (POW-M8-29)', () => {
  it('is remembered, and a value that is no longer a choice falls back to the first', () => {
    const st = new SettingsStore({ prefersReducedMotion: () => false });
    let told = 0;
    st.subscribe(() => told++);
    expect(viewOf(st, 'bagSort', ['type', 'name'])).toBe('type');
    setView(st, 'bagSort', 'name');
    setView(st, 'bagSort', 'name');
    expect(told).toBe(1);
    expect(viewOf(st, 'bagSort', ['type', 'name'])).toBe('name');
    expect(viewOf(st, 'bagSort', ['type', 'tier'])).toBe('type');
  });

  it('keeps only short words through storage', () => {
    expect(
      sanitizeSettings({
        menuViews: { bagSort: 'name', 'bad key': 'x', long: 'y'.repeat(200), num: 4 },
      }).menuViews,
    ).toEqual({ bagSort: 'name' });
    expect(sanitizeSettings({ menuViews: ['a'] }).menuViews).toBeUndefined();
  });
});
