import { TACTICS_STRINGS as TS } from '../../content/strings/tactics';
import type { SettingsStore } from '../../platform/settings';
import type { TacticRule } from '../../sim/automationState';
import type { Command } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import {
  assistLine,
  fitRule,
  freshRule,
  moveRule,
  readySets,
  tacticsView,
  type Pick,
} from '../menu/tacticsModel';
import { el, iconButton, put, withIcon } from './parts';
import type { IconId } from '../../content/ui/icons';

export interface TacticsDeps {
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  settings: SettingsStore;
}

/**
 * The Tactics editor (POW-M7-05, POW-M8-29), on the Routines tab. The Assist switch comes first,
 * with what Tactics is doing now in words. Then one card per rule, `If <condition> <value>, then
 * <action> <slot>`, with a drag handle and up, down and remove buttons, and the fixed Otherwise
 * row at the bottom. An edit saves itself: a set that can be used is sent at once, and one that
 * cannot stays on screen with the reason until it can. Every control is at least 44 px
 * (`.pow-tactics` in style.css).
 */
export class TacticsPanel {
  readonly root = el('section', 'pow-card pow-tactics');
  /** Edits on their way to the save: kept until the saved set matches them. */
  private draft: TacticRule[] | null = null;

  constructor(private readonly deps: TacticsDeps) {
    this.root.dataset.testid = 'tactics';
  }

  /** What the panel shows, for the menu's redraw check. */
  signature(): string {
    const { state, who } = this.deps.read();
    const on = this.deps.settings.get().tacticsAssist;
    return JSON.stringify([
      tacticsView(state, who, this.rules()),
      assistLine(state, who, on).id,
      on,
      state.automation.tactics.rules,
    ]);
  }

  private rules(): TacticRule[] {
    return this.draft ?? this.deps.read().state.automation.tactics.rules.map((r) => ({ ...r }));
  }

  private edit(next: readonly TacticRule[]): void {
    const { state, who } = this.deps.read();
    this.draft = next.map(fitRule);
    if (tacticsView(state, who, this.draft).why === null)
      this.deps.send({ type: 'tactics', rules: this.draft });
    this.render();
  }

  private assist(on: boolean): void {
    this.deps.settings.set({ tacticsAssist: on });
    this.render();
  }

  render(): void {
    const { state, who } = this.deps.read();
    const rules = this.rules();
    const v = tacticsView(state, who, rules);
    // Once the saved set matches the draft, the draft is done with.
    if (this.draft && !v.dirty) this.draft = null;
    const on = this.deps.settings.get().tacticsAssist;
    const line = assistLine(state, who, on);
    this.root.textContent = '';

    const assist = el('button', 'pow-toggle pow-tactics-switch');
    assist.type = 'button';
    assist.setAttribute('role', 'switch');
    assist.dataset.key = 'tactics-assist';
    assist.setAttribute('aria-checked', String(on));
    put(
      assist,
      el('span', 'pow-setting-name', TS.assist),
      el('span', 'pow-setting-val', on ? TS.on : TS.off),
    );
    assist.addEventListener('click', () => this.assist(!on));
    const now = el('p', 'pow-tactics-now', line.text);
    now.dataset.state = line.id;
    now.setAttribute('role', 'status');
    put(this.root, el('h3', '', TS.title), assist, now);
    // Rules nobody follows are the likeliest reason a set seems not to work: the fix is a button.
    if (rules.length > 0 && !on) {
      const go = this.button(TS.turnOn, 'tactics-turn-on', TS.turnOn, false, () =>
        this.assist(true),
      );
      go.classList.add('pow-primary');
      put(this.root, go);
    }
    put(this.root, el('p', 'pow-bestiary-count', TS.note));

    if (rules.length === 0) {
      put(this.root, el('h4', 'pow-tactics-sets-title', TS.setsTitle));
      const sets = el('div', 'pow-tactics-sets');
      for (const s of readySets(state, who)) {
        const b = el('button', 'pow-button pow-tactics-set');
        b.type = 'button';
        b.dataset.key = `tactics-set-${s.id}`;
        b.setAttribute('aria-label', `${s.name}. ${s.note} ${TS.setUse}`);
        put(
          b,
          el('span', 'pow-tactics-set-name', s.name),
          el('span', 'pow-tactics-set-note', s.note),
          el('span', 'pow-tactics-set-go', TS.setUse),
        );
        b.addEventListener('click', () => {
          this.edit(s.rules);
          this.assist(true);
        });
        put(sets, b);
      }
      put(this.root, sets);
    }

    const list = el('ol', 'pow-tactics-rules');
    v.rows.forEach((row, i) => put(list, this.row(row, i, rules, v.conditions, list)));
    put(list, el('li', 'pow-tactics-row pow-tactics-else', TS.else));
    put(this.root, el('p', 'pow-bestiary-count', v.slots), list);

    const add = this.button(TS.add, 'tactics-add', TS.add, v.full, () =>
      this.edit([...rules, freshRule()]),
    );
    withIcon(add, 'plus');
    put(this.root, put(el('div', 'pow-tactics-actions'), add));
    const status = v.why ?? (rules.length > 0 ? TS.saved : '');
    const p = el('p', 'pow-bestiary-count', status);
    p.setAttribute('role', 'status');
    put(this.root, p);
    if (v.full) put(this.root, el('p', 'pow-bestiary-count', TS.full));
  }

  private row(
    row: ReturnType<typeof tacticsView>['rows'][number],
    i: number,
    rules: readonly TacticRule[],
    conditions: readonly Pick[],
    list: HTMLElement,
  ): HTMLElement {
    const change = (part: Partial<TacticRule>): void =>
      this.edit(rules.map((r, k) => (k === i ? { ...r, ...part } : r)));
    const li = el('li', 'pow-tactics-row');
    li.dataset.index = String(i);
    const handle = el('button', 'pow-tactics-handle', `⠿${i + 1}`);
    handle.type = 'button';
    handle.setAttribute('aria-label', `${TS.drag} ${i + 1}`);
    this.dragFrom(handle, list, i);
    const when = put(
      el('div', 'pow-tactics-line'),
      el('span', 'pow-tactics-word', TS.if),
      this.select(`tactics-when-${i}`, `${TS.if} ${i + 1}`, conditions, row.rule.when, (w) =>
        change({ when: w }),
      ),
      row.values
        ? this.select(
            `tactics-value-${i}`,
            `${TS.conditions[row.rule.when] ?? ''} ${i + 1}`,
            row.values.map((n) => ({
              id: String(n),
              label: row.rule.when === 'foesNear' ? TS.orMore.replace('{n}', String(n)) : `${n}%`,
              locked: false,
            })),
            String(row.rule.value ?? ''),
            (val) => change({ value: Number(val) }),
          )
        : null,
    );
    const then = put(
      el('div', 'pow-tactics-line'),
      el('span', 'pow-tactics-word', TS.then),
      this.select(`tactics-act-${i}`, `${TS.then} ${i + 1}`, row.actions, row.rule.act, (act) =>
        change({ act }),
      ),
      row.slots
        ? this.select(
            `tactics-slot-${i}`,
            `${TS.actions.technique} ${i + 1}`,
            row.slots,
            String(row.rule.slot ?? 1),
            (val) => change({ slot: Number(val) }),
          )
        : null,
    );
    const tool = (
      icon: IconId,
      key: string,
      label: string,
      off: boolean,
      onClick: () => void,
    ): HTMLElement => {
      const b = iconButton({ icon, key: `${key}-${i}`, label: `${label} ${i + 1}`, onClick });
      b.disabled = off;
      return b;
    };
    const tools = put(
      el('div', 'pow-tactics-tools'),
      tool('up', 'tactics-up', TS.up, i === 0, () => this.edit(moveRule(rules, i, i - 1))),
      tool('down', 'tactics-down', TS.down, i === rules.length - 1, () =>
        this.edit(moveRule(rules, i, i + 1)),
      ),
      tool('close', 'tactics-remove', TS.remove, false, () =>
        this.edit(rules.filter((_, k) => k !== i)),
      ),
    );
    return put(
      li,
      when,
      then,
      row.note ? el('p', 'pow-tactics-note', row.note) : null,
      put(el('div', 'pow-tactics-foot'), handle, tools),
    );
  }

  private button(
    text: string,
    key: string,
    label: string,
    disabled: boolean,
    on: () => void,
  ): HTMLButtonElement {
    const b = el('button', 'pow-button', text);
    b.type = 'button';
    b.dataset.key = key;
    b.setAttribute('aria-label', label);
    b.disabled = disabled;
    b.addEventListener('click', on);
    return b;
  }

  private select(
    key: string,
    label: string,
    picks: readonly Pick[],
    value: string,
    on: (v: string) => void,
  ): HTMLElement {
    // A select is built by the DOM itself, then handed out as a plain element for `put`.
    const s = document.createElement('select');
    s.className = 'pow-tactics-select';
    s.dataset.key = key;
    s.setAttribute('aria-label', label);
    for (const p of picks) {
      const o = el('option', '', p.label);
      o.value = p.id;
      o.disabled = p.locked;
      o.selected = p.id === value;
      s.appendChild(o);
    }
    s.addEventListener('change', () => on(s.value));
    return s as unknown as HTMLElement;
  }

  /** Dragging a row by its handle: the row lands where the finger lets go. */
  private dragFrom(handle: HTMLElement, list: HTMLElement, from: number): void {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handle.setPointerCapture?.(e.pointerId);
      const row = handle.closest('li');
      row?.classList.add('pow-tactics-dragging');
      const up = (ev: PointerEvent): void => {
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        row?.classList.remove('pow-tactics-dragging');
        if (ev.type === 'pointercancel') return;
        const rows = [...list.querySelectorAll<HTMLElement>('.pow-tactics-row[data-index]')];
        // The new place is the count of other rows whose middle is above the finger.
        const to = rows.filter((r, k) => {
          const b = r.getBoundingClientRect();
          return k !== from && b.top + b.height / 2 < ev.clientY;
        }).length;
        if (to !== from) this.edit(moveRule(this.rules(), from, to));
      };
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }
}
