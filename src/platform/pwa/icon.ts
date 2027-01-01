import {
  APP_ICONS,
  DEFAULT_ICON,
  iconPath,
  manifestPath,
  type AppIcon,
} from '../../content/ui/appIcons';

const ICON_KEY = 'pow.icon';

/** The icon the player chose on this device. */
export function chosenIcon(): AppIcon {
  try {
    const v = localStorage.getItem(ICON_KEY);
    return APP_ICONS.find((id) => id === v) ?? DEFAULT_ICON;
  } catch {
    return DEFAULT_ICON;
  }
}

/** Remembers the choice. Where storage is blocked it holds until the page closes. */
export function keepIcon(id: AppIcon): void {
  try {
    localStorage.setItem(ICON_KEY, id);
  } catch {
    // The page still shows it.
  }
}

/**
 * Points the page at an icon, which is what a browser reads when the game is installed or added to
 * a home screen. Each link is replaced and not edited: Safari can miss an edited one.
 */
export function showIcon(id: AppIcon): void {
  for (const [rel, href] of [
    ['manifest', manifestPath(id)],
    ['icon', iconPath(id, '192')],
    ['apple-touch-icon', iconPath(id, 'apple-180')],
  ] as const) {
    const old = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
    if (!old || old.getAttribute('href') === href) continue;
    const link = old.cloneNode() as HTMLLinkElement;
    link.setAttribute('href', href);
    old.replaceWith(link);
  }
}
