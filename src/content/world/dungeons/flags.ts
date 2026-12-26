/**
 * Flags a dungeon sets that something outside it reads. They live here so that reading one does not
 * bring the dungeon's rooms into the first download (POW-M9-08).
 */

/** Set by the chest at the top of the Lookout Pine: the key to the Fog Ring's hidden approach. */
export const FOG_RING_KEY_FLAG = 'whisperwood.fog_ring_key';
/** Set by the brazier at the back of the room under the ice: the door in the glacier melts. */
export const FS_ICE_DOOR_FLAG = 'secret.fs_ice_door';
