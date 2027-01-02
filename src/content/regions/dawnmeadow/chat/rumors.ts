import type { Rumor } from '../../../chat/types';
import { MORE_RUMORS } from './rumorsMore';
import { PIT_RUMORS } from './rumorsPit';

/**
 * Hints and rumors Travelers repeat when asked (design/12 4.6). About one in four is wrong or half
 * right. A wrong one is plausible and harmless: a wrong time of day, a wrong ingredient, never a
 * trap that costs the player an item. None touches the hidden layer.
 */
const CORE: readonly Rumor[] = [
  {
    id: 'rumor.boar_stand',
    about: 'creature',
    text: 'a Bramble Boar shows a warning pose and a line on the ground first. step back and it lets it go',
    true: true,
  },
  {
    id: 'rumor.mossling_day',
    about: 'creature',
    text: 'mosslings are curious in daylight. they come to look. at night they guard their ground',
    true: true,
  },
  {
    id: 'rumor.mossling_always',
    about: 'creature',
    text: 'mosslings never fight back before noon, so go early',
    true: false,
  },
  {
    id: 'rumor.bread_brin',
    about: 'tip',
    text: 'Brin restocks at dawn, so the bread is freshest first thing',
    true: true,
  },
  {
    id: 'rumor.bread_noon',
    about: 'tip',
    text: 'Brin restocks at noon, so wait until lunch for the good stock',
    true: false,
  },
  {
    id: 'rumor.waystone_first',
    about: 'tip',
    text: 'touch a Waystone before you wander off. it is where you wake if you fall',
    true: true,
  },
  {
    id: 'rumor.inn_bed',
    about: 'tip',
    text: 'sleep in the inn bed and you wake there instead of at the last Waystone',
    true: true,
  },
  {
    id: 'rumor.rootway_gear',
    about: 'place',
    text: 'do not go into the Rootway bare. a tier 1 weapon, armor and a few dishes at least',
    true: true,
  },
  {
    id: 'rumor.rootway_sneak',
    about: 'place',
    text: 'right at the fork in the Rootway is the quiet way, if you can sneak past a boar',
    true: true,
  },
  {
    id: 'rumor.rootway_shortcut',
    about: 'place',
    text: 'the Rootway shortcut opens from either side, so you can skip the boss room',
    true: false,
  },
  {
    id: 'rumor.tea_herbs',
    about: 'recipe',
    text: 'herb tea is sunwort and dewmint together. nothing fancy',
    true: true,
  },
  {
    id: 'rumor.tea_berries',
    about: 'recipe',
    text: 'herb tea wants two red berries and a sunwort, i am pretty sure',
    true: false,
  },
  {
    id: 'rumor.ingot_coal',
    about: 'recipe',
    text: 'a copper ingot takes two ore and a lump of coal at the anvil',
    true: true,
  },
  {
    id: 'rumor.manual_shed',
    about: 'tip',
    text: 'the burnt-out shed and the guardhouse each have a manual if you look around',
    true: true,
  },
  {
    id: 'rumor.fish_dawn',
    about: 'tip',
    text: 'the fish bite best at dawn and dusk on the Reedmouth jetty',
    true: true,
  },
  {
    id: 'rumor.board_daily',
    about: 'tip',
    text: 'the request board posts new jobs every day, so check it each morning',
    true: true,
  },
];

/** How people live here, jobs or no jobs (POW-M12-25). */
const LIVING_RUMORS: readonly Rumor[] = [
  {
    id: 'rumor.no_hurry',
    about: 'tip',
    text: 'if you take a job and leave it, it waits. nobody comes looking for you',
    true: true,
  },
  {
    id: 'rumor.sales_renown',
    about: 'tip',
    text: 'sell enough in a land and people there start to know you. no errands needed',
    true: true,
  },
  {
    id: 'rumor.edda_field',
    about: 'tip',
    text: 'Edda rents out a field. i know someone who does nothing else, and they are very happy',
    true: true,
  },
  {
    id: 'rumor.pot_guess',
    about: 'recipe',
    text: 'nobody taught me half of what i cook. put things in the pot and see what it says',
    true: true,
  },
  {
    id: 'rumor.job_fine',
    about: 'tip',
    text: 'they fine you if you leave a job too long, so only take one at a time',
    true: false,
  },
];

/** The core rumors and the full set (POW-M5-15). */
export const RUMORS: readonly Rumor[] = [...CORE, ...MORE_RUMORS, ...LIVING_RUMORS, ...PIT_RUMORS];
