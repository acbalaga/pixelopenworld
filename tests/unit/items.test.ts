import { describe, expect, it } from 'vitest';
import { SFX } from '../../src/content/audio/sfx';
import { WEAPONS } from '../../src/content/combat/attacks';
import { CREATURES } from '../support/content';
import { ITEMS } from '../../src/content/items';
import { NODES, RECIPES, recipeFor } from '../../src/content/items/recipes';
import { PIECES } from '../../src/content/furniture/pieces';
import { FISH } from '../../src/content/fishing/fish';
import { SPRITES } from '../../src/content/sprites';
import { ITEM_STRINGS } from '../../src/content/strings/items';
import { validateItems, validateRealItems } from '../../tools/bake-assets/validateItems';

const sprites = new Set(SPRITES.map((s) => s.id));
const refs = { sprites, strings: ITEM_STRINGS, weapons: WEAPONS };
const check = (items = ITEMS, recipes = RECIPES, nodes = NODES) =>
  validateItems(items, recipes, nodes, CREATURES, refs);

describe('item content', () => {
  it('the real content is valid', () => {
    expect(validateRealItems(sprites)).toEqual([]);
  });
  // M3-12 added 19 recipes and 6 Whisperwood node kinds, so every item can be obtained.
  it('the set has about 140 items, 100 recipes and sixteen node kinds', () => {
    expect(Object.keys(ITEMS).length).toBeGreaterThanOrEqual(110);
    // M6-02 added the hoe, the watering can and compost; M6-04 added 85 dishes; M6-03 silk cloth.
    // POW-M8-09A added 110 recipes: tier 3 and 4 refining, 61 gear, 22 dishes and 11 potions.
    expect(Object.keys(RECIPES)).toHaveLength(807); // POW-M12-20 added 63: 55 accessories, five pieces nothing made before, three poisons. // POW-M9-10 part C added 29 dishes. // POW-M9-23 added 19 runes. // POW-M9-22 added 40: the off-hand pieces. // POW-M9-08 added the Crown's twelve dishes and the caught weather. // POW-M9-06 added twelve dishes and the bowl of water. // POW-M9-18 added 24: a wand, a staff and a spell rod a tier. // POW-M9-10B added 99: tiers 7 and 8. // POW-M9-05 part B added the pine carving. POW-M9-04 added twelve dishes, the sled and the frozen fish. POW-M9-02 added twelve dishes and the jar of Candleflies. // POW-M9-10A added 103: tier 5 and 6 refining, 64 gear and tools, 22 consumables, two arrows. POW-M8-10 added the Cold Forge's anvil bell. POW-M8-05B added the four boat materials. POW-M8-03B added the moss cake. POW-M8-02 added the hanging lantern. POW-M7-03 added the three golem parts; POW-M6-10 added the lute and the drum. POW-M6-13 added 46 furniture recipes (206 before), POW-M6-11 one more, POW-M6-09 the hearth token.
    // POW-M8-09A added nine tier 3 and 4 node kinds.
    expect(Object.keys(NODES)).toHaveLength(76); // POW-M9-30 added the wild honeygrape vine. // POW-M9-09 added the Underlake's fishing. // POW-M9-08 added the Crown's ten and its two waters. // POW-M9-04 added Frostspine's eight nodes and two waters. // POW-M9-02 added Sunken Mire's eight nodes and two waters. // POW-M8-09C added the Whisperwood lake and Hushbrook spots. POW-M8-08A added the hot spring fishing spot and the ember vent. POW-M6-33 added node.hay_meadow (16 before), POW-M8-05C node.fishing_sea.
    const count = (c: string) => Object.values(ITEMS).filter((i) => i.category === c).length;
    expect(
      Object.values(ITEMS).filter((i) => i.equip?.slot === 'main' && i.equip.weapon === 'sword'),
    ).toHaveLength(17); // POW-M9-10B added four tier 7 and 8 blades. // POW-M9-10A added four tier 5 and 6 blades. POW-M8-09A added four tier 3 and 4 blades.
    expect(Object.values(ITEMS).filter((i) => i.equip?.weapon === 'spear')).toHaveLength(16);
    expect(Object.values(ITEMS).filter((i) => i.equip?.slot === 'body')).toHaveLength(29); // POW-M11-04 added a trail's end.
    expect(count('consumable')).toBeGreaterThanOrEqual(6);
  });
  it('has a name and a description for every item, and an icon in the atlas', () => {
    for (const d of Object.values(ITEMS)) {
      expect(ITEM_STRINGS[d.nameKey], d.id).toBeTruthy();
      expect(ITEM_STRINGS[d.descKey], d.id).toBeTruthy();
      expect(sprites.has(d.icon), d.id).toBe(true);
    }
  });
  it('the pickup sound exists', () => {
    expect(SFX.some((s) => s.id === 'sfx.pickup')).toBe(true);
  });
  it('catches a missing icon, a missing text, an em dash, and a bad reference', () => {
    const base = ITEMS['item.sunwort']!;
    expect(check({ ...ITEMS, 'item.sunwort': { ...base, icon: 'icon.nope' } })).toEqual(
      expect.arrayContaining([expect.stringContaining('icon icon.nope')]),
    );
    expect(check({ ...ITEMS, 'item.sunwort': { ...base, nameKey: 'x.name' } })).toEqual(
      expect.arrayContaining([expect.stringContaining('x.name is missing')]),
    );
    const dashed = validateItems(ITEMS, RECIPES, NODES, CREATURES, {
      ...refs,
      strings: { ...ITEM_STRINGS, 'item.sunwort.desc': 'A herb — pale.' },
    });
    expect(dashed.some((e) => e.includes('em dash'))).toBe(true);
    expect(
      check(ITEMS, {
        ...RECIPES,
        'recipe.bad': {
          ...RECIPES['recipe.herb_tea']!,
          id: 'recipe.bad',
          ingredients: [{ item: 'item.ghost', qty: 1 }],
        },
      }).some((e) => e.includes('item.ghost')),
    ).toBe(true);
  });
  it('catches two recipes with the same ingredients', () => {
    const dup = {
      ...RECIPES,
      'recipe.dup': {
        ...RECIPES['recipe.herb_tea']!,
        id: 'recipe.dup',
        ingredients: [
          { item: 'item.dewmint', qty: 1 },
          { item: 'item.sunwort', qty: 1 },
        ],
      },
    };
    expect(check(ITEMS, dup).some((e) => e.includes('same ingredients'))).toBe(true);
  });
  it('catches gear that stacks and a main hand with no weapon', () => {
    const sword = ITEMS['item.sword_iron']!;
    expect(
      check({ ...ITEMS, 'item.sword_iron': { ...sword, stack: 5 } }).some((e) =>
        e.includes('must not stack'),
      ),
    ).toBe(true);
    expect(
      check({ ...ITEMS, 'item.sword_iron': { ...sword, equip: { slot: 'main' } } }).some((e) =>
        e.includes('known weapon'),
      ),
    ).toBe(true);
  });
});

describe('cooking fish with salt (G6a playtest)', () => {
  it('bakes every catch but bait and the legend, never a burnt mess', () => {
    for (const f of FISH.filter((x) => !x.legend && x.item !== 'item.fish_minnow')) {
      const r = recipeFor('camp_pot', [f.item, 'item.salt']);
      expect(r?.result, f.item).toBe('item.fish_baked');
    }
  });

  it('keeps household furniture to experiment, not taught up front', () => {
    const pieces = new Set(PIECES.filter((p) => p.made).map((p) => p.item));
    const recipes = Object.values(RECIPES).filter((x) => pieces.has(x.result));
    expect(recipes.length).toBe(pieces.size);
    for (const r of recipes) expect(r.learn, r.id).toBe('experiment');
  });
});
