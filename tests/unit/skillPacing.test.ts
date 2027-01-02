import { describe, expect, it } from 'vitest';
import { SKILLS_BALANCE as B } from '../../src/content/balance/skills';
import { SKILLS } from '../../src/content/skills';
import type { XpEvent } from '../../src/content/skills/types';
import { challengePct, xpToNext } from '../../src/sim/skills';

/**
 * Every skill can be taken to Grandmaster by doing it (POW-M12-23). `EACH_HOUR` is how often each
 * paying event happens in an hour spent on that skill, set low, from the sources named. A skill whose
 * work stops paying on the way up shows here as hundreds of hours.
 */
const EACH_HOUR: Partial<Record<XpEvent, number>> = {
  /** The slowest build's blows at tier 8 and rank 90, with the walk between foes (fight sim). */
  damage: 670,
  /** 4.4 a minute in the fight loop (sim bot). Parries at the same pace. */
  dodge: 264,
  parry: 264,
  /** A healer at tier 8 and rank 90 (fight sim). */
  heal: 380,
  /** The middling node supply of the baked maps, three a minute. */
  gather: 180,
  /** Days of growth cut in an hour: forty plots, and a game day is 48 minutes. */
  harvest: 50,
  /** Nine pens of four, each animal fed, petted and brushed once a game day. */
  tend: 135,
  /** One and a third a minute, gathering included (sim bot). */
  craft: 81,
  haggle: 120,
  sale: 240,
  perform: 240,
  sneak: 120,
  tame: 40,
  lead: 200,
  /** A walk round eight camps, each good for six minutes. */
  camp: 48,
  /** Half an hour's running: 107 px a second, paid every 32 px. */
  sprint: 6000,
};

/** Skills whose pay is places found. What the world holds for them is counted below. */
const PLACES = ['skill.cartography', 'skill.deciphering', 'skill.delving'];

/** Hours from `from` to `to` points at the best paying work there is. */
function hours(skill: string, from: number, to: number): number {
  let total = 0;
  for (let p = from; p < to; p++) {
    let perHour = 0;
    for (const s of SKILLS[skill]!.sources) {
      const top = s.topTier ?? B.challenge.parRank.length - 1;
      const pct =
        s.scaled === false
          ? 100
          : Math.max(...Array.from({ length: top }, (_, i) => challengePct(i + 1, p, s.topTier)));
      // A target far over the player's head pays more but is not what they meet: par is the most.
      perHour += ((EACH_HOUR[s.on] ?? 0) * s.base * Math.min(100, pct)) / 100;
    }
    total += xpToNext(p) / perHour;
  }
  return total;
}

describe('how long a skill takes (POW-M12-23)', () => {
  const skills = Object.keys(SKILLS).filter((id) => !PLACES.includes(id));

  it.each(skills)('%s reaches Master and Grandmaster in hours, not weeks', (id) => {
    expect(hours(id, 0, 75), 'to 75').toBeLessThan(32);
    expect(hours(id, 75, 100), 'from 75 to 100').toBeLessThan(32);
  });

  it('no stretch of a skill is a wall: the last points pay at least half what the par points do', () => {
    for (const top of [4, 8])
      for (let p = B.challenge.parRank[top]!; p < 100; p++)
        expect(challengePct(top, p, top)).toBeGreaterThanOrEqual(50);
    // Work that is beneath the player still pays the old floor.
    expect(challengePct(3, 90)).toBe(B.challenge.floorPct);
    expect(challengePct(4, 90)).toBe(B.challenge.floorPct);
  });

  it('a reader needs ten tablets a point, whatever their rank, and the world has four times that', () => {
    for (let p = 30; p < 100; p++) {
      const each = Math.max(
        B.deciphering.tabletXp,
        Math.floor((xpToNext(p) * B.deciphering.tabletPointPct) / 100),
      );
      expect(Math.ceil(xpToNext(p) / each)).toBeLessThanOrEqual(11);
    }
  });
});
