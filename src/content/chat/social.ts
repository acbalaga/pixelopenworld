import { OLD_CHIPS } from './stories';
import type { Archetype, Temper } from '../travelers/types';
import type { Category, ChipIntent } from './types';

/**
 * What the player can say back and what Travelers say to the player (POW-M5-06, design/12 4.7 and
 * 5). All data. Chips are short clear-text buttons built from the category of the line they answer
 * and the player's regard with the speaker. Replies are the Traveler's side, in the Traveler's
 * voice (the engine applies it). Player lines go to the log in plain sentence case.
 */

export interface Chip {
  id: string;
  text: string;
  kind: 'reply' | 'emote' | 'friend';
}

export const CHIPS: Readonly<Record<string, Chip>> = Object.fromEntries(
  (
    [
      ['hi', 'Hey there', 'reply'],
      ['story', 'Tell me a story', 'reply'],
      ...OLD_CHIPS.map((o) => [o.id, o.say, 'reply'] as const),
      ['how', 'How is it going?', 'reply'],
      ['help', 'Need a hand?', 'reply'],
      ['joke', 'Ha, good one', 'reply'],
      ['thanks', 'Thanks', 'reply'],
      ['no', 'Not right now', 'reply'],
      ['more', 'Tell me more', 'reply'],
      ['gl', 'Good luck', 'reply'],
      ['congrats', 'Well done', 'reply'],
      ['later', 'Catch you later', 'reply'],
      ['luck', 'Got lucky', 'reply'],
      ['tries', 'Took a few tries', 'reply'],
      ['practice', 'Practice, mostly', 'reply'],
      ['show', 'Want me to show you?', 'reply'],
      ['unsure', 'Not sure what you mean', 'reply'],
      ['shrug', 'Hard to say', 'reply'],
      ['fine', 'Pretty good, you?', 'reply'],
      ['busy', 'Keeping busy', 'reply'],
      ['yes', 'Yes', 'reply'],
      ['notyet', 'Not yet', 'reply'],
      ['maybe', 'Maybe', 'reply'],
      ['anytime', 'Any time', 'reply'],
      ['goodtimes', 'Good times', 'reply'],
      ['sorry', 'Sorry about that', 'reply'],
      ['impressed', 'Impressive', 'reply'],
      ['envy', 'I am jealous', 'reply'],
      ['modest', 'Just doing my thing', 'reply'],
      ['same', 'Same here', 'reply'],
      ['where', 'Where to next?', 'reply'],
      ['careful', 'Stay safe out there', 'reply'],
      ['fairp', 'Fair price', 'reply'],
      ['steep', 'A bit steep for me', 'reply'],
      ['rest', 'Get some rest', 'reply'],
      ['cozy', 'Nice weather for it', 'reply'],
      ['wish', 'Wish I knew too', 'reply'],
      ['goodtoknow', 'Good to know', 'reply'],
      ['steal', 'Stealing that one', 'reply'],
      ['wow', 'Wow', 'reply'],
      // A conversation (content/chat/talks.ts): what the player can ask about, and small answers.
      ['justhi', 'Just saying hi', 'reply'],
      ['good', 'Doing well', 'reply'],
      ['rough', 'Could be better', 'reply'],
      ['doing', 'What are you up to?', 'reply'],
      ['self', 'What keeps you playing?', 'reply'],
      ['goodat', 'What are you good at?', 'reply'],
      ['life', 'What is there to do?', 'reply'],
      ['crew', 'How is the guild?', 'reply'],
      ['ties', 'Who do you play with?', 'reply'],
      ['rumor', 'Heard anything useful?', 'reply'],
      ['remember', 'Remember last time?', 'reply'],
      ['sure', 'Are you sure?', 'reply'],
      ['wave', 'Wave', 'emote'],
      ['cheer', 'Cheer', 'emote'],
      ['bow', 'Bow', 'emote'],
      ['laugh', 'Laugh', 'emote'],
      ['friend.yes', 'Sure, friends', 'friend'],
      ['friend.no', 'Maybe later', 'friend'],
      ['duel.yes', 'You are on', 'friend'],
      ['duel.no', 'Not today', 'friend'],
      ['guild.yes', 'I would like to join', 'friend'],
      ['guild.no', 'Not right now', 'friend'],
    ] as const
  ).map(([id, text, kind]) => [id, { id, text, kind }]),
);

/** The emote chips: always available. */
export const EMOTE_CHIPS: readonly string[] = ['wave', 'cheer', 'bow', 'laugh'];

/** The reply chips for the category of a line, before regard trims or adds to them. */
export const CHIP_SETS: Readonly<Record<Category, readonly string[]>> = {
  greet: ['hi', 'how'],
  lfg: ['gl', 'help', 'no'],
  trade: ['more', 'thanks', 'no'],
  brag: ['congrats', 'joke', 'more'],
  question: ['help', 'more', 'no'],
  answer: ['thanks', 'more'],
  joke: ['joke', 'more'],
  banter: ['joke', 'more', 'hi'],
  weather: ['more', 'hi', 'joke'],
  event: ['more', 'thanks'],
  deed: ['thanks', 'luck'],
  farewell: ['gl', 'hi'],
  afk: ['gl', 'hi'],
  complaint: ['help', 'joke', 'no'],
};

/**
 * Other things a player might say to a line of this category: a different tone, not a different
 * meaning. One may join the base chips (or take the last place when they are four), picked by the
 * line's seed, so the same hello does not always offer the same buttons. An alternate never says
 * something the base chips rule out: no "Tell me more" after praise, no joking with a stranger.
 */
export const CHIP_ALTS: Readonly<Partial<Record<Category | ChipIntent, readonly string[]>>> = {
  greet: ['where', 'same'],
  lfg: ['careful'],
  trade: ['fairp', 'steep'],
  brag: ['impressed', 'envy'],
  question: ['wish'],
  answer: ['goodtoknow'],
  joke: ['steal'],
  banter: ['same'],
  weather: ['cozy', 'same'],
  event: ['wow', 'where'],
  deed: ['modest', 'impressed'],
  farewell: ['careful', 'later'],
  afk: ['rest'],
  complaint: ['same'],
  howGoes: ['same'],
};

/**
 * The chips for a line whose category is too broad (see `ChipIntent`). `strange` never offers
 * "Tell me more": no Traveler knows what an odd thing was (design/08 Delivery rules, rule 5), so
 * the player can only shrug it off.
 */
export const INTENT_SETS: Readonly<Record<ChipIntent, readonly string[]>> = {
  askHow: ['tries', 'practice', 'show'],
  strange: ['unsure', 'shrug'],
  howGoes: ['fine', 'busy'],
  yesNo: ['yes', 'notyet', 'maybe'],
};

/**
 * The chips for a line that brings an earlier memory up, by the kind of memory. A thank-you is
 * answered with "Any time", a shared fight or trade with "Good times", a no-show with an apology.
 */
export const MEMORY_CHIPS: Readonly<Record<string, readonly string[]>> = {
  foughtNear: ['goodtimes', 'hi', 'how'],
  partied: ['goodtimes', 'hi', 'how'],
  helpedDown: ['anytime', 'hi', 'how'],
  traded: ['goodtimes', 'hi', 'how'],
  gifted: ['anytime', 'hi', 'how'],
  duelWon: ['goodtimes', 'hi', 'how'],
  duelLost: ['goodtimes', 'hi', 'how'],
  stoodUp: ['sorry', 'hi', 'how'],
  passedOnBoard: ['thanks', 'hi', 'how'],
  answered: ['anytime', 'hi', 'how'],
  ignoredRequest: ['sorry', 'hi', 'how'],
};

/** The chips on a Traveler's friend request, and on a friend's hello. */
export const REQUEST_CHIPS: readonly string[] = ['friend.yes', 'friend.no'];
export const DUEL_CHIPS: readonly string[] = ['duel.yes', 'duel.no'];
export const GUILD_CHIPS: readonly string[] = ['guild.yes', 'guild.no'];
export const HELLO_CHIPS: readonly string[] = ['hi', 'how', 'busy'];

/** A reply line, with who it suits. A reply with no `temper` suits all. */
export interface Reply {
  text: string;
  temper?: Temper;
  archetype?: readonly Archetype[];
  /** The line asks the player something: the chips that answer it, ahead of any topics. */
  asks?: readonly string[];
}

/**
 * The topics of a conversation, in no order. Which of them are offered depends on what the Traveler
 * can say something about, and on what the player has asked them lately.
 */
export const TOPIC_CHIPS: readonly string[] = [
  'doing',
  'where',
  'how',
  'self',
  'goodat',
  'life',
  'crew',
  'ties',
  'rumor',
  'remember',
  'story',
];

const R = (text: string, temper?: Temper): Reply => (temper ? { text, temper } : { text });

/** The Traveler's side of each chip. Every chip has at least one reply every temper can give. */
export const REPLIES: Readonly<Record<string, readonly Reply[]>> = {
  ...Object.fromEntries(OLD_CHIPS.map((o) => [o.id, [{ text: o.answer }]])),
  story: [R('another time. i cannot think of one')],
  hi: [
    R('hey'),
    R('hello there'),
    R('hey {player}'),
    R('hey, good to see you', 'bold'),
    R('oh. hi', 'shy'),
  ],
  how: [
    { text: 'not bad, you?', asks: ['good', 'rough'] },
    { text: 'busy, but good. you, {player}?', asks: ['good', 'rough'] },
    { text: 'good day so far. yours?', asks: ['good', 'rough'] },
    { text: 'could use a nap. you?', asks: ['good', 'rough'], archetype: ['Casual', 'Crafter'] },
    { text: 'learning a lot! are you well?', asks: ['good', 'rough'], archetype: ['Newbie'] },
    { text: 'never better. and you?', asks: ['good', 'rough'], archetype: ['Socializer'] },
    { text: 'on schedule. you?', asks: ['good', 'rough'], archetype: ['Grinder', 'Completionist'] },
    {
      text: 'business is slow, spirits are high. you?',
      asks: ['good', 'rough'],
      archetype: ['Trader'],
    },
    { text: 'seen worse days. you?', asks: ['good', 'rough'], archetype: ['Veteran', 'Explorer'] },
    {
      text: 'the road is kind today. how fare you?',
      asks: ['good', 'rough'],
      archetype: ['Roleplayer'],
    },
    R('great, thanks for asking', 'bold'),
    R('fine. thanks', 'shy'),
  ],
  help: [
    R('i am fine, but thank you'),
    R('maybe in a bit, thanks'),
    R('yes please, grab the left one', 'bold'),
    R('oh, um, thanks. i can manage', 'shy'),
  ],
  joke: [R('ha'), R('i try'), R('i will be here all week', 'bold'), R('heh', 'shy')],
  thanks: [
    R('no problem'),
    R('any time'),
    R('any time, {player}'),
    R('happy to help', 'bold'),
    R('np', 'shy'),
  ],
  no: [R('no worries'), R('another time then'), R('fair enough', 'bold'), R('ok', 'shy')],
  more: [
    R('long story, ask me later'),
    R('you will find out, just keep playing'),
    R('where do i even start', 'bold'),
    R('it is a bit much to type', 'shy'),
  ],
  gl: [
    R('thanks, you too'),
    R('cheers'),
    R('thanks {player}, you too'),
    R('i will need it', 'bold'),
    R('thanks', 'shy'),
  ],
  congrats: [
    R('thanks'),
    R('thank you, {player}'),
    R('i got lucky'),
    R('i have been working at it', 'bold'),
    R('oh. ty', 'shy'),
  ],
  later: [R('see you around'), R('later'), R('catch you soon', 'bold'), R('bye', 'shy')],
  luck: [
    R('lucky or not, well done'),
    R('i will take that kind of luck'),
    R('i need some of that', 'bold'),
    R('heh. nice', 'shy'),
  ],
  tries: [
    R('that is how it goes'),
    R('worth it in the end'),
    R('i will keep trying, then', 'bold'),
    R('oh. ok. good to know', 'shy'),
  ],
  practice: [
    R('fair, practice it is'),
    R('ok, i will keep at it'),
    R('then i will practice all night', 'bold'),
    R('ok. thanks', 'shy'),
  ],
  show: [
    R('yes, please'),
    R('maybe later, thanks'),
    R('yes! when are you free?', 'bold'),
    R('oh. would you? thanks', 'shy'),
  ],
  unsure: [
    R('huh. maybe it was nothing'),
    R('ok. forget i asked'),
    R('i must be imagining things', 'bold'),
    R('oh. sorry', 'shy'),
  ],
  shrug: [R('fair enough'), R('hm. ok'), R('well, whatever it was', 'bold'), R('ok', 'shy')],
  fine: [
    R('not bad, thanks'),
    R('good, busy day'),
    R('great, thanks for asking', 'bold'),
    R('fine. thanks', 'shy'),
  ],
  busy: [R('same here'), R('good to be busy'), R('ha, me too', 'bold'), R('same. ok', 'shy')],
  yes: [R('good'), R('great, thank you'), R('perfect', 'bold'), R('oh. good', 'shy')],
  notyet: [
    R('no rush'),
    R('that is fine'),
    R('you will get there', 'bold'),
    R('ok. no rush', 'shy'),
  ],
  maybe: [
    R('think it over'),
    R('fair enough'),
    R('i will take a maybe', 'bold'),
    R('ok. maybe is fine', 'shy'),
  ],
  anytime: [
    R('i will remember that'),
    R('you are kind'),
    R('that means a lot', 'bold'),
    R('oh. thanks again', 'shy'),
  ],
  goodtimes: [
    R('good times indeed'),
    R('we should do it again'),
    R('best kind of day', 'bold'),
    R('oh. yes', 'shy'),
  ],
  sorry: [
    R('no worries'),
    R('it happens'),
    R('all good, really', 'bold'),
    R('oh. it is ok', 'shy'),
  ],
  impressed: [
    R('thanks, it took a while'),
    R('i will take that'),
    R('i thought so too', 'bold'),
    R('oh. thank you', 'shy'),
  ],
  envy: [
    R('your turn will come'),
    R('keep at it, you will get there'),
    R('i would trade it for your luck', 'bold'),
    R('oh. do not be. you are doing fine', 'shy'),
  ],
  modest: [
    R('ha, fair enough'),
    R('it showed'),
    R('a good thing to be doing', 'bold'),
    R('heh. nice', 'shy'),
  ],
  same: [R('good to know it is not just me'), R('ha, same'), R('right?', 'bold'), R('yeah', 'shy')],
  where: [
    R('wherever the day takes me'),
    R('not sure yet, maybe the next spot over'),
    R('i will know when i get there', 'bold'),
    R('oh. just wandering, really', 'shy'),
  ],
  careful: [
    R('you too'),
    R('will do, thanks'),
    R('i always do', 'bold'),
    R('oh. thanks. you too', 'shy'),
  ],
  fairp: [
    R('glad it works for you'),
    R('i try to keep it fair'),
    R('always, that is how i trade', 'bold'),
    R('oh. good', 'shy'),
  ],
  steep: [
    R('fair, it moves with the market'),
    R('check back later, it may drop'),
    R('then shop around, i will not mind', 'bold'),
    R('oh. sorry', 'shy'),
  ],
  rest: [
    R('thanks, i will be back soon'),
    R('good idea, brb'),
    R('you are kind. i will', 'bold'),
    R('oh. ok. thanks', 'shy'),
  ],
  cozy: [
    R('the best kind'),
    R('could not ask for better'),
    R('perfect for staying out late', 'bold'),
    R('yes. it is nice', 'shy'),
  ],
  wish: [
    R('someone will know'),
    R('we will work it out'),
    R('ask around, somebody must', 'bold'),
    R('oh. ok', 'shy'),
  ],
  goodtoknow: [
    R('glad it helped'),
    R('that is why i said it'),
    R('i am usually right, ha', 'bold'),
    R('oh. good', 'shy'),
  ],
  steal: [
    R('go ahead, it is yours'),
    R('i want credit though'),
    R('i accept payment in coin', 'bold'),
    R('heh. ok', 'shy'),
  ],
  wow: [R('i know!'), R('right? look at that'), R('worth the walk', 'bold'), R('yeah. wow', 'shy')],
  justhi: [
    R('well, hi then'),
    R('nice. hardly anyone does that'),
    R('i approve of that', 'bold'),
    R('oh. that is nice', 'shy'),
  ],
  good: [
    R('glad to hear it'),
    R('good. keep it that way'),
    R('that is what i like to hear', 'bold'),
    R('good. i am glad', 'shy'),
  ],
  rough: [
    R('one of those days? it passes'),
    R('sorry. sit down a minute, nothing here is in a hurry'),
    R('then today can only go up', 'bold'),
    R('oh no. i hope it gets better', 'shy'),
  ],
  // The topics have their answers in `talks.ts`. These are said when there is nothing to fill them with.
  doing: [R('this and that'), R('nothing worth a story'), R('enjoying the day', 'bold')],
  self: [R('i just like it here'), R('hard to say. it stuck'), R('it is fun', 'shy')],
  goodat: [R('still finding out'), R('a bit of everything'), R('everything, slowly', 'bold')],
  crew: [R('no guild for me yet'), R('i am between guilds')],
  ties: [R('whoever is around'), R('on my own, mostly')],
  life: [R('whatever you like'), R('anything. that is the good part')],
  rumor: [R('nothing new, sorry'), R('quiet lately. ask me another time')],
  remember: [R('i do. good times'), R('of course'), R('oh. yes, i do', 'shy')],
  sure: [R('that is what i was told'), R('mostly sure'), R('um. fairly sure', 'shy')],
  wave: [R('o/'), R('hey'), R('hi hi', 'bold'), R('hi', 'shy')],
  cheer: [R('yeah!'), R('woo'), R('let us go', 'bold'), R('hehe', 'shy')],
  bow: [R('o7'), R('very polite'), R('a gentleperson, i see', 'bold'), R('o7', 'shy')],
  laugh: [R('xD'), R('ha'), R('right?', 'bold'), R('heh', 'shy')],
  'friend.yes': [
    R('nice, friends it is'),
    R('great, welcome to the list'),
    R('yes! finally', 'bold'),
    R('oh. ok. yes', 'shy'),
  ],
  'duel.yes': [
    R('good. no hard feelings either way'),
    R('here we go'),
    R('ready when you are', 'bold'),
    R('ok. gentle, please', 'shy'),
  ],
  'duel.no': [
    R('fair enough, another time'),
    R('no worries'),
    R('your loss', 'bold'),
    R('ok', 'shy'),
  ],
  'guild.yes': [
    R('welcome in!'),
    R('great, you are in'),
    R('yes! welcome to the guild', 'bold'),
    R('oh good. welcome', 'shy'),
  ],
  'guild.no': [
    R('no rush, the offer stands'),
    R('fair, maybe later'),
    R('your loss, ha. another time', 'bold'),
    R('ok. maybe later', 'shy'),
  ],
  'friend.no': [
    R('no worries, maybe later'),
    R('sure, another time'),
    R('fair enough', 'bold'),
    R('ok. sorry', 'shy'),
  ],
};

/** What Travelers say to the player, whispered, by temper. */
export const WHISPERS = {
  request: [
    R('hey, we keep running into each other. want to be friends?'),
    R('you fight well. add me?'),
    R('been meaning to ask, friends?', 'steady'),
    R('i like how you play. friend me?', 'bold'),
    R('um, this is awkward. would you like to be friends?', 'shy'),
  ],
  accepted: [
    R('great, friends it is'),
    R('nice, added you'),
    R('yes! welcome to my list', 'bold'),
    R('oh. ok. i would like that', 'shy'),
  ],
  declined: [
    R('maybe when i know you better'),
    R('not yet, but soon'),
    R('thanks, but i keep my list small', 'steady'),
    R('sorry. maybe later', 'shy'),
  ],
  hello: [
    R('just logged in. you around?'),
    R('hey, back online'),
    R('hello, friend. what are you up to?', 'bold'),
    R('hi. just saying hi', 'shy'),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/**
 * Lines that bring up an earlier memory of the player: the "they remember" moments. `{memory.subject}`
 * is a creature, a board or an item by kind; `{memory.daysAgo}` reads "today", "yesterday" or "3 days
 * ago". Said at most once per Traveler per session.
 */
export const MEMORY_LINES: Readonly<Record<string, readonly string[]>> = {
  foughtNear: [
    'we were fighting near each other {memory.daysAgo}. that {memory.subject} was a handful',
    'i remember you fighting a {memory.subject} {memory.daysAgo}',
  ],
  partied: ['good run together {memory.daysAgo}', 'we partied {memory.daysAgo}. do that again?'],
  helpedDown: [
    'you helped me up {memory.daysAgo}. i have not forgotten',
    'thanks again for the rescue {memory.daysAgo}',
  ],
  traded: [
    'good trade with you {memory.daysAgo}',
    'that {memory.subject} deal {memory.daysAgo} was fair',
  ],
  gifted: [
    'i still think about that gift from {memory.daysAgo}',
    'thank you for the gift {memory.daysAgo}',
  ],
  duelWon: [
    'good duel {memory.daysAgo}. you earned that win',
    'i am still thinking about that duel {memory.daysAgo}',
  ],
  duelLost: [
    'i beat you in a duel {memory.daysAgo}. a rematch?',
    'rematch? i won {memory.daysAgo}',
  ],
  stoodUp: ['you did not show {memory.daysAgo}. it happens', 'i waited a while {memory.daysAgo}'],
  passedOnBoard: [
    'you passed me on the {memory.subject} board {memory.daysAgo}. well played',
    'saw you climb the {memory.subject} board {memory.daysAgo}',
  ],
  answered: [
    'thanks for answering my question {memory.daysAgo}',
    'you were a help {memory.daysAgo}, thanks',
  ],
  ignoredRequest: ['i asked for a hand {memory.daysAgo}. no hard feelings'],
};

/**
 * What a sleeping Traveler says when the player pokes them awake (POW-M5-31). A joke, not an
 * interaction: no memory and no regard come of it. A Friend wakes friendlier.
 */
export const WAKE = {
  grumpy: [
    R('i was not asleep'),
    R('five more minutes'),
    R('i was resting my eyes'),
    R('what? who? i am awake'),
    R('i was thinking very hard', 'bold'),
    R('i was only blinking slowly', 'steady'),
    R('oh. sorry. i dozed off', 'shy'),
    R('this had better be good'),
  ],
  friendly: [
    R('oh hey, you caught me napping'),
    R('thanks for the wake up, friend'),
    R('ha, you got me. hi'),
    R('good timing, i was dreaming about iron', 'bold'),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/**
 * What Travelers say around a duel (POW-M5-12). Sporting always: nobody is cruel (design/07 rule 4).
 * `ask` is a Traveler's challenge, whispered. `accept` and `refuse` answer the player's challenge.
 * `go` is said as the count ends. `winner` is a Traveler who won, `loser` a Traveler who lost.
 */
export const DUEL_LINES = {
  ask: [
    R('fancy a duel? first to lose a third of their health'),
    R('you and me, a friendly duel. what do you say?'),
    R('i have been itching for a duel. you free?', 'bold'),
    R('would you like a duel? only if you want to', 'shy'),
  ],
  accept: [
    R('you are on'),
    R('sure, a friendly one'),
    R('finally! let us go', 'bold'),
    R('ok. um. ok. let us do it', 'shy'),
  ],
  refuse: [
    R('not today, sorry'),
    R('maybe when i know you better'),
    R('i am not in the mood. another time'),
    R('i do not really duel. sorry', 'shy'),
  ],
  go: [R('three, two, one, go'), R('begin'), R('may the best swing win', 'bold')],
  winner: [
    R('good duel. you made me work for it'),
    R('that was close. well fought'),
    R('gg, and thank you for the match', 'bold'),
    R('oh. i won? good duel', 'shy'),
  ],
  loser: [
    R('well done, that was a clean win'),
    R('you got me. good duel'),
    R('next time, i promise. well fought', 'bold'),
    R('wow. ok. good duel', 'shy'),
  ],
  draw: [R('we ran out of time. a draw'), R('call it even'), R('a fair draw')],
} as const satisfies Record<string, readonly Reply[]>;

/**
 * What a Rival says (POW-M5-12). `appear` is said when a Rival turns up at a dungeon the player
 * keeps going to: sporting, never cruel. `help` is said when the player is downed and a Rival is
 * about. `{dungeon}` is a baked dungeon name; `{player}` is the player.
 */
export const RIVAL_LINES = {
  appear: [
    R('so you are here again, {player}. i will race you through {dungeon}'),
    R('{dungeon} again? me too. may the best run win, {player}'),
    R('saw you head for {dungeon}. i will not make it easy', 'bold'),
    R('oh. {player}. i am in {dungeon} too. good luck', 'shy'),
  ],
  help: [
    R('hang in there, {player}. i will hold them off'),
    R('not on my watch, {player}. get up'),
    R('i want the rematch, so do not stay down', 'bold'),
    R('are you ok? i will cover you', 'shy'),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/** Guild invitations and answers (POW-M5-08), whispered. `{guild}` is the guild's name. */
export const GUILD_WHISPERS = {
  invite: [
    R('hey, want to join {guild}? you would fit right in'),
    R('we have room in {guild}, interested?'),
    R('you should join {guild}. i will vouch for you', 'bold'),
    R('um, would you like to join {guild}? no pressure', 'shy'),
  ],
  officer: [
    R('i look after recruits for {guild}. you meet our bar. want in?'),
    R('{guild} is recruiting and you qualify. interested?'),
    R('officer of {guild} here. we want you. join?', 'bold'),
    R('hello. i help run {guild}. would you like to join us?', 'shy'),
  ],
  notYet: [
    R('not yet, {guild} has a bar to meet. keep at it'),
    R('soon maybe. {guild} wants a bit more first'),
    R('come back when you are ready, {guild} will be here', 'bold'),
    R('sorry, {guild} has rules. not yet', 'shy'),
  ],
  inGuild: [
    R('you are already in a guild, you would have to leave it first'),
    R('one guild at a time, friend'),
    R('loyalty first, ha. leave yours and ask again', 'bold'),
    R('oh, you have a guild already', 'shy'),
  ],
} as const;
