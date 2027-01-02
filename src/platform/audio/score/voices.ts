import type {
  BlownDef,
  BowedDef,
  CallDef,
  HissDef,
  InstrumentDef,
  PluckDef,
  SkinDef,
  StruckDef,
} from '../../../content/audio/types';

/**
 * The game's instruments (POW-M12-34). Each makes one note as plain samples, with no Web Audio, so the
 * audio worker can play a whole tune into one loop and the game's own thread never draws a wave.
 */
export interface Room {
  rate: number;
  rand: () => number;
}

const TAU = Math.PI * 2;
const blank = (c: Room, sec: number): Float32Array =>
  new Float32Array(Math.max(1, Math.ceil(sec * c.rate)));
/** The pull of a one-pole lowpass at `hz`. */
const pole = (c: Room, hz: number): number => 1 - Math.exp((-TAU * hz) / c.rate);

/** A two-pole filter, run over the samples in place: low, high, band, or a peak of `db`. */
export function filter(
  x: Float32Array,
  rate: number,
  kind: 'low' | 'high' | 'band' | 'peak',
  hz: number,
  q: number,
  db = 0,
): Float32Array {
  const w = (TAU * Math.min(hz, rate * 0.45)) / rate;
  const cs = Math.cos(w);
  const al = Math.sin(w) / (2 * q);
  const amp = Math.pow(10, db / 40);
  let a0 = 1 + al;
  let a2 = 1 - al;
  let b0 = al;
  let b1 = 0;
  let b2 = -al;
  if (kind === 'low') {
    b1 = 1 - cs;
    b0 = b2 = b1 / 2;
  } else if (kind === 'high') {
    b1 = -(1 + cs);
    b0 = b2 = -b1 / 2;
  } else if (kind === 'peak') {
    b0 = 1 + al * amp;
    b1 = -2 * cs;
    b2 = 1 - al * amp;
    a0 = 1 + al / amp;
    a2 = 1 - al / amp;
  }
  b0 /= a0;
  b1 /= a0;
  b2 /= a0;
  a2 /= a0;
  const a1 = (-2 * cs) / a0;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i] as number;
    const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = v;
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
  return x;
}

/** Ramps both ends, so no note clicks. */
function soften(c: Room, x: Float32Array, a: number, r: number): Float32Array {
  const na = Math.min(x.length, Math.ceil(a * c.rate));
  const nr = Math.min(x.length, Math.ceil(r * c.rate));
  for (let i = 0; i < na; i++) x[i]! *= i / na;
  for (let i = 0; i < nr; i++) x[x.length - 1 - i]! *= (i / nr) ** 1.5;
  return x;
}

/** Karplus and Strong's string: a burst of noise going round a short loop, tuned with an allpass. */
function pluck(c: Room, o: PluckDef, f: number, dur: number, vel: number): Float32Array {
  const t60 = o.ring * Math.pow(220 / f, 0.45);
  const len = o.damp ? Math.min(t60, dur + o.damp) : t60 * 0.9;
  const out = blank(c, len);
  const s = 0.5 - 0.28 * o.bright;
  const exact = c.rate / f - s;
  let size = Math.floor(exact);
  let part = exact - size;
  if (part < 0.1) {
    size--;
    part++;
  }
  const ap = (1 - part) / (1 + part);
  const g = Math.pow(10, -3 / (f * t60));
  const burst = new Float32Array(size);
  const k = pole(c, Math.min(c.rate * 0.4, (900 + 5200 * o.bright) * (0.55 + 0.6 * vel) + f));
  for (let i = 0; i < size; i++) burst[i] = c.rand() * 2 - 1;
  for (let pass = 0; pass < 2; pass++) {
    let l = 0;
    for (let i = 0; i < 2 * size; i++) {
      l += k * ((burst[i % size] as number) - l);
      if (i >= size) burst[i - size] = l;
    }
  }
  // The notch the finger leaves, and no hum under it.
  const p = Math.max(1, Math.round(size * (o.pick ?? 0.18)));
  const loop = new Float32Array(size);
  let mean = 0;
  for (let i = 0; i < size; i++) {
    loop[i] = (burst[i] as number) - (burst[(i - p + size) % size] as number);
    mean += loop[i] as number;
  }
  mean /= size;
  let power = 0;
  for (let i = 0; i < size; i++) {
    loop[i]! -= mean;
    power += (loop[i] as number) ** 2;
  }
  const lv = (0.25 * vel * (o.gain ?? 1)) / (Math.sqrt(power / size) || 1);
  let at = 0;
  let last = 0;
  let x1 = 0;
  let y1 = 0;
  for (let i = 0; i < out.length; i++) {
    const x = loop[at] as number;
    out[i] = x * lv;
    const lp = (1 - s) * x + s * last;
    last = x;
    const y = ap * lp + x1 - ap * y1;
    x1 = lp;
    y1 = y;
    loop[at] = y * g;
    if (++at === size) at = 0;
  }
  if (o.body) {
    filter(out, c.rate, 'peak', 190, 1.4, 4 * o.body);
    filter(out, c.rate, 'peak', 410, 1.8, 3 * o.body);
    filter(out, c.rate, 'high', 70, 0.7);
  }
  return soften(c, out, 0.0015, o.damp ? Math.min(o.damp, len / 2) : len * 0.25);
}

/** Sines that ring and die, each at its own rate. */
function struck(c: Room, o: StruckDef, f: number, dur: number, vel: number): Float32Array {
  const ring = o.ring * Math.pow(440 / f, 0.5);
  const len = o.damp ? Math.min(ring, dur + o.damp) : ring;
  const out = blank(c, len);
  for (const [ratio, amp, life] of o.modes) {
    const hz = f * ratio;
    if (hz > c.rate * 0.42) continue;
    const soft = o.soft ? 1 / (1 + (hz / o.soft) ** 2) : 1;
    const a = amp * Math.pow(vel, 1 + (ratio - 1) * 0.12) * soft;
    const w = (TAU * hz) / c.rate;
    const k = Math.exp(-6.9 / (ring * life * c.rate));
    // A pair turned a little each sample: a sine without calling for one.
    const cs = Math.cos(w);
    const sn = Math.sin(w);
    let x = 0;
    let y = a * 0.3 * (o.gain ?? 1);
    for (let i = 0; i < out.length; i++) {
      out[i]! += x;
      const nx = (x * cs + y * sn) * k;
      y = (y * cs - x * sn) * k;
      x = nx;
    }
  }
  if (o.knock) {
    const n = Math.min(out.length, Math.floor(0.03 * c.rate));
    const k = pole(c, 900);
    let l = 0;
    for (let i = 0; i < n; i++) {
      l += k * (c.rand() * 2 - 1 - l);
      out[i]! += l * o.knock * vel * (1 - i / n) ** 2;
    }
  }
  return soften(c, out, 0.002, o.damp ? Math.min(o.damp, len / 2) : len * 0.3);
}

/** A few harmonics, breath, and a vibrato that comes in late. */
function blown(c: Room, o: BlownDef, f: number, dur: number, vel: number): Float32Array {
  const out = blank(c, dur + o.release);
  const breath = new Float32Array(out.length);
  for (let i = 0; i < breath.length; i++) breath[i] = c.rand() * 2 - 1;
  filter(breath, c.rate, 'band', f * 2, 1.2);
  const beat = 4.7 + c.rand() * 0.7;
  const off = c.rand() * TAU;
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / c.rate;
    const on = Math.min(1, Math.max(0, (t - 0.22) / 0.35));
    const v = Math.sin(TAU * beat * t + off) * on;
    const scoop = -0.012 * Math.exp(-t / 0.025);
    ph += (f * (1 + scoop + v * 0.0045 * (o.vib ?? 1))) / c.rate;
    const end = t > dur ? Math.max(0, 1 - (t - dur) / o.release) ** 1.6 : 1;
    const env =
      Math.min(1, t / o.attack) ** 0.8 * end * (1 - 0.12 * Math.min(1, t / Math.max(0.3, dur)));
    let s = 0;
    for (let h = 0; h < o.harm.length; h++) {
      if (f * (h + 1) >= c.rate * 0.42) break;
      s += (o.harm[h] as number) * (h > 0 ? 1 + 0.25 * v : 1) * Math.sin(TAU * ph * (h + 1));
    }
    const chiff = 1 + 2.2 * Math.exp(-t / 0.03);
    out[i] =
      env *
      vel *
      (o.gain ?? 1) *
      0.26 *
      (s * (1 + 0.07 * v) + (breath[i] as number) * o.breath * chiff);
  }
  return out;
}

/** Rounds the corner of a saw, so it does not fizz. */
function blep(t: number, dt: number): number {
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

/** A few saws a hair apart, rounded off. */
function bowed(c: Room, o: BowedDef, f: number, dur: number, vel: number): Float32Array {
  const out = blank(c, dur + o.release);
  const ph: number[] = [];
  const step: number[] = [];
  for (let j = 0; j < o.n; j++) {
    ph.push(c.rand());
    step.push((f * (1 + (o.n > 1 ? (j / (o.n - 1)) * 2 - 1 : 0) * o.spread)) / c.rate);
  }
  const off = c.rand() * TAU;
  const lv = (vel * 0.24 * (o.gain ?? 1)) / Math.sqrt(o.n);
  const sway = (t: number): number => {
    const on = Math.min(1, Math.max(0, (t - 0.12) / 0.3));
    return 1 + Math.sin(TAU * 5.3 * t + off) * 0.0038 * (o.vib ?? 1) * on;
  };
  const press = (t: number): number => {
    const rise = t < o.attack ? Math.sin(((t / o.attack) * Math.PI) / 2) ** 1.5 : 1;
    const end = t > dur ? Math.max(0, 1 - (t - dur) / o.release) ** 1.5 : 1;
    return rise * end * (1 + (o.bite ?? 0) * Math.exp(-t / 0.05)) * lv;
  };
  // A hand moves slowly: it is looked at every half millisecond, and goes straight between.
  let env = press(0);
  for (let at = 0; at < out.length; at += 16) {
    const v = sway(at / c.rate);
    const turn = (press((at + 16) / c.rate) - env) / 16;
    const stop = Math.min(out.length, at + 16);
    for (let j = 0; j < o.n; j++) {
      const d = (step[j] as number) * v;
      let p = ph[j] as number;
      for (let i = at; i < stop; i++) {
        p += d;
        if (p >= 1) p -= 1;
        out[i]! += 2 * p - 1 - (p < d || p > 1 - d ? blep(p, d) : 0);
      }
      ph[j] = p;
    }
    for (let i = at; i < stop; i++) {
      out[i]! *= env;
      env += turn;
    }
  }
  filter(out, c.rate, 'low', o.cut * (0.7 + 0.5 * vel) + f * 0.5, 0.7);
  filter(out, c.rate, 'low', o.cut * 1.6 + f, 0.7);
  return filter(out, c.rate, 'peak', 480, 1.1, 2.5);
}

/** A drum skin with a slap of noise on it. */
function skin(c: Room, o: SkinDef, vel: number): Float32Array {
  const out = blank(c, o.ring * 1.4);
  const slap = new Float32Array(out.length);
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / c.rate;
    ph += (o.hz * (1 + o.drop * Math.exp(-t / 0.035))) / c.rate;
    const ring = Math.exp(-t / (o.ring * 0.28));
    out[i] =
      (Math.sin(TAU * ph) +
        0.35 * Math.sin(TAU * ph * 1.59) * Math.exp(-t / 0.05) +
        0.2 * Math.sin(TAU * ph * 2.3) * Math.exp(-t / 0.03)) *
      ring;
    slap[i] = (c.rand() * 2 - 1) * Math.exp(-t / 0.022);
  }
  filter(slap, c.rate, 'band', o.tone ?? 1400, 0.8);
  for (let i = 0; i < out.length; i++)
    out[i] =
      ((out[i] as number) * 0.5 + (slap[i] as number) * o.slap * (0.4 + vel)) * vel * (o.gain ?? 1);
  return soften(c, out, 0.001, o.ring * 0.4);
}

/** Shaped noise. With `to`, its color slides from one place to another, as cloth and water do. */
function hiss(c: Room, o: HissDef, vel: number): Float32Array {
  const out = blank(c, o.attack + o.ring * 3);
  const lv = vel * 0.5 * (o.gain ?? 1);
  // A state filter takes a moving pitch without clicking.
  let low = 0;
  let band = 0;
  const damp = 1 / o.q;
  const span = o.attack + o.ring;
  for (let i = 0; i < out.length; i++) {
    const t = i / c.rate;
    const hz = o.to ? o.hz * Math.pow(o.to / o.hz, Math.min(1, t / span)) : o.hz;
    const k = 2 * Math.sin((Math.PI * Math.min(hz, c.rate * 0.15)) / c.rate);
    const env = t < o.attack ? t / o.attack : Math.exp(-(t - o.attack) / (o.ring * 0.5));
    const high = (c.rand() * 2 - 1) * env - low - damp * band;
    band += k * high;
    low += k * band;
    out[i] = (o.high ? high : band * damp) * lv;
  }
  return soften(c, out, 0.0005, o.ring * 0.5);
}

/** A throat: a bending tone with rasp, breath and a mouth shape. Also a blade, a gust, a growl. */
function call(c: Room, o: CallDef, dur: number, vel: number): Float32Array {
  const out = blank(c, dur + o.release);
  const total = dur + o.release;
  const [f0, f1, f2] = o.bend;
  let ph = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / c.rate;
    const u = t / total;
    // Through the middle pitch at the middle of the call.
    const f = u < 0.5 ? f0 * Math.pow(f1 / f0, u * 2) : f1 * Math.pow(f2 / f1, u * 2 - 1);
    const d = f / c.rate;
    ph += d;
    if (ph >= 1) ph -= 1;
    const pure = Math.sin(TAU * ph);
    const saw = 2 * ph - 1 - blep(ph, d);
    const [beat, deep] = o.flutter ?? [0, 0];
    const shake = 1 - deep * (0.5 + 0.5 * Math.sin(TAU * beat * t));
    const env =
      Math.min(1, t / o.attack) * (t > dur ? Math.max(0, 1 - (t - dur) / o.release) ** 1.7 : 1);
    const voice = pure * (1 - o.rasp) + saw * o.rasp;
    out[i] =
      (voice * (1 - o.air) + (c.rand() * 2 - 1) * o.air) * env * shake * vel * 0.5 * (o.gain ?? 1);
  }
  filter(out, c.rate, 'peak', o.mouth, 1.6, 9);
  filter(out, c.rate, 'low', o.mouth * 2.2, 0.8);
  return filter(out, c.rate, 'high', 60, 0.7);
}

/** One note of an instrument. What has no pitch of its own goes by `f`; drums and noise do not. */
export function playNote(
  c: Room,
  o: InstrumentDef,
  f: number,
  dur: number,
  vel: number,
): Float32Array {
  switch (o.kind) {
    case 'pluck':
      return pluck(c, o, f, dur, vel);
    case 'struck':
      return struck(c, o, f, dur, vel);
    case 'blown':
      return blown(c, o, f, dur, vel);
    case 'bowed':
      return bowed(c, o, f, dur, vel);
    case 'skin':
      return skin(c, o, vel);
    case 'hiss':
      return hiss(c, o, vel);
    case 'call':
      return call(c, o, dur, vel);
  }
}
