import { describe, expect, it } from 'vitest';
import { TALLIES } from '../../src/content/late/lands';
import { tileOfSpot } from '../../src/content/completion/types';
import { beyond, pctOf, tally, wholePct } from '../../src/sim/completion';
import { BOSS_CLEARED } from '../../src/sim/systems/dungeon';
import { chunkKeyOfTile, objectKey } from '../../src/sim/world/deltas';
import { honestState } from '../support/saves';
import { wholeState } from '../support/whole';

const counts = (s: ReturnType<typeof honestState>, me: number) =>
  Object.fromEntries(tally(s, me, TALLIES).map((c) => [c.id, `${c.have}/${c.total}`]));

describe('the tally of the Chronicle (POW-M10-10)', () => {
  it('is 100 for somebody who has done everything, in each of the ten', () => {
    const { s, me } = wholeState();
    const cs = tally(s, me, TALLIES);
    expect(cs.filter((c) => c.have !== c.total).map((c) => [c.id, c.have, c.total])).toEqual([]);
    expect(wholePct(cs)).toBe(100);
    expect(counts(s, me)).toMatchObject({
      waystones: '61/61',
      dungeons: '138/138',
      skills: '36/36',
      requests: '240/240',
      people: '132/132',
      paths: '48/48',
      lore: '152/152',
    });
  });

  it('is never 100 with one thing short, and never 0 with one thing done', () => {
    const { s, me } = wholeState();
    s.map.waystones.pop();
    expect(wholePct(tally(s, me, TALLIES))).toBe(99);
    expect(pctOf({ have: 1, total: 1081 })).toBe(1);
    expect(pctOf({ have: 1080, total: 1081 })).toBe(99);
  });

  it('needs the keeper beaten and every chest open for a dungeon, and forgets neither in another land', () => {
    const s = honestState();
    const me = Number(Object.keys(s.entities.comps.avatar)[0]);
    const land = TALLIES.lands.find((l) => l.region === 'whisperwood')!;
    const d = land.dungeons.find((x) => x.boss && x.chests.length > 1)!;
    const have = (): number => tally(s, me, TALLIES).find((c) => c.id === 'dungeons')!.have;
    const before = have();
    s.entities.comps.journal[me]!.flags.push(`${BOSS_CLEARED}${d.boss!}`);
    expect(have()).toBe(before);
    const deltas = ((s.elsewhere ??= {}).whisperwood = {} as never) as NonNullable<
      typeof s.elsewhere
    >[string];
    for (const spot of d.chests) {
      expect(have()).toBe(before);
      const [tx, ty] = tileOfSpot(spot);
      (deltas[chunkKeyOfTile(tx, ty)] ??= { objects: {} }).objects[
        objectKey('fixture.any', tx, ty)
      ] = { fixture: { open: true } };
    }
    expect(have()).toBe(before + 1);
  });

  it('says what lies beyond only as what is had', () => {
    const { s, me } = wholeState();
    expect(beyond(s, me)).toMatchObject({ grandmaster: 36, hiddenPaths: 12, legends: 8 });
    const plain = honestState();
    expect(
      Object.values(beyond(plain, Number(Object.keys(plain.entities.comps.avatar)[0]))),
    ).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
