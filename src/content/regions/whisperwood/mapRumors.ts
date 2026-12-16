import type { RumorDef } from '../../world/rumorTypes';

/**
 * Whisperwood's map rumors (POW-M8-03C3): places Kestrel can see from the Lookout Pine and marks for
 * the player. Each stands on a landmark's tile (a test holds them to `WHISPERWOOD_LANDMARKS`).
 */
export const RUMORS: Readonly<Record<string, RumorDef>> = Object.fromEntries(
  (
    [
      { id: 'rumor.ww_fog_ring', region: 'whisperwood', x: 278, y: 54, name: 'rumor.ww_fog_ring' },
      {
        id: 'rumor.ww_hollow_oak',
        region: 'whisperwood',
        x: 300,
        y: 210,
        name: 'rumor.ww_hollow_oak',
      },
    ] satisfies RumorDef[]
  ).map((d) => [d.id, d]),
);
