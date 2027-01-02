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
    ask: 'Buyers down the pass keep telling me that deep ore is shallow ore with a story attached. I do not argue with people. I weigh things at them. Ten deepiron ore, Fine or better, and I will stamp the grade on every lump and post them the receipt.',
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
      accepted:
        'Below the second level. Cut it, do not hit it. You can always tell a lump that has been hit. It looks offended.',
      progress:
        "Ten deepiron ore, Fine or better. Another letter came. It had the word 'folklore' in it.",
      report:
        'I have weighed them twice, and the second time was for pleasure. Ten. I am going to send the box with no letter at all. This is yours, and it is exact.',
    },
  },
  {
    key: 'iv_ale_rats',
    row: 'r2',
    giver: 'npc.greta',
    title: 'Rats in the Ale',
    ask: 'There are tunnel rats in the cellar of the Broken Pick, and Hogg will not go down there, and has told everybody so, and now nobody will drink what comes up. I have had nine people in this office about it. I had two about the flood. Clear the way through, or bring me three snares and the cellar boy can set them.',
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
        'The hatch is in the lane south of the inn yard. The casks roll, and you can use that, and please do not use the good ones.',
      progress:
        'A way through the cellar, or three snares. Eleven people now. One of them was from the temperance meeting.',
      report:
        "There is ale, and there is singing, and it is not even noon. A mayor is remembered for about one thing. I thought that it would be the bridge. Here is the town's thanks.",
    },
  },
  {
    key: 'iv_night_stew',
    row: 'r3',
    giver: 'npc.nan',
    title: 'Stew for the Night Shift',
    ask: 'The night shift comes up at dawn with its belly stuck to its back, and I have been giving them hot water with ideas in it. One miners stew, love, Fine or better. I can stretch a good one. I cannot stretch a bad one. It only gets longer.',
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
      accepted:
        'Meat, frostroot, garlic. Then sit by it, and do not poke. I have buried people who could not leave a pot alone. Not because of the pot. I only mention it.',
      progress:
        'A miners stew, Fine or better. I have got the big spoon out. They saw me get it out. It went very quiet.',
      report:
        'Oh, now that is a stew. That has a back to it. Listen to them in there. Nothing. Not a word. That is the nicest noise a canteen makes. You have yours first, and then take this.',
    },
  },
  {
    key: 'iv_pit_props',
    row: 'r4',
    giver: 'npc.dirk',
    title: 'Pit Props',
    ask: 'I will not put anybody under a roof that I would not stand under myself. So I have been standing under them, one after another, and there are four I did not like. Eight larch planks, cut straight, and my carpenters can do the rest.',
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
      accepted:
        'Larch. Not pine. Pine goes all at once, and it does not say anything first. Larch will groan at you for an hour. That is an hour to walk out in.',
      progress:
        'Eight larch planks. I have got a man standing under number three, listening. He says it is thinking about it.',
      report:
        'Good and heavy. Let me see. Yes. I would stand under that. I am going to go and stand under that. Here.',
    },
  },
  {
    key: 'iv_shaft_two',
    row: 'r5',
    giver: 'npc.dirk',
    title: 'Shaft 2 Is Flooded',
    ask: 'Shaft 2 took in water in the spring, and everybody walked out, and nobody has gone back, because the last one out said that it was fine, and that fellow says that about everything. Get the old pump going, go down to the drift, and come back and tell me how it really is.',
    ways: [
      { id: 'drift', label: 'Reach the drift under Shaft 2', steps: [reach(IM2, 's1', 's2')] },
    ],
    reward: { coin: 160, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'What happened to Shaft 2?',
      remind: 'About Shaft 2.',
      accepted:
        'The old mouth is by Copperbottom. The pump wants somebody who knows Tinkering. If it starts up first time, step back. It never starts up first time.',
      progress:
        'The drift under Shaft 2. Tell me if it is wet, or if it is only damp. They are not the same. One of them has fish.',
      report:
        'Damp! Well. I can put people to work in damp. I had written that shaft off, and I do not like to write things off. It is a bad habit to get, in a hole. Here.',
    },
  },
  {
    key: 'iv_canary',
    row: 'r6',
    giver: 'npc.nan',
    title: 'The Canary Went Quiet',
    ask: 'There was always a canary by the last door of Number Nine. Little yellow fellow. He stopped singing one day, and some men went in to see why, and came out, and sat in here, and ate, and would not say. I have been waiting for one of them to say. They are all dead now, love. So I am asking you.',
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
      accepted:
        'A guarded lamp. No flame below the first level, whatever you hear, whatever it says. And when you get to the last level, stop, and only look. You do not have to be clever down there.',
      progress:
        'The last level of Number Nine. Whatever it was, I would sooner have it in here with me than out there by itself.',
      report:
        'Ah. And they sat there, and ate their dinner, and let me go on asking if they wanted bread. They were being kind. The daft lumps. I would have been kind back. Thank you, love. Sit down now. Eat.',
    },
  },
  {
    key: 'iv_heat_cloth',
    row: 'r7',
    giver: 'npc.cass',
    title: 'Heat Cloth',
    ask: 'My people stand at the mouth of a furnace in wool. It does not burn. It only cooks, slowly, with them inside it. By the end of a shift the whole floor smells of mutton. Three bolts of heat cloth, please. I would like to go off mutton for a better reason.',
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
      accepted:
        'It is spring wool, felted in the hot pools. Lark on Forge Street knows how. Go in the morning. By the afternoon Lark is measuring people.',
      progress:
        'Three heat cloth. Somebody fell asleep on shift, and somebody else put an onion on him.',
      report:
        'Let me hold my arm in. Look! Nothing. I can feel it thinking about it, and nothing. That is going to save a great many eyebrows. This is from all of us, and from the man with the onion.',
    },
  },
  {
    key: 'iv_burn_salve',
    row: 'r8',
    giver: 'npc.brannoc',
    title: 'Burn Salve',
    ask: 'There is not a smith on this street without a burn, and there is not one who will say so. They go round shaking hands with the left. Two pots of salve for the shelf by the forge. I will put them out, and turn my back, and count to sixty.',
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
      accepted:
        'Pine resin, clay, and tide essence, the deep sort. Any alchemy table will do it. Do not make it smell nice. They will not use it if it smells nice.',
      progress: 'Two burn salves. I shook hands with four people this morning. All left.',
      report:
        'I have put them out. I am not looking. Did you hear a lid? That was a lid. Good. Here, and if that is your right hand that you are hiding, I am going to count to sixty.',
    },
  },
  {
    key: 'iv_cart_brake',
    row: 'r9',
    giver: 'npc.jory',
    title: 'A Brake for Cart Six',
    ask: 'Cart six ran into the buffer on Tuesday, and again on Wednesday, and today she did it while I was stood in front of it. It is not the shoes. It is the linkage. Two sets of brass fittings, Fine work or better. She is a good cart. She only cannot take a hint.',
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
      accepted:
        'Ada keeps the good brass, at the Union works. Fine work, mind. Rough brass has opinions.',
      progress:
        'Two brass fittings, Fine or better. I have hung a mattress on the buffer. The timetable has gone up by nine minutes, to allow for bouncing.',
      report:
        "Right. Stand there. No, there. Let her go! And STOP. Look at that! A hand's width! I can take the mattress home. They have been asking about it at home. Here!",
    },
  },
  {
    key: 'iv_signals',
    row: 'r10',
    giver: 'npc.jory',
    title: 'Switch Tower Signals',
    ask: 'There is a new timetable, and I love it, and nobody else has read it. It wants the main junction and the copper junction thrown over to their branches, and the quarry and the mine heads left running straight through. All four, at the one time. Then you will hear the whole valley go quiet and start to click.',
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
      accepted:
        'Main and copper, to the branch. Quarry and heads, straight on. There is a lever at each. Pull it until it says clunk. Not clink. Clunk.',
      progress:
        'Four junctions. Main and copper over, quarry and heads straight. I am in the tower with a cup of tea, and I have not drunk any of it.',
      report:
        'Listen. There. Every one of them where it should be, when it should be. It will last until somebody moves something. About four, I should think. It was lovely, though, was it not? This is for you.',
    },
  },
  {
    key: 'iv_union_rivets',
    row: 'r11',
    giver: 'npc.ada',
    title: 'Rivets for the Union',
    ask: 'A winding frame holds up about forty people, twice a day, and it holds them up by its rivets. Ours was put together before my time by somebody in a hurry. I have found them all with my thumb. Twelve rivets, and then I can stop going round it at night.',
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
      accepted:
        'Deepiron, please. Iron will do for a week, and I will not have slept for any of it.',
      progress:
        'Twelve rivets. I have chalked a cross on every one that I do not care for. It looks like a graveyard.',
      report:
        'Twelve, and every head true. I could kiss you. I will not, I am covered in grease. That frame is good for ten years, and I am going to bed in the daytime like a duchess. Here.',
    },
  },
  {
    key: 'iv_oath_steel',
    row: 'r12',
    giver: 'npc.brannoc',
    title: 'Steel for the Oath',
    ask: 'Gunnhild wants a blade, and I have three on the anvil and a fourth in my head. So it will have to be you. A deepiron sword. And carry it up to Oathhold yourself. A blade ought to be handed over by whoever made it. It keeps you honest about the balance.',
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
      accepted:
        'Up the north road, over the Fells. She will be in the yard. She will not say anything for about a minute. Do not fill it.',
      progress:
        'A deepiron sword, put into the hands of Gunnhild. Hilt first. You would be surprised.',
      report:
        "She sent word. She says that it will do. I have been making steel for that woman for twenty years, and I have had one 'it will do' out of her, and it was for a hinge. I am not jealous. I am only going to go and hit something. Here.",
    },
  },
  {
    key: 'iv_fell_wolves',
    row: 'r13',
    giver: 'npc.bryn',
    title: 'Wolves on the Fells',
    ask: 'There is a pack at the pens by night. I had a foal, and now I have not. They were hungry, and so was she, and I do not blame anybody, and I want it stopped. Four of them. The rest will take the long way round after that.',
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
      accepted:
        'They come in low, along the heather, on the north side. Watch the ponies. They will all be looking at it before you can see it.',
      progress:
        'Four fell wolves. I have moved my bed into the pen. The grey one has taken the pillow.',
      report:
        'They were all lying down this morning. All of them, flat out, like washing. They do not do that unless they are sure. I stood there and let my porridge get cold. Thank you. Here.',
    },
  },
  {
    key: 'iv_stray_pony',
    row: 'r14',
    giver: 'npc.bryn',
    title: 'A Pony Gone Astray',
    ask: 'One of mine has slipped her tether and gone down by the quarries. She has done it before. She is not lost. She knows exactly where she is, and she would like somebody to come and admire it. Find her, and then come and tell me. Do not try to lead her. She will let you think that you are, and then you will be in a pond.',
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
      accepted:
        'West of the Quarry Cut, by the old spoil heaps. There is a bit of sweet grass there. She has never told the others about it.',
      progress:
        'Find the pony, over by the quarries, and then come back to me. Say something nice about the view.',
      report:
        'By the spoil heaps, in the sun? Of course she was. I will walk down. I will bring an apple, and we will both look at it for a while, and then she will decide to come home. That is how we do it. Here.',
    },
  },
  {
    key: 'iv_old_works_hall',
    row: 'r15',
    giver: 'npc.gunnhild',
    title: 'Muster at Oathhold',
    ask: 'There are statues in the old works hall, and they were put there to be looked at. So look at them. When you do not, they come closer. I have lost good people to a room where nothing moves. Go in, with us or ahead of us, and get through to the far door, and then I will know that it can be done.',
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
      accepted:
        'Walk backwards if you have to. I did. Nobody laughed. Count them on the way in, and count them again from the other side.',
      progress:
        'Through the old works hall, to its far door. If you want to blink, do one eye and then the other.',
      report:
        'You got to the far side, and the count was right? Then it is only a room. I can send people into a room. You have taken something off this hall that has been sitting on it for years. The Oath pays what it owes.',
    },
  },
  {
    key: 'iv_shieldwall',
    row: 'r16',
    giver: 'npc.bjarte',
    title: 'The Shieldwall Drill',
    ask: 'When you have a shield, everything in you wants to hide behind it. Do not. Go and meet the thing. Turn aside eight blows, in your own time, in any fight you like, and your name goes up on the drill board. We do not put many up. We ran out of paint once, and it lasted us four years.',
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
      accepted:
        'Push into it, just before it lands. It feels wrong. It goes on feeling wrong until about the sixth.',
      progress:
        'Eight blows, turned aside. My left side is the one that I cannot see on. Would you stand there, while you tell me?',
      report:
        'Eight. And you have stopped flinching. You did not notice, did you? They never do. I have put you up on the board. I did it in the good paint.',
    },
  },
  {
    key: 'iv_teodor_bout',
    row: 'r17',
    giver: 'npc.teodor',
    title: "Teodor's Bout",
    ask: 'I want three fights. With a blade, one after another, and nothing touches you in any of them. That is all. I did it once, and then I told everybody, and after that I could not do it for a year. So when you have done it, I suggest that you have some lunch.',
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
      accepted:
        'It is one fight. Everyone thinks that it is three. If you are on the third, and you know that you are on the third, you have already lost it.',
      progress:
        'Three in a row, with a blade, and not one touch. If you are caught, you start again. I have started again more than anybody in this hall.',
      report:
        'Yes. I saw it in the way that you came through the gate. You had already stopped thinking about it. Here. I have set a place for you. It is soup.',
    },
  },
  {
    key: 'iv_stone_songs',
    row: 'r18',
    giver: 'npc.hask',
    title: 'Stone Songs',
    ask: 'They cut stone down here as if they were cross with it. Then they wonder why it cracks. You want to ask it first. Raise up an earth wall, three times, anywhere you like, and listen just before it comes. There is a sort of a hum. That is it making up its mind.',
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
      accepted:
        'Take your boots off. You do not have to. I would. Let it come up under you. Do not pull.',
      progress:
        'An earth wall, raised three times. If anybody asks what you are doing, say that you are waiting for a friend.',
      report:
        'You heard it. Do not tell me what it sounds like! Everybody hears a different thing, and they are all a bit shy about it. Mine is like somebody moving a chair in the next room. Here. I am so glad.',
    },
  },
  {
    key: 'iv_smelter_cinders',
    row: 'r19',
    giver: 'npc.cass',
    title: 'Cinders for the Smelter',
    ask: 'To light a smelter you want ember coal, and to get ember coal you have to go where the ground is still warm from whatever it was that it was doing. Eight pieces. And when we light her, you are to stand next to me. There is a noise that she makes. I do not want to spoil it.',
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
        'Three levels down. In the old works, in the second shaft at Copperbottom, or in the first mine head. Keep your face out of the steam. It has a temper, and it is always there first.',
      progress:
        'Eight ember coal. I have swept her out. I have never seen her clean before. She looks embarrassed.',
      report:
        'Right. Stand there. Sleeves down. Now wait for it. Wait. WHOOMPH. There! Did you get it in the chest? That is the whole reason that I do this. I do not tell people that it is. Here.',
    },
  },
  {
    key: 'iv_assay_vault',
    row: 'r20',
    giver: 'npc.marta',
    title: 'The Assay Vault Code',
    ask: 'There is a vault under my office, and I have been standing on top of it for thirty years, and I cannot open it. It has three bells for a lock. The old assayers wrote the order down in a ledger, and then they locked the ledger in with it. Or near enough. I want to know what was so precious.',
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
      accepted:
        'The steps are in the lane outside the office. Read the ledger first, then try the bells. They were assayers. They will have been very exact, and not at all helpful.',
      progress:
        'The old ledger read, and the vault open. I have been treading very lightly since you went down. I do not know why.',
      report:
        'Garnets, and a little coin? No scales, no scandal? Oh. Somebody was saving up, in the one room in town with a good lock, and never came back for it. Then it is yours. And I am going to have to go for a walk. Take this as well.',
    },
  },
  {
    key: 'iv_gate_runes',
    row: 'r21',
    giver: 'npc.vintor',
    title: 'Runes on the Gate Stones',
    ask: 'There are three stones on the road to the Highgate with marks cut in them, and everybody walks past, because the wind is usually trying to kill them at the time. Copy them out for me. I have asked four people. Three of them said yes, and one of them said no, and I have thought more of him ever since.',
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
      accepted:
        'North past Oathhold, on the pass road. Keep an ear out, things come down that road. Copy what is there, please, and not what you think that it ought to say.',
      progress:
        'Three gate stones, copied out. If your fingers go white, stop. The stones have waited this long.',
      report:
        'Ah. Gear marks, and then a count, and then, here, look, somebody has started to cut a joke and thought better of it. You can see where the chisel stops. I like this person a great deal. They have been dead for a very long time. This is for you.',
    },
  },
  {
    key: 'iv_bath_carp',
    row: 'r22',
    giver: 'npc.sulla',
    title: 'Koi for the Bathhouse',
    ask: 'People get into hot water, and after a minute they start to think. I do not encourage it. They ought to have something to look at. We used to have fish. Three ember carp, from the hot springs, and everybody can go back to thinking about nothing.',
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
      accepted:
        'The warm pools, by the bathhouse. They will bite at anything that shines. Take your rings off, if you wear any. There is a fish down there who is married to half the town.',
      progress:
        'Three ember carp. A man was in there for an hour today, and came out and said that he was going to change his life. You see what I mean.',
      report:
        'Look at them! Round and round, and not one idea between them. The whole east pool is just lying there with its mouth open. This is yours, and so is a bath, and do not bring your troubles in with you.',
    },
  },
  {
    key: 'iv_pass_visitor',
    row: 'r23',
    giver: 'npc.greta',
    title: 'What Came Down the Pass',
    ask: 'Something has come down off the high pass, and it has sat down in the road. I have had a letter from a carter, and it is mostly drawing. The Oath is stretched as thin as I have seen it. I cannot order you to do this. I am only the mayor. I can ask you, and I can tell you that I would not ask just anybody.',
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
      accepted:
        'The high ground, past Oathhold. It hits very hard, and it knows that it does. Go when you are ready for it, and not because I looked worried. I always look like this.',
      progress:
        'The Rimeback, put down. The carter has sent another drawing. I have had to put it in a drawer.',
      report:
        'The bread came through this morning, and it was still warm. I have lived here all my life, and I never knew how much noise a town makes when it has stopped holding its breath. Anvil Rest owes you. That is the official part. Thank you. That is the other part.',
    },
  },
  {
    key: 'iv_gorge_bridge',
    row: 'r24',
    giver: 'npc.greta',
    title: 'The Gorge Bridge',
    ask: 'The trestle over the gorge lost its middle in a storm. Ever since, when I want to talk to somebody on the other side, I have had to shout, and the echo gives them my answers as well. There are timbers lying on the near bank. Lay them, and walk over, and then I will know that it holds.',
    ways: [{ id: 'cross', label: 'Cross the gorge trestle', steps: [reach(IM10, 'b1', 'b2')] }],
    reward: { coin: 170, renown: 1 },
    estMinutes: 12,
    talk: {
      offer: 'What about the gorge?',
      remind: 'About the trestle.',
      accepted:
        'The way down is in the gorge itself, south of the mines. The timbers are where the storm left them. Look at the next plank, and not at the gap. My mother told me that, about everything.',
      progress:
        'The gorge trestle, crossed, right to the far side. Do not shout when you get there. The echo will only agree with you.',
      report:
        'I walked over this morning, in my good shoes, and I said good day to a man I have been shouting at for two winters. He has a very soft voice. I had no idea. Here.',
    },
  },
  {
    key: 'iv_shift_song',
    row: 'r25',
    giver: 'npc.dirk',
    title: 'A Song at the Pick',
    ask: 'The shift comes up at dusk, and it goes straight to the Broken Pick, and it sits there. There was a fiddler, but he went south. They do not ask for anything. They have only started tapping on the table, one at a time, and then stopping. Give them a song, would you.',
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
      accepted:
        'At dusk, by the fire. Something with a stamp in it. They will not clap. If they stamp, that is clapping.',
      progress: 'A song, at the Broken Pick, at dusk. I offered to whistle. There was a vote.',
      report:
        'I was in the yard, and I felt it come up through my boots. The whole lot of them, at once. I thought it was the mill. Well done. Here. They want to know when you are coming back. They did not say so. They have left you a chair.',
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
