import type { AuthoredRequest } from './authored';
import type { RequestObjective } from './types';

/** Something the world has to remember having happened. */
export const flag = (f: string): RequestObjective => ({ kind: 'flag', flag: f });

/** Hand over this many of an item to somebody. */
export const deliver = (
  item: string,
  qty: number,
  to: string,
  minQuality?: 1 | 2 | 3,
): RequestObjective => ({
  kind: 'deliver',
  item,
  qty,
  to,
  ...(minQuality ? { minQuality } : {}),
});

/** Use a site of this kind, once or in several spots. */
export const use = (
  fixture: string,
  count = 1,
  more: Omit<Extract<RequestObjective, { kind: 'use' }>, 'kind' | 'fixture' | 'count'> = {},
): RequestObjective => ({ kind: 'use', fixture, count, ...more });

/** Come through `from` into `to` of a built dungeon (no race: the time allowed is generous). */
export const reach = (
  d: { roomId: (r: string) => string; portal: (a: string, b: string) => string },
  from: string,
  to: string,
): RequestObjective => ({
  kind: 'reach',
  room: d.roomId(to),
  from: d.portal(from, to),
  withinTicks: 3600,
  anyDoor: true,
});

/**
 * A quest line told in stages: each is an authored request offered once the one before it is done. The
 * ledger counts the line, not its stages.
 */
export const stages = (
  thread: string,
  list: readonly Omit<AuthoredRequest, 'thread'>[],
): AuthoredRequest[] =>
  list.map((s, i) => ({
    ...s,
    thread: { id: thread, ...(i > 0 ? { after: list[i - 1]!.key } : {}) },
  }));

/** The same, when one person gives every stage. */
export const stagesFrom = (
  thread: string,
  giver: string,
  list: readonly Omit<AuthoredRequest, 'thread' | 'giver'>[],
): AuthoredRequest[] =>
  stages(
    thread,
    list.map((s) => ({ ...s, giver })),
  );
