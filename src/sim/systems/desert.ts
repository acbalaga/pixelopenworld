import { DESERT } from '../../content/balance/desert';
import { CAMP_RING, campOn, inMirage } from '../../content/world/camps';
import { FIXTURES } from '../../content/world/fixtures';
import { sandstormStart } from '../../content/world/weather';
import { inDesert } from '../desert';
import { isPresent } from '../fixturePresent';
import { countItem } from '../items';
import { getComp, query } from '../kernel/entities';
import { emit } from '../kernel/events';
import { px } from '../kernel/fixed';
import type { SimState } from '../state';
import { feetTile } from '../tide';
import { currentWeather, dayIndex, minuteOfDay } from '../time';
import { nudge } from './movement';

/**
 * The Glass Desert's own turn of a tick (POW-M9-06): the caravan's wagons block only at the well they
 * stand at, the city moves at dawn and never on top of anybody, and a sandstorm gives its warning and
 * then leans on whoever is out in it.
 */
export function desertSystem(state: SimState): void {
  if (!inDesert(state)) return;
  if (state.tick % 15 === 0) wagons(state);
  dawn(state);
  storm(state);
}

/** What stands only at times is solid only then. */
function wagons(state: SimState): void {
  for (const id of query(state.entities, 'fixture', 'body')) {
    const def = FIXTURES[getComp(state.entities, id, 'fixture')?.kind ?? ''];
    const body = getComp(state.entities, id, 'body');
    if (!def?.when || !def.size || def.type !== 'decor' || !body) continue;
    body.solid = isPresent(state, id, def);
  }
}

function dawn(state: SimState): void {
  const day = dayIndex(state.worldTick);
  const before = dayIndex(state.worldTick - 1);
  if (day === before) return;
  const camp = campOn(day);
  if (camp.id === campOn(before).id) return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const p = getComp(state.entities, who, 'pos');
    if (!p) continue;
    const t = feetTile(p);
    const inside = inMirage(state.region, t.x, t.y);
    const [rx, ry] = [camp.x + CAMP_RING.x, camp.y + CAMP_RING.y];
    // Asleep where the wagons are about to stand: they wake you, and you stand clear of them.
    if (t.x >= rx && t.x < rx + CAMP_RING.w && t.y >= ry && t.y < ry + CAMP_RING.h)
      p.y = px((ry + CAMP_RING.h + 2) * 16);
    emit(state.events, { type: 'campMoved', who, to: camp.id, inside });
  }
}

function storm(state: SimState): void {
  if (state.region === undefined) return;
  if (!state.weatherOverride) {
    const start = sandstormStart(state.region, state.seed, dayIndex(state.worldTick));
    const today = dayIndex(state.worldTick) === dayIndex(state.worldTick - 1);
    const early = start === null ? -1 : start - DESERT.storm.charmMinutes;
    if (
      early >= 0 &&
      today &&
      minuteOfDay(state.worldTick) >= early &&
      minuteOfDay(state.worldTick - 1) < early
    )
      for (const who of query(state.entities, 'avatar', 'inventory')) {
        const inv = getComp(state.entities, who, 'inventory');
        if (inv && countItem(inv, 'item.camel_bell') > 0)
          emit(state.events, { type: 'charmBell', who, of: 'sandstorm' });
      }
    const at = start === null ? -1 : start - DESERT.storm.warnMinutes;
    if (
      at >= 0 &&
      minuteOfDay(state.worldTick) >= at &&
      minuteOfDay(state.worldTick - 1) < at &&
      today
    )
      emit(state.events, { type: 'stormWarning' });
  }
  if (currentWeather(state) !== 'sandstorm') return;
  for (const who of query(state.entities, 'avatar', 'pos')) {
    const p = getComp(state.entities, who, 'pos');
    const f = getComp(state.entities, who, 'fighter');
    if (!p || f?.state === 'dead' || state.taming?.mounted) continue;
    const t = feetTile(p);
    if (inMirage(state.region, t.x, t.y)) continue;
    // In the lee of a wall there is no wind to speak of.
    if (state.world && state.world.solidAt(t.x + 1, t.y) === 1) continue;
    nudge(state, who, -DESERT.storm.push, 0);
  }
}
