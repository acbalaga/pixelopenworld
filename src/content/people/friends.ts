import type { Cond } from '../dialogue/types';

/**
 * What each of the 16 people of Dawnmeadow likes, how they answer a gift, what each heart opens, and
 * what they remember of the player (POW-M6-09, design/13 section 7). Plain voices; nothing here
 * explains the world's hidden layer (design/08, Delivery rules). No em dashes.
 *
 * The liked set begins with the three items the schedule data already lists as theirs (`likes` in
 * `content/people`), so there are 3 loved, 5 liked and 2 disliked items per person.
 */

/** What heart 5 gives, in one word. Each is small, bounded, and read by the system it touches. */
export type HelpKind =
  /** Their shop sells for a few percent less again. */
  | 'price'
  /** They mend for nothing, once a day. */
  | 'repair'
  /** They mind your stall for a day, once a week. */
  | 'clerk'
  /** An hour in their company: a rest, half as long as a night's, once a day. */
  | 'rested';

export interface DeedLine {
  /** Holds when the player has done the deed. */
  if: readonly Cond[];
  /** What they say about it, once. */
  text: string;
}

export interface FriendDef {
  npc: string;
  /** Three items they treasure, five they like (the first three are `PEOPLE[npc].likes`), two they dislike. */
  loved: readonly string[];
  liked: readonly string[];
  disliked: readonly string[];
  /** One line for each way a gift can land. */
  gifts: { loved: string; liked: string; neutral: string; disliked: string };
  /** One line for each of hearts 1, 3 and 5, said when it is reached. Heart 5 names the help. */
  unlocks: { 1: string; 3: string; 5: string };
  /** The recipe heart 3 teaches. */
  recipe?: string;
  help: { kind: HelpKind; ask: string; done: string };
  /** Eligible to become a partner (13 section 7): checked by a content test against the rule. */
  partner?: true;
  /** At least two lines naming something the player did. */
  deeds: readonly [DeedLine, DeedLine, ...DeedLine[]];
}

const deed = (id: string, atLeast: number): Cond => ({ deed: id, atLeast });
const passed = (trial: string): Cond => ({ trial, is: 'passed' });

const list: FriendDef[] = [
  {
    npc: 'npc.shopkeeper',
    loved: ['item.saffron', 'item.silk_cloth', 'item.cookbook_market'],
    liked: [
      'item.dish_bread',
      'item.ring_silver',
      'item.honey_cake',
      'item.trail_biscuit',
      'item.berry_compote',
    ],
    disliked: ['item.burnt_mess', 'item.sludge'],
    gifts: {
      loved: 'Saffron? Silk? You are going to ruin my margins by being this kind.',
      liked: 'That will sell. Not to you. I am keeping it.',
      neutral: 'Thank you. I will find a shelf for it.',
      disliked: 'I will be polite and put that where I cannot smell it.',
    },
    unlocks: {
      1: 'You are on my good list now. Five percent off at my counter.',
      3: 'Take a page from the ledger: I will show you how I make bread worth buying.',
      5: 'Come by the back door any time. My best price is yours, and I will say so to the others.',
    },
    recipe: 'recipe.flatbread',
    help: {
      kind: 'price',
      ask: 'Ask Brin for his best price',
      done: 'Brin knocks a little more off, and does not write it down.',
    },
    deeds: [
      {
        if: [deed('deed.haggles_won', 3)],
        text: 'Word is you drove a hard bargain at three counters. Mine is next, I suppose.',
      },
      {
        if: [passed('trial.bartering.15')],
        text: 'You passed my test. Now I have to be honest with you, which is expensive.',
      },
    ],
  },
  {
    npc: 'npc.smith',
    loved: ['item.hammer_iron', 'item.pick_iron', 'item.maul_iron'],
    liked: [
      'item.coal',
      'item.iron_ingot',
      'item.spiced_cider',
      'item.copper_ingot',
      'item.hearty_stew',
    ],
    disliked: ['item.rags', 'item.burnt_mess'],
    gifts: {
      loved: 'Good steel. Well made. Hm. Thank you.',
      liked: 'Useful. Thanks.',
      neutral: 'Hm. I will find a use.',
      disliked: 'No.',
    },
    unlocks: {
      1: 'Five off at the forge. Do not make a fuss.',
      3: 'Here. Watch the heat, then the hammer. Mind the wrist.',
      5: 'Bring me anything that wants mending. Once a day, I will not charge you.',
    },
    recipe: 'recipe.hammer_copper',
    help: {
      kind: 'repair',
      ask: 'Ask Tobin to mend for nothing',
      done: 'Tobin takes the work without a word.',
    },
    deeds: [
      {
        if: [deed('deed.metal_crafted', 5)],
        text: 'Heard you have been at the anvil. Burns on your sleeve, I saw. Good.',
      },
      {
        if: [passed('trial.smithing.15')],
        text: 'You held the heat. Not everyone does.',
      },
    ],
  },
  {
    npc: 'npc.outfitter',
    loved: ['item.robe_silk', 'item.silk_floss', 'item.woad_leaf'],
    liked: [
      'item.silk_cloth',
      'item.thread_spool',
      'item.herb_tea',
      'item.linen_cloth',
      'item.wool_cloth',
    ],
    disliked: ['item.burnt_mess', 'item.slag'],
    gifts: {
      loved: 'Oh, that is lovely. The weave is perfect. You have an eye.',
      liked: 'That will do nicely. Thank you.',
      neutral: 'How thoughtful. I will tuck it away.',
      disliked: 'I would rather that stayed away from my cloth.',
    },
    unlocks: {
      1: 'Five percent off the rack, for someone who notices a good seam.',
      3: 'Sit. I will show you a stitch that does not unpick itself.',
      5: 'My prices are your prices, near enough. And I will say so, to anyone who asks.',
    },
    recipe: 'recipe.skirt_silk',
    help: {
      kind: 'price',
      ask: 'Ask Mara for her best price',
      done: 'Mara trims the ticket and smiles into the cloth.',
    },
    deeds: [
      {
        if: [deed('deed.cloth_crafted', 3)],
        text: 'You have been sewing. It shows in how you stand. I mean that kindly.',
      },
      {
        if: [passed('trial.tailoring.15')],
        text: 'My own test, passed. I am not easily pleased, so take that as read.',
      },
    ],
  },
  {
    npc: 'npc.herbalist',
    loved: ['item.potion_clarity', 'item.glowcap', 'item.frostroot'],
    liked: ['item.dewmint', 'item.sunwort', 'item.dew_vial', 'item.nightshade', 'item.moss_tuft'],
    disliked: ['item.raw_meat', 'item.sludge'],
    gifts: {
      loved: 'You found this on purpose. Thank you. I will press it tonight.',
      liked: 'Fresh, too. That is kind of you.',
      neutral: 'Oh. Thank you. I will think of something to do with it.',
      disliked: 'I am sure you meant well. Please take it outside.',
    },
    unlocks: {
      1: 'I can take five off for you. Do not tell the dewmint.',
      3: 'Here is a mixture I trust. Keep the stopper tight.',
      5: 'My shelf is yours at a gentler price now. Ask, and I will mark it down again.',
    },
    recipe: 'recipe.warming_draught',
    help: {
      kind: 'price',
      ask: 'Ask Ilse for her best price',
      done: 'Ilse marks the shelf down, quietly.',
    },
    deeds: [
      {
        if: [deed('deed.forage', 10)],
        text: 'You have been out in the green. I can smell moss on your sleeve. It suits you.',
      },
      {
        if: [passed('trial.alchemy.15')],
        text: 'You passed the apothecary test. I was nervous for you, which is silly.',
      },
    ],
  },
  {
    npc: 'npc.cook',
    loved: ['item.saffron', 'item.honeygrape', 'item.truffle'],
    liked: ['item.salt', 'item.berry_red', 'item.mushroom_soup', 'item.flour', 'item.egg'],
    disliked: ['item.burnt_mess', 'item.rags'],
    gifts: {
      loved: 'Oh, my heart! I will cook something for you with this. Sit down. Sit.',
      liked: 'Just what the pot wanted. Bless you.',
      neutral: 'That is kind. Something will come of it.',
      disliked: 'Dear, no. Not in my kitchen.',
    },
    unlocks: {
      1: 'Five off your plate, always. You are too thin.',
      3: 'Come here, I will show you one of my own. Do not tell the others.',
      5: 'If you keep a stall, I will mind it for a day when you cannot. Ask me once a week.',
    },
    recipe: 'recipe.hearty_stew',
    help: {
      kind: 'clerk',
      ask: 'Ask Hesper to mind your stall',
      done: 'Hesper rolls up her sleeves. Your stall is in her hands today.',
    },
    deeds: [
      {
        if: [deed('deed.dishes', 10)],
        text: 'Ten dishes and counting, they tell me. Will you cook for the inn one day?',
      },
      {
        if: [deed('deed.songs', 1)],
        text: 'You sang in my common room. The whole place hummed it for a week.',
      },
    ],
  },
  {
    npc: 'npc.guard',
    loved: ['item.sword_steel', 'item.shield_iron', 'item.repair_kit'],
    liked: [
      'item.whetstone',
      'item.roast_meat',
      'item.trail_biscuit',
      'item.hearty_stew',
      'item.spiced_cider',
    ],
    disliked: ['item.sludge', 'item.honey_cake'],
    gifts: {
      loved: 'That is a proper piece. I will keep it on the wall. Thank you.',
      liked: 'Good. A guard eats when she can.',
      neutral: 'Noted. Thank you.',
      disliked: 'I am on duty. Take that away.',
    },
    unlocks: {
      1: 'Friendly face. Good. Keep to the road and I will keep an eye out.',
      3: 'Here is a drill. Do it before dawn. It works.',
      5: 'Stand a watch with me. An hour by the gate sets a person right.',
    },
    recipe: 'recipe.arrow_t1',
    help: {
      kind: 'rested',
      ask: 'Stand a watch with Orla',
      done: 'Orla and you share a quiet watch. You feel steadier.',
    },
    deeds: [
      {
        if: [deed('deed.untouched_fights', 3)],
        text: 'Three fights and not a scratch. Either you are good or you are lucky. I will watch which.',
      },
      {
        if: [deed('deed.parries', 5)],
        text: 'You parry well. Keep your elbow in. I have seen it from here.',
      },
    ],
  },
  {
    npc: 'npc.scholar',
    loved: ['item.essence_gale', 'item.essence_tide', 'item.essence_stone'],
    liked: ['item.rune_dust', 'item.quartz', 'item.worn_map', 'item.chalk_stub', 'item.spark_dust'],
    disliked: ['item.raw_meat', 'item.slag'],
    gifts: {
      loved: 'An essence, whole and unspoilt. I could weep. I will not, there is ink about.',
      liked: 'Oh, how useful. I was just short of one.',
      neutral: 'How kind. I will find a place for it among the papers.',
      disliked: 'Please. The books. Not near the books.',
    },
    unlocks: {
      1: 'You may use the reading table. Five off the pages I copy for sale.',
      3: 'This one is easy, once you stop thinking about it. Try.',
      5: 'Stay a while by my lamp. I think better with someone to be quiet beside.',
    },
    recipe: 'recipe.potion_focus',
    help: {
      kind: 'rested',
      ask: 'Sit a while with Wren',
      done: 'You read in silence by the lamp. Your thoughts settle.',
    },
    deeds: [
      {
        if: [deed('deed.ember_damage', 50)],
        text: 'The scorch marks on the lawn were yours. I am not cross. I measured them.',
      },
      {
        if: [passed('trial.deciphering.15')],
        text: 'You read the carvings. Better than I do on some days.',
      },
    ],
  },
  {
    npc: 'npc.pilgrim',
    loved: ['item.manual_road_songs', 'item.bell_charm', 'item.wayfarers_cloak'],
    liked: [
      'item.flute_reed',
      'item.herb_tea',
      'item.chalk_stub',
      'item.trail_biscuit',
      'item.lantern_oil',
    ],
    disliked: ['item.burnt_mess', 'item.sludge'],
    gifts: {
      loved: 'wait is this for me?? thank you!! seriously',
      liked: 'oh nice. thanks, i can use this',
      neutral: 'thanks! not sure what to do with it but thanks',
      disliked: 'uh. thanks. i think. maybe not that',
    },
    unlocks: {
      1: 'hey, you are ok. five off whatever i am selling. i am not selling anything. the thought counts',
      3: 'here, i learned this on the road. it works if you hum',
      5: 'come sit on the chapel step with me sometime. i am better company than i look',
    },
    recipe: 'recipe.trail_biscuit',
    help: {
      kind: 'rested',
      ask: 'Sit with the Pilgrim a while',
      done: 'You sit together on the step till the light changes. You feel rested.',
    },
    deeds: [
      {
        if: [deed('deed.sneaks', 5)],
        text: 'someone told me you move like a cat. nobody in this town moves like a cat. teach me',
      },
      {
        if: [passed('trial.stealth.15')],
        text: 'you passed the stealth test?? i fell in a hedge doing mine',
      },
    ],
  },
  {
    npc: 'npc.carpenter',
    loved: ['item.pattern_carpenter', 'item.maul_oak', 'item.rod_yew'],
    liked: ['item.oak_plank', 'item.ash_log', 'item.axe_iron', 'item.ash_plank', 'item.oak_log'],
    disliked: ['item.slag', 'item.rags'],
    gifts: {
      loved: 'Now that is a fine bit of work. The grain! I will have to sit down.',
      liked: 'Good timber. I can always use more.',
      neutral: 'Thank you. I will find a corner for it.',
      disliked: 'I would sooner burn that. No offence.',
    },
    unlocks: {
      1: 'Five off at my bench, and the first cut is on me.',
      3: 'Hold it like this. The wood tells you which way to go.',
      5: 'My prices are lower still for you. Bring me a plan and I will tell you honestly what it costs.',
    },
    recipe: 'recipe.furn_bench',
    help: {
      kind: 'price',
      ask: 'Ask Pell for his best price',
      done: 'Pell scribbles a lower figure and nods at it.',
    },
    partner: true,
    deeds: [
      {
        if: [passed('trial.woodworking.15')],
        text: 'You passed the bench test. Square joints. I looked twice.',
      },
      {
        if: [passed('trial.logging.15')],
        text: 'Felled clean, they tell me. Good. I hate ragged stumps.',
      },
    ],
  },
  {
    npc: 'npc.tinker',
    loved: ['item.lantern', 'item.snare', 'item.smoke_pellet'],
    liked: [
      'item.spark_flint',
      'item.scrap',
      'item.lantern_oil',
      'item.copper_ingot',
      'item.spark_dust',
    ],
    disliked: ['item.rags', 'item.raw_meat'],
    gifts: {
      loved: 'Wait, is this what I think it is? It is. Oh, you are wonderful.',
      liked: 'Springs in my pocket. This is a good day.',
      neutral: 'Huh. I will think of a use. I always do.',
      disliked: 'That will clog the gears. I will say thank you and hide it.',
    },
    unlocks: {
      1: 'Five off, and I will not charge you for the noise.',
      3: 'Hold this, press that, and stand back. Not that far back.',
      5: 'Come sit in the shed an hour. I think better when someone is watching me fail.',
    },
    recipe: 'recipe.furn_tinker_table',
    help: {
      kind: 'rested',
      ask: 'Sit in the shed with Juniper',
      done: 'You tinker side by side until the kettle sings. You feel rested.',
    },
    partner: true,
    deeds: [
      {
        if: [deed('deed.repairs', 3)],
        text: 'You have been mending your own gear. Good. I will stop worrying about you.',
      },
      {
        if: [passed('trial.tinkering.15')],
        text: 'You passed my test. The springs held. I am a little jealous.',
      },
    ],
  },
  {
    npc: 'npc.miller',
    loved: ['item.apple_tart', 'item.truffle', 'item.barley'],
    liked: ['item.dish_bread', 'item.bakers_loaf', 'item.seed_pod', 'item.flour', 'item.wheat'],
    disliked: ['item.raw_meat', 'item.burnt_mess'],
    gifts: {
      loved: 'Now there is a thing to hum about. Thank you, truly.',
      liked: 'Good grain. The wheel will like it.',
      neutral: 'Oh, thank you. I will see what the wheel makes of it.',
      disliked: 'Ah. Not for the sack, I think.',
    },
    unlocks: {
      1: 'Five off at the mill. The wheel does not mind.',
      3: 'Here is a loaf I make when I am thinking. Slowly, now.',
      5: 'Come and hum with me at the wheel, any day. It is glad of company.',
    },
    recipe: 'recipe.wheat_loaf',
    help: {
      kind: 'rested',
      ask: 'Hum along with Aldo at the wheel',
      done: 'You hum with the wheel till you lose the beat, and find it. You feel rested.',
    },
    deeds: [
      {
        if: [passed('trial.gale.15')],
        text: 'The sails turn faster when you pass. Do not tell me that is nothing.',
      },
      {
        if: [deed('deed.dishes', 5)],
        text: 'I hear you bake. I shall be at the oven door, humming, if you need me.',
      },
    ],
  },
  {
    npc: 'npc.farmer',
    loved: ['item.honeygrape', 'item.melon', 'item.pumpkin'],
    liked: [
      'item.berry_blue',
      'item.honey_cake',
      'item.apple_tart',
      'item.strawberry',
      'item.carrot',
    ],
    disliked: ['item.burnt_mess', 'item.sludge'],
    gifts: {
      loved: 'Look at the size of that! Dad will want a slice. He will not get one.',
      liked: 'Mm, perfect for the walk home. Thanks!',
      neutral: 'Oh, thank you. I will think of something.',
      disliked: 'Ew, no. I am sorry. That is not you, it is the smell.',
    },
    unlocks: {
      1: 'Five off at the farm gate. Dad does not need to know.',
      3: 'Plant this one in a sunny corner. It is a trick, and it works.',
      5: 'Walk the rows with me, any morning. It does me good, and it will do you good.',
    },
    recipe: 'recipe.berry_porridge',
    help: {
      kind: 'rested',
      ask: 'Walk the rows with Tamsin',
      done: 'You walk the barley rows in the cool. You feel rested.',
    },
    deeds: [
      {
        if: [deed('deed.plain_sales', 3)],
        text: 'You brought our eggs to market and got a fair price. Dad says that has not happened since spring.',
      },
      {
        if: [passed('trial.athletics.15')],
        text: 'You passed the running test. Race you to the gate one day.',
      },
    ],
  },
  {
    npc: 'npc.fisher',
    loved: ['item.fish_silver', 'item.rod_yew', 'item.silver_chowder'],
    liked: ['item.fish_baked', 'item.rod_ash', 'item.salt', 'item.fish_river', 'item.fishing_net'],
    disliked: ['item.burnt_mess', 'item.raw_meat'],
    gifts: {
      loved: 'Oh. That is a good one. I will tell the water about this.',
      liked: 'Hm. Yes. Thank you.',
      neutral: 'That is kind. I will keep it dry.',
      disliked: 'No. The fish would not forgive me.',
    },
    unlocks: {
      1: 'Five off at the hut. Quiet price, quiet thanks.',
      3: 'There. Hold the line loose. Let it find you.',
      5: 'Sit on the jetty beside me. Say nothing. It does a person good.',
    },
    recipe: 'recipe.fish_pie',
    help: {
      kind: 'rested',
      ask: 'Sit on the jetty with Nessa',
      done: 'You sit at the end of the jetty, saying nothing, together. You feel rested.',
    },
    deeds: [
      {
        if: [passed('trial.fishing.15')],
        text: 'You fished my test water and kept your voice down. That is rarer than a silver fish.',
      },
      {
        if: [deed('deed.wet_applied', 5)],
        text: 'The tide answers you, I hear. It never answered me. I am not bitter.',
      },
    ],
  },
  {
    npc: 'npc.foreman',
    loved: ['item.firebrick', 'item.helm_iron', 'item.roast_meat'],
    liked: ['item.pick_iron', 'item.hearty_stew', 'item.coal', 'item.iron_ore', 'item.copper_ore'],
    disliked: ['item.herb_tea', 'item.honey_cake'],
    gifts: {
      loved: 'Well now. That is something I can use and keep. Thanks.',
      liked: 'Good. Fills a pocket and a belly.',
      neutral: 'Fine. Thanks.',
      disliked: 'No. Take it back down the hill.',
    },
    unlocks: {
      1: 'Five off at the quarry cart. Fair is fair.',
      3: 'Here is how you read a seam. Do not dig where it ends.',
      5: 'Stand at the lip with me at dawn. The stone is quiet then. So am I.',
    },
    recipe: 'recipe.pick_iron',
    help: {
      kind: 'rested',
      ask: 'Stand the dawn with Garrick',
      done: 'You watch the stone turn gold, side by side. You feel rested.',
    },
    deeds: [
      {
        if: [deed('deed.ore', 20)],
        text: 'Twenty good loads from the rock, they tell me. I will not say you did well. I will say I noticed.',
      },
      {
        if: [passed('trial.mining.15')],
        text: 'You passed my test. The rock does not give out marks. I do.',
      },
    ],
  },
  {
    npc: 'npc.hermit',
    loved: ['item.truffle', 'item.frostroot', 'item.potion_clarity'],
    liked: [
      'item.herb_tea',
      'item.worn_map',
      'item.mushroom_soup',
      'item.moss_tuft',
      'item.glowcap',
    ],
    disliked: ['item.burnt_mess', 'item.slag'],
    gifts: {
      loved: 'Hm. You walked a long way for this. I can tell by the dust. Thank you.',
      liked: 'That will do for the evening.',
      neutral: 'Hm. A kindness. Thank you.',
      disliked: 'No. Leave it by the wall, if you must.',
    },
    unlocks: {
      1: 'You came back. Good. Five off whatever I sell, which is nothing, so: good.',
      3: 'I will show you one thing about the paths. Only one. Follow.',
      5: 'Sit with me at the well. The wind has a lot to say, and it is easier to hear with two.',
    },
    recipe: 'recipe.mushroom_soup',
    help: {
      kind: 'rested',
      ask: 'Sit at the well with Old Fen',
      done: 'The wind says what it says. You listen, and you feel rested.',
    },
    deeds: [
      {
        if: [passed('trial.survival.15')],
        text: 'You passed the cold test. Not many do. Most turn back at the second night.',
      },
      {
        if: [passed('trial.cartography.15')],
        text: 'You draw a fair map. Mine are all in my head, which is a poor place to keep a map.',
      },
    ],
  },
  {
    npc: 'npc.reeve',
    loved: ['item.bell_charm', 'item.ring_silver', 'item.cookbook_old'],
    liked: [
      'item.apple_tart',
      'item.spiced_cider',
      'item.chalk_stub',
      'item.honey_cake',
      'item.bakers_loaf',
    ],
    disliked: ['item.raw_meat', 'item.sludge'],
    gifts: {
      loved: 'This is too fine. I accept. Thank you. I shall not forget it.',
      liked: 'How thoughtful. A reeve gets so few kind surprises.',
      neutral: 'That is generous. Thank you.',
      disliked: 'I shall be gracious and leave it at that.',
    },
    unlocks: {
      1: 'You are known to me now. Whatever you need from the town, ask.',
      3: 'Here is a page the town keeps close. Take care of it.',
      5: 'Come and take tea at the tower. A reeve should have a friend who is not asking for anything.',
    },
    recipe: 'recipe.apple_tart',
    help: {
      kind: 'rested',
      ask: 'Take tea with Edda',
      done: 'You take tea in the bell tower, and talk of nothing. You feel rested.',
    },
    deeds: [
      {
        if: [deed('deed.untouched_fights', 5)],
        text: 'Orla tells me you leave fights without a mark. The town sleeps easier for it.',
      },
      {
        if: [deed('deed.mossling_meets', 1)],
        text: 'You were kind to the mosslings, I am told. It is the small things the town remembers.',
      },
    ],
  },
];

export const FRIEND_DEFS: Readonly<Record<string, FriendDef>> = Object.fromEntries(
  list.map((d) => [d.npc, d]),
);
