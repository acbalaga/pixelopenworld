import type { PoiDef } from '../../../pois/types';

/** A point of interest, standing on the land at its tile. */
const poi = (id: string, kind: PoiDef['kind'], x: number, y: number): PoiDef => ({
  id: `poi.${id}`,
  kind,
  region: 'ironvale',
  x,
  y,
  estMinutes: 4,
});

/**
 * Ironvale's thirty points of interest (POW-M8-08 part C2, regions/04 section 12), one a land chunk
 * that had no discoverable, each near the middle of its chunk and clear of the rail corridors, the
 * Emberrun and the stamps of settlements and shafts. Their puzzles' pieces and the hermits' talk
 * come with the secrets and POW-M8-10.
 */
export const IRONVALE_POIS: readonly PoiDef[] = [
  // Shrines. The miners' shrine is Stone, the spring altar Tide, the furnace idol Ember.
  poi('miners_shrine', 'shrine', 84, 152),
  poi('spring_altar', 'shrine', 232, 108),
  poi('furnace_idol', 'shrine', 338, 124),
  poi('fells_cairn', 'shrine', 240, 80),
  poi('gate_shrine', 'shrine', 176, 48),
  poi('fells_rune_stone', 'shrine', 112, 48),
  // Vistas.
  poi('oathhold_wall', 'vista', 336, 80),
  poi('quarry_crane', 'vista', 112, 80),
  poi('switch_tower_top', 'vista', 244, 148),
  poi('gorge_rim', 'vista', 48, 240),
  poi('ashhawk_spire', 'vista', 80, 108),
  poi('pass_shelter_view', 'vista', 212, 84),
  // Wrecks.
  poi('derailed_ore_train', 'wreck', 176, 230),
  poi('burnt_winding_house', 'wreck', 152, 116),
  poi('collapsed_crane', 'wreck', 72, 88),
  poi('frozen_supply_cart', 'wreck', 176, 80),
  // Hermits. The lost Traveler's camp is a camp with nobody in it till POW-M8-10.
  poi('retired_engineer', 'hermit', 208, 112),
  poi('emberrun_prospector', 'hermit', 80, 228),
  poi('bear_keeper', 'hermit', 336, 208),
  poi('iv_lost_camp', 'hermit', 208, 304),
  // Puzzles.
  poi('counterweight_lift', 'puzzle', 104, 172),
  poi('gear_door', 'puzzle', 84, 44),
  poi('rail_turntable', 'puzzle', 228, 232),
  poi('ore_scale', 'puzzle', 48, 144),
  poi('canteen_bells', 'puzzle', 106, 250),
  poi('steam_organ', 'puzzle', 344, 152),
  // Oddities.
  poi('midnight_cart', 'oddity', 208, 230),
  poi('face_vein', 'oddity', 48, 172),
  poi('warm_forge', 'oddity', 304, 240),
  poi('handleless_door', 'oddity', 80, 264),
];
