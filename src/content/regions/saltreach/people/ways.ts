import type { PlaceSpot } from '../../../people/placeTypes';

// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run `npm run crowd-ways` after the map changes.

/** Where Travelers stop out in the land, round a fire or a Waystone. */
export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'saltreach.weigh_house': {
    rect: { x: 95, y: 166, w: 7, h: 7 },
    focus: [98, 169],
    slots: [
      [98, 167],
      [96, 169],
      [100, 169],
      [98, 171],
      [96, 167],
      [100, 167],
    ],
  },
  'saltreach.cliff_camp': {
    rect: { x: 205, y: 32, w: 7, h: 7 },
    focus: [208, 35],
    slots: [
      [208, 33],
      [206, 35],
      [210, 35],
      [208, 37],
      [206, 33],
      [210, 33],
    ],
  },
  'saltreach.pan_road': {
    rect: { x: 107, y: 143, w: 7, h: 7 },
    slots: [
      [110, 144],
      [108, 146],
      [112, 146],
      [110, 148],
      [108, 144],
      [108, 148],
    ],
  },
  'saltreach.north_road': {
    rect: { x: 209, y: 72, w: 7, h: 7 },
    slots: [
      [212, 73],
      [210, 75],
      [214, 75],
      [212, 77],
      [210, 73],
      [214, 73],
    ],
  },
  'saltreach.brine_road': {
    rect: { x: 78, y: 127, w: 7, h: 7 },
    slots: [
      [81, 128],
      [79, 130],
      [83, 130],
      [81, 132],
      [79, 128],
      [79, 132],
    ],
  },
};

/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */
export const WAYS: readonly string[] = [
  'portbrine.shipwright portbrine.smithy 150,105 137,105',
  'brinefield.yard saltreach.brine_road 82,112 81,125 81,128',
  'gullrock.ledge saltreach.cliff_camp 234,47 220,47 213,47 209,37 209,33 208,33',
  'saltreach.pan_road saltreach.weigh_house 110,144 110,158 103,165 102,166 98,167',
  'saltreach.brine_road saltreach.pan_road 81,128 81,130 87,138 95,144 108,145 110,144',
  'saltreach.cliff_camp saltreach.north_road 208,33 209,34 212,45 212,59 209,59 206,62 206,64 207,69 207,72 212,73',
  'gullrock.ledge saltreach.north_road 234,47 220,47 211,52 207,62 206,62 206,68 207,68 207,72 212,73',
  'portbrine.harbor_square piers.quiet_hooks 194,136 208,136 221,137 222,150 224,152 238,152 247,152',
  'portbrine.harbor_square portbrine.shipwright 194,136 180,136 167,135 161,135 161,121 156,112 156,107 150,105',
  'portbrine.smithy saltreach.pan_road 137,105 131,109 131,123 129,135 129,143 120,148 110,147 110,144',
  'portbrine.shipwright saltreach.north_road 150,105 164,105 172,104 176,94 179,83 182,80 196,80 203,80 204,79 207,79 207,78 209,78 209,77 212,76 212,73',
  'portbrine.harbor_square saltreach.pan_road 194,136 180,136 170,140 156,140 143,141 134,143 123,146 111,148 110,147 110,144',
  'portbrine.harbor_square saltreach.north_road 194,136 208,136 214,129 220,121 220,107 224,97 224,93 218,93 217,92 214,85 212,73',
  'piers.quiet_hooks saltreach.north_road 247,152 233,152 223,148 223,134 223,120 223,106 224,95 224,93 219,93 219,89 215,88 215,85 214,85 212,73',
];
