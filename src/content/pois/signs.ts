import { SIGN_STRINGS } from '../strings/signs';
import type { FixtureDef } from '../world/fixtures';

/**
 * The readable signs of Dawnmeadow (regions/01-dawnmeadow, owner feedback after M4). A sign is a
 * fixture you use from the front: the text shows as a notice. Gate, milestone, tree shrine and
 * edge signs stand inside their stamps (they place `fixture.sign_<id>` themselves); the rest are
 * placed by the region spec (`world/regions/dawnmeadow/signs.ts`).
 */
export interface SignDef {
  id: string;
  x: number;
  y: number;
}

/** A sign's fixture kind. */
export const signKind = (id: string): string => `fixture.sign_${id}`;

/** Every sign id, so the strings and fixtures can be checked against each other. */
export const SIGN_IDS: readonly string[] = Object.keys(SIGN_STRINGS).map((k) =>
  k.replace(/^sign\./, ''),
);

export const SIGN_FIXTURES: readonly FixtureDef[] = SIGN_IDS.map((id) => ({
  kind: signKind(id),
  type: 'sign' as const,
  sprite: 'prop.sign',
  size: 10,
}));
