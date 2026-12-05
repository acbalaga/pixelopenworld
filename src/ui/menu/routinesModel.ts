import { ACTIVITIES } from '../../content/automation/activities';
import { AUTOMATION as A } from '../../content/balance/automation';
import { ROUTINES_STRINGS as R } from '../../content/strings/routines';
import { CLAIMS } from '../../content/world/claims';
import { proofOf, recOf } from '../../sim/automation/rate';
import { ratePct, whyNotRoutine, type Refusal } from '../../sim/automation/routine';
import { capTicks } from '../../sim/settle';
import { upgradeCost, workerSlots } from '../../sim/automation/workers';
import { dayIndex } from '../../sim/time';
import type { SimState } from '../../sim/state';

/** The name of an activity in words: the last part of its key. */
export function activityLabel(key: string): string {
  const last = key.split(/[:.]/).pop() ?? key;
  const text = last.replace(/_/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface WorkerCard {
  id: number;
  name: string;
  kind: string;
  level: string;
  clerk: boolean;
  routine: null | { id: number; what: string; where: string; perHour: string; status: string };
  paid: string;
  canPay: boolean;
  upgrade: string | null;
}

export interface RoutinesView {
  slots: string;
  cap: string;
  cards: WorkerCard[];
}

const where = (place: string): string =>
  place.startsWith('claim:')
    ? (CLAIMS[place.slice(6)]?.id ?? place)
    : place.replace(/^homestead:/, '');

/** What the tab shows: one card per worker. Pure. */
export function routinesView(state: SimState, who: number): RoutinesView {
  const au = state.automation;
  const today = dayIndex(state.worldTick);
  const cards = au.workers.map((w): WorkerCard => {
    const r = au.routines.find((x) => x.worker === w.id) ?? null;
    let routine: WorkerCard['routine'] = null;
    if (r) {
      const per = Math.floor((recOf(state, r.activity).rate * ratePct(state, who, r)) / 100 / 1000);
      const stat = R.status[r.state];
      routine = {
        id: r.id,
        what: activityLabel(r.activity),
        where: where(r.place),
        perHour: R.perHour.replace('{n}', String(per)),
        status: stat.replace('{why}', (r.reason ?? '').replace(/^item\./, '').replace(/_/g, ' ')),
      };
    }
    const left = w.paidDay - today + 1;
    const cost = upgradeCost(w);
    return {
      id: w.id,
      name: w.name,
      kind: R.kinds[w.kind],
      level: R.level.replace('{n}', String(w.level)),
      clerk: w.role === 'clerk',
      routine,
      paid: w.kind !== 'hand' ? '' : left > 0 ? R.paidTo.replace('{n}', String(left)) : R.unpaidNow,
      canPay: w.kind === 'hand' && w.role !== 'clerk',
      upgrade: cost
        ? cost.coin !== undefined
          ? `${cost.coin} coin`
          : `${cost.qty} ${cost.item?.replace(/^item\./, '').replace(/_/g, ' ')}`
        : null,
    };
  });
  return {
    slots: R.slots
      .replace('{used}', String(au.routines.filter((r) => r.activity !== 'sell').length))
      .replace('{total}', String(workerSlots(state, who))),
    cap: R.capNote.replace('{h}', String(capTicks(state) / A.hourTicks)),
    cards,
  };
}

export interface Choice {
  activity: string;
  label: string;
  /** The words for what is missing, or null when it can be started. */
  missing: string | null;
  places: { place: string; label: string }[];
}

const missingText = (state: SimState, why: Refusal, key: string): string => {
  const base: string = R.why[why];
  if (why !== 'proof') return base;
  const need = Math.max(0, (ACTIVITIES[key]?.proof.count ?? 0) - proofOf(state, key));
  return base.replace('{n}', String(need));
};

/** Every activity a worker could be offered, with what stops it. Places are those it could go to. */
export function choicesFor(state: SimState, who: number, workerId: number): Choice[] {
  const out: Choice[] = [];
  for (const def of Object.values(ACTIVITIES)) {
    const places: Choice['places'] = [];
    if (def.place === 'claim')
      for (const id of Object.keys(state.automation.claims))
        places.push({ place: `claim:${id}`, label: where(`claim:${id}`) });
    else places.push({ place: def.place, label: where(def.place) });
    const fits = places.filter(
      (p) => whyNotRoutine(state, who, def.key, workerId, p.place) === null,
    );
    let missing: string | null = null;
    if (fits.length === 0) {
      const first = places[0]?.place ?? '';
      const why = whyNotRoutine(state, who, def.key, workerId, first) ?? 'place';
      // A worker that cannot do it at all is not offered it.
      if (why === 'worker' || why === 'activity' || why === 'rank') continue;
      missing = missingText(state, why, def.key);
    }
    out.push({ activity: def.key, label: activityLabel(def.key), missing, places: fits });
  }
  return out;
}
