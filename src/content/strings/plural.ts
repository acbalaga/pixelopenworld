/** Names whose last word does not take a plain `s`. */
const LAST_WORD: Readonly<Record<string, string>> = {
  Bones: 'Bones',
  Crayfish: 'Crayfish',
  Deer: 'Deer',
  Footman: 'Footmen',
  Grouse: 'Grouse',
  Ox: 'Oxen',
  Peatman: 'Peatmen',
  Strawman: 'Strawmen',
  Wolf: 'Wolves',
};

/** A creature's name for more than one of them, for step text and jobs on the board. */
export function pluralName(name: string): string {
  const last = name.split(' ').pop() as string;
  const head = name.slice(0, name.length - last.length);
  const irregular = LAST_WORD[last];
  if (irregular) return head + irregular;
  if (/(s|x|z|ch|sh)$/.test(last)) return `${name}es`;
  if (/[^aeiou]y$/.test(last)) return `${name.slice(0, -1)}ies`;
  return `${name}s`;
}
