/** Writes the loading splash's picture into `index.html`. Run it after the gate's drawing changes. */
import { readFileSync, writeFileSync } from 'node:fs';
import { withSplash } from './art';

const html = readFileSync('index.html', 'utf8');
writeFileSync('index.html', withSplash(html));
console.log('splash: wrote the gate into index.html');
