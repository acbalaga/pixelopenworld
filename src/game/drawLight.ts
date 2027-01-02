import { type Weather } from '../content/balance/time';
import { ITEMS } from '../content/items';
import { PALETTE } from '../content/sprites/palette';
import { INDOOR_LIGHT, LIGHTS, type LightDef } from '../content/world/atmosphere';
import { FIXTURES } from '../content/world/fixtures';
import { drawFarLight } from '../render/farSights';
import { lightLevel, skyOverlays } from '../render/grade';
import { LightIndex } from '../render/lights';
import { Layer } from '../render/renderer';
import { jarLight, underView } from '../render/under/hook';
import { WeatherFx } from '../render/weatherFx';
import { liveLanterns } from '../sim/lanterns';
import { modPct, pathMods } from '../sim/mods';
import { currentWeather } from '../sim/time';
import { handLight } from '../sim/undercroft';

import type { FxRoom } from '../render/dungeonFx';
import { DARK } from './colors';
import type { createFixtures } from './drawFixtures';
import type { createItems } from './drawItems';
import type { Frame, Scene } from './scene';

/** The sky, the tint of the hour, and every light: lamps, fires, lanterns, and the dark between them. */
export interface LightDeps {
  lightIndex: LightIndex;
  items: ReturnType<typeof createItems>;
  fixturesIn: ReturnType<typeof createFixtures>['fixturesIn'];
}

export function createLight(scene: Scene, { lightIndex, items, fixturesIn }: LightDeps) {
  const { state, who, renderer, settings, pen, drawn, desertView, crownView } = scene;
  const { landmarkBoxes, beaconLit, drawLandmarks, drawCampMarker } = items;
  const weatherFx = new WeatherFx(() => Math.random());

  /** A lamp, unsteady as a flame is. */
  const glow = (now: number, x: number, y: number, def: LightDef, k: number): void =>
    renderer.drawLight(
      Layer.Grade,
      x,
      y,
      def.radius * (1 + 0.05 * Math.sin(now / 140 + x * 0.7)),
      PALETTE[def.color] as string,
      def.alpha * k,
    );
  /** The whole view in one color. */
  const wash = (x: number, y: number, color: string, alpha: number, op?: 'multiply'): void =>
    renderer.drawRect(Layer.Grade, x, y, renderer.width, renderer.height, color, alpha, op);

  /** The lighthouse lamp turns at night and in storms (POW-M8-04 part C): a beam of glows swept round. */
  const lighthouse = (gx: number, gy: number, now: number, level: number): void => {
    const lamp = LIGHTS.tiles['tile.lighthouse_lamp'];
    const turn = (now / 3200) * Math.PI * 2;
    const k = Math.max(level, 0.7);
    if (lamp)
      lightIndex.forVisible(gx, gy, renderer.width, renderer.height, 200, (l) => {
        if (l.def !== lamp) return;
        for (let i = 1; i <= 5; i++)
          renderer.drawLight(
            Layer.Grade,
            l.x + Math.cos(turn) * i * 26,
            l.y + Math.sin(turn) * i * 26,
            16 + i * 4,
            PALETTE[lamp.color] as string,
            0.32 * k * (1 - i / 7),
          );
      });
  };
  /** The lights of the night: lit windows and torches, Waystones, lanterns in hand and hung. */
  const nightLights = (f: Frame, gx: number, gy: number, level: number): void => {
    const { now, x: pxX, y: pxY } = f;
    const lit = (x: number, y: number, def: LightDef): void => glow(now, x, y, def, level);
    drawFarLight(renderer, state.region ?? '', now, level);
    lightIndex.forVisible(gx, gy, renderer.width, renderer.height, 64, (l) => lit(l.x, l.y, l.def));
    for (const id of state.entities.comps.fixture.keys()) {
      const f = state.entities.comps.fixture[id];
      const fp = state.entities.comps.pos[id];
      const t = f ? FIXTURES[f.kind]?.type : undefined;
      if (!f || !fp || (t !== 'waystone' && !(t === 'torch' && f.open))) continue;
      if (FIXTURES[f.kind]?.mends && !f.open) continue;
      lit(
        Math.round(fp.x / 256),
        Math.round(fp.y / 256) - 8,
        LIGHTS.fixtures[t as string] as never,
      );
    }
    // Any lantern in the off hand glows, the guarded one too (POW-M8-08 part B1).
    const off = state.entities.comps.inventory[who]?.equipment.off?.item;
    if (off && ITEMS[off]?.gadget === 'lantern') lit(pxX, pxY - 8, LIGHTS.lantern);
    // Lamplighter: hung lanterns light twice as far (POW-M8-09 part D).
    const hungPct = modPct(pathMods(state, who), 'lanternRadiusPct');
    const hung = hungPct
      ? { ...LIGHTS.hung, radius: (LIGHTS.hung.radius * (100 + hungPct)) / 100 }
      : LIGHTS.hung;
    for (const l of liveLanterns(state)) lit(l.x * 16 + 8, l.y * 16 + 8, hung);
    for (const b of landmarkBoxes)
      for (const l of LIGHTS.landmarks[b.id] ?? [])
        if (b.id !== 'causeway_beacon' || beaconLit()) lit(b.x + l.x, b.y + l.y, l);
  };
  /** Under open sky: the weather, the tint of the hour, and the lights of the night (M4-09). */
  const outside = (f: Frame, sky: Weather): void => {
    const { now, view, x: pxX, y: pxY } = f;
    const gx = view.x + f.shake.x;
    const gy = view.y + f.shake.y;
    const still = settings.get().reducedMotion;
    drawLandmarks(pxX, pxY - 8);
    drawCampMarker(gx, gy, pxX, pxY, f.v.safe);
    desertView.now?.drawSmoke(pen, now, still);
    crownView.now?.drawBolts(pen, view, now, still);
    weatherFx.draw(renderer, gx, gy, sky, now);
    const sky2 = skyOverlays(state.worldTick, sky);
    if (sky2.multiply) wash(gx, gy, sky2.multiply, 1, 'multiply');
    if (sky2.haze) wash(gx, gy, sky2.haze.color, sky2.haze.alpha);
    const level = lightLevel(state.worldTick);
    if (state.region === 'saltreach' && (level > 0 || sky === 'storm'))
      lighthouse(gx, gy, now, level);
    if (level > 0) nightLights(f, gx, gy, level);
  };
  /** A dungeon's own air, and the lamps, fires and glowing things that push it back (POW-M8-12). */
  const inside = (f: Frame, room: FxRoom): void => {
    const { now, view, x: pxX, y: pxY } = f;
    drawn.now?.drawDungeonMood(pen, room, view);
    const lit = (x: number, y: number, def: LightDef): void => glow(now, x, y, def, INDOOR_LIGHT);
    lightIndex.forVisible(view.x, view.y, view.w, view.h, 64, (l) => lit(l.x, l.y, l.def));
    for (const x of fixturesIn(f.room)) {
      const def = FIXTURES[x.kind];
      const l =
        def?.brazier || (def?.glows && x.open)
          ? LIGHTS.fixtures.torch
          : x.open
            ? LIGHTS.fixtures[def?.type ?? '']
            : undefined;
      if (l && def?.type !== 'waystone') lit(x.tx * 16 + 8, x.ty * 16 + 6, l);
    }
    const jar =
      state.entities.comps.inventory[who]?.equipment.off?.item === 'item.shoal_jar'
        ? jarLight(now)
        : { x: 0, y: 0 };
    if (handLight(state, who)) lit(pxX + jar.x, pxY - 8 + jar.y, LIGHTS.lantern);
  };
  /** Ground an unlit room or a cart tunnel keeps to itself: a circle at the feet, sparks and ways out. */
  const darkness = (f: Frame): void => {
    const { now, view, x: pxX, y: pxY } = f;
    const here = { x: pxX, y: pxY - 10 };
    const deaf = underView()?.dark(pen, state, view, here, settings.get().longSounds);
    if (!deaf) drawn.now?.drawDarkness(pen, view, here, DARK);
    const exits = drawn.now?.knowsExits(pathMods(state, who));
    for (const x of f.drawnRoom ? fixturesIn(f.room) : [])
      if (FIXTURES[x.kind]?.glows) drawn.now?.drawSpark(pen, x, now);
      else if (exits && FIXTURES[x.kind]?.type === 'portal') drawn.now?.drawExit(pen, x, now);
  };
  /** The sky over the avatar this frame, moved on by the time since the last. */
  const skyNow = (f: Frame, outdoors: boolean): Weather => {
    const sky: Weather = outdoors ? currentWeather(state) : 'clear';
    weatherFx.update(f.dt, sky, renderer.width, renderer.height, f.now);
    return sky;
  };
  return { skyNow, outside, inside, darkness, wash };
}
