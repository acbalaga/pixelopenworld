/** The Unwritten's region id. */
export const UNWRITTEN = 'unwritten';

/** The sky of each of its lands has a name of its own, so each has its own weather (`world/weather.ts`). */
export const farSky = (land: string): string => `${UNWRITTEN}.${land}`;
