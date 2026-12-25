import type { GuildDef } from './types';

/**
 * The twelve guilds (design/12 section 7). In M5 every guild exists, recruits and chats. Only
 * Lantern Players and Hearth and Home get halls in Hearthford (M5-08 builds them), so `hall` is
 * null here and the guilds meet in the Hearthford inn's back room until then. Ids are saved, so
 * the order never changes.
 */
export const GUILDS: readonly GuildDef[] = [
  {
    id: 1,
    name: 'Iron Oath',
    culture: 'Hardcore raiders. Schedules, roles, kill counts.',
    tone: 'terse, strategic, "o7"',
    home: 4,
    // The hall at Oathhold (POW-M8-08 part C1).
    hall: 'oathhold.hall',
    joinsBy: 'Any Arms skill 30 and Renown',
    voices: ['terse', 'veteran', 'shouty'],
  },
  {
    id: 2,
    name: 'The Brass Union',
    culture: 'Crafting union. Quality standards, apprentices.',
    tone: 'nerdy, proud, shop talk',
    home: 4,
    // The hall on Forge Street, beside its works (POW-M8-08 part C1).
    hall: 'anvilrest.brass_union_hall',
    joinsBy: 'Any craft rank 25',
    voices: ['nerdy', 'terse', 'dry'],
  },
  {
    id: 3,
    name: 'Society of the Folded Map',
    culture: 'Cartographers. Map percent, corrections.',
    tone: 'formal, precise',
    home: 7,
    // The hall in the north west canyons (POW-M9-07 part B).
    hall: 'map_hall.hall',
    joinsBy: 'Cartography 20 or a member friend',
    voices: ['formal', 'nerdy'],
  },
  {
    id: 4,
    name: 'Lantern Players',
    culture: 'Roleplay troupe. Stays in character.',
    tone: 'roleplay voice, theatrical',
    home: 1,
    hall: null,
    joinsBy: 'A member friend or Performance 10',
    voices: ['roleplay', 'formal', 'jokey'],
  },
  {
    id: 5,
    name: 'Quiet Hooks',
    culture: 'Fishing club. Records, patience.',
    tone: 'slow, kind, fish jokes',
    home: 3,
    // The hall on the long pier (POW-M8-06 part C1).
    hall: 'piers.quiet_hooks',
    joinsBy: 'Fishing 20',
    voices: ['chatty', 'kind', 'sleepy'],
  },
  {
    id: 6,
    name: 'Brine Ledger Company',
    culture: 'Merchant house. Prices, margins, rivals.',
    tone: 'merchant, brisk',
    home: 3,
    // The Ledger house (POW-M8-06 part C1).
    hall: 'portbrine.ledger_house',
    joinsBy: 'Bartering 20 and coin held',
    voices: ['merchant', 'dry'],
  },
  {
    id: 7,
    name: 'Hearth and Home',
    culture: 'Newbie-friendly social guild. Helps everyone.',
    tone: 'chatty, kind, many greetings',
    home: 1,
    hall: null,
    joinsBy: 'Anyone, after one shared activity',
    voices: ['chatty', 'kind', 'jokey'],
  },
  {
    id: 8,
    name: 'Greenhand Circle',
    culture: 'Farmers and cooks. Seasons, recipes, festivals.',
    tone: 'kind, homely',
    home: 1,
    hall: null,
    joinsBy: 'Cooking or Farming 15',
    voices: ['kind', 'chatty'],
  },
  {
    id: 9,
    name: 'The Ninth Bell',
    culture: 'Duelists. Sporting rivalry, ladders.',
    tone: 'jokey trash talk, never cruel',
    home: 6,
    // The hall on the Ledgewalk (POW-M9-05 part B).
    hall: 'bell_court.hall',
    joinsBy: 'Win three duels',
    voices: ['jokey', 'veteran', 'excitable'],
  },
  {
    id: 10,
    name: 'Wardens of the Fog',
    culture: 'Tamers and foragers.',
    tone: 'glyphy, warm, creature talk',
    home: 2,
    // The inner hall of the Wardens' Lodge (POW-M8-03C3).
    hall: 'lodge.hall',
    joinsBy: 'Taming 15 or a tamed creature',
    voices: ['glyphy', 'kind', 'chatty'],
  },
  {
    id: 11,
    name: 'Stiltwalkers',
    culture: 'Alchemists and sneaks.',
    tone: 'dry, few words, odd humor',
    home: 5,
    hall: 'halfway.hall',
    joinsBy: 'Alchemy or Stealth 25',
    voices: ['dry', 'terse', 'lowercase'],
  },
  {
    id: 12,
    name: 'Summit Club',
    culture: 'Speedrunners and climbers. Times, routes.',
    tone: 'excitable, numbers',
    home: 6,
    // The hall at Base Camp (POW-M9-05 part B).
    hall: 'base_camp.hall',
    joinsBy: 'An Athletics Trial under par',
    voices: ['excitable', 'terse', 'veteran'],
  },
];

/** Guild by id, or undefined for 0 (none) and anything unknown. */
export const guildById = (id: number): GuildDef | undefined => GUILDS.find((g) => g.id === id);
