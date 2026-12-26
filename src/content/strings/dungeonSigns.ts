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
  // The Glass Desert (POW-M9-07 part A). The Burning Glass: the keepers' notes.
  bg_board_porch: 'Turn the glass until the door sees the light. Then it knows you are here.',
  bg_board_stair:
    'East: wax. The light goes through it, and through anything else that stands in it. West: an eye that opens in the dark.',
  bg_board_lamp:
    'It gives you whatever it is given. Stand behind a glass that is turned to it. The old lamp in the corner was its first. Seven colors went in, and it has been closed on them ever since.',
  bg_board_dark:
    'A tower with its lamp out, and a great many small figures lying on their backs, looking up. Somebody has painted every star.',
  // The House of Rules: notices.
  hr_board_porch: 'A RULE HOLDS WHERE ITS SIGN HANGS. One sign to a visitor, please.',
  hr_board_hall:
    'NORTH: only the small, and only if nothing falls. EAST: the hall of hearing. WEST: the registry. A hook with no sign on it is a hook.',
  hr_board_hearing:
    'This office hears everyone. This office is also to be kept quiet. Ask the ear.',
  hr_board_books:
    'Five books, and an index in a hand nobody uses now. Whoever can read it could put them back in the order they were written, and then there would be nothing left to add.',
  hr_board_blank: 'The page is ruled in neat lines all the way down, and nothing is written on it.',
  // The Hourglass: cut in the salt.
  hg7_board_foot: 'What is up will be down. Turn it and see what it was standing on.',
  hg7_board_neck:
    'When the west has the sand, its floor is whole and its doors are buried. Then turn it, and it is the other way about. Each hall has its own hand on the glass. In here it never stops.',
  hg7_board_bulb:
    'It lives where the sand comes to. Three spouts let the sand down on it. On its side, the glass gives it nothing at all.',
  hg7_board_empty:
    'Two people on either side of a table, and a small glass between them lying on its side. Neither is in a hurry.',
  // The Mirror Stair.
  ms_board_first: 'It goes where you go. Mind where that is.',
  ms_board_turn: 'EAST, IT GOES LEFT AS YOU GO RIGHT. WEST, IT KNOWS THE STEPS AND YOU DO NOT.',
  ms_board_floor:
    'A dancer, four times over, with one stroke, two strokes, three strokes and four strokes by the foot. In the glass, all four are smiling.',
  ms_board_noon:
    'A lion asleep, and people hauling a sail across the sun to keep it so. Three sails, all torn now. The winches have marks on them for whoever can read marks.',
  ms_board_crown: 'UP. It is not far. It only looks it.',
  ms_board_behind:
    'The painting is of this room, and of somebody looking at a painting. They have their hand up, as if to a glass.',
  // The small ones.
  gm1_board: 'DRAINS OPEN. Shut the drain and the floor comes up to you.',
  gm2_board:
    'Left here in a hurry: three bells off our lead camels. What lives here sleeps all day. It wakes if you run. D.',
  gm3_board: 'Planks: two. They take a while to notice you. Take up what you lay down.',
  gm4_board: 'Forty jars, Potter. I count forty jars. Why did you write thirty-nine and one?',
  gm5_board:
    'FORM A LINE. When it looks at you, you are waiting. When it does not, the line moves.',
  gm6_board: 'The gate listens to what comes back, not to what you send.',
  gm7_board: 'There is one cloud, and it is a bird. Go up when it goes up.',
  gm8_board: 'Some of this wall is only salt, and nobody carries a trough to a stone.',
  gm9_board: 'A BEAD, A BOWL, AN EYE. One breath of the fire does one. Drink something in between.',
  gm10_board:
    'A snake goes into a jar. The sun looks in, and then an eye does. Then it is dark, and there is only the moon.',
  gm11_book:
    'Day 9. Wind getting up. Have let the tailgate stick on purpose: what is in the hold is safer under sand.',
  gm11_last_page:
    'Day 11. All of us are out and walking. Take the wagon, whoever you are. It pulls left.',
  gm12_rules:
    'Lessons in here. The test is through the door. Lever down for yes, up for no. Then hand it in.',
  gm12_lesson_1:
    'LESSON ONE. The city stands at three wells, one after another, and never two at once. A camel drinks once and walks for nine days.',
  gm12_lesson_2:
    'LESSON TWO. Glass sings under a runner, and says nothing to a walker. What trembles is not there, and is gone when you get to it.',
  gm12_teacher:
    'The teacher is only a coat, a hat and a great deal of dust. "One of you," it says. "One of you has to pass it, or I am here for the summer too."',
  gm12_ask_wells: 'QUESTION ONE. Does the city have three wells to stand at?',
  gm12_ask_camel: 'QUESTION TWO. Must a camel drink every day?',
  gm12_ask_glass: 'QUESTION THREE. Does the glass give away somebody who walks?',
  gm12_ask_mirage: 'QUESTION FOUR. Is a mirage gone when you reach it?',
  // The Keep in Pieces: cut in the stone.
  kp_board_porch: 'THE CASTLE STANDS WHERE IT IS PUT. Wind it along.',
  kp_board_well: 'This was the great hall. The floor of it went down, and the rest of us went up.',
  kp_board_loft:
    'Four chains and three floors, all painted. The first chain holds the near floor. The second holds the near one and the middle one. The third holds the middle one and the far one, and the fourth the far one alone. There are two landings in the picture.',
  kp_board_court:
    'ONE STONE SHUT THE ARCH, and it has got up. It mends itself out of the floor beside it. There is still a gap at the top of the arch, for whoever knows stone.',
  kp_board_landing: 'Rooms counted before: two hundred and eleven. Rooms found again: this one.',
  // The Empty Garrison: orders.
  eg_board_gate:
    'THREE ORDERS AND NO MORE. At ease, forward, hold. A soldier given one keeps to it in every room.',
  eg_board_hall:
    'The company at drill. The first holds by the west door. The second has gone forward to the east one. Smaller, in the corner: a third door, with the first gone forward and the other two on hold.',
  eg_board_drill:
    'NO BOARD FOR THE SECOND IN THIS HALL. Whatever they were told outside, they are doing.',
  eg_board_ground:
    'The full parade, the length of the wall. The roll is read. On two notes they stand up straight, and on four they dress the line. On one they turn about. On three they go home, and the Drillmaster goes with them.',
  eg_board_honor:
    'Honor guard, by day and by night: the first, the second, the third. Relieved by: and then nothing.',
  // The Long Evening: cards on easels.
  le_board_steps: 'SOUP. DANCING. TOASTS. COATS. The front door is answered during the soup.',
  le_board_hall:
    'The west door is for the dancing. The east door is for the toasts, when the kitchen has rung.',
  le_board_kitchen:
    'Pantry: open for the dancing and the toasts. Scullery: open for the coats, and not before. If the bell goes, prop everything.',
  le_board_dance:
    'Blue sits down for the soup. Gold steps out for the dancing. Red goes to see about the coats. Nobody else is in the way of anybody.',
  le_board_table:
    'THE LAST COURSE. It was to be served hot, and then everybody was to go home. It has not been served.',
  le_board_coats: 'Coats taken: forty-one. Tickets given: forty-one. Asked for since: none.',
  // The High Seat.
  hs_board_gallery:
    'Eight doors, a land to each, and lines painted on the floor between them, two and two: crown to meadow, iron to wood, tide to mire, glass to frost. Over the ninth door there is room for eight seals.',
  hs_board_dawn:
    'One plate is for a stone, and one is for a soldier. This one takes orders from the crown hall.',
  hs_board_wood: 'What is in the air here comes up through the floor, from the iron hall.',
  hs_board_tide:
    'One way over is for low water and one is for high. The mire hall gets whatever you leave.',
  hs_board_iron:
    'A cart stops when something stops it. The handle past the gate is for the steam, in here and in the wood hall.',
  hs_board_mire: 'There is a causeway. It was laid at low water.',
  hs_board_frost: 'There used to be sun on this floor, through the wall from the glass hall.',
  hs_board_glass: 'Two mirrors and a glass eye. What light is left over goes on through the wall.',
  hs_board_crown: 'At ease, the soldier keeps this door for you. Sent forward, they keep another.',
  hs_board_seat:
    'A figure in its own light, and four shutters to turn it back with. Lower down, and smaller: somebody reads the old words, and stands at the post, and a whole night goes by.',
  hs_board_robing: 'Robes of state, one set. Aired every week. Nobody has been measured for them.',
  // The small ones.
  cm2_board: 'BOTH HANDS OFF AT THE SAME HOUR. The weights have not been told.',
  cm3_board:
    'He has his supper round the room. Morning side first: the far dish, the near dish, the one between. Then the evening side, the same way. Get it wrong and he goes back to bed.',
  cm4_board: 'PLEASE DO NOT CUT THE HEDGE. It takes it personally.',
  cm5_board: 'Root undoes root, vine undoes vine, bloom undoes bloom. One pot is all there is.',
  cm6_board: 'Sap comes down. So does anybody without a burr to stand behind.',
  cm7_board: 'Five heaps on one fire, and a draft from the west that breathes in and out.',
  cm9_board: 'A GOOD STAIR, for anybody who is going somewhere.',
  cm10_board:
    'The kite brings it down to the first rod. A rod hands it on, to one side or the other.',
  cm12_board: 'NOBODY GOES THROUGH WITH GOLD ON THEM. The gold has a door of its own.',
  // The Undercroft (POW-M9-09): chalk, tin plates, and one card in a window.
  uc1_board_road:
    'THE UNDERWAY. Goes all the way round. Eight stairs up, one stair down, and a lamp to every room.',
  uc1_board_store:
    'LAMPS, WICKS AND GLASSES. Opens when the round is done. The round is done when they are all lit.',
  uc2_board_first: 'Mind the roots. They mind the light.',
  uc2_board_bed:
    'Five bowls, and it comes up by whichever one is out. Under that, in another hand: it is only thirsty.',
  uc3_board_first:
    'TAKE THE END WITH YOU. Tie it off at the ring. It goes the way you went, corners and all.',
  uc3_board_tub:
    'The winch hauls to the first corner the rope is caught on, and then to the next. So look where you walk.',
  uc4_board_first:
    'The stones are always there. You only see them where the light is. Feed the light.',
  uc4_board_basin:
    'DO NOT STEER BY THE BIG ONE. Smaller, underneath: it takes a line like any fish, if the line is good enough. Put it back after.',
  uc6_board_first:
    'IRON THIS WAY. Whatever is iron goes to the stone, and so does whoever is in it. Cloth takes the passage.',
  uc6_board_stones:
    'One stone awake at a time. The block goes all the way, or as far as something stops it. The last lever wakes nobody.',
  uc6_board_deep:
    'WHEN IT PULLS, LET A WALL HAVE IT. Any chain will do. Lower down, scratched: four rivets, and each one points at the next.',
  uc7_board_first:
    'This one you read with your fingers. Nothing will light. Walk, and the walls answer. So does everything else. Go softly past the ones with no eyes.',
  uc7_board_choir:
    'With your fingers again. They sing to the big tube on the east side, all of them, and hear nothing else while it sounds.',
  uc8_board_first:
    'You weigh four. Iron is one more for a piece, and two for a breastplate. A stone is one. The plate wants nine.',
  uc8_board_beams:
    'A beam lies flat when its pans hold the same. A hand on a pan takes a stone, or gives one. The stones stay in the room.',
  uc8_board_ways:
    'NORTH: the draft carries off anything under ten. SOUTH: the floor bears six, and no more.',
  uc8_board_deep:
    'It hits as hard as you are heavy. When it stops to weigh you, pull a chain. In smaller letters: it has never turned down a fair trade.',
  uc9_board_first: 'All these doors are the same. One of them is not. Take that one.',
  uc9_board_long: 'The same again, five times running. Miss, and it is the first time.',
  uc9_board_end: 'There is no stair here. It does not like to be looked at.',
  uc10_board_first:
    'Five lamps, and the way opens. Under that: put them out again if you would sooner not wake it. First lamp first.',
  uc10_board_deep:
    'EVERY LAMP WAKES A PART OF IT. Without one you will hardly scratch it. Without any, it might be sung to.',
  uc5_board_street:
    'FRONT DOORS ONLY. Every house on this street has two of them, and the other one is somewhere else.',
};
