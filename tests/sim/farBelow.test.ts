import { describe, expect, it } from 'vitest';
import { FAR_KEYS, farPart } from '../../src/content/world/unwritten/below';
import { FAR_FIXTURE, farHoard } from '../../src/content/world/unwritten/finds';
import { FAR_LAND_IDS } from '../../src/content/world/unwritten/lands';
import { FAR_LAYOUTS } from '../../src/content/world/unwritten/layouts';
import { FAR_ROOMS } from '../../src/content/world/unwritten/rooms';
import { UNWRITTEN } from '../../src/content/world/unwritten/region';
import { getComp, query } from '../../src/sim/kernel/entities';
import { deserializeState, serializeState } from '../../src/sim/state';
import { dungeonIn, layoutOf, mouthTile, type FarDungeon } from '../../src/sim/world/far/below';
import { farLayout } from '../../src/sim/world/far/layout';
import { FarBot } from '../support/farBot';

/** Goes down, does whatever each room asks, opens the chest at the end and comes up again. */
function play(d: FarDungeon): FarBot {
  const m = mouthTile(d.site)!;
  const bot = new FarBot({ x: m.x, y: m.y + 2 });
  bot.stair(FAR_FIXTURE.mouth);
  expect(bot.room).toBe('room.far_below');
  const { layout: l, land } = d;
  const kind = (room: number, ch: string): string => farPart(land, room, ch);
  for (const gate of l.things.filter((t) => t.ch === 'g')) {
    const key = FAR_KEYS.find((c) => l.things.some((t) => t.room === gate.room && t.ch === c))!;
    const shut = kind(gate.room, `g${key}`);
    expect(bot.isOpen(shut), shut).toBe(false);
    if (key === 'l') bot.use(kind(gate.room, 'l'));
    else if (key === '3') for (const b of '123') bot.use(kind(gate.room, b));
    else if (key === 'x') {
      bot.use(kind(gate.room, 'T'));
      bot.wait(90);
    } else {
      const blocks = [...bot.fixtures(kind(gate.room, 'b')), ...bot.fixtures(kind(gate.room, 'B'))];
      const p = l.things.find((t) => t.room === gate.room && t.ch === 'p')!;
      bot.solve(blocks, { x: d.x + p.x, y: d.y + p.y });
    }
    bot.wait(3);
    expect(bot.isOpen(shut), `${shut} in ${l.rooms[gate.room]!.name}`).toBe(true);
  }
  bot.use(farHoard(land, d.tier));
  expect(bot.isOpen(farHoard(land, d.tier))).toBe(true);
  return bot;
}

const near: FarDungeon[] = [];
for (let gy = -6; gy < 10; gy++)
  for (let gx = -10; gx < 14; gx++) {
    const d = dungeonIn({ gx, gy });
    if (d) near.push(d);
  }

describe('the rooms below (POW-M11-04)', () => {
  it('has forty rooms, square, that can be left by any side', () => {
    const all = Object.values(FAR_ROOMS).flatMap((k) => Object.entries(k));
    expect(all).toHaveLength(40);
    for (const [name, rows] of all) {
      expect(rows, name).toHaveLength(13);
      for (const r of rows) expect(r, name).toHaveLength(13);
    }
  });

  it('has 500 layouts, no two alike, of three to six rooms', () => {
    expect(FAR_LAYOUTS).toHaveLength(500);
    const looks = FAR_LAYOUTS.map((n) => farLayout(n)!);
    expect(new Set(looks.map((l) => l.rows.join(''))).size).toBe(500);
    for (const l of looks) {
      expect(l.rooms.length).toBeGreaterThanOrEqual(3);
      expect(l.rooms.length).toBeLessThanOrEqual(6);
    }
  });

  it('never has the same one twice within ten minutes on foot', () => {
    // A group is twelve chunks across and six down, and ninety chunks are ten minutes.
    for (let gy = 0; gy < 25; gy++)
      for (let gx = 0; gx < 20; gx++)
        for (let j = -16; j <= 16; j++)
          for (let i = -8; i <= 8; i++)
            if (i !== 0 || j !== 0)
              expect(layoutOf({ gx: gx + i, gy: gy + j })).not.toBe(layoutOf({ gx, gy }));
  });

  // One of every land, and every puzzle room among them.
  const picks: FarDungeon[] = [];
  const seen = new Set<string>();
  for (const d of near) {
    const new_ = [d.land, ...d.layout.rooms.filter((r) => r.kind === 'puzzle').map((r) => r.name)];
    if (new_.every((n) => seen.has(n))) continue;
    new_.forEach((n) => seen.add(n));
    picks.push(d);
  }
  it('has every land and every puzzle among the ones that are walked', () => {
    for (const l of FAR_LAND_IDS) expect(seen, l).toContain(l);
    for (const p of Object.keys(FAR_ROOMS.puzzle)) expect(seen, p).toContain(p);
  });
  it.each(picks.map((d) => [d.layout.rooms.map((r) => r.name).join(', '), d] as const))(
    'can be gone down into, done and left again: %s',
    (_name, d) => {
      const bot = play(d);
      bot.stair(FAR_FIXTURE.up);
      expect(bot.room).toBe('room.region');
      const m = mouthTile(d.site)!;
      expect(Math.abs(bot.tile.x - m.x) + Math.abs(bot.tile.y - m.y)).toBeLessThan(4);
    },
  );

  it('stays as it was left, through a save and a long way off', () => {
    const d = picks.find((p) => p.layout.things.some((t) => t.ch === 'g'))!;
    const bot = play(d);
    bot.stair(FAR_FIXTURE.up);
    bot.wait(10);
    const kept = bot.s.far!.done;
    expect(Object.keys(kept).length).toBeGreaterThan(0);
    // Nothing of a dungeon is kept in the records of the ground.
    expect(Object.keys(bot.s.deltas)).toEqual([]);
    const loaded = deserializeState(serializeState(bot.s));
    expect(loaded.far!.done).toEqual(kept);
    const again = new FarBot(bot.tile, loaded);
    again.stair(FAR_FIXTURE.mouth);
    expect(again.isOpen(farHoard(d.land, d.tier))).toBe(true);
    const gates = query(again.s.entities, 'fixture').filter((id) =>
      getComp(again.s.entities, id, 'fixture')!.kind.includes('_g'),
    );
    for (const id of gates) expect(getComp(again.s.entities, id, 'fixture')!.open).toBe(true);
    expect(loaded.region ?? UNWRITTEN).toBe(UNWRITTEN);
  });
});
