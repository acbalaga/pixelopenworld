import { describe, expect, it } from 'vitest';
import { FAR, FAR_SITES, FAR_STONE } from '../../src/content/balance/unwritten';
import { FAR_FIXTURE } from '../../src/content/world/unwritten/finds';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { FAR_WAYS } from '../../src/content/world/unwritten/ways';
import { getComp } from '../../src/sim/kernel/entities';
import type { SimEvent } from '../../src/sim/kernel/events';
import { countItem, give } from '../../src/sim/items';
import { deserializeState, serializeState, type SimState } from '../../src/sim/state';
import { addNote } from '../../src/sim/systems/map';
import { travelBlock } from '../../src/sim/systems/waystones';
import { keptOff } from '../../src/sim/undercroft';
import { stoneIn, stoneName, stoneOn } from '../../src/sim/waystoneAt';
import { farChunk } from '../../src/sim/world/far';
import { outpostOfCell, type Outpost } from '../../src/sim/world/far/outposts';
import { farNotice } from '../../src/ui/messages/farNotice';
import { mapHere } from '../../src/ui/menu/darkModel';
import type { MapContext } from '../../src/ui/menu/mapModel';
import { FarBot } from '../support/farBot';

const ctx: MapContext = {
  ...{ region: UNWRITTEN, regionName: 'The Unwritten' },
  ...{ chunks: { w: 0, h: 0 }, landmarks: [], waystones: [] },
};
const outposts: Outpost[] = [];
for (let oy = -8; oy < 8; oy++)
  for (let ox = -8; ox < 8; ox++) {
    const o = outpostOfCell(ox, oy);
    if (o) outposts.push(o);
  }
/** Whether something lives at one. */
const kept = (o: Outpost): boolean =>
  farChunk(o.cx, o.cy).objects.some(
    (p) =>
      p.kind.startsWith('spawner.') &&
      Math.max(Math.abs(p.x + o.cx * 32 - o.x), Math.abs(p.y + o.cy * 32 - o.y)) <= 6,
  );
const quiet = outposts.find((o) => !kept(o))!;

/** Somebody beside a broken stone, with or without what it asks for. */
function at(o: Outpost, pay = true): { bot: FarBot; told: string[]; events: SimEvent[] } {
  const bot = new FarBot({ x: o.x, y: o.y + 2 });
  if (pay) for (const i of FAR_STONE.mends) give(bot.s, bot.me, i.item, i.qty, 'start');
  const events: SimEvent[] = [];
  const told: string[] = [];
  bot.heard = (e) => {
    events.push(e);
    const n = farNotice(bot.me, e);
    if (n) told.push(n);
  };
  return { bot, told, events };
}
const has = (bot: FarBot): number[] =>
  FAR_STONE.mends.map((i) => countItem(getComp(bot.s.entities, bot.me, 'inventory')!, i.item));
const view = (s: SimState, who: number) => mapHere(s, who, ctx);

describe('the Waystones of the Unwritten (POW-M11-06)', () => {
  it('has something living at about half of the outposts', () => {
    const n = outposts.filter(kept).length;
    expect(outposts.length).toBeGreaterThan(100);
    expect(n / outposts.length).toBeGreaterThan(0.35);
    expect(n / outposts.length).toBeLessThan(0.65);
  });

  it('says what it needs and how hard the land is, and takes nothing until it can be mended', () => {
    const { bot, told } = at(quiet, false);
    give(bot.s, bot.me, FAR_STONE.mends[0].item, 3, 'start');
    bot.use(FAR_FIXTURE.stone);
    expect(bot.isOpen(FAR_FIXTURE.stone)).toBe(false);
    expect(has(bot)).toEqual([3, 0]);
    expect(told).toContain(
      'This Waystone is broken. To mend it, bring 8 Bog Iron Ore and 4 Moonwort.',
    );
    expect(told.some((t) => t.startsWith('The land here is far harder'))).toBe(true);
    expect(bot.s.map.waystones).toEqual([]);
    expect(view(bot.s, bot.me).stones).toEqual([]);
  });

  it('is mended once, is a place to wake and to travel to, and is on the map by its name', () => {
    const { bot, told } = at(quiet);
    expect(view(bot.s, bot.me).places).toHaveLength(FAR_WAYS.length);
    bot.use(FAR_FIXTURE.stone);
    expect(bot.isOpen(FAR_FIXTURE.stone)).toBe(true);
    expect(has(bot)).toEqual([0, 0]);
    expect(told).toContain(
      `${quiet.name} is mended. It is on your map now, and you can claim it on the Unwritten's page of the Chronicle.`,
    );
    expect(bot.s.map.waystones).toEqual([`${UNWRITTEN}:${quiet.id}`]);
    const v = view(bot.s, bot.me);
    expect(v.places.map((p) => p.name)).toContain(quiet.name);
    expect(v.places).toHaveLength(FAR_WAYS.length + 1);
    expect(v.stones.map((x) => x.block)).toEqual(['here']);
    // Nothing else is ever on it, and nobody can write on it.
    expect([v.marks, v.notes, v.edges]).toEqual([[], [], []]);
    expect(addNote(bot.s, quiet.x, quiet.y, 'here')).toBeNull();
    // A second touch takes nothing.
    give(bot.s, bot.me, FAR_STONE.mends[0].item, 8, 'start');
    bot.use(FAR_FIXTURE.stone);
    expect(has(bot)).toEqual([8, 0]);
  });

  it('keeps everything hostile out of its ring, once it is mended', () => {
    const { bot } = at(quiet);
    const near = { x: quiet.x * 16 + 8 + 4 * 16, y: quiet.y * 16 + 8 };
    const out = { x: near.x + FAR_STONE.ring * 16, y: near.y };
    expect(keptOff(bot.s, 'creature.gargoyle', near)).toBe(false);
    bot.use(FAR_FIXTURE.stone);
    expect(keptOff(bot.s, 'creature.gargoyle', near)).toBe(true);
    expect(keptOff(bot.s, 'creature.gargoyle', out)).toBe(false);
  });

  it('is still mended after a save, and after going so far that its ground is let go', () => {
    const { bot } = at(quiet);
    bot.use(FAR_FIXTURE.stone);
    const again = new FarBot(
      { x: quiet.x, y: quiet.y + 2 },
      deserializeState(serializeState(bot.s)),
    );
    expect(again.isOpen(FAR_FIXTURE.stone)).toBe(true);
    expect(view(again.s, again.me).places.map((p) => p.name)).toContain(quiet.name);
    again.move({ x: quiet.x + 400, y: quiet.y });
    expect(again.fixtures(FAR_FIXTURE.stone)).toEqual([]);
    expect(['loading', 'coin']).toContain(travelBlock(again.s, again.me, quiet.id));
    again.move({ x: quiet.x, y: quiet.y + 2 });
    expect(again.isOpen(FAR_FIXTURE.stone)).toBe(true);
  });

  it('finds an outpost once, on coming to it', () => {
    const { bot, told } = at(quiet);
    bot.wait(90);
    expect(told.filter((t) => t === `You found ${quiet.name}.`)).toHaveLength(1);
    expect(bot.s.far?.seen).toEqual([quiet.id]);
    expect(bot.s.far?.furthest).toBeGreaterThan(0);
  });

  it('works an id out into its place, and no other id into any', () => {
    for (const o of outposts) {
      expect(stoneIn(UNWRITTEN, o.id)).toMatchObject({ x: o.x, y: o.y });
      expect(stoneOn(UNWRITTEN, o.x, o.y)?.id).toBe(o.id);
      expect(stoneName(UNWRITTEN, o.id)).toBe(o.name);
    }
    for (const bad of ['o.1', 'o.1,2,3', 'o.01,2', 'hearthford', 'o.99999999,1'])
      expect(stoneIn(UNWRITTEN, bad)).toBeNull();
  });

  it('has names enough that no two near each other share one', () => {
    const same = outposts.flatMap((a) =>
      outposts.filter(
        (b) => a !== b && a.name === b.name && Math.hypot(a.ox - b.ox, a.oy - b.oy) < 3,
      ),
    );
    expect(same).toEqual([]);
    expect(FAR.cell).toBeGreaterThan(FAR_SITES.cell);
  });
});
