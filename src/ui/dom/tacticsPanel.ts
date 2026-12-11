import { TACTICS_STRINGS as TS } from '../../content/strings/tactics';
import type { SettingsStore } from '../../platform/settings';
import type { TacticRule } from '../../sim/automationState';
import type { Command } from '../../sim/kernel/commands';
import type { SimState } from '../../sim/state';
import { fitRule, freshRule, moveRule, tacticsView, type Pick } from '../menu/tacticsModel';
import { el, put } from './parts';

export interface TacticsDeps {
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  settings: SettingsStore;
}

/**
 * The Tactics editor (POW-M7-05), on the Routines tab. One row per rule,
 * `If <condition> <value> then <action> <slot>`, with a drag handle and up and down buttons on
 * each row so it works one-handed, add and remove, and the fixed Otherwise row at the bottom.
 * Edits stay in a draft until Save sends the `tactics` command. Every control is at least 44 px
 * (`.pow-tactics` in style.css). Redraw on `render()`: the draft is kept between redraws.
 */
export class TacticsPanel {
  readonly root = el('section', 'pow-card pow-tactics');
  private draft: TacticRule[] | null = null;

  constructor(private readonly deps: TacticsDeps) {
    this.root.dataset.testid = 'tactics';
  }

  /** What the panel shows, for the menu's redraw check. */
  signature(): string {
    const { state } = this.deps.read();
    return JSON.stringify([state.automation.tactics.rules, this.draft]);
  }

  private rules(): TacticRule[] {
    return this.draft ?? this.deps.read().state.automation.tactics.rules.map((r) => ({ ...r }));
  }

  private edit(next: TacticRule[]): void {
    this.draft = next.map(fitRule);
    this.render();
  }

  render(): void {
    const { state, who } = this.deps.read();
    const rules = this.rules();
    const v = tacticsView(state, who, rules);
    // Once the saved set matches the draft, the draft is done with.
    if (this.draft && !v.dirty) this.draft = null;
    this.root.textContent = '';
    put(
      this.root,
      el('h3', '', TS.title),
      el('p', 'pow-bestiary-count', TS.note),
      el('p', 'pow-bestiary-count', v.slots),
    );
    const assist = el('button', 'pow-toggle');
    assist.type = 'button';
    assist.setAttribute('role', 'switch');
    assist.dataset.key = 'tactics-assist';
    const on = this.deps.settings.get().tacticsAssist;
    assist.setAttribute('aria-checked', String(on));
    put(
      assist,
      el('span', 'pow-setting-name', TS.assist),
      el('span', 'pow-setting-val', on ? TS.on : TS.off),
    );
    assist.addEventListener('click', () => {
      this.deps.settings.set({ tacticsAssist: !this.deps.settings.get().tacticsAssist });
      this.render();
    });
    put(this.root, assist, el('p', 'pow-bestiary-count', TS.assistNote));

    const list = el('ol', 'pow-tactics-rules');
    v.rows.forEach((row, i) => {
      const li = el('li', 'pow-tactics-row');
      li.dataset.index = String(i);
      const handle = el('button', 'pow-tactics-handle', '⠿');
      handle.type = 'button';
      handle.setAttribute('aria-label', `${TS.drag} ${i + 1}`);
      this.dragFrom(handle, list, i);
      const cond = this.select(
        `tactics-when-${i}`,
        `${TS.if} ${i + 1}`,
        v.conditions,
        row.rule.when,
        (when) => this.edit(rules.map((r, k) => (k === i ? { ...r, when } : r))),
      );
      const parts: HTMLElement[] = [handle, el('span', 'pow-tactics-word', TS.if), cond];
      if (row.values)
        parts.push(
          this.select(
            `tactics-value-${i}`,
            `${TS.conditions[row.rule.when] ?? ''} ${i + 1}`,
            row.values.map((n) => ({
              id: String(n),
              label: row.rule.when === 'foesNear' ? String(n) : `${n}%`,
              locked: false,
            })),
            String(row.rule.value ?? ''),
            (val) => this.edit(rules.map((r, k) => (k === i ? { ...r, value: Number(val) } : r))),
          ),
        );
      parts.push(
        el('span', 'pow-tactics-word', TS.then),
        this.select(`tactics-act-${i}`, `${TS.then} ${i + 1}`, v.actions, row.rule.act, (act) =>
          this.edit(rules.map((r, k) => (k === i ? { ...r, act } : r))),
        ),
      );
      if (row.slots)
        parts.push(
          this.select(
            `tactics-slot-${i}`,
            `${TS.actions.technique} ${i + 1}`,
            row.slots.map((n) => ({
              id: String(n),
              label: n === 0 ? TS.signature : TS.slot.replace('{n}', String(n)),
              locked: false,
            })),
            String(row.rule.slot ?? 1),
            (val) => this.edit(rules.map((r, k) => (k === i ? { ...r, slot: Number(val) } : r))),
          ),
        );
      const tools = el('span', 'pow-tactics-tools');
      put(
        tools,
        this.button('↑', `tactics-up-${i}`, `${TS.up} ${i + 1}`, i === 0, () =>
          this.edit(moveRule(rules, i, i - 1)),
        ),
        this.button('↓', `tactics-down-${i}`, `${TS.down} ${i + 1}`, i === rules.length - 1, () =>
          this.edit(moveRule(rules, i, i + 1)),
        ),
        this.button('✕', `tactics-remove-${i}`, `${TS.remove} ${i + 1}`, false, () =>
          this.edit(rules.filter((_, k) => k !== i)),
        ),
      );
      put(li, ...parts, tools);
      put(list, li);
    });
    put(list, el('li', 'pow-tactics-row pow-tactics-else', TS.else));
    put(this.root, list);

    const add = this.button(TS.add, 'tactics-add', TS.add, v.full, () =>
      this.edit([...rules, freshRule()]),
    );
    const save = this.button(TS.save, 'tactics-save', TS.save, !v.dirty || v.why !== null, () => {
      this.deps.send({ type: 'tactics', rules: rules.map(fitRule) });
    });
    put(this.root, put(el('div', 'pow-tactics-actions'), add, save));
    const status = v.why ?? (v.dirty ? TS.unsaved : rules.length > 0 ? TS.saved : '');
    const p = el('p', 'pow-bestiary-count', status);
    p.setAttribute('role', 'status');
    put(this.root, p);
    if (v.full) put(this.root, el('p', 'pow-bestiary-count', TS.full));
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
