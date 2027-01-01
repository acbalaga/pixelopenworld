import { HUSBANDRY as H } from '../content/balance/husbandry';

/**
 * The saved shape of the pens (POW-M6-03). Kept apart from `husbandry.ts` so the state module can
 * build and load it without pulling in the husbandry rules.
 */

/** One animal in a pen. Saved. */
export interface Animal {
  /** `animal.<name>`, the same as its pen's kind. */
  kind: string;
  name: string;
  /** Mood 0 to 100. Neglect never takes it below `mood.floor`. */
  mood: number;
  /** In-game days fed at full mood: the hearts come from it (`bondDays`). */
  goodDays: number;
  /** Progress toward the next good, in `unit`s. */
  progress: number;
  /** World tick it last ate from the trough, was petted, was brushed (-1 for never). */
  fedAt: number;
  pettedAt: number;
  brushedAt: number;
}

/** Goods waiting in a pen to be collected. */
export interface ReadyGood {
  item: string;
  q: number;
  n: number;
}

/** One pen at the reeve's field. Saved. */
export interface Pen {
  /** The kind it holds, or null while it is empty. One kind per pen. */
  kind: string | null;
  animals: Animal[];
  /** Animal-days of feed and of water in the troughs. */
  feed: number;
  water: number;
  /** The last in-game day settled. Days after it are settled when the pen is next read or used. */
  day: number;
  /** The lease runs to this world tick. The pen pauses past it: nothing eats, nothing changes. */
  paidUntil: number;
  /** World tick the pen was last cleaned (-1 for never). */
  cleanedAt: number;
  ready: ReadyGood[];
}

/** Every pen. Saved. */
export interface HusbandryState {
  pens: Pen[];
}

/** Pens in all: the reeve's two, the homestead's four (POW-M6-08), then the outposts' (POW-M11-06B). */
export const TOTAL_PENS = H.pens + H.homestead.count + H.outpost.count;

export function newPen(): Pen {
  return {
    kind: null,
    animals: [],
    feed: 0,
    water: 0,
    day: -1,
    paidUntil: 0,
    cleanedAt: -1,
    ready: [],
  };
}

export function newHusbandry(): HusbandryState {
  return { pens: Array.from({ length: TOTAL_PENS }, newPen) };
}

/** Loaded pens, or new ones if the save has none. Every pen slot is present. */
export function normalHusbandry(raw: HusbandryState | undefined): HusbandryState {
  if (!raw || !Array.isArray(raw.pens)) return newHusbandry();
  return {
    pens: Array.from({ length: TOTAL_PENS }, (_, i) => {
      const p = raw.pens[i];
      return p ? { ...newPen(), ...p, animals: p.animals ?? [], ready: p.ready ?? [] } : newPen();
    }),
  };
}

/** A name a player may give an animal: letters, spaces, hyphens and apostrophes, starting with a letter. */
export function validName(name: string): boolean {
  return name.length >= 1 && name.length <= H.nameMax && /^[A-Za-z][A-Za-z' -]*$/.test(name);
}
