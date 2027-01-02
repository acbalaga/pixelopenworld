import { makeSound, SOUND_ORDER, type SoundReply, type SoundRequest } from './maker';

/**
 * Plays the scores into samples, away from the game's own thread (POW-M12-34). Effects are made one at
 * a time with a gap between, so a tune that is asked for meanwhile comes first.
 */
const jobs: SoundRequest[] = [];
let busy = false;

function work(): void {
  const next = jobs.findIndex((j) => j.type === 'tune');
  const job = jobs.splice(Math.max(0, next), 1)[0];
  busy = job !== undefined;
  if (!job) return;
  let reply: SoundReply;
  try {
    reply = makeSound(job);
  } catch {
    reply = { id: job.id, sides: [] };
  }
  (self as unknown as Worker).postMessage(
    reply,
    reply.sides.map((s) => s.buffer as ArrayBuffer),
  );
  setTimeout(work, 0);
}

self.addEventListener('message', (e: MessageEvent<SoundRequest | { type: 'effects' }>) => {
  if (e.data.type === 'effects')
    jobs.push(...SOUND_ORDER.map((id) => ({ type: 'effect', id }) as const));
  else jobs.push(e.data);
  if (!busy) work();
});
