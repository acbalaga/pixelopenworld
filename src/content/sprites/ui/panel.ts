import type { SpriteDef } from '../types';
import { FRAME_WOOD, PAPER, PAPER_SHADE } from '../palette';

/**
 * The button frame, 7 x 7: parchment in a thin wood rim (D38). It is a 9-slice with a 2 px border:
 * the corners are the 2 x 2 blocks at each corner, the edges repeat the 3 px middle, the center is
 * fill. Light comes from the top left, so the rim is light wood there and dark wood at the bottom
 * right. k outline, t light wood, b dark wood, f parchment, s parchment in shade.
 */
export const PANEL_SLICE = 2;

const key = { '.': null, k: 50, t: 6, b: FRAME_WOOD, f: PAPER, s: PAPER_SHADE, w: 5, p: 46, h: 47 };

export const uiPanel: SpriteDef = {
  id: 'ui.panel',
  group: 'ui',
  size: [7, 7],
  origin: [0, 0],
  key,
  frames: {
    base: ['.kkkkk.', 'ktttttk', 'ktfffbk', 'ktfffbk', 'ktfffbk', 'kbbbbbk', '.kkkkk.'],
    // Pressed: light and shade swap and the parchment darkens, so the button looks pushed in.
    pressed: ['.kkkkk.', 'kbbbbbk', 'kbssstk', 'kbssstk', 'kbssstk', 'ktttttk', '.kkkkk.'],
  },
};

/**
 * The sheet frame, 9 x 9 with a 3 px border: a wood frame with a brass peg in each corner, and the
 * shade the frame casts on the parchment along the top and left. Only DOM sheets use it.
 */
export const FRAME_SLICE = 3;

export const uiFrame: SpriteDef = {
  id: 'ui.frame',
  group: 'ui',
  size: [9, 9],
  origin: [0, 0],
  key,
  frames: {
    base: [
      '.kkkkkkk.',
      'khwwwwwhk',
      'kwsssssbk',
      'kwsffffbk',
      'kwsffffbk',
      'kwsffffbk',
      'kwsffffbk',
      'kpbbbbbpk',
      '.kkkkkkk.',
    ],
  },
};
