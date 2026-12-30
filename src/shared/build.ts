declare const __SLICE_PACK__: boolean;

/**
 * True in dev, unit test and e2e builds, false in what players get. Shortcuts for testers hang on it:
 * a link must never be able to move a player's character or change how their game runs.
 */
export const TEST_BUILD = __SLICE_PACK__;

/** The testing options on the page address (`?region=`, `?at=`, `?nosave=1`). None in a player's build. */
export const testParams = (): URLSearchParams =>
  new URLSearchParams(TEST_BUILD ? location.search : '');
