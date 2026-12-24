import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ICONS } from '../../src/content/ui/icons';
import { SettingsStore } from '../../src/platform/settings';
import { MapImage } from '../../src/render/mapImage';
import { createAvatar } from '../../src/sim/avatar';
import { give } from '../../src/sim/items';
import { awaken } from '../../src/sim/skills';
import { createDemoState, type SimState } from '../../src/sim/state';
import { MenuSheet, TAB_IDS, type TabId } from '../../src/ui/dom/menu';
import type { Command } from '../../src/sim/kernel/commands';
import { TinyElement, TinyPage } from '../support/tinyDom';

/** Icon tabs and icon buttons in the Menu (POW-M8-31), on a page with no browser behind it. */
let page: TinyPage;
let s: SimState;
let me: number;
let sent: Command[];
let settings: SettingsStore;

function open(tab: TabId): { menu: MenuSheet; root: TinyElement } {
  const root = page.body;
  const menu = new MenuSheet(root as unknown as HTMLElement, {
    read: () => ({ state: s, who: me }),
    send: (c) => sent.push(c),
    settings,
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
  menu.open(tab);
  return { menu, root };
}
const key = (root: TinyElement, k: string): TinyElement => {
  const e = root.querySelector(`[data-key="${k}"]`);
  if (!e) throw new Error(`no control ${k}`);
  return e;
};
const pagesOf = (root: TinyElement): TinyElement[] =>
  root.querySelectorAll('.pow-menu-body [data-key^="page-"]').filter((b) => b.shown);
const nameOf = (b: TinyElement): string => b.getAttribute('aria-label') ?? b.textContent;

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
  s = createDemoState(5, 0, 'slice');
  s.region = 'dawnmeadow';
  s.world = { solidAt: () => 0 };
  me = createAvatar(s, 0, 0);
  sent = [];
  settings = new SettingsStore({ prefersReducedMotion: () => false });
  for (const k of ['skill.blades', 'skill.ember', 'skill.mining']) awaken(s, me, k);
  give(s, me, 'item.pick_copper', 1, 'start');
  give(s, me, 'item.copper_ore', 5, 'start');
  s.map.notes.push({ id: 1, region: 'dawnmeadow', x: 9, y: 9, text: 'camp' } as never);
});
afterEach(() => vi.unstubAllGlobals());

describe('the icons', () => {
  it('are 12 by 12, and no two are the same picture', () => {
    const seen = new Map<string, string>();
    for (const [id, rows] of Object.entries(ICONS)) {
      expect(rows, id).toHaveLength(12);
      for (const r of rows) expect(r, id).toMatch(/^[#.]{12}$/);
      expect(seen.get(rows.join()), id).toBeUndefined();
      seen.set(rows.join(), id);
    }
  });
});

describe('the Menu', () => {
  it('names every control on every page, and gives an icon alone a tooltip', () => {
    for (const tab of TAB_IDS) {
      page.body.textContent = '';
      const { root } = open(tab);
      const count = Math.max(1, pagesOf(root).length);
      for (let i = 0; i < count; i++) {
        pagesOf(root)[i]?.click();
        const body = root.querySelector('.pow-menu-body')!;
        expect(body.childElementCount, `${tab} ${i}`).toBeGreaterThan(0);
        for (const b of body.querySelectorAll('button')) {
          const what = `${tab} page ${i}: ${b.dataset.key ?? b.className}`;
          expect(nameOf(b), what).not.toBe('');
          if (b.querySelector('.pow-ui-icon') && b.textContent === '')
            expect(b.getAttribute('title') ?? '', what).not.toBe('');
        }
        // A tab's picture always has its word under it.
        for (const b of body.querySelectorAll('.pow-strip-btn'))
          expect(b.querySelector('.pow-strip-label')!.textContent, tab).not.toBe('');
      }
    }
  });

  it('turns a page by tap or arrow key, keeps the focus, and remembers it', () => {
    const { menu, root } = open('character');
    const tab = (k: string): string | null => key(root, k).getAttribute('aria-selected');
    expect([tab('page-gear'), tab('page-paths')]).toEqual(['true', 'false']);
    key(root, 'page-gear').focus();
    key(root, 'page-gear').dispatch('keydown', { key: 'ArrowRight' });
    expect([tab('page-gear'), tab('page-paths')]).toEqual(['false', 'true']);
    expect(page.document.activeElement).toBe(key(root, 'page-paths'));
    menu.close();
    menu.open('character');
    expect(tab('page-paths')).toBe('true');
  });

  it('shows one family of skills on its own page, and all of them in a chosen order', () => {
    const { root } = open('skills');
    const rows = (): string[] =>
      root.querySelectorAll('[data-key^="skill-"]').map((b) => b.dataset.key!);
    expect(rows()).toHaveLength(3);
    key(root, 'page-magic').click();
    expect(rows()).toEqual(['skill-skill.ember']);
    expect(root.querySelector('[data-key="sort-skills"]')).toBeNull();
  });

  it('sorts the Bag by kind under icons, with how many of each', () => {
    const { root } = open('bag');
    const tools = key(root, 'bag-filter-tools');
    expect(tools.getAttribute('aria-label')).toBe('Tools, 1');
    tools.click();
    expect(root.querySelectorAll('[data-key^="slot-"]')).toHaveLength(1);
    key(root, 'bag-tidy').click();
    expect(sent).toContainEqual({ type: 'tidyBag' });
  });

  it('on the map: one list at a time, and a tapped spot turns to the notes to tag it', () => {
    const { root } = open('map');
    const shown = (c: string): boolean => root.querySelector(c)!.shown;
    expect([shown('.pow-map-places'), shown('.pow-map-notes')]).toEqual([true, false]);
    key(root, 'map-page-notes').click();
    expect([shown('.pow-map-places'), shown('.pow-map-notes')]).toEqual([false, true]);
    expect(shown('.pow-map-tagging')).toBe(true);
    key(root, 'map-page-stones').click();
    expect(shown('.pow-map-tagging')).toBe(false);
    // A tap on open ground.
    const canvas = root.querySelector('.pow-map-canvas')!;
    canvas.setPointerCapture = () => {};
    const at = { pointerId: 1, clientX: 300, clientY: 300 };
    canvas.dispatch('pointerdown', at);
    canvas.dispatch('pointerup', at);
    expect(root.querySelector('.pow-map-picked')).not.toBeNull();
    expect(shown('.pow-map-tagging')).toBe(true);
    // Asking for a list by hand lets the spot go.
    key(root, 'map-page-stones').click();
    expect(root.querySelector('.pow-map-picked')).toBeNull();
    expect(shown('.pow-map-stones')).toBe(true);
  });

  it('switches a kind of mark off and on, and says so', () => {
    const { root } = open('map');
    const k = (): TinyElement => key(root, 'map-kind-note');
    expect(k().getAttribute('aria-pressed')).toBe('true');
    k().click();
    expect(k().getAttribute('aria-pressed')).toBe('false');
    expect(page.document.activeElement).toBe(k());
  });

  it('puts Whole map on and off, and off again when the Menu closes', () => {
    const { menu, root } = open('map');
    const w = (): string | null => key(root, 'map-whole').getAttribute('aria-pressed');
    expect(key(root, 'map-whole').textContent).toBe('Whole map');
    key(root, 'map-whole').click();
    expect(w()).toBe('true');
    menu.close();
    menu.open('map');
    expect(w()).toBe('false');
  });
});
