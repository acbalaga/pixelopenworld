import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INDEX_CREATURES, INDEX_REGIONS } from '../../src/content/regionIndex';
import { bringLateText } from '../../src/content/late';
import { LATE } from '../../src/content/strings/late';
import { TALLY_S } from '../../src/content/strings/tally';
import { SettingsStore } from '../../src/platform/settings';
import { MapImage } from '../../src/render/mapImage';
import { MenuSheet } from '../../src/ui/dom/menu';
import { applyAvatarCommand } from '../../src/sim/avatar';
import { letterText } from '../../src/sim/chat/letters';
import { WHOLE_FLAG } from '../../src/content/completion/types';
import { LATE_PAGES } from '../../src/ui/dom/latePages';
import { tallyPage, tallySheet } from '../../src/ui/dom/tallyPage';
import type { Command } from '../../src/sim/kernel/commands';
import type { SimState } from '../../src/sim/state';
import { newCrowd } from '../../src/sim/travelers/crowd';
import { honestState, T0 } from '../support/saves';
import { TinyPage, type TinyElement } from '../support/tinyDom';
import { wholeState } from '../support/whole';

const addCrowd = (s: SimState): void => {
  s.crowd = newCrowd(s.seed);
  s.clock = { nowMs: T0, tzOffsetMin: 0 } as never;
};

/** The Chronicle's tally on the screen (POW-M10-10). */
bringLateText();
LATE_PAGES.tally = { page: tallyPage, sheet: tallySheet };

let page: TinyPage;
let sent: Command[];

function open(s: SimState, me: number): TinyElement {
  const menu = new MenuSheet(page.body as unknown as HTMLElement, {
    read: () => ({ state: s, who: me, player: 'Emberly' }),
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
  page.body.querySelector('[data-key="page-tally"]')?.click();
  return page.body;
}
const all = (e: TinyElement): string =>
  [e, ...e.querySelectorAll('*')]
    .map((x) => `${x.getAttribute('aria-label') ?? ''} ${x.getAttribute('title') ?? ''}`)
    .join(' ') + e.textContent;

beforeEach(() => {
  page = new TinyPage();
  sent = [];
  for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
  vi.stubGlobal(
    'MutationObserver',
    class {
      observe(): void {}
      disconnect(): void {}
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

describe('the tally page', () => {
  it('has the ten, and names no land and no creature that was not met', () => {
    const s = honestState();
    const me = Number(Object.keys(s.entities.comps.avatar)[0]);
    const body = open(s, me);
    for (const name of Object.values(TALLY_S.names)) expect(all(body)).toContain(name);
    expect(sent).toEqual([]);
    page.body.querySelector('[data-key="tally-bestiary"]')!.click();
    const said = all(page.body);
    expect(said).toContain(TALLY_S.unknownLand);
    for (const r of INDEX_REGIONS) if (r.id !== 'dawnmeadow') expect(said).not.toContain(r.name);
    for (const c of INDEX_CREATURES) expect(said).not.toContain(c.name);
    expect(said).not.toContain(TALLY_S.beyond);
  });

  it('is not offered until the lists are in', () => {
    const s = honestState();
    const had = LATE.tallies;
    LATE.tallies = null;
    open(s, Number(Object.keys(s.entities.comps.avatar)[0]));
    expect(page.body.querySelector('[data-key="page-tally"]')).toBeNull();
    LATE.tallies = had;
  });

  it('at 100 brings one letter, once, and only to somebody who could have it', () => {
    const { s, me } = wholeState();
    addCrowd(s);
    expect(all(open(s, me))).toContain(TALLY_S.full);
    expect(sent).toEqual([{ type: 'wholeTally' }]);
    s.mail.letters = [];
    for (let i = 0; i < 2; i++) applyAvatarCommand(s, me, { type: 'wholeTally' });
    expect(s.mail.letters.map((l) => l.tpl)).toEqual(['letter.whole.n01']);
    expect(letterText(s, s.mail.letters[0]!).length).toBeGreaterThan(40);
    expect(s.entities.comps.journal[me]!.flags).toContain(WHOLE_FLAG);

    const short = wholeState();
    addCrowd(short.s);
    short.s.map.waystones.pop();
    short.s.mail.letters = [];
    applyAvatarCommand(short.s, short.me, { type: 'wholeTally' });
    expect(short.s.mail.letters).toEqual([]);
  });
});
