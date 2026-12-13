/**
 * A rumor (design/02, POW-M4-06): a place an NPC or a Traveler can tell the player about. `x` and
 * `y` are world tiles in the region's own coordinates. A region's rumors are in its pack.
 */
export interface RumorDef {
  id: string;
  region: string;
  x: number;
  y: number;
  /** Key in `content/strings/map.ts`. The name the player sees on the mark. */
  name: string;
}
