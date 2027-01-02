import type { SpriteDef } from '../types';
import { Img, outlined, toSprite } from './img';

/** The feet of a 16 x 16 picture that stands on its tile. */
export const ORIGIN_TILE = [8, 14] as const;

/** The four ways a still 16 px picture goes into a land's atlas. */
export function spriteKit(group: NonNullable<SpriteDef['group']>) {
  const still = (id: string, im: Img, at: readonly [number, number], base = im): SpriteDef =>
    toSprite(id, group, at, { base });
  return {
    /** Ground that tiles. */
    ground: (id: string, im: Img): SpriteDef => still(id, im, [0, 0]),
    /** A prop standing on its tile, outlined. */
    prop: (id: string, im: Img): SpriteDef => still(id, im, ORIGIN_TILE, outlined(im)),
    /** A mark lying on the ground, or a wall piece that must tile: no outline. */
    mark: (id: string, im: Img): SpriteDef => still(id, im, ORIGIN_TILE),
    /** A sprite wider or taller than its tile, standing on the tile's bottom centre. */
    tall: (id: string, im: Img): SpriteDef =>
      still(id, im, [Math.floor(im.w / 2), im.h - 2], outlined(im)),
  };
}

/** Gathering nodes, each fresh and gathered (`_spent`), drawn by its own painter. */
export const nodeSprites = (
  group: NonNullable<SpriteDef['group']>,
  art: readonly (readonly [string, (im: Img, spent: boolean) => void])[],
): SpriteDef[] =>
  art.flatMap(([name, draw]) =>
    [false, true].map((spent) => {
      const im = new Img(16, 16);
      draw(im, spent);
      return toSprite(`node.${name}${spent ? '_spent' : ''}`, group, [0, 0], {
        base: outlined(im),
      });
    }),
  );
