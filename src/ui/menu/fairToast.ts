import { itemName } from '../../content/items/name';
import { STALL_GOODS } from '../../content/festivals';
import { FESTIVAL_STRINGS as S } from '../../content/strings/festivals';
import { fill } from '../../shared/text';
import { fairNow } from '../../sim/festival';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';

/** The line a fair or song event gets on screen, or null. */
export function fairToast(state: SimState, e: SimEvent, who: number): string | null {
  const L = S.line;
  const name = (c: string): string => S.contests[c]?.name ?? c;
  switch (e.type) {
    case 'fairAttended':
      return e.who === who ? L.attended : null;
    case 'fairEntered':
      return e.who === who ? fill(L.entered, { contest: name(e.contest) }) : null;
    case 'fairPlaced':
      return e.who === who
        ? fill(L.scored, { contest: name(e.contest), n: e.place, tokens: e.tokens })
        : null;
    case 'fairRibbon':
      return e.who === who ? fill(L.ribbon, { contest: name(e.contest) }) : null;
    case 'fairBought': {
      const g = STALL_GOODS.find((x) => x.id === e.good);
      return e.who === who && g ? fill(L.bought, { name: itemName(g.item) }) : null;
    }
    case 'fairDenied':
      return e.who === who ? (S.denied[e.why] ?? S.denied.day ?? null) : null;
    case 'fairRace':
      if (e.who !== who) return null;
      if (fairNow(state)?.fest.contests.includes('boatRace')) {
        if (e.step === 'go') return L.boatGo;
        if (e.step === 'corner') return fill(L.boatBuoy, { n: e.n });
        if (e.step === 'done') return fill(L.boatDone, { s: Math.round(e.n / 30) });
      }
      if (fairNow(state)?.fest.contests.includes('lanterns')) {
        if (e.step === 'go') return L.lanternGo;
        if (e.step === 'corner') return fill(L.lanternCorner, { n: e.n });
        if (e.step === 'done') return fill(L.lanternDone, { s: Math.round(e.n / 30) });
      }
      if (e.step === 'go') return L.raceGo;
      if (e.step === 'corner') return fill(L.raceCorner, { n: e.n });
      if (e.step === 'done') return fill(L.raceDone, { s: Math.round(e.n / 30) });
      return L.raceDropped;
    case 'fairBout':
      return e.who === who ? fill(L.pitBout, { n: e.n, result: e.result }) : null;
    case 'fairOver':
      return e.who === who ? L.fairOver : null;
    case 'songDenied':
      return e.who === who ? (S.denied[e.why] ?? S.perform.need.replace('{instrument}', '')) : null;
    case 'songPlayed': {
      if (e.who !== who) return null;
      const sg = S.songs[e.song]?.name ?? e.song;
      const base = fill(S.perform.done, { song: sg, n: e.pct });
      return e.tip > 0 ? `${base} ${fill(S.perform.tip, { n: e.tip })}` : base;
    }
    case 'songFailed':
      return e.who === who ? S.perform.sloppy : null;
    case 'songEffect':
      if (e.who !== who) return null;
      return e.effect === 'party'
        ? S.perform.party
        : e.effect === 'calm'
          ? S.perform.calm
          : e.effect === 'secret'
            ? S.perform.secret
            : e.effect === 'nobody'
              ? S.perform.nothing
              : e.effect === 'full'
                ? S.perform.tipsFull
                : null;
    default:
      return null;
  }
}
