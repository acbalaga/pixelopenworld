import { UI_BALANCE } from '../../content/balance/ui';

const B = UI_BALANCE.messages;

/** The lanes of design/09. `tick` is drawn by the skill feed itself and is only logged here. */
export type Lane = 'floater' | 'tick' | 'notice' | 'banner' | 'chat' | 'hint';

/** Chat channels, in tab order. */
export const CHANNELS = ['world', 'local', 'party', 'guild', 'whisper', 'system'] as const;
export type Channel = (typeof CHANNELS)[number];

/** What every producer sends. */
export interface Message {
  lane: Lane;
  text: string;
  /** The same key posted again within the merge window adds a count (or an amount). */
  key?: string;
  icon?: string;
  /** Floaters: "+n text". Merging adds the amounts. */
  amount?: number;
  /** Banners: gold for a mastery or a Path. */
  tone?: 'plain' | 'gold';
  /** Chat: who said it and where. */
  from?: string;
  channel?: Channel;
  /** Chat: the line is for the player (a whisper, a mention, a question to them). */
  toYou?: boolean;
  /** Chat: the player said it, and the handle of whoever they said it to. */
  mine?: boolean;
  to?: string;
}

export interface NoticeView {
  id: number;
  text: string;
  count: number;
  icon: string | null;
  hint: boolean;
}
export interface BannerView {
  text: string;
  tone: 'plain' | 'gold';
}
export interface FloaterView {
  text: string;
}
export interface ChatLine {
  /** Rises with every line, across channels. */
  id: number;
  from: string | null;
  text: string;
  channel: Channel;
  /** Router time of the post, ms. */
  at: number;
  /** Older than `chatShowMs`: the lane still shows it, dimmed, until newer lines replace it. */
  old?: boolean;
  /** For the player: the lane and sheet mark it, and it stays bright for twice as long. */
  toYou?: boolean;
  /** The player's own line, and who it was said to. */
  mine?: boolean;
  to?: string;
  /** The same line said again straight away counts up instead of filling the log. */
  count: number;
}
export interface LogEntry {
  id: number;
  lane: Lane;
  text: string;
  count: number;
  at: number;
}

interface NoticeItem extends NoticeView {
  key: string;
  /** Ms of showing left. Infinity for a hint, which stays until it is retracted. */
  left: number;
  postedAt: number;
}
interface FloaterItem {
  key: string;
  label: string;
  amount: number | null;
  count: number;
  left: number;
  postedAt: number;
}

/** The text a notice of this length is shown for, ms. */
export function noticeMs(text: string): number {
  const extra = Math.max(0, text.length - B.noticeFreeChars) * B.noticePerCharMs;
  return Math.min(B.noticeCapMs, B.noticeBaseMs + extra);
}

/**
 * The one place every transient message goes through (D21). It owns timing, merging, the queue
 * while a panel is open, and the System log. No DOM and no clock of its own: `update` is told the
 * wall time and whether a panel is open, so time stands still while the player cannot read.
 */
export class MessageRouter {
  /** Router time, ms. It only advances while nothing pauses it. */
  private t = 0;
  private lastWall: number | null = null;
  private nextId = 1;
  private visible: NoticeItem[] = [];
  private waiting: NoticeItem[] = [];
  private banners: { text: string; tone: 'plain' | 'gold'; key: string }[] = [];
  private bannerNow: (BannerView & { left: number }) | null = null;
  private floaterList: FloaterItem[] = [];
  /** Chat by channel, oldest first, and the last lines of any channel for the lane. */
  private readonly chat = new Map<Channel, ChatLine[]>();
  private recent: ChatLine[] = [];
  private lineId = 0;
  /** The newest line the player has looked at in the sheet, by channel. */
  private readonly read = new Map<Channel, number>();
  private logList: LogEntry[] = [];
  private unreadCount = 0;
  private mentionCount = 0;
  private chatOpen = false;
  private held = false;

  /** Sends a message to its lane. */
  post(m: Message): void {
    switch (m.lane) {
      case 'notice':
      case 'hint':
        this.postNotice(m);
        break;
      case 'banner':
        this.record('banner', m.text);
        if (this.banners.length < B.bannerQueueMax)
          this.banners.push({ text: m.text, tone: m.tone ?? 'plain', key: m.key ?? m.text });
        break;
      case 'floater':
        this.postFloater(m);
        break;
      case 'chat':
        this.postChat(m);
        break;
      case 'tick':
        break;
    }
  }

  /** Removes a message by key from the notice lane: a hint that was acted on. */
  retract(key: string): void {
    this.visible = this.visible.filter((n) => n.key !== key);
    this.waiting = this.waiting.filter((n) => n.key !== key);
    this.promote();
  }

  /** Tap to dismiss a visible notice. */
  dismiss(id: number): void {
    this.visible = this.visible.filter((n) => n.id !== id);
    this.promote();
  }

  /**
   * Advances time. `paused` is true while the Menu, a shop, dialogue or a craft panel is open:
   * nothing ages and nothing is lost. Notices also wait while a banner shows.
   */
  update(wallMs: number, paused: boolean): void {
    const dt = this.lastWall === null ? 0 : Math.max(0, Math.min(250, wallMs - this.lastWall));
    this.lastWall = wallMs;
    this.held = paused;
    if (paused) return;
    this.t += dt;
    // Banners: one at a time.
    if (this.bannerNow) {
      this.bannerNow.left -= dt;
      if (this.bannerNow.left <= 0) this.bannerNow = null;
    }
    if (!this.bannerNow) {
      const next = this.banners.shift();
      if (next) this.bannerNow = { text: next.text, tone: next.tone, left: B.bannerMs };
    }
    if (!this.bannerNow) {
      for (const n of this.visible) n.left -= dt;
      this.visible = this.visible.filter((n) => n.left > 0);
      this.promote();
    }
    for (const f of this.floaterList) f.left -= dt;
    this.floaterList = this.floaterList.filter((f) => f.left > 0);
  }

  /** Notices on screen, newest first. Empty while a banner shows or a panel is open. */
  notices(): readonly NoticeView[] {
    return this.bannerNow || this.held ? [] : [...this.visible].reverse();
  }

  banner(): BannerView | null {
    return this.held ? null : this.bannerNow;
  }

  /** Floaters, oldest first, with "+n text" already built. */
  floaters(): readonly FloaterView[] {
    if (this.held) return [];
    return this.floaterList.map((f) => ({ text: floaterText(f) }));
  }

  /**
   * The newest chat lines for the lane, oldest first. Old ones are marked and drawn dim. A line for
   * the player keeps its place while it is bright, whatever the crowd says after it: an answer that
   * World chat pushes off the screen a moment later was never heard.
   */
  chatLane(): readonly ChatLine[] {
    const old = (l: ChatLine): boolean =>
      this.t - l.at >= B.chatShowMs * (l.toYou ? B.chatMentionFactor : 1);
    let show = this.recent.slice(-B.chatLines);
    const mine = this.recent.filter((l) => l.toYou && !old(l)).at(-1);
    if (mine && !show.includes(mine)) show = [mine, ...show.slice(1)];
    return show.map((l) => (old(l) ? { ...l, old: true } : l));
  }

  /** Chat lines posted while the lane was collapsed and not yet seen. */
  get unread(): number {
    return this.unreadCount;
  }

  /** Of those, how many were for the player. */
  get unreadMentions(): number {
    return this.mentionCount;
  }

  /** The player has the lane open, or the sheet: new lines are read as they come. */
  setChatSeen(open: boolean): void {
    this.chatOpen = open;
    if (open) {
      this.unreadCount = 0;
      this.mentionCount = 0;
    }
  }

  /** The System log: every notice, banner and pickup since login, oldest first. */
  log(): readonly LogEntry[] {
    return this.logList;
  }

  /** A channel's lines, oldest first. System is the log. */
  lines(channel: Channel): readonly ChatLine[] {
    if (channel === 'system')
      return this.logList.map((e) => ({
        id: e.id,
        from: null,
        text: e.text,
        channel,
        at: e.at,
        count: e.count,
      }));
    return this.chat.get(channel) ?? [];
  }

  /** Channels with something in them, in tab order. Empty ones are hidden. */
  channels(): readonly Channel[] {
    return CHANNELS.filter((c) =>
      c === 'system' ? this.logList.length > 0 : (this.chat.get(c)?.length ?? 0) > 0,
    );
  }

  /**
   * Lines waiting in a tab since the player last looked at it: everything in the channels where
   * people talk to them (Party, Guild, Whisper), and only the lines for them in the public ones,
   * where a count would never stop climbing.
   */
  waitingIn(channel: Channel): number {
    if (channel === 'system') return 0;
    const seen = this.read.get(channel) ?? 0;
    const every = channel === 'party' || channel === 'guild' || channel === 'whisper';
    let n = 0;
    const list = this.chat.get(channel) ?? [];
    for (let i = list.length - 1; i >= 0; i--) {
      const l = list[i]!;
      if (l.id <= seen) break;
      if (!l.mine && (every || l.toYou)) n++;
    }
    return n;
  }

  /** The newest line the player has read in a tab, 0 for a tab never opened. */
  readTo(channel: Channel): number {
    return this.read.get(channel) ?? 0;
  }

  /** The tab is on show: everything in it is read. */
  markRead(channel: Channel): void {
    const last =
      channel === 'system' ? this.logList.at(-1)?.id : this.chat.get(channel)?.at(-1)?.id;
    if (last !== undefined) this.read.set(channel, last);
  }

  // ---- internals ----

  private record(lane: Lane, text: string, merge = false): void {
    const last = this.logList[this.logList.length - 1];
    if (merge && last && last.lane === lane && last.text === text && this.t - last.at < B.mergeMs) {
      last.count++;
      return;
    }
    this.logList.push({ id: ++this.lineId, lane, text, count: 1, at: this.t });
    if (this.logList.length > B.logMax) this.logList.shift();
  }

  private postNotice(m: Message): void {
    const key = m.key ?? m.text;
    this.record(m.lane, m.text, true);
    const hint = m.lane === 'hint';
    for (const n of [...this.visible, ...this.waiting]) {
      if (n.key !== key) continue;
      // A repeat of one still waiting for a slot always joins it: queueing the same line twice
      // only makes the player read it twice.
      if (this.t - n.postedAt < B.mergeMs || hint || this.waiting.includes(n)) {
        n.count = hint ? 1 : Math.min(B.noticeCountMax + 1, n.count + 1);
        n.postedAt = this.t;
        if (!hint) n.left = Math.max(n.left, noticeMs(n.text));
        return;
      }
    }
    this.waiting.push({
      id: this.nextId++,
      key,
      text: m.text,
      count: 1,
      icon: m.icon ?? (hint ? 'hint' : null),
      hint,
      left: hint ? Infinity : noticeMs(m.text),
      postedAt: this.t,
    });
    this.promote();
  }

  /** Fills free notice slots from the queue, oldest first. */
  private promote(): void {
    while (this.visible.length < B.noticeMax && this.waiting.length > 0)
      this.visible.push(this.waiting.shift() as NoticeItem);
  }

  private postFloater(m: Message): void {
    const key = m.key ?? m.text;
    this.record('floater', m.amount !== undefined ? `+${m.amount} ${m.text}` : m.text, true);
    const same = this.floaterList.find(
      (f) => f.key === key && this.t - f.postedAt < B.floaterMergeMs,
    );
    if (same) {
      if (m.amount !== undefined) same.amount = (same.amount ?? 0) + m.amount;
      else same.count++;
      same.postedAt = this.t;
      same.left = B.floaterMs;
      return;
    }
    this.floaterList.push({
      key,
      label: m.text,
      amount: m.amount ?? null,
      count: 1,
      left: B.floaterMs,
      postedAt: this.t,
    });
    while (this.floaterList.length > B.floaterStack) this.floaterList.shift();
  }

  private postChat(m: Message): void {
    const channel = m.channel ?? 'world';
    const from = m.from ?? null;
    // System lines live in the log, with the notices and pickups. The lane shows them too: a raid
    // or a tide bell nobody sees is not an announcement.
    if (channel === 'system') this.record('chat', m.text, true);
    let list = this.chat.get(channel);
    if (!list) this.chat.set(channel, (list = []));
    const last = list.at(-1);
    if (last && last.from === from && last.text === m.text && !m.mine && !last.mine) {
      last.count++;
      last.at = this.t;
    } else {
      const line: ChatLine = {
        id: ++this.lineId,
        from,
        text: m.text,
        channel,
        at: this.t,
        count: 1,
        ...(m.toYou ? { toYou: true } : {}),
        ...(m.mine ? { mine: true } : {}),
        ...(m.to !== undefined ? { to: m.to } : {}),
      };
      list.push(line);
      if (list.length > B.chatMax) list.shift();
      this.recent.push(line);
      // Enough to find a line for the player behind a burst of chatter.
      if (this.recent.length > B.chatMax) this.recent.shift();
    }
    if (!this.chatOpen && !m.mine) {
      this.unreadCount++;
      if (m.toYou) this.mentionCount++;
    }
  }
}

/** "+5 Moss", or "Moss x2", cut to the floater width. */
function floaterText(f: FloaterItem): string {
  const full =
    f.amount !== null
      ? `+${f.amount} ${f.label}`
      : f.count > 1
        ? `${f.label} x${f.count}`
        : f.label;
  return full.length > B.floaterChars ? `${full.slice(0, B.floaterChars - 1)}~` : full;
}
