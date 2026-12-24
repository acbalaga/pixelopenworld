/**
 * What the stones, boards, ledgers and murals of the dungeons say (POW-M8-12). Each is a clue to the
 * room it stands in: what is found there, never what to press. Keys are the fixture kinds without
 * `fixture.`. No em dashes.
 */
export const DUNGEON_SIGNS: Readonly<Record<string, string>> = {
  // The Wending: its false way, its well, and the chain that hangs there.
  wd_stone_way: 'Three ways out of the dark. White caps grow in pairs where feet go home by.',
  wd_stone_well:
    'The fog comes up out of the well. Whoever hauled this chain wanted to see the floor.',
  // The Greywater Causeway: the Wardens' song of the six lanterns.
  gc_stone_song:
    'Six gates, six lanterns, counted from the shore. The fourth for the ferryman, the first for the bride, the sixth for the heron asleep on the tide. The second for bread and the fifth for the drowned, the third for the child, who was lost and was found.',
  // Smugglers' Cove: a tally on a crate lid.
  m4_board:
    'Net comes up with the ebb. Or with the winch, if some fool has not stacked over it again.',
  // Smugglers' Stair: orders for the lookout.
  wm8_board:
    'Show them the rum first, then the rope. The anchor last, or the boat stands off and the stair stays wet.',
  // The Tidewell: the keepers' marks.
  tdw_marks:
    'Low road, dry till the water passes four. High road, wet from six. Deep road, one night a week.',
  tdw_stone_sluice:
    'The wheel stops the water where it stands, for one turn. It does not like to be asked twice.',
  // Smugglers' Run: chalk on a plank.
  sm4_board:
    'Winch is up the side cut. Whoever left the wagon across it can shift it down the rail.',
  // The Customs House: the day's tally, with a mark by each bell.
  sm9_tally:
    'Paid in this order, and rung as paid. First the casks of oil. Then the crates of silver. The salt, as ever, last.',
  // The Bell Buoy: cast into the rim.
  sm10_bell: 'CAST FOR PORT BRINE. HE WHO HEARS ME IS TOO CLOSE.',
  // The Goat Path Lookout: the watch's orders.
  sm12_board:
    'The stair wind takes a man off his feet and leaves a stone where it is. Walk behind something.',
  // Ironvale's mini-dungeons (POW-M8-08 part B2c).
  im9_tally:
    'Rung as the grades came in, and the vault opens to them. The right-hand bell first. Then the left. The middle bell last, for the deep silver.',
  im12_board:
    'The chimney ice takes the last hold off whoever climbs it in a thaw. The rest point key is kept below, with the ropes.',
  // Number Nine (POW-M8-08 part B1): the lamp rule, the last shift, the surveyor's mark.
  nn_lamp_rule:
    'No naked flame below the first level. Guarded lamps only. The spare is in the chest: bring it back up.',
  nn_last_board:
    'Night shift, level five. Eleven names in chalk, and a line drawn under the last of them.',
  nn_arrow:
    "A surveyor's arrow, cut deep and pointing north into the crawl. Beside it: deep iron, thirty.",
  // The Switchyard: the timetable by the platform.
  sy_timetable:
    'Lamp green, the points lie straight. Lamp amber, they lie for the branch. Mind the buffers.',
  // The Highgate (part B2b): the key pattern on the workshop board.
  hg_key_pattern:
    "The gate's key: forge a blank with the cog, cam and spring set in its bow, cut it to this pattern, and turn it in the keeper's keyhole. The keeper stands down.",
  // The Forge of Ash (POW-M8-08 part B2a): the key pattern chalked on the hearth board.
  fa_key_pattern:
    'The side key: three wards, a long bit, the bow round. Any smith of the second hammer can cut it here.',
  // Sunken Mire (POW-M9-03 part A). The Still: what each pour wants, and one board that is wrong.
  st_board_1: 'GREEN WATER IN THE RUN: lime, and nothing with it. Shut the salt first.',
  st_board_2: 'SLIME IN THE RUN: salt and spirit together. Keep the lime shut, or stand well back.',
  st_board_3: 'BOILER ROOM LOCK: lime and salt. The word "salt" has a line scratched through it.',
  st_board_4:
    'The board is wrong again. Salt went up in my face twice this week. It is spirit that goes with the lime.',
  st_board_5:
    'It drinks from any tap left open. Lime disagrees with it. If it has to be put down, brew it a sleeper at the bench and pour it in at the valve.',
  // The Bog Court: the rule of the house, and the case held over.
  bc_board_steps:
    'THE DOOR OPENS TO THE ACCUSED. Touch the hand and carry the mark in. A totem will hold it. So will anyone you strike.',
  bc_board_records:
    'Held over, for want of three things: a writ, a seal, and a left glove. Whoever can read the mark may plead it from the dock.',
  // The Quiet Rows: cut into the end of a shelf.
  qr_board_crossing:
    'They see what is ahead of them. Put out a lamp and a round goes another way. Put out all three, and count the aisles again.',
  qr_board_aisles:
    'It turns at the corners and nowhere else. One who walked a step behind it, all the way round, saw where it goes to stop.',
  // The Weir: the lock-keeper's boards.
  wr_board_foot: 'ONE WHEEL FOR ALL OF IT. High water floats the rafts. Low water opens the races.',
  wr_board_wheel: 'What low water leaves in the races is not clean. Do not stand about in it.',
  wr_board_pool:
    'It goes to the ripples. Stand still. For the Long Quiet: a fen eel and a stillwater draught in the basin, with a quiet hand, and then the small bell.',
  // The Long Barrow and Crake's Attic.
  mm9_stone: 'TAKE NOTHING, AND WE WILL NOT GET UP.',
  mm12_mat: 'Please wipe your feet. Please do not stand in the middle. Thank you. C.',
  mm12_note:
    'The floor to either side goes off every so often. It is not personal. Mind your ankles. C.',
  // Frostspine (POW-M9-05 part A). The Blue Stair: scratched in the ice by someone who had been before.
  bs_board_lip:
    'It takes you where you point and no further than the first thing you meet. Look before you step.',
  bs_board_well:
    'East: a brazier on a chain. Where it hangs, the ice is only water. West: two islands. The bear sleeps when its nine lamps burn.',
  // Undersnow: a village that left in the middle of a day.
  us_board_house: 'Whoever is last out, bank the fire. Whoever is first back, light it.',
  us_board_bakery:
    'BREAD WHEN THE FLUE IS HOT. The flue is hot when the loft and the smithy light their hearths. The hall doors thaw off the same flue.',
  us_board_hall:
    'Midwinter supper. Set for thirty-one. The stew is made and only wants warming. Start without me if I am late.',
  us_board_school: 'Today: sums. Tomorrow: the letter R. No shouting under the roof.',
  // The Thousand Steps: advice, cut by the people who climbed them.
  ts_board_foot: 'IT BREATHES. Stand behind a stone while it does. Walk while it does not.',
  ts_board_shutters:
    'West shutter: it blows you west. East shutter: it blows you east. Never both. There is nothing up the middle but a hole.',
  ts_board_crown:
    'A ram on a high rock, and a small figure ahead of it with one hand on a bell. The ram is bowing.',
  // The Pilgrims' Way: the monks' own stones.
  pw_board_first: 'Take the flame. Show it to the door. Give it to the bowls as you go.',
  pw_board_cistern:
    'The east door opens to the flame. The west door opens to the dark. Water makes one of the other.',
  pw_board_last:
    'We lit five and sat with it till morning, and at first light we sang. It let us by. It always did.',
  pw_board_road: 'The road goes on. We do not.',
  // The small ones.
  fm1_note: 'Something is at the cheese again. I have left the box open for them. L.',
  fm6_board: 'The bath is theirs. Sit down, be quiet, and they will let you through. No splashing.',
  fm7_board: 'One stone each. That was always the rule. Two of us never had ours.',
  fm8_board: 'It stops at night. By day, if you must: the old sluice, up on the right.',
  fm9_tune: 'Changing of the watch: first rope, last rope, second rope, third rope.',
  fm11_rule: 'One hour. The mat is there. That is all it is.',
};
