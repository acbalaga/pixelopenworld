import { FARM_DIALOGUE_STRINGS } from './farming';
import { AUTOMATION_DIALOGUE_STRINGS } from './automation';
import { HUSBANDRY_DIALOGUE_STRINGS } from './husbandry';
import { REQUEST_STRINGS, addPackStrings } from './requests';
import { onPackRegistered } from '../registry';

/** Dialogue, request and shop text. Plain voices, nothing about the world's hidden layer. No em dashes. */
import { FRIEND_BASE_STRINGS } from '../people/friendship';

const TABLE: Record<string, string> = {
  ...REQUEST_STRINGS,
  ...FARM_DIALOGUE_STRINGS,
  ...AUTOMATION_DIALOGUE_STRINGS,
  ...HUSBANDRY_DIALOGUE_STRINGS,
  'dlg.c_bye': 'Goodbye.',
  'dlg.c_tests': 'Could you test me?',
  'dlg.rq.tests': 'Which test did you have in mind?',
  'dlg.carpenter.greet':
    'Planks, beams, a good axe handle. If it is wood and it is wrong, bring it here.',
  'dlg.tinker.greet': 'Springs and clips and things that go click. Mind the bench, it bites.',
  'dlg.miller.greet': 'Flour by the sack and grain by the cart. The wheel does the thinking.',
  'dlg.farmer.greet': 'Dad says I should be in for supper. The barley says otherwise.',
  'dlg.fisher.greet': 'Quiet today. The fish are listening, so keep your voice down.',
  'dlg.foreman.greet': 'Stone does not move itself. Stand back from the lip and we will get along.',
  'dlg.hermit.greet': 'Far enough from town to hear the wind think. What brings you up here?',
  'dlg.reeve.greet':
    'Welcome to Hearthford. If something is wrong in the town, it ends up on my table sooner or later.',

  'dlg.c_accept': 'I will see to it.',
  'dlg.c_did': 'I have done that already.',
  'dlg.c_later': 'Not right now.',
  'dlg.c_test': 'I want to be tested.',
  'dlg.orla.tests': 'Which test?',
  'dlg.orla.c_blades': 'The blade test.',
  'dlg.orla.c_polearms': 'The spear test.',
  'dlg.orla.c_evasion': 'The dodging test.',
  'dlg.wren.tests': 'Which test do you want?',
  'dlg.wren.c_ember': 'Test my fire.',
  'dlg.wren.c_teach': 'Teach me a school.',
  'dlg.wren.teach': 'Which school? Each has a first spell I can show you. The rest you earn.',
  'dlg.wren.taught': 'There. Practice it, and the next will come to you.',
  'dlg.wren.c_ember_school': 'Ember.',
  'dlg.wren.c_more': 'Other schools.',
  'dlg.wren.c_tide': 'Tide.',
  'dlg.wren.c_gale': 'Gale.',
  'dlg.wren.c_stone': 'Stone.',
  'dlg.wren.c_mending': 'Mending.',
  'dlg.wren.c_hexing': 'Hexing.',
  'dlg.tobin.c_lesson': 'Could you show me a trick with a hammer?',
  'dlg.tobin.lesson':
    'Bring me three lumps of copper ore and I will show you how the weight does the work.',
  'dlg.tobin.c_overhead': 'Three lumps of copper ore for the overhead blow.',
  'dlg.tobin.taught': 'Lift it high, let it fall. Do not fight the weight.',
  'dlg.hesper.c_lesson': 'Do you know any songs?',
  'dlg.hesper.lesson':
    'I know a few. Two sprigs of sunwort for the stew pot and I will hum you one.',
  'dlg.hesper.c_hum': 'Two sprigs of sunwort for a song.',
  'dlg.hesper.taught': 'Low and steady, like carrying something heavy a long way.',
  'dlg.orla.c_lesson': 'Could you show me something?',
  'dlg.orla.lessons':
    'Three moss tufts for each of the first two. Or show me you have already stood behind a shield.',
  'dlg.orla.c_polearm_lunge': 'The spear thrust. Three moss tufts.',
  'dlg.orla.c_aimed': 'Steadying a shot. Three moss tufts.',
  'dlg.orla.c_bash': 'The shield bash. I have blocked some blows.',
  'dlg.orla.taught': 'Like that. Now do it until you stop thinking about it.',
  'dlg.pilgrim.c_lesson': 'Could you show me a way to go unseen?',
  'dlg.pilgrim.lesson':
    'A little bread for the road, and I will show you how to be a shape in the dark.',
  'dlg.pilgrim.c_hide': 'A piece of bread for the lesson.',
  'dlg.pilgrim.taught': 'Stay low. Stay still. Let it look past you.',

  'dlg.brin.greet': 'Welcome to the counter. Looking, buying, or selling?',
  'dlg.brin.again': 'Back again, {address}. What will it be?',
  'dlg.brin.c_shop': 'Show me what you have.',
  'dlg.brin.license':
    'If you ever want to sell your own goods, a stall license is sold at the market-street stalls. With it you can rent a day stall, or keep a counter at home once your Bartering is up to it.',
  'dlg.brin.c_anvil': 'Anything I can do for the shop?',
  'dlg.brin.c_anvil_remind': 'About the metal.',
  'dlg.brin.anvil_accepted':
    'Ore or ingots, it is all one to me. Bring it here, and not to the smithy. People are funny about being helped.',
  'dlg.brin.anvil_progress':
    'Six copper ore, or two copper ingots, to the counter. It is a very shiny horseshoe now. You can see your face in it.',
  'dlg.brin.anvil_report':
    'Listen. Hear that? Clang. That is the best noise on this street, and I have got a till. I said that I had found them in a drawer. I do not think I was believed. Your coin.',
  'dlg.hesper.c_cook': 'I want to be tested at the pot.',

  'dlg.tobin.greet': 'Tools and blades. Everything here has been hit with a hammer at least once.',
  'dlg.tobin.again': 'Back at the anvil. What do you need?',
  'dlg.tobin.c_bricks': 'I found these firebricks. Do you know what they are for?',
  'dlg.tobin.bricks':
    'Oven bricks. Good ones, the old make. They want setting true, and a steady hand to do it.',
  'dlg.tobin.c_bricks_set': 'Let me hold the hammer. We will set them together.',
  'dlg.tobin.bricks_done': 'There. Square and tight. Whoever owned that oven would be glad of it.',
  'dlg.tobin.c_shop': 'Let me see the steel.',
  'dlg.mara.greet': 'Cloth, leather, a bit of mail. I can fit you in a minute.',
  'dlg.mara.again': 'Back for another fitting?',
  'dlg.mara.c_shop': 'What have you got to wear?',
  'dlg.ilse.greet': 'Roots, tonics and things that keep. Mind the nightshade.',
  'dlg.ilse.again': 'More bruises? Come in.',
  'dlg.ilse.c_shop': 'What do you sell?',

  'dlg.hesper.greet': 'Hungry? A pot is only as good as what goes into it.',
  'dlg.hesper.c_teach': 'Teach me something.',
  'dlg.hesper.teach':
    'Sunwort and dewmint, nothing more. Put them in the pot together and see what comes out.',
  'dlg.hesper.again': 'You again. The pot is yours whenever you need it.',
  'dlg.hesper.c_test': 'Remind me about the test.',
  'dlg.hesper.c_supper': 'Does the watch need feeding?',
  'dlg.hesper.c_supper_remind': 'About the watch supper.',
  'dlg.hesper.supper_accepted':
    'Stews or skewers, whichever your hands know best. Bring them in by the back, so that nobody can see I am being kind.',
  'dlg.hesper.supper_progress':
    'Three Hearty Stews, or five Herbed Skewers. One of them has pressed his nose up against the glass.',
  'dlg.hesper.supper_report':
    'I said that it was left over, and Orla looked at it, and looked at me, and said, left over from what? So that is my reputation gone. There was not a crumb. Here is your coin, and go round and look at the plates. It will do you good.',

  'dlg.orla.ask':
    'Mosslings have got into the meadow gardens. They do not eat the cabbages. They sit on them. Four of them, and I think that the rest will go and sit somewhere else. It is only if you feel like it. You have hardly got here.',
  'dlg.orla.c_accept': 'I will handle it.',
  'dlg.orla.c_later': 'Not right now.',
  'dlg.orla.accepted':
    'They are out on the commons, all round the town. They are curious in the daytime, and you can walk right up to one. You will feel a bit bad about it. I do.',
  'dlg.orla.progress':
    'Four Mosslings, out on the commons. There is one on my helmet as well, but leave that one. We have an understanding.',
  'dlg.orla.report':
    "Somebody has just picked a cabbage, in broad daylight, with nobody sitting on it. Here. It was my grandmother's ring. No, it was not, I got it at the market. But it is a good ring.",
  'dlg.orla.after':
    'The gardens are quiet. One of them is sitting on the wall, and it is only looking at the cabbages. I have let it.',
  'dlg.orla.c_boar': 'Is there anything else that needs doing?',
  'dlg.orla.c_boar_remind': 'About the boar.',
  'dlg.orla.boar_accepted':
    'South-west of town, under the great oak. When it paws the ground, do not be in front of it. That is really all that there is to know about boars.',
  'dlg.orla.boar_progress':
    'The boar, or the satchel from the Narrow Crawl. Either one. It had his sandwiches in it, so do not open it indoors.',
  'dlg.orla.boar_report':
    'He has gone all pink. He says thank you. He says that he would have gone back for it himself. We have all agreed that he would. Here.',

  'dlg.wren.ask':
    'There is a flower that spits fire, and it does not burn itself. I have thought about that for two years. Spitblooms. They are down in the cave. Put two of them down, go near enough to feel it, and then come back, and I will show you how to do what they do.',
  'dlg.wren.c_accept': 'I will go and see.',
  'dlg.wren.c_later': 'Not right now.',
  'dlg.wren.accepted':
    'The cave mouth is south-west of town, under the great oak on the downs. They sit rooted in the Root Hall, and they have a very long reach, so keep moving. Put one down and another soon grows. They are so much better at it than I am.',
  'dlg.wren.progress':
    'Two Spitblooms, down in the cave, in the Root Hall. I set fire to my sleeve this morning, trying to draw one.',
  'dlg.wren.report':
    'You have got soot on your nose. Good. Now: hold out your hand, and think about the flower, and do not think about your hand. Aim. Let go. There! That is an Ember bolt, and it is yours, and would you please put out that curtain.',
  'dlg.wren.after':
    'It takes Focus, and Focus comes back slower than breath does. So if nothing happens, you have not lost it. You have only had a lot of it.',
  'dlg.wren.c_lamps': 'Is there anything else you need?',
  'dlg.wren.c_lamps_remind': 'About the lamps.',
  'dlg.wren.lamps_accepted':
    'Brin has it on the shelf. I would go, but then I get talking, and it is dark, and there are no lamps.',
  'dlg.wren.lamps_progress':
    'Two flasks of lantern oil. I have practiced on the ladder. I can do three rungs.',
  'dlg.wren.lamps_report':
    'Now come to the window. Look! All the way down to the bend! A man has just gone by, and he took his hat off to a lamp post. This is for you. I am going to sit here for a while with the lights off and look at the lights on.',

  'dlg.pilgrim.one':
    'Sit, if you like. I am not waiting for anybody. I am only between two places, and this one has a bench.',
  'dlg.pilgrim.two':
    'That dummy has been hit by everyone who ever came through here, and it has never once said where they ought to go next. I find that very restful.',
  'dlg.pilgrim.c_deep': 'Have you heard anything odd from the cave?',
  'dlg.pilgrim.c_deep_remind': 'About the root hall.',
  'dlg.pilgrim.deep_accepted':
    'It is the big hall, and you go left at the fork. Do not stand still for them. And if you do sing, sing it right to the end. I am told that they wait for the end.',
  'dlg.pilgrim.deep_progress':
    'Three Spitblooms, or one song, in the Root Hall. I slept under a cart. It was a very nice cart.',
  'dlg.pilgrim.deep_report':
    'I went and slept there, and I heard nothing at all, all night, except one of them breathing. I did not know that flowers did. Here. It is what I would have paid for a bed.',
  ...FRIEND_BASE_STRINGS,
};

// A region's request and friendship lines come with its pack (POW-M8-00).
onPackRegistered((p) => {
  addPackStrings(TABLE, p.strings.requests);
  addPackStrings(TABLE, p.strings.dialogue);
});

/** Adds lines that come after the start (`content/late`). */
export const addDialogueStrings = (t: Readonly<Record<string, string>>): void =>
  addPackStrings(TABLE, t);

/** Dialogue text: the shared lines and those of every registered pack. */
export const DIALOGUE_STRINGS: Readonly<Record<string, string>> = TABLE;
