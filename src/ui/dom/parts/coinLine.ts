import { UI_STRINGS as S } from '../../../content/strings/ui';
import { el, put } from './dom';
import { uiIcon } from './icon';

/** The purse: a coin and the number, with the word for readers. */
export function coinLine(coin: string | number): HTMLElement {
  return put(
    el('p', 'pow-coin'),
    uiIcon('coin'),
    el('span', 'pow-sr', `${S.coin}: `),
    el('span', '', String(coin)),
  );
}
