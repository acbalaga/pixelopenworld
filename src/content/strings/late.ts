import type { Tallies } from '../completion/types';
import type { Look, RoomWords } from './looks';
import type { FarTexts } from '../world/unwritten/trails';
import type { SingularText } from './singulars';

/**
 * Long texts that come in just after the game has started (POW-M9-10 part C), so that a phone does not
 * wait for words nobody can have reached yet: `content/late` fills this table and `platform/lateText.ts`
 * fetches it. Until then a lookup finds nothing, and whoever shows the text shows none.
 */
export const LATE: {
  /** Boards and signs in dungeons, by fixture name. */
  signs: Readonly<Record<string, string>>;
  /** Hidden quests. Read only by `ui/menu/singularModel.ts`. */
  singulars: Readonly<Record<string, SingularText>>;
  worldFirst: string;
  /** What a Grandmaster is called, by the capstone's technique id. */
  titles: Readonly<Record<string, string>>;
  /** Old writing and where each piece stands. Read only by `ui/menu/loreModel.ts`, for pieces found. */
  lore: Readonly<Record<string, string>>;
  lorePlaces: Readonly<Record<string, string>>;
  /** What there is to read behind the shut doors (POW-M10-07), and in the last room. */
  looks: Readonly<Record<string, Look>>;
  rooms: RoomWords | null;
  /** Letters from Travelers, by template. Read only by `sim/chat/letters.ts` when one is opened. */
  letters: Readonly<Record<string, string>>;
  /** What every land has, for the Chronicle's tally (POW-M10-10). */
  tallies: Tallies | null;
  /** The Unwritten's handmade places and its trails (POW-M11-04). Read only by `ui/menu/farModel.ts`. */
  far: FarTexts | null;
} = {
  signs: {},
  singulars: {},
  worldFirst: '',
  titles: {},
  lore: {},
  lorePlaces: {},
  looks: {},
  rooms: null,
  letters: {},
  tallies: null,
  far: null,
};
