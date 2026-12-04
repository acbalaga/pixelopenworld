import { UI_STRINGS } from '../../content/strings/ui';
import { UPRIGHT_GLYPH } from '../../content/ui/deviceIcons';
import {
  commitDevice,
  currentOrientation,
  needsUpright,
  onOrientation,
} from '../../platform/device';

const SVG_NS = 'http://www.w3.org/2000/svg';
const S = UI_STRINGS.upright;

/** The glyph as crisp SVG rects in the text color. Decorative. */
function glyph(): SVGElement {
  const rows = UPRIGHT_GLYPH;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${rows[0]?.length ?? 0} ${rows.length}`);
  svg.setAttribute('class', 'pow-upright-glyph');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('shape-rendering', 'crispEdges');
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '#') continue;
      const r = document.createElementNS(SVG_NS, 'rect');
      r.setAttribute('x', String(x));
      r.setAttribute('y', String(y));
      r.setAttribute('width', '1');
      r.setAttribute('height', '1');
      svg.appendChild(r);
    }
  });
  return svg;
}

/**
 * The upright card (design/09, D35): on a phone held sideways it covers everything, title and
 * world alike, and the frame loop holds behind it. Returns `held`, true while it shows.
 */
export function installUprightCard(): { held: () => boolean } {
  const cls = commitDevice();
  if (cls !== 'phone') return { held: () => false };
  const card = document.createElement('div');
  card.className = 'pow-upright';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'pow-upright-title');
  const h = document.createElement('h2');
  h.id = 'pow-upright-title';
  h.textContent = S.title;
  const p = document.createElement('p');
  p.textContent = S.body;
  card.appendChild(glyph() as unknown as HTMLElement);
  card.appendChild(h);
  card.appendChild(p);
  document.body.appendChild(card);
  let held = false;
  const show = (on: boolean): void => {
    held = on;
    card.hidden = !on;
    // Nothing under the card takes focus or a tap while it shows.
    document.getElementById('ui-root')?.toggleAttribute('inert', on);
  };
  show(needsUpright(cls, currentOrientation()));
  onOrientation((o) => show(needsUpright(cls, o)));
  return { held: () => held };
}
