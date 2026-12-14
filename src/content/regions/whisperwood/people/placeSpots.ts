import type { PlaceSpot } from '../../../people/placeTypes';

/**
 * Where each named place stands in Whisperwood (POW-M8-03C), in region tiles. `rect` is the place;
 * `slots` are open tiles in it or just before its door, nearest the front first, at least two tiles
 * apart. Mossgate's rects are the parts of its stamp (`MOSSGATE_PARTS`) moved to the stamp's origin,
 * and a test holds them to that. The rest follow the camp stamps and the region spec. Every slot is
 * open ground in the baked map (a test bakes it and checks).
 */
export const PLACE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'mossgate.root_square': {
    rect: { x: 192, y: 192, w: 32, h: 32 },
    slots: [
      [204, 208],
      [204, 206],
      [202, 208],
      [206, 208],
      [204, 210],
    ],
  },
  'mossgate.burl_row': {
    rect: { x: 170, y: 177, w: 76, h: 3 },
    slots: [
      [208, 178],
      [206, 178],
      [210, 178],
      [208, 180],
      [206, 180],
    ],
  },
  'mossgate.smithy': {
    rect: { x: 172, y: 172, w: 10, h: 5 },
    slots: [
      [176, 178],
      [174, 178],
      [178, 178],
      [172, 178],
      [180, 178],
    ],
  },
  'mossgate.carpentry': {
    rect: { x: 183, y: 172, w: 10, h: 5 },
    slots: [
      [187, 178],
      [185, 178],
      [189, 178],
      [183, 178],
      [191, 178],
    ],
  },
  'mossgate.tinker_shed': {
    rect: { x: 194, y: 172, w: 10, h: 5 },
    slots: [
      [198, 178],
      [196, 178],
      [200, 178],
      [194, 178],
      [202, 178],
    ],
  },
  'mossgate.tailor': {
    rect: { x: 211, y: 172, w: 10, h: 5 },
    slots: [
      [215, 178],
      [213, 178],
      [217, 178],
      [211, 178],
      [219, 178],
    ],
  },
  'mossgate.apothecary': {
    rect: { x: 222, y: 172, w: 10, h: 5 },
    slots: [
      [226, 178],
      [224, 178],
      [228, 178],
      [222, 178],
      [230, 178],
    ],
  },
  'mossgate.rune_house': {
    rect: { x: 233, y: 172, w: 12, h: 5 },
    slots: [
      [238, 178],
      [236, 178],
      [240, 178],
      [234, 178],
      [242, 178],
    ],
  },
  'mossgate.inn': {
    rect: { x: 172, y: 211, w: 15, h: 5 },
    slots: [
      [179, 217],
      [177, 218],
      [181, 218],
      [175, 218],
      [183, 218],
    ],
  },
  'mossgate.osric_counter': {
    rect: { x: 212, y: 225, w: 9, h: 5 },
    slots: [
      [216, 231],
      [214, 231],
      [218, 231],
      [212, 231],
      [220, 231],
    ],
  },
  'mossgate.stalls': {
    rect: { x: 224, y: 227, w: 6, h: 1 },
    slots: [
      [226, 229],
      [226, 227],
      [224, 229],
      [228, 229],
      [223, 227],
    ],
  },
  'mossgate.home_1': {
    rect: { x: 173, y: 183, w: 8, h: 5 },
    slots: [
      [177, 189],
      [175, 189],
      [179, 189],
      [173, 189],
      [181, 189],
    ],
  },
  'mossgate.home_2': {
    rect: { x: 186, y: 183, w: 8, h: 5 },
    slots: [
      [190, 189],
      [188, 189],
      [192, 189],
      [186, 189],
      [194, 189],
    ],
  },
  'mossgate.home_3': {
    rect: { x: 222, y: 183, w: 8, h: 5 },
    slots: [
      [226, 189],
      [224, 189],
      [228, 189],
      [222, 189],
      [230, 189],
    ],
  },
  'mossgate.home_4': {
    rect: { x: 233, y: 183, w: 8, h: 5 },
    slots: [
      [237, 189],
      [235, 189],
      [239, 189],
      [233, 189],
      [241, 189],
    ],
  },
  'mossgate.home_5': {
    rect: { x: 174, y: 228, w: 8, h: 5 },
    slots: [
      [178, 234],
      [176, 234],
      [180, 234],
      [174, 234],
      [182, 234],
    ],
  },
  'mossgate.home_6': {
    rect: { x: 188, y: 228, w: 8, h: 5 },
    slots: [
      [192, 234],
      [190, 234],
      [194, 234],
      [188, 234],
      [196, 234],
    ],
  },
  'mossgate.home_7': {
    rect: { x: 212, y: 236, w: 8, h: 5 },
    slots: [
      [216, 242],
      [214, 242],
      [218, 242],
      [212, 242],
      [220, 242],
    ],
  },
  'mossgate.home_8': {
    rect: { x: 224, y: 236, w: 8, h: 5 },
    slots: [
      [228, 242],
      [226, 242],
      [230, 242],
      [224, 242],
      [232, 242],
    ],
  },
  'mossgate.crown': {
    rect: { x: 212, y: 201, w: 10, h: 4 },
    slots: [
      [217, 203],
      [217, 201],
      [215, 203],
      [219, 203],
      [217, 205],
    ],
  },
  'mossgate.east_arch': {
    rect: { x: 238, y: 204, w: 8, h: 8 },
    slots: [
      [242, 208],
      [242, 206],
      [240, 208],
      [244, 208],
      [242, 210],
    ],
  },
  'barkhollow.sawpit': {
    rect: { x: 66, y: 167, w: 8, h: 6 },
    slots: [
      [70, 172],
      [70, 170],
      [68, 172],
      [72, 172],
      [70, 174],
    ],
  },
  'barkhollow.range': {
    rect: { x: 62, y: 180, w: 8, h: 5 },
    slots: [
      [64, 182],
      [64, 180],
      [62, 182],
      [66, 182],
      [64, 184],
    ],
  },
  'barkhollow.bowyer_shed': {
    rect: { x: 88, y: 164, w: 8, h: 5 },
    slots: [
      [91, 170],
      [89, 170],
      [93, 170],
      [87, 170],
      [95, 170],
    ],
  },
  'glimmerpool.jetty': {
    rect: { x: 122, y: 121, w: 6, h: 9 },
    slots: [
      [125, 128],
      [125, 126],
      [123, 128],
      [127, 128],
      [125, 130],
    ],
  },
  'glimmerpool.hut': {
    rect: { x: 107, y: 123, w: 6, h: 4 },
    slots: [
      [110, 128],
      [108, 128],
      [112, 128],
      [106, 128],
    ],
  },
  'lodge.hall': {
    rect: { x: 104, y: 43, w: 22, h: 6 },
    slots: [
      [115, 50],
      [113, 50],
      [117, 50],
      [111, 50],
      [119, 50],
    ],
  },
  'lodge.pens': {
    rect: { x: 105, y: 54, w: 12, h: 7 },
    slots: [
      [110, 56],
      [110, 54],
      [108, 56],
      [112, 56],
      [111, 58],
    ],
  },
  'lodge.lookout': {
    rect: { x: 128, y: 49, w: 6, h: 3 },
    slots: [
      [131, 50],
      [129, 50],
      [133, 50],
      [131, 52],
      [129, 52],
    ],
  },
  'whisperwood.root_walk': {
    rect: { x: 193, y: 116, w: 7, h: 8 },
    slots: [
      [196, 120],
      [196, 118],
      [194, 120],
      [198, 120],
      [196, 122],
    ],
  },
  'whisperwood.hermit_stump': {
    rect: { x: 277, y: 77, w: 8, h: 8 },
    slots: [
      [281, 81],
      [281, 79],
      [279, 81],
      [283, 81],
      [281, 83],
    ],
  },
  'whisperwood.eaves': {
    rect: { x: 297, y: 173, w: 7, h: 7 },
    slots: [
      [300, 178],
      [300, 180],
      [299, 176],
      [301, 176],
      [298, 179],
    ],
  },
};
