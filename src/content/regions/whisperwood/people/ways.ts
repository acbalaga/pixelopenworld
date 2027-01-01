import type { PlaceSpot } from '../../../people/placeTypes';

// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run `npm run crowd-ways` after the map changes.

/** Where Travelers stop out in the land, round a fire or a Waystone. */
export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'whisperwood.west_camp': {
    rect: { x: 41, y: 287, w: 7, h: 7 },
    focus: [44, 290],
    slots: [
      [42, 290],
      [46, 290],
      [41, 291],
      [47, 291],
      [42, 289],
      [42, 291],
    ],
  },
  'whisperwood.sinks_camp': {
    rect: { x: 75, y: 291, w: 7, h: 7 },
    focus: [78, 294],
    slots: [
      [78, 292],
      [76, 294],
      [80, 294],
      [77, 296],
      [79, 296],
      [76, 292],
    ],
  },
  'whisperwood.north_camp': {
    rect: { x: 346, y: 108, w: 7, h: 7 },
    focus: [349, 111],
    slots: [
      [347, 111],
      [351, 111],
      [349, 113],
      [351, 109],
      [347, 113],
      [351, 113],
    ],
  },
  'whisperwood.fog_ring': {
    rect: { x: 275, y: 45, w: 7, h: 7 },
    focus: [278, 48],
    slots: [
      [278, 46],
      [276, 48],
      [280, 48],
      [278, 50],
      [276, 46],
      [280, 46],
    ],
  },
};

/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */
export const WAYS: readonly string[] = [
  'lodge.hall lodge.lookout 115,50 129,50 131,50',
  'barkhollow.range barkhollow.sawpit 64,182 70,174 70,172',
  'whisperwood.sinks_camp whisperwood.west_camp 78,292 68,294 64,295 53,293 46,290 45,289 43,289 42,290',
  'mossgate.root_square whisperwood.root_walk 204,208 205,195 206,182 206,168 207,155 206,147 204,147 200,137 200,131 196,121 196,120',
  'whisperwood.eaves whisperwood.north_camp 300,178 308,172 313,163 320,156 326,148 332,141 336,132 341,123 345,114 347,111',
  'mossgate.root_square whisperwood.eaves 204,208 218,208 232,208 246,208 259,207 268,202 276,196 285,191 294,186 300,178',
  'lodge.lookout whisperwood.root_walk 131,50 141,54 147,62 150,73 155,82 160,91 169,96 176,103 183,110 192,115 196,120',
  'barkhollow.sawpit glimmerpool.jetty 70,172 77,168 81,167 81,165 88,158 97,153 106,148 111,139 115,129 125,128',
  'glimmerpool.jetty whisperwood.root_walk 125,128 135,130 145,130 151,125 154,114 157,103 160,93 170,97 176,105 185,110 192,117 196,120',
  'glimmerpool.jetty lodge.lookout 125,128 135,130 145,130 151,125 154,114 157,103 159,91 155,81 151,71 147,62 142,53 140,53 131,50',
  'mossgate.root_square barkhollow.range 204,208 190,208 176,208 162,208 150,206 140,202 130,198 122,192 113,187 105,181 91,181 77,181 64,181 64,182',
  'barkhollow.range whisperwood.sinks_camp 64,182 77,183 79,188 80,201 81,214 82,227 83,240 87,250 88,251 91,262 93,274 94,275 97,286 97,298 91,298 91,297 80,294 78,292',
  'whisperwood.fog_ring whisperwood.north_camp 278,46 288,47 288,48 297,49 297,52 298,52 299,58 305,60 305,62 306,62 306,73 307,73 307,78 309,78 311,90 311,97 314,108 319,117 328,122 341,122 346,113 347,111',
  'whisperwood.fog_ring whisperwood.root_walk 278,46 266,48 261,51 256,52 254,54 248,54 248,55 247,55 246,60 243,61 242,66 238,67 237,73 235,73 235,74 233,74 233,76 225,78 224,88 224,91 223,91 221,98 221,100 216,100 215,101 210,101 209,102 208,106 202,113 200,114 196,120',
  'lodge.lookout whisperwood.fog_ring 131,50 141,53 154,54 168,54 171,54 172,53 183,53 183,52 185,52 186,51 200,51 214,51 227,50 233,49 239,49 239,50 241,50 241,49 243,49 243,50 256,50 256,51 260,51 272,49 277,47 278,46',
];
