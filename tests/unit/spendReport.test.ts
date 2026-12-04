import { describe, expect, it } from 'vitest';
import { sealSave } from '../../src/save/powsave';
import { loadCommitted } from '../../src/save/seal/registry';
import type { SealSource } from '../../src/save/seal/source';
import { analyzeSave, renderReport } from '../../tools/spend-report/lib';
import { editCoin } from '../../tools/tamper/lib';
import { honestPlain } from '../support/saves';

const committed = async (): Promise<SealSource> => {
  const v1 = (await loadCommitted(1))!;
  return { current: 1, fragments: async (v) => (v === 1 ? v1 : null) };
};
const sum = (t: Record<string, number>): number => Object.values(t).reduce((n, v) => n + v, 0);

describe('tools/spend-report', () => {
  it('reports the earned and spent totals the fixture ledger holds, and a share that matches', async () => {
    const src = await committed();
    const plain = honestPlain();
    const r = await analyzeSave(await sealSave(plain, src), src);
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    expect(r.earnedTotal).toBe(sum(plain.ledger.coinEarned));
    expect(r.spentTotal).toBe(sum(plain.ledger.coinSpent));
    expect(r.share).toBeCloseTo(r.spentTotal / r.earnedTotal, 10);
    expect(r.coinPerHour).toBeCloseTo(r.earnedTotal / (plain.playSeconds / 3600), 6);
    const text = renderReport(r, { fixture: true });
    expect(text).toContain('Fixture run');
    expect(text).toContain(`Coin earned: **${r.earnedTotal.toLocaleString('en')}**`);
    expect(text).not.toContain('—');
  });

  it('refuses a tampered export and says so', async () => {
    const src = await committed();
    const file = await sealSave(honestPlain(), src);
    const bad = file.slice();
    bad[bad.length - 5] = (bad[bad.length - 5] as number) ^ 1;
    const r = await analyzeSave(bad, src);
    expect(r.status).toBe('refused');
    const text = renderReport(r, { fixture: false });
    expect(text).toContain('refused');
    expect(text).not.toContain('| request |');
  });

  it('does not use the ledger of a save that fails integrity', async () => {
    const src = await committed();
    // Coin added to the avatar without a ledger entry, re-sealed with the real key.
    const r = await analyzeSave(await sealSave(editCoin(honestPlain()), src), src);
    expect(r.status).toBe('flagged');
    expect(renderReport(r, { fixture: false })).toContain('failed integrity');
  });

  it('puts no seal material in the output', async () => {
    const src = await committed();
    const v1 = (await loadCommitted(1))!;
    const r = await analyzeSave(await sealSave(honestPlain(), src), src);
    const text = renderReport(r, { fixture: true });
    // Every string in the committed fragments, and the hex and base64 of every byte array in them.
    const needles: string[] = [];
    const walk = (v: unknown): void => {
      if (typeof v === 'string') {
        if (v.length >= 8) needles.push(v);
      } else if (v instanceof Uint8Array) {
        if (v.length >= 4) {
          needles.push(Buffer.from(v).toString('hex'), Buffer.from(v).toString('base64'));
        }
      } else if (v !== null && typeof v === 'object') {
        Object.values(v).forEach(walk);
      }
    };
    walk(v1);
    // The check must not pass for want of anything to look for.
    expect(needles.length).toBeGreaterThan(0);
    for (const needle of needles) expect(text).not.toContain(needle);
    expect(text).not.toMatch(/[0-9a-f]{32,}/i);
  });
});
