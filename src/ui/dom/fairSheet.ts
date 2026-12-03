import { CROP_BY_RESULT } from '../../content/farming/crops';
import { ITEMS } from '../../content/items';
import { SONG_BY_ID } from '../../content/songs';
import { FAIR_STRINGS as S } from '../../content/strings/fair';
import { findAvatar } from '../../shared/summary';
import type { Command } from '../../sim/kernel/commands';
import { getComp } from '../../sim/kernel/entities';
import type { SimState } from '../../sim/state';
import { fairView } from '../menu/fairModel';
import { itemName } from '../menu/recipeModel';
import { detailSheet, el, put } from './parts';

/** Beats arrive this far apart, and a tap lands inside this window around a beat, in ms. */
export const RHYTHM = { leadMs: 1400, gapMs: 650, windowMs: 260, tailMs: 500 } as const;

/**
 * The fair sheet (POW-M6-10): the next festival, and on the day the contests and the stall, and
 * always the songs the player can play. Built on the shared Menu parts. Text is set with
 * `textContent` only. Songs are played by a short rhythm panel: notes fall to a line and a tap on
 * the beat lands one. The sim is told how many landed.
 */
export class FairSheet {
  private wrap: HTMLElement | null = null;
  private pick: 'cooking' | 'crop' | null = null;
  private rhythm: HTMLElement | null = null;
  private raf = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly opts: {
      read: () => { state: SimState };
      send: (c: Command) => void;
      onOpenChange: (open: boolean) => void;
    },
  ) {}

  get isOpen(): boolean {
    return this.wrap !== null;
  }

  open(): void {
    this.close();
    this.pick = null;
    this.build();
    this.opts.onOpenChange(true);
  }

  refresh(): void {
    if (!this.wrap || this.rhythm) return;
    this.wrap.remove();
    this.wrap = null;
    this.build();
  }

  private act(c: Command): void {
    this.opts.send(c);
    window.setTimeout(() => this.refresh(), 150);
  }

  private bagSlots(want: (item: string) => boolean): { slot: number; item: string }[] {
    const { state } = this.opts.read();
    const me = findAvatar(state);
    const inv = me === null ? undefined : getComp(state.entities, me, 'inventory');
    const out: { slot: number; item: string }[] = [];
    inv?.slots.forEach((st, slot) => {
      if (st && want(st.item)) out.push({ slot, item: st.item });
    });
    return out;
  }

  private build(): void {
    const { state } = this.opts.read();
    const v = fairView(state);
    const extra: HTMLElement[] = [];
    extra.push(el('p', 'pow-fair-line', v.head), el('p', 'pow-fair-line', v.next));
    extra.push(el('p', 'pow-fair-line pow-fair-tokens', `${v.tokens}. ${v.ribbons}`));

    if (v.on) {
      extra.push(el('h4', 'pow-party-head', S.contestsHead));
      const ul = el('ul', 'pow-party-list');
      for (const c of v.contests) {
        const li = el('li', 'pow-party-row pow-fair-contest');
        li.dataset.contest = c.id;
        const text = el('div', 'pow-party-text');
        put(
          text,
          el('span', 'pow-party-name', c.name),
          el('span', 'pow-party-meta', c.how),
          el('span', 'pow-party-meta', c.status),
        );
        put(li, text);
        const btn = this.contestButton(c);
        if (btn) li.appendChild(btn);
        ul.appendChild(li);
        if (this.pick === c.id) li.appendChild(this.picker(c.id));
      }
      extra.push(ul);

      extra.push(el('h4', 'pow-party-head', S.stallHead));
      const goods = el('ul', 'pow-party-list');
      for (const g of v.goods) {
        const li = el('li', 'pow-party-row pow-fair-good');
        li.dataset.item = g.item;
        const text = el('div', 'pow-party-text');
        put(text, el('span', 'pow-party-name', g.name), el('span', 'pow-party-meta', g.price));
        const b = el('button', 'pow-button pow-party-btn', g.state === 'sold' ? S.sold : S.buy);
        b.type = 'button';
        b.disabled = g.state !== 'buy';
        b.addEventListener('click', () => this.act({ type: 'fair', op: 'buy', item: g.item }));
        put(li, text, b);
        goods.appendChild(li);
      }
      extra.push(goods);
    }

    extra.push(el('h4', 'pow-party-head', S.songsHead));
    if (!v.instrument) extra.push(el('p', 'pow-empty', S.noInstrument));
    const songs = el('ul', 'pow-party-list');
    for (const s of v.songs) {
      if (s.why === 'rank') continue;
      const li = el('li', 'pow-party-row pow-fair-song');
      li.dataset.song = s.id;
      const text = el('div', 'pow-party-text');
      put(text, el('span', 'pow-party-name', s.name), el('span', 'pow-party-meta', s.kind));
      const b = el('button', 'pow-button pow-party-btn', S.play);
      b.type = 'button';
      b.disabled = s.why === 'instrument';
      b.addEventListener('click', () => this.startRhythm(s.id, s.beats, v.on));
      put(li, text, b);
      songs.appendChild(li);
    }
    if (songs.childElementCount === 0 && v.instrument) extra.push(el('p', 'pow-empty', S.noSongs));
    else extra.push(songs);

    const sheet = detailSheet({
      title: v.on ? S.title : S.songsTitle,
      extra,
      onClose: () => this.close(),
    });
    const wrap = el('div', 'pow-party pow-fair');
    put(wrap, sheet.el);
    this.root.appendChild(wrap);
    this.wrap = wrap;
    sheet.title.focus();
  }

  private contestButton(c: ReturnType<typeof fairView>['contests'][number]): HTMLElement | null {
    const mk = (label: string, onClick: () => void): HTMLElement => {
      const b = el('button', 'pow-button pow-party-btn', label);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    };
    switch (c.action) {
      case 'enterDish':
        return mk(S.enter, () => this.togglePick('cooking'));
      case 'enterCrop':
        return mk(S.enter, () => this.togglePick('crop'));
      case 'weigh':
        return mk(S.weigh, () => this.act({ type: 'fair', op: 'claim' }));
      case 'pit':
        return mk(S.start, () => this.act({ type: 'fair', op: 'pit' }));
      case 'race':
        return mk(S.start, () => this.act({ type: 'fair', op: 'race' }));
      default:
        return null;
    }
  }

  private togglePick(c: 'cooking' | 'crop'): void {
    this.pick = this.pick === c ? null : c;
    this.refreshNow();
  }

  private refreshNow(): void {
    if (!this.wrap) return;
    this.wrap.remove();
    this.wrap = null;
    this.build();
  }

  private picker(c: 'cooking' | 'crop'): HTMLElement {
    const box = el('div', 'pow-fair-pick');
    box.appendChild(el('p', 'pow-party-meta', c === 'cooking' ? S.pickDish : S.pickCrop));
    const list =
      c === 'cooking'
        ? this.bagSlots((i) => !!ITEMS[i]?.food)
        : this.bagSlots((i) => !!CROP_BY_RESULT[i]);
    for (const { slot, item } of list) {
      const b = el('button', 'pow-button pow-party-act', itemName(item));
      b.type = 'button';
      b.dataset.slot = String(slot);
      b.addEventListener('click', () => {
        this.pick = null;
        this.act({ type: 'fair', op: 'enter', contest: c, slot });
      });
      box.appendChild(b);
    }
    return box;
  }

  /** The rhythm panel: notes fall to a line, and a tap near the beat lands one. */
  private startRhythm(song: string, beats: number, stage: boolean): void {
    if (this.rhythm || !this.wrap) return;
    const def = SONG_BY_ID[song];
    if (!def) return;
    const panel = el('section', 'pow-rhythm');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', S.rhythm.title);
    const lane = el('div', 'pow-rhythm-lane');
    const line = el('div', 'pow-rhythm-line');
    const status = el('p', 'pow-party-meta', S.rhythm.hint);
    const tap = el('button', 'pow-button pow-rhythm-tap', S.rhythm.tap);
    tap.type = 'button';
    const stop = el('button', 'pow-button pow-party-btn', S.rhythm.cancel);
    stop.type = 'button';
    put(panel, el('h4', 'pow-party-head', S.songName[song] ?? song), lane, status, tap, stop);
    lane.appendChild(line);
    this.wrap.appendChild(panel);
    this.rhythm = panel;

    const t0 = performance.now();
    const notes = Array.from({ length: beats }, (_, i) => {
      const n = el('i', 'pow-rhythm-note');
      n.dataset.beat = String(i);
      lane.appendChild(n);
      return { n, at: t0 + RHYTHM.leadMs + i * RHYTHM.gapMs, hit: false };
    });
    let hits = 0;
    let finished = false;
    const end = (send: boolean): void => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(this.raf);
      window.removeEventListener('keydown', onKey, true);
      this.rhythm = null;
      panel.remove();
      if (send)
        this.act({
          type: 'fair',
          op: 'perform',
          song,
          hits,
          beats,
          ...(stage ? { contest: 'music' } : {}),
        });
      else this.refreshNow();
    };
    const hit = (): void => {
      const now = performance.now();
      const n = notes.find((x) => !x.hit && Math.abs(now - x.at) <= RHYTHM.windowMs);
      if (!n) return;
      n.hit = true;
      hits++;
      n.n.classList.add('pow-rhythm-hit');
      status.textContent = S.rhythm.done
        .replace('{hits}', String(hits))
        .replace('{beats}', String(beats));
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      e.stopPropagation();
      hit();
    };
    window.addEventListener('keydown', onKey, true);
    tap.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      hit();
    });
    stop.addEventListener('click', () => end(false));
    const last = notes[notes.length - 1]?.at ?? t0;
    const frame = (): void => {
      const now = performance.now();
      for (const x of notes) {
        const p = 1 - (x.at - now) / RHYTHM.leadMs;
        x.n.style.top = `${Math.max(-10, Math.min(100, p * 86))}%`;
        x.n.dataset.at = String(Math.round(x.at));
        x.n.style.opacity = p < 0 || (now > x.at + RHYTHM.windowMs && !x.hit) ? '0.25' : '1';
      }
      if (now > last + RHYTHM.tailMs) return end(true);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  close(): void {
    if (!this.wrap) return;
    cancelAnimationFrame(this.raf);
    this.rhythm = null;
    this.wrap.remove();
    this.wrap = null;
    this.opts.onOpenChange(false);
  }
}
