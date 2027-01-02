import { itemName } from '../../content/items/name';
import { fill } from '../../shared/text';
/**
 * What the Fair and Songs pages show (POW-M6-10): the contests with what could be entered in each,
 * the stall's goods with what is left this fair, the tokens and ribbons, and the songs with what
 * each needs. Pure.
 */
import { CONTESTS, FAIR, type Contest } from '../../content/balance/festivals';
import { CROP_LIST } from '../../content/farming/crops';
import { FESTIVALS, HARVEST_FAIR, SONGS, STALL_GOODS } from '../../content/festivals';
import { DISHES } from '../../content/items/dishes';
import { FESTIVAL_STRINGS as S } from '../../content/strings/festivals';
import { fairNow, POT_DISHES, tokensFor } from '../../sim/festival';
import { nextFestival } from '../../sim/fairDay';
import { instrumentOf, whyNotPlay } from '../../sim/performance';
import { getComp } from '../../sim/kernel/entities';
import { pointsOf } from '../../sim/skills';
import type { SimState } from '../../sim/state';
import type { Command } from '../../sim/kernel/commands';

export interface EntryOption {
  label: string;
  command: Command;
}

export interface ContestRow {
  contest: Contest;
  name: string;
  desc: string;
  /** Open, entered, under way or placed. */
  status: string;
  options: EntryOption[];
}

export interface GoodRow {
  id: string;
  name: string;
  cost: string;
  left: string;
  /** A denial, or null when it can be bought. */
  why: string | null;
}

export interface FairView {
  show: boolean;
  on: boolean;
  tokens: number;
  ribbons: string[];
  contests: ContestRow[];
  goods: GoodRow[];
  /** The calendar: the next festival and when. */
  next: { name: string; when: string }[];
}

const dishes = new Set(DISHES.map((d) => `item.${d.key}`));
const crops = new Set(CROP_LIST.map((c) => c.result));

export function whenText(inMin: number): string {
  const C = S.calendar;
  if (inMin < 60) return fill(C.soon, { m: inMin });
  if (inMin < 1440) return fill(C.hours, { h: Math.floor(inMin / 60), m: inMin % 60 });
  return fill(C.days, { d: Math.round(inMin / 1440) });
}

export function fairView(state: SimState, who: number): FairView {
  const f = state.festival;
  const on = fairNow(state) !== null;
  const next = FESTIVALS.map((fd) => {
    const n = nextFestival(state.worldTick, fd);
    const name = S.names[fd.id] ?? fd.id;
    const when = !fd.baked
      ? S.calendar.later
      : n.on
        ? S.calendar.on.replace('{name}: ', '')
        : whenText(n.inMin);
    return { name, when, at: n.inMin };
  })
    .sort((a, b) => a.at - b.at)
    .map(({ name, when }) => ({ name, when }));
  const show = on || f.tokens > 0 || f.ribbons.length > 0;
  if (!show) return { show, on, tokens: 0, ribbons: [], contests: [], goods: [], next };
  const inv = getComp(state.entities, who, 'inventory');
  const slots = inv?.slots ?? [];
  const best = (set: ReadonlySet<string>): { slot: number; item: string; q: number }[] => {
    const seen = new Set<string>();
    const out: { slot: number; item: string; q: number }[] = [];
    slots.forEach((s, slot) => {
      if (!s || !set.has(s.item) || seen.has(s.item)) return;
      seen.add(s.item);
      out.push({ slot, item: s.item, q: s.q ?? 0 });
    });
    return out.slice(0, 4);
  };
  const active = (fairNow(state)?.fest ?? HARVEST_FAIR).contests;
  const contests: ContestRow[] = CONTESTS.filter((c) => active.includes(c)).map((c) => {
    const e = f.entries[c];
    const T = S.contests[c]!;
    let status: string = S.status.open;
    if (e && e.place > 0) status = fill(S.status.done, { n: e.place, tokens: tokensFor(e.place) });
    else if (e)
      status =
        (state.fairRun?.contest ?? 'race') === c && state.fairRun
          ? S.status.running
          : S.status.entered;
    if (!on) status = S.status.closed;
    const options: EntryOption[] = [];
    if (on && !e) {
      if (c === 'cooking' || c === 'crop' || c === 'soup')
        for (const o of best(c === 'cooking' ? dishes : c === 'soup' ? POT_DISHES : crops))
          options.push({
            label: fill(T.enter, { item: itemName(o.item) }),
            command: { type: 'fair', op: 'enter', contest: c, slot: o.slot },
          });
      else if (c === 'music') {
        const kind = instrumentOf(state, who);
        for (const sg of SONGS)
          if (kind === sg.instrument && pointsOf(state, who, 'skill.performance') >= sg.points)
            options.push({
              label: fill(T.enter, { song: S.songs[sg.id]?.name ?? sg.id }),
              command: { type: 'fair', op: 'enter', contest: c, song: sg.id },
            });
      } else options.push({ label: T.enter, command: { type: 'fair', op: 'enter', contest: c } });
    }
    return { contest: c, name: T.name, desc: T.desc, status, options };
  });
  const goods: GoodRow[] = STALL_GOODS.map((g) => {
    const used = f.bought[g.id] ?? 0;
    const cap = FAIR.limit[g.kind];
    let why: string | null = null;
    if (!on) why = 'day';
    else if (used >= cap) why = 'limit';
    else if (f.tokens < g.tokens) why = 'tokens';
    const qty = g.qty > 1 ? ` x${g.qty}` : '';
    return {
      id: g.id,
      name: `${itemName(g.item)}${qty}`,
      cost: fill(S.stall.cost, { n: g.tokens }),
      left: fill(S.stall.left, { n: cap - used }),
      why,
    };
  });
  return {
    show,
    on,
    tokens: f.tokens,
    ribbons: f.ribbons.map((c) => S.ribbons[c] ?? c),
    contests,
    goods,
    next,
  };
}

export interface SongRow {
  id: string;
  name: string;
  desc: string;
  need: string;
  played: string;
  /** A denial key, or null when it can be played now. */
  why: string | null;
}

export interface SongsView {
  show: boolean;
  playing: boolean;
  rows: SongRow[];
}

export function songsView(state: SimState, who: number): SongsView {
  const has = instrumentOf(state, who) !== null;
  const plays = state.perform.plays;
  const show = has || Object.keys(plays).length > 0;
  if (!show) return { show, playing: false, rows: [] };
  const P = S.perform;
  const flags = getComp(state.entities, who, 'journal')?.flags ?? [];
  const rows = SONGS.filter((sg) => !sg.needsFlag || flags.includes(sg.needsFlag)).map(
    (sg): SongRow => {
      const T = S.songs[sg.id];
      return {
        id: sg.id,
        name: T?.name ?? sg.id,
        desc: `${T?.desc ?? ''} ${P.effects[sg.effect] ?? ''}`.trim(),
        need: `${fill(P.need, { instrument: P.instruments[sg.instrument] ?? sg.instrument })}. ${fill(P.points, { n: sg.points })}.`,
        played: fill(P.known, { n: plays[sg.id] ?? 0 }),
        why: whyNotPlay(state, who, sg),
      };
    },
  );
  return { show, playing: state.stage?.who === who, rows };
}
