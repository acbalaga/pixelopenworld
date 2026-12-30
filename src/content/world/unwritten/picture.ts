/** Pictures in characters, by name: each a name on a line of its own and then its rows, with a blank line after. */
export const pictures = (text: string): Readonly<Record<string, readonly string[]>> =>
  Object.fromEntries(
    text
      .trim()
      .split(/\n\s*\n/)
      .map((block) => {
        const [name, ...rows] = block.split('\n') as [string, ...string[]];
        const w = Math.max(...rows.map((r) => r.length));
        return [name.trim(), rows.map((r) => r.padEnd(w))];
      }),
  );
