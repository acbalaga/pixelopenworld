/**
 * Content counts against design/10's asset table and design/14 (POW-M8-10 part C). Prints a
 * markdown table of what is built now. With `--json` it prints the raw counts, which is how the
 * report compares against an older commit.
 */
import { ITEMS } from '../../src/content/items';
import { RECIPES } from '../../src/content/items/recipes';
import { TECHNIQUES } from '../../src/content/combat/techniques';
import { TRIALS } from '../../src/content/skills';
import { PATHS } from '../../src/content/paths';
import { TEMPLATES } from '../../src/content/chat/templates';
import { SINGULARS } from '../../src/content/singulars';
import { threadList } from '../../src/content/registry';
import { BOSSES, CREATURES, NPCS, POIS, REQUESTS } from '../../tests/support/content';

const bosses = Object.keys(BOSSES).length;
const counts: Record<string, number> = {
  items: Object.keys(ITEMS).length,
  recipes: Object.keys(RECIPES).length,
  creatures: Object.keys(CREATURES).length,
  bosses,
  techniques: Object.keys(TECHNIQUES).length,
  trials: Object.keys(TRIALS).length,
  paths: Object.keys(PATHS).length,
  npcs: Object.keys(NPCS).length,
  requests: Object.values(REQUESTS).filter((r) => !(r as { thread?: string }).thread).length,
  threads: threadList().length,
  singulars: Object.keys(SINGULARS).length,
  pois: Object.keys(POIS).length,
  chatTemplates: TEMPLATES.length,
};
console.log(JSON.stringify(counts));
