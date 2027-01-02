import { FONT_SPRITES } from '../fonts';
import { propRock } from './core/props';
import { CORE_TILES } from './core/tiles';
import { DIRT_TILES, tileGrass0, tileGrass1, tileGrass2, tileWater } from './core/terrain';
import { autotileSprite } from './gen/autotile';
import { creatureSprites } from './gen/creatures';
import { cropSprites } from './gen/crops';
import { facadeSprites } from './gen/facades';
import { sunSprites } from './gen/groundShade';
import { animalSprites } from './gen/animals';
import { dollLayers } from './gen/dolls';
import { ITEM_ICONS } from './gen/items';
import { MIRE_ICONS } from './gen/itemsMire';
import { MAGIC_ICONS } from './gen/itemsMagic';
import { ACCESSORY_ICONS } from './gen/itemsAccessories';
import { OFF_HAND_ICONS } from './gen/itemsOffHand';
import { TIER56_ICONS } from './gen/itemsTier56';
import { TIER78_ICONS } from './gen/itemsTier78';
import { homesteadSprites } from './gen/homestead';
import { natureSprites } from './gen/nature';
import { nodeSprites } from './gen/nodes';
import { taller } from './gen/propSizes';
import { projectileSprites } from './gen/projectiles';
import { skillFxSprites } from './gen/skillFx';
import { dawnmeadowSprites } from './gen/dawnmeadow';
import { landmarkSprites } from './gen/landmarks';
import { whisperwoodSprites } from './gen/whisperwood';
import { saltreachSprites } from './gen/saltreach';
import { ironvaleSprites } from './gen/ironvale';
import { sunkenMireSprites } from './gen/sunkenMire';
import { frostspineSprites } from './gen/frostspine';
import { frostspineDungeonSprites } from './gen/frostspineDungeons';
import { formSprites } from './gen/forms';
import { frostspineCreatureSprites } from './gen/creaturesFrostspine';
import { frostspineNodeSprites } from './gen/nodesFrostspine';
import { FROST_ICONS } from './gen/itemsFrost';
import { glassDesertSprites } from './gen/glassDesert';
import { glassDesertDungeonSprites } from './gen/glassDesertDungeons';
import { glassDesertCreatureSprites } from './gen/creaturesGlassDesert';
import { glassDesertNodeSprites } from './gen/nodesGlassDesert';
import { DESERT_ICONS } from './gen/itemsDesert';
import { crownCreatureSprites } from './gen/creaturesCrown';
import { crownNodeSprites } from './gen/nodesCrown';
import { CROWN_ICONS } from './gen/itemsCrown';
import { UNDERCROFT_ICONS } from './gen/itemsUndercroft';
import { TRAIL_ICONS } from './gen/itemsUnwritten';
import { undercroftSprites } from './gen/undercroft';
import { undercroftCreatureSprites } from './gen/creaturesUndercroft';
import { crownSprites } from './gen/crown';
import { unwrittenSprites } from './gen/unwritten';
import { unwrittenCreatureSprites } from './gen/creaturesUnwritten';
import { crownDungeonSprites } from './gen/crownDungeons';
import { crownPlaceSprites } from './gen/crownPlaces';
import { crownStreetSprites } from './gen/crownStreets';
import { sunkenMireCreatureSprites } from './gen/creaturesSunkenMire';
import { sunkenMireNodeSprites } from './gen/nodesSunkenMire';
import { entranceSprites } from './gen/entrances/index';
import { dungeonPropSprites } from './gen/dungeon/props';
import { dungeonTileSprites } from './gen/dungeon/tiles';
import { boatSprites } from './gen/boats';
import { loreSprites } from './gen/lore';
import { shutRoomSprites } from './gen/shutRooms';
import { worldSprites } from './gen/world';
import { UI_ICONS } from './ui/icons';
import { MARK_SPRITES } from './ui/marks';
import { uiFrame, uiPanel } from './ui/panel';
import { SHADOW } from './palette';
import type { SpriteDef, TileDef } from './types';

/** Every sprite. Hand-authored text grids plus seeded generators. The bake sorts by id. */
const DRAWN: readonly SpriteDef[] = [
  tileGrass0,
  tileGrass1,
  tileGrass2,
  ...DIRT_TILES,
  tileWater,
  propRock,
  autotileSprite({
    id: 'auto.water',
    source: tileWater,
    frames: ['flow_0', 'flow_1'],
    rim: 12,
    bank: SHADOW,
  }),
  ...sunSprites(),
  ...facadeSprites(),
  ...natureSprites(),
  ...nodeSprites(),
  ...worldSprites(),
  ...homesteadSprites(),
  ...loreSprites(),
  ...shutRoomSprites(),
  ...formSprites(),
  ...projectileSprites(),
  ...skillFxSprites(),
  ...dawnmeadowSprites(),
  ...whisperwoodSprites(),
  ...saltreachSprites(),
  ...ironvaleSprites(),
  ...sunkenMireSprites(),
  ...sunkenMireCreatureSprites(),
  ...sunkenMireNodeSprites(),
  ...frostspineSprites(),
  ...frostspineDungeonSprites(),
  ...frostspineCreatureSprites(),
  ...frostspineNodeSprites(),
  ...glassDesertSprites(),
  ...glassDesertDungeonSprites(),
  ...glassDesertCreatureSprites(),
  ...glassDesertNodeSprites(),
  ...crownSprites(),
  ...crownPlaceSprites(),
  ...crownStreetSprites(),
  ...crownDungeonSprites(),
  ...dungeonTileSprites(),
  ...dungeonPropSprites(),
  ...entranceSprites(),
  ...boatSprites(),
  ...landmarkSprites(),
  ...cropSprites(),
  ...animalSprites(),
  ...dollLayers(),
  ...creatureSprites(),
  uiPanel,
  uiFrame,
  ...UI_ICONS,
  ...MARK_SPRITES,
  ...ITEM_ICONS,
  ...TIER56_ICONS,
  ...TIER78_ICONS,
  ...MAGIC_ICONS,
  ...OFF_HAND_ICONS,
  ...ACCESSORY_ICONS,
  ...MIRE_ICONS,
  ...FROST_ICONS,
  ...DESERT_ICONS,
  ...crownCreatureSprites(),
  ...crownNodeSprites(),
  ...unwrittenSprites(),
  ...unwrittenCreatureSprites(),
  ...undercroftSprites(),
  ...undercroftCreatureSprites(),
  ...CROWN_ICONS,
  ...UNDERCROFT_ICONS,
  ...TRAIL_ICONS,
  ...FONT_SPRITES,
];

/** Every sprite, the posts and boards at their full height (`gen/propSizes.ts`). */
export const SPRITES: readonly SpriteDef[] = DRAWN.map(taller);

/** Every tile definition. */
export const TILES: readonly TileDef[] = CORE_TILES;
