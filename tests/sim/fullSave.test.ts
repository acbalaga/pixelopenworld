import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { deserializeState, serializeState } from '../../src/sim/state';
import { wholeState } from '../support/whole';

/**
 * The save of somebody who has done everything (POW-M9-11): how large it is, against the 500 KB of
 * tech/04, and whether it goes out and comes back the same.
 */
describe('a save with everything in it', () => {
  it('is far under 500 KB, and loads as it was written', () => {
    const { s } = wholeState();

    const raw = serializeState(s);
    const kb = gzipSync(raw).length / 1024;
    process.stderr.write(
      `full save: ${Math.round(raw.length / 1024)} KB raw, ${Math.round(kb)} KB gzipped\n`,
    );
    expect(kb).toBeLessThan(500);
    expect(serializeState(deserializeState(raw))).toBe(raw);
  });
});
