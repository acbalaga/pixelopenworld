import { onPackRegistered } from '../registry';
/**
 * Request text (M3-11): titles at most 24 characters, the asker's own words, one line per way to
 * finish, and the templates the log and the board fill in. Plain voices, nothing about the
 * world's hidden layer. No em dashes.
 */
const TABLE: Record<string, string> = {
  // The choices every request giver shares. Each region's requests bring their own lines in their
  // pack, added when the pack is registered (POW-M8-00).
  'dlg.c_work': 'Is there any work for me?',
  'dlg.c_more': 'Anything else?',
  'dlg.rq.work': 'There is always something. Ask.',
  // Pests in the meadow (the first request).
  'request.clear_pests.title': 'Pests in the meadow',
  'request.clear_pests.ask':
    'Mosslings are chewing up the meadow gardens. Clear out four of them and I will sleep easier.',
  'request.clear_pests.defeat': 'Put the Mosslings down',

  'request.ember_pods.title': 'A seed that holds fire',
  'request.ember_pods.ask':
    'I study how a seed holds fire. The Spitblooms down in the cave keep theirs in the pods. Put two of them down and I will show you how it is done.',
  'request.ember_pods.defeat': 'Put the Spitblooms down',

  'request.old_lamps.title': 'Oil for the old lamps',
  'request.old_lamps.ask':
    'The lamps along the old road have run dry. Two flasks of lantern oil, and I will see them lit again.',
  'request.old_lamps.bring': 'Bring the oil',

  'request.cave_boar.title': 'The boar by the cave',
  'request.cave_boar.ask':
    'A Bramble Boar has taken the Rootway, the cave under the great oak on the downs. Put it down. Or slip past it unseen: a patrol dropped a satchel in the Narrow Crawl, and I want it back.',
  'request.cave_boar.defeat': 'Put the Bramble Boar down',
  'request.cave_boar.hide': 'Slip past it and fetch the satchel',

  'request.watch_supper.title': 'Supper for the watch',
  'request.watch_supper.ask':
    'The night watch has not had a proper meal in days. Three Hearty Stews would do it. Five Herbed Skewers would do as well.',
  'request.watch_supper.stew': 'Bring Hearty Stews',
  'request.watch_supper.skewers': 'Bring Herbed Skewers',

  'request.anvil_metal.title': 'Metal for the anvil',
  'request.anvil_metal.ask':
    'The anvil has gone cold for want of metal. Six copper ore, or two copper ingots, and Tobin can get back to work.',
  'request.anvil_metal.ore': 'Bring copper ore',
  'request.anvil_metal.ingots': 'Bring copper ingots',

  'request.deep_room.title': 'A stir in the root hall',
  'request.deep_room.ask':
    'something is stirring in the root hall of the cave. put down 3 spitblooms, they grow back quick. or sing it quiet, a hermit swears the courage song settles the place',
  'request.deep_room.defeat': 'Put the Spitblooms down',
  'request.deep_room.sing': 'Finish the Hum of Courage',

  // What a flag step says in the log. Never a place on a map.
  'flag.satchel_taken.step': 'Take the satchel from the Narrow Crawl',

  // The Lamplighter's Round (POW-M9-09).
  'uc.lamp.uc1_lamp_u10.step': 'Light the next lamp along, east of the stair under the inn',
  'uc.lamp.uc1_lamp_u12.step': 'Light the next lamp along, west of the stair under the inn',
  'uc.underway_lit.step': 'Light every lamp on the Underway',
  'uc.lamp.uc2_lamp_t7.step': 'Light the last lamp in the Taproots',
  'uc.lift.2.step': 'Mend the lift in the Taproots',
  'uc.lamp.uc4_lamp_l6.step': 'Light the last lamp of the Underlake',
  'secret.uc_street.step': 'Light every window at the far end of the street',
  'uc.shaft_open.step': 'Mend a lift, and come up by it',
  'uc.lamp.uc6_lamp_m6.step': 'Light the last lamp of the Lodestone Halls',
  'uc.lamp.uc7_lamp_e6.step': 'Light the one lamp of the Listening Dark',
  'uc.lamp.uc8_lamp_w7.step': 'Light the last lamp of the Weighing Rooms',
  'uc.lamp.uc9_lamp_c5.step': 'Light the last lamp of the Long Straight',
  'uc.lamp.uc10_lamp_z7.step': 'Light the lamp under everything',
  'uc.lift.6.step': 'Mend the lift in the Lodestone Halls',
  'uc.lift.7.step': 'Mend the lift in the Listening Dark',
  'uc.lift.8.step': 'Mend the lift in the Weighing Rooms',
  'uc.lift.9.step': 'Mend the lift in the Long Straight',
  'uc.lift.10.step': 'Mend the lift at the Bottom',
  'cleared:boss.weigher.step': 'Settle with the Weigher',

  // Steps, filled from the objective. `{what}` is a name from the content strings.
  'request.step.defeat': 'Defeat {n} {what}',
  'request.step.defeat.one': 'Defeat the {what}',
  'request.step.creature': 'a creature',
  'request.step.creatures': 'creatures',
  'request.step.gather': 'Gather {n} {what}',
  'request.step.gather.foraging': 'Gather {n} wild plants',
  'request.step.gather.mining': 'Mine {n} pieces of ore or stone',
  'request.step.gather.logging': 'Fell {n} logs',
  'request.step.gather.fishing': 'Land {n} fish',
  'request.step.deliver': 'Bring {n} {what} to {who}',
  'request.step.deliver.board': 'Bring {n} {what} to the {board}',
  'request.step.inBag': '{n} of {max} in your bag',
  'request.step.craft': 'Make this: {what}',
  'request.step.quality': '{what} ({quality} or better)',
  'request.quality.1': 'Fine',
  'request.quality.2': 'Superior',
  'request.quality.3': 'Masterwork',
  'request.step.perform': 'Finish {what}',
  'request.step.perform.n': 'Do {what} {n} times',
  'request.step.technique': 'any technique',
  'request.step.song': 'Play {what}',
  'request.step.song.any': 'Play a song',
  'request.step.song.n': 'Play {n} songs',
  'request.step.needs': '{text} ({skill} {n})',
  'request.step.haggle': 'Win {n} better prices at a shop counter',
  'request.step.haggle.one': 'Win a better price at a shop counter',
  'request.step.parry': 'Parry {n} blows',
  'request.step.parry.one': 'Parry a blow',
  'request.step.perfectDodge': 'Make {n} perfect dodges',
  'request.step.perfectDodge.one': 'Make a perfect dodge',
  'request.step.sleepOutdoors': 'Sleep {n} nights under the sky',
  'request.step.sleepOutdoors.one': 'Sleep a night under the sky',
  'request.step.readManual': 'Learn {n} techniques from books',
  'request.step.readManual.one': 'Learn a technique from a book',
  'request.step.fillOrder': 'Fill {n} buy orders at the Market Hall',
  'request.step.fillOrder.one': 'Fill a buy order at the Market Hall',
  'request.step.talk': 'Speak with {who}',
  'request.step.feed': 'Feed {n} {what}',
  'request.step.feed.one': 'Feed the {what}',
  'request.step.sell': 'Sell {n} things you made',
  'request.step.sell.land': 'Sell {n} things you made to shops in {land}',
  'request.step.carry': 'Take the {what} to {place}',
  'request.step.explore': 'Uncover {n} new blocks of the map',
  'request.step.explore.land': 'Uncover {n} new blocks of the map, or all of {land}',
  'request.step.lead': 'Win {n} fights with a party at your side',
  'request.step.lead.one': 'Win a fight with a party at your side',
  'request.step.tame': 'Tame {n} creatures, each won over a different way',
  'request.step.tame.one': 'Tame a creature',
  'request.step.read': 'Read {n} of the carvings',
  // What a step insists on, added to its end. The keys are the phases of the day in order.
  'request.step.duel': 'Win {n} duels',
  'request.step.duel.one': 'Win a duel',
  'request.step.sledRun': 'Reach the foot of a sled run {n} times',
  'request.step.sledRun.one': 'Reach the foot of a sled run',
  'request.step.sledRun.at': 'Ride {run} to its foot',
  'request.when.within': ', inside {n} seconds',
  'request.when.noDodge': ', without rolling',
  'request.when.noTechnique': ', with no techniques',
  'request.when.only.blades': ', with a blade',
  'request.when.only.polearms': ', with a polearm',
  'request.when.only.unarmed': ', with bare hands',
  'request.when.only.archery': ', with a bow',
  'request.when.only.heavy': ', with a heavy weapon',
  'request.when.only.ember': ', with Ember alone',
  'request.when.only.tide': ', with Tide alone',
  'request.when.only.gale': ', with Gale alone',
  'request.when.only.stone': ', with Stone alone',
  'request.when.only.hexing': ', with Hexing alone',
  'request.when.weather.blizzard': ', in a blizzard',
  'request.when.weather.blizzard_snow': ', while it snows',
  'request.when.weather.clear': ', under a clear sky',
  'request.when.dawn_day': ', before dusk',
  'request.when.dawn': ', at dawn',
  'request.when.night': ', at night',
  'request.when.dusk_night': ', after dark',
  'request.when.dusk': ', at dusk',
  'request.when.day': ', by day',
  'request.when.unseen': ', without being seen',
  'request.when.weather.clear_fog': ', in dry weather',
  'request.when.weather.rain_storm': ', in the rain',
  'request.when.market': ', on a market day',
  'request.when.unhit': ', without being hit',
  'request.when.oneFight': ', all in one fight',
  'request.when.at': ', at {place}',
  'request.when.in': ', in {place}',
  // Rooms a longer job sends the player to. A job that is only the visit says it in its own words.
  'dungeon.undermill.u2.step': 'Go down to the wheel hall under the mill',
  // Ironvale (POW-M8-08 part B2c).
  'dungeon.im1.c2.step': 'Get down past the cellar trap door',
  'dungeon.im2.s2.step': 'Get down to the drift under Shaft 2',
  'dungeon.number_nine.n7.step': 'Go down to the last level of Number Nine',
  'dungeon.number_nine.n6.step': "Go down the ladder to Number Nine's lower workings",
  'dungeon.im7.w2.step': 'Get through the old works hall to its far door',
  'dungeon.im9.v2.step': 'Open the assay vault',
  'dungeon.im10.b2.step': 'Cross the gorge trestle',
  'request.clock.step': 'Tinker with the tower clock',
  'request.barrow_lights.step': "Watch the downs by the Shepherd's Barrow after dark",
  'request.step.other': 'Do the next thing',
  // Told once to someone who stands where a request sent them, when it does not count yet.
  'request.wait.skill': 'This wants {skill} {n}. Come back when you have it.',
  'request.wait.seen': 'Someone is looking your way. Wait until nobody is.',
  'request.step.done': 'Done',
  'request.step.progress': '{n} of {max}',

  // The log and the board.
  'request.log.heading': 'Requests',
  'request.log.none': 'No requests yet. Talk to people, or look at the board in the square.',
  'request.log.ready': 'Ready to hand in',
  'request.log.done': 'Finished',
  'request.log.pin': 'Pin',
  'request.log.unpin': 'Unpin',
  'request.log.thread': '{title}, part {n} of {max}',
  'request.log.drop': 'Give up',
  'request.log.dropSure': 'Tap again to give it up',
  'request.log.after':
    'One deed counts for one request, and {title} comes first. Pin this one to put it first.',
  'request.log.dropNeeds': 'To give this up, have the {what} in your bag to hand back.',
  'request.notice.ready': '{title}: done. Tell {who}.',
  'request.notice.ready.board': '{title}: done. Tell the {board}.',
  'request.notice.step': '{title}. Next: {next}.',
  'request.log.any': 'Any one of these will do:',
  'request.reward': 'Reward: {what}',
  'request.reward.coin': '{n} coin',
  'request.reward.renown': 'Renown {n}',
  'request.board.title': 'Request board',
  // Which board a job came from, so it is handed in at the right one.
  'board.square.name': 'Hearthford board',
  'board.mossgate.name': 'Mossgate board',
  'board.port_brine.name': 'Port Brine board',
  'board.stiltwater.name': 'Stiltwater board',
  'board.highhearth.name': 'Highhearth board',
  'board.mirage.name': 'Mirage board',
  'request.board.empty': 'Nothing is posted. New jobs go up at dawn.',
  'request.board.head': '{n} of {max} jobs in hand. New jobs in {t}.',
  'request.board.minute': '1 minute',
  'request.board.minutes': '{n} minutes',
  'request.board.new': 'Posted today',
  'request.board.take': 'Take it',
  'request.board.takeDone': 'Take it and hand in',
  'request.board.turnInAll': 'Hand in all {n}',
  'request.board.turnIn': 'Hand in',
  'request.board.yours': 'Your jobs from this board',
  'request.board.full': 'You are carrying as many jobs as you can manage.',
  'request.board.close': 'Close',

  // Standing requests, made at dawn from what the region needs.
  'request.standing.gather.title': 'Bring {n} {what}',
  // The ask a gather job stored before POW-M4-22A carries. Kept so those requests still read.
  'request.standing.gather.ask':
    'We are short of {what}. Bring {n} to the board, from wherever it grows.',
  'request.standing.gather.ask.foraging':
    'We are short of {what}. Bring {n} to the board, from wherever it grows.',
  'request.standing.gather.ask.mining':
    'We are short of {what}. Bring {n} to the board, dug from wherever you find it.',
  'request.standing.gather.ask.logging':
    'We are short of {what}. Bring {n} to the board, cut from wherever it stands.',
  'request.standing.gather.ask.fishing':
    'We are short of {what}. Bring {n} to the board, landed from wherever they bite.',
  'request.standing.gather.way': 'Bring them to the board',
  'request.standing.deliver.title': 'Stock for the shelf',
  'request.standing.deliver.ask':
    '{who} has run out of {what}. Bring {n} to {who} and the board will pay you.',
  'request.standing.deliver.way': 'Bring them',
  'request.standing.defeat.title': 'Thin out {what}',
  'request.standing.defeat.ask': 'The {what} are getting bold. Put {n} down and tell the board.',
  'request.standing.defeat.way': 'Put them down',
  // Bounties in the Unwritten (POW-M11-08).
  'request.bounty.title': '{what}',
  'request.bounty.ask':
    'A bounty in the Unwritten. It keeps about {n} steps {dir} of {from}, in the {land}. The land there is tier {tier}. Put it down and tell the board.',
  'request.bounty.way': 'Hunt it',
  'request.bounty.from.peatcut': 'the way out past Peatcut',
  'request.bounty.from.last_posts': 'the way out past the Last Posts',
  'request.bounty.from.salt_pan': 'the way out on the salt pan',
  'request.bounty.from.the_white': 'the way out through the White',
};

/** Adds a pack's strings to a table. A key the table already has keeps its text. */
export function addPackStrings(
  table: Record<string, string>,
  add: Readonly<Record<string, string>>,
): void {
  for (const [k, v] of Object.entries(add)) if (!(k in table)) table[k] = v;
}

onPackRegistered((p) => addPackStrings(TABLE, p.strings.requests));

/** Request text: the shared lines and those of every registered pack. */
export const REQUEST_STRINGS: Readonly<Record<string, string>> = TABLE;
