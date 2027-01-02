/** Names of the claimable sites (POW-M7-04). */
export const CLAIM_STRINGS: Readonly<Record<string, string>> = {
  'claim.quarry.name': 'Stonecrop shaft',
  'claim.grove.name': 'Lark oak grove',
  'claim.meadow.name': 'Herb meadow',
  'claim.lark.name': 'Lark bank',
  // Ironvale's shafts (POW-M8-08 part C1).
  'claim.copperbottom_1.name': 'Copperbottom shaft one',
  'claim.copperbottom_2.name': 'Copperbottom shaft two',
  'claim.mine_head_1.name': 'South mine head shaft',
  'claim.mine_head_2.name': 'North mine head shaft',
  'claim.quarry_cut.name': 'Quarry Cut shaft',
  'claim.old_works.name': 'Old works shaft',
};

/** The sign at a site nobody has claimed yet (POW-M12-35). */
export const CLAIM_OFFER =
  '{name}, open to a claim. Edda in Hearthford sells it for {coin} coin at Renown {renown}, and then workers can gather here for you.';
