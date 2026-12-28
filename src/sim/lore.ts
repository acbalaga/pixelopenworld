import { FRAGMENT_BY_ID, inScript } from '../content/lore/fragments';
import { SCRIPT_CHARS } from '../content/lore/glyphs';
import { BOARD, doorFlag, EVIDENCE, SIGHTS, type Sight } from '../content/lore/theory';
import { emit } from './kernel/events';
import { getComp, query, type EntityId } from './kernel/entities';
import type { SimState } from './state';
import { dayIndex } from './time';

/**
 * Old writing that was found (POW-M10-02, design/08 "Delivery rules"): which pieces, in the order they
 * were found, on what day, what the player has written down for each mark of the old script, and how they
 * have put the pieces together (POW-M10-05). What the pieces say is content and is never copied into a
 * save, and nothing here ever tells the player that they are right.
 */
export interface LoreGroup {
  cards: string[];
  /** One of the words on `LORE_S.tags`, or -1. */
  tag: number;
}

export interface LoreState {
  found: { id: string; day: number }[];
  /** The player's own reading of a mark, by the letter it stands for. A wrong one is kept as written. */
  key: Record<string, string>;
  board: LoreGroup[];
  /** Doors that are no longer shut, 1 to 8, and those gone through, in order. */
  opened: number[];
  been: number[];
  /** Days a thing was half noticed on, before it is kept as seen. */
  half: Record<string, number[]>;
  /** The day each Traveler last told their story, by slot. */
  told: Record<string, number>;
  /** What was answered at the last door, when (in days), and how full the world was then, 0 to 1. */
  keeper?: { answer: 'keep' | 'rest'; day: number; from: number };
}

export const newLore = (): LoreState => ({
  found: [],
  key: {},
  board: [],
  opened: [],
  been: [],
  half: {},
  told: {},
});

/** What was found, or nothing yet. */
export const loreOf = (state: SimState): LoreState => state.lore ?? newLore();
/** The same, made if there is none, for whoever writes to it. */
export const loreFor = (state: SimState): LoreState => (state.lore ??= newLore());

export const hasFound = (state: SimState, id: string): boolean =>
  loreOf(state).found.some((f) => f.id === id);

export const isMark = (c: unknown): c is string =>
  typeof c === 'string' && SCRIPT_CHARS.includes(c);

const places = (list: unknown): number[] =>
  Array.isArray(list)
    ? [...new Set(list)].filter((n) => Number.isInteger(n) && n >= 1 && n <= EVIDENCE.length)
    : [];

/** Reads a saved state's part, keeping only what still exists. */
export function normalLore(raw: Partial<LoreState> | undefined): LoreState | undefined {
  if (!raw) return undefined;
  const seen = new Set<string>();
  const found = (raw.found ?? []).filter(
    (f) => FRAGMENT_BY_ID[f.id] !== undefined && !seen.has(f.id) && seen.add(f.id),
  );
  return {
    ...newLore(),
    found,
    key: Object.fromEntries(
      Object.entries(raw.key ?? {}).filter(([a, b]) => isMark(a) && isMark(b)),
    ),
    board: (raw.board ?? []).slice(0, BOARD.groups).map((g) => ({
      cards: [...new Set(g.cards)].filter((id) => seen.has(id)).slice(0, BOARD.cards),
      tag: Number.isInteger(g.tag) ? g.tag : -1,
    })),
    opened: places(raw.opened),
    been: places(raw.been),
    half: raw.half ?? {},
    told: raw.told ?? {},
    ...(raw.keeper && Number.isFinite(raw.keeper.day)
      ? { keeper: { ...raw.keeper, from: Math.max(0, Math.min(1, raw.keeper.from)) } }
      : {}),
  };
}

/** True once there is anything to write in a save. */
export const hasLore = (l: LoreState | undefined): boolean =>
  l !== undefined &&
  l.found.length +
    l.board.length +
    l.been.length +
    Object.keys(l.key).length +
    Object.keys(l.half).length +
    Object.keys(l.told).length +
    (l.keeper ? 1 : 0) >
    0;

/** Keeps a piece, or a sight, the first time. True if it was new. */
function keep(state: SimState, who: EntityId, id: string): boolean {
  if (!FRAGMENT_BY_ID[id] || hasFound(state, id)) return false;
  loreFor(state).found.push({ id, day: dayIndex(state.worldTick) });
  emit(state.events, { type: 'loreFound', who, piece: id });
  return true;
}

/** Keeps something the player saw for themselves (POW-M10-06). */
export const seeSight = (state: SimState, who: EntityId, sight: Sight): boolean =>
  keep(state, who, SIGHTS[sight]);

/** Notes a thing half noticed. It is kept as seen on the `need`th different day. */
export function halfSee(
  state: SimState,
  who: EntityId,
  sight: Sight,
  need: number,
  day = dayIndex(state.worldTick),
): void {
  if (hasFound(state, SIGHTS[sight])) return;
  const half = loreFor(state).half;
  const days = (half[sight] ??= []);
  if (days.includes(day)) return;
  days.push(day);
  if (days.length < need) return;
  delete half[sight];
  seeSight(state, who, sight);
}

/** True if a group holds what door `n` waits for. */
export function groupOpens(
  state: SimState,
  who: EntityId,
  cards: readonly string[],
  n: number,
): boolean {
  const e = EVIDENCE[n - 1]!;
  const lore = loreOf(state);
  const mine = cards.filter((id) => FRAGMENT_BY_ID[id]?.of === n);
  if (mine.length < e.need || cards.length - mine.length > BOARD.strangers) return false;
  if (e.one && !e.one.some((id) => mine.includes(id))) return false;
  if (e.last && lore.opened.length < EVIDENCE.length - 1) return false;
  if (e.found && lore.found.length < e.found) return false;
  const points = getComp(state.entities, who, 'skills')?.points['skill.deciphering'] ?? 0;
  return points >= (e.deciphering ?? 0);
}

/** Looks over the board, and quietly unshuts whatever door a group has earned. */
function lookOver(state: SimState, who: EntityId): void {
  const lore = state.lore;
  if (!lore || lore.board.length === 0 || lore.opened.length === EVIDENCE.length) return;
  for (let n = 1; n <= EVIDENCE.length; n++) {
    if (lore.opened.includes(n) || !lore.board.some((g) => groupOpens(state, who, g.cards, n)))
      continue;
    lore.opened.push(n);
    const flags = getComp(state.entities, who, 'journal')?.flags;
    if (flags && !flags.includes(doorFlag(n))) flags.push(doorFlag(n));
    emit(state.events, { type: 'loreOpened', who, place: n });
  }
}

/** What looking at a thing is worth, for the two that are kept as seen (POW-M10-06). */
const LOOK_SIGHTS: Readonly<Record<string, Sight>> = {
  count: 'count',
  guestbook: 'guest',
};

/** Keeps each piece the first time it is read, and looks over the board. Runs after the fixtures. */
export function loreSystem(state: SimState): void {
  const count = state.events.list.length;
  for (let i = 0; i < count; i++) {
    const e = state.events.list[i];
    if (e?.type === 'lookedAt' && LOOK_SIGHTS[e.look]) seeSight(state, e.who, LOOK_SIGHTS[e.look]!);
    if (e?.type === 'lookedAt' && e.look === 'chart') readChart(state);
    if (e?.type === 'roomChanged') enter(state, e.to);
    if (e?.type !== 'loreRead' || !getComp(state.entities, e.who, 'avatar')) continue;
    if (!e.piece || !keep(state, e.who, e.piece)) continue;
    // The old script teaches whoever reads it, the first time.
    if (inScript(FRAGMENT_BY_ID[e.piece]!))
      emit(state.events, { type: 'tabletRead', id: e.id, who: e.who });
  }
  if (state.lore && state.tick % 30 === 0)
    for (const who of query(state.entities, 'avatar')) lookOver(state, who);
}

/** The chart in the first room has every mark on it, and what it is. */
function readChart(state: SimState): void {
  const { key } = loreFor(state);
  for (const c of SCRIPT_CHARS) key[c] = c;
}

/** Notes which of the eight rooms has been stood in. */
function enter(state: SimState, room: string): void {
  const n = Number(/^room\.shut_(\d)$/.exec(room)?.[1] ?? 0);
  if (n && !loreOf(state).been.includes(n)) loreFor(state).been.push(n);
}

/** Writes down what the player takes a mark to be, or rubs it out. */
export function setMark(state: SimState, mark: string, as: string | null): void {
  const lore = loreFor(state);
  if (as === null) delete lore.key[mark];
  else lore.key[mark] = as;
}

export type BoardOp = 'new' | 'clear' | 'put' | 'take' | 'tag';

/** Moves the player's own groups about. Anything that makes no sense is let go without a word. */
export function editBoard(
  state: SimState,
  who: EntityId,
  op: BoardOp,
  group: number,
  card: string,
  tag: number,
): void {
  const { board } = loreFor(state);
  if (op === 'new') {
    if (board.length < BOARD.groups) board.push({ cards: [], tag: -1 });
    return;
  }
  const g = board[group];
  if (!g) return;
  if (op === 'clear') board.splice(group, 1);
  else if (op === 'tag') g.tag = tag;
  else if (op === 'take') g.cards = g.cards.filter((id) => id !== card);
  else if (g.cards.length < BOARD.cards && !g.cards.includes(card) && hasFound(state, card))
    g.cards.push(card);
  lookOver(state, who);
}
