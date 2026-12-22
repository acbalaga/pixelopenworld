import {
  ACCESSORY_IDS,
  BODY_TYPES,
  BROW_COUNT,
  CLOTH_COLORS,
  EYE_COUNT,
  FACIALS,
  HAIR_COLORS,
  HAIR_STYLES,
  HEIGHTS,
  MARK_COUNT,
  MOUTH_COUNT,
  SKIN_TONES,
  randomFace,
  type DollSpec,
} from '../../content/dolls/parts';
import { DEFAULT_ORIGIN, ORIGINS, ORIGIN_IDS } from '../../content/world/origins';
import { ORIGIN_STRINGS } from '../../content/strings/origins';
import { PALETTE } from '../../content/sprites/palette';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import type { SceneArt } from './sceneArt';
import { ORIGIN_SCENERY, paintScenery, SCENERY } from './scenery';

/** The four ways the preview faces, in the order a drag or the buttons turn it. */
export const FACINGS = ['down', 'right', 'up', 'left'] as const;
export type Facing = (typeof FACINGS)[number];

export interface LookEditorDeps {
  /** Paints the preview into a 24 x 32 canvas, facing `dir`. */
  drawPreview: (canvas: HTMLCanvasElement, look: DollSpec, dir: Facing) => void;
  /** Draws part of the front view into a small canvas, from (x, y) of the 24 x 32 frame. */
  drawCrop: (canvas: HTMLCanvasElement, look: DollSpec, x: number, y: number) => void;
  /** The game's tiles and props, for the ground under the preview and the origin cards. */
  art: SceneArt;
  rand: () => number;
}

const SVG = 'http://www.w3.org/2000/svg';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function put<T extends HTMLElement>(parent: T, ...kids: (HTMLElement | null)[]): T {
  for (const k of kids) if (k) parent.appendChild(k);
  return parent;
}
const titleCase = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** The part of the front view a small picture shows: x, y, width and height in the 24 x 32 frame. */
type Crop = readonly [x: number, y: number, w: number, h: number];
const FACE: Crop = [6, 6, 12, 9];
const HEAD: Crop = [3, 1, 18, 17];
const FIGURE: Crop = [0, 0, 24, 32];

/** The stage's picture and an origin card's, in art px, and the line things stand on. */
const STAGE = { w: 136, h: 64, line: 44 } as const;
const CARD = { w: 60, h: 34, line: 24 } as const;

/** How a group shows its choices: as words, as a color, or as a picture of the look with it. */
type Shows<T> =
  | { as: 'swatch'; ramp: (v: T) => readonly number[] | null }
  | { as: 'picture'; crop: Crop; wear: (look: DollSpec, v: T) => void };

/** A small die: five pips in a square. Decorative. */
function dice(): SVGElement {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('class', 'pow-dice');
  svg.setAttribute('aria-hidden', 'true');
  const frame = document.createElementNS(SVG, 'rect');
  for (const [k, v] of Object.entries({
    x: '1',
    y: '1',
    width: '10',
    height: '10',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1',
  }))
    frame.setAttribute(k, v);
  svg.appendChild(frame);
  for (const [x, y] of [
    [3, 3],
    [8, 3],
    [5.5, 5.5],
    [3, 8],
    [8, 8],
  ] as const) {
    const p = document.createElementNS(SVG, 'rect');
    for (const [k, v] of Object.entries({
      x: String(x),
      y: String(y),
      width: '1',
      height: '1',
      fill: 'currentColor',
    }))
      p.setAttribute(k, v);
    svg.appendChild(p);
  }
  return svg as unknown as SVGElement;
}

export interface LookEditor {
  el: HTMLElement;
  /** The look being edited. Mutated in place. */
  look: DollSpec;
  /** The origin chosen, when the editor offers one. */
  origin: () => string;
  /** Redraws the preview and the pressed states from `look`. */
  sync: () => void;
  /** Re-rolls every look option, and the origin is left alone. */
  randomize: () => void;
}

/**
 * The look editor (M4-19, design/09 "Avatar setup"): a preview that turns with a drag, one page
 * of choices at a time with tabs under a thumb, a small die for each group, a Randomize for all of
 * them on the preview, and optionally the origin. Choices that change a shape show it on this very
 * character, not a number (POW-M12-07C). The
 * setup screen and the inn mirror both use it. Everything is cosmetic.
 */
export function createLookEditor(
  look: DollSpec,
  deps: LookEditorDeps,
  opts: {
    origin?: boolean;
    initialOrigin?: string;
    /** Runs before a Randomize re-rolls the groups, for what they do not cover. */
    onRandomize?: () => void;
  } = {},
): LookEditor {
  let dir: Facing = 'down';
  let originId = opts.initialOrigin ?? DEFAULT_ORIGIN;
  const root = el('div', 'pow-look-editor');

  // The preview stands on a patch of the origin's ground, and turns when it is dragged.
  const stage = el('div', 'pow-preview-stage');
  const ground = el('canvas', 'pow-stage-ground');
  ground.width = STAGE.w;
  ground.height = STAGE.h;
  ground.setAttribute('aria-hidden', 'true');
  const preview = el('canvas', 'pow-preview');
  preview.width = 24;
  preview.height = 32;
  preview.setAttribute('role', 'img');
  preview.setAttribute('aria-label', S.setup.preview);
  const turn = (by: number): void => {
    dir = FACINGS[(FACINGS.indexOf(dir) + by + FACINGS.length) % FACINGS.length] as Facing;
    redraw();
  };
  const left = el('button', 'pow-button pow-turn', '◀');
  left.type = 'button';
  left.setAttribute('aria-label', S.setup.turnLeft);
  left.addEventListener('click', () => turn(-1));
  const right = el('button', 'pow-button pow-turn', '▶');
  right.type = 'button';
  right.setAttribute('aria-label', S.setup.turnRight);
  right.addEventListener('click', () => turn(1));
  let x0: number | null = null;
  preview.addEventListener('pointerdown', (e) => {
    x0 = e.clientX;
  });
  preview.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    if (Math.abs(d) >= 24) {
      turn(d > 0 ? 1 : -1);
      x0 = e.clientX;
    }
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave'] as const)
    preview.addEventListener(ev, () => {
      x0 = null;
    });
  const random = el('button', 'pow-button pow-randomize');
  random.type = 'button';
  put(random, dice() as unknown as HTMLElement, el('span', undefined, S.setup.randomize));
  random.addEventListener('click', () => randomize());
  put(stage, ground, left, preview, right, random);
  let painted = '';
  const paintGround = (): void => {
    if (painted === originId) return;
    painted = originId;
    const ctx = ground.getContext('2d');
    // At the inn's mirror there is no origin to show: the room is behind them.
    const s = SCENERY[opts.origin ? (ORIGIN_SCENERY[originId] ?? 'meadow') : 'indoors'];
    if (ctx) paintScenery(ctx, deps.art, s, STAGE.w, STAGE.h, STAGE.line);
  };
  const redraw = (): void => deps.drawPreview(preview, look, dir);

  // Groups of choices.
  const syncs: (() => void)[] = [];
  const rerolls: (() => void)[] = [];
  const pictures = new Map<HTMLElement, () => void>();
  const group = <T extends string | number>(
    label: string,
    values: readonly T[],
    get: () => T | undefined,
    set: (v: T) => void,
    text: (v: T) => string,
    reroll: () => void,
    shows: Shows<T>,
  ): HTMLElement => {
    const box = el('fieldset', 'pow-choices');
    const head = el('div', 'pow-choice-head');
    put(head, el('legend', 'pow-field-label', label));
    const die = el('button', 'pow-button pow-die');
    die.type = 'button';
    die.setAttribute('aria-label', fill(S.setup.dice, { group: label }));
    die.title = fill(S.setup.dice, { group: label });
    die.appendChild(dice() as unknown as HTMLElement);
    die.addEventListener('click', () => {
      reroll();
      sync();
    });
    head.appendChild(die);
    box.appendChild(head);
    const row = el('div', `pow-choice-row pow-choice-${shows.as}`);
    const buttons = values.map((v) => {
      const b = el('button', shows.as === 'swatch' ? 'pow-swatch' : 'pow-pick');
      b.type = 'button';
      b.setAttribute('aria-label', text(v));
      b.title = text(v);
      let pic: HTMLCanvasElement | null = null;
      if (shows.as === 'swatch') {
        // The ramp's light, middle and dark, as cloth or hair shows them.
        const ramp = shows.ramp(v);
        if (ramp)
          for (const step of [3, 2, 1])
            b.appendChild(el('i')).style.setProperty(
              '--sw',
              PALETTE[ramp[step] as number] as string,
            );
        else b.classList.add('pow-swatch-none');
      } else {
        const [, , w, h] = shows.crop;
        pic = el('canvas', h > 20 ? 'pow-pick-pic pow-pick-tall' : 'pow-pick-pic');
        pic.width = w;
        pic.height = h;
        pic.setAttribute('aria-hidden', 'true');
        b.appendChild(pic);
      }
      b.addEventListener('click', () => {
        set(v);
        sync();
      });
      row.appendChild(b);
      return { b, v, pic };
    });
    syncs.push(() => {
      for (const { b, v } of buttons) b.setAttribute('aria-pressed', String(get() === v));
    });
    // The pictures follow the look, and only the page on show is drawn.
    if (shows.as === 'picture') {
      const { crop, wear } = shows;
      pictures.set(box, () => {
        for (const { v, pic } of buttons) {
          if (!pic) continue;
          const worn: DollSpec = { ...look, mainHand: 'none', offHand: 'none' };
          wear(worn, v);
          deps.drawCrop(pic, worn, crop[0], crop[1]);
        }
      });
    }
    rerolls.push(reroll);
    box.appendChild(row);
    return box;
  };
  const pickOne = <T>(xs: readonly T[]): T =>
    xs[Math.min(xs.length - 1, Math.floor(deps.rand() * xs.length))] as T;
  const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
  const skins = Object.keys(SKIN_TONES) as (keyof typeof SKIN_TONES)[];
  const hairColors = Object.keys(HAIR_COLORS) as (keyof typeof HAIR_COLORS)[];
  const cloth = Object.keys(CLOTH_COLORS) as (keyof typeof CLOTH_COLORS)[];
  const named =
    (names: readonly string[]) =>
    (n: number): string =>
      names[n] ?? String(n + 1);

  const gBody = group(
    S.setup.body,
    BODY_TYPES,
    () => look.body,
    (v) => (look.body = v),
    (v) => S.setup.builds[v],
    () => (look.body = pickOne(BODY_TYPES)),
    { as: 'picture', crop: FIGURE, wear: (l, v) => (l.body = v) },
  );
  const gHeight = group(
    S.setup.height,
    HEIGHTS,
    () => look.height ?? 'mid',
    (v) => (look.height = v),
    (v) => S.setup.heights[v],
    () => (look.height = pickOne(HEIGHTS)),
    { as: 'picture', crop: FIGURE, wear: (l, v) => (l.height = v) },
  );
  const gSkin = group(
    S.setup.skin,
    skins,
    () => look.skin,
    (v) => (look.skin = v),
    titleCase,
    () => (look.skin = pickOne(skins)),
    { as: 'swatch', ramp: (v) => SKIN_TONES[v] },
  );
  const gEyes = group(
    S.setup.eyes,
    range(EYE_COUNT),
    () => look.eyes ?? 0,
    (v) => (look.eyes = v),
    named(S.setup.eyeNames),
    () => (look.eyes = pickOne(range(EYE_COUNT))),
    { as: 'picture', crop: FACE, wear: (l, v) => (l.eyes = v) },
  );
  const gBrows = group(
    S.setup.brows,
    range(BROW_COUNT),
    () => look.brows ?? 0,
    (v) => (look.brows = v),
    named(S.setup.browNames),
    () => (look.brows = pickOne(range(BROW_COUNT))),
    { as: 'picture', crop: FACE, wear: (l, v) => (l.brows = v) },
  );
  const gMouth = group(
    S.setup.mouth,
    range(MOUTH_COUNT),
    () => look.mouth ?? 0,
    (v) => (look.mouth = v),
    named(S.setup.mouthNames),
    () => (look.mouth = pickOne(range(MOUTH_COUNT))),
    { as: 'picture', crop: FACE, wear: (l, v) => (l.mouth = v) },
  );
  const gMark = group(
    S.setup.mark,
    range(MARK_COUNT),
    () => look.mark ?? 0,
    (v) => (look.mark = v),
    named(S.setup.markNames),
    () => (look.mark = pickOne(range(MARK_COUNT))),
    { as: 'picture', crop: FACE, wear: (l, v) => (l.mark = v) },
  );
  const gMarkColor = group(
    S.setup.markColor,
    cloth,
    () => look.markColor ?? 'brown',
    (v) => (look.markColor = v),
    titleCase,
    () => (look.markColor = pickOne(cloth)),
    { as: 'swatch', ramp: (v) => CLOTH_COLORS[v] },
  );
  const gHair = group(
    S.setup.hair,
    HAIR_STYLES,
    () => look.hair,
    (v) => (look.hair = v),
    titleCase,
    () => (look.hair = pickOne(HAIR_STYLES)),
    { as: 'picture', crop: HEAD, wear: (l, v) => (l.hair = v) },
  );
  const gHairColor = group(
    S.setup.hairColor,
    hairColors,
    () => look.hairColor,
    (v) => (look.hairColor = v),
    titleCase,
    () => (look.hairColor = pickOne(hairColors)),
    { as: 'swatch', ramp: (v) => HAIR_COLORS[v] },
  );
  const tipValues = ['none', ...hairColors] as const;
  const gTips = group(
    S.setup.hairTips,
    tipValues,
    () => look.hairStyle2Color ?? 'none',
    (v) => {
      if (v === 'none') delete look.hairStyle2Color;
      else look.hairStyle2Color = v;
    },
    (v) => (v === 'none' ? S.setup.none : titleCase(v)),
    () => {
      const v = pickOne(tipValues);
      if (v === 'none') delete look.hairStyle2Color;
      else look.hairStyle2Color = v;
    },
    { as: 'swatch', ramp: (v) => (v === 'none' ? null : HAIR_COLORS[v]) },
  );
  const gFacial = group(
    S.setup.facial,
    FACIALS,
    () => look.facial ?? 'none',
    (v) => (look.facial = v),
    (v) => S.setup.facials[v],
    () => (look.facial = pickOne(FACIALS)),
    { as: 'picture', crop: HEAD, wear: (l, v) => (l.facial = v) },
  );
  const gTop = group(
    S.setup.top,
    cloth,
    () => look.topColor,
    (v) => {
      look.topColor = v;
      look.ownColors = [v, look.bottomColor];
    },
    titleCase,
    () => {
      look.topColor = pickOne(cloth);
      look.ownColors = [look.topColor, look.bottomColor];
    },
    { as: 'swatch', ramp: (v) => CLOTH_COLORS[v] },
  );
  const gTrousers = group(
    S.setup.trousers,
    cloth,
    () => look.bottomColor,
    (v) => {
      look.bottomColor = v;
      look.ownColors = [look.topColor, v];
    },
    titleCase,
    () => {
      look.bottomColor = pickOne(cloth);
      look.ownColors = [look.topColor, look.bottomColor];
    },
    { as: 'swatch', ramp: (v) => CLOTH_COLORS[v] },
  );
  const gAccessory = group(
    S.setup.accessory,
    ACCESSORY_IDS,
    () => look.accessory ?? 'none',
    (v) => (look.accessory = v),
    (v) => S.setup.accessories[v],
    () => (look.accessory = pickOne(ACCESSORY_IDS)),
    { as: 'picture', crop: HEAD, wear: (l, v) => (l.accessory = v) },
  );

  // The pages. One shows at a time, so nothing is more than one tap and a short scroll away.
  const pages: { tab: HTMLButtonElement; page: HTMLElement; groups: HTMLElement[] }[] = [];
  const tabs = el('div', 'pow-look-tabs');
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', S.setup.parts);
  let at = 0;
  const show = (n: number): void => {
    at = n;
    pages.forEach(({ tab, page }, i) => {
      page.hidden = i !== n;
      tab.setAttribute('aria-selected', String(i === n));
      tab.tabIndex = i === n ? 0 : -1;
    });
    drawPictures();
  };
  const drawPictures = (): void => {
    for (const g of pages[at]?.groups ?? []) pictures.get(g)?.();
  };
  const page = (id: string, title: string, ...groups: HTMLElement[]): void => {
    const n = pages.length;
    const tab = el('button', 'pow-look-tab', title);
    tab.type = 'button';
    tab.id = `pow-look-tab-${id}`;
    tab.setAttribute('role', 'tab');
    tab.addEventListener('click', () => show(n));
    const box = el('div', 'pow-look-page');
    box.id = `pow-look-${id}`;
    box.setAttribute('role', 'tabpanel');
    box.setAttribute('aria-labelledby', tab.id);
    tab.setAttribute('aria-controls', box.id);
    put(box, ...groups);
    tabs.appendChild(tab);
    pages.push({ tab, page: box, groups });
  };
  tabs.addEventListener('keydown', (e) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    show((at + by + pages.length) % pages.length);
    pages[at]?.tab.focus();
  });
  page('body', S.setup.groupBody, gBody, gHeight, gSkin);
  page('face', S.setup.face, gEyes, gBrows, gMouth, gMark, gMarkColor);
  page('hair', S.setup.groupHair, gHair, gHairColor, gTips, gFacial);
  page('clothes', S.setup.clothes, gTop, gTrousers, gAccessory);

  // The origin: flavor only, and not offered at the mirror. Each is a card with its own place.
  if (opts.origin) {
    const blurb = el('p', 'pow-origin-blurb');
    blurb.setAttribute('aria-live', 'polite');
    const row = el('div', 'pow-origin-cards');
    row.setAttribute('role', 'radiogroup');
    row.setAttribute('aria-label', S.setup.origin);
    const cards = ORIGIN_IDS.map((id) => {
      const o = ORIGINS[id];
      const b = el('button', 'pow-origin-card');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      const view = el('canvas', 'pow-origin-view');
      view.width = CARD.w;
      view.height = CARD.h;
      view.setAttribute('aria-hidden', 'true');
      put(b, view, el('span', undefined, ORIGIN_STRINGS[o?.nameKey ?? ''] ?? id));
      b.addEventListener('click', () => {
        originId = id;
        sync();
      });
      row.appendChild(b);
      return { b, id, view };
    });
    let drawn = false;
    pictures.set(row, () => {
      if (drawn) return;
      drawn = true;
      for (const { id, view } of cards) {
        const ctx = view.getContext('2d');
        const s = SCENERY[ORIGIN_SCENERY[id] ?? 'meadow'];
        if (ctx) paintScenery(ctx, deps.art, s, CARD.w, CARD.h, CARD.line);
      }
    });
    syncs.push(() => {
      for (const { b, id } of cards) b.setAttribute('aria-checked', String(originId === id));
      const o = ORIGINS[originId];
      blurb.textContent = ORIGIN_STRINGS[o?.blurbKey ?? ''] ?? '';
    });
    page('origin', S.setup.origin, blurb, row, el('p', 'pow-hint', S.setup.originNote));
  }
  const shelf = el('div', 'pow-look-pages');
  put(shelf, ...pages.map((p) => p.page));
  put(root, stage, shelf, tabs);

  const sync = (): void => {
    for (const s of syncs) s();
    paintGround();
    redraw();
    drawPictures();
  };
  const randomize = (): void => {
    opts.onRandomize?.();
    // Every option at once. The face parts are drawn after the rest, as `randomDoll` does.
    Object.assign(look, randomFace(deps.rand));
    for (const r of rerolls) r();
    sync();
  };
  show(0);
  sync();
  return { el: root, look, origin: () => originId, sync, randomize };
}
