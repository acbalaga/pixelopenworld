/** Audio tunables. */
export const AUDIO_TUNABLES = {
  /** Samples a second of everything the audio worker makes. */
  rate: 32_000,
  /** Simultaneous effects. Music is one voice of its own and never counts. */
  voiceCap: 16,
  /** Default bus volumes, 0 to 1. */
  defaultVolumes: { master: 0.8, music: 0.6, effects: 0.9, ambience: 0.7, ui: 0.8 },
  /** Music bus gain, as a fraction of its volume, while someone is talking, and how fast it gets there. */
  duckGain: 0.35,
  duckSec: 0.4,
  /** How a slider or the mute switch moves, seconds: short, but never a click. */
  turnSec: 0.03,
  /**
   * A tune crosses to the game in pieces this many seconds long, this many ms apart. Whole, one would be 17
   * MB to copy inside a single frame.
   */
  pieceSec: 2,
  pieceGapMs: 12,
  /** Seconds of tunes kept ready. A minute of stereo is about 15 MB, so this is a few. */
  keepSec: 210,
  /** Limiter settings. */
  limiter: { threshold: -6, knee: 0, ratio: 20, attack: 0.003, release: 0.1 },
  /** Priorities, higher wins when the cap is full. */
  priority: { ui: 2, effects: 3 },
  /** The same effect again within this many seconds is one sound, not two. */
  againSec: 0.035,
} as const;

/** When the music changes, and when it holds its tongue (`platform/audio/conductor`). Seconds. */
export const MUSIC_TUNABLES = {
  /** How long a place has to hold before its tune comes in, so a walk past a gate changes nothing. */
  settle: 2.5,
  /** How long a fight runs before it gets its own music. A fight with a great foe gets it at once. */
  brush: 3.5,
  /** This many at once is a fight from the first blow. */
  crowd: 3,
  /** How long a fight's music outlasts it. */
  linger: 5,
  /** Times round a place's tune, then this long with only the world to hear. */
  rounds: 2,
  rest: 50,
  /** Fades: into a fight, and everywhere else. */
  fadeFight: 0.5,
  fade: 2.5,
} as const;
