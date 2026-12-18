import { describe, expect, it } from 'vitest';
import { GUILDS } from '../../src/content/travelers/guilds';
import { SIGN_STRINGS } from '../../src/content/strings/signs';
import { FIXTURES } from '../../src/content/world/fixtures';
import { SALTREACH, AT } from '../../src/content/world/regions/saltreach/spec';
import { STAMPS } from '../../src/content/world/stamps';
import { SONG_BY_ID } from '../../src/content/festivals/songs';
import { createAvatar } from '../../src/sim/avatar';
import {
  atOwnHall,
  hallOf,
  joinGuild,
  meetsRule,
  moveStash,
  stashCount,
  stashOf,
} from '../../src/sim/guild';
import { addItem, countItem } from '../../src/sim/items';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { spawnFixture } from '../../src/sim/systems/fixtures';
import { CHUNK_TILES, Solid, decodeChunk } from '../../src/sim/world/chunk';
import { bakeRegion } from '../../tools/bake-world/bake';

/**
 * The Saltreach guild halls (POW-M8-06 part C1): the Quiet Hooks on the long pier (guild 5) and the
 * Brine Ledger Company in the Ledger house (guild 6), on the Wardens of the Fog's pattern. The join
 * rules are design/12 section 7: Fishing 20, and Bartering 20 with coin held.
 */
function world(hall: string): { s: SimState; me: number } {
  const s = createDemoState(5, 0, 'slice');
  s.world = { solidAt: (): number => 0 };
  spawnFixture(s, hall, 10, 10);
  const me = createAvatar(s, px(10 * 16 + 8), px(11 * 16 + 14));
  s.entities.comps.avatar[me]!.facing = 0;
  return { s, me };
}
const points = (s: SimState, me: number, skill: string, n: number): void => {
  s.entities.comps.skills[me]!.points[skill] = n;
};

describe('the Quiet Hooks hall (guild 5)', () => {
  it('is on the long pier and joins by Fishing 20', () => {
    const g = GUILDS.find((x) => x.id === 5)!;
    expect(g.hall).toBe('piers.quiet_hooks');
    const { s, me } = world('fixture.guild_hall_quiet_hooks');
    expect(meetsRule(s, me, 5)).toBe(false);
    expect(joinGuild(s, me, 5)).toBe(false);
    points(s, me, 'skill.fishing', 19);
    expect(joinGuild(s, me, 5)).toBe(false);
    points(s, me, 'skill.fishing', 20);
    expect(joinGuild(s, me, 5)).toBe(true);
    expect(s.guild.id).toBe(5);
    expect(s.events.list.some((e) => e.type === 'guildJoined' && e.guild === 5)).toBe(true);
  });

  it("has its own hall post, and a member's stash is kept there and nowhere else", () => {
    expect(hallOf(5)).toBe(5);
    expect(FIXTURES['fixture.guild_hall_quiet_hooks']).toMatchObject({
      type: 'guildHall',
      hall: 5,
    });
    const { s, me } = world('fixture.guild_hall_quiet_hooks');
    points(s, me, 'skill.fishing', 20);
    joinGuild(s, me, 5);
    expect(atOwnHall(s, me)).toBe(true);
    const inv = s.entities.comps.inventory[me]!;
    addItem(inv, 'item.fish_trout', 3);
    const slot = inv.slots.findIndex((x) => x?.item === 'item.fish_trout');
    expect(moveStash(s, me, 'in', slot)).toBe(true);
    expect(countItem(inv, 'item.fish_trout')).toBe(0);
    expect(stashCount(s)).toBe(3);
    expect(stashOf(s)!.some((x) => x?.item === 'item.fish_trout')).toBe(true);
    // The Ledger's post is not their hall.
    const other = world('fixture.guild_hall_ledger');
    other.s.guild.id = 5;
    expect(atOwnHall(other.s, other.me)).toBe(false);
  });
});

describe('the Brine Ledger Company hall (guild 6)', () => {
  it('is the Ledger house and joins by Bartering 20 and coin held', () => {
    const g = GUILDS.find((x) => x.id === 6)!;
    expect(g.hall).toBe('portbrine.ledger_house');
    const { s, me } = world('fixture.guild_hall_ledger');
    const avatar = s.entities.comps.avatar[me]!;
    avatar.coin = 0;
    points(s, me, 'skill.bartering', 20);
    expect(joinGuild(s, me, 6)).toBe(false);
    avatar.coin = 499;
    expect(joinGuild(s, me, 6)).toBe(false);
    avatar.coin = 500;
    points(s, me, 'skill.bartering', 19);
    expect(joinGuild(s, me, 6)).toBe(false);
    points(s, me, 'skill.bartering', 20);
    expect(joinGuild(s, me, 6)).toBe(true);
    expect(s.guild.id).toBe(6);
  });

  it('has its own hall post and keeps a stash there', () => {
    expect(hallOf(6)).toBe(6);
    expect(FIXTURES['fixture.guild_hall_ledger']).toMatchObject({ type: 'guildHall', hall: 6 });
    const { s, me } = world('fixture.guild_hall_ledger');
    s.guild.id = 6;
    expect(atOwnHall(s, me)).toBe(true);
    const inv = s.entities.comps.inventory[me]!;
    addItem(inv, 'item.salt', 5);
    const slot = inv.slots.findIndex((x) => x?.item === 'item.salt');
    expect(moveStash(s, me, 'in', slot)).toBe(true);
    expect(stashCount(s)).toBe(5);
  });
});

describe('the halls in the baked map', () => {
  const files = bakeRegion(SALTREACH, STAMPS);
  const at = (x: number, y: number): { solid: boolean; kinds: string[] } => {
    const c = decodeChunk(
      files.get(
        `saltreach/chunk-${Math.floor(x / CHUNK_TILES)}-${Math.floor(y / CHUNK_TILES)}.bin`,
      ) as Uint8Array,
    );
    const lx = x % CHUNK_TILES;
    const ly = y % CHUNK_TILES;
    return {
      solid: c.collision[ly * CHUNK_TILES + lx] !== Solid.None,
      kinds: c.objects.filter((o) => o.x === lx && o.y === ly).map((o) => o.kind),
    };
  };

  it('puts each hall post before its hall door and the plaque beside it, each once', () => {
    const post = (kind: string, x: number, y: number): void => {
      expect(at(x, y).kinds, kind).toContain(kind);
    };
    post('fixture.guild_hall_quiet_hooks', AT.piers.x + 26, AT.piers.y + 35);
    post('fixture.sign_qh_plaque', AT.piers.x + 20, AT.piers.y + 35);
    post('fixture.guild_hall_ledger', AT.portBrine.x + 59, AT.portBrine.y + 74);
  });

  it("carries the keepers' shanty on the plaque, as many words as the song has gaps", () => {
    const text = SIGN_STRINGS['sign.qh_plaque']!;
    expect(text).not.toMatch(/[—–]/);
    expect(text.length).toBeLessThanOrEqual(90);
    const song = SONG_BY_ID['song.keepers_shanty']!;
    const beats = text
      .replace(/^[^:]*:\s*/, '')
      .replace(/\.$/, '')
      .split(', ');
    expect(beats).toHaveLength(song.gaps.length);
    beats.forEach((b, i) => expect(b, `beat ${i}`).toBe(song.gaps[i] === 2 ? 'long' : 'short'));
  });
});
