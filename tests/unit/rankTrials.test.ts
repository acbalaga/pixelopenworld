import { describe, expect, it } from 'vitest';
import { NPCS } from '../support/content';
import { PENDING_SKILLS, SKILLS, TRIALS } from '../../src/content/skills';
import { RECIPES } from '../../src/content/items/recipes';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { ITEMS } from '../../src/content/items';
import { indexedRegion } from '../../src/content/regionIndex';

/**
 * Every wired skill's rank 30 and rank 50 Trials (POW-M8-09 part D, design/14 section 7): one of
 * each, given by the same person, who exists, and asking only for things the game has.
 */
const WIRED = Object.keys(SKILLS).filter((s) => !PENDING_SKILLS.includes(s));

describe('rank 30 and rank 50 Trials (POW-M8-09D)', () => {
  it('are one of each for all 35 wired skills', () => {
    expect(WIRED).toHaveLength(35);
    for (const skill of WIRED)
      for (const rank of [30, 50]) {
        const id = `trial.${skill.slice(6)}.${rank}`;
        expect(TRIALS[id], id).toBeDefined();
        expect(TRIALS[id]!.skill, id).toBe(skill);
      }
  });

  it('give each rank 50 Trial by the rank 30 giver, a person who exists, 10 to 20 minutes', () => {
    for (const skill of WIRED) {
      const t30 = TRIALS[`trial.${skill.slice(6)}.30`]!;
      const t50 = TRIALS[`trial.${skill.slice(6)}.50`]!;
      expect(t50.giver, skill).toEqual(t30.giver);
      const npc = 'npc' in t50.giver ? t50.giver.npc : '';
      expect(NPCS[npc], `${skill} ${npc}`).toBeDefined();
      expect(indexedRegion('npc', npc), skill).toBeTruthy();
      expect(t50.estMinutes, skill).toBeGreaterThanOrEqual(10);
      expect(t50.estMinutes, skill).toBeLessThanOrEqual(20);
    }
  });

  it('ask only for recipes, techniques and items that exist', () => {
    for (const t of Object.values(TRIALS)) {
      const o = t.objective;
      if (o.kind === 'craft') expect(RECIPES[o.recipe], `${t.id} ${o.recipe}`).toBeDefined();
      if (o.kind === 'perform' && o.action === 'technique' && o.technique)
        expect(TECHNIQUES[o.technique], `${t.id} ${o.technique}`).toBeDefined();
      if ((o.kind === 'gather' || o.kind === 'deliver') && o.item)
        expect(ITEMS[o.item], `${t.id} ${o.item}`).toBeDefined();
    }
  });

  it("ask a skill's band 3 technique, of that skill, where it asks for a technique", () => {
    for (const skill of WIRED) {
      const o = TRIALS[`trial.${skill.slice(6)}.50`]!.objective;
      if (o.kind !== 'perform' || o.action !== 'technique') continue;
      const tech = TECHNIQUES[o.technique!]!;
      expect(tech.skill, skill).toBe(skill);
      expect(tech.band, skill).toBe(30);
    }
  });
});
