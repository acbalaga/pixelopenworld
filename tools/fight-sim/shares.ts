import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';

/** Jobs too many for one core. Each has a key, and its result goes back to the parent run as JSON. */
export interface Shared<J, R> {
  /** The option of `fight-sim` that runs these, as in `--accessories`. */
  flag: string;
  jobs: () => J[];
  keyOf: (j: J) => string;
  run: (j: J, seeds: number) => R;
}

/** One share of the jobs, `i/n`, sent back to the run that asked for it. */
export function runShare<J, R>(s: Shared<J, R>, seeds: number, part: string): Promise<void> {
  const [i, n] = part.split('/').map(Number) as [number, number];
  const got = s
    .jobs()
    .filter((_, k) => k % n === i)
    .map((j) => [s.keyOf(j), s.run(j, seeds)] as const);
  return new Promise((done) => process.send!(got, () => done()));
}

/** Every job over the machine's cores, this same script started once for each with its share. */
export async function runShares<J, R>(s: Shared<J, R>, seeds: number): Promise<Map<string, R>> {
  const n = Math.max(1, availableParallelism());
  const share = (i: number): Promise<[string, R][]> =>
    new Promise((done, fail) => {
      const args = [s.flag, '--seeds', String(seeds), '--part', `${i}/${n}`];
      const child = fork(process.argv[1] as string, args);
      let got: [string, R][] | null = null;
      child.on('message', (m) => (got = m as [string, R][]));
      child.on('exit', (code) =>
        got && code === 0 ? done(got) : fail(new Error(`part ${i} ended with ${code}`)),
      );
    });
  const parts = await Promise.all(Array.from({ length: n }, (_, i) => share(i)));
  return new Map(parts.flat());
}
