import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DAWNMEADOW_PACK, WHISPERWOOD_PACK, registerBootPacks } from '../support/packs';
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
    const regions = join(root, 'content', 'regions');
    const imported = (file: string): string[] =>
      [...readFileSync(file, 'utf8').matchAll(/from '(\.[^']+)'/g)].map((m) =>
        resolve(dirname(file), m[1]!),
      );
    let checked = 0;
    for (const dir of ['travelers', 'chat']) {
      const d = join(root, 'sim', dir);
      for (const f of readdirSync(d).filter((n) => n.endsWith('.ts'))) {
        const file = join(d, f);
        checked++;
        for (const p of imported(file))
          expect(p.startsWith(regions), `${dir}/${f} imports ${p}`).toBe(false);
      }
    }
    expect(checked).toBeGreaterThan(5);
  });

  it('run a day in Whisperwood with its pack and the crowd home pack registered', () => {
    const s = alone('whisperwood', WHISPERWOOD_PACK, 3);
    registerPack(DAWNMEADOW_PACK);
    expect(day(s, 6 * 60)).toBeGreaterThanOrEqual(0);
  });

  it('run a day in Dawnmeadow with only its pack registered', () => {
    for (const seed of [3, 11]) {
      const s = alone('dawnmeadow', DAWNMEADOW_PACK, seed);
      expect(day(s)).toBeGreaterThan(0);
    }
  });

  // The crowd reads a region's places and creatures from its pack only when that pack is
  // registered, and from the index otherwise (POW-M8-10 part B), so even Dawnmeadow's pack is not
  // needed for a day elsewhere.
  it('run a day in Whisperwood with only its pack registered', () => {
    const s = alone('whisperwood', WHISPERWOOD_PACK, 3);
    day(s, 6 * 60);
  });
});
