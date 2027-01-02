import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SettingsStore } from '../../src/platform/settings';
import { showReminder } from '../../src/ui/dom/backup';
import { confirmRetire } from '../../src/ui/dom/retire';
import { showUnsupported } from '../../src/ui/dom/saveNotices';
import { showSleepCard } from '../../src/ui/dom/sleepCard';
import { showTravelCard } from '../../src/ui/dom/travelCard';
import { showWelcomeBack } from '../../src/ui/dom/welcomeBack';
import { MessageRouter } from '../../src/ui/messages/router';
import { MessageView } from '../../src/ui/messages/view';
import { TinyPage } from '../support/tinyDom';
import type { SettleReport } from '../../src/sim/settle';

/** The cards that stop the game for a word stand on paper (POW-M12-38). */
const css = readFileSync('src/style.css', 'utf8');
const sources = (readdirSync('src/ui', { recursive: true }) as string[])
  .filter((f) => f.endsWith('.ts'))
  .map((f) => [f, readFileSync(`src/ui/${f}`, 'utf8')] as const);

const report: SettleReport = {
  awayMs: 38 * 60_000,
  capped: false,
  workers: [
    {
      worker: 1,
      name: 'Prue',
      activity: 'gather:node.herb_patch',
      units: 78,
      items: {},
      coin: 0,
      xp: 0,
      stop: 'running',
    },
  ],
  ripe: 0,
  penGoods: 0,
  mail: 1,
};

describe('sheets and their paper', () => {
  it('gives every sheet the panel: .pow-sheet only says where it stands', () => {
    const bare: string[] = [];
    let seen = 0;
    for (const [file, text] of sources)
      for (const [, cls] of text.matchAll(/(?:el\(\s*'\w+',|className =)\s*['`]([^'`]*)['`]/g)) {
        const names = cls!.split(' ');
        if (!names.includes('pow-sheet')) continue;
        seen++;
        if (!names.includes('pow-panel')) bare.push(`${file}: ${cls}`);
      }
    expect(seen).toBeGreaterThan(7);
    expect(bare).toEqual([]);
  });

  it('has the panel bring the paper, the ink, the frame, the text size and the touch', () => {
    const at = css.indexOf('\n.pow-panel {');
    const rule = css.slice(at, css.indexOf('}', at));
    for (const want of [
      'color: var(--ui-text)',
      'background-color: var(--ui-paper)',
      'border-image-source: var(--frame-img)',
      'font-size: calc(1rem * var(--text-scale))',
      'pointer-events: auto',
      'box-sizing: border-box',
    ])
      expect(rule).toContain(want);
  });
});

describe('the cards, opened', () => {
  let page: TinyPage;
  let root: HTMLElement;
  const card = () => page.body.children.at(-1)!;
  beforeEach(() => {
    page = new TinyPage();
    for (const [k, v] of Object.entries(page.globals())) vi.stubGlobal(k, v);
    root = page.body as unknown as HTMLElement;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens each of them on the panel', () => {
    const open: Record<string, () => unknown> = {
      welcome: () => showWelcomeBack(root, report, 8),
      sleep: () => showSleepCard(root, '06:00', () => {}),
      travel: () => showTravelCard(root, 'Whisperwood'),
      unsupported: () => showUnsupported(['storage']),
      retire: () => confirmRetire(root, { handle: 'Wren', playSeconds: 60 } as never),
      reminder: () =>
        showReminder(
          root,
          async () => {},
          () => {},
        ),
    };
    for (const [name, f] of Object.entries(open)) {
      void f();
      expect(card().classList.contains('pow-panel'), name).toBe(true);
    }
  });

  it('gives each worker a row, and goes only on Collect all', async () => {
    let done = false;
    const wait = showWelcomeBack(root, report, 8).then(() => (done = true));
    expect(
      card()
        .querySelectorAll('li')
        .map((x) => x.textContent),
    ).toEqual(['Prue: herb patch, 78 made.', '1 letter is waiting.']);
    expect(card().querySelector('li b')!.textContent).toBe('Prue:');
    await Promise.resolve();
    expect(done).toBe(false);
    card().querySelector('button')!.click();
    await wait;
    expect(page.body.children).toHaveLength(0);
  });

  it('keeps the chat and its folded button off the screen until they have a place', () => {
    new MessageView(
      root,
      new MessageRouter(),
      new SettingsStore({ prefersReducedMotion: () => false }),
    );
    for (const c of ['.pow-chat-lane', '.pow-chat-unread'])
      expect(page.body.querySelector(c)!.hidden, c).toBe(true);
  });
});
