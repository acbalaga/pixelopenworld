import type { FixtureDef } from '../world/fixtures';

/** A spot that gives something up to whoever does the right thing there, at the right time. */
export const vigil = (
  kind: string,
  flag: string,
  more: Omit<NonNullable<FixtureDef['secret']>, 'flag' | 'radius'> = {},
  radius = 32,
): FixtureDef => ({ kind, type: 'vigil', secret: { radius, flag, ...more } });
