import type { AtlasGroup, SpriteDef } from '../../types';
import { Img, outlined, toSprite } from '../img';
import { CROWN_WAYS } from './crown';
import { DAWNMEADOW_WAYS } from './dawnmeadow';
import { FROSTSPINE_WAYS } from './frostspine';
import { GLASS_DESERT_WAYS } from './glassDesert';
import { IRONVALE_WAYS } from './ironvale';
import { SALTREACH_WAYS } from './saltreach';
import { SUNKEN_MIRE_WAYS } from './sunkenMire';
import { WHISPERWOOD_WAYS } from './whisperwood';
import { flatWays } from './flat';
import { FOOT, H, MID, W, type Ways } from './kit';

/*
 * The ways in (POW-M9-35): a picture of its own for every small dungeon's entrance, three tiles wide
 * with the opening in the middle, so that a door says what is behind it before anybody goes through it.
 * Each stands on the middle tile of the top row of its stamp (`stamps/mouths`), and the tiles on either
 * side of it are solid and empty. Dawnmeadow's are in the dungeons' atlas, which the first land loads,
 * and every other land's are in its own. Light from the top left, seeded, the same art on every bake.
 */

const LANDS: readonly (readonly [AtlasGroup, Ways])[] = [
  ['dungeon', DAWNMEADOW_WAYS],
  ['region-2', WHISPERWOOD_WAYS],
  ['region-3', SALTREACH_WAYS],
  ['region-4', IRONVALE_WAYS],
  ['region-5', SUNKEN_MIRE_WAYS],
  ['region-6', FROSTSPINE_WAYS],
  ['region-7', GLASS_DESERT_WAYS],
  ['region-8', CROWN_WAYS],
];

export function entranceSprites(): SpriteDef[] {
  const standing = LANDS.flatMap(([group, land]) =>
    Object.entries(land).map(([n, draw]) => {
      const im = new Img(W, H);
      draw(im);
      return toSprite(`tile.way_${n}`, group, [MID, FOOT + 1], { base: outlined(im) });
    }),
  );
  return [...standing, ...flatWays()];
}
