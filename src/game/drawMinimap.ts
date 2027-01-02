import { MAP_STRINGS } from '../content/strings/map';
import { type Rect } from '../platform/input/layout';
import { scents } from '../render/formView';
import { countRevealed } from '../sim/world/fog';
import { Minimap } from '../ui/dom/minimap';
import { Notices } from '../ui/dom/notices';
import { groundSheet, landEnd, mapMask } from '../ui/menu/mapGround';
import { TRACK_DONE_TILES, readTrack } from '../ui/menu/mapTags';
import { requestMarks } from '../ui/menu/questMarks';
import { minimapRect } from '../ui/messages/layout';

import type { MapContext } from '../ui/menu/mapModel';
import type { Scene } from './scene';

/** The minimap (M4-06), beside the loadout swap button. A tap opens the Map tab. */
export function createMinimap(scene: Scene, mapCtx: MapContext, notices: Notices, view: Minimap) {
  const { state, who, regionId, settings } = scene;
  let revealedAt = 0;
  let revealed = 0;
  let places: ReturnType<typeof requestMarks> = [];
  let placesAt = -Infinity;
  /** The place the player asked to be pointed to, until they stand by it (M8-29). */
  const tracked = (tx: number, ty: number): ReturnType<typeof readTrack> => {
    const track = readTrack(settings.get().menuViews['mapTrack']);
    if (track?.region !== regionId) return null;
    if (Math.hypot(track.x - tx, track.y - ty) < TRACK_DONE_TILES) {
      notices.toast(MAP_STRINGS.trackArrived.replace('{name}', track.name), 'track');
      settings.set({ menuViews: { ...settings.get().menuViews, mapTrack: '' } });
      return null;
    }
    return track;
  };
  /** `bag` is the swap button, and `left` and `top` where the canvas is on the page, all in CSS px. */
  return (now: number, hidden: boolean, bag: Rect | undefined, left: number, top: number): void => {
    view.hidden = hidden;
    if (view.button.hidden || !bag) return;
    const at = minimapRect(bag, settings.get().hudScale, settings.get().handedness === 'left');
    view.place(left + at.x, top + at.y);
    const me = state.entities.comps.pos[who];
    if (!me) return;
    const fog = state.map.fog[regionId] ?? {};
    // Counting the fog is a few hundred reads, so it runs about four times a second.
    if (now - revealedAt > 250) {
      revealedAt = now;
      revealed = countRevealed(fog);
    }
    const tx = Math.floor(me.x / 256 / 16);
    const ty = Math.floor((me.y / 256 - 1) / 16);
    const sheet = groundSheet(regionId, fog, tx, ty);
    // Where requests go next changes with the hour and the steps, not with each frame.
    if (now - placesAt > 500) {
      placesAt = now;
      places = requestMarks(state, who, mapCtx);
    }
    const track = tracked(tx, ty);
    view.update(
      fog,
      tx,
      ty,
      revealed,
      sheet ? [] : [...places, ...scents(state, who)],
      // In a house there is no sheet, and the small map keeps the room it is in.
      !sheet && ty >= landEnd(regionId) ? undefined : mapMask(regionId, sheet),
      sheet ? `${sheet.label}:${sheet.rooms.length}` : '',
      sheet ? null : track,
    );
  };
}
