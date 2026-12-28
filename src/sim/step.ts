import { tick, type System, type TickInput } from './kernel/scheduler';
import { tamingSystem } from './taming';
import { homesteadSystem } from './homestead';
import { festivalSystem } from './festival';
import { performanceSystem } from './performance';
import { dirStep } from './kernel/fixed';
import { setComp, isAlive } from './kernel/entities';
import type { Command } from './kernel/commands';
import { driftSystem } from './systems/drift';
import type { SimState } from './state';
import { applyAvatarCommand } from './avatar';
import { aiSystem } from './systems/ai';
import { unseenSystem } from './systems/unseen';
import { roundsSystem } from './systems/rounds';
import { courtMarkSystem } from './systems/courtMark';
import { brewSystem } from './systems/brew';
import { partyScaleSystem } from './partyScale';
import { combatSystem } from './systems/combat';
import { roamSystem } from './systems/roamers';
import { spawnerSystem } from './systems/spawner';
import { lanternMothSystem } from './systems/lanternMoths';
import { streamSystem } from './world/stream';
import { tideSystem } from './tide';
import { sluiceSystem } from './sluice';
import { gustSystem } from './systems/gust';
import { moverSystem } from './systems/mover';
import { tiltSystem } from './systems/tilt';
import { seaSystem } from './sea';
import { isSwimming, swimSystem } from './swim';
import { formSystem } from './forms';
import { beamSystem } from './systems/beams';
import { dungeonSystem, emberLightSystem } from './systems/dungeon';
import { firedampSystem } from './systems/firedamp';
import { moltenSystem } from './systems/molten';
import { cartRiderSystem } from './systems/cartRiders';
import { thiefSystem } from './systems/thief';
import { bossSystem } from './systems/boss';
import { movementSystem } from './systems/movement';
import { knockSystem, poolsSystem } from './systems/pools';
import { projectileSystem } from './systems/projectile';
import { hintsSystem } from './systems/hints';
import { boardsSystem } from './systems/boards';
import { mapSystem } from './systems/map';
import { bestiarySystem } from './systems/bestiary';
import { singularsSystem } from './systems/singulars';
import { requestsSystem } from './systems/requests';
import { fixturesSystem } from './systems/fixtures';
import { railSystem } from './systems/rails';
import { railSignalsSystem } from './systems/railSignals';
import { liftSystem } from './systems/lift';
import { itemsSystem } from './systems/items';
import { wearSystem } from './items';
import { loreSystem } from './lore';
import { odditiesSystem } from './oddities';
import { skillsSystem } from './systems/skills';
import { trialsSystem } from './systems/trials';
import { craftSystem } from './crafting';
import { elementsSystem } from './elements';
import { thirdBandSystem } from './combat/thirdBand';
import { masterySystem } from './combat/mastery';
import { capstoneSystem } from './combat/capstones';
import { tradeSystem } from './trade';
import { scheduleSystem } from './systems/schedule';
import { travelersSystem } from './travelers/crowd';
import { chatSystem, socialSystem } from './chat/engine';
import { duelSystem } from './duel';
import { partySystem } from './party';
import { guildSystem } from './guild';
import { pitBoutSystem } from './pitBouts';
import { marketSystem } from './market';
import { buyOrdersSystem } from './buyOrders';
import { shopSystem } from './shop';
import { automationSystem } from './automation/system';
import { patrolSystem } from './patrol/rules';
import { friendSystem } from './friendship';
import { worldEventsSystem } from './worldEvents';
import { farmSystem } from './farming';
import { homeSystem } from './home';
import { visitSystem } from './visits';
import { pitSystem } from './travelers/pit';
import { rankingsSystem } from './rankings/system';
import { snareSystem } from './gadgets';
import { bombs78System } from './bombs78';
import { mireSystem } from './systems/mire';
import { diveSystem } from './systems/dive';
import { crownRoomsSystem } from './systems/crownRooms';
import { undercroftSystem } from './under/hook';
import { coatSystem } from './deepPieces';
import { desertRoomsSystem } from './systems/desertRooms';
import { frostRoomsSystem } from './systems/frostRooms';
import { nightWatchSystem } from './nightWatch';
import { climbSystem } from './climb';
import { coldSystem } from './systems/cold';
import { desertSystem } from './systems/desert';
import { fallSystem, stonesSystem } from './systems/stones';
import { deedsSystem, pathsSystem } from './systems/deeds';
import { channelSystem } from './combat/techniques';
import { statusSystem } from './statuses';
import type { EntityId } from './kernel/entities';

/** Systems in fixed run order. */
export const SYSTEMS: readonly System<SimState>[] = [driftSystem];

/** Demo handler: `move` sets the velocity of entity 0. */
function handle(state: SimState, c: Command): void {
  if (c.type === 'move' && isAlive(state.entities, 0)) {
    const s = c.dir === null ? { x: 0, y: 0 } : dirStep(c.dir);
    setComp(state.entities, 0, 'vel', { x: s.x * 128, y: s.y * 128 });
  }
}

/** Advances the sim one tick. Returns the number of rejected commands. */
export function step(state: SimState, input: TickInput): number {
  return tick(state, SYSTEMS, input, handle);
}

/** What a shape does to its wearer (POW-M10-09): daylight, deep water, a fall. */
const shapeSystem = (s: SimState): void => formSystem(s, (who) => isSwimming(s, who));

/** Systems for a world with an avatar, in run order. */
export const WORLD_SYSTEMS: readonly System<SimState>[] = [
  streamSystem,
  sluiceSystem,
  tideSystem,
  lanternMothSystem,
  spawnerSystem,
  roamSystem,
  unseenSystem,
  roundsSystem,
  aiSystem,
  partyScaleSystem,
  combatSystem,
  tamingSystem,
  duelSystem,
  thiefSystem,
  // The Crown's stones carry whoever stands on one, then they walk, then they fall (POW-M9-08).
  stonesSystem,
  movementSystem,
  fallSystem,
  railSystem,
  cartRiderSystem,
  swimSystem,
  shapeSystem,
  mireSystem,
  diveSystem,
  climbSystem,
  coldSystem,
  desertSystem,
  seaSystem,
  beamSystem,
  fixturesSystem,
  brewSystem,
  liftSystem,
  tiltSystem,
  gustSystem,
  moverSystem,
  // After the shutters and the gusts, before the bosses that go for the fires (POW-M9-05).
  frostRoomsSystem,
  desertRoomsSystem,
  crownRoomsSystem,
  undercroftSystem,
  coatSystem,
  bossSystem,
  nightWatchSystem,
  dungeonSystem,
  emberLightSystem,
  firedampSystem,
  moltenSystem,
  snareSystem,
  knockSystem,
  projectileSystem,
  channelSystem,
  elementsSystem,
  thirdBandSystem,
  bombs78System,
  masterySystem,
  capstoneSystem,
  // After every system that lands a blow, so the mark goes with it the same tick (POW-M9-03).
  courtMarkSystem,
  statusSystem,
  poolsSystem,
  itemsSystem,
  craftSystem,
  // Before requests, so a timetable set this tick settles its step this tick (POW-M8-08 C2).
  railSignalsSystem,
  requestsSystem,
  boardsSystem,
  tradeSystem,
  scheduleSystem,
  travelersSystem,
  partySystem,
  pitBoutSystem,
  guildSystem,
  worldEventsSystem,
  odditiesSystem,
  farmSystem,
  homeSystem,
  visitSystem,
  marketSystem,
  buyOrdersSystem,
  shopSystem,
  automationSystem,
  patrolSystem,
  friendSystem,
  homesteadSystem,
  festivalSystem,
  performanceSystem,
  chatSystem,
  rankingsSystem,
  socialSystem,
  pitSystem,
  hintsSystem,
  // Last, so they see every event the other systems sent this tick. Trials run before skills,
  // so a pass releases banked XP in the same tick. A system that emits an event `skillsSystem` or
  // `trialsSystem` reads must run before them: `tick()` clears events at the start of each tick, so
  // an event sent after them is never read. The map is one (`revealed`). It reads Cartography
  // from the end of the previous tick, a lag of one tick that is accepted.
  mapSystem,
  wearSystem,
  // Sends `tabletRead`, which Trials, skills and deeds read.
  loreSystem,
  trialsSystem,
  skillsSystem,
  deedsSystem,
  pathsSystem,
  singularsSystem,
  bestiarySystem,
];

/** Advances a world with an avatar (entity `who`) one tick. Returns rejected command count. */
export function stepWorld(state: SimState, who: EntityId, input: TickInput): number {
  return tick(state, WORLD_SYSTEMS, input, (s, c) => applyAvatarCommand(s, who, c));
}
