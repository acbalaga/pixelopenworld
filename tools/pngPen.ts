import type { PNG } from 'pngjs';

/** The few canvas calls the ground painter makes, on a PNG: a block of a picture, a block of color. */
export class PngPen {
  globalAlpha = 1;
  fillStyle = '#000000';

  constructor(private readonly out: PNG) {}

  drawImage(src: PNG, sx: number, sy: number, w: number, h: number, dx: number, dy: number): void {
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = ((sy + y) * src.width + sx + x) * 4;
        const [r, g, b, a] = [src.data[i]!, src.data[i + 1]!, src.data[i + 2]!, src.data[i + 3]!];
        this.mix(dx + x, dy + y, r, g, b, (a / 255) * this.globalAlpha);
      }
  }

  fillRect(x0: number, y0: number, w: number, h: number): void {
    const n = parseInt(this.fillStyle.slice(1), 16);
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++)
        this.mix(x, y, n >> 16, (n >> 8) & 255, n & 255, this.globalAlpha);
  }

  private mix(x: number, y: number, r: number, g: number, b: number, a: number): void {
    const { width, height, data } = this.out;
    if (a === 0 || x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 4;
    [r, g, b].forEach((c, k) => {
      data[i + k] = Math.round((data[i + k] as number) * (1 - a) + c * a);
    });
    data[i + 3] = 255;
  }
}
