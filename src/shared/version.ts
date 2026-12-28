/**
 * Which build this is. The build writes it into the page (`vite.config.ts`, `buildStamp`), not into the
 * code, so that code which did not change keeps its file name from one build to the next (POW-M12-11).
 */
const STAMP =
  (typeof document === 'undefined'
    ? null
    : document.querySelector<HTMLMetaElement>('meta[name="pow-build"]')?.content) ||
  'dev 01-01 00:00';

/** The commit this build came from, to 7 characters. `dev` outside a git checkout. */
export const BUILD_ID: string = STAMP.split(' ')[0] as string;

/** When it was built, UTC, as `MM-DD HH:MM`. */
export const BUILD_TIME: string = STAMP.slice(BUILD_ID.length + 1);

/** The line shown in the game and the dev overlay, for example `7c3f1a2 11-17 14:02`. */
export const BUILD_LABEL = `${BUILD_ID} ${BUILD_TIME}`;
