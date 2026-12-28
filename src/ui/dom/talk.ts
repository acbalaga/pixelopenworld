import { findDialogue, findFriend, findNpc, findPerson, findShop } from '../../content/registry';
import { COMPARTMENTS } from '../../content/furniture/storage';
import { slotsOf, storageCaps } from '../../sim/storage';
import { SLEEP_STRINGS } from '../../content/strings/sleep';
import type { DialogueNode } from '../../content/dialogue/types';
import { CRAFTING } from '../../content/balance/crafting';
import { ITEMS } from '../../content/items';
import { PATHS } from '../../content/paths';
import { grandTitles } from '../menu/model';
import { PATHS_BALANCE } from '../../content/balance/paths';
import { PATH_STRINGS } from '../../content/strings/paths';
import { RECIPES } from '../../content/items/recipes';
import { STATIONS } from '../../content/items/stations';
import { DIALOGUE_STRINGS } from '../../content/strings/dialogue';
import { emptyState } from './parts';
import { ShopPanel, type TradePrefs } from './shopPanel';
import { itemName, recipeName } from '../menu/recipeModel';
import { StationPanel, type CraftResult } from './stationPanel';
import { fill } from '../../content/strings/skills';
import { UI_STRINGS as S } from '../../content/strings/ui';
import { holds, startNode } from '../../sim/journal';
import { HEART_STRINGS as H } from '../../content/strings/hearts';
import { TRAINER_STRINGS as L } from '../../content/strings/trainers';
import { SKILLS } from '../../content/skills';
import { soldBy } from '../../sim/recipeShop';
import { lessonOf, taughtBy } from '../../sim/trainers';
import { lessonWhy, recipesToBuy } from '../menu/lessonModel';
import { friendKey } from '../../content/people/friendship';
import { heartsOf, helpOf, helpReady } from '../../sim/friendship';
import { addressOf } from '../../sim/systems/deeds';
import type { Command } from '../../sim/kernel/commands';
import type { SimEvent } from '../../sim/kernel/events';
import type { SimState } from '../../sim/state';

export interface TalkDeps {
  read: () => { state: SimState; who: number };
  send: (c: Command) => void;
  /** Paints an NPC's head and shoulders (16 x 16) into a canvas. */
  drawPortrait: (canvas: HTMLCanvasElement, npcId: string) => void;
  drawIcon: (canvas: HTMLCanvasElement, iconId: string) => void;
  /** Keep marks and quick slot pins, for the shop. */
  prefs?: TradePrefs;
  onOpenChange: (open: boolean) => void;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** Adds children in order. (`Element.append` is typed for the Worker's HTMLRewriter here.) */
function put<T extends HTMLElement>(parent: T, ...kids: (HTMLElement | null)[]): T {
  for (const k of kids) if (k) parent.appendChild(k);
  return parent;
}

const nameOf = itemName;

/**
 * The dialogue sheet and the shop sheet (design/09): clear text in a bottom sheet with the
 * speaker's pixel portrait, tap to advance, choices as large buttons, and a scrollable log.
 * Everything the player picks goes to the sim as a command. Text uses `textContent` only.
 */
export class TalkSheet {
  private sheet: HTMLElement | null = null;
  private npc = '';
  private node: DialogueNode | null = null;
  private log: HTMLElement | null = null;
  private actions: HTMLElement | null = null;
  private shop: ShopPanel | null = null;
  private ready = false;
  private giftOpen = false;
  private lessonsOpen = false;
  private recipesOpen = false;
  private nodeId = '';
  private storageOpen = false;
  private restOpen = false;
  /** The rest panel is for a rest point in the wild: no Paths, a short rest (M5-25). */
  private restCamp = false;
  private restMsg = '';
  private station: StationPanel | null = null;
  private lastStation: string | null = null;
  /** What was picked at the station when the craft began, so the panel comes back as it was. */
  private stationKept: StationPanel['kept'] | undefined;

  constructor(
    private readonly root: HTMLElement,
    private readonly deps: TalkDeps,
  ) {
    window.addEventListener('keydown', (e) => {
      if (this.sheet && e.code === 'Escape') {
        e.preventDefault();
        this.close();
      }
    });
  }

  /** The person being talked to, or empty when no talk is open. */
  get speaker(): string {
    return this.sheet ? this.npc : '';
  }

  get isOpen(): boolean {
    return this.sheet !== null;
  }

  close(): void {
    if (!this.sheet) return;
    this.sheet.remove();
    this.sheet = null;
    this.node = null;
    this.log = null;
    this.actions = null;
    this.shop = null;
    this.storageOpen = false;
    this.restOpen = false;
    this.restCamp = false;
    if (this.station) this.stationKept = this.station.kept;
    this.station = null;
    this.deps.onOpenChange(false);
  }

  private mount(cls: string, label: string): HTMLElement {
    this.close();
    const s = el('section', `pow-panel pow-sheet ${cls}`);
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', label);
    this.root.appendChild(s);
    this.sheet = s;
    this.deps.onOpenChange(true);
    return s;
  }

  /** Starts a conversation with an NPC at the node its conditions pick. */
  openTalk(npcId: string): void {
    const d = findDialogue(npcId);
    const npc = findNpc(npcId);
    const { state, who } = this.deps.read();
    const first = startNode(state, who, npcId);
    if (!d || !npc || !first) return;
    const s = this.mount(`pow-talk ${d.style === 'chat' ? 'pow-chat' : ''}`, npc.name);
    this.npc = npcId;
    const head = el('header', 'pow-talk-head');
    const portrait = el('canvas', 'pow-portrait');
    portrait.width = 16;
    portrait.height = 16;
    portrait.setAttribute('aria-hidden', 'true');
    this.deps.drawPortrait(portrait, npcId);
    const name = el('h2', 'pow-talk-name', npc.name);
    const close = el('button', 'pow-button pow-close', S.talk.close);
    close.type = 'button';
    close.addEventListener('click', () => this.close());
    put(head, portrait, name);
    if (findPerson(npcId)) {
      const hearts = el('span', 'pow-talk-hearts', '');
      hearts.dataset.role = 'hearts';
      put(head, hearts);
      const gift = el('button', 'pow-button', H.gift);
      gift.type = 'button';
      gift.addEventListener('click', () => {
        this.giftOpen = !this.giftOpen;
        this.lessonsOpen = false;
        this.recipesOpen = false;
        this.drawActions();
      });
      put(head, gift);
    }
    put(head, close);
    this.giftOpen = false;
    this.lessonsOpen = false;
    this.recipesOpen = false;
    this.log = el('div', 'pow-talk-log');
    this.log.setAttribute('role', 'log');
    this.log.setAttribute('aria-label', S.talk.log);
    this.actions = el('div', 'pow-talk-actions');
    put(s, head, this.log, this.actions);
    this.show(first);
  }

  private addLine(who: 'npc' | 'you', text: string): void {
    if (!this.log) return;
    const p = el('p', `pow-line pow-line-${who}`);
    const name = who === 'you' ? S.talk.you : (findNpc(this.npc)?.name ?? '');
    if (findDialogue(this.npc)?.style === 'chat' && who === 'npc') {
      p.appendChild(el('span', 'pow-line-name', name));
      p.appendChild(document.createTextNode(` ${text}`));
    } else p.textContent = text;
    this.log.appendChild(p);
    this.log.scrollTop = this.log.scrollHeight;
  }

  private show(at: string): void {
    // `@start` is the node the talk would have begun at, without the friendship entries.
    let id = at;
    if (at === '@start') {
      const r = this.deps.read();
      id = startNode(r.state, r.who, this.npc, true) ?? '';
    }
    const d = findDialogue(this.npc);
    const node = d?.nodes[id];
    if (!node || !this.actions) return this.close();
    this.node = node;
    this.deps.send({ type: 'talk', npc: this.npc, node: id, choice: -1 });
    const { state, who } = this.deps.read();
    // `{address}` is how the shown Path (or else the handle) is said.
    this.addLine(
      'npc',
      (DIALOGUE_STRINGS[node.text] ?? node.text).split('{address}').join(addressOf(state, who)),
    );
    this.nodeId = id;
    this.drawActions();
  }

  /** The buttons under the line: the gift list while it is open, else this node's choices or its way on. */
  private drawActions(): void {
    const node = this.node;
    const id = this.nodeId;
    if (!node || !this.actions) return;
    const { state, who } = this.deps.read();
    const hearts = this.sheet?.querySelector('[data-role="hearts"]');
    if (hearts && findPerson(this.npc))
      hearts.textContent = H.headHearts.replace('{n}', String(heartsOf(state, this.npc)));
    if (this.giftOpen) return this.drawGifts();
    if (this.lessonsOpen) return this.drawLessons();
    if (this.recipesOpen) return this.drawRecipes();
    this.actions.textContent = '';
    const choices = (node.choices ?? [])
      .map((c, i) => ({ c, i }))
      .filter(({ c }) => holds(state, who, c.if));
    if (choices.length > 0) {
      for (const { c, i } of choices) {
        const b = el('button', 'pow-button pow-choice', DIALOGUE_STRINGS[c.text] ?? c.text);
        b.type = 'button';
        b.addEventListener('click', () => {
          this.addLine('you', DIALOGUE_STRINGS[c.text] ?? c.text);
          this.deps.send({ type: 'talk', npc: this.npc, node: id, choice: i });
          if (c.next) this.show(c.next);
          else this.close();
        });
        this.actions.appendChild(b);
      }
    } else {
      const next = node.next;
      const b = el('button', 'pow-button pow-choice', next ? S.talk.continue : S.talk.done);
      b.type = 'button';
      b.addEventListener('click', () => (next ? this.show(next) : this.close()));
      this.actions.appendChild(b);
    }
    // Lessons from whoever sets a skill's Trials (POW-M8-30).
    if (taughtBy(this.npc).length > 0) {
      const b = el('button', 'pow-button', L.open);
      b.type = 'button';
      b.dataset.key = 'lessons';
      b.addEventListener('click', () => {
        this.lessonsOpen = true;
        this.drawActions();
      });
      this.actions.appendChild(b);
    }
    // Recipes from whoever's craft it is (POW-M9-23).
    if (soldBy(this.npc).length > 0) {
      const b = el('button', 'pow-button', L.recipes.open);
      b.type = 'button';
      b.dataset.key = 'recipes';
      b.addEventListener('click', () => {
        this.recipesOpen = true;
        this.drawActions();
      });
      this.actions.appendChild(b);
    }
    // At five hearts a person's help, once its period has passed (the smith mends at the shop instead).
    const help = helpOf(state, this.npc);
    if (help && help.kind !== 'repair' && helpReady(state, this.npc)) {
      const b = el('button', 'pow-button pow-help', H.help);
      b.type = 'button';
      b.addEventListener('click', () =>
        this.deps.send({ type: 'heart', op: 'help', npc: this.npc }),
      );
      this.actions.appendChild(b);
    }
    this.actions.querySelector('button')?.focus();
  }

  /** The bag as a list of things to give. Nothing here says how the person will take it. */
  private drawGifts(): void {
    if (!this.actions) return;
    const { state, who } = this.deps.read();
    const inv = state.entities.comps.inventory[who];
    this.actions.textContent = '';
    const name = findNpc(this.npc)?.name ?? '';
    this.actions.appendChild(el('p', 'pow-talk-gifthead', fill(H.giftTitle, { name })));
    let n = 0;
    inv?.slots.forEach((st, slot) => {
      if (!st || (ITEMS[st.item]?.value ?? 0) <= 0) return;
      n++;
      const b = el('button', 'pow-button pow-choice', `${nameOf(st.item)} x${st.qty}`);
      b.type = 'button';
      b.addEventListener('click', () =>
        this.deps.send({ type: 'heart', op: 'gift', npc: this.npc, slot }),
      );
      this.actions?.appendChild(b);
    });
    if (n === 0) this.actions.appendChild(el('p', 'pow-empty', H.giftNone));
    const back = el('button', 'pow-button', H.giftBack);
    back.type = 'button';
    back.addEventListener('click', () => {
      this.giftOpen = false;
      this.drawActions();
    });
    this.actions.appendChild(back);
  }

  /** What this person teaches for coin: a button a skill, or why there is no lesson in it now. */
  private drawLessons(): void {
    const box = this.actions;
    if (!box) return;
    const { state, who } = this.deps.read();
    const name = findNpc(this.npc)?.name ?? '';
    box.textContent = '';
    box.appendChild(el('p', 'pow-talk-gifthead', fill(L.title, { name })));
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    box.appendChild(el('p', 'pow-hint', `${L.hint} ${fill(L.purse, { n: coin })}`));
    for (const { skill } of taughtBy(this.npc)) {
      const l = lessonOf(state, who, this.npc, skill);
      if (!l) continue;
      const at = { skill: SKILLS[skill]?.name ?? '', from: l.points, to: l.points + 1 };
      const why = lessonWhy(l, this.npc);
      const b = el('button', 'pow-button pow-choice pow-lesson');
      b.type = 'button';
      b.dataset.key = `lesson-${skill}`;
      b.disabled = l.block !== null;
      const what =
        l.block === 'cap' || l.block === 'trial'
          ? `${at.skill} ${at.from}`
          : fill(l.trial === null ? L.row : L.rowLast, at);
      put(b, el('span', 'pow-lesson-name', what));
      if (l.price > 0) put(b, el('span', 'pow-lesson-price', fill(L.price, { n: l.price })));
      if (why) put(b, el('span', 'pow-lesson-why', why));
      b.addEventListener('click', () => {
        b.disabled = true;
        this.deps.send({ type: 'lesson', npc: this.npc, skill });
      });
      box.appendChild(b);
    }
    const back = el('button', 'pow-button', L.back);
    back.type = 'button';
    back.dataset.key = 'lessons-back';
    back.addEventListener('click', () => {
      this.lessonsOpen = false;
      this.drawActions();
    });
    box.appendChild(back);
  }

  /** The recipes this person sells and the player lacks: what each makes, and its price. */
  private drawRecipes(): void {
    const box = this.actions;
    if (!box) return;
    const { state, who } = this.deps.read();
    const name = findNpc(this.npc)?.name ?? '';
    const coin = state.entities.comps.avatar[who]?.coin ?? 0;
    const top = this.sheet?.scrollTop ?? 0;
    box.textContent = '';
    // Above the list, which can be long.
    const back = el('button', 'pow-button', L.back);
    back.type = 'button';
    back.dataset.key = 'recipes-back';
    back.addEventListener('click', () => {
      this.recipesOpen = false;
      this.drawActions();
    });
    const rows = recipesToBuy(state, who, this.npc);
    put(
      box,
      el('p', 'pow-talk-gifthead', fill(L.recipes.title, { name })),
      el(
        'p',
        'pow-hint',
        rows.length > 0
          ? `${L.recipes.hint} ${fill(L.purse, { n: coin })}`
          : fill(L.recipes.none, { name }),
      ),
      back,
    );
    for (const r of rows) {
      const b = el('button', 'pow-button pow-choice pow-lesson');
      b.type = 'button';
      b.dataset.key = `buy-${r.id}`;
      b.disabled = coin < r.price;
      put(
        b,
        el('span', 'pow-lesson-name', fill(L.recipes.row, { recipe: r.name, n: r.tier })),
        el('span', 'pow-lesson-price', fill(L.price, { n: r.price })),
        r.about ? el('span', 'pow-lesson-why', r.about) : null,
      );
      b.addEventListener('click', () => {
        b.disabled = true;
        this.deps.send({ type: 'buyRecipe', npc: this.npc, recipe: r.id });
      });
      box.appendChild(b);
    }
    // The list stays where it was, one shorter, after a purchase.
    if (this.sheet) this.sheet.scrollTop = top;
  }

  /** A lesson was given: say what came of it, and show the next one with its price. */
  private onLesson(skill: string): void {
    const { state, who } = this.deps.read();
    const l = lessonOf(state, who, this.npc, skill);
    const name = SKILLS[skill]?.name ?? '';
    this.note(
      l?.block === 'trial'
        ? fill(L.doneReady, { skill: name })
        : fill(L.done, { skill: name, n: l?.points ?? 0 }),
    );
    this.drawActions();
    // Focus stays on the skill, so the next lesson is one more press.
    const next = this.actions?.querySelector<HTMLButtonElement>(`[data-key="lesson-${skill}"]`);
    if (next && !next.disabled) next.focus();
  }

  /** A line in the log that is not the person speaking: what the hearts did. */
  private note(text: string): void {
    if (!this.log) return;
    const p = el('p', 'pow-line pow-line-note', text);
    this.log.appendChild(p);
    this.log.scrollTop = this.log.scrollHeight;
  }

  /** Reacts to friendship events while a talk is open. */
  private onHeartEvent(e: SimEvent): void {
    const name = findNpc(this.npc)?.name ?? '';
    if (e.type === 'giftGiven' && e.npc === this.npc) {
      this.giftOpen = false;
      const f = findFriend(this.npc);
      this.addLine('npc', f ? (DIALOGUE_STRINGS[friendKey(this.npc, `gift_${e.kind}`)] ?? '') : '');
      this.drawActions();
    } else if (e.type === 'heartsUp' && e.npc === this.npc)
      this.note(fill(H.line.heartsUp, { name, n: String(e.hearts) }));
    else if (e.type === 'friendUnlock' && e.npc === this.npc) {
      const line = DIALOGUE_STRINGS[friendKey(this.npc, `unlock_${e.at}`)];
      if (line) this.note(line);
    } else if (e.type === 'friendDenied' && e.npc === this.npc)
      this.note(H.denied[e.reason as keyof typeof H.denied] ?? H.denied.item);
    else if (e.type === 'helpGiven' && e.npc === this.npc) {
      this.note(fill(H.line.helpGiven, { name }));
      this.drawActions();
    } else if (e.type === 'partnerChanged' && e.npc === this.npc)
      this.note(fill(e.partner ? H.line.partnerYes : H.line.partnerEnd, { name }));
  }

  /** Reacts to sim events: opens the shop, and reports what happened there. */
  onEvent(e: SimEvent): void {
    if (this.sheet) this.onHeartEvent(e);
    if (e.type === 'lessonTaken' && this.sheet && e.npc === this.npc) this.onLesson(e.skill);
    if (e.type === 'recipeBought' && this.sheet && e.npc === this.npc) {
      const r = RECIPES[e.recipe];
      const row = this.actions?.querySelector<HTMLElement>(`[data-key="buy-${e.recipe}"]`);
      const next = (row?.nextElementSibling as HTMLElement | null)?.dataset.key;
      if (r) this.note(fill(L.recipes.done, { recipe: recipeName(r) }));
      this.drawActions();
      this.actions
        ?.querySelector<HTMLElement>(`[data-key="${next ?? 'recipes-back'}"]`)
        ?.focus({ preventScroll: true });
    }
    if (e.type === 'talkStarted') this.openTalk(e.npc);
    else if (e.type === 'shopOpened') this.openShop(e.shop);
    else if (e.type === 'storageOpened') this.openStorage();
    else if (e.type === 'stationOpened') this.openStation(e.station);
    else if (e.type === 'bedOpened') this.openRest();
    else if (e.type === 'campOpened') this.openRest(true);
    else if (this.restOpen && e.type === 'slept') {
      this.restMsg = this.restCamp ? S.rest.campSlept : S.rest.slept;
      this.renderRest();
    } else if (this.restOpen && e.type === 'pathWorn') this.renderRest();
    else if (e.type === 'craftStarted') this.close();
    else if (e.type === 'crafted' || e.type === 'craftFailed') this.afterCraft(e);
    else if (this.station) this.station.onEvent(e);
    else if (this.storageOpen && e.type === 'storageMoved') this.renderStorage();
    else this.shop?.onEvent(e);
  }

  openShop(shopId: string): void {
    if (!findShop(shopId)) return;
    const s = this.mount('pow-shop pow-trade', S.shop.title);
    this.shop = new ShopPanel(s, { ...this.deps, close: () => this.close() }, shopId);
    this.ready = true;
  }

  /** The Rest panel on a bedroll: sleep, wear and take off Paths, choose the title shown. */
  openRest(camp = false): void {
    this.mount('pow-shop pow-rest', camp ? S.rest.campTitle : S.rest.title);
    this.restOpen = true;
    this.restCamp = camp;
    this.restMsg = '';
    this.renderRest();
  }

  private renderRest(): void {
    const s = this.sheet;
    if (!s || !this.restOpen) return;
    const { state, who } = this.deps.read();
    const paths = state.entities.comps.paths[who];
    s.textContent = '';
    const head = el('header', 'pow-shop-head');
    put(head, el('h2', 'pow-talk-name', this.restCamp ? S.rest.campTitle : S.rest.title));
    const close = el('button', 'pow-button pow-close', S.rest.close);
    close.type = 'button';
    close.addEventListener('click', () => this.close());
    head.appendChild(close);
    const msg = el('p', 'pow-shop-msg', this.restMsg);
    msg.setAttribute('role', 'status');
    const sleep = el('button', 'pow-button pow-choice', S.rest.sleep);
    sleep.type = 'button';
    sleep.addEventListener('click', () => this.deps.send({ type: 'sleep' }));
    if (this.restCamp) {
      put(s, head, el('p', 'pow-hint', S.rest.campNote), msg, sleep);
      this.ready = true;
      return;
    }
    // Sleep for a chosen time (POW-M7-14): no time skip, the workers keep at it.
    const chosen = el('div', 'pow-sleep-choices');
    put(chosen, el('h3', 'pow-heading', SLEEP_STRINGS.heading));
    const options: [string, number][] = [
      [SLEEP_STRINGS.dawn, 0],
      [SLEEP_STRINGS.hours[1], 1],
      [SLEEP_STRINGS.hours[4], 4],
      [SLEEP_STRINGS.hours[8], 8],
    ];
    for (const [label, hours] of options) {
      const b = el('button', 'pow-button pow-choice', label);
      b.type = 'button';
      b.addEventListener('click', () => {
        this.deps.send({ type: 'sleep', hours });
        this.close();
      });
      chosen.appendChild(b);
    }
    chosen.appendChild(el('p', 'pow-hint', SLEEP_STRINGS.note));
    put(
      s,
      head,
      msg,
      sleep,
      chosen,
      el('h3', 'pow-heading', fill(S.rest.paths, { max: String(PATHS_BALANCE.maxWorn) })),
    );
    const list = el('ul', 'pow-shop-list');
    for (const id of paths?.earned ?? []) {
      const def = PATHS[id];
      if (!def) continue;
      const worn = paths?.worn.includes(id) === true;
      const li = el('li', 'pow-shop-row pow-part-listrow');
      const name = PATH_STRINGS[def.nameKey] ?? id;
      const mark = paths?.shown === id ? ` (${S.pathsShown})` : worn ? ` (${S.pathsWorn})` : '';
      const b = el('button', 'pow-button', worn ? S.rest.takeOff : S.rest.wear);
      b.type = 'button';
      b.setAttribute('aria-label', `${worn ? S.rest.takeOff : S.rest.wear} ${name}`);
      b.addEventListener('click', () => this.deps.send({ type: 'wearPath', path: id, on: !worn }));
      put(li, el('span', 'pow-shop-name', `${name}${mark}`), b);
      if (worn && paths?.shown !== id) {
        const sb = el('button', 'pow-button', S.rest.show);
        sb.type = 'button';
        sb.setAttribute('aria-label', `${S.rest.show}: ${name}`);
        sb.addEventListener('click', () => this.deps.send({ type: 'showPath', path: id }));
        li.appendChild(sb);
      }
      list.appendChild(li);
      list.appendChild(el('li', 'pow-hint', PATH_STRINGS[def.giftKey] ?? ''));
    }
    if ((paths?.earned.length ?? 0) === 0) list.appendChild(el('li', 'pow-hint', S.rest.noPaths));
    s.appendChild(list);
    const titles = grandTitles(state, who);
    if (titles.length > 0) {
      s.appendChild(el('h3', 'pow-heading', S.rest.grand));
      const ul = el('ul', 'pow-shop-list');
      for (const t of titles) {
        const li = el('li', 'pow-shop-row pow-part-listrow');
        li.appendChild(
          el(
            'span',
            'pow-shop-name',
            `${t.title}, ${t.name}${t.shown ? ` (${S.pathsShown})` : ''}`,
          ),
        );
        if (!t.shown) {
          const b = el('button', 'pow-button', S.rest.show);
          b.type = 'button';
          b.setAttribute('aria-label', `${S.rest.show}: ${t.title}`);
          b.addEventListener('click', () => this.deps.send({ type: 'showPath', path: t.skill }));
          li.appendChild(b);
        }
        ul.appendChild(li);
      }
      s.appendChild(ul);
    }
    this.ready = true;
  }

  /** The end of a craft, or of the last of many: the panel comes back with what was made. */
  private afterCraft(e: Extract<SimEvent, { type: 'crafted' | 'craftFailed' }>): void {
    if (!this.lastStation || e.id !== this.deps.read().who) return;
    if (e.type === 'craftFailed') {
      const fail = CRAFTING.failItem[STATIONS[this.lastStation]?.craft ?? ''] ?? 'item.burnt_mess';
      this.openStation(this.lastStation, null, fill(S.craft.failed, { item: nameOf(fail) }));
      return;
    }
    if (e.run?.more) return;
    const made = [0, 0, 0, 0];
    made[e.quality] = 1;
    this.openStation(this.lastStation, {
      item: e.item,
      qty: e.qty,
      made: e.run?.made ?? made,
      of: e.run?.of ?? 1,
      grade: e.grade ?? (e.run && ITEMS[e.item]?.quality ? e.run.grade : null),
    });
  }

  /** A crafting station (POW-M9-12). After a craft it comes back as it was left, ready for another. */
  openStation(kind: string, result: CraftResult | null = null, msg = ''): void {
    if (!STATIONS[kind]) return;
    const again = (result !== null || msg !== '') && this.lastStation === kind;
    const sheet = this.mount('pow-shop pow-station', S.craft.title[kind] ?? kind);
    this.lastStation = kind;
    this.station = new StationPanel(
      sheet,
      { ...this.deps, close: () => this.close() },
      kind,
      result,
      msg,
      again ? this.stationKept : undefined,
    );
  }

  /** The storage chest: two lists, tap a stack to move it across. */
  openStorage(): void {
    this.mount('pow-shop pow-storage', S.storage.title);
    this.storageOpen = true;
    this.renderStorage();
  }

  private renderStorage(): void {
    const s = this.sheet;
    if (!s || !this.storageOpen) return;
    const { state, who } = this.deps.read();
    const inv = state.entities.comps.inventory[who];
    const store = state.entities.comps.storage[who];
    s.textContent = '';
    const head = el('header', 'pow-shop-head');
    put(head, el('h2', 'pow-talk-name', S.storage.title));
    const close = el('button', 'pow-button pow-close', S.storage.close);
    close.type = 'button';
    close.addEventListener('click', () => this.close());
    head.appendChild(close);
    type Slot = { item: string; qty: number; q?: number } | null;
    /** A list of stacks: the bag, or one compartment (`only` are the store slots it holds). */
    const column = (
      title: string,
      slots: readonly Slot[],
      dir: 'in' | 'out',
      only?: { idx: readonly number[]; total: number; part: string },
    ): HTMLElement => {
      const col = el('section', 'pow-storage-col');
      if (only) col.dataset.part = only.part;
      const idx = only ? only.idx : slots.map((_, i) => i);
      const used = idx.filter((i) => slots[i]).length;
      put(
        col,
        el(only ? 'h4' : 'h3', 'pow-h', title),
        el('p', 'pow-hint', fill(S.storage.count, { used, total: only?.total ?? slots.length })),
      );
      const list = el('ul', 'pow-shop-list');
      idx.forEach((slot) => {
        const stack = slots[slot];
        if (!stack) return;
        const li = el('li', 'pow-shop-row pow-part-listrow');
        const icon = el('canvas', 'pow-icon');
        icon.width = 12;
        icon.height = 12;
        icon.setAttribute('aria-hidden', 'true');
        this.deps.drawIcon(icon, ITEMS[stack.item]?.icon ?? '');
        const q = stack.q ? ` ${S.qualityGlyph[stack.q] ?? ''}` : '';
        const name = el('span', 'pow-shop-name', `${nameOf(stack.item)}${q} x${stack.qty}`);
        const label = dir === 'in' ? S.storage.toChest : S.storage.toBag;
        const b = el('button', 'pow-button', label);
        b.type = 'button';
        b.setAttribute('aria-label', `${label} ${nameOf(stack.item)}`);
        b.addEventListener('click', () => this.deps.send({ type: 'store', dir, slot }));
        put(li, icon, name, b);
        list.appendChild(li);
      });
      if (used === 0) list.appendChild(emptyState(S.storage.empty));
      col.appendChild(list);
      return col;
    };
    // One section per compartment the player owns, or that still holds items (POW-M7-15).
    const chest = el('section', 'pow-storage-col pow-storage-parts');
    put(chest, el('h3', 'pow-h', S.storage.chest));
    if (store) {
      const caps = storageCaps(state);
      for (const c of COMPARTMENTS) {
        const idx = slotsOf(store, c);
        if (caps[c] === 0 && !idx.some((i) => store.slots[i])) continue;
        chest.appendChild(
          column(S.storage.parts[c], store.slots, 'out', { idx, total: caps[c], part: c }),
        );
      }
    }
    const cols = el('div', 'pow-storage-cols');
    put(cols, column(S.storage.bag, inv?.slots ?? [], 'in'), chest);
    put(s, head, cols);
    (s.querySelector('.pow-shop-list button') as HTMLElement | null)?.focus();
  }

  /** Re-draws the shop, so coin and the bag stay current. Cheap enough to call when the sheet is open. */
  refresh(): void {
    if (this.storageOpen) this.renderStorage();
    this.shop?.refresh();
  }
}
