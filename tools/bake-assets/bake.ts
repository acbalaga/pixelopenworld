import type { AtlasGroup, SpriteDef, TileDef } from '../../src/content/sprites/types';
import { encodePng, newImage, put } from './png';
import { pack, type PackItem } from './pack';
import { gridFromDef } from '../../src/content/sprites/grid';
import { randomDoll } from '../../src/content/dolls/parts';
import { FONTS } from '../../src/content/fonts';
import { rng } from '../../src/content/sprites/gen/img';
import {
  AVATAR_BANDS,
  AVATAR_FRAMES,
  characterSheet,
  contactSheet,
  fontSheet,
  renderFrame,
  swatchSheet,
  treeSheet,
} from './sheets';
import { shadeAll } from './shade';
import { validateDefs } from './validate';
import { bakeWorld } from './world';

/** Output files by name. Values are bytes or text. */
export type BakeOutput = Map<string, Uint8Array | string>;

const byId = <T extends { id: string }>(a: T, b: T): number =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

/**
 * Validates, packs and renders everything. Pure: no file access, no clock, so two runs give
 * identical bytes. Throws with all validation errors if the definitions are invalid.
 */
export function bakeAll(spritesIn: readonly SpriteDef[], tilesIn: readonly TileDef[]): BakeOutput {
  const errors = validateDefs(spritesIn, tilesIn);
  if (errors.length > 0)
    throw new Error(`asset validation failed:\n${errors.map((e) => `  ${e}`).join('\n')}`);

  const tiles = [...tilesIn].sort(byId);
  const plain = [...spritesIn].sort(byId);
  // The storybook pass (D38). From here on a sprite is its shaded picture, padding included.
  const shaded = shadeAll(plain, tiles);
  const padOf = new Map(shaded.map((s) => [s.def.id, s.pad]));
  const sprites = shaded.map((s) => s.def);
  const out: BakeOutput = new Map();
  const groups = [...new Set(sprites.map((s) => s.group))].sort() as AtlasGroup[];

  const manifest: {
    version: number;
    atlases: Record<string, { image: string; width: number; height: number }>;
    sprites: Record<string, unknown>;
    tiles: Record<string, TileDef>;
    fonts: typeof FONTS;
  } = { version: 1, atlases: {}, sprites: {}, tiles: {}, fonts: FONTS };

  for (const group of groups) {
    const members = sprites.filter((s) => s.group === group);
    // Frames with the same pixels share one place in the atlas. Doll layers repeat many poses.
    const sameAs = new Map<string, string>();
    const seen = new Map<string, string>();
    const items: PackItem[] = [];
    for (const s of members)
      for (const f of Object.keys(s.frames)) {
        const key = `${s.id}#${f}`;
        const pixels = `${s.size[0]}:${gridFromDef(s, f).join()}`;
        const first = seen.get(pixels);
        sameAs.set(key, first ?? key);
        if (first !== undefined) continue;
        seen.set(pixels, key);
        items.push({ key, w: s.size[0], h: s.size[1] });
      }
    const { width, height, placed } = pack(items);
    const atlas = newImage(width, height);
    const byKey = new Map(placed.map((p) => [p.key, p]));
    const pos = new Map([...sameAs].map(([key, first]) => [key, byKey.get(first)]));
    for (const s of members) {
      const frames: Record<string, { x: number; y: number; w: number; h: number }> = {};
      // Frames and size name the body alone, which is what the game measures things by. `pad` says
      // how much shadow is drawn round it.
      const [padL, padT, padR, padB] = padOf.get(s.id) ?? [0, 0, 0, 0];
      const w = s.size[0] - padL - padR;
      const h = s.size[1] - padT - padB;
      for (const f of Object.keys(s.frames).sort()) {
        const p = pos.get(`${s.id}#${f}`);
        if (!p) throw new Error(`internal: ${s.id}#${f} not placed`);
        const img = renderFrame(s, f);
        for (let y = 0; y < img.height; y++) {
          for (let x = 0; x < img.width; x++) {
            const k = (y * img.width + x) * 4;
            if (img.data[k + 3] !== 0)
              put(
                atlas,
                p.x + x,
                p.y + y,
                [img.data[k] as number, img.data[k + 1] as number, img.data[k + 2] as number],
                img.data[k + 3] as number,
              );
          }
        }
        frames[f] = { x: p.x + padL, y: p.y + padT, w, h };
      }
      const anims: Record<string, unknown> = {};
      for (const name of Object.keys(s.anims ?? {}).sort()) {
        const a = (s.anims as NonNullable<SpriteDef['anims']>)[name];
        if (a)
          anims[name] = a.flipX
            ? { fps: a.fps, flipX: true, frames: a.frames }
            : { fps: a.fps, frames: a.frames };
      }
      const padded = padL + padT + padR + padB > 0;
      manifest.sprites[s.id] = {
        anims,
        frames,
        group,
        origin: s.origin,
        ...(padded ? { pad: [padL, padT, padR, padB] } : {}),
        size: [w, h],
      };
    }
    manifest.atlases[group] = { height, image: `atlas-${group}.png`, width };
    out.set(`atlas-${group}.png`, encodePng(atlas));
    const isDoll = (s: SpriteDef): boolean => s.id.startsWith('doll.');
    const isFont = (s: SpriteDef): boolean => s.id.startsWith('font.');
    const isItem = (s: SpriteDef): boolean => s.id.startsWith('icon.');
    const isNature = (s: SpriteDef): boolean => /^prop\.(tree|bush|flower)_/.test(s.id);
    const parts: [string, SpriteDef[]][] = [
      [
        `contact-${group}.png`,
        members.filter((s) => !isDoll(s) && !isNature(s) && !isFont(s) && !isItem(s)),
      ],
      [`contact-items.png`, members.filter(isItem)],
      [`contact-${group}-nature.png`, members.filter(isNature)],
      [`contact-${group}-doll-layers.png`, members.filter(isDoll)],
    ];
    const nature = members.filter(isNature);
    if (nature.some((s) => s.id.includes('tree_')))
      out.set(`contact-${group}-trees.png`, encodePng(treeSheet(nature)));
    if (members.some(isFont))
      out.set(`fonts-${group}.png`, encodePng(fontSheet(members.filter(isFont))));
    for (const [name, list] of parts)
      if (list.length > 0) out.set(name, encodePng(contactSheet(list)));
  }
  for (const t of tiles) manifest.tiles[t.id] = t;
  out.set('manifest.json', `${JSON.stringify(manifest, null, 2)}\n`);
  out.set('palette-swatch.png', encodePng(swatchSheet()));
  // The panel frame as plain PNGs, for DOM panels (CSS border-image) to share the canvas art.
  for (const [id, name] of [
    ['ui.panel', 'ui-panel'],
    ['ui.frame', 'ui-frame'],
  ]) {
    const frame = sprites.find((s) => s.id === id);
    if (frame)
      for (const f of Object.keys(frame.frames))
        out.set(`${name}-${f}.png`, encodePng(renderFrame(frame, f)));
  }
  for (const [name, bytes] of bakeWorld()) out.set(name, bytes);
  if (sprites.some((s) => s.id.startsWith('doll.'))) {
    const r = rng(2024);
    const specs = Array.from({ length: 18 }, () => randomDoll(r));
    out.set(
      'contact-characters.png',
      encodePng(characterSheet(specs, new Map(sprites.map((s) => [s.id, s])))),
    );
    // Six distinct avatars in every action pose (M1-01 contact sheet).
    const avatars = Array.from({ length: 6 }, () => randomDoll(r));
    out.set(
      'contact-avatars.png',
      encodePng(
        characterSheet(
          avatars,
          new Map(sprites.map((s) => [s.id, s])),
          AVATAR_FRAMES,
          AVATAR_BANDS,
        ),
      ),
    );
  }
  return out;
}
