import { OUTDOORS } from '../content/world/rooms';
import { SettingsStore } from '../platform/settings';
import { Camera } from '../render/camera';
import type { HomePen } from '../render/homeView';
import { CombatFeedback } from '../render/feedback';
import { Canvas2DRenderer } from '../render/renderer';
import type { SkillFx } from '../render/skillFx';
import { type SimState } from '../sim/state';

import type { Late } from '../platform/lateCode';
import type { Atlas } from '../render/atlas';
import type { FxRoom } from '../render/dungeonFx';
import type { ViewportInfo } from '../render/viewport';
import type { EntityId } from '../sim/kernel/entities';
import type { Avatar } from '../sim/state';
import type { lateDraw } from '../ui/dom/lateSheets';
import type { PixelFont } from '../ui/text/pixelFont';
import type { Look } from './look';

/** What every part of the picture draws with. Made once by `startGame`. */
export interface Scene extends Look {
  state: SimState;
  who: EntityId;
  regionId: string;
  atlas: Atlas;
  renderer: Canvas2DRenderer;
  camera: Camera;
  settings: SettingsStore;
  /** The avatar's place and facing in the sim. */
  apos: { x: number; y: number };
  avatar: Avatar;
  feedback: CombatFeedback;
  /** What only crafts, dungeons and far lands draw, once its code is in. */
  drawn: Late<LateDraw>;
  desertView: Late<InstanceType<LateDraw['DesertView']>>;
  crownView: Late<InstanceType<LateDraw['CrownView']>>;
  /** The drawings of spells and skills, or null until their code is in (POW-M9-21). */
  skillFx: SkillFx | null;
  /** What the dungeon drawings draw through (POW-M8-12), and the player's land. */
  pen: HomePen;
  fonts: { small: PixelFont; large: PixelFont };
  /** Free flight, with no game running under it (`?fly=1`). */
  fly: boolean;
  live: Live;
}

/** What more than one part sets while the game runs. None of it is saved. */
export interface Live {
  /** The sheets that are up. While any is, the keys are not the game's. */
  open: Set<OpenSheet>;
  /** When the view last cut to another place: it fades up from black since then. */
  fadeAt: number;
  /** Who has work for the player may have changed. */
  giverMarksDue: boolean;
  /** The last time away this session, for the Routines tab's cap bar (POW-M7-20). */
  lastAwayMs: number | null;
}

export type OpenSheet =
  | 'menu'
  | 'mirror'
  /** A talk, a station or a board. */
  | 'talk'
  | 'card'
  | 'mail'
  | 'party'
  | 'guild'
  | 'pit'
  | 'plot'
  | 'house'
  /** A piece of furniture, or old writing. */
  | 'piece'
  | 'pen'
  | 'boat'
  | 'rail'
  | 'market'
  | 'quay'
  | 'stall';

/** What one frame of the picture has worked out before its parts are drawn. */
export interface Frame {
  now: number;
  /** Ms since the last frame. */
  dt: number;
  /** The avatar's feet, world px, between the last two ticks. */
  x: number;
  y: number;
  shake: { x: number; y: number };
  room: Room;
  /** The camera's box, world px. */
  view: { x: number; y: number; w: number; h: number };
  /** Between a cart tunnel's mouths there is nothing to see (POW-M8-07 part D). */
  tunnel: boolean;
  /**
   * A dark room shows telegraphs, the avatar and the ground at their feet, and nothing else, until a
   * torch is lit or a lantern is held (M4-08, POW-M8-12).
   */
  dark: boolean;
  /** The dungeon room the avatar is in, if it has drawings of its own. */
  drawnRoom: FxRoom | undefined;
  v: ViewportInfo;
}

export type LateDraw = typeof lateDraw;
export type Room = typeof OUTDOORS;
