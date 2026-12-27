// Draws the prints in the README and on the page from invented people.
import { mkdirSync, writeFileSync } from 'node:fs';
import { PEOPLE } from './sample.mjs';
import { drawPrint } from '../src/print.mjs';
mkdirSync('gallery', { recursive: true });
for (const [k, D] of Object.entries(PEOPLE)) writeFileSync(`gallery/${k}.svg`, drawPrint(D));
writeFileSync('gallery/ja.svg', drawPrint(PEOPLE['moss-fern'], { L: (a, b) => b }));
