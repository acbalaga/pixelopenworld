/** Fixtures that many places share. */
import type { FixtureDef } from '../world/fixtures';

/** A secret's chest. `flag` shuts it until its puzzle is done. */
export const chest = (
  id: string,
  loot: NonNullable<FixtureDef['loot']>,
  flag?: string,
): FixtureDef => ({
  kind: `fixture.sec_${id}_chest`,
  type: 'chest',
  sprite: 'prop.chest',
  size: 12,
  loot,
  ...(flag ? { needsFlag: flag } : {}),
});

/** A spot a request sends you to. It has no picture unless one is named. */
export const site = (kind: string, sprite?: string, size = 8): FixtureDef => ({
  kind,
  type: 'site',
  ...(sprite ? { sprite, size } : {}),
});
