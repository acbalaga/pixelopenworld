import type { IndexEntry } from '../../../../src/content/regionIndex';

/**
 * The stub region's index entries (POW-M8-00 acceptance): what a new region adds to the boot
 * bundle. Written out the way src/content/regionIndex.ts is, so measuring them measures the real
 * cost. See ./pack.ts for how the measurement is made.
 */
export const STUB_REGION = { id: 'stub', name: 'The Stubwold', tier: 2 };

export const STUB_CREATURES: readonly IndexEntry[] = [
  { id: 'creature.stub_ash_stag', region: 'stub', name: 'Ash Stag', tier: 2 },
  { id: 'creature.stub_briar_toad', region: 'stub', name: 'Briar Toad', tier: 2 },
  { id: 'creature.stub_cinder_moth', region: 'stub', name: 'Cinder Moth', tier: 2 },
  { id: 'creature.stub_dusk_boar', region: 'stub', name: 'Dusk Boar', tier: 2 },
  { id: 'creature.stub_ember_newt', region: 'stub', name: 'Ember Newt', tier: 2 },
  { id: 'creature.stub_fen_owl', region: 'stub', name: 'Fen Owl', tier: 2 },
  { id: 'creature.stub_gloam_lynx', region: 'stub', name: 'Gloam Lynx', tier: 2 },
  { id: 'creature.stub_hollow_hare', region: 'stub', name: 'Hollow Hare', tier: 2 },
  { id: 'creature.stub_ivy_crow', region: 'stub', name: 'Ivy Crow', tier: 2 },
  { id: 'creature.stub_jade_wasp', region: 'stub', name: 'Jade Wasp', tier: 2 },
  { id: 'creature.stub_kestrel_vole', region: 'stub', name: 'Kestrel Vole', tier: 2 },
  { id: 'creature.stub_loam_eel', region: 'stub', name: 'Loam Eel', tier: 2 },
  { id: 'creature.stub_mire_kite', region: 'stub', name: 'Mire Kite', tier: 2 },
  { id: 'creature.stub_nettle_mink', region: 'stub', name: 'Nettle Mink', tier: 2 },
  { id: 'creature.stub_oak_pike', region: 'stub', name: 'Oak Pike', tier: 2 },
  { id: 'creature.stub_pale_wren', region: 'stub', name: 'Pale Wren', tier: 2 },
  { id: 'creature.stub_quill_adder', region: 'stub', name: 'Quill Adder', tier: 2 },
  { id: 'creature.stub_rook_badger', region: 'stub', name: 'Rook Badger', tier: 2 },
  { id: 'creature.stub_sedge_heron', region: 'stub', name: 'Sedge Heron', tier: 2 },
  { id: 'creature.stub_thorn_shrew', region: 'stub', name: 'Thorn Shrew', tier: 2 },
];

export const STUB_NPCS: readonly IndexEntry[] = [
  { id: 'npc.stub_alder', region: 'stub', name: 'Alder', tier: 2 },
  { id: 'npc.stub_bryn', region: 'stub', name: 'Bryn', tier: 2 },
  { id: 'npc.stub_corin', region: 'stub', name: 'Corin', tier: 2 },
  { id: 'npc.stub_dela', region: 'stub', name: 'Dela', tier: 2 },
  { id: 'npc.stub_edda', region: 'stub', name: 'Edda', tier: 2 },
  { id: 'npc.stub_fenn', region: 'stub', name: 'Fenn', tier: 2 },
  { id: 'npc.stub_garra', region: 'stub', name: 'Garra', tier: 2 },
  { id: 'npc.stub_hale', region: 'stub', name: 'Hale', tier: 2 },
  { id: 'npc.stub_isolde', region: 'stub', name: 'Isolde', tier: 2 },
  { id: 'npc.stub_jory', region: 'stub', name: 'Jory', tier: 2 },
  { id: 'npc.stub_kell', region: 'stub', name: 'Kell', tier: 2 },
  { id: 'npc.stub_linnet', region: 'stub', name: 'Linnet', tier: 2 },
  { id: 'npc.stub_morrow', region: 'stub', name: 'Morrow', tier: 2 },
  { id: 'npc.stub_nell', region: 'stub', name: 'Nell', tier: 2 },
  { id: 'npc.stub_odo', region: 'stub', name: 'Odo', tier: 2 },
];
