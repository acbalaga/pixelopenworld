/**
 * The storybook pass over the finished sprites (D38, POW-M12-07A). Runs in the bake, after the
 * definitions are validated and before they are packed: dark lines take the deep shade of what they
 * border, and everything that stands on the ground gets its shadow. The shadow is part of the
 * sprite's own picture, so a frame draws exactly as many images as it did without it.
 */
import { castOval, colorOutlines, type Oval } from '../../src/content/sprites/storybook';
import { gridFromDef, TRANSPARENT } from '../../src/content/sprites/grid';
import { SHADOW } from '../../src/content/sprites/palette';
import { charFor } from '../../src/content/sprites/gen/img';
import type { SpriteDef, TileDef } from '../../src/content/sprites/types';

/** Extra px round a sprite's body for its shadow: left, top, right, bottom. */
export type Pad = readonly [number, number, number, number];
const NO_PAD: Pad = [0, 0, 0, 0];

export interface Shaded {
  def: SpriteDef;
  /** The body keeps its size and origin in the game. The padding is drawn round it. */
  pad: Pad;
}

/** Letters, panels and raw doll parts. Dolls are shaded when a character is put together. */
const UNTOUCHED = /^(font\.|ui\.panel$|doll\.)/;

/** Things that lie flat, hang on a wall, float, or are part of the ground: no shadow. */
const FLAT = [
  /^(ui|mark|auto|fx|sea|boat|landmark|proj|plot|pen|crop)\./,
  /^icon\.(?!node_\w+_tall$|node_stump_\w+$)/,
  /^furn\.(rug|banner|bunting|tapestry|painting|wallpaper|pennant|clock|lantern_string|chandelier|hanging|mirror|harvest_wreath)/,
  /^prop\.(dive_hole|ice_hole|plate|stone_gap|mine_ladder|ballast_line|hidden_niche|feeding_pool|windmill_gate|gate|door|brush_wall|earth_wall|block)/,
  // The Glass Desert (POW-M9-06): a mirage has no shadow, and some things lie flat or fill a wall.
  /^prop\.(mirage_(well|chest|traveler|palms)|salt_hole|sand_hatch)$/,
  /^tile\.(gd_solid|sand_bank|burrow|cliff_|mirror_gate|read_gate|rules_hall)/,
  // The Crown (POW-M9-08): the drift has no shadow, and stairs and gates lie in the ground.
  /^prop\.(way_|drift_stone_|(cr|uc)_stair_(?!up)|iron_door_back)/,
  /^tile\.(cr_solid|sky_|crown_cliff|kingroad_|whitepave_|undercobble_|giltfloor_|goldlitter_|pave_|carpet_court|stone_landing|storm_scorch|gold_leaves)/,
  // Dungeons: a wall face casts a band, furniture and litter an oval, and the rest lies flat.
  /^tile\.dg_(?!p_|l_|\w+_(face_\d|pillar)$)/,
  /^tile\.dg_l_(puddle|oil|honey|silk|petal|rootlet|shaving|straw)/,
  /^tile\.dg_p_(hammock|kelpbed|ladder|banner)/,
  /^prop\.dg_(gate|plate|crack|vent|ledge|read_mural)/,
  /^tile\.(roof|cave_|mine_wall|mine_seam|mine_cart_arch|lighthouse|forge_|far_|quarry_face|rail_|ice_wall|ship_lantern|serpent|buoy|blizzard|rope_ladder|ladder_bark|sealed_gate|stilts|pan_edge|sea_stack|loom_cloth|mill_wheel|wall_tower|torch|oath_banner|bell_|mast_(pole|lamp)|weir_|snag|reedwall|cattail|lilypad|deck_foot|rope_|peat_face|root_|bole_bark|rock_shelf|iron_door|brick_chimney|door_open|reeds)/,
];

/** A tree throws a wide shadow the size of its crown, though only its trunk stands on the ground. */
const CROWN: readonly (readonly [RegExp, number])[] = [
  [/tree_(oak|autumn|blossom)_\d_trunk$/, 17],
  [/tree_birch_\d_trunk$/, 14],
  [/tree_pine_\d_trunk$/, 14],
  [/tree_dead_\d_trunk$/, 9],
  [/^icon\.node_\w+_tall$/, 17],
  [/alder_trunk$/, 13],
  [/cloudpine_\d_trunk$/, 14],
  [/ironpalm_\d_trunk$/, 15],
];

/** Tall one-tile walls: a band along the foot that joins from tile to tile. */
const BAND_PX = 3;

type Cast = { kind: 'oval'; oval: Oval } | { kind: 'band'; y: number };

/** The lowest rows of a picture: where the thing touches the ground. */
function foot(px: Uint8Array, w: number, h: number): { x0: number; x1: number; y: number } | null {
  let y = h - 1;
  while (y >= 0 && px.subarray(y * w, y * w + w).every((v) => v === TRANSPARENT)) y--;
  if (y < 0) return null;
  let x0 = w;
  let x1 = -1;
  for (let r = Math.max(0, y - 2); r <= y; r++)
    for (let x = 0; x < w; x++)
      if (px[r * w + x] !== TRANSPARENT) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
      }
  return { x0, x1, y };
}

/** The shadow a frame casts, or null. */
function castOf(def: SpriteDef, px: Uint8Array): Cast | null {
  const [w, h] = def.size;
  const at = foot(px, w, h);
  if (!at) return null;
  const mid = (at.x0 + at.x1 + 1) / 2;
  for (const [id, rx] of CROWN)
    if (id.test(def.id))
      return { kind: 'oval', oval: { cx: mid + rx * 0.45, cy: at.y + 1.5, rx, ry: rx * 0.46 } };
  if (/^tile\.(wall|fence_h|dg_\w+_face_)/.test(def.id) && at.x0 === 0 && at.x1 === w - 1)
    return { kind: 'band', y: at.y + 1 };
  // A creature's shadow lies where its feet are when it stands, so a thing in the air floats over it.
  const ground = def.id.startsWith('creature.') ? Math.max(at.y, def.origin[1]) : at.y;
  const rx = Math.min(24, (at.x1 - at.x0 + 1) / 2 + 2);
  return {
    kind: 'oval',
    oval: { cx: mid + 2, cy: ground + 1, rx, ry: Math.min(7, Math.max(2, rx * 0.4)) },
  };
}

/** The standing frame of the same view, so a shadow holds still while its owner moves. */
function standing(def: SpriteDef, frame: string): string {
  const view = /_(down|up|right|left)(?:_|$)/.exec(frame)?.[1];
  const still = `idle_${view}_0`;
  return view && def.frames[still] ? still : frame;
}

const rowsOf = (px: Uint8Array, w: number, h: number, used: Set<number>): string[] =>
  Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      const v = px[y * w + x] as number;
      if (v === TRANSPARENT) return '.';
      used.add(v);
      return charFor(v);
    }).join(''),
  );

/** Shades one sprite. `flat` marks sprites that only lie on the ground (detail and ground tiles). */
export function shadeSprite(def: SpriteDef, flat: boolean): Shaded {
  if (UNTOUCHED.test(def.id)) return { def, pad: NO_PAD };
  const [w, h] = def.size;
  const bodies = new Map(
    Object.keys(def.frames).map((f) => [f, colorOutlines(gridFromDef(def, f), w, h)]),
  );
  const casts = new Map<string, Cast>();
  if (!flat && !FLAT.some((r) => r.test(def.id)))
    for (const f of bodies.keys()) {
      const c = castOf(def, bodies.get(standing(def, f)) as Uint8Array);
      if (c) casts.set(f, c);
    }
  // One padding for the whole sprite, wide enough for every frame's shadow.
  let [l, r, b] = [0, 0, 0];
  for (const c of casts.values()) {
    if (c.kind === 'band') {
      b = Math.max(b, c.y + BAND_PX - h);
      continue;
    }
    const o = c.oval;
    l = Math.max(l, Math.ceil(o.rx - o.cx));
    r = Math.max(r, Math.ceil(o.cx + o.rx - w));
    b = Math.max(b, Math.ceil(o.cy + o.ry - h));
  }
  const pad: Pad = [Math.max(0, l), 0, Math.max(0, r), Math.max(0, b)];
  const W = w + pad[0] + pad[2];
  const H = h + pad[3];
  const used = new Set<number>();
  const frames: Record<string, readonly string[]> = {};
  for (const [f, body] of bodies) {
    const px = new Uint8Array(W * H).fill(TRANSPARENT);
    for (let y = 0; y < h; y++) px.set(body.subarray(y * w, y * w + w), y * W + pad[0]);
    const c = casts.get(f);
    if (c?.kind === 'oval') castOval(px, W, H, { ...c.oval, cx: c.oval.cx + pad[0] });
    else if (c?.kind === 'band')
      for (let y = c.y; y < Math.min(H, c.y + BAND_PX); y++)
        for (let x = pad[0]; x < pad[0] + w; x++)
          if (px[y * W + x] === TRANSPARENT) px[y * W + x] = SHADOW;
    frames[f] = rowsOf(px, W, H, used);
  }
  const key: Record<string, number | null> = { '.': null };
  for (const v of [...used].sort((x, y) => x - y)) key[charFor(v)] = v;
  return { def: { ...def, size: [W, H], key, frames }, pad };
}

/** Shades every sprite, in the order given. */
export function shadeAll(sprites: readonly SpriteDef[], tiles: readonly TileDef[]): Shaded[] {
  const flat = new Set(tiles.filter((t) => t.layer !== 'object').map((t) => t.sprite));
  return sprites.map((s) => shadeSprite(s, flat.has(s.id)));
}
