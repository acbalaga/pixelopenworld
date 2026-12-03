import { FAIR } from '../../content/balance/festival';
import { CONTEST_IDS, type ContestId } from '../../content/festivals';
import { ITEMS } from '../../content/items';
import { SONGS } from '../../content/songs';
import { FAIR_STRINGS as S } from '../../content/strings/fair';
import { TIME } from '../../content/balance/time';
import { fairNext, fairNow, whyNoGood } from '../../sim/festival';
import { hasInstrument, whyNoSong } from '../../sim/performance';
import type { SimState } from '../../sim/state';
import { itemName } from './recipeModel';
import { findAvatar } from '../../shared/summary';

const fill = (t: string, v: Record<string, string>): string =>
  Object.entries(v).reduce((s, [k, x]) => s.split(`{${k}}`).join(x), t);

export interface ContestRow {
  id: ContestId;
  name: string;
  how: string;
  status: string;
  /** What the button does: enter from the Bag, start, weigh in, or nothing. */
  action: 'enterDish' | 'enterCrop' | 'weigh' | 'pit' | 'race' | 'none';
  done: boolean;
}
export interface GoodRow {
  item: string;
  name: string;
  price: string;
  state: 'buy' | 'sold' | 'tokens' | 'closed';
}
export interface SongRow {
  id: string;
  name: string;
  kind: string;
  beats: number;
  tier: number;
  /** Null if it can be played now, else why not. */
  why: string | null;
}
export interface FairView {
  on: boolean;
  head: string;
  next: string;
  tokens: string;
  ribbons: string;
  contests: ContestRow[];
  goods: GoodRow[];
  songs: SongRow[];
  instrument: boolean;
}

/** Real time until a tick, in the words the calendar uses: hours and minutes of the world clock. */
export function untilText(ticks: number): string {
  const min = Math.max(0, Math.round(ticks / TIME.ticksPerMinute));
  const h = Math.floor(min / 60);
  return h > 0 ? `${h} h ${min % 60} min` : `${min} min`;
}

/** The calendar's festival line: the next festival and when it starts, or that one is on. */
export function festivalLine(state: SimState): string {
  const here = fairNow(state.worldTick);
  if (here)
    return fill(S.next, { name: S.festival[here.def.id] ?? here.def.id, when: S.onNowShort });
  const next = fairNext(state.worldTick);
  return fill(S.next, {
    name: S.festival[next.def.id] ?? next.def.id,
    when: fill(S.nextSoon, { time: untilText(next.start - state.worldTick) }),
  });
}

/** What the fair sheet shows now: pure, from the state. */
export function fairView(state: SimState): FairView {
  const here = fairNow(state.worldTick);
  const f = state.fair;
  const me = findAvatar(state);
  const next = fairNext(state.worldTick);
  const entries = here && f.year === here.year ? f.entries : {};
  const contests = CONTEST_IDS.map((id): ContestRow => {
    const c = S.contest[id] as { name: string; how: string };
    const e = entries[id];
    let status: string = S.status.open;
    let action: ContestRow['action'] = 'none';
    if (e) status = fill(S.status.entered, { place: String(e.place), tokens: String(e.tokens) });
    else if (here) {
      if (id === 'cooking') action = 'enterDish';
      else if (id === 'crop') action = 'enterCrop';
      else if (id === 'fishing') {
        status = f.derby > 0 ? fill(S.status.biggest, { n: String(f.derby) }) : S.status.dusk;
        action = 'weigh';
      } else if (id === 'pit') {
        if (f.pit.open) status = fill(S.status.bracket, { n: String(f.pit.fought + 1) });
        else action = 'pit';
      } else if (id === 'race') {
        if (f.race) status = S.status.running;
        else action = 'race';
      } else if (id === 'music') status = S.status.open;
    }
    return { id, name: c.name, how: c.how, status, action, done: !!e };
  });
  const goods = Object.keys(FAIR.stall)
    .filter((i) => ITEMS[i])
    .map((item): GoodRow => {
      const why = whyNoGood(state, item);
      return {
        item,
        name: itemName(item),
        price: fill(S.need, { n: String(FAIR.stall[item]) }),
        state:
          why === null ? 'buy' : why === 'sold' ? 'sold' : why === 'tokens' ? 'tokens' : 'closed',
      };
    });
  const songs = SONGS.map((s): SongRow => {
    const why = me === null ? 'instrument' : whyNoSong(state, me, s.id);
    return {
      id: s.id,
      name: S.songName[s.id] ?? s.id,
      kind: S.songKind[s.kind] ?? '',
      beats: s.beats,
      tier: s.tier,
      why: why === 'rank' ? 'rank' : why,
    };
  });
  return {
    on: !!here,
    head: here ? S.onNow : S.closed,
    next: fill(S.next, {
      name: S.festival[next.def.id] ?? next.def.id,
      when: fill(S.nextSoon, { time: untilText(next.start - state.worldTick) }),
    }),
    tokens: fill(S.tokens, { n: String(f.tokens) }),
    ribbons: fill(S.ribbons, { n: String(f.ribbons.length) }),
    contests,
    goods,
    songs,
    instrument: me !== null && hasInstrument(state, me),
  };
}
