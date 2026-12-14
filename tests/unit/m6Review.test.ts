import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { indexedRegion } from '../../src/content/regionIndex';
import { FARMING } from '../../src/content/balance/farming';
import { COOKING } from '../../src/content/balance/cooking';
import { HOUSING } from '../../src/content/balance/housing';
import { HUSBANDRY } from '../../src/content/balance/husbandry';
import { PLAYER_SHOP, SHOP_BALANCE as SHOP } from '../../src/content/balance/shop';
import { ANIMALS } from '../../src/content/husbandry/animals';
import { NPCS, PEOPLE } from '../support/content';
import { DAY_MINUTES } from '../../src/sim/time';
import { DAYS_PER_SEASON } from '../../src/content/balance/time';

// The M6 review sheet (POW-M6-39) quotes numbers and names. This holds each to content data, so a
// balance change that makes the sheet wrong fails here instead of in the owner's hands.
const sheet = readFileSync('docs/ops/m6-review.md', 'utf8');
const fmt = (n: number): string => n.toLocaleString('en');

describe('docs/ops/m6-review.md', () => {
  it('has no em dashes and no verdict section', () => {
    expect(sheet).not.toContain('—');
    expect(sheet).not.toMatch(/^#+ .*verdict/im);
  });

  it('quotes the prices and time facts that content data holds', () => {
    expect(DAY_MINUTES).toBe(48);
    expect(sheet).toContain('One in-game day is 48 real minutes');
    expect(sheet).toContain(`A season is ${DAYS_PER_SEASON} in-game days`);
    expect(sheet).toContain(`A plot at the reeve's field is ${FARMING.lease.weekly} coin a week`);
    expect(sheet).toContain(
      `A plot at the Millbrook field is ${FARMING.millbrook.lease.weekly} coin a week and needs Farming ${FARMING.millbrook.minFarming}`,
    );
    expect(sheet).toContain(`A pen is ${HUSBANDRY.lease.weekly} coin a week`);
    expect(sheet).toContain(
      `Aldo mills ${COOKING.mill.wheat} wheat into 1 flour for ${COOKING.mill.fee} coin`,
    );
    expect(sheet).toContain(`The stall license is ${PLAYER_SHOP.licenseCost} coin once`);
    expect(sheet).toContain(`A market-street stall is ${PLAYER_SHOP.stallRent} coin a day`);
    expect(sheet).toContain(`A clerk is ${PLAYER_SHOP.clerkWage} coin a day`);
    expect(sheet).toContain(`Bartering ${PLAYER_SHOP.counterBartering}`);
    expect(sheet).toContain(`**${fmt(HOUSING.price)} coin** and Renown ${HOUSING.renown}`);
    // A year is four seasons: 4 x 7 days x 48 minutes.
    expect(sheet).toContain(`${(4 * DAYS_PER_SEASON * DAY_MINUTES) / 60} real hours`);
  });

  it('quotes animal and pattern book prices from content data', () => {
    const price = (id: string): number => ANIMALS.find((a) => a.id.endsWith(id))!.price;
    expect(sheet).toContain(
      `hen ${price('hen')}, duck ${price('duck')}, rabbit ${price('rabbit')}, silk moths ${price('silkmoth')}, sheep ${price('sheep')}, goat ${price('goat')}, pig ${price('pig')}, cow ${price('cow')}`,
    );
    const book = (v: number): number => Math.round((v * SHOP.buyPct) / 100);
    expect(sheet).toContain(
      `at ${book(SHOP.patternBookValue.carpenter)} and ${book(SHOP.patternBookValue.weaver)} coin`,
    );
  });

  it('names only people that exist, and names the ones its sections start from', () => {
    const names = new Set(
      Object.values(PEOPLE)
        .filter((p) => indexedRegion('npc', p.npc) === 'dawnmeadow')
        .map((p) => NPCS[p.npc]!.name),
    );
    for (const n of [
      'Edda',
      'Brin',
      'Hesper',
      'Aldo',
      'Nessa',
      'Pell',
      'Mara',
      'Tamsin',
      'Old Fen',
      'Garrick',
    ])
      expect(names.has(n), n).toBe(true);
    for (const n of [
      'Edda',
      'Brin',
      'Hesper',
      'Aldo',
      'Nessa',
      'Pell',
      'Mara',
      'Tamsin',
      'Old Fen',
      'Garrick',
    ])
      expect(sheet, n).toContain(n);
    expect(names.size).toBe(16);
    expect(sheet).toContain('all 16 people');
  });

  it('has a section for every system in the milestone Result line', () => {
    for (const h of [
      '## Field',
      '## Kitchen and mill',
      '## Fishing',
      '## Inn room',
      '## Animals',
      '## House plot and furniture',
      '## Homestead',
      '## Relationships',
      '## Taming',
      '## Companions and mounts',
      '## Player shop',
      '## The Pit hall',
      '## The harvest fair',
      '## Re-checks from G6a',
      '## The house question',
    ])
      expect(sheet, h).toContain(`${h}\n`);
    // Each system section has a Notice line.
    expect(sheet.match(/^Notice: /gm)?.length).toBe(13);
  });
});
