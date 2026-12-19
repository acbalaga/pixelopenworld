/** The saved shape of the quay stalls (POW-M8-06 C2e). Kept apart so the state module can load it. */

export interface QuayState {
  /** The day the counts belong to. */
  day: number;
  /** Units bought today, by `stall|item`. */
  bought: Record<string, number>;
}

export const newQuay = (): QuayState => ({ day: -1, bought: {} });

export function normalQuay(raw: QuayState | undefined): QuayState {
  if (!raw || typeof raw !== 'object') return newQuay();
  const bought: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw.bought ?? {}))
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) bought[k] = Math.floor(v);
  return { day: Number.isInteger(raw.day) ? raw.day : -1, bought };
}
