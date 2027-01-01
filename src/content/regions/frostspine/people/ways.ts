import type { PlaceSpot } from '../../../people/placeTypes';

// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run `npm run crowd-ways` after the map changes.

/** Where Travelers stop out in the land, round a fire or a Waystone. */
export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'frostspine.valley_hut': {
    rect: { x: 334, y: 272, w: 7, h: 7 },
    focus: [337, 275],
    slots: [
      [337, 273],
      [335, 275],
      [339, 275],
      [337, 277],
      [335, 273],
      [339, 273],
    ],
  },
  'frostspine.west_hut': {
    rect: { x: 72, y: 358, w: 7, h: 7 },
    focus: [75, 361],
    slots: [
      [75, 359],
      [73, 361],
      [77, 361],
      [75, 363],
      [73, 359],
      [77, 359],
    ],
  },
  'frostspine.lantern_hut': {
    rect: { x: 82, y: 137, w: 7, h: 7 },
    focus: [85, 140],
    slots: [
      [83, 140],
      [87, 140],
      [85, 142],
      [83, 142],
      [87, 142],
      [82, 139],
    ],
  },
  'frostspine.pasture_hut': {
    rect: { x: 238, y: 337, w: 7, h: 7 },
    focus: [241, 340],
    slots: [
      [239, 340],
      [243, 340],
      [241, 342],
      [239, 342],
      [243, 342],
      [244, 338],
    ],
  },
  'frostspine.bell_hut': {
    rect: { x: 302, y: 137, w: 7, h: 7 },
    focus: [305, 140],
    slots: [
      [303, 140],
      [307, 140],
      [305, 142],
      [303, 142],
      [307, 142],
      [308, 138],
    ],
  },
};

/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */
export const WAYS: readonly string[] = [
  'base_camp.flagpole base_camp.hall 175,305 170,300',
  'bell_court.hall bell_court.yard 335,172 338,173 338,178',
  'snowline.fire snowline.pens 111,332 117,334 121,334',
  'frostspine.west_hut snowline.fire 75,359 82,360 93,357 101,352 110,347 110,333 111,332',
  'highhearth.hearth_court base_camp.hall 210,203 210,217 209,230 209,244 208,257 208,271 206,283 203,294 196,300 182,300 170,300',
  'bell_court.hall frostspine.bell_hut 335,172 323,172 323,175 312,178 303,177 303,163 302,152 303,140',
  'base_camp.hall snowline.fire 170,300 157,301 143,301 141,313 137,323 131,329 126,329 116,330 111,332',
  'frostspine.lantern_hut pass.gate 83,140 78,149 78,163 77,170 72,179 58,179 44,179 31,178 18,177 14,174',
  'base_camp.flagpole frostspine.pasture_hut 175,305 177,303 186,303 198,301 202,310 205,321 205,335 216,338 230,338 233,338 237,339 238,339 239,340',
  'highhearth.hearth_court bell_court.hall 210,203 222,205 235,206 249,206 263,206 277,206 286,201 292,193 298,185 308,181 318,177 328,173 335,172',
  'highhearth.hearth_court frostspine.bell_hut 210,203 222,205 235,206 249,206 263,206 277,206 286,201 292,193 298,185 301,174 301,160 302,152 303,140',
  'highhearth.hearth_court pass.gate 210,203 197,204 185,206 171,206 157,206 144,205 138,197 132,189 123,184 110,183 97,182 84,181 71,180 57,180 44,179 31,178 17,178 14,174',
  'highhearth.hearth_court frostspine.pasture_hut 210,203 210,217 209,230 209,244 208,257 208,271 206,283 203,294 202,307 205,318 206,331 213,338 227,338 233,338 237,339 239,339 239,340',
  'highhearth.hearth_court frostspine.lantern_hut 210,203 197,204 185,206 171,206 157,206 144,205 138,197 132,189 123,184 110,183 97,182 85,180 77,174 77,160 78,147 83,140',
  'glacier.front pass.gate 79,239 65,239 59,240 48,237 45,228 43,224 43,221 41,209 41,198 42,197 41,184 38,178 24,178 14,174',
  'base_camp.hall glacier.front 170,300 156,300 144,298 145,285 145,277 132,278 119,279 105,279 93,281 93,280 80,279 79,266 79,252 79,239',
  'glacier.front snowline.fire 79,239 79,253 79,267 81,279 93,280 93,281 106,280 110,290 111,299 111,313 111,327 111,332',
  'bell_court.hall frostspine.valley_hut 335,172 323,172 323,175 316,182 316,196 317,202 317,216 314,227 312,231 312,239 321,244 328,251 334,259 334,260 336,260 337,273',
  'frostspine.pasture_hut frostspine.valley_hut 239,340 239,339 252,339 254,338 268,338 279,335 284,326 285,322 285,308 290,299 301,297 308,297 313,288 325,286 336,283 338,276 338,274 337,273',
  'frostspine.valley_hut snowline.pens 337,273 323,273 309,273 295,273 281,273 267,273 263,263 256,264 242,264 235,264 235,265 228,266 227,267 213,267 209,267 204,276 190,276 176,276 162,276 149,277 145,281 144,294 142,306 141,319 134,326 131,329 122,329 116,330 116,334 121,334',
];
