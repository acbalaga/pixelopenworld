import { FOE_TEXTS, foePiece } from './foeTexts';
import { HANDMADE_PLACES } from './handmade';
import { LEAVES } from './oddTexts';
import { ALONE_NAMES, clueText, FAR_TRAILS, type FarTexts } from './trails';

const AT = new Map(HANDMADE_PLACES.map((p) => [p.id, { x: p.x, y: p.y }]));

/** Everything there is to read of the Unwritten's handmade places and trails (`content/late`). */
export const FAR_TEXTS: FarTexts = {
  alone: ALONE_NAMES,
  trails: FAR_TRAILS,
  clue: (trail, n) => (FAR_TRAILS[trail]?.clues[n] ? clueText(trail, n) : null),
  at: (place) => AT.get(place) ?? null,
  foes: FOE_TEXTS,
  piece: foePiece,
  leaves: LEAVES,
};
