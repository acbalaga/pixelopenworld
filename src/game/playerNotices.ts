import { NODES } from '../content/items/recipes';
import { ITEMS_BALANCE } from '../content/balance/items';
import { FORM_IDS, formFlag } from '../content/forms';
import { PIECE_BY_ID } from '../content/furniture/pieces';
import { ITEMS } from '../content/items';
import { PATHS } from '../content/paths';
import { findCreature } from '../content/registry';
import { SKILLS } from '../content/skills';
import { CROWN_STRINGS } from '../content/strings/crown';
import { FISH_STRINGS } from '../content/strings/fishing';
import { FORM_S } from '../content/strings/forms';
import { FURNITURE_STRINGS } from '../content/strings/furniture';
import { ITEM_STRINGS } from '../content/strings/items';
import { LATE } from '../content/strings/late';
import { PLAIN_TABLETS } from '../content/strings/lorePage';
import { MAP_STRINGS } from '../content/strings/map';
import { MINE_STRINGS } from '../content/strings/mines';
import { PATH_STRINGS } from '../content/strings/paths';
import { RAIL_STRINGS } from '../content/strings/rails';
import { SIGN_STRINGS } from '../content/strings/signs';
import { fill } from '../content/strings/skills';
import { TECHNIQUE_STRINGS } from '../content/strings/techniques';
import { UI_STRINGS } from '../content/strings/ui';
import { BELL_ORDER } from '../content/world/dungeons/west';
import { FIXTURES } from '../content/world/fixtures';
import { hapticFor, sfxFor, vibrate } from '../platform/combatFx';
import { type SaveReason } from '../save';
import { partNow } from '../sim/evening';
import { railNet } from '../sim/railRide';
import { requestNotice } from '../sim/requestLog';
import { feetTile } from '../sim/tide';
import { stoneName } from '../sim/waystoneAt';
import { LATE_PAGES } from '../ui/dom/latePages';
import { MirrorPanel } from '../ui/dom/mirror';
import { Notices } from '../ui/dom/notices';
import { scriptEl, scriptSay } from '../ui/dom/script';
import { caravanToast } from '../ui/menu/caravanWords';
import { fairToast } from '../ui/menu/fairToast';
import { homesteadToast } from '../ui/menu/homesteadModel';
import { marksMet } from '../ui/menu/loreModel';
import { itemName } from '../ui/menu/model';
import { singularBanner } from '../ui/menu/singularModel';
import { tamingToast } from '../ui/menu/tamingToast';
import { farNotice } from '../ui/messages/farNotice';
import { MessageRouter } from '../ui/messages/router';

import type { AudioEngine } from '../platform/audio/engine';
import type { SimEvent } from '../sim/kernel/events';
import type { CrossOut } from './crossOut';
import { pressOwn } from './ownLand';
import type { Scene } from './scene';
import type { Sheets } from './sheets';

/** What happens to the player: notices, floaters, doors seen to open, and the moves between places. */
export interface PlayerNoticeDeps {
  router: MessageRouter;
  notices: Notices;
  sheets: Sheets;
  mirror: MirrorPanel;
  /** When each door, gate or chest opened this session, for its opening frames. */
  openedAt: Map<number, number>;
  audio: AudioEngine;
  releaseKeys: () => void;
  /** The avatar came into another room. */
  roomChanged: () => void;
  requestSave: (reason: SaveReason) => void;
  askPersistence: () => void;
  crossOut: CrossOut['go'];
  /** The ground of a chunk changed: it is painted again. */
  repaint: (cx: number, cy: number) => void;
}

export function createPlayerNotices(scene: Scene, deps: PlayerNoticeDeps) {
  const { state, who, regionId, live, settings } = scene;
  const { router, notices, mirror, openedAt, releaseKeys, requestSave, askPersistence } = deps;
  const { menu, railSheet, lorePanel, talk, board, marketSheet, quaySheet } = deps.sheets;
  const W_STR = UI_STRINGS.world;
  let lastGatherQty = 1;
  /** The player has been told their bolts are weak, and has not had Focus to spare since. */
  let dimTold = false;

  /** A new room, what was picked up, gathered, fished and furnished. */
  const handsAndRoom = (e: SimEvent): boolean => {
    if (e.type === 'roomChanged' && e.who === who) {
      deps.roomChanged();
      live.fadeAt = performance.now();
      requestSave('transition');
    } else if (e.type === 'trialPassed' && e.id === who) askPersistence();
    else if (e.type === 'itemPickedUp' && e.id === who)
      router.post({
        lane: 'floater',
        text: ITEM_STRINGS[ITEMS[e.item]?.nameKey ?? ''] ?? e.item,
        key: e.item,
        amount: e.qty,
      });
    else if (e.type === 'gatherResolved' && e.id === who) lastGatherQty = e.qty;
    else if (e.type === 'gatherBite' && e.id === who) notices.toast(FISH_STRINGS.bite, 'fish.bite');
    else if (e.type === 'fishHooked' && e.id === who)
      notices.toast(FISH_STRINGS.hooked, 'fish.hooked');
    else if (e.type === 'furnitureDenied' && e.id === who)
      notices.toast(
        FURNITURE_STRINGS.denied[e.reason] ?? FURNITURE_STRINGS.denied.taken ?? '',
        'furniture.denied',
      );
    else if (e.type === 'furniturePlaced' && e.id === who)
      notices.toast(
        FURNITURE_STRINGS.placedToast.replace('{item}', itemName(PIECE_BY_ID[e.piece]?.item ?? '')),
        'furniture.placed',
      );
    else if (e.type === 'furnitureStored' && e.id === who)
      notices.toast(
        FURNITURE_STRINGS.storedToast.replace('{item}', itemName(PIECE_BY_ID[e.piece]?.item ?? '')),
        'furniture.stored',
      );
    else if (e.type === 'fishBaited' && e.id === who)
      notices.toast(FISH_STRINGS.baited, 'fish.baited');
    else if (e.type === 'fishLost' && e.id === who)
      notices.toast(
        e.reason === 'slow' ? FISH_STRINGS.lostSlow : FISH_STRINGS.lostTired,
        'fish.lost',
      );
    else if (e.type === 'fishLanded' && e.id === who && e.record)
      notices.toast(
        FISH_STRINGS.newBest.replace('{item}', itemName(e.item)).replace('{cm}', String(e.size)),
        `fish.best.${e.item}`,
      );
    else if (e.type === 'gathered' && e.id === who)
      notices.toast(
        (e.tag === 'fishing' ? W_STR.caught : W_STR.gathered)
          .replace('{n}', String(lastGatherQty))
          .replace('{item}', itemName(e.item)),
        `gather.${e.item}`,
      );
    else return false;
    return true;
  };

  /** What was refused, signs, lifts, rails, doors and chests. */
  const triesAndDoors = (e: SimEvent): boolean => {
    if (e.type === 'boltDim' && e.who === who) {
      // Said once, until Focus has come back enough for a full bolt.
      if (!dimTold) notices.toast(W_STR.boltDim, 'boltDim');
      dimTold = true;
    } else if (e.type === 'denied' && e.id === who)
      notices.toast(
        {
          cooldown: W_STR.deniedCooldown,
          stamina: W_STR.deniedStamina,
          focus: W_STR.deniedFocus,
          requires: W_STR.deniedRequires,
          skill: W_STR.deniedSkill,
          locked: W_STR.deniedLocked,
          ammo: W_STR.deniedAmmo,
          meal: W_STR.deniedMeal,
          bench: W_STR.deniedBench,
        }[e.reason],
        `denied.${e.reason}`,
      );
    else if (e.type === 'signRead' && e.kind === 'fixture.le_clock')
      notices.toast(CROWN_STRINGS.evening[partNow(state)] ?? '', e.kind);
    else if (e.type === 'signRead' && e.who === who) {
      const claim = MINE_STRINGS.names[e.kind.replace('fixture.claim_sign_', '')];
      notices.toast(
        claim
          ? fill(MINE_STRINGS.claim, { mine: claim })
          : (SIGN_STRINGS[e.kind.replace('fixture.sign_', 'sign.')] ??
              LATE.signs[e.kind.replace('fixture.', '')] ??
              ''),
        e.kind,
      );
    } else if (e.type === 'liftCalled') notices.toast(MINE_STRINGS.liftCalled);
    else if (e.type === 'liftHere') notices.toast(MINE_STRINGS.liftHere);
    else if (e.type === 'railSheet' && e.who === who) {
      const net = railNet(state);
      if (net) railSheet.do((l) => l.open(net, e.station));
    } else if ((e.type === 'railStarted' || e.type === 'railArrived') && e.who === who)
      notices.toast(
        fill(e.type === 'railStarted' ? RAIL_STRINGS.riding : RAIL_STRINGS.arrived, {
          station: RAIL_STRINGS.stations[e.to] ?? e.to,
        }),
      );
    else if (e.type === 'railBoarded' && e.who === who) notices.toast(RAIL_STRINGS.boarded);
    else if (e.type === 'railLever' && e.who === who)
      notices.toast(e.branch ? RAIL_STRINGS.leverBranch : RAIL_STRINGS.leverStraight);
    else if (e.type === 'railRefused' && e.who === who)
      notices.toast(
        RAIL_STRINGS.refused[e.reason as keyof typeof RAIL_STRINGS.refused] ??
          RAIL_STRINGS.refused.busy,
      );
    else if (e.type === 'roomReset' && e.who === who)
      notices.toast(e.count > 0 ? W_STR.roomReset : W_STR.roomResetNone);
    else if (e.type === 'doorLocked') notices.toast(W_STR.locked);
    else if (e.type === 'doorOpened') {
      openedAt.set(e.id, performance.now());
      notices.toast(W_STR.unlocked);
    } else if (e.type === 'chestOpened') {
      openedAt.set(e.id, performance.now());
      const def = FIXTURES[state.entities.comps.fixture[e.id]?.kind ?? ''];
      const parts = (def?.loot?.items ?? []).map((l) =>
        l.qty > 1 ? `${l.qty} ${itemName(l.item)}` : itemName(l.item),
      );
      if (def?.loot?.coin) parts.push(W_STR.coin.replace('{n}', String(def.loot.coin)));
      notices.toast(
        parts.length ? W_STR.chestFound.replace('{items}', parts.join(', ')) : W_STR.chestEmpty,
      );
    } else if (e.type === 'slideOpened') {
      openedAt.set(e.id, performance.now());
      notices.toast(W_STR.slid);
    } else if (e.type === 'shortcutOpened') notices.toast(W_STR.shortcut);
    else return false;
    return true;
  };

  /** Paths, techniques, skills, the Bag, the homestead and camps. */
  const gains = (e: SimEvent): boolean => {
    if (e.type === 'pathEarned' && e.who === who) {
      const def = PATHS[e.path];
      notices.toast(
        `${fill(UI_STRINGS.rest.banner, { name: PATH_STRINGS[def?.nameKey ?? ''] ?? e.path })}. ${PATH_STRINGS[def?.giftKey ?? ''] ?? ''}`,
      );
    } else if (e.type === 'techniqueLearned' && e.who === who)
      notices.toast(
        W_STR.learned.replace('{name}', TECHNIQUE_STRINGS[`${e.technique}.name`] ?? e.technique),
      );
    else if (e.type === 'skillAwakened' && e.id === who)
      notices.toast(W_STR.awakens.replace('{skill}', SKILLS[e.skill]?.name ?? e.skill));
    else if (e.type === 'itemStolen' && e.who === who)
      notices.toast(W_STR.stolen.replace('{item}', itemName(e.item)), 'stolen');
    else if (e.type === 'itemReturned' && e.who === who)
      notices.toast(W_STR.returned.replace('{item}', itemName(e.item)), 'returned');
    else if (tamingToast(state, e, who) !== null) notices.toast(tamingToast(state, e, who)!);
    else if (homesteadToast(state, e, who) !== null) {
      notices.toast(homesteadToast(state, e, who)!);
      // The ground of an outpost just claimed is drawn again, cleared (POW-M11-06B).
      if (e.type === 'outpostClaimed') deps.repaint(e.cx, e.cy);
    } else if (
      e.type === 'fixtureUsed' &&
      e.who === who &&
      pressOwn(e.kind, regionId, menu, notices)
    )
      return true;
    else if (e.type === 'workStopped' || e.type === 'handHired') {
      const say = LATE_PAGES.workers?.[e.type === 'workStopped' ? 'stopped' : 'hired'];
      const line = say?.(state, e.worker);
      if (line) notices.toast(line, `${e.type}.${e.worker}`);
    } else if (caravanToast(e, who) !== null) notices.toast(caravanToast(e, who)!);
    else if (fairToast(state, e, who) !== null) notices.toast(fairToast(state, e, who)!);
    else if (e.type === 'bagGrew' && e.who === who)
      notices.toast(W_STR.bagGrew.replace('{n}', String(e.slots)));
    else if (e.type === 'bagOverflow' && e.id === who) {
      notices.toast(
        W_STR.bagOverflow.replace('{n}', String(e.qty)).replace('{item}', itemName(e.item)),
      );
      if (e.free <= ITEMS_BALANCE.storage.nearlyFull) notices.toast(W_STR.chestFilling);
    } else if (e.type === 'bagBigEnough' && e.who === who) notices.toast(W_STR.bagBigEnough);
    else if (e.type === 'manualKnown' && e.who === who)
      notices.toast(
        W_STR.manualKnown
          .replace('{skill}', SKILLS[e.skill]?.name ?? e.skill)
          .replace('{name}', TECHNIQUE_STRINGS[`${e.technique}.name`] ?? e.technique),
      );
    else if (e.type === 'manualStudied' && e.who === who)
      notices.toast(
        W_STR.manualStudied
          .replace('{skill}', SKILLS[e.skill]?.name ?? e.skill)
          .replace('{name}', TECHNIQUE_STRINGS[`${e.technique}.name`] ?? e.technique),
      );
    else if (e.type === 'campSettled' && e.who === who) notices.toast(W_STR.campSettled);
    else if (e.type === 'campSpent' && e.who === who) notices.toast(W_STR.campSpent);
    else return false;
    return true;
  };

  /** Gates, Waystones, crossings, the mirror, old writing and borrowed shapes. */
  const placesAndWriting = (e: SimEvent): boolean => {
    if (e.type === 'gateOpened') {
      openedAt.set(e.id, performance.now());
      notices.toast(W_STR.gate);
    } else if (e.type === 'waystoneSet') {
      notices.toast(W_STR.waystone);
      // A second stone makes travel possible, so the Map opens on it (M4-07).
      if ((state.map.waystones.filter((k) => k.startsWith(`${regionId}:`)).length ?? 0) > 1)
        menu.do((l) => l.open('map'));
    } else if (
      (e.type === 'singularStep' || e.type === 'worldFirst') &&
      singularBanner(state, who, e)
    ) {
      notices.toast(singularBanner(state, who, e) as string);
    } else if (e.type === 'waystoneAttuned' && e.who === who) {
      const n = stoneName(regionId, e.stone);
      if (n) notices.toast(fill(MAP_STRINGS.attunedToast, { name: n }));
    } else if (farNotice(who, e)) {
      notices.toast(farNotice(who, e) as string);
    } else if (e.type === 'regionCross' && e.who === who) {
      void deps.crossOut(e.region, { x: e.x, y: e.y }, e.boat);
    } else if (e.type === 'traveled' && e.who === who) {
      live.fadeAt = performance.now();
      const n = stoneName(regionId, e.to);
      if (n) notices.toast(fill(MAP_STRINGS.arrived, { name: n }));
      requestSave('transition');
    } else if (e.type === 'mirrorOpened') mirror.open();
    else if (e.type === 'tabletRead') {
      releaseKeys();
      const f = state.entities.comps.fixture[e.id];
      if (f?.kind === 'fixture.tw_order') notices.openTablet({ order: BELL_ORDER });
      else if (FIXTURES[f?.kind ?? '']?.type === 'tablet') {
        const at = feetTile(f!.home);
        const line = PLAIN_TABLETS[(at.x + at.y) % PLAIN_TABLETS.length]!;
        const marks = marksMet(state, who);
        notices.openTablet({ line: scriptEl(line, marks), say: scriptSay(line, marks) });
      }
    } else if (e.type === 'loreRead' && e.who === who) {
      releaseKeys();
      lorePanel.do((l) => l.open(e.piece));
    } else if (e.type === 'lookedAt' && e.who === who) {
      releaseKeys();
      lorePanel.do((l) => l.look(e.look, e.id));
    } else if (e.type === 'formRefused' && e.who === who) notices.toast(FORM_S.no[e.why], 'form');
    else if (e.type === 'formChanged' && e.lost) notices.toast(FORM_S.lost[e.lost], 'form');
    else if (e.type === 'flagSet' && e.flag.startsWith('form.')) {
      const id = FORM_IDS.find((f) => formFlag(f) === e.flag);
      if (id) notices.toast(FORM_S.found.replace('{name}', FORM_S.names[id]), 'form');
    } else return false;
    return true;
  };

  const groups = [handsAndRoom, triesAndDoors, gains, placesAndWriting];
  const each = (e: SimEvent): void => {
    groups.some((g) => g(e));
    if ((e.type === 'requestReady' || e.type === 'requestStep') && e.who === who) {
      const line = requestNotice(state, who, e);
      if (line) notices.toast(line, `request.${e.request}`);
    }
    if (
      e.type === 'requestStarted' ||
      e.type === 'requestDropped' ||
      e.type === 'requestReady' ||
      e.type === 'trialOffered' ||
      e.type === 'trialPassed'
    )
      live.giverMarksDue = true;
    // An open panel keeps up with what happens, and every event has its sound and its buzz.
    if (talk.now) talk.now.onEvent(e);
    else talk.do((l) => l.onEvent(e));
    marketSheet.now?.onEvent(e);
    quaySheet.now?.onEvent(e);
    if (board.now) board.now.onEvent(e);
    else board.do((l) => l.onEvent(e));
    const sfx = sfxFor(
      e,
      who,
      (id) => {
        const c = state.entities.comps.ai[id]?.creature;
        return c ? findCreature(c)?.sounds : undefined;
      },
      (node) => NODES[state.entities.comps.node[node]?.kind ?? '']?.tag,
    );
    if (sfx) deps.audio.playSfx(sfx);
    const h = hapticFor(e, who);
    if (h !== null) vibrate(h, settings.get().haptics);
  };
  return (events: readonly SimEvent[]): void => {
    const spare = state.entities.comps.pools[who];
    if (spare && spare.foc * 2 > spare.focMax) dimTold = false;
    for (const e of events) each(e);
  };
}
