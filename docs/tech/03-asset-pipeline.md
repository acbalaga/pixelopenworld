# Tech 03 Asset pipeline

All art and audio are data in this repo. A bake step turns the data into atlases and manifests. Nothing is drawn in an external tool and nothing is downloaded from an asset store.

This is the highest craft risk in the project. Text-authored pixel art goes wrong easily. The rules below exist to keep it coherent.

## Art bible

### Palette

One master palette of 32 colors, defined once in `content/sprites/palette.ts`. Every sprite and tile uses only these indices. Structure:

- 4 neutrals (near-black to off-white, slightly warm)
- 7 hue ramps of 4 steps each: skin and wood, foliage, water, stone, fire, magic violet, metal
- Ramps hue-shift (shadows lean cool and toward blue-violet, highlights lean warm) instead of only changing brightness

POW-M0-06 proposes the exact hex values with a rendered swatch sheet for owner approval. After approval the palette changes only by planning PR. It holds 64 colors: M0-06 closed with 48, and 16 came with the shading at POW-M12-07A (the shadow, one deep shade per ramp for outlines, and the parchment and wood of the interface).

Day, dusk, night, and weather are done by palette-level color grading at render time (a lookup applied to the final frame), not by separate art.

### Rules

1. **Sizes.** Tiles 16 x 16. Humanoids 16 wide x 24 tall on a 24 x 32 canvas (room for weapons and hair). Small creatures 16 x 16. Large 32 x 32. Bosses up to 64 x 64. Icons 12 x 12 and 16 x 16. Real size sets the order, see True sizes below.
2. **Outline.** Characters and creatures have a 1 px outline, broken on the lit side. It is drawn in the darkest neutral, and the bake turns it into a dark, violet-leaning shade of the color it borders (Storybook shading, below). Terrain has no outline.
3. **Light.** From the top left, everywhere.
4. **Shading.** At most 3 tones per material on a sprite. No dithering on characters. Dithering allowed on large terrain only.
5. **Readability first.** A silhouette must be recognizable at 1x. If two creatures share a silhouette, one changes.
6. **No anti-aliasing, no gradients, no sub-pixel anything.**
7. **Top-down three-quarter view.** Walls show their front face. Characters are drawn as if seen from slightly above.
8. **Animation.** Walk: 4 frames per direction. Idle: 2. Attack: 3 to 4. Hurt: 1. Four directions, with left produced by mirroring right unless the sprite is asymmetric.

### True sizes (POW-M12-32)

The measure is the player: 26 px tall, 16 px wide. Nothing is to scale, but what is bigger than a person in life is drawn bigger than one, and what fits in a hand is drawn so that it would. Houses keep their own scale.

| On screen               | What                                                                         |
| ----------------------- | ---------------------------------------------------------------------------- |
| 8 to 12 px              | Coins, rings and hand goods on the ground. Wasps, moths, sparrows            |
| Knee high, 12 to 16 px  | Rats, hares, hens, grouse                                                    |
| Waist high, 18 to 24 px | Foxes, wolves, goats, sheep, pigs                                            |
| A person, about 24 px   | People, husks, the drowned, and signs, boards and lamps (a little over them) |
| Over a person, 28 px up | Ponies, oxen, camels, bears, golems, stalls, boats                           |
| A landmark, 48 px up    | Fountains, great foes                                                        |

- A creature's size is one number in `sprites/gen/creatureSizes.ts`, the side of its picture. Its body, what a blow can touch and what stops at a wall, is `bodyW` and `bodyH` in its own data. A change of picture changes no fight.
- A picture hangs at most about 7 px over its body on each side, so nothing seems to stand in a wall.
- A post is made taller in `sprites/gen/propSizes.ts`. A piece wider than its tile fills the tiles it covers with `tile.solid` in its stamp, and `FILLED_TILES` in `world/redrawn.ts` moves whoever a save left there.
- An icon keeps its 16 px in the Bag. On the ground it is made smaller as it is dropped (`render/dropIcons.ts`).
- A rider sits on the mount: behind its head when it faces us, before its flank otherwise.

### Storybook shading (D38, POW-M12-07A)

The owner chose this look on 2026-12-22 from a set of mockups. It is a pass over the finished art, not a redraw, so it runs after the sprite refinement and redraw in POW-M12-07. The code is `src/content/sprites/storybook.ts` and `tools/bake-assets/shade.ts` for sprites, and `src/render/groundPaint.ts` for the ground, which rounds the edges between terrains as a chunk is painted (POW-M12-31).

Reference pictures, built from the baked atlases at commit e494f75 (the same Whisperwood edge, phone portrait, today's HUD positions):

| Today                                       | Storybook shading                                 | Lit dusk layer (optional)                         |
| ------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| ![Today](../design/art/storybook-today.png) | ![Storybook](../design/art/storybook-shading.png) | ![Lit dusk](../design/art/storybook-lit-dusk.png) |

As built, before and after, in the running game:

![Before and after](../design/art/storybook-built.png)

What the pass changes:

1. **Cast shadows.** Every tree, person, creature, rock, prop and gather node gets a soft shadow on the ground, in one violet shadow color at a fixed alpha. Trees throw a wide oval toward the bottom right (light stays top left, rule 3). People, creatures and props get a small oval at their feet. Shadows are flat shapes with hard pixel edges, no gradients (rule 6). They are baked into each object's own picture, which is padded to hold them, not drawn as a separate pass per frame, so a crowd of 240 Travelers costs no more draw calls than today.
2. **Colored outlines.** Outline pixels on characters and creatures take a dark, violet-leaning shade of the color they border instead of the darkest neutral (rule 2). The lit-side break in the outline stays. Done in the bake, so every sprite gets it with no hand edits.
3. **Palette.** About 16 new entries: one deeper, cooler shade for each ramp that borders an outline, plus the shadow color. The swatch sheet is `baked/palette-swatch.png`.
4. **Warm light and cool shade.** A color adjustment worked out for each palette color when the art is baked, so it costs a frame nothing (the day, dusk and night grade still goes over the finished frame): highlights lean warm, darks lean blue-violet, saturation up a little, contrast up a little. Small pale sun patches on grass under open sky, as dithered terrain detail (rule 4 allows dithering on large terrain).
5. **Ambient shade at water edges.** Banks next to water darken by one step for about half a tile, so the pond sits lower than the grass.
6. **HUD frames.** The panel sprite (`ui.panel`) and the HUD text colors move from dark navy to wood and parchment: parchment fill, wood border, dark brown icons and glyphs. Numbers and names over the world stay light with a dark outline. Layout does not change. DOM sheets use the same set through the `--ui-*` colors in `src/style.css`; what floats over the world without a sheet stays light on dark.

Optional, only with its own owner yes (POW-M12-07B): **a lit dusk layer** for nights, caves and towns. Lamps, windows, the gather spot and glowing creatures cast warm light, with a soft glow on bright things and darker corners. The renderer already has light pools; this adds glow and works at screen resolution, so it is measured against the frame budget on the device matrix before it ships, and it is off in daylight.

The front end (the loading splash, the title with the saved character, and character setup) is redesigned in the same style afterward, in POW-M12-07C.

Not chosen (recorded so the question stays closed): region palettes, clean cozy, voxel, low-poly 3D, and pixel sprites on a 3D ground.

## Sprite format

Authored as text grids so they diff cleanly and so an agent can write and revise them.

```ts
export const mossling: SpriteDef = {
  id: 'creature.mossling',
  size: [16, 16],
  origin: [8, 14], // feet position
  key: { '.': null, k: 0, g: 9, G: 10, l: 11, w: 3 }, // char -> palette index
  frames: {
    idle_0: [
      '................',
      '.....kkkkkk.....',
      '....kGGGGGGk....',
      // ... 16 rows
    ],
    idle_1: [/* ... */],
  },
  anims: { idle: { frames: ['idle_0', 'idle_1'], fps: 2 } },
};
```

The bake validates: every row has the right width, every character is in `key`, every index is in the palette, every animation names real frames.

### Paper dolls

Humanoids (the player, Travelers, NPCs) are composed from layers so that hundreds of distinct people come from a small set of parts: body, skin tone (palette swap), hair style, hair color (swap), eyes, outfit top, outfit bottom, headgear, main hand, off hand. Each layer provides the same frame set. The bake or the runtime composites them. Equipment the player wears is visible.

### Generators

Hand-authoring every variation does not scale. Use code to multiply good hand-made bases:

- **Palette swaps** for creature variants and gear tiers.
- **Autotiling.** Terrain transitions (grass to dirt, land to water, cliff edges) are generated from a small set of authored edge pieces using a 47-tile blob set. Since POW-M12-31 the sets are used only for water that moves over the map (the tide, the mire); every other edge is worked out px by px when a chunk is painted.
- **Scatter and variation.** Grass, flowers, pebbles, and tree variants come from parameterized generators with a seed.
- **Item icons** from shape templates plus material swaps (a sword template times 8 metals).

A generator's output is still baked into the atlas and reviewed as an image.

## Tiles

- Tile definitions name their sprite, collision shape (none, full, half variants, water, ledge), layer (ground, detail, object, overhead), and tags (flammable, diggable, climbable).
- Overhead layer (tree canopies, roofs) draws above entities and fades when the player is underneath.
- Animated tiles (water, torches) have 2 to 4 frames on a global timer.

## The bake

`npm run bake` runs `tools/bake-assets`:

1. Load and validate all sprite and tile definitions.
2. Run generators.
3. Composite frames, pack them into atlas textures (maximum 2048 x 2048, split by load group: core, ui, region-N).
4. Write PNGs and a JSON manifest (frame rectangles, origins, animations) to `baked/`.
5. Write **contact sheets**: one PNG per content group showing every sprite at 1x and 4x with its id, on both a light and a dark background.

Bake output is committed. CI re-runs the bake and fails if the output differs from what is committed, so definitions and atlases cannot drift.

## Review workflow

Because nobody is looking at a canvas while authoring:

- Every PR that adds or changes art attaches the relevant contact sheets and at least one in-game screenshot (Playwright) showing the art in context at phone resolution.
- A dev page (`/dev/sprites` in dev builds) shows any sprite animated, at several scales, on real terrain.
- The executor must look at the rendered output before opening the PR and state what they checked: silhouette at 1x, palette discipline, light direction, animation loop.
- The owner reviews art at each gate. Art that fails review is revised by ticket, not patched ad hoc.

## Audio

### Sound effects

Synthesized at runtime from parameter presets in the style of sfxr: waveform, envelope, pitch slide, vibrato, noise mix, filter. A preset is about a dozen numbers.

```ts
export const sfxHitLight: SfxDef = {
  id: 'sfx.hit_light',
  wave: 'noise',
  attack: 0,
  sustain: 0.03,
  decay: 0.08,
  freq: 440,
  slide: -0.3,
  lowpass: 0.6,
  gain: 0.5,
  variance: 0.08,
};
```

`variance` randomizes pitch slightly per play so repeated sounds do not grate.

### Music

Tracker-style pattern data played by a small Web Audio synth: 4 to 6 channels (two pulse or triangle leads, bass, noise percussion, one pad), patterns of note events, an order list, tempo, and per-channel instrument presets.

- Each region has a day theme and a night variation that shares its melody. Hubs, dungeons, bosses, and festivals have their own.
- Music crossfades by region and ducks under dialogue.
- Tracks loop with no audible seam.
- Composition guidance: clear, singable lead melodies. Pentatonic and modal writing is forgiving. Keep arrangements sparse so they sit under sound effects on a phone speaker.

A dev page (`/dev/audio`) plays any effect or track and shows a simple pattern view.

### Platform rules

- The audio context is created and resumed on the first user gesture (the Log In tap).
- Audio stops when the page is hidden.
- A global limiter prevents clipping when many effects fire.
- Maximum 16 simultaneous voices. Lowest priority voices are dropped first.

## Fonts

- Two bitmap fonts for pixel text (5x7 and 7x9 cells), authored in the same text-grid format, covering ASCII plus the symbols the game uses.
- The cipher glyph set (26 letters and 10 numerals) as a third font, used on tablets and in the Theory Board.
- Clear text uses the system UI font stack. No web fonts are downloaded.

## Icons and PWA assets

App icons, the maskable icon, and splash images are produced by the bake from a single authored pixel emblem, scaled by integer factors.
