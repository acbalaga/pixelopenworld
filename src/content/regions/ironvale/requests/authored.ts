import { IV_GATE_RUNES, IV_REQUEST_FLAGS } from '../../../pois/ironvaleRequestSites';
import { requestDefs, requestStrings, type AuthoredRequest } from '../../../requests/authored';
import type { RequestDef } from '../../../requests/types';
import { deliver, flag, KNOWN_ANVIL, reach, REGION } from './shared';
import { IV_THREAD_STAGES } from './threads';
import { NUMBER_NINE_BUILT } from '../../../world/dungeons/ironvale';
import { MASTER_NICHE_FLAG } from '../../../world/dungeons/forgeOfAsh';
import { TERMINUS_FLAG } from '../../../world/dungeons/switchyard';
import { IV_MINIS } from '../../../world/dungeons/ironvaleMinis';

const [IM1, IM2, , , , , IM7, , IM9, IM10] = IV_MINIS;

/**
 * Ironvale's authored requests (POW-M8-08 part C2, regions/04-ironvale section 10). `row` is the
 * table's row. Where the table names a good the game does not have yet (pit props, a cart brake,
 * bolts), the job asks for what exists today: larch planks, Fine brass fittings and rivets. Counts
 * are cut where the table's would cost more to make than the job pays (r4, r11).
 *
 * Givers: a person who may become a partner (Hogg, Fen, Lark, Sabine) names no request
 * (design/13), so their rows are given by someone near their trade: Nan for the night shift's stew
 * (r3), Dirk for the pit props and the shift's song (r4, r25), Cass for heat cloth (r7) and
 * Brannoc for burn salve (r8).
 *
 * Six rows stand on dungeons and arrived with them (part B2c): r2 (the Broken Pick Cellar), r5
 * (Copperbottom Shaft 2), r6 (Number Nine), r15 (the Old Works Hall), r20 (the Assay Vault) and r24
 * (the Gorge Bridge). Hogg may become a partner, so the cellar job is the mayor's.
 *
 * Voice: plain, a little gruff, no lore. No em dashes. Titles are at most 24 characters.
 */
export const IV_AUTHORED: readonly AuthoredRequest[] = [
  {
    key: 'iv_assay_ore',
    row: 'r1',
    giver: 'npc.marta',
    title: 'Ore for the Assay',
    ask: 'Buyers down the pass want proof the deep seams are worth the climb. Bring me ten deepiron ore, Fine or better, and I will stamp the grade on every one.',
    ways: [
      {
        id: 'ore',
        label: 'Bring ten Fine deepiron ore',
        steps: [deliver('item.deepiron_ore', 10, 'npc.marta', 1)],
      },
    ],
    reward: { coin: 345, coinBefore: 240, renown: 2 },
    estMinutes: 10,
    requires: [{ awake: 'skill.mining' }, KNOWN_ANVIL],
    talk: {
      offer: 'Is the assay office busy?',
      remind: 'About the deepiron.',
      accepted: 'The deep seams are below the second level. A careful hand keeps the grade up.',
      progress: 'Ten deepiron ore, Fine or better.',
      report: 'Good grain, all of it. The buyers will have nothing to say. Here.',
    },
  },
  {
    key: 'iv_ale_rats',
    row: 'r2',
    giver: 'npc.greta',
    title: 'Rats in the Ale',
    ask: 'Tunnel rats have the Broken Pick cellar, and Hogg will not go down for a cask while they do. Clear them out, or leave three snares with me and the cellar boy can set them.',
    ways: [
      {
        id: 'clear',
        label: 'Get down through the Broken Pick cellar',
        steps: [reach(IM1, 'c1', 'c2')],
      },
      { id: 'snares', label: 'Bring three snares', steps: [deliver('item.snare', 3, 'npc.greta')] },
    ],
    reward: { coin: 120, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is the inn short of ale?',
      remind: 'About the cellar rats.',
      accepted:
        'The cellar hatch is in the lane south of the inn yard. The casks roll, if you need them to.',
      progress: 'The cellar cleared, or three snares.',
      report: 'Hogg has his casks again, and the town has its ale. Take this.',
    },
  },
  {
    key: 'iv_night_stew',
    row: 'r3',
    giver: 'npc.nan',
    title: 'Stew for the Night Shift',
    ask: 'The night shift comes up hungry and the canteen pot is thin. A miners stew, Fine or better, and I will not hear another word about it from them.',
    ways: [
      {
        id: 'stew',
        label: 'Bring a Fine miners stew',
        steps: [deliver('item.miners_stew', 1, 'npc.nan', 1)],
      },
    ],
    reward: { coin: 110, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.cooking' }],
    talk: {
      offer: 'Is the canteen short?',
      remind: 'About the stew.',
      accepted: 'Meat, frostroot and garlic, and patience. The pot does the rest.',
      progress: 'A miners stew, Fine or better.',
      report: 'That will put the shift back on its feet. Take this.',
    },
  },
  {
    key: 'iv_pit_props',
    row: 'r4',
    giver: 'npc.dirk',
    title: 'Pit Props',
    ask: 'Copperbottom is short of props and I will not send anyone under a roof I would not stand under. Eight larch planks, cut straight, and the carpenters will do the rest.',
    ways: [
      {
        id: 'planks',
        label: 'Bring eight larch planks',
        steps: [deliver('item.larch_plank', 8, 'npc.dirk')],
      },
    ],
    reward: { coin: 370, coinBefore: 160, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.woodworking' }],
    talk: {
      offer: 'Are the shafts safe?',
      remind: 'About the props.',
      accepted: 'Larch, not pine. Pine splits when the rock leans on it.',
      progress: 'Eight larch planks.',
      report: 'Straight and sound. The roof stays up another season. Here.',
    },
  },
  {
    key: 'iv_shaft_two',
    row: 'r5',
    giver: 'npc.dirk',
    title: 'Shaft 2 Is Flooded',
    ask: 'Shaft 2 took water in the spring and a good pick went down with it. Set the old pump going and get down to the drift below.',
    ways: [
      { id: 'drift', label: 'Reach the drift under Shaft 2', steps: [reach(IM2, 's1', 's2')] },
    ],
    reward: { coin: 160, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'What happened to Shaft 2?',
      remind: 'About Shaft 2.',
      accepted: 'The old mouth is by Copperbottom. The pump wants someone who knows Tinkering.',
      progress: 'The drift under Shaft 2.',
      report: 'Dry enough to work, or near it. Here.',
    },
  },
  {
    key: 'iv_canary',
    row: 'r6',
    giver: 'npc.nan',
    title: 'The Canary Went Quiet',
    ask: 'The canary by the last door of Number Nine stopped singing, and the men who went to see never said what they found. Go down to the last level and see for yourself.',
    ways: [
      {
        id: 'look',
        label: 'Reach the last level of Number Nine',
        steps: [reach(NUMBER_NINE_BUILT, 'n6', 'n7')],
      },
    ],
    reward: { coin: 220, renown: 2 },
    estMinutes: 15,
    requires: [KNOWN_ANVIL],
    talk: {
      offer: 'Why so quiet, Nan?',
      remind: 'About the canary.',
      accepted: 'Take a guarded lamp. No flame below the first level, whatever you hear.',
      progress: 'The last level of Number Nine.',
      report: 'So that is what they would not say. Better known than guessed. Take this.',
    },
  },
  {
    key: 'iv_heat_cloth',
    row: 'r7',
    giver: 'npc.cass',
    title: 'Heat Cloth',
    ask: 'My furnace hands are working in wool that scorches. Three bolts of heat cloth and they can stand at the mouth without cooking.',
    ways: [
      {
        id: 'cloth',
        label: 'Bring three heat cloth',
        steps: [deliver('item.heat_cloth', 3, 'npc.cass')],
      },
    ],
    reward: { coin: 175, coinBefore: 110, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.tailoring' }],
    talk: {
      offer: 'Is the smelter running hot?',
      remind: 'About the heat cloth.',
      accepted: 'Spring wool felted in the hot pools. Lark on Forge Street knows the trick.',
      progress: 'Three heat cloth.',
      report: 'That will save some eyebrows. Thank you.',
    },
  },
  {
    key: 'iv_burn_salve',
    row: 'r8',
    giver: 'npc.brannoc',
    title: 'Burn Salve',
    ask: 'Every smith on the street has a burn somewhere. Two pots of burn salve for the forge shelf, and no more wrapping hands in wet rags.',
    ways: [
      {
        id: 'salve',
        label: 'Bring two burn salves',
        steps: [deliver('item.burn_salve', 2, 'npc.brannoc')],
      },
    ],
    reward: { coin: 185, coinBefore: 100, renown: 1 },
    estMinutes: 8,
    requires: [{ awake: 'skill.alchemy' }],
    talk: {
      offer: 'Is the forge shelf stocked?',
      remind: 'About the salve.',
      accepted: 'Pine resin, clay, and tide essence from the deep sort. Any alchemy table will do.',
      progress: 'Two burn salves.',
      report: 'On the shelf where everyone can reach it. Here.',
    },
  },
  {
    key: 'iv_cart_brake',
    row: 'r9',
    giver: 'npc.jory',
    title: 'A Brake for Cart Six',
    ask: 'Cart six ran the buffer twice this week. The brake shoes are fine, it is the linkage. Two sets of brass fittings, Fine work or better, and she stops when she is told.',
    ways: [
      {
        id: 'fittings',
        label: 'Bring two Fine brass fittings',
        steps: [deliver('item.brass_fittings', 2, 'npc.jory', 1)],
      },
    ],
    reward: { coin: 130, coinBefore: 120, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.tinkering' }],
    talk: {
      offer: 'Is a cart giving trouble?',
      remind: 'About cart six.',
      accepted: 'Ada at the Union works keeps the good brass. Fine work, mind.',
      progress: 'Two brass fittings, Fine or better.',
      report: 'Tight as a drum. Six will stop where I want her. Here.',
    },
  },
  {
    key: 'iv_signals',
    row: 'r10',
    giver: 'npc.jory',
    title: 'Switch Tower Signals',
    ask: 'The new timetable wants the main and the copper junctions thrown to their branches, and the quarry and the mine heads left on the through line. Set all four and I will log it.',
    ways: [
      {
        id: 'levers',
        label: 'Set the four junctions to the timetable',
        steps: [flag(IV_REQUEST_FLAGS.signals)],
      },
    ],
    reward: { coin: 90, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the timetable set?',
      remind: 'About the junctions.',
      accepted: 'Main and copper to the branch, quarry and heads straight on. A lever at each.',
      progress: 'The four junctions set to the timetable.',
      report: 'Every cart where it should be. That is a quiet day for me. Here.',
    },
  },
  {
    key: 'iv_union_rivets',
    row: 'r11',
    giver: 'npc.ada',
    title: 'Rivets for the Union',
    ask: 'The Union has a winding frame to refit and every joint wants a rivet. Twelve of them, and I will not have to send to the forge for a week.',
    ways: [
      {
        id: 'rivets',
        label: 'Bring twelve rivets',
        steps: [deliver('item.rivets', 12, 'npc.ada')],
      },
    ],
    reward: { coin: 245, coinBefore: 150, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.smithing' }],
    talk: {
      offer: 'Is the works busy?',
      remind: 'About the rivets.',
      accepted: 'Deepiron, please. The frame is old, and iron will not hold it.',
      progress: 'Twelve rivets.',
      report: 'That frame will turn for another ten years. Here.',
    },
  },
  {
    key: 'iv_oath_steel',
    row: 'r12',
    giver: 'npc.brannoc',
    title: 'Steel for the Oath',
    ask: 'Gunnhild has asked for a blade and I have three on the anvil already. Forge her a deepiron sword and carry it up to Oathhold yourself. She will know whose work it is.',
    ways: [
      {
        id: 'blade',
        label: 'Bring Gunnhild a deepiron sword',
        steps: [deliver('item.sword_deepiron', 1, 'npc.gunnhild')],
      },
    ],
    reward: { coin: 245, coinBefore: 180, renown: 2 },
    estMinutes: 12,
    requires: [{ awake: 'skill.smithing' }, KNOWN_ANVIL],
    talk: {
      offer: 'Is the forge behind?',
      remind: 'About the blade for Gunnhild.',
      accepted: 'Up the north road, over the Fells. She will be in the yard.',
      progress: 'A deepiron sword, carried to Gunnhild.',
      report: 'She sent word. She said it would do, which from her is high praise. Here.',
    },
  },
  {
    key: 'iv_fell_wolves',
    row: 'r13',
    giver: 'npc.bryn',
    title: 'Wolves on the Fells',
    ask: 'A pack has been working the pens at night. I have lost one foal already. Drive them off, four of them, before they get bolder.',
    ways: [
      {
        id: 'wolves',
        label: 'Defeat four fell wolves',
        steps: [{ kind: 'defeat', creature: 'creature.fell_wolf', count: 4 }],
      },
    ],
    reward: { coin: 130, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'Are the ponies safe?',
      remind: 'About the wolves.',
      accepted: 'They come in low along the heather. Watch the north side of the pens.',
      progress: 'Four fell wolves.',
      report: 'The herd is grazing again. Thank you. Here.',
    },
  },
  {
    key: 'iv_stray_pony',
    row: 'r14',
    giver: 'npc.bryn',
    title: 'A Pony Gone Astray',
    ask: 'One of mine slipped her tether and went down toward the quarries. She is not hurt, only stubborn. Find her and I will bring her in.',
    ways: [
      {
        id: 'find',
        label: 'Find the pony, then tell Bryn',
        steps: [flag(IV_REQUEST_FLAGS.pony), { kind: 'talk', npc: 'npc.bryn' }],
      },
    ],
    reward: { coin: 90, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is a pony missing?',
      remind: 'About the stray.',
      accepted: 'West of the Quarry Cut. She likes the grass by the old spoil heaps.',
      progress: 'Find the pony in the quarries, then come back.',
      report: 'There she is, the fool. Thank you. Here.',
    },
  },
  {
    key: 'iv_old_works_hall',
    row: 'r15',
    giver: 'npc.gunnhild',
    title: 'Muster at Oathhold',
    ask: 'The old works hall has statues in it that should not move, and they do. The Oath musters for it. Join us, or go in ahead, and clear the hall to its far door.',
    ways: [
      {
        id: 'hall',
        label: 'Clear the old works hall to its far door',
        steps: [reach(IM7, 'w1', 'w2')],
      },
    ],
    reward: { coin: 200, renown: 2 },
    estMinutes: 15,
    requires: [KNOWN_ANVIL],
    talk: {
      offer: 'What is the muster for?',
      remind: 'About the old works hall.',
      accepted: 'Keep your eyes on them. They only come while you look away.',
      progress: 'The old works hall, to its far door.',
      report: 'The Oath thanks you. That hall has had too many of ours. Here.',
    },
  },
  {
    key: 'iv_shieldwall',
    row: 'r16',
    giver: 'npc.bjarte',
    title: 'The Shieldwall Drill',
    ask: 'A shield is a wall only if it stays up. Take eight blows on yours and turn them, and I will put your name on the drill board.',
    ways: [
      {
        id: 'parry',
        label: 'Parry eight blows',
        steps: [{ kind: 'perform', action: 'parry', count: 8 }],
      },
    ],
    reward: { coin: 100, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'Is the drill on today?',
      remind: 'About the shieldwall drill.',
      accepted: 'Any fight will do. Meet the blow, do not wait for it.',
      progress: 'Eight blows parried.',
      report: 'Steady. You will do in a line. Here.',
    },
  },
  {
    key: 'iv_teodor_bout',
    row: 'r17',
    giver: 'npc.teodor',
    title: "Teodor's Bout",
    ask: 'A bout is won by the first touch, and the first touch is won before the blade moves. Win three fights with a blade in a row, without being touched, and we will call it a bout.',
    ways: [
      {
        id: 'blades',
        label: 'Win three blade fights untouched',
        steps: [
          {
            kind: 'defeat',
            count: 3,
            inARow: true,
            untouched: true,
            only: { weapon: 'blades' },
          },
        ],
      },
    ],
    reward: { coin: 100, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Will you spar?',
      remind: 'About the bout.',
      accepted: 'Three in a row. One touch on you and we start again.',
      progress: 'Three blade fights in a row, untouched.',
      report: 'Clean. I have seen worse in the Oath. Here.',
    },
  },
  {
    key: 'iv_stone_songs',
    row: 'r18',
    giver: 'npc.hask',
    title: 'Stone Songs',
    ask: 'The quarry blocks come out cleaner if you ask the stone first. Raise an earth wall three times, anywhere you like, and you will hear what I mean.',
    ways: [
      {
        id: 'walls',
        label: 'Raise an earth wall three times',
        steps: [
          {
            kind: 'perform',
            action: 'technique',
            technique: 'technique.stone_earth_wall',
            count: 3,
          },
        ],
      },
    ],
    reward: { coin: 110, renown: 1 },
    estMinutes: 10,
    requires: [{ awake: 'skill.stone' }],
    talk: {
      offer: 'What are you listening to?',
      remind: 'About the stone.',
      accepted: 'Feet flat. Let it come up under you, not at you.',
      progress: 'An earth wall raised three times.',
      report: 'You heard it. Not everyone does. Here.',
    },
  },
  {
    key: 'iv_smelter_cinders',
    row: 'r19',
    giver: 'npc.cass',
    title: 'Cinders for the Smelter',
    ask: 'The smelter wants ember coal to start a heat, and the vents it comes from are deep in the old mines, where the ground still runs hot. Eight pieces, and the first heat is yours to watch.',
    ways: [
      {
        id: 'coal',
        label: 'Gather eight ember coal',
        steps: [{ kind: 'gather', item: 'item.ember_coal', count: 8 }],
      },
    ],
    reward: { coin: 90, renown: 1 },
    estMinutes: 8,
    talk: {
      offer: 'Is the smelter cold?',
      remind: 'About the ember coal.',
      accepted:
        "The third level down, in the old works, Copperbottom's second shaft or the first mine head. Keep your face out of the steam.",
      progress: 'Eight ember coal.',
      report: 'That will light her. Thank you. Here.',
    },
  },
  {
    key: 'iv_assay_vault',
    row: 'r20',
    giver: 'npc.marta',
    title: 'The Assay Vault Code',
    ask: 'The old assay vault under my office has three bells for a lock, and nobody living knows the order. The ledgers down there do. Read them and open it.',
    ways: [
      {
        id: 'vault',
        label: 'Read the old ledger and open the vault',
        steps: [
          { kind: 'read', fixtures: ['fixture.im9_ledger'], count: 1 },
          reach(IM9, 'v1', 'v2'),
        ],
      },
    ],
    reward: { coin: 150, renown: 1 },
    estMinutes: 10,
    talk: {
      offer: 'What is under the office?',
      remind: 'About the vault.',
      accepted: 'The steps are in the lane outside the office. Mind the ink, it is older than me.',
      progress: 'The ledger read, and the vault open.',
      report: 'Grades I never knew we stamped. Take this, and thank you.',
    },
  },
  {
    key: 'iv_gate_runes',
    row: 'r21',
    giver: 'npc.vintor',
    title: 'Runes on the Gate Stones',
    ask: 'The old engineers cut runes into the stones on the road to the Highgate. Three of them. Copy them out for me and I will make sense of the rest.',
    ways: [
      {
        id: 'read',
        label: 'Copy the three gate stones',
        steps: [{ kind: 'read', fixtures: [...IV_GATE_RUNES], count: 3 }],
      },
    ],
    reward: { coin: 140, renown: 2 },
    estMinutes: 12,
    requires: [KNOWN_ANVIL],
    talk: {
      offer: 'What are you reading?',
      remind: 'About the gate stones.',
      accepted: 'North past Oathhold, on the pass road. Go carefully, things come down that road.',
      progress: 'Three gate stones, copied.',
      report: 'Gear marks and a count. They were measuring something. Here, for your trouble.',
    },
  },
  {
    key: 'iv_bath_carp',
    row: 'r22',
    giver: 'npc.sulla',
    title: 'Koi for the Bathhouse',
    ask: 'The bathers like something to watch in the pools. Three ember carp from the hot springs, alive and gleaming, and the bathhouse will have its fish again.',
    ways: [
      {
        id: 'carp',
        label: 'Catch three ember carp',
        steps: [{ kind: 'gather', item: 'item.fish_ember_carp', count: 3 }],
      },
    ],
    reward: { coin: 90, renown: 1 },
    estMinutes: 8,
    requires: [{ awake: 'skill.fishing' }],
    talk: {
      offer: 'Are the pools empty?',
      remind: 'About the carp.',
      accepted: 'The warm pools by the bathhouse. They bite on anything bright.',
      progress: 'Three ember carp.',
      report: 'Look at them go. The bathers will be pleased. Here.',
    },
  },
  {
    key: 'iv_pass_visitor',
    row: 'r23',
    giver: 'npc.greta',
    title: 'What Came Down the Pass',
    ask: 'Something big came down off the high pass and the road is shut until it goes back up. The Oath is stretched thin. Deal with it, and the town will remember.',
    ways: [
      {
        id: 'defeat',
        label: 'Defeat the Rimeback',
        steps: [{ kind: 'defeat', creature: 'creature.rimeback', count: 1 }],
      },
    ],
    reward: { coin: 260, renown: 3 },
    estMinutes: 15,
    requires: [KNOWN_ANVIL],
    talk: {
      offer: 'Is the north road open?',
      remind: 'About the pass.',
      accepted: 'It stays on the high ground past Oathhold. Do not go up there lightly.',
      progress: 'The Rimeback, put down.',
      report: 'The road is open again. Anvil Rest owes you. Here.',
    },
  },
  {
    key: 'iv_gorge_bridge',
    row: 'r24',
    giver: 'npc.greta',
    title: 'The Gorge Bridge',
    ask: 'The old trestle over the gorge lost its middle planks in a storm. A carpenter could lay new ones from the timbers left on the near bank. Cross it, and the gorge path is open again.',
    ways: [{ id: 'cross', label: 'Cross the gorge trestle', steps: [reach(IM10, 'b1', 'b2')] }],
    reward: { coin: 170, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'What about the gorge?',
      remind: 'About the trestle.',
      accepted: 'The way down is in the gorge, south of the mines. The timbers are there.',
      progress: 'The gorge trestle, crossed.',
      report: 'One more road we do not have to go round. Here.',
    },
  },
  {
    key: 'iv_shift_song',
    row: 'r25',
    giver: 'npc.dirk',
    title: 'A Song at the Pick',
    ask: 'The shift comes up at dusk and goes straight to the Broken Pick. They have not had a proper song since the old fiddler left. Give them one.',
    ways: [
      {
        id: 'song',
        label: 'Sing at the Broken Pick at dusk',
        steps: [
          { kind: 'perform', action: 'song', count: 1, at: 'anvilrest.inn', phases: ['dusk'] },
        ],
      },
    ],
    reward: { coin: 80, renown: 1 },
    estMinutes: 6,
    requires: [{ awake: 'skill.performance' }],
    talk: {
      offer: 'Is the shift in good spirits?',
      remind: 'About the song.',
      accepted: 'At dusk, by the fire. Something they can stamp to.',
      progress: 'A song at the Broken Pick at dusk.',
      report: 'I heard them from the yard. Well done. Here.',
    },
  },
];

/** Every Ironvale authored request the builders and the dialogue read: the single ones, then Thread stages. */
export const IV_EVERY: readonly AuthoredRequest[] = [...IV_AUTHORED, ...IV_THREAD_STAGES];

export const ivRequestDefs = (): Record<string, RequestDef> => requestDefs(IV_EVERY, REGION);

/** What the log shows for a step that waits on a flag. */
const FLAG_STEPS: Readonly<Record<string, string>> = {
  [`${IV_REQUEST_FLAGS.signals}.step`]: "Set the four junctions to Jory's timetable",
  [`${IV_REQUEST_FLAGS.pony}.step`]: 'Find the stray pony in the quarries',
  // Set by the sim (sim/automation/claims.ts and routine.ts) for the Your Own Shaft Thread.
  'claimed:ironvale.step': 'Lease a shaft from Greta',
  'claimYield:ironvale.step': 'Have a hand fill your shaft crate',
  // Set by the Switchyard's and the Forge of Ash's chests, and by bosses (POW-M8-10).
  [`${TERMINUS_FLAG}.step`]: 'Ride to the terminus and open its strongbox',
  [`${MASTER_NICHE_FLAG}.step`]: "Open the master smith's box in the Forge of Ash",
  'cleared:boss.firedamp.step': 'Bring down the Firedamp in Number Nine',
  'cleared:boss.clatterjaw.step': 'Stop Clatterjaw in the Switchyard',
};

export const ivRequestStrings = (): Record<string, string> => ({
  ...requestStrings(IV_EVERY),
  ...FLAG_STEPS,
});
