import { derived } from '../../registry';
import { loadedDungeons } from './loaded';
import { SAMPLE_DUNGEON } from './sample';
import type { DungeonDef } from './types';

/** Every loaded dungeon by id. The sample is the validator's passing case and the template for real ones. */
export const dungeonTable = derived((): Readonly<Record<string, DungeonDef>> =>
  Object.fromEntries([SAMPLE_DUNGEON, ...loadedDungeons().map((b) => b.def)].map((d) => [d.id, d])),
);

const byRoom = derived(
  () =>
    new Map<string, string>(
      Object.values(dungeonTable()).flatMap((d) =>
        d.rooms.map((r) => [`${d.id}.${r.id}`, d.id] as const),
      ),
    ),
);

/** The dungeon a room id (`<dungeon>.<room>`) belongs to, for the Delving XP rule. */
export function dungeonOfRoom(roomId: string): string | null {
  return byRoom().get(roomId) ?? null;
}
