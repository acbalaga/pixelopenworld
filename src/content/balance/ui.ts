/** HUD and Menu tunables. Times are ms. Distances are CSS px. */
export const UI_BALANCE = {
  /** The giver marks are recomputed at most this often, in ticks, and at once on a request or Trial event. */
  giverMarkRecheckTicks: 30,
  /**
   * What the quick slot will carry (G4 playtest): only a consumable that does something worth a
   * button. Foraged raw food and a burnt mess restore a token amount and stay in the Bag.
   * Stamina and Focus are in tenths, so 100 is ten points.
   */
  quick: { minHp: 10, minPool: 100 },
  hud: {
    /** Pool bars and the status row fade after this long unchanged (design/09). */
    idleMs: 4000,
    /** Opacity of a faded element. Never fully gone, so a glance still finds it. */
    fadedAlpha: 0.35,
    /** Time to fade down. */
    fadeOutMs: 600,
  },
  menu: {
    /** Hold this long to confirm a destructive action. */
    holdConfirmMs: 700,
    /** Swipe up from within this many px of the bottom edge opens the Menu. */
    edgePx: 28,
    /** A swipe must travel at least this far and finish within this time. */
    swipeMinPx: 64,
    swipeMaxMs: 700,
    /** A swipe is mostly vertical: sideways travel stays under this fraction of upward travel. */
    swipeMaxSideways: 0.6,
    /** The Menu redraws from the sim at most this often while open. */
    refreshMs: 200,
  },
  /**
   * Steppers in the shops (POW-M8-28). A held button starts repeating after `holdMs`, one step each
   * `repeatMs`, and `fastStep` at a time once it has run `fastAfter` times. Under `listTools` rows a
   * list shows no sort or filter. A basket is redrawn after `answerMs` even if an answer is missing.
   */
  trade: { holdMs: 350, repeatMs: 90, fastAfter: 10, fastStep: 5, listTools: 7, answerMs: 600 },
  /**
   * The market's long lists: rows drawn before Show more, names a search matches at most `searchChars`
   * long, and how far under or over today's price the two quick prices ask, in percent.
   */
  market: { page: 40, searchChars: 24, quickPct: 10 },
  /**
   * Message lanes (design/09, D21). Times are ms. Sizes are CSS px, so they follow the clear text
   * rather than the logical pixel grid.
   */
  messages: {
    /** A reply to a line aimed at the player can be made this long (M5-06), a minute as in the sim. */
    chipShowMs: 60_000,
    /** A notice shows this long, plus `noticePerCharMs` for every character past `noticeFreeChars`. */
    noticeBaseMs: 2600,
    noticePerCharMs: 40,
    noticeFreeChars: 32,
    noticeCapMs: 6000,
    /** Notices on screen at once. More wait their turn. */
    noticeMax: 2,
    /** Notices that wait their turn. Past this the oldest waiting one is dropped (it stays in the log). */
    noticeQueueMax: 4,
    /** A merged notice shows its count up to this, then "x9+" instead of a number that keeps climbing. */
    noticeCountMax: 9,
    /** The same key posted again within this long adds a count instead of a new message. */
    mergeMs: 1500,
    bannerMs: 3000,
    /** Banners that wait their turn. */
    bannerQueueMax: 8,
    /** Floaters stacked at once and the rows they may fill, how long each stays, the longest text, and the merge window. */
    floaterStack: 3,
    floaterRows: 5,
    floaterMs: 1600,
    floaterChars: 40,
    floaterMergeMs: 1500,
    /** Chat lines in the lane, and how long a line stays in it. */
    chatLines: 2,
    chatShowMs: 14_000,
    /** A line for the player stays bright this many times as long as the others. */
    chatMentionFactor: 2,
    /** Lines each chat channel keeps for the sheet. The oldest drop first. */
    chatMax: 150,
    /** How often the sheet looks again for who is near enough to say hello to. */
    nearbyMs: 700,
    /** The "is typing" line gives up after this long without an answer. */
    typingMs: 9000,
    /** The System log keeps everything since login, up to this many entries. */
    logMax: 2000,
    /** Layout, CSS px. */
    laneGap: 6,
    rowH: 40,
    bannerH: 48,
    /** Landscape lanes start under the clock row. */
    clockRowPx: 30,
    chatRowH: 18,
    laneMaxW: 320,
    chatLandscapeW: 220,
    /** The pinned request's line is at least this wide, or it moves below what stands beside it. */
    pinMinW: 180,
    /**
     * The chat lane sits in the bottom corner on the stick's side (owner, 2026-11-27) and lets
     * drags through to the stick. A touch that lifts within this time and this distance is a tap
     * and opens the chat sheet.
     */
    laneTapMs: 300,
    laneTapPx: 10,
    /** The build label in the bottom corner opposite the chat: dim, so it is there but quiet. */
    buildLabelAlpha: 0.45,
    /** Floater column: beside the avatar, from the head point down to the feet. */
    floaterW: 120,
    floaterRowH: 20,
    /** The chat sheet's share of the screen height. */
    sheetFraction: 0.5,
  },
  /** The name of a technique or boss move shouted over the head of whoever uses it (G4 playtest). */
  callout: {
    /** How long it shows, ms. */
    ms: 1000,
    /** Above the entity's center, logical px. */
    abovePx: 22,
    /** How far it drifts up while it shows, logical px. None under reduced motion. */
    risePx: 6,
  },
  /** The action meter over the avatar while it works (design/09). Distances are logical px. */
  meter: {
    /** Space between the top of the meter and the avatar's head point. */
    gapPx: 6,
    /** Sweep, rhythm and timing track, at least 72 x 7. */
    trackW: 80,
    trackH: 7,
    /** A craft's scene (POW-M9-12): the anvil, the plank, the pot. */
    sceneW: 124,
    sceneH: 40,
    /** The needle of a trace or a rune goes this much farther than a thumb that is off the panel. */
    needleGain: 1.3,
    /** How far an arrow key moves it in a tick, of 1000. */
    needleKeys: 26,
    /** How long the word for a stroke ("Perfect") shows. */
    wordMs: 650,
    /** How long a craft's step says how it is played, in ticks, if no stroke is judged first. */
    cueTicks: 60,
    /** Trace and rune panel, at most this wide and tall. */
    panelMax: 120,
    /** A panel shrinks to fit between the status row and the thumb zone, down to this. */
    panelMin: 56,
    /** Space between the feet and a meter that flipped below the avatar. */
    flipMarginPx: 4,
    /** Room under the track or panel for pips and the time bar. */
    tailPx: 10,
    /** Head point above the feet: clears the sprite and the Path title. */
    headDy: 30,
    /** Fade out when the work ends. */
    fadeMs: 150,
    /** A spark on a hit. */
    sparkMs: 220,
  },
} as const;
