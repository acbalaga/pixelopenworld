import type { PlaceSpot } from '../../../people/placeTypes';

// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run `npm run crowd-ways` after the map changes.

/** Where Travelers stop out in the land, round a fire or a Waystone. */
export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'ironvale.south_camp': {
    rect: { x: 142, y: 339, w: 7, h: 7 },
    focus: [145, 342],
    slots: [
      [143, 342],
      [147, 342],
      [145, 344],
      [146, 340],
      [147, 344],
      [148, 340],
    ],
  },
  'ironvale.pony_camp': {
    rect: { x: 205, y: 42, w: 7, h: 7 },
    focus: [208, 45],
    slots: [
      [208, 43],
      [206, 45],
      [210, 45],
      [208, 47],
      [206, 43],
      [210, 43],
    ],
  },
  'ironvale.far_camp': {
    rect: { x: 208, y: 363, w: 7, h: 7 },
    focus: [211, 366],
    slots: [
      [211, 364],
      [209, 366],
      [213, 366],
      [211, 368],
      [209, 364],
      [213, 364],
    ],
  },
  'ironvale.cart_road': {
    rect: { x: 105, y: 147, w: 7, h: 7 },
    slots: [
      [108, 148],
      [106, 150],
      [110, 150],
      [108, 152],
      [106, 148],
      [110, 148],
    ],
  },
};

/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */
export const WAYS: readonly string[] = [
  'oathhold.hall oathhold.yard 299,46 293,53 290,57',
  'copperbottom.canteen copperbottom.yard 105,205 100,208 97,208',
  'fells.pony_pens oathhold.yard 268,56 278,52 290,52 290,57',
  'ironvale.cart_road quarry.cut 108,148 108,134 108,120 113,113',
  'cinderwell.bathhouse cinderwell.smelters 291,107 292,112 292,114 296,123 296,128 289,128',
  'copperbottom.canteen ironvale.cart_road 105,205 101,204 101,193 107,189 109,177 109,163 109,149 108,148',
  'anvilrest.stamp_square ironvale.cart_road 166,176 152,176 138,176 124,176 116,182 110,177 110,163 108,151 108,148',
  'anvilrest.stamp_square copperbottom.canteen 166,176 152,176 138,176 124,176 116,182 107,187 107,190 101,198 101,204 105,205',
  'fells.pony_pens ironvale.pony_camp 268,56 257,59 246,62 235,65 225,69 213,71 210,68 210,54 209,50 209,43 208,43',
  'anvilrest.stamp_square cinderwell.smelters 166,176 180,176 194,176 208,176 222,176 236,176 250,176 264,176 270,172 270,158 274,148 281,141 289,135 289,128',
  'ironvale.far_camp ironvale.south_camp 211,364 208,353 207,340 205,328 201,318 197,308 186,307 174,309 164,313 158,321 152,329 147,338 146,341 143,341 143,342',
  'anvilrest.stamp_square ironvale.pony_camp 166,176 173,171 174,169 174,155 174,141 174,127 176,117 179,106 185,98 188,87 194,79 197,68 197,54 205,48 207,43 208,43',
  'anvilrest.stamp_square fells.pony_pens 166,176 173,171 174,169 174,155 174,141 174,127 176,117 179,106 185,98 188,87 194,79 204,75 215,72 225,68 238,67 248,63 259,60 268,56',
  'anvilrest.stamp_square ironvale.far_camp 166,176 173,183 174,196 174,210 175,223 176,234 178,246 180,258 182,270 186,280 190,290 195,299 198,310 201,321 204,332 206,344 208,356 211,364',
  'anvilrest.stamp_square ironvale.south_camp 166,176 173,183 174,196 174,210 175,223 176,234 178,246 180,258 182,270 186,280 190,290 194,300 187,307 176,310 164,312 159,320 153,328 147,336 146,341 143,341 143,342',
];
