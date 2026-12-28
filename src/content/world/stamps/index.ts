import type { StampV2 } from '../../../sim/world/stamp';
import { ALL_BUILT_DUNGEONS } from '../dungeons/registry';
import { WORLD_INTERIORS } from '../interiors';
import { MINES } from '../mines/registry';
import { shutRoomStamps } from '../shutRooms';
import { SHAFT_STAMP } from '../dungeons/shaftHall';
import { DAWNMEADOW_STAMPS } from './dawnmeadow';
import { HEARTHFORD } from './hearthford';
import { MOUTH_STAMPS } from './mouths';
import { PORT_BRINE_STAMPS } from './portBrine';
import { POI_STAMPS } from './pois';
import { SAMPLE_CELLAR, SAMPLE_HOUSE } from './sample';
import { WHISPERWOOD_STAMPS } from './whisperwood';
import { SALTREACH_STAMPS } from './saltreach';
import { ANVIL_REST_STAMPS } from './anvilRest';
import { IRONVALE_STAMPS } from './ironvale';
import { STILTWATER_STAMPS } from './stiltwater';
import { SUNKEN_MIRE_STAMPS } from './sunkenMire';
import { HIGHHEARTH_STAMPS } from './highhearth';
import { FROSTSPINE_STAMPS } from './frostspine';
import { GLASS_DESERT_STAMPS } from './glassDesert';
import { CROWN_STAMPS } from './crown';
import { SR_CAPTAIN_STAMP, SR_POI_STAMPS } from './saltreachPois';
import { WW_POI_STAMPS } from './whisperwoodPois';
import { IV_POI_STAMPS } from './ironvalePois';
import { SM_POI_STAMPS } from './sunkenMirePois';
import { FS_POI_STAMPS } from './frostspinePois';
import { GD_POI_STAMPS } from './glassDesertPois';
import { CR_POI_STAMPS } from './crownPois';
import { CROWN_CITY_STAMPS } from './crownCity';
import { CROWN_STREET_STAMPS } from './crownStreets';

/** Every v2 stamp the region baker can place, by id. */
export const STAMPS: Readonly<Record<string, StampV2>> = Object.fromEntries(
  [
    SAMPLE_HOUSE,
    SAMPLE_CELLAR,
    HEARTHFORD,
    ...DAWNMEADOW_STAMPS,
    ...WHISPERWOOD_STAMPS,
    ...SALTREACH_STAMPS,
    ...IRONVALE_STAMPS,
    ...ANVIL_REST_STAMPS,
    ...STILTWATER_STAMPS,
    ...SUNKEN_MIRE_STAMPS,
    ...HIGHHEARTH_STAMPS,
    ...FROSTSPINE_STAMPS,
    ...SR_POI_STAMPS,
    SR_CAPTAIN_STAMP,
    ...PORT_BRINE_STAMPS,
    ...WW_POI_STAMPS,
    ...IV_POI_STAMPS,
    ...SM_POI_STAMPS,
    ...FS_POI_STAMPS,
    ...GLASS_DESERT_STAMPS,
    ...CROWN_STAMPS,
    ...CROWN_CITY_STAMPS,
    ...CROWN_STREET_STAMPS,
    ...GD_POI_STAMPS,
    ...CR_POI_STAMPS,
    ...POI_STAMPS,
    ...MOUTH_STAMPS,
    SHAFT_STAMP,
    ...shutRoomStamps(),
    ...ALL_BUILT_DUNGEONS.flatMap((d) => d.stamps),
    ...WORLD_INTERIORS.flatMap((i) => i.stamps),
    ...MINES.flatMap((m) => m.stamps),
  ].map((s) => [s.id, s]),
);
