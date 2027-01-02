import { AUDIO_TUNABLES as T } from '../../content/balance/audio';
import { makeSound, SOUND_ORDER, type SoundReply, type SoundRequest } from './maker';

/**
 * Plays the scores into samples, away from the game's own thread (POW-M12-34). The tune asked for last
 * comes first, since it is the one that is wanted now. Effects are made one at a time with a rest twice as
 * long as the work between, so a phone that has just opened the game keeps its cores for the game.
 */
const jobs: SoundRequest[] = [];
let busy = false;

const post = (r: SoundReply): void =>
  (self as unknown as Worker).postMessage(
    r,
    r.sides.map((s) => s.buffer as ArrayBuffer),
  );
const rest = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));

/** Hands a tune over a piece at a time, so no frame of the game has to take in all of it. */
async function handOver(r: SoundReply): Promise<void> {
  const of = r.sides[0]?.length ?? 0;
  const piece = T.pieceSec * T.rate;
  if (of === 0) post(r);
  for (let at = 0; at < of; at += piece) {
    post({ id: r.id, sides: r.sides.map((s) => s.slice(at, at + piece)), at, of });
    await rest(T.pieceGapMs);
  }
}

async function work(): Promise<void> {
  busy = true;
  while (jobs.length > 0) {
    const last = jobs.map((j) => j.type).lastIndexOf('tune');
    const job = jobs.splice(Math.max(0, last), 1)[0]!;
    const began = performance.now();
    let reply: SoundReply;
    try {
      reply = makeSound(job);
    } catch {
      reply = { id: job.id, sides: [] };
    }
    if (job.type === 'tune') await handOver(reply);
    else {
      post(reply);
      await rest((performance.now() - began) * 2);
    }
  }
  busy = false;
}

/** `back` only brings samples home: there is nothing to do with them. */
type Ask = SoundRequest | { type: 'effects' } | { type: 'back' };

self.addEventListener('message', (e: MessageEvent<Ask>) => {
  const m = e.data;
  if (m.type === 'back') return;
  if (m.type === 'effects')
    jobs.push(...SOUND_ORDER.map((id) => ({ type: 'effect', id }) as const));
  else jobs.push(m);
  if (!busy) void work();
});
