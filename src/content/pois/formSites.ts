import type { FixtureDef } from '../world/fixtures';

/**
 * Where the hidden quests that end in a new shape happen (POW-M10-09, design/03 Forms). None is posted,
 * hinted or marked. Region tiles.
 */
export const FORM_POOL = 'fixture.sm_still_pool';
export const FORM_HOWL = 'fixture.fs_howl_stone';
export const FORM_SITTER = 'fixture.fs_stone_sitter';
export const FORM_LAMP = 'fixture.gd_lone_lamp';
export const FORM_DIAL = 'fixture.cr_sundial';

export const FORM_SITES: Readonly<
  Record<string, readonly { kind: string; x: number; y: number }[]>
> = {
  sunken_mire: [{ kind: FORM_POOL, x: 299, y: 38 }],
  frostspine: [
    { kind: FORM_HOWL, x: 263, y: 254 },
    { kind: FORM_SITTER, x: 92, y: 101 },
  ],
  glass_desert: [{ kind: FORM_LAMP, x: 317, y: 119 }],
  crown: [{ kind: FORM_DIAL, x: 200, y: 272 }],
};

const site = (kind: string, size: number): FixtureDef => ({
  kind,
  type: 'site',
  sprite: kind.replace('fixture.', 'prop.'),
  size,
});
export const FORM_FIXTURES: readonly FixtureDef[] = [
  site(FORM_POOL, 14),
  site(FORM_HOWL, 10),
  site(FORM_SITTER, 12),
  site(FORM_LAMP, 6),
  site(FORM_DIAL, 12),
];
