/**
 * Just enough of a page to mount the Menu in a unit test (POW-M8-31): elements, attributes, simple
 * selectors, events that bubble, and focus. No layout and no painting; the browser specs check those.
 */
type Listener = (e: TinyEvent) => void;

class TinyEvent {
  defaultPrevented = false;
  stopped = false;
  target: TinyElement | null = null;
  relatedTarget: TinyElement | null = null;
  [k: string]: unknown;
  constructor(
    readonly type: string,
    init: Record<string, unknown> = {},
  ) {
    Object.assign(this, init);
  }
  preventDefault(): void {
    this.defaultPrevented = true;
  }
  stopPropagation(): void {
    this.stopped = true;
  }
  stopImmediatePropagation(): void {
    this.stopped = true;
  }
}

class Target {
  private readonly on = new Map<string, Listener[]>();
  addEventListener(type: string, f: Listener): void {
    this.on.set(type, [...(this.on.get(type) ?? []), f]);
  }
  removeEventListener(type: string, f: Listener): void {
    this.on.set(
      type,
      (this.on.get(type) ?? []).filter((x) => x !== f),
    );
  }
  fire(e: TinyEvent): void {
    for (const f of this.on.get(e.type) ?? []) f(e);
  }
}

class TinyNode extends Target {
  parentNode: TinyElement | null = null;
  text = '';
  get textContent(): string {
    return this.text;
  }
  set textContent(t: string) {
    this.text = t;
  }
}

const camel = (k: string): string => k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
const kebab = (k: string): string => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
/** Attributes the code reads and writes as properties. */
const REFLECTED = ['id', 'title', 'type', 'name', 'htmlFor', 'placeholder', 'min', 'max', 'step'];

export class TinyElement extends TinyNode {
  readonly attrs = new Map<string, string>();
  childNodes: TinyNode[] = [];
  hidden = false;
  disabled = false;
  tabIndex = 0;
  value = '';
  selected = false;
  scrollTop = 0;
  scrollLeft = 0;
  scrollWidth = 0;
  clientWidth = 0;
  width = 0;
  height = 0;
  readonly style: Record<string, unknown> = { setProperty: () => {} };
  readonly dataset: Record<string, string>;
  [k: string]: unknown;

  constructor(
    readonly tagName: string,
    readonly page: TinyPage,
  ) {
    super();
    const { attrs } = this;
    this.dataset = new Proxy({} as Record<string, string>, {
      get: (_, k: string) => attrs.get(`data-${kebab(k)}`),
      set: (_, k: string, v: string) => (attrs.set(`data-${kebab(k)}`, v), true),
      ownKeys: () =>
        [...attrs.keys()].filter((k) => k.startsWith('data-')).map((k) => camel(k.slice(5))),
    });
    for (const k of REFLECTED)
      Object.defineProperty(this, k, {
        get: () => attrs.get(k) ?? '',
        set: (v: string) => attrs.set(k, String(v)),
      });
  }

  get className(): string {
    return this.attrs.get('class') ?? '';
  }
  set className(c: string) {
    this.attrs.set('class', c);
  }
  get classList() {
    const all = (): string[] => this.className.split(' ').filter((x) => x !== '');
    const add = (...c: string[]): void => {
      this.className = [...new Set([...all(), ...c])].join(' ');
    };
    const remove = (...c: string[]): void => {
      this.className = all()
        .filter((x) => !c.includes(x))
        .join(' ');
    };
    return {
      add,
      remove,
      contains: (c: string) => all().includes(c),
      toggle: (c: string, on = !all().includes(c)) => (on ? add(c) : remove(c), on),
    };
  }

  setAttribute(k: string, v: string): void {
    this.attrs.set(k, v);
  }
  getAttribute(k: string): string | null {
    return this.attrs.get(k) ?? null;
  }
  removeAttribute(k: string): void {
    this.attrs.delete(k);
  }
  hasAttribute(k: string): boolean {
    return this.attrs.has(k);
  }

  get children(): TinyElement[] {
    return this.childNodes.filter((n): n is TinyElement => n instanceof TinyElement);
  }
  get childElementCount(): number {
    return this.children.length;
  }
  get firstChild(): TinyNode | null {
    return this.childNodes[0] ?? null;
  }
  get lastElementChild(): TinyElement | null {
    return this.children.at(-1) ?? null;
  }
  override get textContent(): string {
    return this.childNodes.map((n) => n.textContent).join('');
  }
  override set textContent(t: string) {
    for (const n of this.childNodes) n.parentNode = null;
    this.childNodes = [];
    if (t !== '') {
      const n = new TinyNode();
      n.text = t;
      this.appendChild(n);
    }
  }
  appendChild<T extends TinyNode>(n: T): T {
    return this.insertBefore(n, null);
  }
  insertBefore<T extends TinyNode>(n: T, at: TinyNode | null): T {
    n.parentNode?.removeChild(n);
    const i = at ? this.childNodes.indexOf(at) : this.childNodes.length;
    this.childNodes.splice(i, 0, n);
    n.parentNode = this;
    return n;
  }
  removeChild(n: TinyNode): void {
    this.childNodes = this.childNodes.filter((x) => x !== n);
    n.parentNode = null;
  }
  replaceChildren(...kids: TinyNode[]): void {
    this.textContent = '';
    for (const k of kids) this.appendChild(k);
  }
  remove(): void {
    this.parentNode?.removeChild(this);
  }
  replaceWith(n: TinyNode): void {
    const up = this.parentNode;
    if (!up) return;
    up.insertBefore(n, this);
    this.remove();
  }

  get isConnected(): boolean {
    return this.page.body.contains(this);
  }
  contains(n: unknown): boolean {
    for (let x = n as TinyNode | null; x; x = x.parentNode) if (x === this) return true;
    return false;
  }
  all(): TinyElement[] {
    return this.children.flatMap((c) => [c, ...c.all()]);
  }
  matches(sel: string): boolean {
    return sel.split(',').some((one) => {
      const parts = one.trim().split(/\s+/);
      const fits = (e: TinyElement, p: string): boolean =>
        (p.match(/^[a-z0-9]+|\.[\w-]+|\[[^\]]+\]/gi) ?? []).every((b) => {
          if (b[0] === '.') return e.classList.contains(b.slice(1));
          if (b[0] !== '[') return e.tagName === b.toUpperCase();
          const m = /^\[([\w-]+)(?:(\^?=)["']?([^"']*)["']?)?\]$/.exec(b)!;
          const v = e.getAttribute(m[1]!);
          if (v === null) return false;
          return !m[2] || (m[2] === '^=' ? v.startsWith(m[3]!) : v === m[3]);
        });
      if (!fits(this, parts.pop()!)) return false;
      let up: TinyElement | null = this.parentNode;
      while (parts.length > 0 && up) {
        if (fits(up, parts.at(-1)!)) parts.pop();
        up = up.parentNode;
      }
      return parts.length === 0;
    });
  }
  querySelectorAll(sel: string): TinyElement[] {
    return this.all().filter((e) => e.matches(sel));
  }
  querySelector(sel: string): TinyElement | null {
    return this.querySelectorAll(sel)[0] ?? null;
  }
  closest(sel: string): TinyElement | null {
    return this.matches(sel) ? this : (this.parentNode?.closest(sel) ?? null);
  }

  /** Shown, as far as the `hidden` flags go. */
  get shown(): boolean {
    return !this.hidden && (this.parentNode?.shown ?? true);
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, right: 360, bottom: 360, width: 360, height: 360, x: 0, y: 0 };
  }
  focus(): void {
    this.page.document.activeElement = this;
  }
  dispatch(type: string, init: Record<string, unknown> = {}): TinyEvent {
    const e = new TinyEvent(type, init);
    e.target = this;
    this.bubble(e);
    return e;
  }
  private bubble(e: TinyEvent): void {
    this.fire(e);
    if (!e.stopped) this.parentNode?.bubble(e);
  }
  /** A tap: focus, then the click, unless it is switched off. */
  click(): void {
    if (this.disabled) return;
    this.focus();
    this.dispatch('click');
  }
  /** A canvas context that takes every call and draws nothing. */
  getContext(): unknown {
    return new Proxy(
      {},
      {
        get: (_, k) =>
          k === 'measureText' ? (s: string) => ({ width: s.length * 6 }) : () => undefined,
        set: () => true,
      },
    );
  }
}

export class TinyPage {
  readonly body: TinyElement;
  readonly document: Record<string, unknown> & { activeElement: TinyElement | null };
  readonly window: Target;

  constructor() {
    this.body = new TinyElement('BODY', this);
    const make = (tag: string): TinyElement => new TinyElement(tag.toUpperCase(), this);
    this.document = {
      body: this.body,
      documentElement: make('html'),
      activeElement: this.body,
      createElement: make,
      createElementNS: (_: string, tag: string) => make(tag),
      createTextNode: (t: string) => {
        const n = new TinyNode();
        n.text = t;
        return n;
      },
      querySelector: (s: string) => this.body.querySelector(s),
      addEventListener: () => {},
    };
    this.window = Object.assign(new Target(), {
      setInterval: () => 1,
      clearInterval: () => {},
      devicePixelRatio: 1,
      matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    });
  }

  /** The globals the interface reads. Pass each to `vi.stubGlobal`. */
  globals(): Record<string, unknown> {
    return {
      document: this.document,
      window: this.window,
      history: { pushState: () => {}, back: () => {}, go: () => {} },
      Node: TinyNode,
      HTMLElement: TinyElement,
      HTMLSelectElement: class {},
      ImageData: class {},
    };
  }
}
