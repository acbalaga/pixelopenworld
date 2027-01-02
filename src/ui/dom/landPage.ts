import { LAND_STRINGS as S } from '../../content/strings/land';
import { fill } from '../../shared/text';
import { footprint, structure } from '../../sim/homestead';
import { standingOn } from '../../sim/homeWorks';
import { getComp } from '../../sim/kernel/entities';
import { homeSite, type Site } from '../../sim/sites';
import type { SimState } from '../../sim/state';
import { feetTile } from '../../sim/tide';
import {
  builtCard,
  builtRows,
  ghostAt,
  kindChips,
  movedTo,
  nearestFit,
  nextSteps,
  planView,
  stationsLeft,
  type Placing,
} from '../menu/landModel';
import { structureName } from '../menu/ownMarks';
import { landPicture } from './landPicture';
import { button, type MenuHost } from './menuHost';
import { el, put } from './parts';

/**
 * The page of a piece of the player's land (POW-M12-35): the homestead's in the Chronicle, and the same
 * desk on an outpost's card. Something picked is placed on the picture with a tap or the four arrows, and
 * either built there or put on the plan.
 */

/** What is being done on the page now. One at a time, and none of it is saved. */
interface Desk {
  site: string;
  /** Something to place. A workshop waits for its station first. */
  placing: (Placing & { asks?: boolean }) | null;
  /** The structure whose card is open, and whether it is being moved. */
  open: number | null;
  moving: boolean;
  /** Take down was tapped once. */
  sure: boolean;
  at: { x: number; y: number };
  /** What was there is built or planned: the next one goes beside it. */
  hop: boolean;
}

let desk: Desk | null = null;

/** Puts down whatever was in hand: the tab was left. */
export const resetLand = (): void => {
  desk = null;
};

const clean = (on: Site, at: { x: number; y: number }): Desk => ({
  ...{ site: on.id, placing: null, open: null, moving: false, sure: false, at, hop: false },
});

/** Where something new is first tried: by the player if they are here, or by the Waystone. */
function start(state: SimState, who: number, on: Site): { x: number; y: number } {
  const p = getComp(state.entities, who, 'pos');
  if (p && standingOn(state, who)?.id === on.id) return feetTile(p);
  return { x: on.stone.x + 4, y: on.stone.y + 4 };
}

/**
 * What the page shows, for the Menu's redraw check. A desk with nothing in hand looks the same as no desk
 * at all, so drawing the page never asks for it to be drawn again under the player's finger.
 */
export function landSignature(state: SimState, who: number, on = homeSite(state)): unknown {
  const p = getComp(state.entities, who, 'pos');
  const d = desk?.site === on.id ? desk : null;
  if (d) settle(state, who, on, d);
  return [
    d && (d.placing || d.open !== null) ? d : null,
    on.built.map((b) => [b.id, b.tier, b.x, b.y, builtCard(state, who, on, b)]),
    planView(state, who, on),
    nextSteps(state, who, on),
    standingOn(state, who)?.id === on.id && p ? feetTile(p) : null,
  ];
}

export function landPage(h: MenuHost, body: HTMLElement): void {
  const { state } = h.deps.read();
  if (!state.homestead.deed) return;
  const wrap = el('div', 'pow-homestead');
  put(body, wrap);
  landDesk(h, wrap, homeSite(state));
}

/** The desk for one site. */
export function landDesk(h: MenuHost, box: HTMLElement, on: Site): void {
  const { state, who } = h.deps.read();
  if (desk?.site !== on.id) desk = clean(on, start(state, who, on));
  const d = desk;
  settle(state, who, on, d);
  const set = (next: Partial<Desk>): void => {
    desk = { ...clean(on, d.at), ...next };
    h.redraw();
  };
  const place = (p: Placing): void =>
    set({ placing: p, at: nearestFit(state, who, on, p, start(state, who, on)) });
  const here = standingOn(state, who)?.id === on.id;
  const ghost =
    d.placing && !d.placing.asks ? ghostAt(state, who, on, d.placing, d.at.x, d.at.y) : null;
  const moved = d.moving && d.open !== null ? structure(state, d.open)?.b : undefined;
  const move = moved ? movedTo(state, who, moved, d.at.x, d.at.y) : null;
  const pos = getComp(state.entities, who, 'pos');
  const drawn = ghost ?? move;
  const fits = ghost ? ghost.plan === null : move?.why === null;
  const tap = (x: number, y: number): void => {
    if (drawn) {
      // The middle of it goes where the finger is.
      const at = { x: x - Math.floor(drawn.w / 2), y: y - Math.floor(drawn.h / 2) };
      desk = { ...d, at, hop: false };
      h.redraw();
      return;
    }
    const hit = on.built.find((b) => {
      const r = footprint(b);
      return x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
    });
    set({ open: hit?.id ?? null });
  };
  put(
    box,
    // With something in hand the room goes to it and its buttons.
    drawn ? null : el('p', 'pow-hint', here ? S.intro : S.away),
    landPicture(
      state,
      on,
      {
        ghost: drawn && { ...drawn, fits },
        open: d.open,
        player: here && pos ? feetTile(pos) : null,
      },
      tap,
    ),
  );
  if (drawn) put(box, arrows(h, d));
  if (ghost && d.placing) put(box, placing(h, on, d, d.placing, ghost));
  else if (moved && move) put(box, moving(h, on, d, structureName(moved), move.why));
  else if (d.open !== null) put(box, card(h, on, d, set));
  else {
    const next = nextSteps(state, who, on);
    put(box, el('h3', 'pow-group-title', S.nextHead));
    if (next.length === 0) put(box, el('p', 'pow-hint', S.nextDone));
    for (const n of next) {
      const go = n.place
        ? button(S.addNext, `next-${n.key}`, () => place(n.place!))
        : button(n.label, `next-${n.key}`, () => set({ open: n.open! }));
      if (!n.place) go.textContent = S.planShow;
      put(
        box,
        put(
          el('section', 'pow-card'),
          el('h4', 'pow-card-title', n.label),
          el('p', '', n.why),
          el('p', 'pow-bestiary-count', n.cost),
          go,
        ),
      );
    }
  }
  if (!drawn) {
    put(box, el('h3', 'pow-group-title', S.pickHead), kinds(state, on, place, set));
    if (d.placing?.asks) put(box, stations(state, on, place));
  }
  put(box, ...plan(h, on, set), ...built(on, set));
}

/** What was placed stands now, or is planned: the desk goes on to the next spot, or is done. */
function settle(state: SimState, who: number, on: Site, d: Desk): void {
  if (d.open !== null && !on.built.some((b) => b.id === d.open)) [d.open, d.moving] = [null, false];
  const p = d.placing;
  if (!p || p.asks || !d.hop) return;
  const full = kindChips(state, on).find((k) => k.kind === p.kind)?.full ?? true;
  const taken = [...on.built, ...(state.homestead.plan ?? [])].some(
    (b) => b.kind === p.kind && b.x === d.at.x && b.y === d.at.y,
  );
  if (!taken) return;
  d.hop = false;
  if (full || p.station) d.placing = null;
  else {
    const { w } = footprint({ kind: p.kind, ...d.at });
    d.at = nearestFit(state, who, on, p, { x: d.at.x + w, y: d.at.y });
  }
}

/** The four arrows: a finger is wider than a tile. */
function arrows(h: MenuHost, d: Desk): HTMLElement {
  const box = el('div', 'pow-chipbar pow-land-nudge');
  for (const [key, dx, dy] of [
    ['left', -1, 0],
    ['up', 0, -1],
    ['down', 0, 1],
    ['right', 1, 0],
  ] as const)
    put(
      box,
      button(
        S.nudge[key],
        `nudge-${key}`,
        () => {
          desk = { ...d, hop: false, at: { x: d.at.x + dx, y: d.at.y + dy } };
          h.redraw();
        },
        'pow-chipbtn',
      ),
    );
  return box;
}

const actions = (...kids: (HTMLElement | null)[]): HTMLElement =>
  put(el('div', 'pow-card-actions'), ...kids);

/** What is in hand: what it gives and costs, and the two things that can be done with it. */
function placing(
  h: MenuHost,
  on: Site,
  d: Desk,
  p: Placing,
  g: ReturnType<typeof ghostAt>,
): HTMLElement {
  const ask = (op: 'build' | 'plan'): void => {
    h.deps.send({
      ...{ type: 'homestead', op, kind: p.kind, x: g.x, y: g.y },
      ...(op === 'plan' ? { site: on.id } : {}),
      ...(p.station ? { station: p.station } : {}),
    });
    d.at = { x: g.x, y: g.y };
    d.hop = true;
  };
  const build = button(S.build, 'land-build', () => ask('build'), 'pow-button pow-primary');
  build.disabled = g.build !== null;
  const later = button(S.plan, 'land-plan', () => ask('plan'));
  later.disabled = g.plan !== null;
  // One line says what stands in the way: of the spot first, then of paying for it.
  const why = g.plan ?? g.build;
  return put(
    el('section', 'pow-card'),
    el('h3', 'pow-card-title', structureName(p)),
    el('p', '', g.gives),
    el('p', 'pow-bestiary-count', g.cost),
    p.kind === 'waystone' ? el('p', 'pow-hint', S.stoneSpot) : null,
    el('p', g.plan ? 'pow-stuck' : 'pow-hint', why ?? S.fits),
    actions(
      build,
      later,
      button(S.cancel, 'land-cancel', () => done(h)),
    ),
  );
}

function done(h: MenuHost): void {
  desk = null;
  h.redraw();
}

function moving(h: MenuHost, on: Site, d: Desk, name: string, why: string | null): HTMLElement {
  const go = button(
    S.moveHere,
    'land-move',
    () => {
      h.deps.send({ type: 'homestead', op: 'move', id: d.open!, ...d.at });
      desk = { ...clean(on, d.at), open: d.open };
    },
    'pow-button pow-primary',
  );
  go.disabled = why !== null;
  return put(
    el('section', 'pow-card'),
    el('p', '', fill(S.moving, { name: name.toLowerCase() })),
    el('p', why ? 'pow-stuck' : 'pow-hint', why ?? S.fits),
    actions(
      go,
      button(S.cancel, 'land-cancel', () => done(h)),
    ),
  );
}

/** A structure's card: what it is, what raising it gives, and moving it or taking it down. */
function card(
  h: MenuHost,
  on: Site,
  d: Desk,
  set: (next: Partial<Desk>) => void,
): HTMLElement | null {
  const { state, who } = h.deps.read();
  const b = on.built.find((x) => x.id === d.open);
  if (!b) return null;
  const c = builtCard(state, who, on, b);
  const box = put(
    el('section', 'pow-card'),
    el('h3', 'pow-card-title', `${c.name}. ${c.tier}`),
    c.works ? el('p', '', c.works) : null,
  );
  const r = c.raise;
  if (r) {
    const up = button(
      r.label,
      `raise-${c.id}`,
      () => h.deps.send({ type: 'homestead', op: 'upgrade', id: c.id }),
      'pow-button pow-primary',
    );
    up.disabled = r.why !== null;
    put(
      box,
      el('p', '', r.gives),
      el('p', 'pow-bestiary-count', r.cost),
      r.why ? el('p', 'pow-hint', r.why) : null,
      actions(up),
    );
  } else put(box, el('p', 'pow-hint', S.top));
  const row: HTMLButtonElement[] = [];
  if (c.move !== undefined) {
    const go = button(S.move, `move-${c.id}`, () =>
      set({ open: c.id, moving: true, at: { x: b.x, y: b.y } }),
    );
    go.disabled = c.move !== null;
    row.push(go);
  }
  if (c.down) {
    const go = button(d.sure ? S.takeDownSure : S.takeDown, `down-${c.id}`, () => {
      if (d.sure) h.deps.send({ type: 'homestead', op: 'takeDown', id: c.id });
      else set({ open: c.id, sure: true });
    });
    go.disabled = c.down.why !== null;
    row.push(go);
  }
  row.push(button(S.close, 'land-close', () => done(h)));
  put(box, actions(...row));
  if (d.sure && c.down) put(box, el('p', 'pow-hint', c.down.note));
  const no = c.move ?? c.down?.why;
  return put(box, no ? el('p', 'pow-hint', no) : null);
}

function kinds(
  state: SimState,
  on: Site,
  place: (p: Placing) => void,
  set: (next: Partial<Desk>) => void,
): HTMLElement {
  const box = el('div', 'pow-chipbar');
  for (const k of kindChips(state, on)) {
    const b = button(
      k.label,
      `kind-${k.kind}`,
      () =>
        k.kind === 'workshop'
          ? set({ placing: { kind: k.kind, asks: true } })
          : place({ kind: k.kind }),
      'pow-chipbtn',
    );
    b.disabled = k.full;
    put(box, b);
  }
  return box;
}

function stations(state: SimState, on: Site, place: (p: Placing) => void): HTMLElement {
  const box = el('div', 'pow-chipbar');
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', S.station);
  for (const s of stationsLeft(state, on))
    put(
      box,
      button(
        s.name,
        `station-${s.id.replace('fixture.', '')}`,
        () => place({ kind: 'workshop', station: s.id }),
        'pow-chipbtn',
      ),
    );
  return put(el('section', 'pow-card'), el('p', '', S.station), box);
}

/** The plan: each thing on it, and what it all comes to against what there is. */
function plan(h: MenuHost, on: Site, set: (next: Partial<Desk>) => void): HTMLElement[] {
  const { state, who } = h.deps.read();
  const v = planView(state, who, on);
  const out: HTMLElement[] = [el('h3', 'pow-group-title', S.planHead)];
  const send = (op: 'layOut' | 'clearPlan'): void => {
    h.deps.send({ type: 'homestead', op, site: on.id });
    set({});
  };
  const lay = button(S.layOut, 'land-layout', () => send('layOut'));
  if (v.rows.length === 0) {
    out.push(
      el('p', 'pow-hint', S.planNone),
      lay,
      el('p', 'pow-hint', on.claim ? S.layOutFar : S.layOutNote),
    );
    return out;
  }
  const ul = el('ul', 'pow-companions');
  for (const r of v.rows) {
    const { x, y } = r.at;
    const ask = (op: 'buildPlan' | 'unplan') => (): void =>
      h.deps.send({ type: 'homestead', op, site: on.id, x, y });
    const go = button(S.planBuild, `plan-build-${r.key}`, ask('buildPlan'));
    go.disabled = r.why !== null;
    put(
      ul,
      put(
        el('li', 'pow-companion-row'),
        el('span', 'pow-hearts-name', r.label),
        el('span', 'pow-hearts-next', r.cost),
        actions(go, button(S.planDrop, `plan-drop-${r.key}`, ask('unplan'))),
      ),
    );
  }
  const list = el('ul', 'pow-list');
  for (const n of v.needs)
    put(list, el('li', n.met ? 'pow-patrol-met' : 'pow-patrol-unmet', n.text));
  // One reason for all of them: what stops the first.
  const why = v.rows.find((r) => r.why)?.why;
  out.push(
    put(
      el('section', 'pow-card'),
      el('h4', 'pow-card-title', S.needHead),
      list,
      el('p', 'pow-hint', on.claim ? S.stockFar : S.stock),
      why ? el('p', 'pow-hint', why) : null,
    ),
    ul,
    actions(
      lay,
      button(S.planClear, 'land-clear', () => send('clearPlan')),
    ),
  );
  return out;
}

/** What stands, a line each. A tap opens its card under the picture. */
function built(on: Site, set: (next: Partial<Desk>) => void): HTMLElement[] {
  const head = el('h3', 'pow-group-title', S.builtHead);
  const rows = builtRows(on);
  if (rows.length === 0) return [head, el('p', 'pow-hint', S.builtNone)];
  const ul = el('ul', 'pow-list pow-work-list');
  for (const r of rows)
    put(
      ul,
      put(
        el('li', ''),
        button(r.sub ? `${r.label}. ${r.sub}` : r.label, `open-${r.key}`, () =>
          set({ open: r.id }),
        ),
      ),
    );
  return [head, ul];
}
