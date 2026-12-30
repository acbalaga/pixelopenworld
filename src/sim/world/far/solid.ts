import { FAR_OPEN_OBJECTS } from '../../../content/world/unwritten/fill';
import { Terrain, tilesetId } from '../../../content/world/tileset';
import { Solid } from '../chunk';

const OPEN = new Set(FAR_OPEN_OBJECTS.map(tilesetId));
/** What a made tile is to a walker (the bake asks the sprites; `farChunk.test` holds this to them). */
export function farSolid(ground: number, object: number): number {
  if (ground === Terrain.Sea || ground === Terrain.BlackWater || ground === Terrain.Spring)
    return Solid.Water;
  return object !== 0 && !OPEN.has(object) ? Solid.Full : Solid.None;
}
