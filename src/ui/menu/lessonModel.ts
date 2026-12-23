import { findNpc } from '../../content/registry';
import { INDEX_NPCS } from '../../content/regionIndex';
import { TRIALS } from '../../content/skills';
import { fill } from '../../content/strings/skills';
import { TRAINER_STRINGS as L } from '../../content/strings/trainers';
import type { Lesson } from '../../sim/trainers';

/** Why a trainer gives no lesson in a skill now, in their pupil's words. Empty when they do. */
export function lessonWhy(l: Lesson, npc: string): string {
  const name = findNpc(npc)?.name ?? '';
  if (l.block === 'cap') return fill(L.why.cap, { name });
  if (l.block === 'coin') return fill(L.why.coin, { n: l.price });
  if (l.block !== 'trial') return '';
  const t = Object.values(TRIALS).find((x) => x.skill === l.skill && x.threshold === l.trial);
  const giver = t && 'npc' in t.giver ? t.giver.npc : npc;
  if (giver === npc) return fill(L.why.trialSelf, { n: l.trial ?? 0 });
  // The Trial may be another region's, whose people are not loaded: the index has every name.
  const who = INDEX_NPCS.find((x) => x.id === giver)?.name ?? '';
  return fill(L.why.trial, { n: l.trial ?? 0, name: who });
}
