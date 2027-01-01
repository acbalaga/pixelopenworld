/**
 * The app icons a player can choose from, and where their files are. The pictures are drawn in
 * `content/sprites/ui/appIcons.ts`, and `npm run bake` writes the files.
 *
 * Chrome offers a new icon to people who have the game installed only when its address changes, so
 * a new drawing needs new file names.
 */
export const APP_ICONS = ['gate', 'mossling', 'traveler', 'mill'] as const;
export type AppIcon = (typeof APP_ICONS)[number];

/** The icon in the page as it is served. */
export const DEFAULT_ICON: AppIcon = 'gate';

/** `apple-180` is the one an iPhone or iPad takes. */
export type IconFile = '192' | '512' | 'maskable-512' | 'apple-180';

export const iconPath = (id: AppIcon, file: IconFile): string => `/icons/${id}-${file}.png`;

/** Each icon has a manifest of its own, the same in everything but the icon. */
export const manifestPath = (id: AppIcon): string =>
  id === DEFAULT_ICON ? '/manifest.webmanifest' : `/manifest-${id}.webmanifest`;
