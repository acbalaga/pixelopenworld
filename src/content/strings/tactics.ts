/** The Tactics editor (POW-M7-05). Plain words, no em dashes. */
export const TACTICS_STRINGS = {
  title: 'Tactics',
  note: 'Rules your character fights by while your hands are off the controls. The first rule that fits, from the top, is the one used.',
  slots: '{used} of {total} rules.',
  if: 'If',
  then: 'then',
  else: 'Otherwise: attack',
  /** The number a "creatures near me" rule asks for. */
  orMore: '{n} or more',
  add: 'Add a rule',
  remove: 'Remove',
  up: 'Move up',
  down: 'Move down',
  drag: 'Drag to reorder',
  saved: 'Saved. Changes keep themselves.',
  slot: '{n}: {name}',
  slotEmpty: '{n}: empty',
  signature: 'Signature: {name}',
  signatureNone: 'Signature move',
  full: 'Every rule slot is in use.',
  assist: 'Tactics Assist',
  on: 'On',
  off: 'Off',
  /** Under the switch: what Tactics is doing right now, in words. */
  state: {
    off: 'Off. Nobody follows your rules until you turn this on.',
    offEmpty: 'Off. Turn this on and your character fights when you let go of the controls.',
    ready: 'Ready. Let go of the controls for {s} seconds with a creature near, and it fights for you.',
    boss: 'Resting. A boss is near, and that fight is always yours.',
    dungeon: 'Resting. Tactics never fights inside a dungeon.',
  } as Record<string, string>,
  /** On the HUD, as it works. */
  took: 'Tactics takes over',
  did: 'Tactics: {what}',
  rests: {
    boss: 'Tactics rests near a boss. This fight is yours.',
    dungeon: 'Tactics rests in dungeons. This fight is yours.',
  } as Record<string, string>,
  turnOn: 'Turn Tactics on',
  /** Ready-made sets. */
  setsTitle: 'Start with a ready-made set',
  setUse: 'Use it and turn Tactics on',
  sets: {
    careful: { name: 'Careful', note: 'Dodges blows, eats at half Health, backs off when tired.' },
    strong: { name: 'Strong', note: 'Uses your techniques whenever it can, and eats when hurt.' },
  } as Record<string, { name: string; note: string }>,
  /** Under a rule that cannot work as things stand. */
  notes: {
    noFood: 'No food in your bag, so this rule is skipped.',
    noPotion: 'No Focus potion in your bag, so this rule is skipped.',
    noTechnique: 'No technique in this slot. Set one on the Skills tab.',
    passive: 'That technique works by itself, so this rule is skipped.',
    noCompanion: 'No companion is out with you.',
    noFeed: 'Nothing feeds a companion in a fight yet, so this rule is skipped.',
    covers: 'This rule always fits, so the rules under it are never reached.',
  } as Record<string, string>,
  conditions: {
    always: 'Always, when it can',
    selfHpBelow: 'My Health is under',
    selfStaBelow: 'My Stamina is under',
    selfFocBelow: 'My Focus is under',
    telegraphNear: 'A creature winds up a blow',
    targetStatus: 'My target has a status',
    foesNear: 'Creatures near me number',
    companionHpBelow: 'Companion Health is under',
  } as Record<string, string>,
  actions: {
    attack: 'Attack',
    technique: 'Use a technique',
    dodgeAway: 'Dodge aside',
    eat: 'Eat',
    drink: 'Drink a Focus potion',
    feedCompanion: 'Feed my companion',
    backOff: 'Back off',
  } as Record<string, string>,
  /** How a locked condition says what opens it. */
  unlocks: {
    combat: 'opens at rank {n} in any weapon or magic skill',
    taming: 'opens at Taming rank {n}',
  } as Record<string, string>,
  refused: {
    slots: 'There are more rules than rule slots.',
    locked: 'A rule uses a condition that is not open yet.',
    unknown: 'A rule could not be read.',
    value: 'A rule has a value out of range.',
    slot: 'A rule names a technique slot that does not exist.',
  } as Record<string, string>,
};
