import { roleOf } from '../../content/creatures/roles';
import type { RoomDef } from '../../content/world/fixtures';
import { interiorsOf } from '../../content/world/interiors';
import { inSettlement } from '../../content/world/settlements';
import { Terrain } from '../../content/world/tileset';
import { MUSIC_TUNABLES as T } from '../../content/balance/audio';
import { inHub } from '../../sim/festival';
import { getComp, type EntityId } from '../../sim/kernel/entities';
import { SUBPX } from '../../sim/kernel/fixed';
import { isNight } from '../../sim/patrol/rules';
import type { AiState, SimState } from '../../sim/state';
import { isSwimming } from '../../sim/swim';
import { playerInTown } from '../../sim/travelers/near';
import { Conductor, type Scene } from './conductor';
import type { AudioEngine } from './engine';

const TILE = 16 * SUBPX;
/** Not in a fight with anyone, whatever they are looking at. */
const AT_PEACE: ReadonlySet<AiState> = new Set([
  'idle',
  'wander',
  'leash',
  'flee',
  'warn',
  'follow',
  'buried',
]);

/** Reads the music's scene out of the game's state. */
export function sceneOf(state: SimState, who: EntityId, room: RoomDef): Scene {
  const region = state.region === 'slice' ? 'dawnmeadow' : (state.region ?? '');
  const p = getComp(state.entities, who, 'pos');
  const tx = p ? Math.floor(p.x / TILE) : 0;
  const ty = p ? Math.floor((p.y - SUBPX) / TILE) : 0;
  let foes = state.duel?.begun ? T.crowd : 0;
  let great = false;
  const { ai, fighter, boss, combatant } = state.entities.comps;
  for (const id of ai.keys()) {
    const a = ai[id];
    if (!a || a.target !== who || AT_PEACE.has(a.state) || fighter[id]?.state === 'dead') continue;
    foes++;
    const role = roleOf(combatant[id]?.kind ?? '');
    if ((boss[id] && !boss[id]?.resolved) || role === 'miniboss' || role === 'boss') great = true;
  }
  let spot: Scene['spot'] = 'open';
  // In the dark that listens, the player has to as well.
  if (room.deaf) spot = 'hush';
  else if (!room.outdoors)
    spot = interiorsOf(region).some((i) => i.rooms().some((r) => r.id === room.id))
      ? 'indoors'
      : 'below';
  else if (state.boats?.aboard) spot = 'sea';
  else if (inHub(state, who)) spot = 'fair';
  else if (inSettlement(region, tx, ty) || playerInTown(state, region)) spot = 'town';
  return { region, night: isNight(state), spot, foes, great };
}

/** What a boot says to the ground. */
function footfall(t: number, room: RoomDef): string {
  switch (t) {
    case Terrain.Planks:
    case Terrain.Deck:
    case Terrain.GiltFloor:
      return 'sfx.step_wood';
    case Terrain.Cobble:
    case Terrain.Slate:
    case Terrain.Scree:
    case Terrain.Cave:
    case Terrain.Court:
    case Terrain.OldPaving:
    case Terrain.WhitePave:
    case Terrain.StormRock:
    case Terrain.UnderCobble:
    case Terrain.KingRoad:
    case Terrain.RedFloor:
    case Terrain.Glass:
    case Terrain.Ice:
      return 'sfx.step_stone';
    case Terrain.Snow:
    case Terrain.DeepSnow:
      return 'sfx.step_snow';
    case Terrain.Sand:
    case Terrain.Dune:
    case Terrain.Drove:
    case Terrain.SaltPan:
    case Terrain.Salt:
      return 'sfx.step_sand';
    case Terrain.WetSand:
    case Terrain.LowBog:
    case Terrain.Wade:
    case Terrain.Murk:
    case Terrain.OrangeMud:
      return 'sfx.step_wet';
    default:
      return room.outdoors ? 'sfx.step' : 'sfx.step_stone';
  }
}

/** Sub-pixels from one footfall to the next, and farther than this in one look is not walking. */
const STRIDE = 26 * SUBPX;
const LEAP = 20 * SUBPX;

/**
 * The game's ear: call it once a drawn frame. It looks for a new scene four times a second and puts a
 * sound under the player's feet.
 */
export class Listener {
  private readonly conductor = new Conductor();
  private lookAt = 0;
  private last: { x: number; y: number } | null = null;
  private walked = 0;

  constructor(private readonly audio: AudioEngine) {}

  frame(state: SimState, who: EntityId, room: RoomDef, nowMs: number): void {
    if (this.audio.ready) this.feet(state, who, room);
    // It looks before the first tap too, so the first tune made is this place's and not the title's.
    if (nowMs < this.lookAt) return;
    this.lookAt = nowMs + 250;
    const s = sceneOf(state, who, room);
    const cue = this.conductor.step(s, this.audio.now, this.audio.playing);
    this.audio.setMusic(cue.track, cue.fade, cue.fresh);
    // The land's fight is made while it is still quiet, so it is there when the first blow lands.
    const ahead = this.conductor.ahead(s);
    if (ahead && this.audio.playing) this.audio.prepare(ahead);
  }

  private feet(state: SimState, who: EntityId, room: RoomDef): void {
    const p = getComp(state.entities, who, 'pos');
    if (!p) return;
    const was = this.last;
    this.last = { x: p.x, y: p.y };
    const d = was ? Math.hypot(p.x - was.x, p.y - was.y) : 0;
    if (d === 0 || d > LEAP) return;
    this.walked += d;
    if (this.walked < STRIDE) return;
    this.walked = 0;
    if (
      state.boats?.aboard ||
      state.rail ||
      getComp(state.entities, who, 'fighter')?.state === 'dodge'
    )
      return;
    if (isSwimming(state, who)) this.audio.playSfx('sfx.oar');
    else {
      const t = state.world?.terrainAt?.(
        Math.floor(p.x / TILE),
        Math.floor((p.y - SUBPX) / TILE),
        0,
      );
      this.audio.playSfx(footfall(t ?? 0, room));
    }
  }
}
