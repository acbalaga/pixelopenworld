import type { CreatureDef } from '../../../../src/content/creatures/types';
import type { NpcDef } from '../../../../src/content/dialogue/types';
import type { PersonDef } from '../../../../src/content/people';
import { emptyPack, type RegionPack } from '../../../../src/content/registry';
import type { RequestDef } from '../../../../src/content/requests/types';
import { PACK as DAWNMEADOW } from '../../../../src/content/regions/dawnmeadow/pack';
import { STUB_CREATURES, STUB_NPCS } from './index';

/**
 * A stub region pack for the POW-M8-00 acceptance: 20 creatures, 25 requests and 15 people, made
 * from Dawnmeadow's under new ids. A region's pack never reaches the boot bundle, only its index
 * entries (./index.ts) and one line in the loader do; this fixture measures that.
 *
 * The measurement (recorded in the POW-M8-00B report): build, run tools/check-bundle.mjs, then
 * add `...STUB_CREATURES` to INDEX_CREATURES, `...STUB_NPCS` to INDEX_NPCS and STUB_REGION to
 * INDEX_REGIONS in src/content/regionIndex.ts, and
 * `stub: () => import('../../../tests/fixtures/regions/stub/pack')` to SOURCES in
 * src/platform/world/packs.ts; build and run it again. The shell and the play-ready total less
 * the Dawnmeadow pack are the boot JS; the growth is the difference. Then revert both edits.
 */

const pick = <T>(list: readonly T[], i: number): T => list[i % list.length]!;

const creatures = Object.values(DAWNMEADOW.creatures.defs);
const requests = Object.values(DAWNMEADOW.requests);
const people = Object.values(DAWNMEADOW.people.defs);
const npcs = Object.values(DAWNMEADOW.dialogue.npcs);

export const PACK: RegionPack = {
  ...emptyPack('stub'),
  creatures: {
    defs: Object.fromEntries(
      STUB_CREATURES.map((e, i): [string, CreatureDef] => [
        e.id,
        { ...structuredClone(pick(creatures, i)), id: e.id, name: e.name },
      ]),
    ),
    bosses: {},
    roamers: {},
    feeds: {},
  },
  requests: Object.fromEntries(
    Array.from({ length: 25 }, (_, i): [string, RequestDef] => {
      const id = `request.stub_${i}`;
      return [id, { ...structuredClone(pick(requests, i)), id }];
    }),
  ),
  people: {
    defs: Object.fromEntries(
      STUB_NPCS.map((e, i): [string, PersonDef] => [
        e.id,
        { ...structuredClone(pick(people, i)), npc: e.id },
      ]),
    ),
    friends: [],
    partnerGifts: {},
  },
  dialogue: {
    npcs: Object.fromEntries(
      STUB_NPCS.map((e, i): [string, NpcDef] => [
        e.id,
        { ...structuredClone(pick(npcs, i)), id: e.id, name: e.name },
      ]),
    ),
    shops: {},
    dialogues: {},
  },
};
