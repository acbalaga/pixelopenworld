import { drawCraftStep, drawCraftWork } from '../../render/craftStep';
import { crownFrame, drawCrownBoss } from '../../render/crownRooms';
import { CrownView, falling } from '../../render/crownView';
import * as desertRooms from '../../render/desertRooms';
import { DesertView, manyfoldOthers } from '../../render/desertView';
import * as dungeonFx from '../../render/dungeonFx';
import { drawHome } from '../../render/homeView';

/**
 * The Menu and every sheet a tap in the world opens, as one chunk off the start path (POW-M12-11).
 * Only `game/world.ts` imports this, and only with a dynamic `import()`: whatever here is also
 * imported on the start path lands back on it.
 */
export { BoardSheet } from './board';
export { BoatSheet } from './boatSheet';
export { GuildSheet } from './guildSheet';
export { HouseSheet } from './houseSheet';
export { LorePanel } from './lorePanel';
export { MailSheet } from './mailSheet';
export { MarketSheet } from './marketSheet';
export { MenuSheet } from './menu';
export { PartySheet } from './partySheet';
export { PenSheet } from './penSheet';
export { PieceSheet } from './pieceSheet';
export { PitSheet } from './pitSheet';
export { PlotSheet } from './plotSheet';
export { QuaySheet } from './quaySheet';
export { RailSheet } from './railSheet';
export { StallSheet } from './stallSheet';
export { TalkSheet } from './talk';
export { TravelerCard } from './travelerCard';

/** What the world draws only in a craft, a dungeon, a far land or on the player's own, so a start does not wait for it. */
export const lateDraw = {
  ...dungeonFx,
  ...desertRooms,
  drawCraftStep,
  drawCraftWork,
  crownFrame,
  drawCrownBoss,
  drawHome,
  CrownView,
  DesertView,
  falling,
  manyfoldOthers,
};
