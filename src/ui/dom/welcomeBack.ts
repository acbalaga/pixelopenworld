import { fill } from '../../shared/text';
import { ACTIVITIES } from '../../content/automation/activities';
import { AUTOMATION as A } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import { ITEM_STRINGS } from '../../content/strings/items';
import { PATROL_STRINGS as PS } from '../../content/strings/patrol';
import { WELCOME_STRINGS as W } from '../../content/strings/welcome';
import { el, put } from './parts/dom';
import type { SettleReport } from '../../sim/settle';

/** "2 h 5 min" or "40 min". */
export function awayText(ms: number): string {
  const m = Math.floor(ms / 60_000);
  return m >= 60 ? fill(W.hours, { h: Math.floor(m / 60), m: m % 60 }) : fill(W.minutes, { m });
}

const nameOf = (item: string): string => ITEM_STRINGS[ITEMS[item]?.nameKey ?? ''] ?? item;

/** The line for one of a thing, or for any other count. */
const count = (line: readonly [string, string], n: number, v = {}): string =>
  fill(line[n === 1 ? 0 : 1], { n, ...v });

/** The welcome-back panel's Patrol section (POW-M7-06): zone, kills, goods. */
export function patrolLines(p: NonNullable<SettleReport['patrol']>): string[] {
  const zone = PS.zones[p.zone] ?? p.zone;
  const out = [
    p.kills > 0 ? count(PS.welcome.kills, p.kills, { zone }) : fill(PS.welcome.none, { zone }),
  ];
  const goods = Object.entries(p.items)
    .filter(([, n]) => n > 0)
    .map(([item, n]) => `${n} ${nameOf(item)}`);
  if (goods.length > 0) out.push(fill(PS.welcome.goods, { list: goods.join(', ') }));
  if (p.coin > 0) out.push(fill(PS.welcome.coin, { n: p.coin }));
  if (p.stop === 'bagFull') out.push(PS.welcome.bagFull);
  if (p.stop === 'cap') out.push(PS.welcome.cap);
  return out;
}

/** The panel's lines as data, so they can be tested without a DOM. */
export function welcomeLines(
  report: SettleReport,
  capHours: number = A.offline.capHours[0],
): string[] {
  const out = [fill(W.away, { time: awayText(report.awayMs) })];
  if (report.capped) out.push(fill(W.capped, { cap: capHours }));
  if (report.workers.length === 0 && !report.patrol) out.push(W.none);
  for (const w of report.workers) {
    const what =
      ACTIVITIES[w.activity]?.key
        .replace(/^\w+[:.]/, '')
        .replace(/^(node|recipe)\./, '')
        .replace(/_/g, ' ') ?? w.activity;
    const road = w.activity === 'caravan';
    const row = road ? (w.units > 0 ? W.caravan : W.caravanNone) : w.units > 0 ? W.row : W.rowNone;
    const { units, coin } = w;
    let line = fill(row, { name: w.name || '?', what, units, coin });
    const stop = road && w.stop === 'waitingInputs' ? W.noLoad : W.stops[w.stop];
    if (stop) line += ` ${fill(stop, { why: nameOf(w.reason ?? '') })}`;
    out.push(line.trim());
  }
  if (report.patrol) out.push(...patrolLines(report.patrol));
  if (report.ripe > 0) out.push(count(W.ripe, report.ripe));
  if (report.penGoods > 0) out.push(count(W.pens, report.penGoods));
  if (report.mail > 0) out.push(count(W.mail, report.mail));
  return out;
}

/** The welcome-back panel. Resolves when the player presses Collect all. DOM text only. */
export function showWelcomeBack(
  root: HTMLElement,
  report: SettleReport,
  capHours: number,
): Promise<void> {
  const box = el('div', 'pow-panel pow-sheet pow-pause pow-welcome');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', W.title);
  const [away, ...rest] = welcomeLines(report, capHours);
  // A row for each worker and each thing waiting. Who or what it is about stands out.
  const list = el('ul');
  for (const text of rest) {
    const at = text.indexOf(':') + 1;
    put(list, put(el('li'), el('b', '', text.slice(0, at)), el('span', '', text.slice(at))));
  }
  const go = el('button', 'pow-button pow-primary', W.collect);
  go.type = 'button';
  put(box, el('h2', '', W.title), el('p', 'pow-recover-body', away), list, go);
  root.appendChild(box);
  go.focus();
  return new Promise((resolve) => {
    go.addEventListener('click', () => {
      box.remove();
      resolve();
    });
  });
}
