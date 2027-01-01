/**
 * The waysides (POW-M12-16): rest points and Waystones out in each land where Travelers stop, by the
 * tile their fire or stone stands on. `npm run crowd-ways` finds open ground round each and writes it,
 * with the ways between a land's places, to `src/content/regions/<land>/people/ways.ts`.
 *
 * Only ground anyone can walk to, and never a place that is there to be found.
 */
export const SITES: Readonly<Record<string, Readonly<Record<string, readonly [number, number]>>>> =
  {
    dawnmeadow: {
      'wayside.cairn_camp': [44, 109],
      'wayside.south_camp': [140, 235],
      'wayside.coast_camp': [150, 305],
      'wayside.quarry_camp': [180, 100],
    },
    whisperwood: {
      'whisperwood.west_camp': [44, 290],
      'whisperwood.sinks_camp': [78, 294],
      'whisperwood.north_camp': [349, 111],
      'whisperwood.fog_ring': [278, 48],
    },
    saltreach: {
      'saltreach.weigh_house': [98, 169],
      'saltreach.cliff_camp': [208, 35],
      // No fire at these three: a wide place on the road.
      'saltreach.pan_road': [110, 146],
      'saltreach.north_road': [212, 75],
      'saltreach.brine_road': [81, 130],
    },
    ironvale: {
      'ironvale.south_camp': [145, 342],
      'ironvale.pony_camp': [208, 45],
      'ironvale.far_camp': [211, 366],
      // No fire here: a wide place on the cart road.
      'ironvale.cart_road': [108, 150],
    },
    sunken_mire: {
      'sunken_mire.east_camp': [329, 265],
      'sunken_mire.reed_camp': [370, 111],
      'sunken_mire.duckwalk_camp': [269, 85],
      // No fire here: a wide place on the boards.
      'sunken_mire.peat_road': [100, 176],
    },
    frostspine: {
      'frostspine.valley_hut': [337, 275],
      'frostspine.west_hut': [75, 361],
      'frostspine.lantern_hut': [85, 140],
      'frostspine.pasture_hut': [241, 340],
      'frostspine.bell_hut': [305, 140],
    },
    glass_desert: {
      'glass_desert.pan_camp': [55, 179],
      'glass_desert.west_well': [105, 276],
      'glass_desert.south_well': [169, 338],
      'glass_desert.gate_well': [201, 116],
      'glass_desert.drove_camp': [228, 265],
      'glass_desert.flats_camp': [304, 136],
    },
    crown: {
      'crown.lower_camp': [47, 275],
      'crown.wood_camp': [345, 179],
      'crown.south_camp': [362, 340],
      'crown.east_gate': [361, 139],
      'crown.courts_camp': [213, 344],
    },
  };
