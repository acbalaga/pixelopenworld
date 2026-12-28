import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bringLateText } from '../../src/content/late';
import { LORE_PLACE, LORE_TEXT } from '../../src/content/strings/lore';
import { SettingsStore } from '../../src/platform/settings';
import { MapImage } from '../../src/render/mapImage';
import { LorePanel } from '../../src/ui/dom/lorePanel';
import { MenuSheet } from '../../src/ui/dom/menu';
import { PieceSheet } from '../../src/ui/dom/pieceSheet';
import type { Command } from '../../src/sim/kernel/commands';
import { rig, type LoreRig } from '../support/lore';
import { TinyPage, type TinyElement } from '../support/tinyDom';

/** Old writing on the screen (POW-M10-02, 03): the Chronicle's page, the panel and the shelf. */
bringLateText();

let page: TinyPage;
let r: LoreRig;
let sent: Command[];

const read = (): { state: LoreRig['s']; who: number; player: string } => ({
  state: r.s,
  who: r.me,
  player: 'Emberly',
});
function chronicle(): TinyElement {
  const menu = new MenuSheet(page.body as unknown as HTMLElement, {
    read,
    send: (c) => sent.push(c),
    settings: new SettingsStore({ prefersReducedMotion: () => false }),
    drawIcon: () => {},
    drawAvatar: () => {},
    onLogOut: () => {},
    onDeleteCharacter: () => {},
    trust: () => ({ state: 'intact', reasons: [] }) as never,
    backup: { hasSave: () => true } as never,
    region: 'dawnmeadow',
    map: {
      ctx: {
        region: 'dawnmeadow',
        regionName: 'Dawnmeadow',
        landmarks: [],
        waystones: [],
        chunks: [],
        grounds: {},
      } as never,
      image: new MapImage(4, 4),
      travel: () => {},
      fill: async () => {},
    },
  });
  menu.open('chronicle');
  page.body.querySelector('[data-key="page-writing"]')?.click();
  return page.body;
}
const key = (k: string): TinyElement => {
  const e = page.body.querySelector(`[data-key="${k}"]`);
  if (!e) throw new Error(`no control ${k}`);
  return e;
};
/** Everything the page says or holds, with the names and attributes a reader or a curious player sees. */
const all = (e: TinyElement): string =>
  [e, ...e.querySelectorAll('*')]
    .map(
      (x) =>
        `${x.getAttribute('aria-label') ?? ''} ${x.getAttribute('title') ?? ''} ${JSON.stringify(x.dataset)}`,
    )
    .join(' ') + e.textContent;

beforeEach(() => {
  page = new TinyPage();
  for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
  sent = [];
  r = rig();
  r.s.region = 'dawnmeadow';
});
afterEach(() => vi.unstubAllGlobals());

describe('the Chronicle page', () => {
  it('is not there before anything is found', () => {
    chronicle();
    expect(page.body.querySelector('[data-key="page-writing"]')).toBeNull();
  });

  it('lists what was found by place and date, in order, and says no total', () => {
    r.find('dm_f03');
    r.find('dm_f01');
    const root = chronicle();
    const rows = root
      .querySelectorAll('[data-key^="writing-"]')
      .filter((b) => /_f/.test(b.dataset.key!));
    expect(rows.map((b) => b.dataset.key)).toEqual(['writing-dm_f03', 'writing-dm_f01']);
    expect(rows[0]!.textContent).toContain(LORE_PLACE.dm_f03);
    expect(root.textContent).not.toContain('144');
    // Nothing of any piece that was not found.
    for (const [id, t] of Object.entries(LORE_TEXT))
      if (!['dm_f03', 'dm_f01'].includes(id)) expect(root.textContent).not.toContain(t);
    key('writing-dm_f01').click();
    expect(root.textContent).toContain(LORE_TEXT.dm_f01);
  });

  it('gives no unread mark away, in words, names or keys', () => {
    r.find('dm_f02');
    const root = chronicle();
    key('writing-dm_f02').click();
    const said = all(root).toLowerCase();
    for (const w of LORE_TEXT.dm_f02!.toLowerCase().match(/[a-z]{5,}/g) ?? [])
      expect(said).not.toContain(w);
    for (const b of root.querySelectorAll('.pow-markbtn')) {
      expect(b.dataset.key).toMatch(/^mark-\d+$/);
      expect(b.getAttribute('aria-label')).toMatch(/^Mark \d+, Not read$/);
    }
  });

  it('takes a reading for a mark, and offers every letter in plain order', () => {
    r.find('dm_f02');
    const root = chronicle();
    key('mark-1').click();
    const take = root.querySelectorAll('[data-key^="take-"]').map((b) => b.dataset.key!.slice(5));
    expect(take).toHaveLength(36);
    expect(take).toEqual([...take].sort());
    key('take-q').click();
    expect(sent.at(-1)).toMatchObject({ type: 'loreMark', as: 'q' });
  });
});

describe('the panel and the shelf', () => {
  it('shows a found piece, and nothing for one that was not found', () => {
    const panel = new LorePanel(page.body as unknown as HTMLElement, {
      read,
      send: (c) => sent.push(c),
      onOpenChange: () => {},
    });
    panel.open('dm_f01');
    expect(panel.isOpen).toBe(false);
    r.find('dm_f01');
    panel.open('dm_f01');
    expect(page.body.textContent).toContain(LORE_TEXT.dm_f01);
    panel.close();
    expect(page.body.textContent).toBe('');
  });

  it('keeps every found piece on a shelf at home', () => {
    const took: string[] = [];
    const shelf = new PieceSheet(page.body as unknown as HTMLElement, {
      read,
      onOpenChange: () => {},
      readPiece: (id) => took.push(id),
    });
    r.find('dm_f01');
    r.find('dm_f02');
    shelf.open('bookshelf');
    expect(page.body.querySelectorAll('[data-key^="book-"]')).toHaveLength(2);
    key('book-dm_f02').click();
    expect(took).toEqual(['dm_f02']);
    expect(shelf.isOpen).toBe(false);
  });
});
