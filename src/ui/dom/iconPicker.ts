import { APP_ICONS, iconPath, type AppIcon } from '../../content/ui/appIcons';
import { UI_STRINGS } from '../../content/strings/ui';
import { chooseIcon, chosenIcon } from '../../platform/pwa';
import { el, put } from './parts/dom';

const S = UI_STRINGS.appIcon;

/** The row of app icons to choose from, for the install sheet and System. */
export function createIconPicker(): HTMLElement {
  const row = el('div', 'pow-app-icons');
  row.setAttribute('role', 'radiogroup');
  row.setAttribute('aria-label', S.heading);
  const cards = APP_ICONS.map((id) => {
    const b = el('button', 'pow-app-icon');
    b.type = 'button';
    b.dataset.icon = id;
    b.setAttribute('role', 'radio');
    const pic = el('img');
    pic.src = iconPath(id, '192');
    pic.width = 56;
    pic.height = 56;
    pic.alt = '';
    put(b, pic, el('span', undefined, S.names[id]));
    b.addEventListener('click', () => {
      chooseIcon(id);
      show(id);
    });
    row.appendChild(b);
    return { b, id };
  });
  const show = (now: AppIcon): void => {
    for (const { b, id } of cards) b.setAttribute('aria-checked', String(id === now));
  };
  show(chosenIcon());
  return row;
}
