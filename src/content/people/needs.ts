/** A skill at this level or over. */
export const skill = (id: string, atLeast: number) => ({ skill: `skill.${id}`, atLeast });

/** A boss has been beaten. */
export const cleared = (boss: string) => ({ flag: `cleared:boss.${boss}` });

/** The Trial of a skill at a rank is passed. */
export const passed = (skill: string, rank: 30 | 50 | 75) => ({
  trial: `trial.${skill}.${rank}`,
  is: 'passed' as const,
});
