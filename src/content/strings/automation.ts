import { CLAIM_STRINGS } from './claims';

/** Edda's talk about hands (POW-M7-03). Plain text, no em dashes. */
export const AUTOMATION_DIALOGUE_STRINGS: Readonly<Record<string, string>> = {
  ...CLAIM_STRINGS,
  'dlg.reeve.c_more': 'Is there anything else?',
  'dlg.reeve.more':
    'Land and labor, mostly. Ask when you are ready for either. The Meadow does not hurry.',
  'dlg.reeve.c_hands': 'I could use some help on the land.',
  'dlg.reeve.hands':
    'There are people in the Meadow who want steady work. A hand does what you have shown you can do, a little slower than you, and is paid by the day. Pay a week ahead and they keep to it.',
  'dlg.reeve.c_hire': 'Send someone my way.',
  'dlg.reeve.c_claims': 'I want a place to work, a claim.',
  'dlg.reeve.claims':
    'Four sites are open to a claim: the Stonecrop shaft, the oak grove across the Lark, the herb meadow, and a stretch of the Lark bank. Four hundred coin buys one for good, and the people here need to know you first. You can still work it by hand. A crate comes with it, and your workers use that.',
  'dlg.reeve.claimed': 'It is yours. The crate is there, and so are the posts.',
  'dlg.reeve.c_claim_quarry': 'The Stonecrop shaft.',
  'dlg.reeve.c_claim_grove': 'The oak grove.',
  'dlg.reeve.c_claim_meadow': 'The herb meadow.',
  'dlg.reeve.c_claim_lark': 'The Lark bank.',
  'dlg.reeve.c_pay': 'Pay my hands a week ahead.',
  'dlg.reeve.hired': 'Done. They will find you at your post. See that they are paid.',
  'dlg.reeve.paid': 'Wages are settled for the week.',
};
