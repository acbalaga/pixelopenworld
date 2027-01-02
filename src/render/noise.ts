/** A steady number from 0 to 1 for the `i`th block and a step of time. */
export const rnd = (i: number, k = 0): number => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
