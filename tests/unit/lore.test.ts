import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bringLateText } from '../../src/content/late';
import { LORE } from '../../src/content/balance/lore';
import {
  FRAGMENTS,
  FRAGMENT_BY_ID,
  fragmentFixture,
  inScript,
} from '../../src/content/lore/fragments';
import { SCRIPT_CHARS, strokesOf } from '../../src/content/lore/glyphs';
import { SIGHTS } from '../../src/content/lore/theory';
import { LORE_PLACE, LORE_TEXT } from '../../src/content/strings/lore';
import { LORE_S, PLAIN_TABLETS } from '../../src/content/strings/lorePage';
import { FIXTURES } from '../../src/content/world/fixtures';
import { validateCommand } from '../../src/sim/kernel/commands';
import { deserializeState, serializeState } from '../../src/sim/state';
import { foundPieces, marksMet, readScript, seenNeeded } from '../../src/ui/menu/loreModel';
import { rig } from '../support/lore';

bringLateText();

const SCRIPT = FRAGMENTS.filter(inScript).map((f) => f.id);
const shown = (id: string, r: ReturnType<typeof rig>): string =>
  readScript(LORE_TEXT[id]!, marksMet(r.s, r.me))
    .map((w) => w.map((c) => (c.is === 'mark' ? '_' : c.c)).join(''))
    .join(' ')
    .replace(/ ?\n ?/g, '\n');

describe('what is written (POW-M10-02)', () => {
  it('has words, a place and a fixture for each of the 144', () => {
    expect(FRAGMENTS).toHaveLength(144);
    const ids = FRAGMENTS.map((f) => f.id).sort();
    // And for the six things that are seen, not read (POW-M10-06).
    const all = [...ids, ...Object.values(SIGHTS)].sort();
    expect(Object.keys(LORE_TEXT).sort()).toEqual(all);
    expect(Object.keys(LORE_PLACE).sort()).toEqual(all);
    for (const id of ids) expect(FIXTURES[fragmentFixture(id)]?.piece).toBe(id);
    expect(new Set(Object.values(LORE_TEXT)).size).toBe(150);
  });

  it('uses only letters and numerals with a mark, where it is in the old script', () => {
    const marks = new Set(SCRIPT_CHARS.map((c) => JSON.stringify(strokesOf(c))));
    expect(SCRIPT_CHARS).toHaveLength(36);
    expect(marks.size).toBe(36);
    for (const t of [...SCRIPT.map((id) => LORE_TEXT[id]!), ...PLAIN_TABLETS])
      expect(t.toLowerCase(), t).toMatch(/^[a-z0-9 \n.,:?'()-]+$/);
  });

  it('is explained by nobody, and read from the late text in one place only', () => {
    const own = JSON.stringify(LORE_S);
    expect(own).not.toMatch(/truth|secret|theory|clue|fragment|cipher|of 144/i);
    const src = join(__dirname, '..', '..', 'src');
    const game = readdirSync(join(src, 'game')).map((f) => `game/${f}`);
    for (const f of ['sim/lore.ts', ...game, 'ui/dom/lorePanel.ts', 'ui/dom/writingPage.ts'])
      expect(readFileSync(join(src, f), 'utf8'), f).not.toMatch(/LORE_TEXT|LATE\.lore/);
  });
});

describe('finding it', () => {
  it('keeps each piece once, in the order found, with its day', () => {
    const r = rig();
    r.find('dm_f03');
    r.find('dm_f01');
    r.find('dm_f03');
    expect(r.s.lore!.found.map((f) => f.id)).toEqual(['dm_f03', 'dm_f01']);
    expect(r.count('loreFound')).toBe(2);
    // Looked at again, it still opens.
    expect(r.count('loreRead')).toBe(3);
    expect(foundPieces(r.s).map((p) => p.text)).toEqual([LORE_TEXT.dm_f03, LORE_TEXT.dm_f01]);
  });

  it('teaches Deciphering from the old script, the first time only, and nothing from plain words', () => {
    const r = rig();
    const xp = (): number => r.s.ledger.xpEarned['skill.deciphering'] ?? 0;
    r.find('dm_f01');
    expect(FRAGMENT_BY_ID.dm_f01!.on).toBe('note');
    expect(xp()).toBe(0);
    r.find('dm_f02');
    const once = xp();
    expect(once).toBeGreaterThan(0);
    r.find('dm_f02');
    expect(xp()).toBe(once);
  });

  it('is kept in a save, and a save with none says nothing of it', () => {
    const r = rig();
    expect(serializeState(r.s)).not.toContain('"lore"');
    r.find('dm_f02');
    r.mark('e', 'e');
    const back = deserializeState(serializeState(r.s));
    expect(back.lore).toEqual(r.s.lore);
    // A piece that is no longer there is let go, and a day's text is never in the file.
    expect(serializeState(r.s)).not.toContain(LORE_TEXT.dm_f02);
  });
});

describe('reading the old script (POW-M10-03)', () => {
  it('shows marks at first, then letters as they are met, then all of it', () => {
    const r = rig();
    r.find('dm_f02');
    expect(shown('dm_f02', r)).toMatch(/^[_ \n.,:?'()-]+$/);
    for (const id of SCRIPT.slice(0, 20)) r.find(id);
    const some = shown('dm_f02', r);
    expect(some).toMatch(/_/);
    expect(some).toMatch(/[a-z]/i);
    r.points(100);
    for (const id of SCRIPT) r.find(id);
    expect(shown('dm_f02', r)).toBe(LORE_TEXT.dm_f02);
  });

  it('asks for less the better the reader is', () => {
    expect(seenNeeded('e', 0)).toBe(LORE.letterSeen);
    expect(seenNeeded('e', 100)).toBeLessThan(seenNeeded('e', 50));
    expect(seenNeeded('7', 100)).toBe(LORE.numeralLeast);
  });

  it('can be cracked by hand: a right note reads the mark with no skill at all', () => {
    const r = rig();
    r.find('dm_f02');
    for (const m of marksMet(r.s, r.me)) r.mark(m.char, m.char);
    expect(shown('dm_f02', r)).toBe(LORE_TEXT.dm_f02);
  });

  it('keeps a wrong note as the player wrote it, and lets them rub it out', () => {
    const r = rig();
    r.find('dm_f02');
    r.mark('e', 'x');
    const e = (): unknown => marksMet(r.s, r.me).find((m) => m.char === 'e');
    expect(e()).toMatchObject({ known: false, note: 'x' });
    r.mark('e', null);
    expect(e()).toMatchObject({ known: false, note: null });
  });

  it('takes only marks and letters there are', () => {
    expect(validateCommand({ type: 'loreMark', mark: 'e', as: 'q' }).ok).toBe(true);
    expect(validateCommand({ type: 'loreMark', mark: 'e', as: null }).ok).toBe(true);
    for (const bad of [
      { mark: 'ee', as: 'q' },
      { mark: '__proto__', as: 'q' },
      { mark: 'e', as: '!' },
      { mark: 'e' },
    ])
      expect(validateCommand({ type: 'loreMark', ...bad }).ok).toBe(false);
  });
});
