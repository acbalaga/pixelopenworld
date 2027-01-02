import { CHIPS, EMOTE_CHIPS } from '../../content/chat/social';
import { FRIEND_STRINGS as F } from '../../content/strings/friends';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { UI_BALANCE } from '../../content/balance/ui';
import { bubbleCanvas, richNodes } from '../dom/glyph';
import type { Rect } from '../../platform/input/layout';
import type { SettingsStore } from '../../platform/settings';
import type { LaneRects } from './layout';
import { CHANNELS, type Channel, type ChatLine, type MessageRouter } from './router';

const B = UI_BALANCE.messages;

const place = (el: HTMLElement, r: Rect): void => {
  el.style.left = `${Math.round(r.x)}px`;
  el.style.top = `${Math.round(r.y)}px`;
  el.style.width = `${Math.round(r.w)}px`;
  el.style.height = `${Math.round(r.h)}px`;
};

/**
 * The DOM side of the message lanes: the notice stack, the banner, the chat lane and the chat
 * sheet. Everything is placed from `LaneRects`, so no lane picks its own spot. Text is clear text
 * (design/09 "The text rule") and scales with the text setting.
 */
export class MessageView {
  private readonly stack: HTMLElement;
  private readonly banner: HTMLElement;
  private readonly lane: HTMLElement;
  private readonly laneLines: HTMLElement;
  private readonly collapse: HTMLButtonElement;
  private readonly replyBtn: HTMLButtonElement;
  private readonly quickBtn: HTMLButtonElement;
  private sigQuick = '';
  private readonly unread: HTMLButtonElement;
  private readonly sheet: HTMLElement;
  private readonly tabs: HTMLElement;
  private readonly list: HTMLElement;
  private readonly chipBar: HTMLElement;
  private readonly listWrap: HTMLElement;
  private readonly jump: HTMLButtonElement;
  private readonly danger: HTMLButtonElement;
  /**
   * Open reply chips, by channel and Traveler, oldest first. Each tab answers only its own lines, so
   * a reply to a whisper is made under Whisper and lands there, and one person's hello does not take
   * the place of a talk with another.
   */
  private readonly offers = new Map<string, ChipOffer>();
  /** Who the player is talking to in each tab: their chips stay on show while others wait. */
  private readonly partner = new Map<ReplyTab, number>();
  /** The player has spoken and the answer is on its way. */
  private playing = false;
  private typing: { slot: number; from: string; channel: ReplyTab; until: number } | null = null;
  private near: readonly NearbyPerson[] = [];
  private nearAt = -Infinity;
  private fighting = false;
  private chipEmotes = false;
  private sigChips = '';
  /** What the list shows now, so a new line is added and the rest is left alone. */
  private shown: { tab: Channel | null; first: number; last: number; count: number } = {
    tab: null,
    first: 0,
    last: 0,
    count: 0,
  };
  /** Called with the Traveler's slot and the chip id when the player taps a chip. */
  onChip: (slot: number, chip: string) => void = () => undefined;
  /** Called when the player says hello to someone near, and when they ask to see a profile. */
  onHail: (slot: number) => void = () => undefined;
  onProfile: (slot: number) => void = () => undefined;
  /** Who is near enough to say hello to, nearest first. */
  nearby: () => readonly NearbyPerson[] = () => [];
  private sheetOpen = false;
  private sigNotices = '';
  private sigBanner = '';
  private sigLane = '';
  private sigTabs = '';

  constructor(
    root: HTMLElement,
    private readonly router: MessageRouter,
    private readonly settings: Pick<SettingsStore, 'get' | 'set'>,
  ) {
    // Notices and the banner are polite live regions, so a screen reader hears them once.
    this.stack = el('div', 'pow-notices');
    this.stack.setAttribute('role', 'status');
    this.banner = el('div', 'pow-banner');
    this.banner.setAttribute('role', 'status');
    this.lane = el('div', 'pow-chat-lane');
    this.laneLines = el('div', 'pow-chat-lines');
    this.laneLines.setAttribute('role', 'button');
    this.laneLines.tabIndex = 0;
    this.laneLines.setAttribute('aria-label', S.chat.laneLabel);
    // The lines let every touch through to the walk stick under them (CSS pointer-events: none).
    // A touch that starts on them and lifts quickly without moving is a tap: it opens the sheet.
    const taps = new Map<number, { x: number; y: number; t: number }>();
    const onLines = (x: number, y: number): boolean => {
      if (this.lane.hidden || this.sheetOpen || this.playing) return false;
      const r = this.laneLines.getBoundingClientRect();
      return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
    };
    window.addEventListener(
      'pointerdown',
      (e) => {
        // Only a touch that reached the game itself: not one on a panel, sheet or button that
        // happens to cover the same spot (the Menu's tab bar does).
        if (!(e.target instanceof HTMLCanvasElement)) return;
        if (onLines(e.clientX, e.clientY))
          taps.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp });
      },
      { capture: true },
    );
    window.addEventListener('pointercancel', (e) => taps.delete(e.pointerId), { capture: true });
    window.addEventListener(
      'pointerup',
      (e) => {
        const s = taps.get(e.pointerId);
        taps.delete(e.pointerId);
        if (!s) return;
        const moved = Math.hypot(e.clientX - s.x, e.clientY - s.y);
        if (e.timeStamp - s.t <= B.laneTapMs && moved <= B.laneTapPx) this.openFromLane();
      },
      { capture: true },
    );
    this.laneLines.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.openFromLane();
      }
    });
    this.collapse = el('button', 'pow-chat-collapse');
    this.collapse.type = 'button';
    this.collapse.addEventListener('click', () => this.setCollapsed(true));
    this.unread = el('button', 'pow-chat-unread');
    this.unread.type = 'button';
    // Neither shows before its first place on the screen is known: the welcome-back panel can come first.
    this.unread.hidden = this.lane.hidden = true;
    this.unread.addEventListener('click', () => this.setCollapsed(false));
    // A small Reply button shows while a line aimed at the player can be answered. It opens the chat
    // sheet, where the chips are: nothing covers the game while the player is travelling.
    this.replyBtn = el('button', 'pow-chat-reply');
    this.replyBtn.type = 'button';
    this.replyBtn.hidden = true;
    this.replyBtn.textContent = F.chips.reply;
    this.replyBtn.addEventListener('click', () => {
      const o = this.newestAsk();
      if (o) {
        this.partner.set(o.channel, o.slot);
        this.showTab(o.channel);
      }
      this.openSheet();
    });
    // One tap answers with the top chip, so a greeting never needs the sheet. Only plain replies
    // qualify: a friend request, a duel or a guild offer is answered in the sheet, with both
    // choices in view.
    this.quickBtn = el('button', 'pow-chat-quick');
    this.quickBtn.type = 'button';
    this.quickBtn.hidden = true;
    this.quickBtn.addEventListener('click', () => {
      const o = this.newestAsk();
      const first = o?.chips[0];
      if (!o || !first || !isPlainChip(first.id)) return;
      this.say(o, first.id);
    });
    const actions = el('div', 'pow-chat-actions');
    add(actions, this.collapse, this.replyBtn, this.quickBtn);
    // One column that grows upward from the corner: a long line for the player takes as many
    // rows as it needs, and the buttons move up with it instead of sitting on it.
    const column = el('div', 'pow-chat-column');
    add(column, actions, this.laneLines);
    add(this.lane, column);

    this.sheet = el('section', 'pow-chat-sheet');
    this.sheet.setAttribute('role', 'region');
    this.sheet.setAttribute('aria-label', S.chat.sheetLabel);
    this.sheet.hidden = true;
    this.tabs = el('div', 'pow-chat-tabs');
    this.tabs.setAttribute('role', 'tablist');
    const close = el('button', 'pow-chat-close');
    close.type = 'button';
    close.textContent = 'x';
    close.setAttribute('aria-label', S.chat.close);
    close.addEventListener('click', () => this.closeSheet());
    const head = el('div', 'pow-chat-head');
    add(head, this.tabs, close);
    this.list = el('div', 'pow-chat-list');
    this.list.setAttribute('role', 'log');
    this.list.addEventListener('scroll', () => this.placeJump());
    this.listWrap = el('div', 'pow-chat-list-wrap');
    this.jump = el('button', 'pow-chat-jump');
    this.jump.type = 'button';
    this.jump.hidden = true;
    this.jump.textContent = S.chat.newest;
    this.jump.addEventListener('click', () => {
      this.list.scrollTop = this.list.scrollHeight;
      this.placeJump();
    });
    add(this.listWrap, this.list, this.jump);
    // The world goes on behind the sheet, and the sheet covers the walk stick.
    this.danger = el('button', 'pow-chat-danger');
    this.danger.type = 'button';
    this.danger.hidden = true;
    this.danger.setAttribute('role', 'alert');
    this.danger.textContent = S.chat.danger;
    this.danger.addEventListener('click', () => this.closeSheet());
    this.chipBar = el('div', 'pow-chips');
    this.chipBar.hidden = true;
    this.chipBar.setAttribute('role', 'group');
    add(this.sheet, head, this.danger, this.listWrap, this.chipBar);
    add(root, this.stack, this.banner, this.lane, this.unread, this.sheet);
    // With the lane on show, new lines are read as they come.
    this.router.setChatSeen(!this.settings.get().chatCollapsed);
    window.addEventListener('keydown', (e) => {
      if (this.sheetOpen && e.code === 'Escape') this.closeSheet();
    });
  }

  /** True while the sheet is open: lanes pause behind it like any other panel. */
  get open(): boolean {
    return this.sheetOpen;
  }

  openSheet(): void {
    if (this.sheetOpen) return;
    this.near = this.nearby();
    this.nearAt = performance.now();
    // Drawn afresh: the first look at a tab marks what is new since the last one.
    this.shown = { tab: null, first: 0, last: 0, count: 0 };
    this.sheetOpen = true;
    this.sheet.hidden = false;
    this.router.setChatSeen(true);
  }

  /** A tap on the lane opens the tab of the line for the player, if one is showing. */
  private openFromLane(): void {
    const mine = this.router.chatLane().find((l) => l.toYou && !l.old);
    if (mine) this.showTab(mine.channel);
    this.openSheet();
  }

  private showTab(c: Channel): void {
    this.settings.set({ chatTab: c });
    this.chipEmotes = false;
    this.sigChips = '';
    this.sigTabs = '';
  }

  /** The player said hello to someone: their talk is in Local, and their chips come first there. */
  talkTo(slot: number, from: string): void {
    this.partner.set('local', slot);
    this.wait(slot, from, 'local');
    this.showTab('local');
    this.openSheet();
    this.onHail(slot);
  }

  closeSheet(): void {
    this.sheetOpen = false;
    this.sheet.hidden = true;
    this.router.setChatSeen(!this.settings.get().chatCollapsed ? true : false);
  }

  private setCollapsed(c: boolean): void {
    this.settings.set({ chatCollapsed: c });
    // Whatever the lane showed until now was read: the badge counts from the fold on.
    this.router.setChatSeen(true);
    this.router.setChatSeen(!c);
  }

  /**
   * A trace or hold panel is up: the lanes that share its part of the screen step aside.
   * `playing`: a minigame takes a press anywhere, so a tap on the lines is its press and opens no chat
   * (POW-M12-15).
   */
  setBusy(b: boolean, playing: boolean): void {
    this.playing = playing;
    for (const e of [this.stack, this.banner, this.lane, this.unread])
      e.classList.toggle('pow-busy', b);
  }

  /** A fight is on: no reply buttons by the stick, and the open sheet says so. */
  setFighting(on: boolean): void {
    if (on === this.fighting) return;
    this.fighting = on;
    this.danger.hidden = !on;
    this.offersChanged();
  }

  /** Offers reply chips for a Traveler's line, in its own tab (M5-06). */
  offer(o: ChipOffer): void {
    const key = `${o.channel}|${o.slot}`;
    this.offers.delete(key);
    this.offers.set(key, o);
    this.offersChanged();
  }

  /** A Traveler's line arrived, or word that they are gone: the wait for their answer is over. */
  heard(slot: number, channel: Channel): void {
    if (this.typing?.slot !== slot || this.typing.channel !== channel) return;
    this.typing = null;
    this.sigChips = '';
  }

  private wait(slot: number, from: string, channel: ReplyTab): void {
    this.typing = { slot, from, channel, until: performance.now() + B.typingMs };
    this.sigChips = '';
  }

  /** The player says a chip: the offer is used up, and the answer is on its way. */
  private say(o: ChipOffer, chip: string): void {
    this.offers.delete(`${o.channel}|${o.slot}`);
    this.partner.set(o.channel, o.slot);
    this.wait(o.slot, o.from, o.channel);
    this.offersChanged();
    this.onChip(o.slot, chip);
  }

  private offersChanged(): void {
    this.replyBtn.hidden = this.fighting || this.newestAsk() === null;
    this.sigLane = '';
    this.chipEmotes = false;
    this.sigChips = '';
    this.sigTabs = '';
  }

  /** The newest line that waits for an answer, for the lane's buttons. A talk under way does not. */
  private newestAsk(): ChipOffer | null {
    let best: ChipOffer | null = null;
    for (const o of this.offers.values()) if (!o.follow) best = o;
    return best;
  }

  /** The offers of a tab, the person the player is talking to first, then the newest. */
  private offersIn(tab: ReplyTab): ChipOffer[] {
    const with_ = this.partner.get(tab);
    return [...this.offers.values()]
      .filter((o) => o.channel === tab)
      .reverse()
      .sort((a, b) => Number(b.slot === with_) - Number(a.slot === with_));
  }

  /** Does this tab hold a line that asks the player something? */
  private asksIn(c: Channel): boolean {
    return [...this.offers.values()].some((o) => o.channel === c && !o.follow);
  }

  /** The tab the sheet shows: the saved choice if it has lines, else the first that does. */
  private activeTab(): Channel {
    const channels = this.tabList();
    const want = (this.settings.get().chatTab as Channel) || 'world';
    return channels.includes(want) ? want : (channels[0] ?? 'system');
  }

  /** Tabs with something in them, and Local whenever there is someone to say hello to. */
  private tabList(): readonly Channel[] {
    const has = this.router.channels();
    return CHANNELS.filter((c) => has.includes(c) || (c === 'local' && this.near.length > 0));
  }

  /** Positions the lanes. Cheap: only writes styles. */
  layout(r: LaneRects, sheetTop: number): void {
    place(this.stack, r.notices);
    place(this.banner, r.banner);
    place(this.lane, r.chat);
    // The unread glyph takes the lane's corner when it is folded.
    this.unread.style.left = `${Math.round(r.chat.x)}px`;
    this.unread.style.top = `${Math.round(r.chat.y + r.chat.h - 44)}px`;
    this.sheet.style.top = `${Math.round(sheetTop)}px`;
  }

  /** Redraws what changed. Called once a frame. */
  render(): void {
    const collapsed = this.settings.get().chatCollapsed;
    // Notices.
    const notices = this.router.notices();
    const sn = notices.map((n) => `${n.id}:${n.count}`).join('|');
    if (sn !== this.sigNotices) {
      this.sigNotices = sn;
      this.stack.replaceChildren(
        ...notices.map((n) => {
          const d = el('div', n.hint ? 'pow-notice pow-notice-hint' : 'pow-notice');
          d.title = S.chat.dismiss;
          if (n.icon) {
            const g = el('span', 'pow-notice-icon');
            g.setAttribute('aria-hidden', 'true');
            g.textContent = '?';
            add(d, g);
          }
          add(
            d,
            document.createTextNode(
              n.count > 1
                ? `${n.text} x${n.count > B.noticeCountMax ? `${B.noticeCountMax}+` : n.count}`
                : n.text,
            ),
          );
          d.addEventListener('click', () => this.router.dismiss(n.id));
          return d;
        }),
      );
    }
    // Banner.
    const b = this.router.banner();
    const sb = b ? `${b.tone}:${b.text}` : '';
    if (sb !== this.sigBanner) {
      this.sigBanner = sb;
      this.banner.className = b ? `pow-banner pow-banner-${b.tone}` : 'pow-banner';
      this.banner.textContent = b?.text ?? '';
    }
    // Chat lane.
    const lines = this.router.chatLane();
    const sl = `${collapsed}|${this.router.unread}|${this.router.unreadMentions}|${lines.map((l) => `${l.id}x${l.count}${l.old}`).join('|')}`;
    if (sl !== this.sigLane) {
      this.sigLane = sl;
      // No lane until something has been said: a lone button over the world helps nobody.
      this.lane.hidden = collapsed || lines.length === 0;
      this.collapse.textContent = '-';
      this.collapse.setAttribute('aria-label', S.chat.collapse);
      this.laneLines.replaceChildren(
        ...lines.map((l) => {
          const p = el(
            'p',
            `pow-chat-line${l.old ? ' pow-chat-old' : ''}${l.toYou ? ' pow-chat-you' : ''}`,
          );
          fillLine(p, l);
          return p;
        }),
      );
      this.unread.hidden = !collapsed || this.router.channels().length === 0;
      // A line for the player shows as "@" on the folded badge, a plain count otherwise.
      const badge =
        this.router.unreadMentions > 0
          ? '@'
          : this.router.unread > 0
            ? String(Math.min(99, this.router.unread))
            : '';
      this.unread.replaceChildren(badge === '' ? bubbleCanvas() : document.createTextNode(badge));
      // A reply waiting shows on the folded badge too, so it is not missed with the lane hidden.
      const waiting = this.newestAsk() !== null;
      this.unread.classList.toggle(
        'pow-chat-unread-reply',
        waiting || this.router.unreadMentions > 0,
      );
      this.unread.setAttribute(
        'aria-label',
        `${S.chat.expand}. ${this.router.unread} ${S.chat.unread}, ${this.router.unreadMentions} ${S.chat.mentions}${waiting ? `. ${S.chat.replyWaiting}` : ''}`,
      );
    }
    this.renderChips();
    if (this.sheetOpen) this.renderSheet();
  }

  /**
   * The foot of the sheet. In Local and Whisper it holds the talk: 2 to 4 reply chips at least 48 px
   * tall, an Emote button that swaps them, and anyone else who is waiting. While an answer is on its
   * way it says so. With nobody to answer, Local lists who is near enough to say hello to.
   */
  private renderChips(): void {
    const now = performance.now();
    let gone = false;
    for (const [k, o] of this.offers)
      if (o.live ? !o.live() : now > (o.until ?? 0)) {
        this.offers.delete(k);
        gone = true;
      }
    if (gone) this.offersChanged();
    if (this.typing && now > this.typing.until) {
      this.typing = null;
      this.sigChips = '';
    }
    this.renderQuick();
    if (!this.sheetOpen) return;
    if (now - this.nearAt >= B.nearbyMs) {
      this.nearAt = now;
      this.near = this.nearby();
    }
    const tab = this.activeTab();
    if (tab !== 'local' && tab !== 'whisper') {
      this.setFoot(`none|${tab}`, () => []);
      return;
    }
    if (this.typing?.channel === tab) {
      const from = this.typing.from;
      this.setFoot(`typing|${from}`, () => {
        const p = el('p', 'pow-chips-head pow-chat-typing');
        p.setAttribute('role', 'status');
        p.textContent = F.chips.typing.replace('{name}', from);
        return [p];
      });
      return;
    }
    const [cur, ...others] = this.offersIn(tab);
    if (cur) {
      const sig = `${tab}|${cur.slot}|${cur.chips.map((c) => c.id).join(',')}|${this.chipEmotes}|${others.map((o) => o.slot).join(',')}`;
      this.setFoot(sig, () => this.talkFoot(tab, cur, others));
      return;
    }
    if (tab === 'local' && this.near.length > 0) {
      this.setFoot(`near|${this.near.map((n) => n.slot).join(',')}`, () => this.nearFoot());
      return;
    }
    this.setFoot(`none|${tab}`, () => []);
  }

  /** Swaps the foot of the sheet, and keeps the newest line in view when the log gets shorter. */
  private setFoot(sig: string, make: () => HTMLElement[]): void {
    if (sig === this.sigChips) return;
    this.sigChips = sig;
    const atEnd = this.atEnd();
    const kids = make();
    this.chipBar.hidden = kids.length === 0;
    this.chipBar.replaceChildren(...kids);
    if (atEnd) this.list.scrollTop = this.list.scrollHeight;
  }

  private talkFoot(tab: ReplyTab, cur: ChipOffer, others: readonly ChipOffer[]): HTMLElement[] {
    const label = (cur.follow ? F.chips.talking : F.chips.label).replace('{name}', cur.from);
    this.chipBar.setAttribute('aria-label', label);
    const head = el('div', 'pow-chips-top');
    const title = el('p', 'pow-chips-head');
    title.textContent = label;
    const profile = button('pow-chip pow-chip-small', F.open, () => this.onProfile(cur.slot));
    profile.setAttribute('aria-label', `${F.open}: ${cur.from}`);
    const swap = button(
      'pow-chip pow-chip-small',
      this.chipEmotes ? F.chips.back : F.chips.emotes,
      () => this.toggleEmotes(!this.chipEmotes),
    );
    swap.dataset.chip = 'emotes';
    add(head, title, profile, swap);
    const row = el('div', 'pow-chips-row');
    const chip = (id: string, text: string, onTap: () => void): void => {
      const b = button('pow-chip', text, onTap);
      b.dataset.chip = id;
      add(row, b);
    };
    if (this.chipEmotes)
      for (const id of EMOTE_CHIPS)
        chip(id, CHIPS[id]?.text ?? id, () => this.onChip(cur.slot, id));
    else for (const c of cur.chips) chip(c.id, c.text, () => this.say(cur, c.id));
    const out = [head, row];
    // In a fight the warning takes that row's room. They keep until it is over.
    if (others.length > 0 && !this.fighting) {
      const more = el('div', 'pow-chips-row pow-chips-also');
      const p = el('p', 'pow-chips-head');
      p.textContent = F.chips.also;
      add(more, p);
      for (const o of others.slice(0, 2))
        add(
          more,
          button('pow-chip pow-chip-small', o.from, () => {
            this.partner.set(tab, o.slot);
            this.chipEmotes = false;
            this.sigChips = '';
          }),
        );
      out.push(more);
    }
    return out;
  }

  private nearFoot(): HTMLElement[] {
    this.chipBar.setAttribute('aria-label', F.chips.hello);
    const p = el('p', 'pow-chips-head');
    p.textContent = F.chips.hello;
    const row = el('div', 'pow-chips-row');
    for (const n of this.near) {
      const b = button('pow-chip pow-chip-hello', n.name, () => this.talkTo(n.slot, n.name));
      b.setAttribute('aria-label', F.chips.helloTo.replace('{name}', n.name));
      add(row, b);
    }
    return [p, row];
  }

  /** The lane's quick reply: the newest open offer's top chip, if it is a plain reply. */
  private renderQuick(): void {
    const o = this.newestAsk();
    const first = o?.chips[0];
    const show = !this.fighting && !!o && !!first && isPlainChip(first.id);
    const sig = show ? `${o.slot}|${first.id}` : '';
    if (sig === this.sigQuick) return;
    this.sigQuick = sig;
    this.quickBtn.hidden = !show;
    if (!show) return;
    this.quickBtn.textContent = first.text;
    this.quickBtn.setAttribute('aria-label', `${S.chat.quick}: ${first.text}`);
  }

  private toggleEmotes(on: boolean): void {
    this.chipEmotes = on;
    this.sigChips = '';
  }

  private renderSheet(): void {
    const channels = this.tabList();
    const tab = this.activeTab();
    const count = (c: Channel): number => (c === tab ? 0 : Math.min(99, this.router.waitingIn(c)));
    const st = `${tab}|${channels.map((c) => `${c}${count(c)}${this.asksIn(c)}`).join(',')}`;
    if (st !== this.sigTabs) {
      this.sigTabs = st;
      const from = this.tabs.scrollLeft;
      this.tabs.replaceChildren(
        ...channels.map((c) => {
          const t = el('button', c === tab ? 'pow-chat-tab pow-chat-tab-on' : 'pow-chat-tab');
          t.type = 'button';
          t.setAttribute('role', 'tab');
          t.setAttribute('aria-selected', String(c === tab));
          t.textContent = S.chat.tabs[c];
          const n = count(c);
          if (n > 0) {
            const badge = el('span', 'pow-chat-count');
            badge.textContent = String(n);
            add(t, badge);
          }
          // A tab with a line waiting for the player's answer is marked, so they know where to look.
          const asks = this.asksIn(c);
          if (asks) t.classList.add('pow-chat-tab-reply');
          if (asks || n > 0)
            t.setAttribute(
              'aria-label',
              `${S.chat.tabs[c]}${n > 0 ? `, ${n} ${S.chat.unread}` : ''}${asks ? `. ${S.chat.replyWaiting}` : ''}`,
            );
          t.addEventListener('click', () => this.showTab(c));
          return t;
        }),
      );
      this.tabs.scrollLeft = from;
      if (this.shown.tab !== tab)
        this.tabs.querySelector('.pow-chat-tab-on')?.scrollIntoView({ inline: 'nearest' });
    }
    this.renderList(tab);
    this.router.markRead(tab);
  }

  private atEnd(): boolean {
    return this.list.scrollTop + this.list.clientHeight >= this.list.scrollHeight - 4;
  }

  private placeJump(): void {
    this.jump.hidden = this.atEnd();
  }

  /**
   * The log of a tab. A new line is added under the others and the rest stay as they are, so a reader
   * who scrolled up keeps their place and a screen reader hears only what is new. Opening a tab marks
   * where the lines since the last visit begin.
   */
  private renderList(tab: Channel): void {
    const lines = this.router.lines(tab);
    const last = lines.at(-1);
    const was = this.shown;
    const now = {
      tab,
      first: lines[0]?.id ?? 0,
      last: last?.id ?? 0,
      count: last?.count ?? 0,
    };
    if (was.tab === tab && was.last === now.last && was.count === now.count) return;
    this.shown = now;
    if (was.tab !== tab) {
      const read = this.router.readTo(tab);
      const rows: HTMLElement[] = [];
      for (const l of lines) {
        if (rows.length > 0 && read > 0 && l.id > read && (rows.at(-1)?.dataset.id ?? '') !== '') {
          const prev = Number(rows.at(-1)!.dataset.id);
          if (prev <= read) rows.push(newMark());
        }
        rows.push(chatRow(l));
      }
      if (rows.length === 0) {
        const p = el('p', 'pow-chat-empty');
        p.textContent = S.chat.empty;
        rows.push(p);
      }
      this.list.replaceChildren(...rows);
      this.list.scrollTop = this.list.scrollHeight;
      this.placeJump();
      return;
    }
    const atEnd = this.atEnd();
    this.list.querySelector('.pow-chat-empty')?.remove();
    // Lines the log no longer keeps leave from the top, and the reader's place moves with them.
    let cut = 0;
    while (this.list.firstElementChild) {
      const e = this.list.firstElementChild as HTMLElement;
      if (Number(e.dataset.id ?? 0) >= now.first) break;
      cut += e.offsetHeight;
      e.remove();
    }
    if (last && last.id === was.last) this.list.lastElementChild?.replaceWith(chatRow(last));
    for (const l of lines) if (l.id > was.last) add(this.list, chatRow(l));
    if (atEnd) this.list.scrollTop = this.list.scrollHeight;
    else if (cut > 0) this.list.scrollTop = Math.max(0, this.list.scrollTop - cut);
    this.placeJump();
  }
}

/** The tabs where the player can answer. */
type ReplyTab = 'local' | 'whisper';

/** Someone near enough to say hello to. */
export interface NearbyPerson {
  slot: number;
  name: string;
}

/** Reply chips on offer for one Traveler's line (M5-06). */
export interface ChipOffer {
  slot: number;
  from: string;
  chips: { id: string; text: string }[];
  /** The chat tab the line is in. */
  channel: ReplyTab;
  /** The chips carry a talk on rather than answer a question: the lane shows no button for them. */
  follow?: boolean;
  /** Can the sim still take these chips? Without it, the offer lasts until a `performance.now()` time. */
  live?: () => boolean;
  until?: number;
}

/** A chip that is just a reply: not a friend request, a duel or a guild answer. */
const isPlainChip = (id: string): boolean => CHIPS[id]?.kind === 'reply';

/** The "@" that marks a line for the player: a shape, so it does not rely on colour alone. */
function atMark(): HTMLElement {
  const m = el('span', 'pow-chat-at');
  m.textContent = '@';
  m.setAttribute('role', 'img');
  m.setAttribute('aria-label', S.chat.forYou);
  return m;
}

/** Who said a line, for the player's own too: "You to Tobo:". */
function speakerOf(l: ChatLine): string {
  if (!l.mine) return l.from ?? '';
  return l.to === undefined ? F.chips.you : F.chips.youTo.replace('{name}', l.to);
}

/** Writes a chat line into an element: the mark, the name, the words, and a count for a repeat. */
function fillLine(p: HTMLElement, l: ChatLine): void {
  if (l.toYou) add(p, atMark());
  const who = speakerOf(l);
  if (who === '') add(p, ...richNodes(l.text));
  else {
    const n = el('span', l.mine ? 'pow-chat-name pow-chat-me' : 'pow-chat-name');
    n.textContent = `${who}:`;
    add(p, n, ...richNodes(` ${l.text}`));
  }
  if (l.count > 1) {
    const c = el('span', 'pow-chat-times');
    c.textContent = ` x${l.count}`;
    add(p, c);
  }
}

function chatRow(l: ChatLine): HTMLElement {
  const p = el(
    'p',
    `pow-chat-row${l.toYou ? ' pow-chat-you' : ''}${l.mine ? ' pow-chat-mine' : ''}`,
  );
  p.dataset.id = String(l.id);
  fillLine(p, l);
  return p;
}

/** The line between what was read and what is new. */
function newMark(): HTMLElement {
  const d = el('p', 'pow-chat-new');
  d.textContent = S.chat.newLines;
  return d;
}

function button(cls: string, text: string, onTap: () => void): HTMLButtonElement {
  const b = el('button', cls);
  b.type = 'button';
  b.textContent = text;
  b.addEventListener('click', onTap);
  return b;
}

/** Appends children in order. (`append` is typed against the Worker libs here, so use appendChild.) */
function add(parent: Node, ...kids: Node[]): void {
  for (const k of kids) parent.appendChild(k);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  return e;
}
