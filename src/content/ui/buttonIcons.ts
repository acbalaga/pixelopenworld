/**
 * Icon sprite id for each on-screen button. Technique buttons take their icon from the technique.
 * Kept apart from the drawings (`sprites/ui/icons.ts`), which are baked and must stay out of the game's
 * download.
 */
export const BUTTON_ICONS: Readonly<Record<string, string>> = {
  attack: 'ui.icon_attack',
  dodge: 'ui.icon_dodge',
  guard: 'ui.icon_guard',
  context: 'ui.icon_context',
  menu: 'ui.icon_menu',
  bag: 'ui.icon_bag',
  swap: 'ui.icon_haggle',
};
