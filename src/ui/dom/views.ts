import type { SettingsStore } from '../../platform/settings';

/** A remembered choice of how a tab is laid out, or the first allowed one (POW-M8-29). */
export function viewOf<T extends string>(st: SettingsStore, key: string, allowed: readonly T[]): T {
  const v = st.get().menuViews[key] as T | undefined;
  return v !== undefined && allowed.includes(v) ? v : allowed[0]!;
}

export function setView(st: SettingsStore, key: string, value: string): void {
  st.set({ menuViews: { ...st.get().menuViews, [key]: value } });
}
