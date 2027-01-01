import { formRefuses, takeForm } from './forms';
import { wholeTally } from './completionEnd';
import { answerKeeper } from './oddities';
import { editBoard, setMark } from './lore';
import { pickMastery } from './masteryPick';
import { setTactics } from './tactics/rules';
import { boatCommand, interactDock } from './boats';
import { isRiding } from './railRide';
import { isDiving } from './dive';
import { onStilts } from './stilts';
import { isClimbing } from './climb';
import { isSledding, leaveSled } from './sled';
import { aboardCart, boardLeftCart, rideTo } from './systems/rails';
import { isAboard } from './boatMoor';
import { NODES } from '../content/items/recipes';
import { isSwimming } from './swim';
import { startPatrol } from './patrol/rules';
import { stopPatrol } from './patrol/state';
import { queueChatCommand } from './chat/engine';
import { startSleep, wake } from './automation/sleep';
import { workCommand } from './automation/commands';
import { beginTame, companionCommand, interactCompanion, pressTame } from './taming';
import { homesteadCommand } from './homestead';
import { fairCommand } from './festival';
import { performCommand } from './performance';
import { claimLetter, clearLetters, readLetter } from './mail';
import { partyCommand } from './party';
import { guildCommand } from './guild';
import { marketCommand } from './market';
import { orderCommand } from './buyOrders';
import { quayCommand } from './quay';
import { shopCommand } from './shop';
import { MOVEMENT as M } from '../content/balance/movement';
import { addNote, removeNote } from './systems/map';
import { travelAcross, travelTo } from './systems/waystones';
import { dropRequest, pinRequest, handInAtBoard, takeFromBoard } from './systems/requests';
import { Dir, px } from './kernel/fixed';
import { getComp, setComp, spawn, type EntityId } from './kernel/entities';
import type { Command } from './kernel/commands';
import { applyFighterCommand } from './combat/commands';
import { newFighter, newPools } from './combat/fighter';
import { WEAPONS } from '../content/combat/attacks';
import type { SimState } from './state';
import { newSkills } from './skills';
import { interactFixture } from './systems/fixtures';
import { takeDownLantern } from './lanterns';
import { contextTarget } from './systems/interact';
import { breakDown } from './breakdown';
import { buyRecipe } from './recipeShop';
import { takeLesson } from './trainers';
import { farmCommand, interactField } from './farming';
import { interactPen, penCommand } from './husbandry';
import { shareFood } from './cooking';
import { hintSeen } from './systems/hints';
import { interactNpc, talk } from './systems/npcs';
import { claimHelp, collectBasket, giveGift } from './friendship';
import { interactTraveler } from './travelers/interact';
import { buy, buyback, haggle, mend, sell } from './trade';
import { strikesFar } from './combat/magic';
import { assign, swapLoadout } from './combat/techniques';
import { newDeeds, showPath, wearPath } from './systems/deeds';
import { bedNear, sleep } from './systems/fixtures';
import { newJournal } from './journal';
import { applyItemCommand, newInventory, newStorage, recomputeGear } from './items';
import { fitStorage } from './storage';
import { madeItems } from './ledger';
import { homeCommand } from './home';
import { buyHouse } from './housing';
import { DEFAULT_ORIGIN } from '../content/world/origins';

/** Creates the avatar standing at a feet position (sub-pixel units), facing south. Returns its id. */
export function createAvatar(
  state: SimState,
  x: number,
  y: number,
  handle = 'Traveler',
  origin = DEFAULT_ORIGIN,
): EntityId {
  const id = spawn(state.entities);
  setComp(state.entities, id, 'pos', { x, y });
  setComp(state.entities, id, 'vel', { x: 0, y: 0 });
  setComp(state.entities, id, 'body', {
    w: px(M.bodyW),
    h: px(M.bodyH),
    solid: true,
  });
  setComp(state.entities, id, 'avatar', {
    facing: Dir.S,
    intent: null,
    full: false,
    fullTicks: 0,
    sprinting: false,
    coin: 0,
    respawn: { x, y },
    winded: false,
    handle,
    origin,
  });
  setComp(state.entities, id, 'pools', newPools(state.tick));
  const fighter = newFighter(0, [null]);
  setComp(state.entities, id, 'fighter', fighter);
  setComp(state.entities, id, 'deeds', newDeeds());
  setComp(state.entities, id, 'paths', { earned: [], worn: [], shown: null });
  setComp(state.entities, id, 'loadouts', {
    active: 0,
    sets: [
      { main: null, off: null, slots: [...fighter.slots] },
      { main: null, off: null, slots: [null, null, null, null] },
    ],
  });
  setComp(state.entities, id, 'combatant', {
    weapon: 'sword',
    power: WEAPONS.sword?.power ?? 10,
    defense: 0,
    skillRank: 0,
    name: 'You',
    kind: 'avatar',
    tier: 0,
  });
  setComp(state.entities, id, 'skills', newSkills());
  const inv = newInventory();
  setComp(state.entities, id, 'inventory', inv);
  for (const s of inv.slots) if (s) madeItems(state, 'start', s.item, s.qty);
  for (const st of Object.values(inv.equipment)) if (st) madeItems(state, 'start', st.item, 1);
  // Storage starts at the sizes the player owns, so a later fit changes nothing (POW-M7-15).
  const store = newStorage();
  fitStorage(state, store);
  setComp(state.entities, id, 'storage', store);
  setComp(state.entities, id, 'journal', newJournal());
  recomputeGear(state, id);
  return id;
}

/** Commands that do nothing while the avatar swims. Eating and using items stay allowed. */
const SWIM_BLOCKED: ReadonlySet<string> = new Set([
  'attack',
  'dodge',
  'technique',
  'guard',
  'interact',
  'reel',
  'craft',
  'cook',
  'craftStep',
  'craftPoint',
  'craftHold',
  'farm',
  'pen',
  'tame',
  'perform',
  'work',
]);

/**
 * Commands that do nothing up on stilts (POW-M9-02): both hands hold the poles. A press on a thing to
 * use still talks, reads and opens; only gathering waits.
 */
const STILTS_BLOCKED: ReadonlySet<string> = new Set(
  [...SWIM_BLOCKED].filter((c) => c !== 'interact'),
);

/** Commands that do nothing aboard a boat: no sprint, melee, gathering, crafting or tending. */
const BOAT_BLOCKED: ReadonlySet<string> = new Set([
  'dodge',
  'craft',
  'cook',
  'craftStep',
  'craftPoint',
  'craftHold',
  'farm',
  'pen',
  'tame',
  'perform',
  'work',
]);

/**
 * True if a command is refused aboard. Ranged weapons, magic and fishing work from the deck, so a
 * bow's attack, any technique and a press on a fishing spot go through; a press anywhere else is
 * the step ashore.
 */
function aboardRefuses(state: SimState, who: EntityId, c: Command): boolean {
  if (BOAT_BLOCKED.has(c.type) || (c.type === 'companion' && c.op === 'mount')) return true;
  if (c.type === 'attack') return !strikesFar(getComp(state.entities, who, 'combatant')?.weapon);
  if (c.type === 'interact') {
    const t = contextTarget(state, who);
    const node = t === null ? undefined : getComp(state.entities, t, 'node');
    if (node && NODES[node.kind]?.fishing) return false;
    interactDock(state, who);
    return true;
  }
  return false;
}

/** True for two feet on firm ground: where a shape can be taken (POW-M10-09). */
const steady = (state: SimState, who: EntityId): boolean =>
  !isRiding(state, who) &&
  !isAboard(state) &&
  !isSwimming(state, who) &&
  !onStilts(state, who) &&
  !isClimbing(state, who) &&
  !isSledding(state, who) &&
  !isDiving(state, who) &&
  !state.drift?.fall;

/** Applies a command to the avatar entity `who`. */
export function applyAvatarCommand(state: SimState, who: EntityId, c: Command): void {
  const a = state.entities.comps.avatar[who];
  if (!a) return;
  // A chosen sleep holds every input but waking (POW-M7-14).
  if (state.automation.sleep && c.type !== 'wake') return;
  // One of the shapes (POW-M10-09): what it will not do, and putting one on or off.
  if (c.type === 'form') return takeForm(state, who, c.form, steady(state, who));
  if (formRefuses(state, who, c)) return;
  // A cart on the rails (POW-M8-07 part D): the stick, the button and the hands work its way.
  if (isRiding(state, who)) {
    if (BOAT_BLOCKED.has(c.type) || (c.type === 'companion' && c.op === 'mount')) return;
    if (c.type === 'patrol' || c.type === 'rail' || aboardCart(state, who, c)) return;
  }
  if (c.type === 'rail') return rideTo(state, who, c.to);
  if (c.type === 'move') {
    a.intent = c.dir;
    a.full = c.dir !== null && c.full === true;
    return;
  }
  // A boat (POW-M8-05 part B): the commands that board, leave, build and stow, and the press at a dock.
  if (c.type === 'boat') {
    boatCommand(state, who, c);
    return;
  }
  if (isAboard(state) && aboardRefuses(state, who, c)) return;
  if (
    c.type === 'interact' &&
    !isAboard(state) &&
    contextTarget(state, who) === null &&
    (interactDock(state, who) || boardLeftCart(state, who))
  )
    return;
  // In the water the hands are busy: no fighting, gathering, crafting, tending or riding (POW-M8-05).
  if (SWIM_BLOCKED.has(c.type) || (c.type === 'companion' && c.op === 'mount')) {
    if (isSwimming(state, who)) return;
  }
  if (onStilts(state, who)) {
    if (STILTS_BLOCKED.has(c.type) || (c.type === 'companion' && c.op === 'mount')) return;
    if (c.type === 'interact') {
      const t = contextTarget(state, who);
      if (t !== null && getComp(state.entities, t, 'node')) return;
    }
  }
  if (c.type === 'gentleCold') {
    state.gentleCold = c.on;
    return;
  }
  // Both hands on the wall, or on the sled (POW-M9-04). A dodge rolls off a sled.
  if (isClimbing(state, who) || isSledding(state, who)) {
    if (c.type === 'dodge') leaveSled(state, who);
    if (STILTS_BLOCKED.has(c.type) || (c.type === 'companion' && c.op === 'mount')) return;
    if (c.type === 'interact') {
      const t = contextTarget(state, who);
      if (t !== null && getComp(state.entities, t, 'node')) return;
    }
  }
  // Under the water there is only the way up (POW-M9-02).
  if (isDiving(state, who) && (SWIM_BLOCKED.has(c.type) || c.type === 'use')) return;
  applyItemCommand(state, who, c);
  if (c.type === 'interact') {
    // A plot, a pen or the water is used only when nothing else is in front (M6-02, M6-03).
    if (interactCompanion(state, who)) {
      // Mounted or dismounted: that was the press.
    } else if (
      contextTarget(state, who) !== null ||
      (!interactPen(state, who) && !interactField(state, who) && !takeDownLantern(state, who))
    ) {
      interactFixture(state, who);
      interactNpc(state, who);
      interactTraveler(state, who);
    }
  } else if (c.type === 'farm') farmCommand(state, who, c);
  else if (c.type === 'pen') penCommand(state, who, c);
  else if (c.type === 'home') homeCommand(state, who, c);
  else if (c.type === 'buyHouse') buyHouse(state, who, c.plot);
  else if (c.type === 'shareFood') shareFood(state, who, c.slot);
  else if (c.type === 'hint') hintSeen(state, who, c.id);
  else if (c.type === 'mail') {
    if (c.op === 'clear') clearLetters(state);
    else if (c.op === 'claim') claimLetter(state, who, c.id);
    else readLetter(state, c.id);
  } else if (c.type === 'party') partyCommand(state, c);
  else if (c.type === 'guild') guildCommand(state, who, c);
  else if (c.type === 'market') marketCommand(state, who, c);
  else if (c.type === 'order') orderCommand(state, who, c);
  else if (c.type === 'quay') quayCommand(state, who, c);
  else if (c.type === 'shop') shopCommand(state, who, c);
  else if (c.type === 'heart') friendCommand(state, who, c);
  else if (c.type === 'lesson') takeLesson(state, who, c.npc, c.skill);
  else if (c.type === 'breakDown') breakDown(state, who, c.slot);
  else if (c.type === 'buyRecipe') buyRecipe(state, who, c.npc, c.recipe);
  else if (c.type === 'tame') {
    if (c.op === 'begin') beginTame(state, who, c.slot ?? -1);
    else pressTame(state, who);
  } else if (c.type === 'companion') companionCommand(state, who, c);
  else if (c.type === 'mastery') pickMastery(state, who, c.what, c.pick);
  else if (c.type === 'loreMark') setMark(state, c.mark, c.as);
  else if (c.type === 'wholeTally') wholeTally(state, who);
  else if (c.type === 'keeper') answerKeeper(state, who, c.answer);
  else if (c.type === 'loreBoard') editBoard(state, who, c.op, c.group, c.card, c.tag);
  else if (c.type === 'homestead') homesteadCommand(state, who, c);
  else if (c.type === 'fair') fairCommand(state, who, c);
  else if (c.type === 'perform') performCommand(state, who, c);
  else if (c.type === 'work') workCommand(state, who, c);
  else if (c.type === 'tactics') setTactics(state, who, c.rules);
  else if (c.type === 'patrol') {
    if (c.on) startPatrol(state, who);
    else stopPatrol(state, who, 'input');
  } else if (c.type === 'guildAsk' || c.type === 'hail') queueChatCommand(state, c);
  else if (c.type === 'chip' || c.type === 'friend' || c.type === 'poke' || c.type === 'duel')
    queueChatCommand(state, c);
  else if (c.type === 'talk') talk(state, who, c);
  else if (c.type === 'buy') buy(state, who, c);
  else if (c.type === 'sell') sell(state, who, c);
  else if (c.type === 'buyback') buyback(state, who, c);
  else if (c.type === 'mend') mend(state, who, c);
  else if (c.type === 'haggle') haggle(state, who, c);
  else if (c.type === 'loadout') swapLoadout(state, who);
  else if (c.type === 'sleep') {
    if (c.hours === undefined) sleep(state, who);
    else startSleep(state, who, c.hours);
  } else if (c.type === 'wake') wake(state, who);
  else if (c.type === 'takeRequest') takeFromBoard(state, who, c);
  else if (c.type === 'turnInRequest') handInAtBoard(state, who, c.id);
  else if (c.type === 'pinRequest') pinRequest(state, who, c.id);
  else if (c.type === 'dropRequest') dropRequest(state, who, c.id);
  else if (c.type === 'noteAdd') addNote(state, c.x, c.y, c.text);
  else if (c.type === 'noteRemove') removeNote(state, c.id);
  else if (c.type === 'travel') {
    if (c.region === undefined) travelTo(state, who, c.stone);
    else travelAcross(state, who, c.region, c.stone);
  } else if (c.type === 'wearPath') {
    if (bedNear(state, who) !== null) wearPath(state, who, c.path, c.on);
  } else if (c.type === 'showPath') {
    if (bedNear(state, who) !== null) showPath(state, who, c.path);
  } else if (c.type === 'assign') assign(state, who, c.slot, c.technique);
  applyFighterCommand(state, who, c);
}

/** Feet position for a tile corner plus offset, in sub-pixel units. For spawning and tests. */
export function feetAt(
  tileX: number,
  tileY: number,
  offX = 8,
  offY = 14,
): { x: number; y: number } {
  return { x: px(tileX * 16 + offX), y: px(tileY * 16 + offY) };
}

/** A friendship command (M6-09): a gift from a bag slot, a person's help, the partner's basket. */
function friendCommand(
  state: SimState,
  who: EntityId,
  c: { op: 'gift' | 'help' | 'basket'; npc?: string; slot?: number },
): void {
  if (c.op === 'basket') collectBasket(state, who);
  else if (c.op === 'gift' && c.npc !== undefined && c.slot !== undefined)
    giveGift(state, who, c.npc, c.slot);
  else if (c.op === 'help' && c.npc !== undefined) claimHelp(state, who, c.npc);
}
