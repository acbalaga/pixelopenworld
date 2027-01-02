import { TAMING } from '../content/balance/taming';
import { type DollSpec } from '../content/dolls/parts';
import { findCreature } from '../content/registry';
import { DollFactory } from '../render/dollSprite';
import { type SimState } from '../sim/state';
import { companionDrawList } from '../sim/taming';

import type { Atlas } from '../render/atlas';

/** Atlas handles by name, each looked up once, and the two measures that depend on them. */
export interface Look {
  /** Anim handle by sprite, action and facing. A missing action (a rooted plant has no walk) is idle. */
  animOf(id: string, name: string, facing: number): number;
  /** An item's icon. */
  iconOf(id: string): number;
  spriteFrame(sprite: string, frame: string): number;
  /** How high a creature's picture stands over its feet, px, for the marks and bars above it. */
  tallOf(id: number): number;
  /** How high the player sits on the mount under them, px, or 0 on foot. */
  seatOf(): number;
  /** The doll sprite of a Traveler, made when the Traveler is first seen (M5-04). */
  travelerDoll(slot: number, look: DollSpec): string;
}

// Anim sets are indexed up, down, right, left; the sim facing is N, E, S, W (0, 2, 4, 6).
const FACE_NAME = { 0: 'up', 2: 'right', 4: 'down', 6: 'left' } as const;

export function createLook(atlas: Atlas, state: SimState, dolls: DollFactory): Look {
  const animCache = new Map<string, number>();
  const travelerDolls = new Set<number>();
  const travelerDoll = (slot: number, look: DollSpec): string => {
    const id = `char.traveler.${slot}`;
    if (!travelerDolls.has(slot)) {
      dolls.create(id, look);
      travelerDolls.add(slot);
    }
    return id;
  };
  const tallCache = new Map<string, number>();
  const tallOf = (id: number): number => {
    const sprite = findCreature(state.entities.comps.ai[id]?.creature ?? '')?.sprite;
    if (!sprite) return 16;
    let h = tallCache.get(sprite);
    if (h === undefined) {
      h = atlas.height(atlas.firstFrame(sprite));
      tallCache.set(sprite, h);
    }
    // An Old one stands twice as high (POW-M11-03).
    return state.entities.comps.ai[id]?.twists?.includes('old') ? h * 2 : h;
  };
  const seatOf = (): number => {
    const sprite = state.taming.mounted ? companionDrawList(state)[0]?.sprite : undefined;
    if (!sprite) return 0;
    return Math.max(0, atlas.height(atlas.firstFrame(sprite)) / 2 - TAMING.seatPx);
  };
  const animOf = (id: string, name: string, facing: number): number => {
    const dir = FACE_NAME[facing as 0 | 2 | 4 | 6];
    const key = `${id}#${name}#${dir}`;
    let h = animCache.get(key);
    if (h === undefined) {
      try {
        h = atlas.anim(id, `${name}_${dir}`);
      } catch {
        h = atlas.anim(id, `idle_${dir}`);
      }
      animCache.set(key, h);
    }
    return h;
  };
  const iconCache = new Map<string, number>();
  const iconOf = (id: string): number => {
    let h = iconCache.get(id);
    if (h === undefined) {
      h = atlas.frame(id, 'base');
      iconCache.set(id, h);
    }
    return h;
  };
  const fixtureHandle = new Map<string, number>();
  const spriteFrame = (sprite: string, frame: string): number => {
    const key = `${sprite}#${frame}`;
    let h = fixtureHandle.get(key);
    if (h === undefined) {
      // A frame that is not there throws, and a throw in here stops the game from drawing. Loud while it
      // is being made and tested, and the wrong picture rather than none for whoever is playing.
      h =
        import.meta.env.DEV || atlas.has(sprite, frame)
          ? atlas.frame(sprite, frame)
          : atlas.firstFrame(sprite);
      fixtureHandle.set(key, h);
    }
    return h;
  };
  return { animOf, iconOf, spriteFrame, tallOf, seatOf, travelerDoll };
}
