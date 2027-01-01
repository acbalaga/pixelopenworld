/**
 * Map objects that stood on another one's tile and were moved, or were taken off the map
 * (POW-M9-30). A save made near one still holds it where it was, over the thing it hid, so it is
 * taken away there as its chunk is held against the map (`sim/world/stream`). Region tiles.
 */
export const MOVED_OBJECTS: readonly { region: string; kind: string; x: number; y: number }[] = [
  { region: 'sunken_mire', kind: 'fixture.sm_req_gauge', x: 246, y: 305 },
  { region: 'ironvale', kind: 'fixture.iv_lost_tongs', x: 329, y: 454 },
  { region: 'dawnmeadow', kind: 'fixture.lore_dm_f17', x: 142, y: 128 },
  { region: 'frostspine', kind: 'fixture.fs_clock_post', x: 147, y: 75 },
  { region: 'saltreach', kind: 'fixture.sr_req_pier_song', x: 241, y: 153 },
  { region: 'ironvale', kind: 'fixture.iv_req_inn_song', x: 142, y: 185 },
  // The Lantern Hollow's cellar opened in the gate of the inn yard (playtest 2027-01-01).
  { region: 'whisperwood', kind: 'fixture.wm1_mouth', x: 179, y: 219 },
];
