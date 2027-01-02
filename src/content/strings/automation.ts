import { AUTOMATION, WORKERS } from '../balance/automation';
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
  'dlg.reeve.hands_later': `People here hire on to a name they know. Yours is not one yet. Do a few jobs for the Meadow, and come back at Renown ${WORKERS.hireRenown}.`,
  'dlg.reeve.c_how': 'How does it work, having someone work for me?',
  'dlg.reeve.how': `Learn the job first. Rank ${AUTOMATION.tiers[0]!.from}, and a good many times with your own hands, or you have nothing to show them. Then give them a place for it and the tool they need. Nobody will work out there until the Hedge Warden is settled, so see to that first. Your Routines page keeps count of all of it.`,
  'dlg.reeve.c_claims': 'I want a place to work, a claim.',
  'dlg.reeve.claims':
    'Four sites are open to a claim: the Stonecrop shaft, the oak grove across the Lark, the herb meadow, and a stretch of the Lark bank. Four hundred coin buys one for good. You can still work it by hand, and your workers never use it up. A crate comes with it, and that is what they work from.',
  'dlg.reeve.claimed':
    'It is yours. Look for the crate with your flag on it. Put the tool for the work in there, and food or coal if it is not a person you send.',
  'dlg.reeve.claim_short': `That is ${AUTOMATION.claim.price} coin, and you are short of it. It will still be there.`,
  'dlg.reeve.claims_later': `There are four sites, and I sell them to people the Meadow knows. Come back at Renown ${AUTOMATION.claim.renown}. Each has a sign up, if you want to look them over before then.`,
  'dlg.reeve.c_land': 'Is there any land to be had?',
  'dlg.reeve.land_later':
    'There is a good square past the Millbrook cart road, and no one will farm it while the Hedge Warden walks. Settle that, however you like to settle things, and the land is yours.',
  'dlg.reeve.c_claim_quarry': 'The Stonecrop shaft.',
  'dlg.reeve.c_claim_grove': 'The oak grove.',
  'dlg.reeve.c_claim_meadow': 'The herb meadow.',
  'dlg.reeve.c_claim_lark': 'The Lark bank.',
  'dlg.reeve.c_pay': 'Pay my hands a week ahead.',
  'dlg.reeve.hired':
    'Done. They will wait on your land, if you have any. See that they are paid before they start.',
  'dlg.reeve.paid': 'Wages are settled for the week.',
};
