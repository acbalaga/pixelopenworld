import '/home/claude/m907/tests/support/content';
import { bossRow } from '/home/claude/m907/tools/fight-sim/bossRow';
import { DESERT_BOSSES } from '/home/claude/m907/src/content/regions/glass_desert/bosses';
const n=Number(process.argv[2]); console.log(bossRow(DESERT_BOSSES[n]!,7,Number(process.argv[3]??3)));
