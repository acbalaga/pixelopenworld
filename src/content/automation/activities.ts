import { NODES, RECIPES } from '../items/recipes';

/**
 * Every activity a Routine can run (POW-M7-02, design/06). The key names it:
 * `gather:<nodeKind>`, `farm`, `pens`, `craft:<recipeId>` and `sell`. Validated at build time by
 * `tests/unit/automationActivities.test.ts`. Nothing that explores, opens a chest, takes a request,
 * enters a dungeon or sits a Trial is an activity, and the validation refuses a key that says so.
 */
export type WorkerKind = 'hand' | 'companion' | 'golem';
export type PlaceKind =
  'claim' | 'homestead:plot' | 'homestead:pen' | 'homestead:workshop' | 'stall';

export interface ActivityDef {
  key: string;
  skill: string;
  /** What the player must have done by hand: `count` events (or units) of this exact thing. */
  proof: { count: number; per: 'event' | 'unit'; text: string };
  place: PlaceKind;
  workers: readonly WorkerKind[];
  /** For a gather: the node kind. For a craft: the recipe id. */
  subject?: string;
  /** A gather needs a tool of this kind in the place's store. */
  tool?: string;
}

const GATHER_TAGS = new Set(['mining', 'logging', 'foraging', 'fishing']);
const GOLEM_TAGS = new Set(['mining', 'logging']);
/** Crafts a workshop Routine can run. Enchanting needs a hand on the rune. */
const CRAFTS = new Set(['cooking', 'woodworking', 'smithing', 'tailoring', 'tinkering', 'alchemy']);

const list: ActivityDef[] = [];

for (const def of Object.values(NODES)) {
  if (!GATHER_TAGS.has(def.tag)) continue;
  list.push({
    key: `gather:${def.id}`,
    skill: `skill.${def.tag}`,
    proof: { count: 50, per: 'event', text: 'gathered from this kind of node by hand' },
    place: 'claim',
    workers: GOLEM_TAGS.has(def.tag) ? ['hand', 'companion', 'golem'] : ['hand', 'companion'],
    subject: def.id,
    ...(def.tool ? { tool: def.tool } : {}),
  });
}

list.push(
  {
    key: 'farm',
    skill: 'skill.farming',
    proof: { count: 10, per: 'event', text: 'harvested by hand' },
    place: 'homestead:plot',
    workers: ['hand'],
  },
  {
    key: 'pens',
    skill: 'skill.husbandry',
    proof: { count: 10, per: 'event', text: 'collected from a pen by hand' },
    place: 'homestead:pen',
    workers: ['hand'],
  },
  {
    key: 'sell',
    skill: 'skill.bartering',
    proof: { count: 20, per: 'unit', text: 'sold at your own stall' },
    place: 'stall',
    workers: ['hand'],
  },
);

for (const r of Object.values(RECIPES)) {
  const craft = (r as { craft?: string }).craft ?? '';
  if (!CRAFTS.has(craft) || (r as { enchant?: string }).enchant) continue;
  list.push({
    key: `craft:${r.id}`,
    skill: `skill.${craft}`,
    proof: { count: 20, per: 'event', text: 'crafted by hand' },
    place: 'homestead:workshop',
    workers: ['hand', 'golem'],
    subject: r.id,
  });
}

export const ACTIVITIES: Readonly<Record<string, ActivityDef>> = Object.fromEntries(
  list.map((a) => [a.key, a]),
);

/** The activity table entry for a key, or undefined. */
export const activityOf = (key: string): ActivityDef | undefined => ACTIVITIES[key];

/** Words no activity key may contain: the things automation can never do (design/06). */
export const FORBIDDEN_WORDS = ['dungeon', 'chest', 'request', 'trial', 'explore', 'boss'] as const;
