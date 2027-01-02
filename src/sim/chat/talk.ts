import { NEW_STORIES, OLD_CHIPS, STORIES } from '../../content/chat/stories';
import { ODD } from '../../content/lore/oddities';
import { findAvatar } from '../../shared/summary';
import { loreFor, seeSight } from '../lore';
import { storyOpen } from '../oddities';
import { dayIndex } from '../time';
import { creatureName } from '../../content/regionIndex';
import { rumorList } from '../../content/registry';
import { TALK } from '../../content/balance/chat';
import { CHIPS, REPLIES, TOPIC_CHIPS, type Reply } from '../../content/chat/social';
import {
  COMPANY,
  DOING,
  GOOD_AT,
  GREETINGS,
  GUILD_TALK,
  HEADING,
  LIFE,
  OWN_TALK,
  PASTIME,
  PLAYER_HELLO,
  RUMOR_TALK,
  WRAP_UP,
} from '../../content/chat/talks';
import { NODES, RECIPES } from '../../content/items/recipes';
import { SKILLS } from '../../content/skills';
import { GUILDS } from '../../content/travelers/guilds';
import { FLAG } from '../../content/travelers/types';
import { emit } from '../kernel/events';
import type { SimState } from '../state';
import { holdForTalk, isAsleep } from '../travelers/entities';
import { tierNow, touch } from '../travelers/social';
import type { TravelerIdentity } from '../travelers/types';
import {
  itemName,
  localRumor,
  memoryText,
  pickReply,
  placeName,
  putOffer,
  slotsWithin,
  topRank,
  type Offer,
} from './common';
import type { Ctx, Helpers } from './engine';

/**
 * A conversation between the player and one Traveler (design/12 4.7). The player says hello to
 * someone near, or answers a line, and then asks about what the Traveler is doing, who they are, or
 * what they have heard. Answers come from the Traveler's real state. It runs on reply chips like
 * all player speech (decision A4), it is session state that no save holds, and it moves no regard:
 * talking marks contact, as any chip always has.
 */

/** One Traveler's side of the talk so far this session. */
export interface Talk {
  /** Answers given since this conversation began. */
  turns: number;
  /** The minute of the last line either way. */
  last: number;
  /** When each topic was last raised. */
  asked: Map<string, number>;
  /** Raw texts said to the player lately, so none is said twice in a row. */
  said: string[];
}

const talkOf = (c: Ctx, slot: number): Talk => {
  let t = c.chat.talks.get(slot);
  if (!t) {
    t = { turns: 0, last: -1e9, asked: new Map(), said: [] };
    c.chat.talks.set(slot, t);
  }
  return t;
};

/** The chips a person has just now: a way to answer, up to three topics, and a way to leave. */
interface Line {
  text: string;
  slots: Record<string, string>;
  /** Chips that answer the line itself, when it asks something. */
  asks: readonly string[];
  /** Said exactly as it is written, whatever the speaker's way of typing. */
  plain?: true;
}

type Facts = Record<string, string | undefined>;

/** What a Traveler can truthfully fill a line with: where they are, what they are at, who they know. */
function factsOf(c: Ctx, t: TravelerIdentity): Facts {
  const life = c.state.travelers[t.slot]!;
  const d = c.state.crowd!.doing[t.slot];
  const top = topRank(c.state, t);
  const thing =
    d?.kind === 'gather'
      ? NODES[d.thing]?.yields[0]?.item
      : d?.kind === 'craft'
        ? RECIPES[d.thing]?.result
        : undefined;
  return {
    player: c.player,
    place: placeName(d && d.eta === 0 ? d.place : life.place),
    dest: d && d.eta > 0 ? placeName(d.place) : undefined,
    creature: d?.kind === 'fight' ? creatureName(d.thing) : undefined,
    item: thing === undefined ? undefined : itemName(thing),
    skill: top ? SKILLS[top.skill]?.name : undefined,
    rank: top && top.rank >= 5 ? String(top.rank) : undefined,
    guild: GUILDS.find((g) => g.id === life.guild)?.name,
  };
}

const slotNames = (text: string): string[] =>
  [...text.matchAll(/\{([a-z]+)\}/g)].map((m) => m[1] as string);

/** Picks a line that fits the speaker and whose slots can all be filled, and fills it. */
function lineFrom(
  c: Ctx,
  talk: Talk,
  t: TravelerIdentity,
  list: readonly Reply[],
  facts: Facts,
  d: () => number,
): Line | null {
  const fit = list.filter((r) => slotNames(r.text).every((s) => facts[s] !== undefined));
  if (fit.length === 0) return null;
  // Not what this person said lately, nor what the last few people said: "not bad, you?" from
  // everyone in the square is what makes a crowd read as one machine.
  const heard = c.chat.heard;
  const raw = pickReply(fit, t, d, [...talk.said, ...heard]);
  talk.said.push(raw);
  while (talk.said.length > TALK.saidMax) talk.said.shift();
  heard.push(raw);
  while (heard.length > TALK.heardMax) heard.shift();
  const slots: Record<string, string> = {};
  for (const s of slotNames(raw)) slots[s] = facts[s] as string;
  return {
    text: raw.replace(/\{([a-z]+)\}/g, (_, k: string) => slots[k] ?? ''),
    slots,
    asks: fit.find((r) => r.text === raw)?.asks ?? [],
  };
}

/** The tie a Traveler would name first: one who is online if there is one. Ties that start later wait. */
function tieOf(c: Ctx, t: TravelerIdentity): { kind: keyof typeof COMPANY; handle: string } | null {
  const ties = t.ties.filter((x) => x.fromHour === undefined);
  const tie = ties.find((x) => c.state.crowd!.online[x.slot] === 1) ?? ties[0];
  const other = tie ? c.ids[tie.slot] : undefined;
  return tie && other ? { kind: tie.kind, handle: other.handle } : null;
}

/** Rumors anyone may repeat on request: not told yet this session, and never one that is part of a trail. */
const tellable = (c: Ctx) => rumorList().filter((r) => !r.gate && !c.chat.told.has(r.id));

/** Can this topic be raised with this Traveler now? */
function open(c: Ctx, t: TravelerIdentity, talk: Talk, topic: string): boolean {
  const life = c.state.travelers[t.slot]!;
  const at = talk.asked.get(topic);
  const soon = topic === 'doing' || topic === 'where' || topic === 'how';
  if (at !== undefined && c.minute - at < (soon ? TALK.soonAgainMin : TALK.topicAgainMin))
    return false;
  switch (topic) {
    case 'crew':
      return life.guild !== 0;
    case 'goodat':
      return topRank(c.state, t) !== null;
    case 'rumor':
      return tellable(c).length > 0;
    case 'remember':
      return life.memory.length > 0 && !c.chat.said.has(t.slot) && tierNow(life, c.real) >= 1;
    case 'story':
      return tierNow(life, c.real) >= 3 && storyOpen(c.state, t.slot);
    default:
      return true;
  }
}

/** The answer to a chip: a topic from the Traveler's own state, or a plain reply. */
function answerTo(c: Ctx, t: TravelerIdentity, talk: Talk, chip: string, d: () => number): Line {
  const facts = factsOf(c, t);
  const say = (list: readonly Reply[], more: Facts = {}): Line | null =>
    lineFrom(c, talk, t, list, { ...facts, ...more }, d);
  const doing = c.state.crowd!.doing[t.slot];
  let line: Line | null = null;
  switch (chip) {
    case 'doing':
      line = doing ? say(doing.eta > 0 ? DOING.travel : DOING[doing.kind]) : null;
      break;
    case 'where':
      line = say(facts.dest !== undefined ? HEADING.road : HEADING.staying);
      break;
    case 'self': {
      const own = OWN_TALK[t.handle]?.self.map((text) => ({ text })) ?? [];
      line = say(own.length > 0 ? own : PASTIME[t.archetype]);
      break;
    }
    case 'goodat':
      line = say(GOOD_AT);
      break;
    case 'life':
      line = say(LIFE);
      break;
    case 'crew':
      line = say(GUILD_TALK);
      break;
    case 'ties': {
      const tie = tieOf(c, t);
      line = tie ? say(COMPANY[tie.kind], { friend: tie.handle }) : say(COMPANY.none);
      break;
    }
    case 'rumor': {
      const pool = tellable(c);
      const r = localRumor(c.state, pool, d());
      if (r) c.chat.told.add(r.id);
      line = r ? say(RUMOR_TALK.tell, { rumor: r.text }) : say(RUMOR_TALK.none);
      break;
    }
    case 'story':
      line = { text: tellStory(c, t.slot, d), slots: {}, asks: ['goodtoknow'], plain: true };
      break;
    case 'sure':
      line = say(RUMOR_TALK.sure);
      break;
    case 'remember': {
      const mem = memoryText(c, t.slot, d);
      if (mem) {
        c.chat.said.add(t.slot);
        line = { text: mem.text, slots: {}, asks: mem.chips.slice(0, 1) };
      }
      break;
    }
  }
  return line ?? say(REPLIES[chip] ?? []) ?? { text: 'hm', slots: {}, asks: [] };
}

/** A close friend's one story, told the same way each time, or now and then a new one (POW-M10-06, 08). */
function tellStory(c: Ctx, slot: number, d: () => number): string {
  const lore = loreFor(c.state);
  const again = lore.told[slot] !== undefined;
  lore.told[slot] = dayIndex(c.state.worldTick);
  if (lore.keeper?.answer === 'keep' && d() < ODD.newStory)
    return NEW_STORIES[Math.floor(d() * NEW_STORIES.length)]!;
  if (again) {
    const who = findAvatar(c.state);
    if (who !== null) seeSight(c.state, who, 'twice');
  }
  return STORIES[slot % STORIES.length]!;
}

/** What the player can say next, 2 to 4 chips, or none when there is nothing left to ask. */
function nextChips(
  c: Ctx,
  t: TravelerIdentity,
  talk: Talk,
  lead: readonly string[],
  d: () => number,
): string[] {
  const answers = lead.slice(0, 2);
  const pool = TOPIC_CHIPS.filter((id) => !answers.includes(id) && open(c, t, talk, id));
  const topics: string[] = [];
  while (topics.length < TALK.topics - answers.length && pool.length > 0)
    topics.push(...pool.splice(Math.floor(d() * pool.length), 1));
  if (answers.length + topics.length === 0) return [];
  // Now and then, among a friend's chips, one that nobody could know to say (POW-M10-06).
  if (topics.length > 1 && tierNow(c.state.travelers[t.slot]!, c.real) >= 2 && d() < ODD.oldChip)
    topics[topics.length - 1] = OLD_CHIPS[Math.floor(d() * OLD_CHIPS.length)]!.id;
  return [...answers, ...topics, 'later'];
}

/** Says a line to the player, with what they can answer. */
function sayTo(
  c: Ctx,
  h: Helpers,
  slot: number,
  channel: Offer['channel'],
  line: Line,
  template: string,
  chips: readonly string[],
  d: () => number,
  due = c.minute + 1,
): void {
  if (chips.length > 0)
    putOffer(c.chat, { slot, category: 'talk', chips: [...chips], channel, minute: due });
  h.enqueue(c, {
    due,
    slot,
    channel,
    text: line.plain ? line.text : h.voice(c, slot, line.text, d),
    template,
    source: h.source(c, `state:${template}:${slot}:${due}`, template),
    reply: true,
    toPlayer: true,
    slots: line.slots,
    chips: chips.map((id) => ({ id, text: CHIPS[id]!.text })),
  });
}

/** The Traveler cannot hear the player: say so, rather than let a tap do nothing. */
export function missed(
  c: Ctx,
  slot: number,
  channel: Offer['channel'],
  why: 'offline' | 'far' | 'asleep',
): void {
  emit(c.state.events, { type: 'chatMissed', slot, channel, why });
}

/** Why a Traveler could not hear the player in a channel right now, or null if they can. */
export function deafTo(
  c: Ctx,
  slot: number,
  channel: Offer['channel'],
): 'offline' | 'far' | 'asleep' | null {
  const crowd = c.state.crowd!;
  if (crowd.online[slot] !== 1) return 'offline';
  if (channel === 'whisper') return null;
  const ent = crowd.ents.get(crowd.entOf[slot] ?? -1);
  if (!ent) return 'far';
  return isAsleep(ent) ? 'asleep' : null;
}

/** Who the player could say hello to now, nearest first: on screen or close to it, and awake. */
export function hailable(state: SimState, max: number = TALK.nearbyMax): number[] {
  const crowd = state.crowd;
  if (!crowd) return [];
  return slotsWithin(state, TALK.hailPx)
    .map((n) => n.slot)
    .filter((slot) => {
      const ent = crowd.ents.get(crowd.entOf[slot] ?? -1);
      return crowd.online[slot] === 1 && !!ent && !isAsleep(ent);
    })
    .slice(0, max);
}

/** The player says hello to a Traveler near them. */
export function startTalk(c: Ctx, h: Helpers, slot: number): void {
  const t = c.ids[slot]!;
  const life = c.state.travelers[slot]!;
  const near = slotsWithin(c.state, TALK.hailPx).some((n) => n.slot === slot);
  const deaf = deafTo(c, slot, 'local') ?? (near ? null : 'far');
  if (deaf) {
    missed(c, slot, 'local', deaf);
    return;
  }
  const d = h.dice(c, 9900 + slot + c.minute);
  const talk = talkOf(c, slot);
  const again = c.minute - talk.last < TALK.freshAfterMin;
  const tier = tierNow(life, c.real);
  emit(c.state.events, {
    type: 'playerSpoke',
    channel: 'local',
    slot,
    text: again
      ? PLAYER_HELLO.again
      : (PLAYER_HELLO.byTier[tier] ?? PLAYER_HELLO.byTier[0]).replace('{name}', t.handle),
  });
  touch(life, c.real);
  life.flags |= FLAG.met;
  const mode = c.state.crowd!.ents.get(c.state.crowd!.entOf[slot] ?? -1)?.mode;
  const handsFull = mode === 'fight' || mode === 'gather' || mode === 'craft';
  const own = OWN_TALK[t.handle]?.hello;
  const list: readonly Reply[] = again
    ? GREETINGS.again
    : own && d() < 0.6
      ? own
      : handsFull && d() < 0.5
        ? GREETINGS.busy
        : tier >= 2
          ? GREETINGS.friend
          : tier === 1 || talk.last > -1e9
            ? GREETINGS.known
            : GREETINGS.stranger;
  talk.turns = 0;
  talk.last = c.minute;
  const line = lineFrom(c, talk, t, list, factsOf(c, t), d) ?? { text: 'hey', slots: {}, asks: [] };
  // A question with no answer of its own can always be met with "Just saying hi".
  const lead = line.asks.length > 0 ? line.asks : line.text.includes('?') ? ['justhi'] : [];
  sayTo(c, h, slot, 'local', line, 'talk.hello', nextChips(c, t, talk, lead, d), d);
  holdForTalk(c.state, slot);
}

/** Chips that end a talk, or that nobody should be pressed about: the Traveler answers and leaves it. */
const CLOSING: ReadonlySet<string> = new Set(['later', 'no', 'unsure', 'shrug']);

/**
 * A Traveler answers a plain chip and the talk goes on: with chips for the next thing, until they
 * have given the answers their temper has in them or there is nothing left to ask. Then they say
 * goodbye. The player may stop at any point: an open offer lapses and nobody minds.
 */
export function answerChip(
  c: Ctx,
  h: Helpers,
  slot: number,
  chip: string,
  channel: Offer['channel'],
): void {
  const t = c.ids[slot]!;
  const d = h.dice(c, 8500 + slot + c.minute);
  const talk = talkOf(c, slot);
  if (c.minute - talk.last >= TALK.freshAfterMin) talk.turns = 0;
  const line = answerTo(c, t, talk, chip, d);
  talk.turns++;
  talk.last = c.minute;
  if (TOPIC_CHIPS.includes(chip)) talk.asked.set(chip, c.minute);
  const over = CLOSING.has(chip) || talk.turns >= TALK.turns[t.temper];
  const lead =
    chip === 'rumor' && line.slots.rumor !== undefined ? ['sure', 'goodtoknow'] : line.asks;
  const chips = over ? [] : nextChips(c, t, talk, lead, d);
  sayTo(c, h, slot, channel, line, `reply.${chip}`, chips, d);
  if (chips.length > 0) {
    if (channel === 'local') holdForTalk(c.state, slot);
  } else if (!CLOSING.has(chip)) {
    const bye = lineFrom(c, talk, t, WRAP_UP, factsOf(c, t), d);
    if (bye) sayTo(c, h, slot, channel, bye, 'talk.bye', [], d, c.minute + 2);
  }
}
