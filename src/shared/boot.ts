/**
 * Startup stages (design/09 Startup, POW-M7-12). The game reports each stage as a DOM event and
 * the shell's splash fills its bar from them. The shell and the game share only this file.
 */
export const BOOT_EVENT = 'pow:boot';

/** In order. `title` means the first screen is drawn and the splash may go. */
export const BOOT_STAGES = ['shell', 'code', 'saves', 'art', 'region', 'title'] as const;
export type BootStage = (typeof BOOT_STAGES)[number];

/** Cells lit (of ten) once a stage is done. Saves are quick, art is the long one. */
export const BOOT_CELLS: Readonly<Record<BootStage, number>> = {
  shell: 1,
  code: 4,
  saves: 5,
  art: 8,
  region: 9,
  title: 10,
};

/** While the game code downloads, the bar lights one more cell this often, up to `code - 1`. */
export const BOOT_CREEP_MS = 900;

/** Reports a stage from the game. Harmless when no splash is listening. */
export function reportBoot(stage: BootStage): void {
  document.dispatchEvent(new CustomEvent(BOOT_EVENT, { detail: stage }));
}
