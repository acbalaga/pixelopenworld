import {
  ACCESSORY_IDS,
  BODY_TYPES,
  BOTTOM_STYLES,
  BROW_COUNT,
  CLOTH_COLORS,
  EYE_COUNT,
  FACIALS,
  HAIR_COLORS,
  HAIR_STYLES,
  HEIGHTS,
  MAIN_HANDS,
  MARK_COUNT,
  MOUTH_COUNT,
  OFF_HANDS,
  SKIN_TONES,
  TOP_STYLES,
} from '../content/dolls/parts';
import type { SavePlain } from './types';

/**
 * What a file must hold for the game to start on it (POW-M12-13). The integrity check flags a save
 * whose numbers are wrong and lets it play. These are the parts the title and the start read before
 * there is a game to recover in: a wrong one here would shut the player out of the game for good, so
 * the file is refused while the save they have is still in place.
 */

const oneOf =
  (list: readonly string[]) =>
  (v: unknown): boolean =>
    typeof v === 'string' && list.includes(v);
const keyOf = (table: object) => oneOf(Object.keys(table));
const under =
  (count: number) =>
  (v: unknown): boolean =>
    Number.isInteger(v) && (v as number) >= 0 && (v as number) < count;
const cloth = keyOf(CLOTH_COLORS);

/** Every part a look must have. */
const LOOK: Readonly<Record<string, (v: unknown) => boolean>> = {
  body: oneOf(BODY_TYPES),
  skin: keyOf(SKIN_TONES),
  hair: oneOf(HAIR_STYLES),
  hairColor: keyOf(HAIR_COLORS),
  top: oneOf(TOP_STYLES),
  topColor: cloth,
  bottom: oneOf(BOTTOM_STYLES),
  bottomColor: cloth,
  mainHand: oneOf(MAIN_HANDS),
  offHand: oneOf(OFF_HANDS),
};

/** The parts a look may go without (`normalizeDoll` fills them in). */
const LOOK_EXTRAS: typeof LOOK = {
  height: oneOf(HEIGHTS),
  eyes: under(EYE_COUNT),
  brows: under(BROW_COUNT),
  mouth: under(MOUTH_COUNT),
  mark: under(MARK_COUNT),
  markColor: cloth,
  hairStyle2Color: keyOf(HAIR_COLORS),
  facial: oneOf(FACIALS),
  accessory: oneOf(ACCESSORY_IDS),
  ownColors: (v) => Array.isArray(v) && v.length === 2 && v.every(cloth),
};

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const finite = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v);

/** Why the game could not start on this save, or null if it can. Takes a migrated save. */
export function unplayable(plain: SavePlain): string | null {
  const look: unknown = plain.look;
  if (!isObject(look)) return 'no look';
  for (const [part, ok] of Object.entries(LOOK)) if (!ok(look[part])) return `look: ${part}`;
  for (const [part, ok] of Object.entries(LOOK_EXTRAS))
    if (look[part] !== undefined && look[part] !== null && !ok(look[part])) return `look: ${part}`;
  if (!finite(plain.playSeconds) || !finite(plain.createdAt) || !finite(plain.startedAt))
    return 'dates';
  const time: unknown = plain.time;
  if (!isObject(time)) return 'no clock';
  for (const k of ['epoch', 'lastTrustedNow', 'offset', 'accrualUsedMs'])
    if (!finite(time[k])) return `clock: ${k}`;
  const trust: unknown = plain.trust;
  if (trust !== undefined && !(isObject(trust) && Array.isArray(trust.reasons))) return 'trust';
  return null;
}
