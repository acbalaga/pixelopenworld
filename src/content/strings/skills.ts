/** Player-facing text for skills. No em dashes. */
export const SKILL_STRINGS = {
  /** HUD tick after XP is earned. `{n}` is the amount, `{skill}` the skill name. */
  xpTick: '+{n} {skill}',
  /** Banner when a skill gains a point. `{skill}`, `{points}`. */
  rankUp: '{skill} {points}',
  newSkill: 'New skill: {skill}',
  /** Banner when a skill reaches a mastery rank. `{skill}`, `{rank}`. */
  masteryUp: '{skill}: {rank}',
  /** Shown while XP waits on a Trial. */
  waiting: 'Ready for a Trial',
} as const;

const TRIALS: Record<string, string> = {};

/** The Trials' words, when they come (`content/late`). */
export const addTrialStrings = (t: Readonly<Record<string, string>>): void =>
  void Object.assign(TRIALS, t);

/**
 * Trial text. `intro` is what the giver says when offering (and what the Trials log shows), `hint`
 * is the Skills tab line: it names the giver and gives a clue, never the whole answer. The words are in
 * `trials.ts` and come with the late text.
 */
export const TRIAL_STRINGS: Readonly<Record<string, string>> = TRIALS;

/** Fills `{key}` slots in a template. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}
