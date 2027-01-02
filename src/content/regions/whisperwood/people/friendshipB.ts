import type { FriendDef } from '../../../people/friendshipTypes';

const passed = (skill: string) => ({ trial: `trial.${skill}.30`, is: 'passed' as const });
const cleared = (boss: string) => ({ flag: `cleared:boss.${boss}` });
const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** Liss, Kestrel, Tansy, Osric, Edwy, Wynn, Fidget, Hale, Mother Agaric. Text only. */
export const FRIENDS_B: readonly FriendDef[] = [
  {
    npc: 'npc.liss',
    reply: {
      loved: 'Oh, that is exactly what I needed. How did you know?',
      liked: 'Good and fresh. Thank you.',
      neutral: 'Thank you. I will find a jar for it.',
      disliked: 'I cannot use that. Please wash your hands.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Liss gives you an antidote, in case.',
        grant: { item: 'item.antidote', qty: 1 },
      },
      {
        at: 3,
        line: 'Liss gives you two small health potions from the back shelf.',
        grant: { item: 'item.potion_health_s', qty: 2 },
      },
      {
        at: 5,
        line: 'Liss sets a small health potion aside for you every day.',
        help: { kind: 'item', item: 'item.potion_health_s', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('mending')],
        line: 'Four wards in one fight. You stopped waiting to be hurt. That is the whole lesson.',
      },
      {
        if: [skill('alchemy', 30)],
        line: 'Your draughts are clear now. No cloud at the bottom. Well done.',
      },
    ],
    events: {
      2: [
        'Half of what I do is telling people to rest. They never want to hear it.',
        'The other half is telling them what not to eat. They want to hear that even less.',
        'The wood has a cure for most things, and a poison that looks just like it.',
        'Bring me what you find before you taste it. I mean that kindly.',
      ],
      4: [
        'I trained in a city. Big hall, clean floors, a hundred patients a day.',
        'I came here for a season to study the mosses. That was nine years ago.',
        'Here I know everyone I treat. I know their children, and their knees, and their stubbornness.',
        'I would not go back. I like knowing whose knee it is.',
      ],
    },
  },
  {
    npc: 'npc.kestrel',
    reply: {
      loved: 'That is a gift with the wind in it. Thank you.',
      liked: 'Nice. Light, and useful.',
      neutral: 'Thanks. I will take it up the pine.',
      disliked: 'Too heavy. Too smoky. I will leave it at the foot of the ladder.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Kestrel gives you a duck feather, for luck, or for fletching.',
        grant: { item: 'item.duck_feather', qty: 3 },
      },
      {
        at: 3,
        line: 'Kestrel gives you a pinch of spark dust from the lookout.',
        grant: { item: 'item.spark_dust', qty: 2 },
      },
      {
        at: 5,
        line: 'Kestrel leaves a cup of mint water at the foot of the pine for you every day.',
        help: { kind: 'item', item: 'item.mint_water', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('gale')],
        line: 'Three owls with the wind alone. They will not forgive you, but I am impressed.',
      },
      {
        if: [cleared('canopy_talon')],
        line: 'The air over the Hollow Oak is clean now. I could see it from the pine.',
      },
    ],
    events: {
      2: [
        'From the top of the pine you can see weather coming a day out.',
        'Rain smells green. Snow smells like nothing at all. Fog does not smell. It just arrives.',
        'Mossgate asks me what tomorrow will be. I am right most of the time.',
        'The times I am wrong, I climb down and say so. People like that more than you would think.',
      ],
      4: [
        'I climbed the pine the first time on a dare. I was eleven. I could not get down.',
        'I sat up there all night. I watched the whole wood breathe in the dark.',
        'When the Wardens came for me in the morning, I did not want to come down.',
        'I have been coming up ever since. I think I left a part of me up there that night.',
        'Climb with me one evening. Not all the way. Just high enough to hear it.',
      ],
    },
  },
  {
    npc: 'npc.tansy',
    reply: {
      loved: 'Oh! Oh, that is wonderful. Come here, I could hug you.',
      liked: 'That is sweet of you. Thank you.',
      neutral: 'Thank you, love. It will find a place.',
      disliked: 'I would not serve that to my worst customer. But thank you.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Tansy gives you a bowl of pumpkin soup on the house.',
        grant: { item: 'item.pumpkin_soup', qty: 2 },
      },
      {
        at: 3,
        line: 'Tansy gives you a reed flute from behind the bar.',
        grant: { item: 'item.flute_reed', qty: 1 },
      },
      {
        at: 5,
        line: 'Tansy keeps a bowl of soup by for you every day.',
        help: { kind: 'item', item: 'item.mushroom_soup', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [passed('performance')],
        line: 'Three lullabies, and three rooms asleep. The inn has never been so quiet. Thank you.',
      },
      {
        if: [skill('performance', 40)],
        line: 'You have a voice for a room now. Sing by the hearth some evening. I will pay in soup.',
      },
    ],
    events: {
      2: [
        'The Lantern Hollow has had a Tansy behind the bar for as long as there has been a bar.',
        'Not always the same Tansy. The name comes with the keys.',
        'I was Bel before. I do not miss it. Tansy suits me.',
        'Sit at the end, by the hearth. That stool is the good one.',
      ],
      4: [
        'Every evening there is a song at the end of the night. The same one, always.',
        'Nobody knows who wrote it. It is older than the inn, maybe older than Mossgate.',
        'I have sung it a thousand times. I still get it wrong in the third verse.',
        'You were humming it yesterday. I do not think you knew. It made me glad.',
      ],
    },
    partner: {
      scene: [
        'Close the door a minute. There. Just us and the hearth.',
        'I have kept this inn for a long time. It is full every night, and I go to bed alone in it.',
        'Lately I have wanted to go home to somewhere. Somewhere with you in it.',
        'I would like to share a home with you, if you will have me. The inn can spare me nights.',
        'Carve a hearth token if you mean yes. I will know.',
        'And if it is no, the good stool is still yours.',
      ],
      offer: 'A hearth token. Oh. You mean it? Truly?',
      yes: 'Then I will bring a pot and a song, and I will be home every night by the last bell.',
      wait: 'Yes. Yes, I would love that. But you have no house yet. I will wait. I am good at waiting up.',
      chat: {
        spring: 'I brought the first greens home. Soup tonight, and the windows open.',
        summer: 'Long days at the inn. I am glad of the quiet here at the end of them.',
        autumn: 'The cellar is full. A good autumn. Sit, I will pour you something.',
        winter: 'Snow on the roof, fire in the grate. I could stay right here till spring.',
      },
      endAsk: 'Tansy, I think we should go back to being friends.',
      ended: 'I hear you. Thank you for saying it gently. The stool is still yours, always.',
    },
  },
  {
    npc: 'npc.osric',
    reply: {
      loved: 'Now that has value. Real value. Thank you, friend.',
      liked: 'A fair gift. I will not even price it.',
      neutral: 'Thank you. It goes in the back.',
      disliked: 'I could not sell that to a blind man. But it is the thought.',
    },
    unlocks: [
      { at: 1, line: 'Osric takes 5% off the goods at the counter.', discount: true },
      {
        at: 3,
        line: 'Osric gives you a pouch of salt from the coast run.',
        grant: { item: 'item.salt', qty: 4 },
      },
      {
        at: 5,
        line: 'Osric minds your stall for a day, once a week.',
        help: { kind: 'clerk', every: 'week' },
      },
    ],
    deeds: [
      {
        if: [skill('bartering', 30)],
        line: 'You beat me down twice last week. I was annoyed. Then I was proud.',
      },
      {
        if: [cleared('mother_gloom')],
        line: 'The silk is coming up clean from the Deep now. My prices thank you.',
      },
    ],
    events: {
      2: [
        'Everyone thinks a merchant is about selling. A merchant is about knowing.',
        'What the coast pays for silk. What the hills pay for salt. Who is short of what.',
        'The goods move. The coin moves. I sit here and listen.',
        'Tell me where you have been, and I will tell you what it was worth.',
      ],
      4: [
        'My father lost everything on a cart of glass that never reached the coast.',
        'I swore I would never take a risk I could not see the bottom of.',
        'And then I came to a wood full of fog, and stayed. Funny, how that goes.',
        'You remind me of him a little. You go where you cannot see. Mind you come back.',
      ],
    },
  },
  {
    npc: 'npc.edwy',
    reply: {
      loved: "That is a smith's gift. Thank you.",
      liked: 'Good metal. I will use it.',
      neutral: 'Fine. Leave it by the bellows.',
      disliked: 'Not for me. The forge does not want it either.',
    },
    unlocks: [
      { at: 1, line: 'Edwy takes 5% off the goods at the smithy.', discount: true },
      {
        at: 3,
        line: 'Edwy gives you two iron ingots from the last pour.',
        grant: { item: 'item.iron_ingot', qty: 2 },
      },
      {
        at: 5,
        line: 'Edwy mends one of your items free, once a day.',
        help: { kind: 'repair', every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('smithing', 30)],
        line: 'Your iron rings true now. I could hear it from the door.',
      },
      {
        if: [cleared('veiled_stag')],
        line: 'Bring your blade by after the Greywater. Fog gets in the edge. I will see to it.',
      },
    ],
    events: {
      2: [
        'Burl Row was built round the smithy. Everything else came after the anvil.',
        'A carpenter needs nails. A weaver needs needles. A tinker needs a bit of everything.',
        'So I make the small things. The big things are for show.',
        'Watch me draw a nail some time. It is the best thing I do.',
      ],
      4: [
        'I learned the trade in a hill town where the forges never go out.',
        'Here the wood is damp and the coal is dear. I had to learn it all again.',
        'The first year I ruined more than I made. Pim fed me. Tansy let me run a slate.',
        'I paid them both back. But I have not forgotten who kept the fire going.',
        'You have the look of someone who will need a good blade soon. Come to me.',
      ],
    },
  },
  {
    npc: 'npc.wynn',
    reply: {
      loved: 'Oh, that is beautiful. Feel how it moves. Thank you.',
      liked: 'Soft and clean. I can use this.',
      neutral: 'Thank you. It goes in the basket by the loom.',
      disliked: 'That would snag the silk. I will keep it far from the loom.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Wynn gives you a spool of fine thread.',
        grant: { item: 'item.thread_spool', qty: 2 },
      },
      {
        at: 3,
        line: 'Wynn gives you a length of silk cloth.',
        grant: { item: 'item.silk_cloth', qty: 1 },
      },
      {
        at: 5,
        line: 'Wynn saves you a twist of silk floss from the loom every day.',
        help: { kind: 'item', item: 'item.silk_floss', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('tailoring', 30)],
        line: 'Your seams are straight now. Straight and small. That takes years.',
      },
      {
        if: [skill('foraging', 30)],
        line: 'Sorrel says you have an eye for leaves. Bring me mulberry some time. I will show you why.',
      },
    ],
    events: {
      2: [
        'Silk is the most patient cloth there is. A thread you could not see, a thousand times over.',
        'One wrong pass and the pattern is wrong forever. You cannot hide a mistake in silk.',
        'So I go slow. People think I am shy. I am just counting.',
        'Sit by the loom some afternoon. The sound is good for thinking.',
      ],
      4: [
        'My aunt taught me on this loom. She is the one who made the Bole house curtains.',
        'They are forty years old and still hang straight. That is what I want to make.',
        'Something that outlasts me, quietly, and nobody thinks about it.',
        'I started a piece last week. I do not know who it is for yet. Maybe you.',
      ],
    },
    partner: {
      scene: [
        'I finished it. The piece I told you about. Here, feel it.',
        'I did not know who it was for when I began. Somewhere in the middle, I did.',
        'It is a blanket, for two. I would like it to be ours.',
        'If you would like to share a home with me, carve a hearth token. I will understand.',
        'And if you would not, keep the blanket anyway. It was always yours.',
      ],
      offer: 'A hearth token. For me. Are you sure? I am very quiet, and I count out loud.',
      yes: 'Then I will bring the small loom and the blanket, and we will see how slow a home can be.',
      wait: 'I would like that more than I can say. But there is no house yet. I will keep weaving.',
      chat: {
        spring: 'The mulberry is in leaf. I can smell it from the door. Good silk this year.',
        summer: 'I hung the light curtains. The room stays cool through noon now.',
        autumn: 'I am dyeing with walnut this week. Mind the bucket by the step.',
        winter: 'Under the blanket, both of us. The loom can rest a while.',
      },
      endAsk: 'Wynn, I think we should go back to being friends.',
      ended: 'All right. Thank you for being kind. Keep the blanket. I meant it.',
    },
  },
  {
    npc: 'npc.fidget',
    reply: {
      loved: 'Oh, oh, oh. Do you know what I can do with this? Everything!',
      liked: 'Ooh. That is going in a project.',
      neutral: 'Thanks! Everything is a part of something.',
      disliked: 'No. Absolutely not. But I will keep it, in case.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Fidget gives you a spark flint they say they will not miss.',
        grant: { item: 'item.spark_flint', qty: 1 },
      },
      {
        at: 3,
        line: 'Fidget gives you a repair kit, slightly improved.',
        grant: { item: 'item.repair_kit', qty: 1 },
      },
      {
        at: 5,
        line: 'Fidget leaves a scrap of something useful by the tinker shed for you every day.',
        help: { kind: 'item', item: 'item.scrap', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('tinkering', 30)],
        line: 'You built that without asking me once. I am thrilled and a little hurt.',
      },
      {
        if: [cleared('mothwife')],
        line: 'Did you see the old lamp mechanisms down in the Wending? I would give a lot to take one apart.',
      },
    ],
    events: {
      2: [
        'Every lantern in Burl Row has a little latch I made so the wind cannot blow the door.',
        'Nobody notices. Nobody should. That is how you know it works.',
        'I am building a latch that opens when it likes you. It does not like anybody yet. It will.',
        'Come by and hold things. I always need a third hand.',
      ],
      4: [
        "I took my mother's music box to bits, once, to see who was singing. Every piece, on the floor.",
        'I could not put it back. I cried for a day. Then I tried again, and again.',
        'It took me a year. It still plays, on my shelf. One note is wrong, always the same one.',
        'I never fixed the note. It reminds me how long it took.',
      ],
    },
  },
  {
    npc: 'npc.hale',
    reply: {
      loved: "Now that is a fisher's gift. Thank you.",
      liked: 'That will do for supper. Thanks.',
      neutral: 'Thanks. On the boards with it.',
      disliked: 'Too sweet. The fish do not like it either.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Hale gives you a tin of grubs for bait.',
        grant: { item: 'item.grub', qty: 4 },
      },
      {
        at: 3,
        line: 'Hale gives you a net, patched but sound.',
        grant: { item: 'item.fishing_net', qty: 1 },
      },
      {
        at: 5,
        line: 'Hale leaves a fresh trout on the jetty for you every day.',
        help: { kind: 'item', item: 'item.fish_trout', qty: 1, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('fishing', 30)],
        line: 'I saw you land that perch. No splash, no fuss. You are a fisher now.',
      },
      {
        if: [skill('fishing', 45)],
        line: 'You are out on the jetty more than me these days. I do not mind. Bring a second rod.',
      },
    ],
    events: {
      2: [
        'The pool is never the same twice. Morning it is glass. Night it is something else.',
        'I fish it every day and every day it surprises me.',
        'Most people want a big catch. I want to know what is down there.',
        'Sit on the boards some dawn. Do not talk. Just watch the water.',
      ],
      4: [
        'There is one fish I have never landed. Everybody has one. Mine is grey and very old.',
        'I have seen it four times in thirty years. Always in fog, always at night.',
        'I do not tell people about it. They laugh, or they want to catch it themselves.',
        'You did neither. You just listened. Thank you for that.',
      ],
    },
    partner: {
      scene: [
        'I do not say much. You know that. So I will say this plain.',
        'I like the boards better when you are on them. The fish bite better too, I think.',
        'I am too old to waste time. I would like to share a home with you.',
        'Carve a hearth token if you want that. I will know.',
        'If not, the boards are still yours. Nothing changes on the water.',
      ],
      offer: 'A hearth token. Well. Are you sure? I smell of fish, mostly.',
      yes: 'Then I will bring my rods and the good kettle. And I will wash first.',
      wait: 'I would. But you have no roof yet. I will wait on the boards. I am good at waiting.',
      chat: {
        spring: 'The trout are rising. I will bring one home for supper.',
        summer: 'Long evenings. I sat on the step and watched the bats. Come sit.',
        autumn: 'Mist on the pool this morning. Good fishing in mist.',
        winter: 'Ice at the edges. I will stay in. Make room by the fire.',
      },
      endAsk: 'Hale, I think we should go back to being friends.',
      ended: 'All right. No harm in saying so. The boards are still yours.',
    },
  },
  {
    npc: 'npc.agaric',
    reply: {
      loved: 'Ah, now you have brought me something good. Sit, sit.',
      liked: 'That will go in the pot. Thank you, dear.',
      neutral: 'Thank you. Put it by the door.',
      disliked: 'Sour and sharp. Take it back out to the light where it belongs.',
    },
    unlocks: [
      {
        at: 1,
        line: 'Mother Agaric gives you a cap from her own patch.',
        grant: { item: 'item.glowcap', qty: 2 },
      },
      {
        at: 3,
        line: 'Mother Agaric shows you how to make glowcap pie.',
        grant: { recipe: 'recipe.glowcap_pie' },
      },
      {
        at: 5,
        line: 'Mother Agaric leaves a tuft of moss on her stump for you every day.',
        help: { kind: 'item', item: 'item.moss_tuft', qty: 2, every: 'day' },
      },
    ],
    deeds: [
      {
        if: [skill('foraging', 40)],
        line: 'You pick like you mean to come back. Good. The patch remembers who is greedy.',
      },
      {
        if: [skill('cooking', 30)],
        line: 'That stew you brought last time was nearly as good as mine. Nearly.',
      },
    ],
    events: {
      2: [
        'People call me Mother because I have fed half of Mossgate at one time or another.',
        'Not my children. Just hungry. The wood makes people hungry.',
        'The caps come up where they like. I just know where they like.',
        'Come back in the rain. That is when the best ones show.',
      ],
      4: [
        'I have lived in this stump longer than most of Mossgate has been alive.',
        'They think I am strange out here alone. I am not alone. There is a great deal of company.',
        'The moss, the caps, the beetles, the owl. You learn to be quiet and they all come by.',
        'You are quiet now too. I noticed. You are welcome on the stump any time, dear.',
      ],
    },
  },
];
