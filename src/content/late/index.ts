import { LETTERS } from '../chat/letters';
import { addDialogueStrings } from '../strings/dialogue';
import { DUNGEON_SIGNS } from '../strings/dungeonSigns';
import { LATE } from '../strings/late';
import { GUEST_BOOK, KEEPER, LOOKS, PILLAR_TEXT } from '../strings/looks';
import { LORE_PLACE, LORE_TEXT } from '../strings/lore';
import { SINGULAR_TEXT, WORLD_FIRST_LINE } from '../strings/singulars';
import { addTrialStrings } from '../strings/skills';
import { addTechniqueStrings } from '../strings/techniques';
import { GRANDMASTER_TITLES, TECHNIQUE_100_STRINGS } from '../strings/techniques100';
import { TRIAL_TEXT } from '../strings/trials';
import { FAR_TEXTS } from '../world/unwritten/farTexts';
import { TALLIES } from './lands';

/**
 * The late text (POW-M9-10 part C), a chunk of its own. Only `platform/lateText.ts` imports this in the
 * game, and only with a dynamic `import()`; anything here that the start path also imported would be back
 * on it. Tests and tools bring it in with the region packs.
 */
export function bringLateText(): void {
  addTrialStrings(TRIAL_TEXT);
  addDialogueStrings(TRIAL_TEXT);
  addTechniqueStrings(TECHNIQUE_100_STRINGS);
  LATE.signs = DUNGEON_SIGNS;
  LATE.singulars = SINGULAR_TEXT;
  LATE.worldFirst = WORLD_FIRST_LINE;
  LATE.titles = GRANDMASTER_TITLES;
  LATE.lore = LORE_TEXT;
  LATE.lorePlaces = LORE_PLACE;
  LATE.looks = LOOKS;
  LATE.letters = Object.fromEntries(LETTERS.map((l) => [l.id, l.text]));
  LATE.tallies = TALLIES;
  LATE.far = FAR_TEXTS;
  LATE.rooms = { book: GUEST_BOOK, pillar: PILLAR_TEXT, keeper: KEEPER };
}
