/**
 * Jory's timetable (POW-M8-08 part C2, request r10). When a lever is thrown while the request is
 * under way and every junction then stands as the timetable has it, the request's flag is set. The
 * flag is set only while the request is active, so levers set long before do not finish it on the
 * spot. Reads this tick's `railLever` events; never scans the world otherwise.
 */
import { IV_TIMETABLE } from '../../content/world/rails/ironvale';
import { IV_REQUEST_FLAGS } from '../../content/pois/ironvaleRequestSites';
import { getComp } from '../kernel/entities';
import { emit } from '../kernel/events';
import { railNet } from '../railRide';
import type { SimState } from '../state';
import { leverThrown } from './rails';

const REQUEST = 'request.iv_signals';

export function railSignalsSystem(state: SimState): void {
  for (const e of state.events.list) {
    if (e.type !== 'railLever') continue;
    const j = getComp(state.entities, e.who, 'journal');
    if (!j || j.requests[REQUEST]?.state !== 'active') continue;
    if (j.flags.includes(IV_REQUEST_FLAGS.signals)) continue;
    const net = railNet(state);
    if (!net) continue;
    const set = Object.entries(IV_TIMETABLE).every(
      ([node, thrown]) => leverThrown(state, net, node) === thrown,
    );
    if (!set) continue;
    j.flags.push(IV_REQUEST_FLAGS.signals);
    emit(state.events, { type: 'flagSet', who: e.who, flag: IV_REQUEST_FLAGS.signals });
  }
}
