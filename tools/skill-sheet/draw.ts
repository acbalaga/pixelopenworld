import '../../tests/support/setup';
import { layersFor, type DollSpec } from '../../src/content/dolls/parts';
import { cloudDabs } from '../../src/render/cloudArt';
import { composeFrame } from '../../src/render/doll';
import { SkillFx, type SkillPen } from '../../src/render/skillFx';
import { gridFromDef, TRANSPARENT } from '../../src/content/sprites/grid';
import { SPRITES } from '../../src/content/sprites';
import { LIT } from '../../src/content/sprites/storybook';
import type { SpriteDef } from '../../src/content/sprites/types';
import { arrowFrame } from '../../src/content/sprites/gen/projectiles';
import { ITEMS } from '../../src/content/items';
import { FIXTURES } from '../../src/content/world/fixtures';
import { dollWithGear } from '../../src/render/gearDoll';
import { shotSprite } from '../../src/render/shots';
import { skillStage } from '../../tests/support/skillStage';
import type { Direction } from '../../src/sim/kernel/fixed';
import { hex, newImage, put, type Rgba } from '../bake-assets/png';
import { shadeSprite, type Shaded } from '../bake-assets/shade';
import { renderFrame } from '../bake-assets/sheets';

/**
 * Pictures of spells and skills out of the real game code (POW-M9-21): the sim casts, the game's own
 * renderer code draws, and this puts the result on a patch of grass. No browser is involved.
 */
const defs = new Map(SPRITES.map((s) => [s.id, s]));
const shaded = new Map<string, Shaded>();
const images = new Map<string, Rgba>();
const table: { id: string; frame: string }[] = [];
const handles = new Map<string, number>();

function frameOf(id: string, frame: string): number {
  const key = `${id}#${frame}`;
  let h = handles.get(key);
  if (h === undefined) {
    if (!defs.get(id)?.frames[frame]) throw new Error(`no picture ${key}`);
    h = table.push({ id, frame }) - 1;
    handles.set(key, h);
  }
  return h;
}
function shadedOf(id: string): Shaded {
  let s = shaded.get(id);
  if (!s) {
    s = shadeSprite(defs.get(id) as SpriteDef, id.startsWith('tile.grass'));
    shaded.set(id, s);
  }
  return s;
}
function imageOf(id: string, frame: string): Rgba {
  const key = `${id}#${frame}`;
  let im = images.get(key);
  if (!im) {
    im = renderFrame(shadedOf(id).def, frame);
    images.set(key, im);
  }
  return im;
}

function blit(dst: Rgba, src: Rgba, x0: number, y0: number, flip: boolean, alpha: number): void {
  for (let y = 0; y < src.height; y++)
    for (let x = 0; x < src.width; x++) {
      const k = (y * src.width + (flip ? src.width - 1 - x : x)) * 4;
      const a = ((src.data[k + 3] as number) / 255) * alpha;
      if (a > 0) mix(dst, x0 + x, y0 + y, [src.data[k]!, src.data[k + 1]!, src.data[k + 2]!], a);
    }
}
function mix(d: Rgba, x: number, y: number, c: readonly [number, number, number], a: number): void {
  if (x < 0 || y < 0 || x >= d.width || y >= d.height) return;
  const k = (y * d.width + x) * 4;
  const m = (n: number): number =>
    Math.round((c[n] as number) * a + (d.data[k + n] as number) * (1 - a));
  put(d, x, y, [m(0), m(1), m(2)]);
}

const HERO: DollSpec = {
  body: 'a',
  skin: 'light',
  hair: 'short',
  hairColor: 'brown',
  top: 'tunic',
  topColor: 'blue',
  bottom: 'trousers',
  bottomColor: 'brown',
  mainHand: 'none',
  offHand: 'none',
  markColor: 'red',
};
function heroImage(spec: DollSpec, frame: string): Rgba {
  const provider = (id: string, f: string): Uint8Array => gridFromDef(defs.get(id) as SpriteDef, f);
  const px = composeFrame(provider, layersFor(spec), frame);
  const im = newImage(24, 32);
  px.forEach((v, i) => {
    if (v !== TRANSPARENT) put(im, i % 24, Math.floor(i / 24), hex(LIT[v] as string));
  });
  return im;
}

export interface Shot {
  /** Ms after the button is pressed. */
  at: number;
  image: Rgba;
  /** Pictures and blocks the effects drew in this frame. */
  drawn: number;
}
export interface FilmOptions {
  size?: readonly [number, number];
  dir?: Direction;
  still?: boolean;
  /** Leave the effects out, to see what there was before. */
  bare?: boolean;
}

/** Casts one technique on the stage and takes a picture at each moment asked for. */
export function film(id: string, times: readonly number[], o: FilmOptions = {}): Shot[] {
  const [W, H] = o.size ?? [160, 128];
  const { s, me, foes, tick, press } = skillStage(id, o.dir);
  const c = s.entities.comps;
  const fx = new SkillFx(s, frameOf, (n) => (n === me ? 27 : 14));
  const start = c.pos[me]!;
  const cam = {
    x: Math.round(start.x / 256) - (W >> 1),
    y: Math.round(start.y / 256) - (H >> 1) - 6,
  };
  const spec = dollWithGear(
    HERO,
    Object.fromEntries(
      Object.entries(c.inventory[me]!.equipment).filter(([, v]) => v && ITEMS[v.item]),
    ) as never,
  );
  const field = newImage(W, H);
  const grass = imageOf('tile.grass_0', 'base');
  for (let y = -(cam.y & 15); y < H; y += 16)
    for (let x = -(cam.x & 15); x < W; x += 16) blit(field, grass, x, y, false, 1);
  const shots: Shot[] = [];
  const TICK = 1000 / 30;
  let now = 10000;
  const zero = now;
  let left = [...times];
  fx.onTick(tick(), now - TICK);
  for (let t = 0; left.length > 0; t++) {
    fx.onTick(tick(...(t === 0 ? [press] : [])), now);
    for (; left.length > 0 && zero + (left[0] as number) < now + TICK; left = left.slice(1)) {
      const at = zero + (left[0] as number);
      const img: Rgba = { ...field, data: Buffer.from(field.data) };
      type Cmd = { layer: number; sort: number; draw: () => void };
      const cmds: Cmd[] = [];
      const sprite = (
        layer: number,
        name: string,
        frame: string,
        x: number,
        y: number,
        flip = false,
        a = 1,
      ): void => {
        const d = defs.get(name) as SpriteDef;
        const pad = shadedOf(name).pad;
        const ox = flip ? d.size[0] - d.origin[0] + pad[2] : d.origin[0] + pad[0];
        cmds.push({
          layer,
          sort: y,
          draw: () =>
            blit(img, imageOf(name, frame), x - ox - cam.x, y - d.origin[1] - cam.y, flip, a),
        });
      };
      const rect = (
        layer: number,
        x: number,
        y: number,
        w: number,
        h: number,
        color: string,
        a = 1,
      ): void => {
        cmds.push({
          layer,
          sort: y + h,
          draw: () => {
            const rgb = hex(color);
            for (let j = 0; j < h; j++)
              for (let i = 0; i < w; i++) mix(img, x + i - cam.x, y + j - cam.y, rgb, a);
          },
        });
      };
      let drawn = 0;
      const pen: SkillPen = {
        drawSprite: (layer, h, x, y, flip, a) => {
          drawn++;
          const { id: name, frame } = table[h]!;
          sprite(layer, name, frame, x, y, flip, a);
        },
        drawRect: (layer, x, y, w, h, color, a) => {
          drawn++;
          rect(layer, x, y, w, h, color, a);
        },
        drawLight: (layer, x, y, r, color, a) => {
          drawn++;
          cmds.push({
            layer,
            sort: y,
            draw: () => {
              const rgb = hex(color);
              for (let j = -r; j <= r; j++)
                for (let i = -r; i <= r; i++) {
                  const d = Math.hypot(i, j) / r;
                  const px = Math.round(x + i - cam.x);
                  const py = Math.round(y + j - cam.y);
                  if (d >= 1 || px < 0 || py < 0 || px >= W || py >= H) continue;
                  const k = (py * W + px) * 4;
                  const f = a * (d < 0.45 ? 1 : (1 - d) / 0.55);
                  put(
                    img,
                    px,
                    py,
                    [0, 1, 2].map((n) =>
                      Math.min(
                        255,
                        Math.round((img.data[k + n] as number) + (rgb[n] as number) * f),
                      ),
                    ) as [number, number, number],
                  );
                }
            },
          });
        },
      };
      // The hero, posed as the game poses them.
      const f = c.fighter[me]!;
      const p = c.pos[me]!;
      const dir = c.avatar[me]!.facing;
      const view = dir === 0 ? 'up' : dir === 4 ? 'down' : 'right';
      const pose = o.bare ? null : fx.pose(me, at);
      const step = (n: number, fps: number, ms: number): number =>
        Math.floor((ms / 1000) * fps) % n;
      const frame =
        f.state === 'attack'
          ? `attack_${view}_${step(3, 12, Math.min(Math.max(0, f.t) * TICK, 249))}`
          : pose
            ? `${pose.name}_${view}_${pose.name === 'dodge' ? step(2, 12, pose.t) : step(4, 6, pose.t)}`
            : `idle_${view}`;
      const hx = Math.round(p.x / 256);
      const hy = Math.round(p.y / 256);
      const hero = heroImage(spec, frame);
      cmds.push({
        layer: 2,
        sort: hy,
        draw: () =>
          blit(img, hero, hx - 12 - cam.x, hy - 28 - cam.y, dir === 6, o.bare ? 1 : fx.solid(me)),
      });
      for (const n of foes) {
        const q = c.pos[n];
        if (q && s.entities.alive[n])
          sprite(
            2,
            'creature.mossling',
            'idle_down_0',
            Math.round(q.x / 256),
            Math.round(q.y / 256),
          );
      }
      for (const n of c.fixture.keys()) {
        const g = c.fixture[n];
        const q = c.pos[n];
        const name = g ? FIXTURES[g.kind]?.sprite : undefined;
        if (q && name)
          sprite(
            2,
            name,
            Object.keys(defs.get(name)!.frames)[0]!,
            Math.round(q.x / 256),
            Math.round(q.y / 256),
          );
      }
      for (const n of c.cloud.keys()) {
        const k = c.cloud[n];
        const q = c.pos[n];
        const [kx, ky] = q ? [Math.round(q.x / 256), Math.round(q.y / 256)] : [0, 0];
        if (k && q && (o.bare || !fx.cloud(pen, k, kx, ky, at, o.still === true)))
          for (const d of cloudDabs(k.kind, k.radius, k.until - s.tick, at))
            rect(
              2,
              Math.round(q.x / 256) + d.dx,
              Math.round(q.y / 256) + d.dy,
              d.w,
              d.h,
              d.color,
              d.alpha,
            );
      }
      for (const n of c.projectile.keys()) {
        const q = c.pos[n];
        const pr = c.projectile[n];
        if (!q || !pr) continue;
        const look = shotSprite(pr);
        const fr =
          look === 'archery' || look === 'pinning'
            ? arrowFrame(pr.vx, pr.vy)
            : Math.floor(at / 90) % 2
              ? 'b'
              : 'a';
        sprite(
          2,
          `proj.${o.bare && look === 'pinning' ? 'archery' : o.bare && look === 'bubble' ? 'tide' : look}`,
          fr,
          Math.round(q.x / 256),
          Math.round(q.y / 256),
        );
      }
      if (!o.bare) fx.draw(pen, { x: cam.x, y: cam.y, w: W, h: H }, at, o.still === true);
      cmds
        .map((x, i) => ({ x, i }))
        .sort(
          (a, b) =>
            a.x.layer - b.x.layer || (a.x.layer === 2 ? a.x.sort - b.x.sort : 0) || a.i - b.i,
        )
        .forEach(({ x }) => x.draw());
      shots.push({ at: left[0] as number, image: img, drawn });
    }
    now += TICK;
  }
  return shots;
}
