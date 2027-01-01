import { CRAFTING as C } from '../../content/balance/crafting';
import { UI_BALANCE } from '../../content/balance/ui';
import { ITEMS } from '../../content/items';
import { STATIONS, type StationDef } from '../../content/items/stations';
import type { RecipeDef } from '../../content/items/types';
import { SKILLS } from '../../content/skills';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { craftable, stepOf } from '../../sim/crafting';
import { countItem } from '../../sim/items';
import type { Command } from '../../sim/kernel/commands';
import type { SimEvent } from '../../sim/kernel/events';
import { modAdd, activeMods } from '../../sim/mods';
import { knowsRecipe } from '../../sim/recipesKnown';
import { pointsOf } from '../../sim/skills';
import { mixKey, tryHint } from '../../sim/tryOut';
import type { SimState } from '../../sim/state';
import { aboutItem } from '../menu/model';
import {
  canBeIngredient,
  ingredientLine,
  itemName,
  recipeName,
  runeNote,
} from '../menu/recipeModel';
import {
  RECIPE_KINDS,
  bestOdds,
  breakRows,
  enchantPieces,
  farOf,
  handWords,
  madeLine,
  missingLine,
  percents,
  recipeRows,
  hintWords,
  stationSkill,
  tryOf,
  type RecipeFind,
  type RecipeRow,
  type RecipeShow,
  type RecipeSort,
} from '../menu/stationModel';
import { el, gridCell, iconButton, iconTabs, pickOne, put, stepper } from './parts';

type View = 'recipes' | 'trinkets' | 'bag' | 'repair' | 'break';
/** What each station kind last showed, for the session. UI state, not saved. */
const LAST = new Map<string, { view?: View; show?: RecipeShow; sort?: RecipeSort }>();
const n = (x: number): string => String(x);

/** What the last craft came to, for the card on top. */
export interface CraftResult {
  item: string;
  qty: number;
  made: readonly number[];
  /** Pieces asked for, when a run was cut short. */
  of: number;
  grade: number | null;
  /** The first one ever: its recipe was found by making it. */
  found: boolean;
}

/**
 * The crafting station's sheet (POW-M4-22C, rebuilt by POW-M9-12): tabs on top, one list that
 * scrolls, and a foot in reach of the thumb with how many and Craft. A recipe opens in place with
 * what it makes and its odds. It draws into the sheet that `TalkSheet` opens.
 */
export class StationPanel {
  private readonly def: StationDef;
  /** The recipe open in the list, how many of it, and the piece an enchant goes on. */
  private sel: string | null = null;
  private count = 1;
  private piece: string | null = null;
  /** The bag slot picked to break down. */
  private old: number | null = null;
  /** The units in the tray of the Try tab. */
  private picked: string[] = [];
  private msg = '';
  private list: HTMLElement | null = null;

  constructor(
    private readonly sheet: HTMLElement,
    private readonly deps: {
      read: () => { state: SimState; who: number };
      send: (c: Command) => void;
      drawIcon: (canvas: HTMLCanvasElement, iconId: string) => void;
      close: () => void;
    },
    readonly kind: string,
    private result: CraftResult | null = null,
    msg = '',
    /** What was open before the craft, so the next one is a single tap. */
    keep?: { sel: string | null; count: number; piece: string | null; picked: string[] },
  ) {
    this.def = STATIONS[kind] as StationDef;
    this.msg = msg;
    if (keep) Object.assign(this, { ...keep, picked: [...keep.picked] });
    this.render();
    this.list?.querySelector('.is-picked')?.scrollIntoView?.({ block: 'nearest' });
  }

  /** What to hand to the panel that opens after the craft. */
  get kept(): { sel: string | null; count: number; piece: string | null; picked: string[] } {
    return { sel: this.sel, count: this.count, piece: this.piece, picked: this.picked };
  }

  onEvent(e: SimEvent): void {
    if (e.type === 'brokenDown') {
      this.old = null;
      this.msg = fill(S.craft.broke, {
        item: itemName(e.item),
        list: ingredientLine({ ingredients: e.got }),
      });
    } else if (e.type === 'craftFailed') this.msg = `${this.hint(this.mix().rest)} ${S.craft.kept}`;
    else if (e.type === 'repaired') this.msg = fill(S.craft.mended, { item: itemName(e.item) });
    else return;
    this.result = null;
    this.render();
  }

  private icon(item: string | undefined, big = false): HTMLCanvasElement {
    const c = el('canvas', big ? 'pow-icon pow-icon-big' : 'pow-icon');
    c.width = 12;
    c.height = 12;
    c.setAttribute('aria-hidden', 'true');
    this.deps.drawIcon(c, ITEMS[item ?? '']?.icon ?? '');
    return c;
  }

  private get last(): { view?: View; show?: RecipeShow; sort?: RecipeSort } {
    let l = LAST.get(this.kind);
    if (!l) LAST.set(this.kind, (l = {}));
    return l;
  }

  render(): void {
    const s = this.sheet;
    const { state, who } = this.deps.read();
    const top = this.list?.scrollTop ?? 0;
    const at = s.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.key
      : undefined;
    const known = recipeRows(state, who, this.kind);
    const view: View = this.last.view ?? 'recipes';
    s.textContent = '';
    const parts =
      view === 'recipes' || view === 'trinkets'
        ? this.recipes(
            state,
            who,
            known.filter((r) => this.onTab(view, r)),
            view,
          )
        : view === 'bag'
          ? this.tryOut(state, who)
          : view === 'break'
            ? this.breaks(state, who)
            : this.repairs(state, who);
    this.list = parts.list;
    put(
      s,
      this.head(state, who),
      this.tabs(
        view,
        known.filter((r) => !r.sold),
      ),
      this.card(),
      ...parts.above,
      parts.list,
      parts.foot,
    );
    parts.list.scrollTop = top;
    const back = at ? s.querySelector<HTMLElement>(`[data-key="${CSS.escape(at)}"]`) : null;
    const go = s.querySelector<HTMLButtonElement>('[data-key="craft-go"]');
    (back ?? (go && !go.disabled ? go : s.querySelector<HTMLElement>('[role="tab"]')))?.focus({
      preventScroll: true,
    });
  }

  private head(state: SimState, who: number): HTMLElement {
    const skill = stationSkill(this.kind);
    return put(
      el('header', 'pow-shop-head'),
      el('h2', 'pow-talk-name', S.craft.title[this.kind] ?? S.craft.title[this.base] ?? this.kind),
      el(
        'span',
        'pow-shop-coin',
        fill(S.craft.skill, {
          name: SKILLS[skill]?.name ?? '',
          n: n(pointsOf(state, who, skill)),
        }),
      ),
      iconButton({
        icon: 'close',
        label: S.craft.close,
        key: 'craft-close',
        onClick: () => this.deps.close(),
        cls: 'pow-close',
      }),
    );
  }

  /** The station a piece of furniture stands in for. */
  private get base(): string {
    return this.def.kind;
  }

  /** At the tinker bench accessories have a tab of their own, and the recipe list leaves them out. */
  private onTab(view: 'recipes' | 'trinkets', r: RecipeRow): boolean {
    return this.def.craft !== 'tinkering' || (r.kind === 'accessory') === (view === 'trinkets');
  }

  private tabs(view: View, known: readonly RecipeRow[]): HTMLElement {
    const count = (v: 'recipes' | 'trinkets'): number =>
      known.filter((r) => this.onTab(v, r)).length;
    const box = iconTabs<View>({
      label: S.craft.views,
      key: 'view',
      value: view,
      options: [
        { value: 'recipes', label: S.craft.viewRecipes, icon: 'recipes', count: count('recipes') },
        ...(this.def.craft === 'tinkering'
          ? [
              {
                value: 'trinkets' as const,
                label: S.craft.viewTrinkets,
                icon: 'gear' as const,
                count: count('trinkets'),
              },
            ]
          : []),
        { value: 'bag', label: S.craft.viewTry, icon: 'materials' },
        ...(this.def.craft === 'smithing'
          ? [{ value: 'repair' as const, label: S.craft.viewRepair, icon: 'tools' as const }]
          : []),
        ...(this.def.craft === 'tinkering'
          ? [{ value: 'break' as const, label: S.craft.viewBreak, icon: 'tools' as const }]
          : []),
      ],
      onPick: (v) => {
        this.last.view = v;
        this.msg = '';
        this.result = null;
        this.list = null;
        this.render();
      },
    });
    box.classList.add('pow-station-tabs');
    return box;
  }

  /** What the last craft made: its quality in words and glyph, never color alone, and how the hand did. */
  private card(): HTMLElement | null {
    const r = this.result;
    if (!r) return null;
    const best = r.made.reduce((b, x, q) => (x > 0 ? q : b), 0);
    const pieces = r.made.reduce((a, b) => a + b, 0);
    const units = pieces * r.qty;
    const card = el('div', `pow-craft-result pow-craft-q${best}`);
    card.setAttribute('role', 'status');
    const text = el('div', 'pow-craft-text');
    const plain = !ITEMS[r.item]?.quality;
    put(
      text,
      el(
        'strong',
        'pow-craft-name',
        units > 1 ? `${itemName(r.item)} x${units}` : itemName(r.item),
      ),
      plain ? null : el('span', 'pow-craft-grade', madeLine(r.made)),
      r.grade === null
        ? null
        : el(
            'span',
            'pow-craft-hand',
            fill(S.craft.hand, { words: handWords(r.grade), n: n(r.grade), max: n(C.step.grade) }),
          ),
      r.found ? el('span', 'pow-craft-hand', S.craft.learned) : null,
      pieces < r.of
        ? el('span', 'pow-craft-hand', fill(S.craft.cutShort, { n: n(pieces), of: n(r.of) }))
        : null,
    );
    return put(card, this.icon(r.item, true), text);
  }

  // ---- Recipes ----

  private recipes(
    state: SimState,
    who: number,
    all: readonly RecipeRow[],
    view: 'recipes' | 'trinkets',
  ): { above: (HTMLElement | null)[]; list: HTMLElement; foot: HTMLElement } {
    const kinds = RECIPE_KINDS.filter((k) => all.some((r) => r.kind === k));
    let show = this.last.show ?? 'all';
    const whole = ['all', 'ready', 'far', 'sold'] as const;
    if (!whole.includes(show as 'all') && !kinds.includes(show as 'food')) show = 'all';
    const sort = this.last.sort ?? 'ready';
    const rows = recipeRows(state, who, this.kind, { show, sort }).filter((r) =>
      this.onTab(view, r),
    );
    if (!rows.some((r) => r.recipe.id === this.sel)) this.sel = null;
    const list = el('ul', 'pow-trade-list pow-station-list');
    let head = '';
    for (const row of rows) {
      const under = row.find ? S.craft.soldHead : row.far ? S.craft.farHead : '';
      if (under !== head && show !== 'far' && show !== 'sold')
        list.appendChild(el('li', 'pow-heading pow-station-far', under));
      head = under;
      list.appendChild(this.recipeRow(state, who, row));
    }
    if (rows.length === 0)
      list.appendChild(
        el('li', 'pow-hint', all.length === 0 ? S.craft.noRecipes : S.craft.noneShown),
      );
    const tools = el('div', 'pow-trade-tools');
    put(
      tools,
      pickOne<RecipeShow>({
        label: S.trade.show,
        key: 'recipe-show',
        value: show,
        options: (
          [
            'all',
            'ready',
            ...(kinds.length > 1 ? kinds : []),
            ...(all.some((r) => r.find) ? ['sold' as const] : []),
            ...(all.some((r) => r.far) ? ['far' as const] : []),
          ] as const
        ).map((value) => ({
          value,
          label: S.craft.shows[value],
        })),
        onChange: (v) => {
          this.last.show = v;
          this.list = null;
          this.render();
        },
      }),
      pickOne<RecipeSort>({
        label: S.trade.sort,
        key: 'recipe-sort',
        value: sort,
        options: (['ready', 'tier', 'name'] as const).map((value) => ({
          value,
          label: S.craft.sorts[value],
        })),
        onChange: (v) => {
          this.last.sort = v;
          this.list = null;
          this.render();
        },
      }),
    );
    const open = rows.find((r) => r.recipe.id === this.sel) ?? null;
    return {
      above: all.length >= UI_BALANCE.trade.listTools ? [tools] : [],
      list,
      foot: open ? this.footFor(state, who, open) : this.foot({ say: S.craft.pickHint, max: 0 }),
    };
  }

  private recipeRow(state: SimState, who: number, row: RecipeRow): HTMLElement {
    const r = row.recipe;
    const on = this.sel === r.id;
    const li = el('li', 'pow-trade-row');
    li.classList.toggle('is-picked', on);
    li.classList.toggle('is-blocked', row.can === 0 && !row.find?.all);
    const b = el('button', 'pow-trade-pick pow-station-recipe');
    b.type = 'button';
    b.dataset.key = `recipe-${r.id}`;
    b.setAttribute('aria-expanded', String(on));
    b.setAttribute(
      'aria-label',
      [
        row.sold
          ? row.name
          : `${row.name}: ${row.needs.map((i) => `${i.held} of ${i.qty} ${itemName(i.item)}`).join(', ')}`,
        row.far?.why ??
          (row.find && this.findWords(row.find)) ??
          (row.can > 0 ? fill(S.craft.canMake, { n: n(row.can) }) : S.craft.short),
      ].join('. '),
    );
    const need = el('span', 'pow-station-need');
    // One made elsewhere says where, and one to find here shows one of its things and how many go in.
    const away = row.far?.land;
    if (away) need.appendChild(el('span', 'pow-trade-sub', away));
    if (row.find) {
      const chip = el('span', 'pow-station-chip');
      chip.title = itemName(row.find.first);
      const more = row.find.n - 1;
      need.appendChild(
        put(chip, this.icon(row.find.first), more > 0 ? el('span', undefined, `+${more}`) : null),
      );
    }
    for (const i of row.sold || (row.far && !on) ? [] : row.needs) {
      const chip = el('span', 'pow-station-chip');
      chip.title = itemName(i.item);
      const lack = i.held < i.qty;
      need.appendChild(
        put(
          chip,
          this.icon(i.item),
          el('span', lack ? 'pow-station-lack' : undefined, `${Math.min(i.held, 99)}/${i.qty}`),
        ),
      );
    }
    put(
      b,
      r.result ? this.icon(r.result) : this.icon('item.rune_dust'),
      put(
        el('span', 'pow-trade-main'),
        el('span', 'pow-trade-name', r.qty > 1 ? `${row.name} x${r.qty}` : row.name),
        need,
      ),
      put(
        el('span', 'pow-trade-cost'),
        el('span', 'pow-trade-sub', fill(S.craft.tier, { n: n(r.tier) })),
        away !== undefined || (row.find && !row.find.all)
          ? null
          : row.find
            ? el('span', 'pow-station-can', S.craft.findMark)
            : el('span', 'pow-station-can', row.can > 0 ? `x${row.can}` : S.craft.short),
      ),
    );
    b.addEventListener('click', () => {
      this.sel = on ? null : r.id;
      this.count = 1;
      this.piece = null;
      this.msg = '';
      this.result = null;
      this.render();
      if (!on) this.list?.querySelector('.is-picked')?.scrollIntoView?.({ block: 'nearest' });
    });
    li.appendChild(b);
    if (on) li.appendChild(this.detail(state, who, row));
    return li;
  }

  /** What a recipe makes and how it may turn out, opened under its row. */
  private detail(state: SimState, who: number, row: RecipeRow): HTMLElement {
    const box = el('div', 'pow-trade-more');
    const r = row.recipe;
    const about = r.enchant ? runeNote(r.enchant) : aboutItem(state, who, r.result);
    if (about) put(box, el('p', 'pow-trade-detail', about));
    if (r.enchant && !row.sold) put(box, this.pieces(state, who, r));
    const held = r.enchant ? 0 : countItem(state.entities.comps.inventory[who]!, r.result);
    if (held > 0) put(box, el('p', 'pow-trade-detail', fill(S.trade.have, { n: n(held) })));
    if (row.find) put(box, el('p', 'pow-trade-note', this.findWords(row.find)));
    if (row.sold?.why) put(box, el('p', 'pow-trade-detail', row.sold.why));
    if (!row.sold) put(box, this.odds(bestOdds(state, who, r, row.units)));
    return box;
  }

  /** The gear an enchant can go on, to choose one. */
  private pieces(state: SimState, who: number, r: RecipeDef): HTMLElement {
    const fit = enchantPieces(state, who, r);
    if (!fit.includes(this.piece ?? '')) this.piece = fit.length === 1 ? (fit[0] as string) : null;
    if (fit.length === 0) return el('p', 'pow-trade-note', S.craft.noPiece);
    const grid = el('div', 'pow-station-bag');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', S.craft.choosePiece);
    for (const item of fit) {
      const cell = gridCell({
        key: `piece-${item}`,
        label: itemName(item),
        icon: this.icon(item),
        pressed: this.piece === item,
        onOpen: () => {
          this.piece = item;
          this.render();
        },
      });
      cell.removeAttribute('aria-haspopup');
      grid.appendChild(cell);
    }
    return grid;
  }

  /** The chance of each quality with a flawless hand: a cell each, its share as a bar and a number. */
  private odds(odds: readonly number[] | null): HTMLElement {
    if (!odds) return el('p', 'pow-trade-detail', S.craft.plain);
    const box = el('div', 'pow-odds');
    const row = el('div', 'pow-odds-row');
    percents(odds).forEach((pct, q) => {
      const cell = el('span', 'pow-odds-cell');
      const bar = el('span', 'pow-odds-bar');
      bar.style.setProperty('--n', `${pct}%`);
      bar.setAttribute('aria-hidden', 'true');
      if (pct === 0) cell.classList.add('is-none');
      put(
        cell,
        el('span', 'pow-odds-n', `${pct}%`),
        bar,
        el('span', undefined, S.quality[q] ?? ''),
      );
      row.appendChild(cell);
    });
    return put(
      box,
      el('p', 'pow-trade-detail', S.craft.oddsTitle),
      row,
      (odds[0] ?? 0) >= 1 ? el('p', 'pow-trade-note', S.craft.tooHard) : null,
    );
  }

  private footFor(state: SimState, who: number, row: RecipeRow): HTMLElement {
    const r = row.recipe;
    if (row.far) return this.foot({ say: row.far.why, max: 0 });
    if (row.find) return this.findFoot(row.find);
    if (row.can === 0)
      return this.foot({ say: fill(S.craft.missing, { list: missingLine(row.needs) }), max: 0 });
    if (r.enchant && !this.piece) return this.foot({ say: S.craft.choosePiece, max: 0 });
    const inv = state.entities.comps.inventory[who]!;
    return this.foot({
      say: this.howTo(r),
      max: r.enchant ? 1 : craftable(inv, row.units),
      go: () => [...(r.enchant && this.piece ? [this.piece] : []), ...row.units],
    });
  }

  /** What a recipe still to be found tells of itself. */
  private findWords(f: RecipeFind): string {
    const item = itemName(f.first);
    const say =
      f.n === 1 ? fill(S.craft.findOne, { item }) : fill(S.craft.find, { n: n(f.n), item });
    return f.all ? `${say} ${S.craft.findAll}` : say;
  }

  /** The foot of one still to be found: over to the Try tab, with the thing it told of in the tray. */
  private findFoot(f: RecipeFind): HTMLElement {
    const { state, who } = this.deps.read();
    return this.foot({
      say: S.craft.findSay,
      max: 1,
      label: S.craft.findGo,
      act: () => {
        const inv = state.entities.comps.inventory[who];
        this.picked = inv && countItem(inv, f.first) > 0 ? [f.first] : [];
        this.last.view = 'bag';
        this.list = null;
        this.render();
      },
    });
  }

  /** How the step is played, and what a run does. */
  private howTo(r: RecipeDef): string {
    const step = stepOf(r);
    if (!step) return S.craft.noStep;
    return this.count > 1 ? S.craft.runSay : (S.craft.steps[this.def.step] ?? '');
  }

  /** The foot: a line, how many, and Craft. `max` 0 leaves the button off. */
  private foot(o: {
    say: string;
    max: number;
    go?: () => string[];
    /** Something else for the button to do, and its word. */
    act?: () => void;
    label?: string;
  }): HTMLElement {
    const foot = el('div', 'pow-trade-foot pow-station-foot');
    const line = el('p', 'pow-shop-msg pow-trade-say pow-station-line', this.msg || o.say);
    line.setAttribute('role', 'status');
    const go = el('button', 'pow-button pow-primary pow-trade-go');
    go.type = 'button';
    go.dataset.key = 'craft-go';
    go.disabled = o.max === 0 || !(o.go ?? o.act);
    this.count = Math.max(1, Math.min(this.count, o.max));
    const label = (): void => {
      go.textContent =
        this.count > 1 ? fill(S.craft.craftMany, { n: n(this.count) }) : (o.label ?? S.craft.craft);
    };
    label();
    go.addEventListener('click', () => {
      o.act?.();
      const items = o.go?.() ?? [];
      if (items.length === 0) return;
      this.msg = '';
      this.deps.send({ type: 'craft', items, ...(this.count > 1 ? { n: this.count } : {}) });
    });
    const buttons = el('div', 'pow-trade-buttons');
    put(
      buttons,
      o.max > 1
        ? stepper({
            label: S.trade.howMany,
            value: this.count,
            max: () => o.max,
            onChange: (to) => {
              const was = this.count > 1;
              this.count = to;
              label();
              // The line under the thumb says what a run does the moment it becomes one.
              if (was !== to > 1 && this.sel) {
                const row = recipeRows(
                  this.deps.read().state,
                  this.deps.read().who,
                  this.kind,
                ).find((x) => x.recipe.id === this.sel);
                if (row) line.textContent = this.howTo(row.recipe);
              }
            },
          }).el
        : null,
      go,
    );
    return put(foot, line, buttons);
  }

  // ---- Try something ----

  /** The tray: at the rune stone one of the things is the piece, and the rest are the rune. */
  private mix(): { piece: string | undefined; rest: string[] } {
    const at =
      this.def.craft === 'enchanting' ? this.picked.findIndex((i) => ITEMS[i]?.affixSlots) : -1;
    return { piece: this.picked[at], rest: this.picked.filter((_, i) => i !== at) };
  }

  private hint(units: readonly string[]): string {
    const { state, who } = this.deps.read();
    return hintWords(tryHint(state, who, this.kind, units));
  }

  /** A mix the player doesn't know. What it is, or that it is nothing, is told only by trying it. */
  private tryFoot(state: SimState, who: number, made: RecipeDef | null): HTMLElement {
    const { piece, rest } = this.mix();
    if (state.tried?.has(mixKey(this.def, rest)))
      return this.foot({ say: this.hint(rest), max: 0, label: S.craft.tryGo });
    const far = made && farOf(state, this.kind, made);
    const unfit = made?.enchant && piece && !enchantPieces(state, who, made).includes(piece);
    const say = (msg: string): void => {
      this.msg = msg;
      this.render();
    };
    return this.foot({
      say: S.craft.tryNew,
      max: 1,
      label: S.craft.tryGo,
      ...(far
        ? { act: () => say(fill(S.craft.tryFar, { land: far.land })) }
        : unfit
          ? { act: () => say(S.craft.tryPiece) }
          : { go: () => [...this.picked] }),
    });
  }

  private tryOut(
    state: SimState,
    who: number,
  ): { above: (HTMLElement | null)[]; list: HTMLElement; foot: HTMLElement } {
    const inv = state.entities.comps.inventory[who];
    const held = (item: string): number => (inv ? countItem(inv, item) : 0);
    // What the last try used up is no longer there to try again.
    const left = new Map<string, number>();
    this.picked = this.picked.filter((item) => {
      const used = (left.get(item) ?? 0) + 1;
      left.set(item, used);
      return used <= held(item);
    });
    // At the rune stone there is room for the piece too.
    const cap = C.maxIngredients + (this.def.craft === 'enchanting' ? 1 : 0);
    const full = this.picked.length >= cap;
    const tray = el('div', 'pow-station-tray');
    const cells = el('div', 'pow-station-cells');
    cells.setAttribute('role', 'group');
    cells.setAttribute('aria-label', S.craft.tray);
    for (let i = 0; i < cap; i++) {
      const item = this.picked[i];
      if (item === undefined) {
        const empty = el('div', 'pow-part-cell pow-tray-empty');
        empty.setAttribute('aria-hidden', 'true');
        cells.appendChild(empty);
        continue;
      }
      const cell = gridCell({
        key: `picked-${i}`,
        label: fill(S.craft.takeOut, { item: itemName(item) }),
        icon: this.icon(item),
        onOpen: () => {
          this.picked.splice(i, 1);
          this.msg = '';
          this.render();
        },
      });
      cell.removeAttribute('aria-haspopup');
      cells.appendChild(cell);
    }
    const clear = el('button', 'pow-button', S.craft.clear);
    clear.type = 'button';
    clear.dataset.key = 'craft-clear';
    clear.disabled = this.picked.length === 0;
    clear.addEventListener('click', () => {
      this.picked = [];
      this.msg = '';
      this.render();
    });
    put(tray, cells, clear);

    const grid = el('div', 'pow-station-bag pow-station-list');
    const seen = new Set<string>();
    inv?.slots.forEach((st) => {
      if (!st || seen.has(st.item)) return;
      const cat = ITEMS[st.item]?.category;
      const gear = this.def.craft === 'enchanting' && (cat === 'weapon' || cat === 'armor');
      if (!canBeIngredient(st.item) && !gear) return;
      seen.add(st.item);
      const rest = held(st.item) - this.picked.filter((p) => p === st.item).length;
      const cell = gridCell({
        key: `add-${st.item}`,
        label: `${itemName(st.item)} x${rest}`,
        icon: this.icon(st.item),
        qty: rest,
        onOpen: () => {
          this.picked.push(st.item);
          this.msg = '';
          this.result = null;
          this.render();
        },
      });
      cell.removeAttribute('aria-haspopup');
      cell.disabled = rest <= 0 || full;
      grid.appendChild(cell);
    });
    if (!grid.hasChildNodes()) grid.appendChild(el('p', 'pow-hint', S.craft.none));

    const enchanting = this.def.craft === 'enchanting';
    const { piece, rest } = this.mix();
    const made = tryOf(this.kind, rest);
    const known = made && knowsRecipe(state, who, made.id) ? made : null;
    const far = known && farOf(state, this.kind, known);
    let foot: HTMLElement;
    if (this.picked.length === 0)
      foot = this.foot({ say: enchanting ? S.craft.tryEnchant : S.craft.tryHint, max: 0 });
    else if (enchanting && (!piece || rest.length === 0))
      foot = this.foot({ say: piece ? S.craft.tryEnchant : S.craft.choosePiece, max: 0 });
    else if (!known) foot = this.tryFoot(state, who, made);
    else
      foot = this.foot({
        say: far
          ? `${recipeName(known)}: ${far.why}`
          : fill(S.craft.tryKnown, { item: recipeName(known) }),
        max: far || !inv ? 0 : enchanting ? 1 : craftable(inv, this.picked),
        go: () => [...this.picked],
      });
    return { above: [tray], list: grid, foot };
  }

  // ---- Break down ----

  private breaks(
    state: SimState,
    who: number,
  ): { above: (HTMLElement | null)[]; list: HTMLElement; foot: HTMLElement } {
    const rows = breakRows(state, who);
    const open = rows.find((r) => r.slot === this.old) ?? null;
    const list = el('ul', 'pow-trade-list pow-station-list');
    for (const r of rows) {
      const on = r === open;
      const li = el('li', 'pow-trade-row');
      li.classList.toggle('is-picked', on);
      li.classList.toggle('is-blocked', r.far !== null);
      const b = el('button', 'pow-trade-pick pow-station-recipe');
      b.type = 'button';
      b.dataset.key = `break-${r.slot}`;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute(
        'aria-label',
        `${itemName(r.item)}: ${r.far ?? ingredientLine({ ingredients: r.got })}`,
      );
      const got = el('span', 'pow-station-need');
      for (const g of r.got) {
        const chip = el('span', 'pow-station-chip');
        chip.title = itemName(g.item);
        got.appendChild(put(chip, this.icon(g.item), el('span', undefined, `x${g.qty}`)));
      }
      put(
        b,
        this.icon(r.item),
        put(el('span', 'pow-trade-main'), el('span', 'pow-trade-name', itemName(r.item)), got),
      );
      b.addEventListener('click', () => {
        this.old = on ? null : r.slot;
        this.msg = '';
        this.render();
      });
      li.appendChild(b);
      if (on) {
        const st = state.entities.comps.inventory[who]?.slots[r.slot];
        const more = [
          ingredientLine({ ingredients: r.got }),
          ...(st?.affixes?.length ? [S.craft.breakRunes] : []),
        ];
        li.appendChild(
          put(el('div', 'pow-trade-more'), ...more.map((x) => el('p', 'pow-trade-detail', x))),
        );
      }
      list.appendChild(li);
    }
    if (rows.length === 0) list.appendChild(el('li', 'pow-hint', S.craft.breakNone));
    const foot = el('div', 'pow-trade-foot pow-station-foot');
    const say = open
      ? (open.far ?? fill(S.craft.breakSure, { item: itemName(open.item) }))
      : S.craft.breakHint;
    const line = el('p', 'pow-shop-msg pow-trade-say pow-station-line', this.msg || say);
    line.setAttribute('role', 'status');
    const go = el('button', 'pow-button pow-primary pow-trade-go', S.craft.breakGo);
    go.type = 'button';
    go.dataset.key = 'break-go';
    go.disabled = !open || open.far !== null;
    go.addEventListener('click', () => {
      if (open) this.deps.send({ type: 'breakDown', slot: open.slot });
    });
    return { above: [], list, foot: put(foot, line, put(el('div', 'pow-trade-buttons'), go)) };
  }

  // ---- Repair ----

  private repairs(
    state: SimState,
    who: number,
  ): { above: (HTMLElement | null)[]; list: HTMLElement; foot: HTMLElement } {
    const inv = state.entities.comps.inventory[who];
    const free = modAdd(activeMods(state, who), 'repairMaterialFree') > 0;
    const list = el('ul', 'pow-trade-list pow-station-list');
    inv?.slots.forEach((st, slot) => {
      const d = st ? ITEMS[st.item] : undefined;
      if (!st || !d?.durability || (st.dur ?? d.durability) >= d.durability) return;
      const mat = C.repairMaterial[d.tier];
      const can = free || (!!mat && countItem(inv, mat) > 0);
      const b = el('button', 'pow-button', S.craft.repair);
      b.type = 'button';
      b.dataset.key = `repair-${slot}`;
      b.disabled = !can;
      b.setAttribute('aria-label', `${S.craft.repair}: ${itemName(st.item)}`);
      b.addEventListener('click', () => this.deps.send({ type: 'repair', slot }));
      const cost = free
        ? S.craft.repairFree
        : mat
          ? fill(S.craft.repairCost, { item: itemName(mat), n: n(countItem(inv, mat)) })
          : S.craft.repairNever;
      list.appendChild(
        put(
          el('li', 'pow-trade-row pow-trade-line'),
          this.icon(st.item),
          put(
            el('span', 'pow-trade-main'),
            el('span', 'pow-trade-name', itemName(st.item)),
            el(
              'span',
              'pow-trade-sub',
              fill(S.detailDurability, { n: n(st.dur ?? d.durability), max: n(d.durability) }),
            ),
            el('span', 'pow-trade-sub', cost),
          ),
          b,
        ),
      );
    });
    if (!list.hasChildNodes()) list.appendChild(el('li', 'pow-hint', S.craft.repairNone));
    const foot = el('div', 'pow-trade-foot');
    const line = el('p', 'pow-shop-msg pow-station-line', this.msg || S.craft.repairHint);
    line.setAttribute('role', 'status');
    return { above: [], list, foot: put(foot, line) };
  }
}
