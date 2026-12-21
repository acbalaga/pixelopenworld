import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateSave } from '../../src/save/integrity';
import type { ReasonCode } from '../../src/save/integrity/reasons';
import { JsonCodec } from '../../src/save/codec';
import { migrate, MIGRATIONS } from '../../src/save/migrations';
import { deserializeState } from '../../src/sim/state';
import type { SavePlain } from '../../src/save/types';
import { honestPlain, tamper } from '../support/saves';

/** The third technique band's save side (POW-M8-09 part B): the pick count and what it bounds. */

const codes = (p: SavePlain): ReasonCode[] => [
  ...new Set(validateSave(p).reasons.map((r) => r.code)),
];

describe('the save, the third band', () => {
  it('schema 58 to 59 has picked nothing, in the sim and in the ledger copy', async () => {
    const f = JSON.parse(
      readFileSync(join(__dirname, '..', 'fixtures', 'saves', 'schema-58.json'), 'utf8'),
    ) as { plain: SavePlain };
    expect(f.plain.schema).toBe(58);
    const plain = await new JsonCodec().decode(new TextEncoder().encode(JSON.stringify(f.plain)));
    const up = migrate(plain, MIGRATIONS, 59);
    expect(up.schema).toBe(59);
    expect(JSON.parse(f.plain.sim).ledger).not.toHaveProperty('picks');
    expect(deserializeState(up.sim).ledger.picks).toEqual({});
    expect(up.ledger.picks).toEqual({});
    expect(codes(up)).not.toContain('LEDGER_COPY_MISMATCH');
  });

  it('an honest save with a pick and what it gave passes', () => {
    const p = tamper(honestPlain(), (s, me) => {
      s.ledger.picks = { 'creature.mossling': 1 };
      s.ledger.itemsMade.pickpocket = { 'item.moss_tuft': 1 };
      s.ledger.coinEarned.pickpocket = 2;
      s.entities.comps.avatar[me]!.coin += 2;
      s.entities.comps.inventory[me]!.slots[19] = { item: 'item.moss_tuft', qty: 1 };
    });
    expect(codes(p)).not.toContain('LOOT_WITHOUT_KILL');
    expect(codes(p)).not.toContain('COIN_IMPLAUSIBLE');
  });

  it('flags picked goods with no pick, and picked coin past what the picks could give', () => {
    const items = tamper(honestPlain(), (s, me) => {
      s.ledger.itemsMade.pickpocket = { 'item.moss_tuft': 3 };
      s.entities.comps.inventory[me]!.slots[19] = { item: 'item.moss_tuft', qty: 3 };
    });
    expect(codes(items)).toContain('LOOT_WITHOUT_KILL');
    const coin = tamper(honestPlain(), (s, me) => {
      s.ledger.picks = { 'creature.mossling': 1 };
      s.ledger.coinEarned.pickpocket = 500;
      s.entities.comps.avatar[me]!.coin += 500;
    });
    expect(codes(coin)).toContain('COIN_IMPLAUSIBLE');
  });

  it('flags a pick of a creature that does not exist', () => {
    const p = tamper(honestPlain(), (s) => {
      s.ledger.picks = { 'creature.nobody': 1 };
    });
    expect(codes(p)).toContain('UNKNOWN_ID');
  });
});
