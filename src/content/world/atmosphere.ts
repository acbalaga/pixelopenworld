/**
 * How the day looks (M4-09): grades per phase and weather as palette indices, point lights,
 * weather particles, and seasonal tile palettes. All data. The renderer reads it, nothing here
 * draws. Colors are palette indices (content/sprites/palette.ts), never literals.
 */
import type { DayPhase, Season, Weather } from '../balance/time';

/** A tint laid over the frame: a palette index, how strong, and how it combines. */
export interface Grade {
  color: number;
  alpha: number;
  /** `multiply` darkens toward the color. `normal` lays it on, for haze. */
  blend: 'multiply' | 'normal';
}

/** The day phase grades. Day is untouched. Phases blend into each other over `blendFraction` of the phase. */
export const PHASE_GRADE: Readonly<Record<DayPhase, Grade>> = {
  dawn: { color: 7, alpha: 0.35, blend: 'multiply' },
  day: { color: 3, alpha: 0, blend: 'multiply' },
  dusk: { color: 22, alpha: 0.45, blend: 'multiply' },
  night: { color: 12, alpha: 0.62, blend: 'multiply' },
};

/** The first share of a phase spent blending in from the one before. */
export const BLEND_FRACTION = 0.25;

/** The weather grade, laid over the phase grade. Clear is none. */
export const WEATHER_GRADE: Readonly<Record<Weather, Grade>> = {
  clear: { color: 3, alpha: 0, blend: 'normal' },
  rain: { color: 17, alpha: 0.22, blend: 'multiply' },
  storm: { color: 16, alpha: 0.38, blend: 'multiply' },
  fog: { color: 2, alpha: 0.34, blend: 'normal' },
  snow: { color: 3, alpha: 0.14, blend: 'normal' },
  heat: { color: 22, alpha: 0.1, blend: 'normal' },
  sandstorm: { color: 6, alpha: 0.3, blend: 'normal' },
  blizzard: { color: 3, alpha: 0.36, blend: 'normal' },
};

/** A kind of falling or blowing particle. Speeds are logical px a second. */
export interface ParticleDef {
  /** Particles on screen at once. */
  count: number;
  /** Fall speed, and sideways drift (negative blows left). */
  fall: number;
  drift: number;
  /** Size in px: width and height of the mark. */
  w: number;
  h: number;
  color: number;
  alpha: number;
}

/** Weather particles. Kinds without an entry have none. */
export const WEATHER_PARTICLES: Readonly<Partial<Record<Weather, ParticleDef>>> = {
  rain: { count: 70, fall: 260, drift: -40, w: 1, h: 4, color: 14, alpha: 0.7 },
  storm: { count: 130, fall: 340, drift: -110, w: 1, h: 5, color: 15, alpha: 0.8 },
  snow: { count: 60, fall: 40, drift: -12, w: 2, h: 2, color: 3, alpha: 0.9 },
  blizzard: { count: 170, fall: 70, drift: -260, w: 3, h: 1, color: 3, alpha: 0.9 },
  sandstorm: { count: 90, fall: 6, drift: -220, w: 4, h: 1, color: 6, alpha: 0.6 },
};

/** How strong lamps and fires glow under a roof, against their strength in the open at night. */
export const INDOOR_LIGHT = 0.4;

/** Lightning during a storm: how often (mean seconds between), and the white-out's strength. */
export const STORM_FLASH = { meanSeconds: 9, alpha: 0.35, ms: 120 } as const;

/** A point light at night: radius in px, and the palette color it glows. */
export interface LightDef {
  radius: number;
  color: number;
  alpha: number;
  /** Px above the middle of its tile the light sits, for a sprite drawn well above its tile. */
  rise?: number;
}

/** Lights by what makes them. Tiles are matched by tile id, fixtures by type, the lantern by item. */
export const LIGHTS = {
  tiles: {
    'tile.torch': { radius: 44, color: 23, alpha: 0.75 },
    'tile.wall_window': { radius: 26, color: 47, alpha: 0.55 },
    // Saltreach (POW-M8-04): lit windows, the lighthouse lamp, and the ship's lantern far out at sea,
    // which is a speck by day and a light by night.
    'tile.wall_lime_window': { radius: 26, color: 47, alpha: 0.55 },
    'tile.lighthouse_lamp': { radius: 110, color: 47, alpha: 0.85 },
    'tile.ship_lantern': { radius: 40, color: 22, alpha: 0.7 },
    'tile.far_furnace': { radius: 70, color: 21, alpha: 0.6 },
    // Ironvale (POW-M8-07): lit windows and gate lamps, the smelters' fires, and the monastery's
    // windows on Frostspine's peaks.
    'tile.wall_dressed_window': { radius: 26, color: 47, alpha: 0.55 },
    'tile.gate_pier': { radius: 38, color: 23, alpha: 0.75 },
    'tile.wall_brick_mouth': { radius: 44, color: 22, alpha: 0.75 },
    'tile.brick_chimney': { radius: 34, color: 21, alpha: 0.5 },
    'tile.steam_vent': { radius: 20, color: 21, alpha: 0.4 },
    'tile.iron_lamp': { radius: 44, color: 23, alpha: 0.75, rise: 18 },
    'tile.wall_dressed_counter': { radius: 26, color: 47, alpha: 0.35 },
    'tile.wall_tower_glass': { radius: 26, color: 47, alpha: 0.3 },
    // The great forge's smoke, lit from below at the chimney's mouth.
    'tile.forge_smoke': { radius: 70, color: 22, alpha: 0.6, rise: 6 },
    'tile.far_monastery': { radius: 26, color: 47, alpha: 0.6, rise: 31 },
    // Sunken Mire (POW-M9-02): lamps on poles, lit windows, the mast's great lamp, and the small
    // lights in the straight ruins.
    'tile.lamp_pole': { radius: 48, color: 23, alpha: 0.8, rise: 20 },
    'tile.wall_tar_window': { radius: 28, color: 47, alpha: 0.6 },
    'tile.wall_tar_counter': { radius: 26, color: 47, alpha: 0.35 },
    'tile.mast_lamp': { radius: 110, color: 23, alpha: 0.9 },
    'tile.peat_kiln': { radius: 44, color: 21, alpha: 0.7, rise: 4 },
    'tile.still': { radius: 26, color: 22, alpha: 0.5 },
    'tile.row_cabinet_0': { radius: 14, color: 26, alpha: 0.3, rise: 8 },
    'tile.row_cabinet_1': { radius: 14, color: 14, alpha: 0.3, rise: 8 },
    'tile.far_glass': { radius: 60, color: 15, alpha: 0.7 },
    // Frostspine (POW-M9-04): the fires, the lit windows, the bells' lamps, and the far sights.
    'tile.brazier': { radius: 62, color: 22, alpha: 0.85, rise: 14 },
    'tile.great_hearth': { radius: 150, color: 22, alpha: 0.95, rise: 14 },
    'tile.wall_abbey_window': { radius: 28, color: 47, alpha: 0.6 },
    'tile.wall_abbey_counter': { radius: 26, color: 47, alpha: 0.35 },
    'tile.abbey_shaft_m': { radius: 14, color: 47, alpha: 0.35 },
    'tile.abbey_belfry': { radius: 40, color: 46, alpha: 0.6 },
    'tile.felt_tent': { radius: 26, color: 22, alpha: 0.5 },
    'tile.far_crown': { radius: 40, color: 47, alpha: 0.4, rise: 24 },
    'tile.far_shine': { radius: 70, color: 47, alpha: 0.6 },
    // The Glass Desert (POW-M9-06): the caravan's lamps and its fire, lit cliff and salt windows, tents
    // with somebody home, and the last of the sun in the Burning Glass.
    'tile.night_lamp': { radius: 40, color: 23, alpha: 0.75, rise: 14 },
    'tile.lamp_row': { radius: 44, color: 23, alpha: 0.7, rise: 14 },
    'tile.square_fire': { radius: 130, color: 22, alpha: 0.9, rise: 12 },
    'tile.cliff_window': { radius: 26, color: 47, alpha: 0.6 },
    'tile.wall_salt_window': { radius: 28, color: 47, alpha: 0.6 },
    'tile.inn_tent': { radius: 48, color: 23, alpha: 0.5, rise: 14 },
    'tile.silk_tent_0': { radius: 30, color: 47, alpha: 0.45, rise: 12 },
    'tile.silk_tent_1': { radius: 30, color: 22, alpha: 0.45, rise: 12 },
    'tile.burning_glass': { radius: 80, color: 22, alpha: 0.6, rise: 120 },
    // The Crown (POW-M9-08): lamps nobody lights, windows in a palace nobody lives in, First Camp's
    // tents, and the streets below.
    'tile.crown_lamp': { radius: 46, color: 47, alpha: 0.7, rise: 22 },
    'tile.under_lamp': { radius: 52, color: 15, alpha: 0.75, rise: 22 },
    'tile.crown_palace': { radius: 130, color: 47, alpha: 0.4, rise: 70 },
    'tile.lightning_house': { radius: 60, color: 27, alpha: 0.6, rise: 90 },
    'tile.woodward_lodge': { radius: 40, color: 23, alpha: 0.55, rise: 16 },
    'tile.hester_house': { radius: 34, color: 23, alpha: 0.5, rise: 12 },
    'tile.crown_tent_0': { radius: 28, color: 22, alpha: 0.45, rise: 10 },
    'tile.crown_tent_1': { radius: 28, color: 23, alpha: 0.45, rise: 10 },
    // What glows in the dungeons (POW-M8-12): growing things, then fires and lamps.
    'tile.dg_l_glowcap': { radius: 18, color: 14, alpha: 0.5 },
    'tile.dg_l_mistcap': { radius: 16, color: 15, alpha: 0.4 },
    'tile.dg_l_candle': { radius: 20, color: 23, alpha: 0.6 },
    'tile.dg_l_ember': { radius: 16, color: 21, alpha: 0.5 },
    'tile.dg_p_glowtree': { radius: 40, color: 14, alpha: 0.6, rise: 8 },
    'tile.dg_p_agaric': { radius: 24, color: 26, alpha: 0.4, rise: 6 },
    'tile.dg_p_altar': { radius: 26, color: 47, alpha: 0.4, rise: 6 },
    'tile.dg_p_kiln': { radius: 40, color: 21, alpha: 0.6 },
    'tile.dg_p_lamp': { radius: 40, color: 23, alpha: 0.7, rise: 10 },
    'tile.dg_p_brazier': { radius: 48, color: 22, alpha: 0.75, rise: 6 },
    'tile.dg_p_biglamp': { radius: 52, color: 46, alpha: 0.45, rise: 8 },
  } as Record<string, LightDef>,
  fixtures: {
    waystone: { radius: 60, color: 26, alpha: 0.7 },
    torch: { radius: 44, color: 23, alpha: 0.75 },
    lens: { radius: 30, color: 47, alpha: 0.7 },
  } as Record<string, LightDef>,
  lantern: { radius: 56, color: 23, alpha: 0.8 } as LightDef,
  /** A lantern hung on a tree trunk (POW-M8-02). */
  hung: { radius: 52, color: 23, alpha: 0.8 } as LightDef,
  /**
   * The Whisperwood landmarks' night lights (POW-M8-02 part B), at px from the top left of each
   * landmark's sprite. The beacon's flame burns only once the Veiled Stag is resolved.
   */
  landmarks: {
    great_bole: [
      { x: 30, y: 55, radius: 34, color: 23, alpha: 0.8 },
      { x: 62, y: 31, radius: 34, color: 23, alpha: 0.8 },
      { x: 96, y: 65, radius: 34, color: 23, alpha: 0.8 },
      { x: 124, y: 21, radius: 34, color: 23, alpha: 0.8 },
      { x: 158, y: 53, radius: 34, color: 23, alpha: 0.8 },
      { x: 192, y: 37, radius: 34, color: 23, alpha: 0.8 },
    ],
    lookout_pine: [{ x: 21, y: 20, radius: 34, color: 23, alpha: 0.7 }],
    hollow_oak: [{ x: 57, y: 62, radius: 30, color: 26, alpha: 0.6 }],
    fog_ring: [{ x: 104, y: 128, radius: 90, color: 26, alpha: 0.45 }],
    glimmerpool_shine: [{ x: 48, y: 32, radius: 64, color: 15, alpha: 0.5 }],
    causeway_beacon: [{ x: 12, y: 7, radius: 70, color: 23, alpha: 0.9 }],
  } as Record<string, readonly (LightDef & { x: number; y: number })[]>,
} as const;

/**
 * How dark it must be for lights to show: the phase grade's alpha above this means the lights
 * are lit. Dawn and dusk show them faintly, in proportion.
 */
export const LIGHT_FROM_ALPHA = 0.2;

/**
 * Seasonal tile palettes (M6 and the region art read them): terrain ids by name map each palette
 * index to another for that season. Data only. An absent season or index is left as it is.
 */
export const SEASON_PALETTE: Readonly<Record<Season, Readonly<Record<number, number>>>> = {
  spring: {},
  summer: { 11: 10 },
  autumn: { 9: 21, 10: 22, 11: 23 },
  winter: { 9: 17, 10: 18, 11: 19 },
};

/** Crop calendar hooks (M6): which crops grow in which season. Data only. */
export const CROP_CALENDAR: Readonly<Record<Season, readonly string[]>> = {
  spring: ['crop.turnip', 'crop.pea'],
  summer: ['crop.corn', 'crop.tomato'],
  autumn: ['crop.pumpkin', 'crop.beet'],
  winter: ['crop.winter_kale'],
};
