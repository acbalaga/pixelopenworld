import { CLAIM_OFFER, CLAIM_STRINGS } from '../content/strings/claims';
import { CLAIMS, claimCrate, claimOfFixture } from '../content/world/claims';
import { UNWRITTEN } from '../content/world/unwritten/region';
import { fill } from '../shared/text';
import { claimPrice } from '../sim/automation/claims';
import type { Notices } from '../ui/dom/notices';
import type { Sheets } from './sheets';

/**
 * A press on something of the player's own (POW-M12-35) opens the page it stands for: a corner post the
 * land's, the stable the companions', a claim's crate the workers'. The sign at a claim nobody has bought
 * says what it is and who sells it. Returns false for anything else.
 */
export function pressOwn(kind: string, region: string, menu: Sheets['menu'], n: Notices): boolean {
  const go = (...at: ['chronicle' | 'routines', string, string]): true => {
    menu.do((m) => m.goTo(...at));
    return true;
  };
  if (kind === 'fixture.home_post')
    return go('chronicle', 'chronicle', region === UNWRITTEN ? 'far' : 'home');
  if (kind === 'fixture.home_stable') return go('chronicle', 'chronicle', 'people');
  const id = claimOfFixture(kind);
  const c = id === null ? undefined : CLAIMS[id];
  if (!c) return false;
  if (kind === claimCrate(c.id)) return go('routines', 'routinesPage', 'workers');
  const { coin, renown } = claimPrice(c.id)!;
  n.toast(fill(CLAIM_OFFER, { name: CLAIM_STRINGS[c.name] ?? '', coin, renown }), kind);
  return true;
}
