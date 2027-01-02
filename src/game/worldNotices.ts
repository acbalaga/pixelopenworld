import { AUTOMATION as A } from '../content/balance/automation';
import { BOAT_TIERS } from '../content/balance/boats';
import { PLACE_NAMES } from '../content/chat/names';
import { CROP_NAMES } from '../content/farming/crops';
import { BOAT_STRINGS } from '../content/strings/boats';
import { CROWN_STRINGS } from '../content/strings/crown';
import { DESERT_STRINGS } from '../content/strings/desert';
import { EVENT_STRINGS } from '../content/strings/events';
import { COOK_STRINGS, FARM_STRINGS } from '../content/strings/farming';
import { FRIEND_STRINGS } from '../content/strings/friends';
import { FROST_STRINGS } from '../content/strings/frost';
import { FURNITURE_STRINGS } from '../content/strings/furniture';
import { GUILD_STRINGS } from '../content/strings/guild';
import { ANIMAL_NAMES, PEN_STRINGS } from '../content/strings/husbandry';
import { ITEM_STRINGS } from '../content/strings/items';
import { PIECE_LINES } from '../content/strings/itemsUndercroft';
import { MAIL_STRINGS } from '../content/strings/mail';
import { MARKET_STRINGS } from '../content/strings/market';
import { MIRE_STRINGS } from '../content/strings/mire';
import { PIT_HONOR_NAMES, PIT_STRINGS } from '../content/strings/pit';
import { TIDE_STRINGS } from '../content/strings/tide';
import { UI_STRINGS } from '../content/strings/ui';
import { GUILDS } from '../content/travelers/guilds';
import type { CampId } from '../content/world/camps';
import { FIXTURES } from '../content/world/fixtures';
import { SLED_RUNS } from '../content/world/sledRuns';
import { CROWN_JUMP } from '../content/world/undercroftStairs';
import { underView } from '../render/under/hook';
import { openOffer } from '../sim/chat/social';
import { isHot } from '../sim/desert';
import { waitText } from '../sim/requestLog';
import { capTicks, type SettleReport } from '../sim/settle';
import { collectAll } from '../sim/settle/collect';
import { feetTile, nextTurns } from '../sim/tide';
import { profileOf } from '../sim/travelers/entities';
import { identitiesOf } from '../sim/travelers/generate';
import { Notices } from '../ui/dom/notices';
import { showWelcomeBack } from '../ui/dom/welcomeBack';
import { penName } from '../ui/menu/homesteadModel';
import { whereAbouts } from '../ui/menu/mapTags';
import { clockView, itemName } from '../ui/menu/model';
import { patrolNotice } from '../ui/menu/patrolModel';
import { MessageRouter } from '../ui/messages/router';
import { MessageView } from '../ui/messages/view';

import type { SimEvent } from '../sim/kernel/events';
import type { Scene } from './scene';
import type { Sheets } from './sheets';

/**
 * What happens in the world, in words and opened sheets: each event of a tick goes to the first group
 * that knows it.
 */
export interface WorldNoticeDeps {
  root: HTMLElement;
  router: MessageRouter;
  notices: Notices;
  messageView: MessageView;
  sheets: Sheets;
  sleepCard: { open: () => void; close: () => void };
  /** Rings in the water and clouds in the air that an event leaves behind. */
  ripples: { x: number; y: number; born: number; bubbles: boolean }[];
  brews: { x: number; y: number; radius: number; kind: string; born: number }[];
  /** Dev builds show where each chat line came from (`?chatdebug=1`). */
  chatDebug: boolean;
  /** The player came off the edge of the Crown, and is told so where they come down (POW-M9-09). */
  fell: boolean;
}

export function createWorldNotices(scene: Scene, deps: WorldNoticeDeps) {
  const { state, who, regionId, apos, crownView } = scene;
  const { root, router, notices, messageView, ripples, brews, chatDebug } = deps;
  const {
    travelerCard,
    mailSheet,
    partySheet,
    guildSheet,
    pitSheet,
    plotSheet,
    houseSheet,
    pieceSheet,
    penSheet,
    marketSheet,
    quaySheet,
    stallSheet,
    boatSheet,
    partyFrames,
  } = deps.sheets;
  const ids = identitiesOf(state.seed);
  const system = (text: string): void => router.post({ lane: 'chat', channel: 'system', text });
  const mireLine = (text: string): void => notices.toast(text, 'mire');
  const frostLine = (text: string): void => notices.toast(text, 'frost');

  /** A sheet to open, a sleep begun or over, and Patrol. */
  const sheetsAndSleep = (e: SimEvent): boolean => {
    if (e.type === 'travelerInspect')
      travelerCard.do((l) => l.open(profileOf(state, e.slot), state));
    else if (e.type === 'mailOpened') mailSheet.do((l) => l.open());
    else if (e.type === 'sleepStarted' && e.who === who) deps.sleepCard.open();
    else if (e.type === 'woke' && e.who === who) {
      deps.sleepCard.close();
      const rep = e.report as SettleReport;
      scene.live.lastAwayMs = rep.awayMs;
      if (rep.awayMs >= A.welcome.minMinutes * 60_000)
        void showWelcomeBack(root, rep, capTicks(state) / A.hourTicks).then(() =>
          collectAll(state, who),
        );
      else collectAll(state, who);
    } else if (
      (e.type === 'patrolStarted' || e.type === 'patrolStopped' || e.type === 'patrolRefused') &&
      e.who === who
    ) {
      const t = patrolNotice(state, e);
      if (t) notices.toast(t, 'patrol');
    } else if (e.type === 'partyBoardOpened') partySheet.do((l) => l.open());
    else if (e.type === 'guildHallOpened') guildSheet.do((l) => l.open(e.hall));
    else if (e.type === 'pitBoardOpened') pitSheet.do((l) => l.open());
    // Farming (M6-02): the plot sheet, and a word when something cannot be done.
    else if (e.type === 'plotOpened') plotSheet.do((l) => l.open(e.plot));
    else return false;
    return true;
  };

  /** Houses, visitors, plots, pens, the kitchen and the shop. */
  const homeAndFarm = (e: SimEvent): boolean => {
    // Housing (M6-13): the offer on a house door, and a word when a sale is refused.
    if (e.type === 'houseOffered' && e.id === who) houseSheet.do((l) => l.open(e.plot));
    else if (e.type === 'houseDenied' && e.id === who)
      notices.toast(FURNITURE_STRINGS.house.denied[e.reason] ?? '', 'house.denied');
    else if (e.type === 'innPaid' && e.id === who)
      notices.toast(FURNITURE_STRINGS.house.innPaid.replace('{coin}', String(e.coin)), 'house.inn');
    else if (e.type === 'visitorArrived' && e.who === who)
      notices.toast(
        FURNITURE_STRINGS.visit.arrived.replace(
          '{name}',
          identitiesOf(state.seed)[e.slot]?.handle ?? '',
        ),
        'visit.arrived',
      );
    else if (e.type === 'visitorSays' && e.who === who) {
      const piece = (ITEM_STRINGS[`item.furn_${e.piece}.name`] ?? e.piece).toLowerCase();
      const text = (FURNITURE_STRINGS.visit.lines[e.t] ?? '').replace('{furniture}', piece);
      notices.toast(
        `${identitiesOf(state.seed)[e.slot]?.handle ?? ''}: ${text}`,
        `visit.says.${e.t}`,
      );
    } else if (e.type === 'pieceOpened' && e.who === who) pieceSheet.do((l) => l.open(e.piece));
    else if (e.type === 'potGrowing' && e.who === who)
      notices.toast(FURNITURE_STRINGS.piece.potGrowing, 'pot.growing');
    else if (e.type === 'potHarvested' && e.who === who)
      notices.toast(FURNITURE_STRINGS.piece.potHarvested, 'pot.harvested');
    else if (e.type === 'houseBought' && e.id === who)
      notices.toast(
        e.plot > 2 ? FURNITURE_STRINGS.house.wagon.bought : FURNITURE_STRINGS.house.bought,
        'house.bought',
      );
    else if (e.type === 'farmRefused') {
      const t = FARM_STRINGS.refused[e.why];
      if (t) notices.toast(t);
    } else if (e.type === 'canFilled') notices.toast(FARM_STRINGS.filled);
    // Husbandry (M6-03): the pen sheet, an animal's card, and a word for each thing done.
    else if (e.type === 'penOpened') penSheet.do((l) => l.open(e.pen));
    else if (e.type === 'penRefused') {
      const t = PEN_STRINGS.refused[e.why];
      if (t) notices.toast(t);
    } else if (e.type === 'tended' && e.op === 'pet') penSheet.do((l) => l.open(e.pen, e.slot));
    else if (e.type === 'animalNamed') penSheet.do((l) => l.open(e.pen));
    else if (e.type === 'goodsCollected')
      notices.toast(PEN_STRINGS.collected.replace('{n}', String(e.qty)));
    else if (e.type === 'animalBought') {
      const a = state.husbandry.pens[e.pen]?.animals.at(-1);
      if (a)
        notices.toast(
          PEN_STRINGS.bought
            .replace('{name}', a.name)
            .replace('{kind}', ANIMAL_NAMES[e.kind]?.one ?? e.kind)
            .replace('{pen}', penName(state, e.pen)),
        );
    }
    // Cooking (M6-04).
    else if (e.type === 'campMeal' && e.who === who) notices.toast(COOK_STRINGS.campMeal);
    else if (e.type === 'milled') notices.toast(COOK_STRINGS.milled);
    else if (e.type === 'foodShared')
      notices.toast(
        COOK_STRINGS.shared
          .replace('{item}', ITEM_STRINGS[`${e.item}.name`] ?? e.item)
          .replace('{handle}', identitiesOf(state.seed)[e.slot]?.handle ?? ''),
      );
    else if (e.type === 'seedLearned')
      notices.toast(FARM_STRINGS.learned.replace('{crop}', CROP_NAMES[e.crop]?.crop ?? e.crop));
    else if (e.type === 'giantGrew') notices.toast(FARM_STRINGS.giantGrew);
    else if (e.type === 'marketOpened') marketSheet.do((l) => l.open());
    else if (e.type === 'quayOpened') quaySheet.do((l) => l.open(e.stall));
    else if (e.type === 'stallOpened') stallSheet.do((l) => l.open(e.stall));
    else if (e.type === 'stallDenied') stallSheet.do((l) => l.deny(e.reason));
    else if (e.type === 'shopDone' || e.type === 'shopSold') stallSheet.now?.refresh();
    else return false;
    return true;
  };

  /** The tide, and the water of the Sunken Mire. */
  const tideAndMire = (e: SimEvent, now: number): boolean => {
    // The tide (POW-M8-04 part C): the bells and the washed-up line go to System.
    if (e.type === 'tideBell')
      system(
        e.bell === 'harbor'
          ? TIDE_STRINGS.harborBell[e.kind === 'high' ? 'high' : 'low']
          : TIDE_STRINGS.lampwickBell[e.kind === 'warn' ? 'warn' : 'flood'],
      );
    else if (e.type === 'tideStranded' && e.who === who)
      // On the screen, not only in the log: it moves the player (POW-M9-28).
      notices.toast(
        `${e.cause === 'swim' ? TIDE_STRINGS.washedAshore : TIDE_STRINGS.stranded} ${whereAbouts(feetTile(apos), regionId, state.map.waystones)}`.trim(),
        'sea',
      );
    // Sunken Mire's water (POW-M9-02): rings and bubbles, and a line for what changed.
    else if (e.type === 'ripple' || e.type === 'bubbles')
      ripples.push({ x: e.x, y: e.y, born: now, bubbles: e.type === 'bubbles' });
    else if (e.type === 'badWater' && e.who === who) mireLine(MIRE_STRINGS.badWater);
    else if (e.type === 'noBadWater' && e.who === who) mireLine(MIRE_STRINGS.noBadWater);
    else if (e.type === 'poolCleared' && e.who === who) mireLine(MIRE_STRINGS.cleared);
    else if (e.type === 'stilts' && e.who === who)
      mireLine(
        e.on
          ? MIRE_STRINGS.stiltsUp
          : e.knocked
            ? MIRE_STRINGS.stiltsKnocked
            : MIRE_STRINGS.stiltsDown,
      );
    else if (e.type === 'dive' && e.step === 'back' && e.who === who)
      mireLine(MIRE_STRINGS.diveBack);
    else return false;
    return true;
  };

  /** Frostspine, the Glass Desert and the Crown. */
  const coldSandAndSky = (e: SimEvent, now: number): boolean => {
    // Frostspine (POW-M9-04): the cold, the walls, the sled and the bell.
    if (e.type === 'cold' && e.who === who)
      frostLine((isHot(state) ? DESERT_STRINGS : FROST_STRINGS)[e.step]);
    // The Glass Desert (POW-M9-06): the storm's warning, the wells, and the moving city.
    else if (e.type === 'stormWarning') frostLine(DESERT_STRINGS.storm);
    else if (e.type === 'campMoved' && e.who === who)
      frostLine(
        (e.inside ? DESERT_STRINGS.movedInside : DESERT_STRINGS.moved).replace(
          '{well}',
          DESERT_STRINGS.wells[e.to as CampId],
        ),
      );
    else if (e.type === 'well' && e.who === who)
      frostLine(e.filled ? DESERT_STRINGS.filled : DESERT_STRINGS.drank);
    else if (e.type === 'waterSkin' && e.who === who)
      frostLine(
        e.ok
          ? DESERT_STRINGS.skin.replace('{n}', String(e.left))
          : e.left === 0
            ? DESERT_STRINGS.skinEmpty
            : DESERT_STRINGS.skinNo,
      );
    else if (e.type === 'wayShut' && e.who === who)
      frostLine(
        { ...DESERT_STRINGS.shut, ...CROWN_STRINGS.shut }[
          e.why as keyof (typeof DESERT_STRINGS.shut & typeof CROWN_STRINGS.shut)
        ],
      );
    // The Crown (POW-M9-08): the drift, storms, the forge and the iron door.
    else if (e.type === 'tumbled' && e.who === who) frostLine(CROWN_STRINGS.tumbled);
    else if (e.type === 'fell' && e.who === who && state.region === 'crown')
      frostLine(
        e.amount > 0 ? CROWN_STRINGS.fell.replace('{n}', String(e.amount)) : CROWN_STRINGS.fellSoft,
      );
    else if (e.type === 'stoneCalled' && e.who === who)
      frostLine(CROWN_STRINGS.call[e.ok ? 'ok' : (e.why ?? 'far')]);
    else if (e.type === 'boltComing') {
      if (!e.drawn) frostLine(CROWN_STRINGS.bolt);
    } else if (e.type === 'boltStruck') crownView.now?.strike(e.x, e.y, now);
    else if (e.type === 'stepGone' && e.who === who)
      frostLine(CROWN_STRINGS.stepGone.replace('{n}', String(e.amount)));
    else if (e.type === 'dialTurned' && e.who === who) {
      const def = FIXTURES[state.entities.comps.fixture[e.id]?.kind ?? ''];
      const said = def?.callsBack ? CROWN_STRINGS.yours : CROWN_STRINGS.orders[e.at];
      if (said && def?.sprite?.startsWith('prop.eg_board')) frostLine(said);
    } else if (e.type === 'evening' && e.who === who)
      frostLine(CROWN_STRINGS.evening[e.part] ?? '');
    else if (e.type === 'channel') {
      const said = (CROWN_STRINGS.channel as Record<string, Record<string, string> | undefined>)[
        e.boss
      ]?.[e.step];
      if (said) frostLine(said);
    } else if (e.type === 'drill') frostLine(CROWN_STRINGS.drill[e.step]);
    else if (e.type === 'relieve' && e.who === who) frostLine(CROWN_STRINGS.relieve[e.step]);
    else if (e.type === 'ironDoor' && e.who === who) frostLine(CROWN_STRINGS.ironDoor);
    else if (e.type === 'offering' && e.who === who)
      frostLine(
        e.missing.length > 0
          ? CROWN_STRINGS.forge.wants.replace(
              '{list}',
              e.missing.map((m) => `${m.qty} ${itemName(m.item)}`).join(', '),
            )
          : CROWN_STRINGS.forge.lit,
      );
    else if (e.type === 'handWarmer' && e.who === who)
      frostLine(e.ok ? FROST_STRINGS.warmer : FROST_STRINGS.warmerNo);
    else if (e.type === 'slipped' && e.who === who) frostLine(FROST_STRINGS.slipped);
    else if (e.type === 'sled' && e.who === who) {
      if (e.step === 'noSnow' || e.step === 'spill') frostLine(FROST_STRINGS[e.step]);
    } else if (e.type === 'sledRun' && e.who === who)
      notices.toast(
        (e.best ? FROST_STRINGS.best : FROST_STRINGS.run)
          .replace('{run}', SLED_RUNS.find((r) => r.id === e.run)?.name ?? '')
          .replace('{time}', `${(e.ticks / 30).toFixed(1)} s`),
        'frost.run',
      );
    else if (e.type === 'blizzardBell') frostLine(FROST_STRINGS.bell);
    else if (e.type === 'charmBell' && e.who === who)
      frostLine(e.of === 'sandstorm' ? DESERT_STRINGS.charm : FROST_STRINGS.charm);
    else return false;
    return true;
  };

  /** What the rooms and bosses of the far dungeons do. */
  const dungeons = (e: SimEvent, now: number): boolean => {
    // Its dungeons (POW-M9-05 part A): the roof, the flame, the bosses' turns, and the watch.
    if (e.type === 'roofFell') {
      brews.push({
        x: Math.round(e.x),
        y: Math.round(e.y),
        radius: e.radius,
        kind: 'snow',
        born: now,
      });
      frostLine(FROST_STRINGS.roofFell);
    } else if (e.type === 'dug' && e.who === who) frostLine(FROST_STRINGS.dug);
    else if (e.type === 'flame' && e.who === who) frostLine(FROST_STRINGS.flame[e.step]);
    else if (e.type === 'keepStill' && e.who === who) frostLine(FROST_STRINGS.keepStill);
    else if (e.type === 'vigilWait' && e.who === who) notices.toast(waitText(e), 'request.wait');
    else if (e.type === 'shattered') frostLine(FROST_STRINGS.shattered[e.step]);
    else if (e.type === 'doused') frostLine(FROST_STRINGS.doused);
    else if (e.type === 'bossCrash') frostLine(FROST_STRINGS.bossCrash);
    else if (e.type === 'nightWatch' && e.who === who) frostLine(FROST_STRINGS.nightWatch[e.step]);
    // The Glass Desert's dungeons (POW-M9-07 part A).
    else if (e.type === 'slotUsed' && e.who === who) {
      const plank = e.item === 'item.gd_plank';
      const S = DESERT_STRINGS.slot;
      frostLine(
        (plank ? (e.step === 'taken' ? S.lifted : S.laid) : S[e.step]).replace(
          '{item}',
          itemName(e.item),
        ),
      );
    } else if (e.type === 'wokeRoom' && e.who === who) frostLine(DESERT_STRINGS.woke);
    else if (e.type === 'handsWet' && e.who === who) frostLine(DESERT_STRINGS.wet);
    else if (e.type === 'turnedBack') frostLine(DESERT_STRINGS.turnedBack);
    else if (e.type === 'decree')
      frostLine(
        e.step === 'made'
          ? DESERT_STRINGS.decree.made[e.rule]
          : e.step === 'broken'
            ? DESERT_STRINGS.decree.fined
            : DESERT_STRINGS.decree.lifted,
      );
    else if (e.type === 'bossDrag') frostLine(DESERT_STRINGS.drags);
    else if (e.type === 'basking') frostLine(DESERT_STRINGS.basking[e.step]);
    else if (e.type === 'sandFall') {
      frostLine(DESERT_STRINGS.sandFall[e.hit ? 'hit' : 'miss']);
      brews.push({
        x: Math.round(e.x),
        y: Math.round(e.y),
        radius: 34,
        kind: 'sand',
        born: now,
      });
    }
    // Sunken Mire's dungeons (POW-M9-03 part A).
    else if (e.type === 'brewCloud')
      brews.push({
        x: Math.round(e.x),
        y: Math.round(e.y),
        radius: e.radius,
        kind: e.salt ? 'salt' : 'brew',
        born: now,
      });
    else if (e.type === 'mark' && (e.who === who || e.step === 'passed'))
      mireLine(MIRE_STRINGS.mark[e.who === who ? e.step : 'gave']);
    else if (e.type === 'followed' && e.who === who)
      mireLine(e.done ? MIRE_STRINGS.followed : MIRE_STRINGS.following);
    else if (e.type === 'poolFed' && e.who === who)
      mireLine(MIRE_STRINGS.given.replace('{item}', itemName(e.fish)));
    else if (e.type === 'bossDrank') mireLine(MIRE_STRINGS.drank);
    else return false;
    return true;
  };

  /** Boats, a tool that is missing, and the tide board. */
  const boatsAndTools = (e: SimEvent): boolean => {
    // Boats (POW-M8-05 part B): the sheet, and a System line for each thing that happens.
    if (e.type === 'boatSheet' && e.who === who) boatSheet.do((l) => l.open(e.mode));
    else if (e.type === 'gatherRefused' && e.id === who)
      system(UI_STRINGS.needsTool.replace('{tool}', UI_STRINGS.toolNames[e.tool] ?? `a ${e.tool}`));
    else if (e.type === 'boatRefused' && e.who === who) {
      const t = BOAT_STRINGS.refused[e.reason];
      if (t) system(t);
    } else if (e.type === 'boatHold' && e.who === who) boatSheet.do((l) => l.open());
    else if (e.type === 'boatBuilt' && e.who === who) {
      router.post({
        lane: 'chat',
        channel: 'system',
        text: BOAT_STRINGS.built.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name),
      });
      boatSheet.do((l) => l.open());
    } else if (e.type === 'boatRepaired' && e.who === who) {
      system(BOAT_STRINGS.repaired.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name));
      boatSheet.do((l) => l.open());
    } else if (e.type === 'boatBoarded' && e.who === who)
      system(BOAT_STRINGS.boarded.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name));
    else if (e.type === 'boatLeft' && e.who === who)
      system(
        BOAT_STRINGS.left.replace(
          '{dock}',
          BOAT_STRINGS.docks[e.dock as keyof typeof BOAT_STRINGS.docks] ?? '',
        ),
      );
    else if (e.type === 'boatTurnedBack' && e.who === who)
      system(BOAT_STRINGS.turnedBack[e.tier] ?? '');
    else if (e.type === 'seaHazard' && e.who === who) system(BOAT_STRINGS[e.kind]);
    else if (e.type === 'seaStorm' && e.who === who)
      router.post({
        lane: 'chat',
        channel: 'system',
        text: BOAT_STRINGS.storm.replace('{boat}', BOAT_STRINGS.tiers[e.tier].name),
      });
    else if (e.type === 'boatWrecked' && e.who === who)
      system(
        BOAT_STRINGS.wrecked.replace(
          '{dock}',
          BOAT_STRINGS.docks[
            (state.boats.owned[e.tier]?.at ?? '') as keyof typeof BOAT_STRINGS.docks
          ] ?? '',
        ),
      );
    else if (e.type === 'fixtureUsed' && e.who === who && e.kind === 'fixture.tide_board')
      notices.toast(
        nextTurns(state.worldTick, 2)
          .map((t) => TIDE_STRINGS.board[t.kind].replace('{time}', clockView(t.tick).hhmm))
          .join(' '),
        e.kind,
      );
    else return false;
    return true;
  };

  /** World events, raids, guilds, the market, parties, mail and duels. */
  const townAndTrade = (e: SimEvent, now: number): boolean => {
    // World events (M5-11): announced and begun in the System channel.
    if (e.type === 'worldEventSoon') {
      const t = EVENT_STRINGS.soon[e.kind];
      if (t) system(t.replace('{m}', String(e.inMin)));
    } else if (e.type === 'worldEventStarted') {
      const t = EVENT_STRINGS.started[e.kind];
      if (t) system(t.replace('{place}', PLACE_NAMES[e.site] ?? 'Hearthford'));
    } else if (e.type === 'raidEnded')
      system(e.won ? EVENT_STRINGS.raidWon : EVENT_STRINGS.raidLost);
    else if (e.type === 'eventRewarded')
      notices.toast(EVENT_STRINGS.reward.replace('{coin}', String(e.coin)));
    else if (e.type === 'raidMustered') notices.toast(EVENT_STRINGS.mustered);
    else if (e.type === 'guildGoalRefused') notices.toast(GUILD_STRINGS.refusedQuality);
    else if (e.type === 'invasionRenown') notices.toast(EVENT_STRINGS.renown);
    else if (e.type === 'marketSold')
      notices.toast(
        MARKET_STRINGS.sold
          .replace('{qty}', String(e.qty))
          .replace('{item}', ITEM_STRINGS[`${e.item}.name`] ?? e.item),
      );
    else if (e.type === 'pitHonor')
      notices.toast(PIT_STRINGS.honorEarned.replace('{honor}', PIT_HONOR_NAMES[e.tier] ?? ''));
    else if (e.type === 'guildJoined' || e.type === 'guildLeft') {
      const name = GUILDS.find((g) => g.id === e.guild)?.name ?? '';
      notices.toast(
        (e.type === 'guildJoined' ? GUILD_STRINGS.joined : GUILD_STRINGS.left).replace(
          '{guild}',
          name,
        ),
      );
      if (guildSheet.now?.isOpen) guildSheet.now?.refresh();
    } else if (e.type === 'guildGoalDone')
      notices.toast(GUILD_STRINGS.goalDone.replace('{coin}', String(e.coin)));
    else if (e.type === 'partyLootRoll') partyFrames.showRoll(state, e, now);
    else if (partySheet.now?.isOpen && (e.type === 'partyJoined' || e.type === 'partyLeft'))
      partySheet.now?.refresh();
    else if (e.type === 'mailArrived') notices.toast(MAIL_STRINGS.arrived);
    else if (e.type === 'duelStarted') notices.toast(FRIEND_STRINGS.duel.begins);
    else if (e.type === 'duelEnded')
      notices.toast(
        e.result === 'player'
          ? FRIEND_STRINGS.duel.won
          : e.result === 'traveler'
            ? FRIEND_STRINGS.duel.lost
            : FRIEND_STRINGS.duel.draw,
      );
    else return false;
    return true;
  };

  /** What Travelers and the player say. */
  const chat = (e: SimEvent): boolean => {
    if (e.type === 'travelerSpoke') {
      router.post({
        lane: 'chat',
        from: ids[e.slot]?.handle ?? 'someone',
        text: chatDebug ? `${e.text} [${e.template} ${e.source}]` : e.text,
        channel: e.channel,
        toYou: e.toYou === true,
      });
      messageView.heard(e.slot, e.channel);
      if (e.chips.length > 0) {
        const channel = e.channel === 'whisper' ? 'whisper' : 'local';
        const first = e.chips[0]!.id;
        messageView.offer({
          slot: e.slot,
          from: ids[e.slot]?.handle ?? 'someone',
          chips: e.chips,
          channel,
          follow: e.follow === true,
          // The sim decides how long an answer keeps: the chips never outlive it.
          live: () => openOffer(state, e.slot, channel)?.chips[0] === first,
        });
      }
    } else if (e.type === 'playerSpoke')
      router.post({
        lane: 'chat',
        text: e.text,
        channel: e.channel,
        mine: true,
        to: ids[e.slot]?.handle ?? 'someone',
      });
    else if (e.type === 'chatMissed') {
      messageView.heard(e.slot, e.channel);
      router.post({
        lane: 'chat',
        text: FRIEND_STRINGS.chips.missed[e.why].replace(
          '{name}',
          ids[e.slot]?.handle ?? 'someone',
        ),
        channel: e.channel,
        toYou: true,
      });
    } else return false;
    return true;
  };

  const groups = [
    sheetsAndSleep,
    homeAndFarm,
    tideAndMire,
    coldSandAndSky,
    dungeons,
    boatsAndTools,
    townAndTrade,
    chat,
  ];
  const each = (e: SimEvent, now: number): void => {
    const under = underView()?.says(state, e, who);
    if (under) frostLine(under);
    if (e.type === 'under' && (e.step === 'north' || e.step === 'coat') && e.who === who)
      frostLine(PIECE_LINES[e.step]);
    groups.some((g) => g(e, now));
  };
  const onEvents = (events: readonly SimEvent[], now: number): void => {
    for (const e of events) each(e, now);
  };
  let fell = deps.fell;
  /** What is said where the player stands, once: a boat brought in, or the fall from the Crown. */
  const arrivals = (x: number, y: number): void => {
    if (state.cameIn) {
      delete state.cameIn;
      const b = BOAT_TIERS.map((t) => state.boats.owned[t]).find((o) => o);
      const dock = BOAT_STRINGS.docks[b?.home as keyof typeof BOAT_STRINGS.docks];
      if (dock) notices.toast(BOAT_STRINGS.cameIn.replace('{dock}', dock), 'sea');
    }
    if (fell) {
      fell = false;
      if (Math.hypot(x / 16 - CROWN_JUMP.down.x, y / 16 - CROWN_JUMP.down.y) < 4)
        frostLine(CROWN_STRINGS.jump);
    }
  };
  return { onEvents, arrivals };
}
