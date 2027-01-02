import type { EntityId } from './kernel/entities';
import type { SimState } from './state';

/**
 * Planning the land, and moving and taking down what stands on it (POW-M12-35), come in with the page
 * that asks for them (`platform/lateText`), so a start does not carry them (`homeWorks.ts`).
 */
export type HomeOp =
  | 'build'
  | 'upgrade'
  | 'claim'
  | 'giveUp'
  | 'move'
  | 'takeDown'
  | 'plan'
  | 'unplan'
  | 'clearPlan'
  | 'layOut'
  | 'buildPlan';

export interface HomeAsk {
  op: HomeOp;
  kind?: string;
  x?: number;
  y?: number;
  id?: number;
  station?: string;
  /** The land a plan is for. */
  site?: string;
}

type HomeWorks = (state: SimState, who: EntityId, c: HomeAsk) => boolean;

let works: HomeWorks | null = null;
export const bringHomeWorks = (w: HomeWorks): void => {
  works = w;
};
export const homeWorks = (): HomeWorks | null => works;
