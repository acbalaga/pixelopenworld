import { LAND_MUSIC } from '../../content/audio/tracks';
import { MUSIC_TUNABLES as T } from '../../content/balance/audio';

/** Where the player is and what is after them, as far as the music cares. */
export interface Scene {
  region: string;
  night: boolean;
  spot: 'open' | 'town' | 'indoors' | 'below' | 'sea' | 'fair' | 'hush';
  /** How many are fighting the player now, and whether one of them is a boss or near it. */
  foes: number;
  great: boolean;
}

/** Lands whose dungeons are wet or frozen, and whose are hot. The rest are old stone. */
const WET: ReadonlySet<string> = new Set(['saltreach', 'sunken_mire', 'frostspine']);
const HOT: ReadonlySet<string> = new Set(['ironvale', 'glass_desert']);
/** From here on a great foe has the harder tune. */
const DEEP: ReadonlySet<string> = new Set(['glass_desert', 'crown', 'undercroft']);

/** The tune of a place with nobody fighting in it, or null where there is none. */
export function placeMusic(s: Scene): string | null {
  const land = LAND_MUSIC[s.region];
  if (!land || s.spot === 'hush') return null;
  if (s.spot === 'fair') return 'music.fair';
  if (s.spot === 'indoors') return 'music.home';
  if (s.spot === 'sea') return 'music.sea';
  if (s.spot === 'below' && s.region !== 'undercroft')
    return WET.has(s.region) ? 'music.wells' : HOT.has(s.region) ? 'music.works' : 'music.halls';
  // A town sleeps too: at night it has the land's own night.
  if (s.night) return land.night;
  return s.spot === 'town' && land.town ? land.town : land.day;
}

export function fightMusic(s: Scene): string | null {
  const land = LAND_MUSIC[s.region];
  if (!land || s.spot === 'hush') return null;
  if (!s.great) return land.fight;
  return DEEP.has(s.region) ? 'music.boss_deep' : 'music.boss';
}

/** What the conductor asks of the engine. */
export interface Cue {
  track: string | null;
  fade: number;
  /** Start from the first bar, not where it was left. */
  fresh?: true;
}

/**
 * Decides what is heard (POW-M12-34). A place has to hold for a moment before its tune comes in, a brush
 * with one small creature changes nothing, and a tune that has gone round twice leaves the player with
 * only the world to hear for a while. Time comes in, so a test can play an hour in a blink.
 */
export class Conductor {
  private place: string | null = null;
  private next: string | null = null;
  private nextAt = 0;
  private fightAt: number | null = null;
  private lastFoe = -Infinity;
  private fight: string | null = null;
  private quietUntil = 0;
  private begun = false;

  /** Call a few times a second. `rounds` is how often the tune now playing has been round. */
  step(s: Scene, now: number, playing: { id: string; rounds: number } | null): Cue {
    const place = placeMusic(s);
    if (!this.begun) {
      this.begun = true;
      this.place = this.next = place;
    }
    if (place !== this.next) {
      this.next = place;
      this.nextAt = now;
    }
    if (this.next !== this.place && now - this.nextAt >= T.settle) {
      this.place = this.next;
      this.quietUntil = 0;
    }

    if (s.foes > 0) {
      this.fightAt ??= now;
      this.lastFoe = now;
      const real = s.great || s.foes >= T.crowd || now - this.fightAt >= T.brush;
      // A great foe takes over from a small fight. Once it has, the music stays great to the end.
      if (real && (this.fight === null || s.great)) this.fight = fightMusic(s);
    } else if (now - this.lastFoe >= T.linger) {
      this.fightAt = null;
      this.fight = null;
    }
    if (this.fight !== null) return { track: this.fight, fade: T.fadeFight, fresh: true };

    if (now < this.quietUntil) return { track: null, fade: T.fade };
    // A fair never rests.
    if (
      playing &&
      playing.id === this.place &&
      playing.id !== 'music.fair' &&
      playing.rounds >= T.rounds
    ) {
      this.quietUntil = now + T.rest;
      return { track: null, fade: T.fade, fresh: true };
    }
    return { track: this.place, fade: T.fade };
  }

  /** The fight this place could bring, to have it ready. */
  ahead(s: Scene): string | null {
    return fightMusic({ ...s, great: false });
  }
}
