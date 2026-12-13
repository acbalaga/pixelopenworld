import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DAWNMEADOW_PACK, WHISPERWOOD_PACK, registerBootPacks } from '../../src/content/packs';
import { registerPack, resetRegistry, type RegionPack } from '../../src/content/registry';
import { createAvatar } from '../../src/sim/avatar';
import { chatSystem } from '../../src/sim/chat/engine';
import { px } from '../../src/sim/kernel/fixed';
import { createDemoState, type SimState } from '../../src/sim/state';
import { travelersSystem } from '../../src/sim/travelers/crowd';

/**
 * Travelers and World chat know other regions only through the region index (POW-M8-00). With
 * only the player's own region's pack registered, a pack lookup for any other region throws, so
 * these runs fail the moment either reaches into another region's pack.
 */

const MON = 19_000 - ((((19_000 + 4) % 7) - 1 + 7) % 7);

/** A state in `region`, with only that region's pack registered. */
function alone(region: string, pack: RegionPack, seed: number): SimState {
  resetRegistry();
  registerPack(pack);
  const T0 = (MON + 2) * 86_400_000 + 6 * 3_600_000;
  const s = createDemoState(seed, 0, region);
  s.world = { solidAt: (): number => 0 };
  createAvatar(s, px(3000), px(3000), 'Fred');
  s.clock = { nowMs: T0, epochMs: T0 - 5 * 86_400_000, tzOffsetMin: 0 };
  return s;
}

/** Runs the crowd and the chat a minute at a time; returns how many lines Travelers said. */
function day(s: SimState, minutes = 24 * 60): number {
  const base = s.clock!.nowMs;
  let said = 0;
  for (let m = 0; m < minutes; m++) {
    s.tick += 60;
    s.worldTick += 60;
    s.clock = { ...s.clock!, nowMs: base + m * 60_000 };
    s.events.list.length = 0;
    travelersSystem(s);
    chatSystem(s);
    for (const e of s.events.list) if (e.type === 'travelerSpoke') said++;
  }
  return said;
}

describe('Travelers and chat read other regions only from the index', () => {
  afterEach(() => {
    resetRegistry();
    registerBootPacks();
  });

  it('import no pack module: what they know of a region they have from the index', () => {
    const root = join(process.cwd(), 'src');
    const packFile = join(root, 'content', 'packs.ts');
    const imported = (file: string): string[] =>
      [...readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)].map((m) =>
        resolve(dirname(file), m[1]!),
      );
    // The modules the packs are made of. The room machinery also holds the slice's rooms, and is
    // read through its region (`roomsOf`), so it is not one of them here.
    const packModules = new Set(
      imported(packFile).filter(
        (p) => !/content\/(registry|world\/rooms)$/.test(p) && !p.endsWith('/types'),
      ),
    );
    expect(packModules.size).toBeGreaterThan(10);
    for (const dir of ['travelers', 'chat']) {
      const d = join(root, 'sim', dir);
      for (const f of readdirSync(d).filter((n) => n.endsWith('.ts'))) {
        const file = join(d, f);
        for (const p of imported(file)) {
          expect(packModules.has(p), `${dir}/${f} imports ${p}`).toBe(false);
          expect(p.endsWith('content/packs'), `${dir}/${f} imports the packs`).toBe(false);
        }
      }
    }
  });

  it('run a day in Dawnmeadow with only its pack registered', () => {
    for (const seed of [3, 11]) {
      const s = alone('dawnmeadow', DAWNMEADOW_PACK, seed);
      expect(day(s)).toBeGreaterThan(0);
    }
  });

  // Known gap, reported with POW-M8-00A: the abstract crowd lives in Dawnmeadow's places, and its
  // routes, shelter and fight takings read Dawnmeadow's place and creature data from the pack,
  // which is not in the index. Today every pack is registered, so nothing changes for a player;
  // part B has to settle it before a region can load without Dawnmeadow. `it.fails` turns red the
  // day the crowd stops reaching into Dawnmeadow's pack, to be made a plain `it` then.
  it.fails('run a day in Whisperwood with only its pack registered', () => {
    const s = alone('whisperwood', WHISPERWOOD_PACK, 3);
    day(s, 6 * 60);
  });
});
