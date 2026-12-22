import { crc32, deflateSync } from 'node:zlib';
import { PNG } from 'pngjs';

/** An RGBA image. */
export interface Rgba {
  width: number;
  height: number;
  data: Uint8Array;
}

/** Creates a transparent image. */
export function newImage(width: number, height: number): Rgba {
  return { width, height, data: new Uint8Array(width * height * 4) };
}

/** Parses `#rrggbb`. */
export function hex(c: string): [number, number, number] {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
}

/** Sets one pixel. Out of range is ignored. */
export function put(
  img: Rgba,
  x: number,
  y: number,
  rgb: readonly [number, number, number],
  a = 255,
): void {
  if (x < 0 || y < 0 || x >= img.width || y >= img.height) return;
  const i = (y * img.width + x) * 4;
  img.data[i] = rgb[0];
  img.data[i + 1] = rgb[1];
  img.data[i + 2] = rgb[2];
  img.data[i + 3] = a;
}

/** Fills a rectangle. */
export function fill(
  img: Rgba,
  x: number,
  y: number,
  w: number,
  h: number,
  rgb: readonly [number, number, number],
): void {
  const x0 = Math.max(0, x);
  const x1 = Math.min(img.width, x + w);
  if (x1 <= x0) return;
  for (let j = Math.max(0, y); j < Math.min(img.height, y + h); j++)
    for (let k = (j * img.width + x0) * 4, end = k + (x1 - x0) * 4; k < end; k += 4) {
      img.data[k] = rgb[0];
      img.data[k + 1] = rgb[1];
      img.data[k + 2] = rgb[2];
      img.data[k + 3] = 255;
    }
}

const BPP = 4;

/** The Paeth predictor of the PNG specification. */
function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

/**
 * Filters every line with the PNG filter whose differences add up to the least, lowest number
 * first. The choice is pngjs's own, byte for byte (a test holds it to that), in one pass over the
 * line instead of five. Scaled sheets repeat most of their lines, and a repeat needs no pass.
 */
function filterLines(px: Uint8Array, width: number, height: number): Uint8Array {
  const n = width * BPP;
  const raw = new Uint8Array((n + 1) * height);
  const blank = new Uint8Array(n);
  let above: Uint8Array = blank;
  for (let y = 0; y < height; y++) {
    const at = y * (n + 1);
    const line = px.subarray(y * n, y * n + n);
    let [none, sub, up, avg, pae] = [0, 0, 0, 0, 0];
    if (Buffer.compare(line, above) === 0) {
      // Every difference from the line above is 0. An empty line is left as it is.
      raw[at] = Buffer.compare(line, blank) === 0 ? 0 : 2;
      above = line;
      continue;
    }
    for (let x = 0; x < n; x++) {
      const v = line[x] as number;
      const a = x >= BPP ? (line[x - BPP] as number) : 0;
      const b = above[x] as number;
      const c = x >= BPP ? (above[x - BPP] as number) : 0;
      none += v;
      sub += Math.abs(v - a);
      up += Math.abs(v - b);
      avg += Math.abs(v - ((a + b) >> 1));
      pae += Math.abs(v - paeth(a, b, c));
    }
    const sums = [none, sub, up, avg, pae];
    const type = sums.indexOf(Math.min(...sums));
    raw[at] = type;
    for (let x = 0; x < n; x++) {
      const a = x >= BPP ? (line[x - BPP] as number) : 0;
      const b = above[x] as number;
      const c = x >= BPP ? (above[x - BPP] as number) : 0;
      const guess =
        type === 0
          ? 0
          : type === 1
            ? a
            : type === 2
              ? b
              : type === 3
                ? (a + b) >> 1
                : paeth(a, b, c);
      raw[at + 1 + x] = (line[x] as number) - guess;
    }
    above = line;
  }
  return raw;
}

function chunk(type: string, data: Uint8Array): Buffer {
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'latin1');
  out.set(data, 8);
  out.writeUInt32BE(crc32(out.subarray(4, data.length + 8)), data.length + 8);
  return out;
}

export function encodePng(img: Rgba): Uint8Array {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(img.width, 0);
  head.writeUInt32BE(img.height, 4);
  // 8 bits a channel, RGBA. The compression, filter and interlace methods stay 0.
  head.set([8, 6], 8);
  const packed = deflateSync(filterLines(img.data, img.width, img.height), {
    chunkSize: 32 * 1024,
    level: 9,
    strategy: 3,
  });
  return new Uint8Array(
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', head),
      chunk('IDAT', packed),
      chunk('IEND', new Uint8Array(0)),
    ]),
  );
}

/** Decodes a PNG to raw RGBA. The drift check compares pixels, so it does not depend on zlib. */
export function decodePng(bytes: Uint8Array): Rgba {
  const png = PNG.sync.read(Buffer.from(bytes));
  return { width: png.width, height: png.height, data: new Uint8Array(png.data) };
}
