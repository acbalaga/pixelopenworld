import type { Activity, Archetype, Temper } from '../travelers/types';
import type { Reply } from './social';

/**
 * What is said in a conversation with one Traveler (POW-M8 chat, design/12 4.7): the hello, the
 * topics the player can raise and the Traveler's side of each. All data. Answers are filled from
 * what the Traveler is really doing, their best skill, their guild and the people they are tied to,
 * so asking is how a player learns something true about them. The engine applies the voice.
 *
 * Slots: `{player}`, `{place}` where they are, `{dest}` where they are walking to, `{creature}`,
 * `{item}` what they gather or make, `{skill}` and `{rank}` their best, `{guild}`, `{friend}` a
 * Traveler they are tied to, and `{rumor}`. A line whose slot cannot be filled is not picked.
 */

type Extra = { temper?: Temper; archetype?: readonly Archetype[]; asks?: readonly string[] };
const R = (text: string, extra: Extra = {}): Reply => ({ text, ...extra });
/** A hand-tuned Traveler's hello, with the chips that answer it when it asks something. */
const H = (text: string, ...asks: string[]): Reply => (asks.length > 0 ? { text, asks } : { text });

/** What the player opens with, by regard tier, and what they say coming back to a talk. */
export const PLAYER_HELLO = {
  byTier: ['Hello there', 'Hey, {name}', 'Hey, {name}', '{name}! Hey'],
  again: 'Me again',
} as const;

/** The first thing a Traveler says when the player says hello, by how well they know each other. */
export const GREETINGS = {
  stranger: [
    R('hey'),
    R('oh, hello. do i know you?'),
    R('hi. i do not think we have talked before'),
    R('hello, {player}'),
    R('hey {player}. what can i do for you?', { temper: 'bold' }),
    R('oh. um. hi', { temper: 'shy' }),
    R('hi! are you new too?', { archetype: ['Newbie'] }),
    R('hello. buying or selling?', { archetype: ['Trader'] }),
    R('hello! always nice to meet someone', { archetype: ['Socializer'] }),
    R('well met. what brings you here?', { archetype: ['Roleplayer', 'Explorer'] }),
    R('hey. need something?', { archetype: ['Veteran', 'Grinder'] }),
  ],
  known: [
    R('hey {player}'),
    R('oh, it is you. hi'),
    R('hi {player}, how goes it?', { asks: ['good', 'rough'] }),
    R('hello again, {player}'),
    R('there you are. what are we doing today?', { temper: 'bold' }),
    R('oh, hi {player}', { temper: 'shy' }),
  ],
  friend: [
    R('{player}! good to see you'),
    R('hey, you. i was hoping you would come by'),
    R('there you are, {player}'),
    R('my favorite person. do not tell the others', { temper: 'bold' }),
    R('oh, {player}. i am glad you are here', { temper: 'shy' }),
  ],
  again: [
    R('back already?'),
    R('yes, {player}?'),
    R('hello again'),
    R('forget something?', { temper: 'bold' }),
    R('oh. hi again', { temper: 'shy' }),
  ],
  /** Hands full: fighting, gathering or at a station. */
  busy: [
    R('hey {player}. hands are full, but go on'),
    R('hi. i can work and talk'),
    R('one second. ok, i am listening'),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/** "What are you up to?" answered with what the Traveler is doing right now. */
export const DOING: Readonly<Record<Activity, readonly Reply[]>> = {
  travel: [
    R('on my way to {dest}'),
    R('walking to {dest}. i like the road'),
    R('off to {dest}, unless something more fun turns up', { temper: 'bold' }),
  ],
  gather: [
    R('gathering {item}. my bag is nearly full'),
    R('getting {item}, one at a time'),
    R('{item}. always more {item}'),
    R('after {item}. there is a good spot at {place}'),
  ],
  fight: [
    R('hunting {creature}. they hit harder than they look'),
    R('thinning out the {creature} around here'),
    R('{creature} again. i need the practice'),
    R('fighting {creature}. watch your feet', { temper: 'bold' }),
  ],
  craft: [
    R('working on {item}. third try today'),
    R('making {item}. do not make me lose count'),
    R('{item}, if the station behaves'),
  ],
  trade: [
    R('checking prices at {place}'),
    R('selling what i can and buying what i should not'),
    R('here to trade. it adds up slowly'),
  ],
  social: [
    R('nothing much. just hanging around {place}'),
    R('taking a break at {place}'),
    R('people watching. {place} is a good spot for it'),
    R('waiting for something to happen', { temper: 'bold' }),
    R('sitting out for a bit. it is nice here', { temper: 'shy' }),
  ],
  afk: [
    R('half here, half making tea'),
    R('sort of away. eating something'),
    R('i was staring at nothing, honestly'),
  ],
  party: [
    R('running with a group right now'),
    R('group things. it is going fine so far'),
    R('trying to keep four people alive', { temper: 'bold' }),
  ],
  dungeon: [R('about to go in somewhere dark'), R('dungeon day. wish me luck')],
};

/** "Where to next?" for a Traveler on the road, and for one who is staying put. */
export const HEADING = {
  road: [R('{dest}, if i do not get distracted'), R('{dest}. come along if you like')],
  staying: [
    R('nowhere for now. {place} suits me'),
    R('not sure yet. i will stay at {place} a while'),
    R('somewhere i have not been. ask me when i find it', { archetype: ['Explorer'] }),
    R('home, if this was real. so, nowhere', { archetype: ['Casual'] }),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/** "What are you good at?" */
export const GOOD_AT: readonly Reply[] = [
  R('{skill}, mostly. {rank} and climbing'),
  R('i put my time into {skill}. it shows, i hope'),
  R('{skill} is my thing'),
  R('{skill}. nobody around here does it better', { temper: 'bold' }),
  R('i am ok at {skill}, i think', { temper: 'shy' }),
];

/**
 * "What is there to do?" (POW-M12-25). Nobody in the world knows of a thing the player ought to be
 * doing, so nobody names one: each says how they spend a day, and what they say is true of the game.
 */
export const LIFE: readonly Reply[] = [
  R('whatever you like. nobody is keeping count'),
  R('people ask for things. you can say no. the day goes on fine'),
  R('pick a direction and walk. that is how i found half the places i like'),
  R('you can fish all day. i have'),
  R('sell things and a town gets to know you. you never have to take a job for it'),
  R('edda will rent you a field. then the turnips tell you what to do'),
  R('sleep outside once, on a clear night. then decide'),
  R('there is nothing you have to do. it took me a while to believe it', { temper: 'steady' }),
  R('i do not really plan. is that bad?', { temper: 'shy' }),
  R('hit something big. if it hits back harder, come back later', { temper: 'bold' }),
  R('walk until the map runs out of names', { archetype: ['Explorer'] }),
  R('put things in a pot that do not belong together. sometimes it is supper', {
    archetype: ['Crafter', 'Casual'],
  }),
  R('open a stall. people will buy the strangest things', { archetype: ['Trader'] }),
  R('learn a song and play it in the square. somebody always stops', {
    archetype: ['Socializer', 'Roleplayer'],
  }),
  R('pick one thing and get silly good at it', { archetype: ['Grinder', 'Completionist'] }),
  R('no idea! i followed a duck for an hour today', { archetype: ['Newbie', 'Casual'] }),
  R('i did every job going, once. then i bought a boat and felt better', {
    archetype: ['Veteran'],
  }),
];

/** "How is the guild?" */
export const GUILD_TALK: readonly Reply[] = [
  R('{guild} is good. busy week for us'),
  R('{guild}? loud in the evenings, quiet in the mornings'),
  R('good people in {guild}. i am lucky'),
  R('best guild there is. {guild}, remember it', { temper: 'bold' }),
  R('i mostly listen in {guild} chat. it is nice though', { temper: 'shy' }),
];

/** "Who do you play with?" by the kind of tie, or alone. */
export const COMPANY = {
  friend: [
    R('{friend}, mostly. we look out for each other'),
    R('{friend} and whoever is around'),
    R('if you see {friend}, say hi from me'),
  ],
  sibling: [
    R('{friend}. we are related, sadly for both of us'),
    R('{friend}, who never logs off first'),
  ],
  rival: [
    R('i would not say with. against {friend}, most days'),
    R('{friend} keeps me honest. do not repeat that'),
  ],
  mentor: [R('{friend}. one of us is teaching the other. guess who')],
  none: [
    R('whoever is around'),
    R('on my own, mostly. i do not mind it'),
    R('nobody fixed. that is half the fun', { temper: 'bold' }),
    R('i am still finding my people', { archetype: ['Newbie'], temper: 'shy' }),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/** "What keeps you playing?" by archetype: who they are when nothing is going on. */
export const PASTIME: Readonly<Record<Archetype, readonly Reply[]>> = {
  Grinder: [
    R('numbers going up. simple as that'),
    R('one more level. i have been saying that for weeks'),
    R('i like knowing i earned it'),
  ],
  Explorer: [
    R('the edges of the map. i want to see all of it'),
    R('i walk until i do not know where i am. then it gets good'),
    R('there is always one more path i have not tried'),
  ],
  Socializer: [
    R('the people. the rest is an excuse to talk'),
    R('i logged in once to say goodnight and stayed three hours'),
    R('honestly? the square in the evening'),
  ],
  Crafter: [
    R('making something that was not there before'),
    R('i like when someone walks past wearing my work'),
    R('the quiet of it. hands busy, head empty'),
  ],
  Trader: [
    R('buying low. the rest is conversation'),
    R('a good deal, where both sides walk off happy. mostly me'),
    R('watching what people pay for. it tells you everything'),
  ],
  Roleplayer: [
    R('the story of it. i am better company in here'),
    R('out there i answer emails. in here i have a cloak'),
    R('i want to see how this tale ends'),
  ],
  Completionist: [
    R('empty boxes on a list. i cannot leave them empty'),
    R('i am at the part where only the hard ones are left'),
    R('everything. i want one of everything'),
  ],
  Casual: [
    R('it is a nice place to be after work'),
    R('i mostly wander about. it is restful'),
    R('ten minutes, i said. that was an hour ago'),
  ],
  Newbie: [
    R('i do not know yet! everything is new'),
    R('i want to be good at one thing. any thing'),
    R('everybody keeps helping me. it is nice'),
  ],
  Veteran: [
    R('habit. good habit, though'),
    R('i like seeing new people work it out'),
    R('i have seen most of it. i still like the mornings'),
  ],
};

/** "Heard anything useful?" The rumor itself comes from the rumor table and may be wrong (4.6). */
export const RUMOR_TALK = {
  tell: [
    R('{rumor}'),
    R('someone told me this: {rumor}'),
    R('this is what i heard. {rumor}'),
    R('you did not hear it from me. {rumor}', { temper: 'bold' }),
    R('i am not sure, but {rumor}', { temper: 'shy' }),
  ],
  none: [
    R('nothing new, sorry'),
    R('quiet lately. ask me another time'),
    R('i told you all i know'),
  ],
  /** "Are you sure?" gives nothing away: a wrong rumor is believed as firmly as a true one. */
  sure: [
    R('that is what i was told. try it and see'),
    R('mostly sure'),
    R('sure enough to say it out loud', { temper: 'bold' }),
    R('um. fairly sure', { temper: 'shy' }),
  ],
} as const satisfies Record<string, readonly Reply[]>;

/** How a Traveler ends a talk that has run its course. */
export const WRAP_UP: readonly Reply[] = [
  R('right, i should get on. see you around, {player}'),
  R('anyway. good talking to you'),
  R('ok, back to it. take care, {player}'),
  R('i have to run. find me later?', { temper: 'bold' }),
  R('i should go. thanks for talking to me', { temper: 'shy' }),
];

/**
 * The hand-tuned Travelers' own hellos and what they say about themselves (design/12 section 6).
 * They come up more often than the general lines. `mira_` has none on purpose: her lines are
 * reserved for M10, so she answers like any quiet Casual.
 */
export const OWN_TALK: Readonly<
  Record<string, { hello?: readonly Reply[]; self: readonly string[] }>
> = {
  Tobo: {
    hello: [
      H('hey {player}! mind the smoke, that was me'),
      H('oh good, someone who is not on fire'),
    ],
    self: [
      'one day i will make a sword that stays a sword',
      'i have burned everything you can burn. i am running out of mistakes, which is good',
    ],
  },
  Halla: {
    hello: [
      H('{player}. have you seen the prices today?', 'yes', 'notyet'),
      H('fresh stock, {player}, if you are quick'),
    ],
    self: [
      'i pick at dawn, sell by noon and complain until dark. a full day',
      'forage is honest work. prices are not',
    ],
  },
  Kestrel99: {
    hello: [H('hey. walk and talk'), H('{player}. counting, go on')],
    self: ['same field, same count, higher number', 'if you out farm me i will respect it'],
  },
  sir_pancake: {
    hello: [H('Hail, {player}! What news from the road?'), H('Well met, brave {player}!')],
    self: [
      'A knight needs a quest, a song and a warm breakfast. I have two of the three.',
      'I keep the readings at the inn. Every hall needs its tales.',
    ],
  },
  Aelwynn: {
    hello: [
      H('Good day, {player}. Are you lost? I can help.'),
      H('Ah, {player}. How is your map?', 'good', 'rough'),
    ],
    self: [
      'There is a corner of the map that nobody has drawn properly. I intend to fix that.',
      'I correct directions. Politely. Someone must.',
    ],
  },
  lilfern: {
    hello: [H('{player}!! hi hi hi'), H('you came over! yay! hi {player}')],
    self: [
      'saying hi to everyone. it takes all day and i love it',
      'i want every single creature to like me. i am at about half',
    ],
  },
  NoScopeNed: {
    hello: [
      H('oh look, {player}. here for a duel or a story?'),
      H('back in my day we said hello first'),
    ],
    self: [
      'been here since launch. i stay for the duels',
      'somebody has to remember how it used to be. it was worse. i miss it',
    ],
  },
  Ines: {
    hello: [
      H('Hello {player}, have you eaten?', 'yes', 'notyet'),
      H('Hi {player}. I have an hour if the baby sleeps.'),
    ],
    self: [
      'I cook for the guild. It is the one meal a day nobody throws on the floor.',
      'An hour of quiet and a warm stove. That is all I want.',
    ],
  },
  Thoradin: {
    hello: [H('{player}! YOU MADE IT'), H('HEY {player}! did you see that drop?', 'wow')],
    self: [
      'i stand in front and nothing gets past. best job there is',
      'KESTREL HAS MORE KILLS THIS WEEK. we do not talk about it',
    ],
  },
  quietcat: {
    hello: [H('oh. {player}. hello'), H('you found me. that is hard to do')],
    self: [
      'i like places nobody else likes',
      'i listen. you learn a lot when people forget you are there',
    ],
  },
  BreadKnight: {
    hello: [
      H('{player}! you smell that? fresh batch', 'yes'),
      H('hey {player}. short lunch today, talk fast'),
    ],
    self: [
      'bread. people think i am joking',
      'i have one lunch break and i spend it here. tells you something',
    ],
  },
  Marrow: {
    hello: [H('{player}. bring something to mend?', 'notyet', 'justhi'), H('hey. mind the anvil')],
    self: [
      'steel does what you tell it, if you listen first',
      'someone will pass me on the board. hope i taught them',
    ],
  },
  xVoltx: {
    hello: [H('{player}! race you? ok fine, talk first'), H('hey hey hey {player}')],
    self: [
      'there is a faster line through every Trial and i will find it',
      'my best time is still wrong by half a second. half a second!',
    ],
  },
  Saoirse: {
    hello: [
      H('Good day, {player}. Are you hurt?', 'good', 'rough'),
      H('Welcome, {player}. Sit a moment.'),
    ],
    self: [
      'I play a healer. Then I kept healing people. It stopped being pretend.',
      'Pancake writes the speeches. I make sure someone survives to hear them.',
    ],
  },
  RiverStone: {
    hello: [
      H('ah, {player}! come to hear where the fish are?', 'yes', 'justhi'),
      H('hello {player}. careful, you are standing where they bite'),
    ],
    self: [
      'i know every fishing spot there is. ask me anything, i am never wrong',
      'fish, map, fish again. a man needs balance',
    ],
  },
  mossy_: {
    hello: [
      H('oh! hi {player}! can i ask you something later?', 'yes', 'maybe'),
      H('hello! is it ok if i talk to you?', 'yes'),
    ],
    self: [
      'i want to befriend a creature all by myself. nobody tell me how',
      'i write down everything people tell me. i have a lot of pages now',
    ],
  },
  Duskwright: {
    hello: [H('{player}. buying, i hope'), H('ah, a customer. or a rival. we will see')],
    self: [
      'i own most of the dewmint. it is not personal',
      'people say i corner the market. i say i am standing in it',
    ],
  },
  'Petra.k': {
    hello: [
      H('{player}, good timing. I just finished a calculation.'),
      H('Hello. Do you like numbers?', 'yes', 'maybe'),
    ],
    self: [
      'Nobody asks for the math. I bring it anyway.',
      'If you order your steps right you save a tenth of the material. A tenth!',
    ],
  },
  HollyHocks: {
    hello: [
      H('Hello {player}! I have a list and you may be on it.'),
      H('There you are, {player}!'),
    ],
    self: [
      'Somebody has to book the fiddlers. It is always me, and I love it.',
      'I remember birthdays. It is a small thing until it is yours.',
    ],
  },
  Skarrow: {
    hello: [H('{player}'), H('hm. {player}')],
    self: ['staying on top. it is quiet up here', 'waiting for someone to pass me'],
  },
  ByTheBook: {
    hello: [
      H('Hello {player}. How many creatures in your bestiary? Never mind, I looked.'),
      H('Ah, {player}. Seen anything I have not?', 'maybe'),
    ],
    self: [
      'Every entry, in order, with notes. Then I can rest.',
      'You and I are in a race, by the way. I should have said.',
    ],
  },
  AshAndOak: {
    hello: [
      H('hey {player}, watch the shavings'),
      H('oh hi {player}! has lilfern logged off yet?', 'notyet'),
    ],
    self: [
      'i make bows for friends. strangers too, once we have talked. like now',
      'you can hear when wood is ready. it sounds less annoyed',
    ],
  },
  Olly_O: {
    hello: [H('hi {player}. is it morning', 'yes', 'notyet'), H('mm. oh. {player}. hey')],
    self: [
      'i come here to not sleep. it is not going well',
      'the fountain has a good sound. ask anyone. ask me later',
    ],
  },
};

/** Every line above, for the validator: text checks, and only the slots named at the top. */
export const talkTexts = (): string[] => [
  ...PLAYER_HELLO.byTier,
  PLAYER_HELLO.again,
  ...[
    ...Object.values(GREETINGS),
    ...Object.values(DOING),
    ...Object.values(HEADING),
    GOOD_AT,
    LIFE,
    GUILD_TALK,
    ...Object.values(COMPANY),
    ...Object.values(PASTIME),
    ...Object.values(RUMOR_TALK),
    WRAP_UP,
  ].flatMap((l) => l.map((r) => r.text)),
  ...Object.values(OWN_TALK).flatMap((o) => [...(o.hello ?? []).map((r) => r.text), ...o.self]),
];
export const TALK_SLOTS: readonly string[] = [
  'player',
  'name',
  'place',
  'dest',
  'creature',
  'item',
  'skill',
  'rank',
  'guild',
  'friend',
  'rumor',
];
