import type { FormId } from '../forms';

/** The six shapes on the page and in a notice (POW-M10-09). */
export const FORM_S = {
  title: 'Shapes',
  hint: 'Put one on and take it off as you like. Each gives something and takes something.',
  putOn: 'Become this',
  takeOff: 'Be yourself again',
  now: 'Now',
  names: {
    wolf: 'Wolfkin',
    wisp: 'Wisp',
    stone: 'Stoneborn',
    tide: 'Tideling',
    shade: 'Shade',
    echo: 'Echo',
  } satisfies Record<FormId, string>,
  gives: {
    wolf: 'Runs a third faster, finds the weak spot more often, and knows what is near.',
    wisp: 'Drifts through fences, rails and low walls.',
    stone: 'Takes far less from every blow.',
    tide: 'Swims fast and never tires in water.',
    shade: 'After dark, almost nothing notices you.',
    echo: 'Travelers do not see you, and you hear them as they once were.',
  } satisfies Record<FormId, string>,
  takes: {
    wolf: 'Nobody will trade with a wolf.',
    wisp: 'No hands for a weapon or a skill.',
    stone: 'Slow, and cannot swim.',
    tide: 'Fire hurts twice as much.',
    shade: 'Daylight wears you away.',
    echo: 'Travelers cannot answer you.',
  } satisfies Record<FormId, string>,
  /** A shape just come by, and where it is kept. */
  found: 'A new shape: {name}. It is with your Paths, on the Character page.',
  /** Why a press did nothing. */
  no: {
    trade: 'They back away from the counter. Not while you look like that.',
    hands: 'You have no hands for that just now.',
    answer: 'They look straight through you.',
    here: 'Not here. Stand on firm ground, out of a fight.',
    soon: 'A moment. You have only just changed.',
  },
  /** When a shape is lost without asking. */
  lost: {
    day: 'The light is too much. You are yourself again.',
    water: 'You sink like what you are, and come up as yourself.',
    down: 'You are yourself again.',
  },
} as const;
