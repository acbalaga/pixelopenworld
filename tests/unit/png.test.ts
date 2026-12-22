import { PNG } from 'pngjs';
import { describe, expect, it } from 'vitest';
import { decodePng, encodePng, fill, newImage, type Rgba } from '../../tools/bake-assets/png';

/** The file pngjs writes for the same picture, with the settings the bake has always used. */
function byPngjs(img: Rgba): Buffer {
  const png = new PNG({ width: img.width, height: img.height });
  png.data = Buffer.from(img.data);
  return PNG.sync.write(png, { deflateLevel: 9, colorType: 6 });
}

/** A picture whose bytes come from `at(x, y, channel)`. */
function picture(w: number, h: number, at: (x: number, y: number, c: number) => number): Rgba {
  const img = newImage(w, h);
  for (let i = 0; i < img.data.length; i++)
    img.data[i] = at((i >> 2) % w, Math.floor((i >> 2) / w), i % 4);
  return img;
}

describe('encodePng', () => {
  let seed = 7;
  const noise = (): number => (seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) >>> 16;
  const cases: [string, Rgba][] = [
    ['empty', newImage(9, 5)],
    ['flat, every line the same', picture(12, 8, () => 180)],
    ['noise', picture(37, 29, noise)],
    ['a slope across and down', picture(64, 40, (x, y, c) => x * 3 + y * 2 + c * 20)],
    [
      'blocks of repeated lines',
      picture(48, 48, (x, y, c) => ((x >> 3) * 31 + (y >> 2) * 17 + c) * 5),
    ],
    ['one px', picture(1, 1, () => 255)],
  ];
  it.each(cases)('writes the bytes pngjs writes: %s', (_, img) => {
    expect(Buffer.from(encodePng(img)).equals(byPngjs(img))).toBe(true);
    expect(decodePng(encodePng(img)).data).toEqual(img.data);
  });
});

describe('fill', () => {
  it('keeps inside the picture', () => {
    const img = newImage(4, 3);
    fill(img, -2, 1, 4, 9, [1, 2, 3]);
    fill(img, 9, 0, 2, 2, [9, 9, 9]);
    const on = Array.from({ length: 12 }, (_, i) => img.data[i * 4 + 3]);
    expect(on).toEqual([0, 0, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0]);
  });
});
