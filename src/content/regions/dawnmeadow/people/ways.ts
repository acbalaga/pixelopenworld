import type { PlaceSpot } from '../../../people/placeTypes';

// Written by tools/crowd-ways (POW-M12-16) from the baked map. Run `npm run crowd-ways` after the map changes.

/** Where Travelers stop out in the land, round a fire or a Waystone. */
export const WAYSIDE_SPOTS: Readonly<Record<string, PlaceSpot>> = {
  'wayside.cairn_camp': {
    rect: { x: 41, y: 106, w: 7, h: 7 },
    focus: [44, 109],
    slots: [
      [46, 109],
      [44, 111],
      [46, 111],
      [47, 110],
      [43, 112],
      [45, 112],
    ],
  },
  'wayside.south_camp': {
    rect: { x: 137, y: 232, w: 7, h: 7 },
    focus: [140, 235],
    slots: [
      [140, 233],
      [138, 235],
      [142, 235],
      [140, 237],
      [138, 233],
      [142, 233],
    ],
  },
  'wayside.coast_camp': {
    rect: { x: 147, y: 302, w: 7, h: 7 },
    focus: [150, 305],
    slots: [
      [150, 303],
      [148, 305],
      [152, 305],
      [150, 307],
      [148, 303],
      [152, 303],
    ],
  },
  'wayside.quarry_camp': {
    rect: { x: 177, y: 97, w: 7, h: 7 },
    focus: [180, 100],
    slots: [
      [180, 98],
      [178, 100],
      [182, 100],
      [180, 102],
      [178, 98],
      [182, 98],
    ],
  },
};

/** The ways between the crowd's places: the two it joins, then its bends, a straight open walk apart. */
export const WAYS: readonly string[] = [
  'stonecrop.quarry wayside.quarry_camp 181,46 183,51 183,65 182,70 182,84 182,89 180,98',
  'hearthford.square wayside.woods_camp 192,193 178,193 164,193 151,192 137,192 127,188 127,177',
  'hearthford.square wayside.quarry_camp 192,193 192,179 192,165 192,151 192,137 193,124 193,110 192,102 182,100 180,98',
  'wayside.south_camp wayside.woods_camp 140,233 140,219 140,205 139,199 133,191 127,183 127,177',
  'hearthford.square wayside.south_camp 192,193 178,193 164,193 151,192 141,196 141,210 141,224 140,233',
  'cairnmoor.well wayside.quarry_camp 12,86 26,86 40,86 54,86 68,86 81,87 88,88 102,88 105,89 118,90 131,91 145,91 151,91 152,92 166,92 176,94 180,98',
  'wayside.coast_camp wayside.south_camp 150,303 150,289 150,275 150,274 149,274 147,264 146,264 143,253 141,241 141,233 140,233',
  'cairnmoor.well wayside.cairn_camp 12,86 15,92 15,97 20,99 24,109 26,111 32,112 35,115 41,115 41,120 45,120 45,121 47,121 47,115 46,109',
  'wayside.cairn_camp wayside.woods_camp 46,109 48,121 50,133 50,144 49,147 49,159 59,161 69,165 79,168 89,172 99,176 109,180 120,177 127,177',
  'hearthford.square millbrook.fields 192,193 206,193 220,193 234,193 241,191 247,183 251,173 255,172 260,163 265,154 270,145 272,133 280,127 289,123 289,116 293,114 293,105',
  'hearthford.square reedmouth.jetty 192,193 206,193 220,193 234,193 243,192 255,194 257,196 259,196 259,197 272,198 276,208 280,218 285,227 289,237 297,243 307,243 308,246 308,248',
  'hearthford.square wayside.coast_camp 192,193 192,207 192,221 192,235 191,248 191,262 191,276 190,289 181,292 167,292 157,296 150,303',
  'millbrook.fields reedmouth.jetty 293,105 293,115 289,117 289,125 278,125 273,134 269,144 265,154 264,165 267,176 269,188 272,198 276,208 281,217 285,227 289,237 297,243 308,243 308,248',
];
