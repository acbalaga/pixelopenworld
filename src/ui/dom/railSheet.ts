import { RAILS_BALANCE } from '../../content/balance/rails';
import { RAIL_STRINGS as S } from '../../content/strings/rails';
import { railRoute, routeTiles, type RailNet } from '../../content/world/rails/network';
import type { Command } from '../../sim/kernel/commands';
import { TILE_SUB } from '../../sim/railRide';
import { detailSheet, el, put } from './parts';

/** Where a cart goes from a station, nearest first, with about how long each ride takes. */
export function railChoices(
  net: RailNet,
  from: string,
): { id: string; name: string; seconds: number }[] {
  return Object.values(net.nodes)
    .flatMap((n) => {
      if (n.kind !== 'station' || n.id === from) return [];
      const route = railRoute(net, from, n.id);
      if (!route) return [];
      const ticks = (routeTiles(net, route) * TILE_SUB) / RAILS_BALANCE.topSpeed;
      return [{ id: n.id, name: S.stations[n.id] ?? n.id, seconds: Math.ceil(ticks / 30) }];
    })
    .sort((a, b) => a.seconds - b.seconds);
}

/**
 * A station's board (POW-M8-07 part D): pick a station and the cart rides there. The sheet only sends
 * the pick; the sim decides. Text is set with `textContent` only.
 */
export class RailSheet {
  private wrap: HTMLElement | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      send: (c: Command) => void;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  open(net: RailNet, station: string): void {
    this.wrap?.remove();
    const list = el('div', 'pow-boat-card');
    for (const c of railChoices(net, station)) {
      const row = el('div', 'pow-party-row');
      const b = el('button', 'pow-button pow-party-btn', c.name);
      b.type = 'button';
      b.dataset.key = `rail-${c.id}`;
      b.addEventListener('click', () => {
        this.close();
        this.opts.send({ type: 'rail', to: c.id });
      });
      put(row, b, el('span', 'pow-party-name', S.seconds.replace('{s}', String(c.seconds))));
      put(list, row);
    }
    const sheet = detailSheet({
      title: S.stations[station] ?? station,
      desc: S.pick,
      extra: [list],
      actions: [],
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-pit pow-rail-sheet');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
    sheet.title.focus();
    this.opts.onOpenChange(true);
  }

  close(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
