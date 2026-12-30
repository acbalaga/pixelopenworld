import type { BeyondId, CategoryId } from '../../sim/completion';
import { UI_STRINGS } from './ui';

/** The Chronicle's tally (POW-M10-10). It counts, and never names what was not found. */
export const TALLY_S = {
  whole: '{n}% of the tally',
  hint: 'Ten things, each counting the same. Tap one to see it land by land.',
  full: 'All of it. Nobody asked this of you.',
  of: '{have} of {total}',
  unknownLand: 'A land you have not walked',
  elsewhere: 'Elsewhere',
  nothingYet: 'Nothing yet',
  beyond: UI_STRINGS.bestiary.beyond,
  beyondHint: 'Nobody has to do these.',
  star: '\u2605 {n}',
  names: {
    map: 'Map',
    waystones: 'Waystones',
    dungeons: 'Dungeons',
    bestiary: 'Creatures',
    skills: 'Skills',
    crafting: 'Things',
    requests: 'Requests',
    people: 'People',
    paths: 'Paths',
    lore: 'Old writing',
  } satisfies Record<CategoryId, string>,
  what: {
    map: 'Each stretch of land you have set foot near.',
    waystones: 'Each Waystone you have touched.',
    dungeons: 'Each dungeon, once its keeper is beaten and every chest in it is open.',
    bestiary: 'Each kind of creature and each great foe, beaten or befriended.',
    skills: 'Each skill at 75 or more.',
    crafting: 'Each thing you have made, found, bought or been given at least once.',
    requests: 'Each request, and each Thread followed to its end.',
    people: 'Each person who holds you at three hearts, and each guild hall you have been to.',
    paths: 'Each Path you have earned.',
    lore: 'Each piece you have found.',
  } satisfies Record<CategoryId, string>,
  beyondNames: {
    grandmaster: 'Skills at 100',
    hiddenPaths: 'Paths nobody told you of',
    forms: 'Other shapes',
    singulars: 'Things only you did',
    legends: 'Fish with a name',
    first: 'Boards you lead',
  } satisfies Record<BeyondId, string>,
} as const;
