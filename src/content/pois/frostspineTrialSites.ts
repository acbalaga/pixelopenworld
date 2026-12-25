import type { FixtureDef } from '../world/fixtures';

/**
 * What Frostspine's two outdoor Trials touch (POW-M9-05 part B): Eirik's iron stakes on the White, and
 * the Summit Club's clock posts from the foot of the Guides' Wall to the summit. Region tiles.
 */
export const FS_FAR_MARK = 'fixture.fs_far_mark';
export const FS_CLOCK = 'fixture.fs_clock_post';

export const FS_TRIAL_SITES: readonly { kind: string; x: number; y: number }[] = [
  { kind: FS_FAR_MARK, x: 82, y: 44 },
  { kind: FS_FAR_MARK, x: 205, y: 39 },
  { kind: FS_FAR_MARK, x: 312, y: 60 },
  { kind: FS_CLOCK, x: 150, y: 144 },
  { kind: FS_CLOCK, x: 151, y: 113 },
  { kind: FS_CLOCK, x: 147, y: 75 },
];

export const FS_TRIAL_FIXTURES: readonly FixtureDef[] = [
  { kind: FS_FAR_MARK, type: 'site', sprite: 'prop.fs_iron_stake', size: 8 },
  { kind: FS_CLOCK, type: 'site', sprite: 'prop.fs_clock_post', size: 8 },
];
