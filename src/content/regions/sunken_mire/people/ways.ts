import type { PlaceSpot } from '../../../people/placeTypes';

// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run `npm run crowd-ways` after the map changes.

/** Where Travelers stop out in the land, round a fire or a Waystone. */
export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'sunken_mire.east_camp': {
    rect: { x: 326, y: 262, w: 7, h: 7 },
    focus: [329, 265],
    slots: [
      [329, 263],
      [327, 265],
      [331, 265],
      [329, 267],
      [327, 263],
      [331, 263],
    ],
  },
  'sunken_mire.reed_camp': {
    rect: { x: 367, y: 108, w: 7, h: 7 },
    focus: [370, 111],
    slots: [
      [370, 109],
      [368, 111],
      [372, 111],
      [368, 109],
      [372, 109],
      [372, 113],
    ],
  },
  'sunken_mire.duckwalk_camp': {
    rect: { x: 266, y: 82, w: 7, h: 7 },
    focus: [269, 85],
    slots: [
      [269, 83],
      [267, 85],
      [271, 85],
      [269, 87],
      [267, 83],
      [271, 83],
    ],
  },
  'sunken_mire.peat_road': {
    rect: { x: 97, y: 173, w: 7, h: 7 },
    slots: [
      [100, 174],
      [98, 176],
      [102, 176],
      [100, 178],
      [98, 174],
      [102, 174],
    ],
  },
};

/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */
export const WAYS: readonly string[] = [
  'halfway.deck halfway.hall 236,306 238,304',
  'lowlight.boards lowlight.jetty 270,237 270,244 272,245',
  'peatcut.kiln peatcut.stacks 46,174 44,180',
  'peatcut.kiln sunken_mire.peat_road 46,174 60,174 73,175 84,178 97,179 100,174',
  'lowlight.boards sunken_mire.east_camp 270,237 284,237 294,241 303,246 311,252 319,258 324,262 329,262 329,263',
  'stiltwater.lamp_deck sunken_mire.peat_road 172,173 158,173 157,174 143,174 129,174 115,174 103,176 100,175 100,174',
  'halfway.deck lowlight.boards 236,306 234,304 231,303 231,295 237,294 238,294 239,284 240,271 241,258 238,247 244,239 257,238 260,239 268,239 270,237',
  'stiltwater.lamp_deck weir.steps 172,173 174,163 174,149 174,135 174,121 175,109 176,99 177,86 177,72 176,59 177,46 177,44',
  'stiltwater.lamp_deck lowlight.boards 172,173 174,185 174,199 174,213 174,227 178,237 192,237 206,237 220,237 234,237 248,237 261,237 261,238 264,238 264,237 270,237',
  'sunken_mire.duckwalk_camp sunken_mire.reed_camp 269,83 270,84 274,94 276,104 279,109 292,110 306,110 315,111 329,111 343,111 357,111 370,110 370,109',
  'stiltwater.lamp_deck halfway.deck 172,173 174,185 174,199 174,213 174,227 178,237 192,237 206,237 220,237 234,237 238,244 239,257 241,269 240,282 238,294 231,294 231,303 235,304 236,306',
  'stiltwater.lamp_deck sunken_mire.reed_camp 172,173 174,163 174,149 174,135 174,121 182,117 196,117 210,117 224,117 238,117 250,115 262,113 274,111 288,111 302,111 316,111 330,111 344,111 358,111 370,109',
  'stiltwater.lamp_deck sunken_mire.duckwalk_camp 172,173 174,163 174,149 174,135 174,121 182,117 196,117 210,117 224,117 238,117 250,115 262,113 269,109 270,97 271,96 270,83 269,83',
  'sunken_mire.reed_camp weir.steps 370,109 356,109 343,110 330,111 316,111 302,111 288,111 274,111 262,113 249,114 236,115 222,115 208,115 198,116 184,116 175,114 175,106 176,100 177,87 177,73 177,59 176,46 177,44',
  'sunken_mire.duckwalk_camp weir.steps 269,83 270,84 271,96 270,97 269,110 257,112 245,114 232,115 218,115 205,116 191,116 178,115 176,105 177,92 177,78 177,64 176,51 177,44',
  'last_posts.planks peatcut.kiln 56,339 53,336 53,322 53,311 54,298 53,286 53,279 58,270 60,258 64,248 64,234 66,222 66,208 66,194 66,180 57,175 47,174 46,174',
  'last_posts.planks lowlight.boards 56,339 60,336 61,336 61,328 66,319 73,312 87,312 95,306 105,302 111,294 119,288 127,282 140,281 147,274 155,268 159,267 163,257 163,243 171,237 185,237 199,237 213,237 227,237 241,237 255,237 262,236 263,236 264,237 270,237',
];
