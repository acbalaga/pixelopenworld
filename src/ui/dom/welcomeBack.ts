import { fill } from '../../shared/text';
import { ACTIVITIES } from '../../content/automation/activities';
import { AUTOMATION as A } from '../../content/balance/automation';
import { ITEMS } from '../../content/items';
import { PATROL_STRINGS as PS } from '../../content/strings/patrol';
import { WELCOME_STRINGS as W } from '../../content/strings/welcome';
import type { SettleReport } from '../../sim/settle';

/** "2 h 5 min" or "40 min". */
export function awayText(ms: number): string {
  const m = Math.floor(ms / 60_000);
  return m >= 60 ? fill(W.hours, { h: Math.floor(m / 60), m: m % 60 }) : fill(W.minutes, { m });
}

const nameOf = (item: string): string =>
  ITEMS[item]?.id.replace(/^item\./, '').replace(/_/g, ' ') ?? item;

/** The welcome-back panel's Patrol section (POW-M7-06): zone, kills, goods. */
export function patrolLines(p: NonNullable<SettleReport['patrol']>): string[] {
  const zone = PS.zones[p.zone] ?? p.zone;
  const out = [
    PS.welcome.head,
    fill(p.kills > 0 ? PS.welcome.kills : PS.welcome.none, { zone, kills: p.kills }),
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
  if (report.ripe > 0) out.push(fill(W.ripe, { n: report.ripe }));
  if (report.penGoods > 0) out.push(fill(W.pens, { n: report.penGoods }));
  if (report.mail > 0) out.push(fill(W.mail, { n: report.mail }));
  return out;
}

/** The welcome-back panel. Resolves when the player presses Collect all. DOM text only. */
export function showWelcomeBack(
  root: HTMLElement,
  report: SettleReport,
  capHours: number,
): Promise<void> {
  const box = document.createElement('div');
  box.className = 'pow-sheet pow-welcome';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', W.title);
  const h = document.createElement('h2');
  h.className = 'pow-sheet-title';
  h.textContent = W.title;
  box.appendChild(h);
  for (const text of welcomeLines(report, capHours)) {
    const p = document.createElement('p');
    p.className = 'pow-recover-body';
    p.textContent = text;
    box.appendChild(p);
  }
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'pow-button';
  go.textContent = W.collect;
  box.appendChild(go);
  root.appendChild(box);
  go.focus();
  return new Promise((resolve) => {
    go.addEventListener('click', () => {
      box.remove();
      resolve();
    });
  });
}
