/**
 * Singular text (POW-M4-20). Read only through `singularBanner` and `chronicleLines` in
 * `ui/menu/singularModel.ts`, which give nothing for a Singular the avatar has not started. No UI
 * code may import this file anywhere else. No em dashes. Nothing here explains the hidden layer.
 */
export interface SingularText {
  /** Shown when the step of this index is reached: 0 when the trigger fires. */
  steps: readonly string[];
  /** Shown when the last step is done. */
  done: string;
  /** The Chronicle line once it is done. */
  chronicle: string;
}

export const SINGULAR_TEXT: Readonly<Record<string, SingularText>> = {
  'singular.crows_due': {
    steps: [
      'The crow tilts its head. It would like more.',
      'At dusk the crow leaves its post and does not look back.',
      'Where the earth is turned, you find a book wrapped in black feathers.',
    ],
    done: 'The book was about curses. The crow is gone, and a feather is left behind.',
    chronicle:
      'I left bright things for a crow until it showed me where it buries its own. The book it kept was about curses.',
  },
  'singular.eight_beds': {
    steps: ['You sleep better out here than you have a right to.'],
    done: 'Eight places, eight nights. A bundle of straw and cloth is waiting beside you.',
    chronicle:
      'I slept at eight roadside places, one a night. Someone left a cloak beside me at the last.',
  },
  'singular.cold_oven': {
    steps: [
      'The old pot is warm, though no one has lit it.',
      'Firebricks. They look made for an oven.',
      'Tobin sets the bricks. The hammer rings true.',
    ],
    done: 'The loaf rises in the old oven. A long wooden peel is in your hands.',
    chronicle:
      'I lit the cold oven in the empty house. It had been waiting for someone to bring it bricks.',
  },
  'singular.message_in_glass': {
    steps: [
      'The note is in a hand you almost know. Six more bottles are out there, each in its own place.',
      'The last bottle names a landing and an hour. Dawn, then.',
    ],
    done: 'A stranger hands you a flag and a chart, and pushes off before you can ask.',
    chronicle:
      'I opened a bottle on the dunes at the lowest tide. It took seven to find the one who wrote them.',
  },
  'singular.gull_who_owes_you': {
    steps: [
      'The gull has one leg and a long memory. It will want the same again tomorrow.',
      'It hops ahead of you and looks back. It means for you to follow.',
    ],
    done: 'On a ledge no boat could reach, a white feather is wedged in the stone for you.',
    chronicle:
      'I fed a one-legged gull for seven days. On the eighth it showed me where it keeps what it is owed.',
  },
  'singular.every_tide_table': {
    steps: [
      'The board is right every time. You are beginning to see why.',
      'Four turns, all told true. The isle keeps its own hours. Sleep there.',
      'You wake as the water leaves. Something is cut into the rock below.',
    ],
    done: 'The Keeper kept the tide for you as well. The coat fits.',
    chronicle:
      'I stood at the board at each turn of the tide. At the lowest low there was a stair, and a coat at the bottom of it.',
  },
  'singular.canarys_grave': {
    steps: [
      'Someone has kept this cairn tidy for a long time.',
      'Nan wipes her eyes. Five tags went down Copperbottom way, she says, and none came up.',
      'Five tags in your hand. The bell is the last thing that called them.',
    ],
    done: 'The bell rings out over the camp at midnight. Something small and yellow is left on the cairn.',
    chronicle:
      'I left seeds at a cairn behind the canteen until Nan told me whose it was. I rang the shift bell for them at midnight.',
  },
  'singular.every_junction': {
    steps: ['Every lever in the network has been thrown. The switch tower feels different.'],
    done: 'The last lever sends a cart rolling down a line on no map. A gilt plate is waiting at the end.',
    chronicle:
      'I threw every lever on the Ironvale rails, and the switch tower showed me one more.',
  },
  'singular.cold_forge': {
    steps: [
      'The anvil rings flat and cold in the dawn. Brannoc looks up from the doorway as if he heard a name.',
      'Three pairs of tongs, red with rust. Brannoc will know where they hang.',
      'Brannoc sets the tongs on their hooks without a word. The forge waits for the dawn.',
    ],
    done: 'The cold anvil rings true at last. A hammer with a pale head lies where the tongs used to.',
    chronicle:
      'I struck the great forge cold at dawn until Brannoc noticed, found its three lost tongs underground, and struck it once more.',
  },
  'singular.mushroom_ring': {
    steps: [
      'The ring of pale caps hums under your feet. Somewhere east, a fire is lit for a guest.',
      'Mother Agaric looks you over. "Stew wants feeding first," she says.',
      'The stew is thick and sweet and very strong. Your eyes are heavy before the bowl is empty.',
      'You wake in the ring with words in your head: what stands in the fog and is never seen? The Fog Ring knows.',
    ],
    done: 'The white stone takes the answer. A cap as broad as a hat lies at its foot, and a book under it.',
    chronicle:
      "I stood in a fairy ring three foggy nights running, ate the mushroom-wife's stew, and answered her riddle at the Fog Ring.",
  },
  'singular.twelve_lanterns': {
    steps: [
      'Twelve lights in the wood, and every one of them yours. Leave them burning.',
      'Dawn, and not one went out. The moths were busy all night, flying somewhere east.',
    ],
    done: 'The thirteenth lantern was never hung by anyone. It comes down into your hands, and the moths let it go.',
    chronicle:
      'I hung twelve lanterns in the wood and kept them lit till dawn. The moths led me to a thirteenth that no one hung.',
  },
  'singular.white_fawn': {
    steps: [
      'The deer here have stopped running from you.',
      'Small tracks, white hairs on the fern. They lead east into the fog.',
      'The fawn stops in a glade at the edge of the wood and lies down to wait.',
    ],
    done: 'At noon the fawn gets up, looks at you once, and is gone. The deer of the wood will know you now.',
    chronicle:
      "I fed the wood's deer for five days and hurt none. A white fawn led me to a glade at the edge of the map.",
  },
  'singular.bell_below': {
    steps: [
      'The note goes down instead of up. A moment later, something under the water gives it back.',
    ],
    done: 'Three dusks, three answers. A small bell has come up on the step, dry, with its handle toward you.',
    chronicle: 'I rang a drowned bell at dusk until whatever is under it rang back.',
  },
  'singular.same_step': {
    steps: ['Every step falls in the same place. You have started to breathe in time with it.'],
    done: 'On the fifth round it leaves something folded at the turn, and does not break its stride.',
    chronicle:
      'I watched a Row Sentry walk its whole round five times. It never saw me. I am nearly sure.',
  },
  'singular.ten_lights': {
    steps: ['Ten small lights climb out over the bog, and turn north-east together.'],
    done: 'They have settled on an empty shrine in the reeds. One comes down and sits on your head as if it had been asked to.',
    chronicle:
      'I let ten small lights out of their jars, and they showed me a shrine with nothing on it.',
  },
  'singular.tenth_bell': {
    steps: [
      'Nine notes hang over the ledges. Then, from higher up, where there is no bell, a tenth.',
    ],
    done: 'The rock gives it up without any trouble. It weighs nothing, it is cold as a star, and it is already ringing.',
    chronicle: 'I rang the nine bells of the Ledgewalk in one day, and a tenth one answered.',
  },
  'singular.snowman': {
    steps: [
      'You could swear that he was facing the other way.',
      'There is a dent in the snow where he stood, and a smooth track leading off it.',
      'He has moved again. He looks, if anything, a little out of breath.',
    ],
    done: 'He is not here. There is a warm patch in the snow, and a hat on it, and it is your size.',
    chronicle: 'I built a snowman, and then I followed him about. He was very good about it.',
  },
  'singular.empty_chair': {
    steps: ['There are two chairs. You are nearly certain that there was one.'],
    done: 'Nobody says anything. The sun goes down as if it had been asked to. When you look round, there is a parasol leaning on the arm of your chair, and nobody holding it.',
    chronicle:
      'I sat in a chair in the dunes and watched the sun go down. On the fourth evening I had company.',
  },
  'singular.thirsty_mirage': {
    steps: [
      'The bowl is dry before you have straightened your back. The sand under it is dry too.',
    ],
    done: 'It is one of the old jars, and it is full to the brim, and it is cold. Something small and clear rolls about in the bottom of it.',
    chronicle: 'I gave water to somebody who was not there, three days running. They paid me back.',
  },
  'singular.three_wells': {
    steps: ['In the morning there is one more camel print by the well than there are camels.'],
    done: 'It is a camel bell, worn thin on one side. Whoever hung it here meant it for somebody who stays the night.',
    chronicle: 'I slept a night beside each of the three wells, and one of them left me a bell.',
  },
  'singular.last_dance': {
    steps: [
      'Somebody is counting under their breath: one, two, three. There is nobody. There is a pair of shoes in the middle of the floor.',
    ],
    done: 'They fit. Of course they fit. For about the length of one song, you are not the only person in the room.',
    chronicle:
      'I waited in a chair by the wall of a ballroom, three evenings. On the third one, I was asked.',
  },
  'singular.still_pool': {
    steps: [
      'The rain is all around it and not one drop has landed in it. Something under there breathes out.',
      'You dreamed you were asleep at the bottom, and quite comfortable.',
    ],
    done: 'You go under, and forget to come up. After a while it turns out not to matter.',
    chronicle:
      'I looked into a pool until it looked back, and it taught me to hold my breath for good.',
  },
  'singular.howl_stone': {
    steps: [
      'The meat is gone each night, and the scratches in the stone are fresh.',
      'In the morning there are tracks all around you. They came close, and lay down, and left.',
    ],
    done: 'You put your hands in the scratches and make the only sound that seems right. The whole ridge answers.',
    chronicle:
      'I fed something on a ridge for three nights. It never showed itself. It let me join in.',
  },
  'singular.stone_sitter': {
    steps: [
      'Five mornings. On the fifth it has moved over a little, to make room.',
      'You sit until the snow has covered you both. It is warmer than it looks.',
    ],
    done: 'The sun comes up. You find that you could stay, and that you could get up. So could it, once.',
    chronicle: 'I sat beside somebody made of stone until I could see how it was done.',
  },
  'singular.lone_lamp': {
    steps: [
      'The lamp is out again. But the sand around it is full of small, light steps.',
      'You put it out yourself. Somebody, very quietly, says thank you.',
    ],
    done: 'Your light and the old one lean toward each other. One of them comes with you, and it is not clear which.',
    chronicle: 'I kept a lamp for nobody in the desert, and nobody came, and was pleased.',
  },
  'singular.wrong_hour': {
    steps: [
      "You have got it now. The shadow is right. It is only that it is somebody else's.",
      'The sun is going. The shadow on the dial is not.',
    ],
    done: 'There is no light at all to cast it, and there it is. You hold out a hand, and it does too, a moment first.',
    chronicle: 'I read a sundial at night. It told me the time, and that I would not need a lamp.',
  },
  'singular.small_weather': {
    steps: ['It follows you a little way, and rains on your left boot, and only that one.'],
    done: 'It has decided. It pours itself into the empty jar on your belt, turns round twice, and goes to sleep.',
    chronicle: 'I was kind to a small cloud, and it has come to live in a jar.',
  },
  'singular.four_bells': {
    steps: [
      'Four ropes, four bells, and not a sound out of any of them. But the dust has come off the ceiling.',
    ],
    done: 'This time it rings. It rings all the way up through the floor of the sky. The clapper comes away in your hand, and it is glass.',
    chronicle:
      'I rang four bells that made no noise, and in the morning one of them answered for all of them.',
  },
  'singular.the_guest': {
    steps: ['The bowl is empty, and washed, and somebody has left a page under it.'],
    done: "It says: thank you, it was hot all the way down. There is a scarf folded under the page, still warm from somebody's hands.",
    chronicle: 'I left a hot supper at an empty hut for five nights. Somebody washed the bowl.',
  },
};

export const WORLD_FIRST_LINE = 'A world first.';
