/**
 * What the Trials say (POW-M9-10 part C gathered it here from the Trial tables): for each, by skill and
 * rank, what the giver says when setting it (the Trials log shows it too), the Skills tab line that names
 * the giver and gives a clue, and the player's button in the giver's test menu. The first six have
 * buttons of their own in `dialogue.ts`.
 *
 * These come with the late text (`content/late`), after the game has started. Voice: plain, dry, no
 * lore. No em dashes.
 */
const ROWS: Readonly<Record<string, readonly [intro: string, hint: string, button?: string]>> = {
  'shieldcraft.15': [
    'A shield is for the blow you meant to take. Turn three of them aside in a single fight, and I will say you can use one.',
    'Orla, at the gate, wants three blows parried in one fight.',
    'The shield test.',
  ],
  'bartering.15': [
    'Anyone can pay the price on the tag. Win a better one at my counter, twice, and I will call you a trader.',
    'Brin wants a better price won at his counter, twice.',
    'The bargaining test.',
  ],
  'tailoring.15': [
    'Cut it, stitch it, wear it a day. Make me a wayfarer outfit that is Fine or better and I will know your hands.',
    'Mara wants a wayfarer outfit made at the loom, Fine or better.',
    'The tailoring test.',
  ],
  'alchemy.15': [
    'A good draught is measured, not guessed. Brew me a small health potion that is Fine or better.',
    'Ilse wants a small health potion brewed, Fine or better.',
    'The brewing test.',
  ],
  'enchanting.15': [
    'Runes do what they are told, if you tell them clearly. Work me an enchantment for power.',
    'Wren wants an enchantment for power worked at the rune stone.',
    'The enchanting test.',
  ],
  'deciphering.15': [
    'Reading is half the work and understanding the other half. Find a book that teaches something, read it through, and come back.',
    'Wren wants a manual found and read.',
    'The reading test.',
  ],
  'stealth.15': [
    'There is a cave under the oak with a way that is narrow and quiet. Take it from the fork to the dark beyond without waking what sleeps there.',
    'The Pilgrim wants the Narrow Crawl passed, fork to the dark gallery, within four minutes.',
    'The quiet test.',
  ],
  'woodworking.15': [
    'Joints that hold are the whole trade. Make me a buckler that is Fine or better, and no glue.',
    'Pell wants a buckler made at the workbench, Fine or better.',
    'The joinery test.',
  ],
  'logging.15': [
    'A tree falls where you tell it or where it likes. Fell four oak logs for me, cleanly.',
    'Pell wants four oak logs felled.',
    'The felling test.',
  ],
  'tinkering.15': [
    'Anything can be made to work if you stop arguing with it. Build me a lantern that is Fine or better.',
    'Juniper wants a lantern built at the tinker bench, Fine or better.',
    'The tinkering test.',
  ],
  'farming.15': [
    'Anyone can grow one thing. Bring in ten different crops from the field, and let one of them be Fine or better.',
    'Tamsin wants ten different crops harvested, one of them Fine or better.',
    'The farming test.',
  ],
  'husbandry.15': [
    'Feeding an animal is easy. Getting it to trust you takes days. Bring me goods from two kinds of animal you have kept until they gave you two hearts.',
    'Tamsin wants goods collected from two kinds of animal, each with two hearts or more.',
    'The husbandry test.',
  ],
  'taming.15': [
    'A creature comes to a hand for a reason, and the reason is never the same twice. Win over two, and let what each one wanted be different.',
    'Old Fen wants two creatures won over, each for a different reason.',
    'The taming test.',
  ],
  'fishing.15': [
    'Patience, and then a little more patience. Land three river fish and I will believe you have both.',
    'Nessa wants three river fish landed.',
    'The fishing test.',
  ],
  'mining.15': [
    'Stone gives up what it holds, but only to someone who keeps hitting it. Mine three iron ore and I will know.',
    'Garrick wants three iron ore mined.',
    'The mining test.',
  ],
  'survival.15': [
    'The land does not care whether you are comfortable. Sleep out under the sky, two nights, and see.',
    'Old Fen wants two nights slept outdoors.',
    'The survival test.',
  ],
  'cartography.15': [
    'A map is a promise that someone went there. Walk the country until you have drawn a good piece of it.',
    'Old Fen wants a good stretch of country walked and drawn on the map.',
    'The mapping test.',
  ],
  'heavy_arms.15': [
    'A heavy weapon does the work if you let it. Put down two rams on the downs with nothing but one, and I will say you can swing it.',
    'Tobin wants two Downs Rams put down with a heavy weapon.',
    'The heavy test.',
  ],
  'archery.15': [
    'A hare does not wait to be aimed at. Take three in the commons with a bow or a sling and I will believe your eye.',
    'Orla wants three Meadow Hares brought down with a bow or sling.',
    'The marksman test.',
  ],
  'unarmed.15': [
    'You do not always have a tool in your hand. Drive off three Mosslings with your fists, and I will not argue.',
    'Tamsin wants three Mosslings put down bare handed.',
    'The scrapping test.',
  ],
  'tide.15': [
    'Water has a temper, and the delta shows it. Wash three crabs off my jetty with the tide and you will know it too.',
    'Nessa wants three Reed Crabs put down with Tide magic.',
    'The tide test.',
  ],
  'gale.15': [
    'The sails turn on wind, and so do the sparrows that nest in them. Bring three down with a gust of your own.',
    'Aldo wants three Hedge Sparrows brought down with Gale magic.',
    'The wind test.',
  ],
  'stone.15': [
    'Rock answers rock. The rubble nesters will not go quietly, so break three of them with a stone of your own.',
    'Garrick wants three Rubblets put down with Stone magic.',
    'The stonework test.',
  ],
  'mending.15': [
    'Mending is care that you can do while someone is watching. Mend yourself three times, properly, and I will watch.',
    'Ilse wants Mend cast three times.',
    'The mending test.',
  ],
  'hexing.15': [
    'A hex is a small unkindness, aimed. Lay one on three Mosslings and see them off, and we will talk about the rest.',
    'Wren wants three Mosslings put down with Hex.',
    'The hexing test.',
  ],
  'performance.15': [
    'A song is only a song once it is finished. Hum through three in my hearing, start to end.',
    'Hesper wants three songs finished, start to end.',
    'The singing test.',
  ],
  'delving.15': [
    'Going down is easy. Knowing what you are walking into is the skill. Go in at the oak, get through to the room with the stumps, and come back with all your parts.',
    'Old Fen wants the Rootway crossed from the fork to the stump room within twelve minutes.',
    'The delving test.',
  ],
  'smithing.15': [
    'Smelt it, strike it, and bring me an iron sword that is better than common. I will show you the recipe. The rest is your hands.',
    'Tobin wants an iron sword made at the anvil, Fine or better.',
    'The smithing test.',
  ],
  'athletics.15': [
    'The cave under the great oak is a long way from the Waystone in the square. Start from the stone and be at the mouth in fifty seconds. Run, do not stroll.',
    'Tamsin wants a run from the Waystone in the square to the cave under the great oak.',
    'The running test.',
  ],
  'leadership.15': [
    'People will follow anyone once. Get a party together from the board, win three fights with them at your side, and see whether they are still there after the third. That is the part I want to know about.',
    'Edda, the reeve, wants three fights won with a party at your side.',
    'The leading test.',
  ],
  'blades.15': [
    'Three Mosslings, one after another, with a blade, and not one of them lands a hit on you. Then I will believe your edge.',
    'Orla, at the gate, wants a clean fight with a blade.',
  ],
  'polearms.15': [
    'Two Bramble Boars, and only the spear touches them. Keep your distance and let the reach do the work.',
    'Orla wants boars put down with a spear and nothing else.',
  ],
  'evasion.15': [
    'Roll away from five blows at the last moment, in a single fight. Do not leave the fight to catch your breath.',
    'Orla wants to see five late dodges in one fight.',
  ],
  'ember.15': [
    'Three Spitblooms, and only fire. Not a sword stroke, not a thrown stone. I want to see you hold the flame steady.',
    'Wren is curious how steady your fire is against Spitblooms.',
  ],
  'cooking.15': [
    'A Hearty Stew, and not a plain one. Cook it until it comes out Fine or better, then put it in my hands. I will teach you the pot.',
    'Hesper wants a Hearty Stew cooked to Fine or better.',
  ],
  'foraging.15': [
    'And if you want to call yourself a forager, pick sunwort at dawn or dusk. It keeps its scent then, and I will know.',
    'Hesper wants sunwort picked at the turn of the day.',
  ],
  'foraging.30': [
    'Anyone can fill a basket at noon. Pick me twelve things at first light, while the dew is still on them, and I will take you seriously.',
    'Sorrel, at the market stall, wants twelve finds foraged at dawn.',
    'The dawn basket.',
  ],
  'taming.30': [
    'Every creature has its own terms. Win over four that ask four different things of you, and the pens are open to you.',
    'Ysolde, at the Lodge pens, wants four creatures tamed, each on its own terms.',
    'The four terms.',
  ],
  'archery.30': [
    'A boar comes at you in a straight line, which is a gift. Drop three Cinderbacks with arrows and nothing else.',
    'Hob, at the range, wants three Cinderback Boars brought down by arrow alone.',
    'The boar shoot.',
  ],
  'logging.30': [
    'Ash is tough and it fights the axe. Fell me six ash logs and bring the arms to prove it.',
    'Corran, at the sawpit, wants six ash logs felled.',
    'The ash test.',
  ],
  'woodworking.30': [
    'A lute is a box that has to sing. Make me one at the bench that is Fine or better. If it hums, I will hear it.',
    'Pim, at the carpentry, wants an oak lute made, Fine or better.',
    'The lute test.',
  ],
  'survival.30': [
    'The Eaves are a long walk in the dark. Carry a flask of lamp oil out to the milestone at night, and leave it for the morning lamps.',
    'Wick wants lamp oil carried out to the Eaves milestone at night.',
    'The night walk.',
  ],
  'cartography.30': [
    'A map is only as good as the walking behind it. Put two hundred and fifty more squares of ground on yours.',
    'Greythorn, at the Lodge, wants a lot more of the map walked.',
    'The long walk.',
  ],
  'stealth.30': [
    'Under the Hollow Oak there is a way round the webs, if you are light enough to take it. Go round, and be at the deepest web within three minutes.',
    "Nightjar wants the quiet way round Spinner's Deep taken, to the deepest web, within three minutes.",
    'The quiet way.',
  ],
  'hexing.30': [
    'A wisp is mostly light and a little spite. Put out four of them with hexes alone, and I will read your hand.',
    'Ondine, at the rune house, wants four Willow Wisps put out with hexes alone.',
    'The wisp test.',
  ],
  'mending.30': [
    'Mending after the blow is easy. Ward before it lands. Raise four wards in a single fight and keep your head.',
    'Liss, at the apothecary, wants four wards raised in one fight.',
    'The ward test.',
  ],
  'gale.30': [
    'An owl rides the air better than you ever will. Bring down three Hollow Owls with the wind alone, and we will talk.',
    'Kestrel, at the Lookout Pine, wants three Hollow Owls brought down by wind alone.',
    'The owl test.',
  ],
  'performance.30': [
    'A hum fills a room. A lullaby empties one, gently. Sing three lullabies where they are needed, and the hearth is yours some evening.',
    'Tansy, at the inn, wants three lullabies sung.',
    'The lullaby test.',
  ],
  'fishing.30': [
    'Fish bite at first light because they are hungry, and you bite at noon because you are not. Land me six at dawn, off any water, and I will believe you can wait.',
    'Gannet, on the long pier, wants six fish landed at dawn.',
    'The dawn catch.',
  ],
  'bartering.30': [
    'Anyone can pay the sticker. Win a better price across a counter three times, and the Ledger will take your name seriously.',
    'Ottilie, at the Ledger house, wants three better prices won across a counter.',
    'The three counters.',
  ],
  'tide.30': [
    'The water takes and the water gives back. Turn it on four saltcrabs, with nothing but the tide in your hands, and the shrine will know you.',
    'Sister Ebb, at the shrine on the flats, wants four saltcrabs turned back by the tide alone.',
    'The crab test.',
  ],
  'cooking.30': [
    'A chowder is only fish and patience. Make me one at the Anchor hearth that is Fine or better, and I will tell you if it shames me.',
    'Dagny, at the Salted Anchor, wants a spiced chowder made, Fine or better.',
    'The chowder test.',
  ],
  'tailoring.30': [
    'A sail is a wall that has to lean into the wind. Cut me a length of canvas, Fine or better, with no puckers in the seam.',
    'Perrin, at the sail loft, wants sail canvas made, Fine or better.',
    'The canvas test.',
  ],
  'alchemy.30': [
    'Sailors drink what they are given and hope. Brew me a ward draught that is Fine or better, and let me taste the difference between hope and measure.',
    'Vell, at the apothecary, wants a ward potion brewed, Fine or better.',
    'The ward draught.',
  ],
  'polearms.30': [
    'A spear keeps the teeth at arm and a half. Put down three dune jackals with the point and nothing else, and report to the guard house.',
    'Halvard, at the west gate, wants three dune jackals put down by spear alone.',
    'The jackal watch.',
  ],
  'unarmed.30': [
    'Three wreck rats, bare hands, and not one bite between the first and the last. If you can do that, the quay will let you in the ring.',
    'Brannagh, on the quay, wants three wreck rats beaten bare handed without a bite taken.',
    'The rat bout.',
  ],
  'evasion.30': [
    'You do not dodge a gull by being quick. You dodge it by being there when it is not. Five clean slips in one fight and I will walk the rope behind you.',
    'Sprat, at the Rope Loft, wants five perfect dodges in one fight.',
    'The five slips.',
  ],
  'athletics.30': [
    'The gulls build where nobody wants to climb. Touch the stone in the square, and be in the tower under Gullrock in ninety seconds. Run it. Do not stroll it.',
    'Maren, on Gullrock, wants a run from a Waystone to the Gull Tower in ninety seconds.',
    'The tower run.',
  ],
  'deciphering.30': [
    'The old logs are in a hand nobody writes now. Find two of the written tablets under the coast, read them through, and tell me what the keeper meant.',
    'Abel, at the lighthouse, wants two old tablets under the coast read through.',
    'The old logs.',
  ],
  'farming.30': [
    'Salt wind keeps lazy farmers honest. Bring in three different crops from the plots, one of them Fine or better, and the ground will answer to you.',
    'Ruth, at Brinefield, wants three kinds of crop harvested, one of them Fine or better.',
    'The three crops.',
  ],
  'mining.30': [
    'A miner is someone who comes up with more than they went down with. Bring up twelve loads from any face, any shaft, and I will put your name on the board.',
    'Dirk, at Copperbottom, wants twelve loads mined.',
    'The twelve loads.',
  ],
  'smithing.30': [
    'Cobalt is stubborn when it is cold and sulky when it is hot. Make me a cobalt pick, Fine or better, and I will let you near the great forge.',
    'Brannoc, at the great forge, wants a cobalt pick made Fine or better.',
    'The cobalt pick.',
  ],
  'tinkering.30': [
    'Below the first level a naked flame is a bad idea with a short ending. Build me a guarded lantern, Fine or better, and the Union will know you think before you strike.',
    'Ada, at the Brass Union works, wants a guarded lantern made Fine or better.',
    'The guarded lamp.',
  ],
  'heavy_arms.30': [
    'A sword skips off a golem. A maul goes through. Break three gravel golems with a heavy weapon and nothing else, and the Oath will want you on the wall.',
    'Gunnhild, at Oathhold, wants three Gravel Golems broken with a heavy weapon.',
    'The three golems.',
  ],
  'shieldcraft.30': [
    'A shield is a wall you carry. Turn five blows in one fight, and stand where you started when it is done.',
    'Bjarte, in the Oathhold yard, wants five blows parried in one fight.',
    'The five blows.',
  ],
  'blades.30': [
    'A fell wolf will tell you every mistake you make, with its teeth. Put down three with a blade and do not let one touch you.',
    'Teodor, at Oathhold, wants three Fell Wolves put down with a blade, untouched.',
    'The three wolves.',
  ],
  'stone.30': [
    'Rock answers rock. Crack four beetles in the cut with nothing but the stone in your hands, and the quarry will listen to you.',
    'Hask, at the Quarry Cut, wants four Rock Beetles cracked with Stone alone.',
    'The four beetles.',
  ],
  'ember.30': [
    'A furnace is fire told where to go. Put down four scree snakes with ember alone, and keep it where you point it.',
    'Cass, at the Cinderwell smelters, wants four Scree Snakes put down with Ember alone.',
    'The four snakes.',
  ],
  'enchanting.30': [
    'Iron takes a rune the way a mule takes a saddle: once it trusts you. Set a second ward on something, and I will show you the third.',
    'Vintor, at the rune house, wants a second-rank ward enchanted onto a piece of gear.',
    'The second ward.',
  ],
  'delving.30': [
    'The second shaft goes three levels down and the last one has no lamp. Go in at the headframe and touch the bottom inside six minutes. Bring your own light.',
    'Nan, at the Copperbottom canteen, wants the second shaft gone down to its lowest level within six minutes.',
    'The bottom level.',
  ],
  'husbandry.30': [
    'Ponies know who looks after them. Bring in goods from three kinds of animal, each from a pen with a beast that trusts you, and I will let you near mine.',
    'Bryn, at the pony pens on the Fells, wants goods from three kinds of animal, each with three hearts.',
    'The three pens.',
  ],
  'leadership.30': [
    'I send forty people down a hole every morning and I count them at the top every night. So I will ask you for the same. Three fights with a party, and in each one everybody who started it is on their feet at the end.',
    'Greta, the mayor of Anvil Rest, wants three fights won with a party and nobody down.',
    'The three head counts.',
  ],
  'foraging.50': [
    'The dark changes what grows where. Bring in twenty finds between dusk and dawn, and mind your feet.',
    'Sorrel wants twenty finds foraged after dusk.',
    'The night basket.',
  ],
  'taming.50': [
    'A Fog Wolf takes meat from a hand it does not fear. Feed three of them, by hand, and come back with all your fingers.',
    'Ysolde wants three Fog Wolves fed by hand.',
    'The wolf test.',
  ],
  'archery.50': [
    'A lynx does not come straight. Two Briar Lynx, arrows only, and not a scratch on you. Then you are an archer.',
    'Hob wants two Briar Lynx shot down without one touching you.',
    'The lynx shoot.',
  ],
  'logging.50': [
    'Larch grows where the wind is cruel, and the wood is the better for it. Fell eight larch logs and you can call yourself a feller.',
    'Corran wants eight larch logs felled.',
    'The larch fell.',
  ],
  'woodworking.50': [
    'A larch bow is easy to make and hard to make well. Make me one of Superior work, and I will string it myself.',
    'Pim wants a larch bow of Superior work.',
    'The larch bow.',
  ],
  'survival.50': [
    'Anyone can survive one night out. Sleep under the sky three nights and come back rested, and then we can talk.',
    'Wick wants three nights slept under the sky.',
    'Three nights out.',
  ],
  'cartography.50': [
    'A map is only as good as the ground it has walked. Uncover six hundred blocks of it, and I will put your name in the margin.',
    'Greythorn wants six hundred blocks of the map uncovered.',
    'The long survey.',
  ],
  'stealth.50': [
    'Quiet feet are a start. Quiet hands are the rest. Lift five things from five belts that never feel you, and you have both.',
    'Nightjar wants five pockets picked.',
    'The light hands.',
  ],
  'hexing.50': [
    'A curse that answers itself is a curse worth knowing. Echo three hexes in one fight, and the wood will hear of it.',
    'Ondine wants three hexes echoed in one fight.',
    'The echo.',
  ],
  'mending.50': [
    'Mending is easy when nobody is hitting you. Cleanse three times in one fight, and keep your head while you do it.',
    'Liss wants three Cleanses in one fight.',
    'Mending under fire.',
  ],
  'gale.50': [
    'The wind will do what you ask if you ask it hard enough. Raise three cyclones in one fight.',
    'Kestrel wants three cyclones in one fight.',
    'The three winds.',
  ],
  'performance.50': [
    'A song in a tavern is one thing. A song in a fight is another. Rally three times in one fight and keep the tune.',
    'Tansy wants three rallies sung in one fight.',
    'The battle song.',
  ],
  'fishing.50': [
    'A tuna does not argue, it leaves. Bring me two from the open water, and bring your hands back whole.',
    'Gannet wants two tuna landed from the sea.',
    'The tuna test.',
  ],
  'bartering.50': [
    'Margin is made one sale at a time. Sell me ten things you made with your own hands, to a counter that pays, and show the Company the books.',
    'Ottilie wants ten of your own crafted goods sold across a counter.',
    'The ten sales.',
  ],
  'tide.50': [
    'The tide holds what it takes. Hold three foes in a bubble in one fight, and the sea will know your name.',
    'Sister Ebb wants three bubbles raised in one fight.',
    'The held tide.',
  ],
  'cooking.50': [
    'The miners up north eat better than we do, and I will not have it. Cook me a miners stew of Superior quality.',
    'Dagny wants a miners stew of Superior quality.',
    'The northern pot.',
  ],
  'tailoring.50': [
    'Heat cloth is the hardest weave there is. Make a heat robe of Superior work and I will have nothing left to teach you.',
    'Perrin wants a heat robe of Superior work.',
    'The heat robe.',
  ],
  'alchemy.50': [
    'The greatest draught of health is a fussy thing. Brew one of Superior quality, and the shelf is yours.',
    'Vell wants a greatest health draught of Superior quality.',
    'The great draught.',
  ],
  'polearms.50': [
    'A spear is a way over things as well as through them. Vault three times in one fight and land on your feet.',
    'Halvard wants three vaults in one fight.',
    'The vault.',
  ],
  'unarmed.50': [
    'Catch the blow and keep it. Three counter grips in one fight, and you will never need a weapon on the quay.',
    'Brannagh wants three counter grips in one fight.',
    'The grip.',
  ],
  'evasion.50': [
    'Getting out of the way is half of it. Answering is the other half. Four ripostes in one fight.',
    'Sprat wants four ripostes in one fight.',
    'The answer.',
  ],
  'athletics.50': [
    "The tower has a top. Touch the stone in the square and be in the Gull Tower's highest room in two and a half minutes.",
    'Maren wants a run from a Waystone to the top of the Gull Tower in two and a half minutes.',
    'The top of the tower.',
  ],
  'deciphering.50': [
    'The old engineers up north cut runes into the stones on the road to their gate. Read all three. Nobody here can.',
    'Abel wants the three gate stones on the road to the Highgate read.',
    'The gate stones.',
  ],
  'farming.50': [
    'One good crop is luck. Five is farming. Harvest five different crops, one of them Superior, and you can have the east field.',
    'Ruth wants five different crops harvested, one of them Superior.',
    'The five crops.',
  ],
  'mining.50': [
    'Deepiron sits where the air is thin and the lamps are few. Six pieces of it, cut by your own hand, and you are a captain in all but the hat.',
    'Dirk wants six pieces of deepiron ore mined.',
    'The deep ore.',
  ],
  'smithing.50': [
    'Anyone can make a deepiron sword. Make me one that I would carry: Superior, or do not bother showing me.',
    'Brannoc wants a deepiron sword made Superior or better.',
    'The deepiron blade.',
  ],
  'tinkering.50': [
    'A fire opal will not sit in a setting that is a hair out. Set one for me, Superior, and the Union has a new master on its books.',
    'Ada wants a fire opal amulet made Superior or better.',
    'The opal setting.',
  ],
  'heavy_arms.50': [
    'A heavy weapon should move the ground. Quake three times in one fight, and the Oath will hear it from the hall.',
    'Gunnhild wants three quakes in one fight.',
    'The quake.',
  ],
  'shieldcraft.50': [
    'A shield that only stops a blow is half a shield. Send three back where they came from, in one fight.',
    'Bjarte wants three blows reflected in one fight.',
    'The reflection.',
  ],
  'blades.50': [
    'The first touch wins a bout. The rend wins a fight. Rend three times in one fight, and you will have nothing to learn from me.',
    'Teodor wants three rends in one fight.',
    'The rend.',
  ],
  'stone.50': [
    'The stone will hold you up if you ask it to. Take on stoneskin three times in one fight, and stand.',
    'Hask wants stoneskin taken three times in one fight.',
    'The stoneskin.',
  ],
  'ember.50': [
    'Fire you throw is gone. Fire you lay down stays. Lay three fire fields in one fight and do not stand in them.',
    'Cass wants three fire fields laid in one fight.',
    'The fire field.',
  ],
  'enchanting.50': [
    'Defense was the easy half. Put strength into a piece, the greater rune of power, and bring it to me.',
    'Vintor wants the greater rune of power set on a piece.',
    'The power rune.',
  ],
  'delving.50': [
    'The old works go deeper than Copperbottom and nobody props them now. Be at the bottom within five minutes of the top.',
    "Nan wants the old works' lowest level reached within five minutes of its mouth.",
    'The old works.',
  ],
  'husbandry.50': [
    'A beast at five hearts trusts you with its life. Keep four kinds that do, and the Fells are yours to graze.',
    'Bryn wants goods from four kinds of animal, each with one at five hearts.',
    'The trusted herd.',
  ],
  'leadership.50': [
    'Now do it when it goes wrong. Two people with you at the least, four creatures or more in the one fight, and the count still comes out right. Twice, so that I know it was not the weather.',
    'Greta wants two fights won against four or more, with two people beside you and nobody down.',
    'The count when it goes wrong.',
  ],
  'alchemy.75': [
    'Stillwater only works if nothing in it is in a hurry, and that goes for whoever is stirring. Brew me a draught of Superior grade. I will hold it up to the lamp, and if I can see the flame bend, you have it.',
    'Silas, at the Stills apothecary, wants a Stillwater draught brewed Superior or better.',
    'The Stillwater draught.',
  ],
  'hexing.75': [
    'A Peatman has been cursed by better than you, and it got up anyway. Lay four of them down with hexes and nothing else, and do not let one put a hand on you.',
    'Morwen, at the rune house, wants four Peatmen laid down with hexes alone, untouched.',
    'The four Peatmen.',
  ],
  'stealth.75': [
    'Being slow and quiet is easy. Go down the iron hatch in the straight ruins and be in the long stacks inside five minutes. Learn the rounds first. You will not have time to learn them on the way.',
    'Lisbet, at Halfway House, wants the long stacks of the Quiet Rows reached within five minutes of the hatch.',
    'The long stacks.',
  ],
  'mending.75': [
    'Out here the bite is the small part and the poison is the rest of the week. Cleanse six times in a single fight. By the fifth you will want to stop, and that is the one I am asking about.',
    "Bede, at the healer's house, wants six Cleanses in one fight.",
    'The six Cleanses.',
  ],
  'tide.75': [
    'A Murk Eel was born in the water and thinks it owns it. Put three of them down with the water alone, and I will let you near the wheel.',
    'Nerys, on the Weir steps, wants three Murk Eels put down with Tide alone.',
    'The three eels.',
  ],
  'foraging.75': [
    'Moonwort is a night plant and it does not grow where it is comfortable. Bring yourself home with eight, picked in the dark by your own hand.',
    'Posy, at Lowlight, wants eight moonwort picked at night.',
    'The eight moonwort.',
  ],
  'fishing.75': [
    'Swamp gar feed when the light is going or coming, and they have teeth for every minute of it. Land me two. If you still have your line and your fingers, come and say so.',
    'Roz, on the Lowlight jetty, wants two swamp gar landed.',
    'The two gar.',
  ],
  'delving.75': [
    'There is a court under the quaking bog, and there are cells under the court. Be standing in the cells eight minutes after the steps. The peat closes what it opens, so do not stop to look at the pictures.',
    'Col, at the peat stacks, wants the cells of the Bog Court reached within eight minutes of its steps.',
    'The cells.',
  ],
  'performance.75': [
    'My house is loud and I like it. But I once heard a singer put a whole brawl to sleep, and I have never forgotten it. Three lullabies in one fight, start to finish.',
    'Ivo, at the Dry Boot, wants three lullabies finished in one fight.',
    'The three lullabies.',
  ],
  'survival.75': [
    'I have three iron stakes out on the White, a long way apart. Touch all three after dark, inside eight minutes of the first. There is no fire up there. If you come back with all your fingers I will not test you again.',
    'Eirik, at Base Camp, wants the three iron stakes on the White touched in one night, within eight minutes of the first.',
    'The three stakes.',
  ],
  'athletics.75': [
    "Foot of the Guides' Wall, top of the Guides' Wall, summit. There is a clock post at each, and you hit it as you go by. Four minutes! I know. I KNOW. Go and be sick somewhere first if you need to, I always do.",
    "Sunniva, at Base Camp, wants the three clock posts from the foot of the Guides' Wall to the summit struck within four minutes.",
    'The climb against the clock.',
  ],
  'blades.75': [
    'A snow leopard fights exactly as I would, if I had four feet and no manners. Three of them, with a blade, and if one of them lays a claw on you we begin again. I shall want to see your sleeves.',
    'Bram, at Bell Court, wants three Snow Leopards put down with a blade alone, untouched.',
    'The three leopards.',
  ],
  'evasion.75': [
    'Anyone can dodge once. The second is luck, and the third is habit. Six perfect dodges, in one fight, and do try to look as if you had somewhere better to be.',
    'Kasper, at Bell Court, wants six perfect dodges in one fight.',
    'The six dodges.',
  ],
  'polearms.75': [
    'A Rimehorn charges. That is all it does. Stand, and hold, and let it find the point. Three. If one touches you, you moved.',
    'Ingrid, at Bell Court, wants three Rimehorns put down with a polearm alone, untouched.',
    'The three Rimehorns.',
  ],
  'unarmed.75': [
    'Wolves are very honest. They tell you what they are going to do, and then they do it. Put five down with your bare hands. Try not to be angry with them. I will know if you were angry.',
    'Oswin, in the cloister, wants five Rime Wolves put down with bare hands.',
    'The five wolves.',
  ],
  'gale.75': [
    'An Ice Moth weighs nothing at all, and it goes where the wind goes. So be the wind. Six of them, with Gale and nothing else. Do not shout at it. It is only air, and it is shy.',
    'Yrsa, at the bell tower, wants six Ice Moths put down with Gale alone.',
    'The six moths.',
  ],
  'cartography.75': [
    'I have painted this mountain for twenty years, and there are still white places on the sheet. Some are snow. Some are only me, not having been. Uncover a thousand blocks of map, anywhere at all, and then come and tell me which kind it was.',
    'Nils, at the pilgrim market, wants a thousand blocks of the map uncovered.',
    'The thousand blocks.',
  ],
  'husbandry.75': [
    'One kind will love anybody who brings the bucket. Two is luck. You keep five kinds of beast, and every kind with one at five hearts, and bring me word that they are giving. Then I would trust you with mine.',
    'Dorte, at Snowline, wants goods from five kinds of animal, each with one at five hearts.',
    'The five kinds.',
  ],
  'bartering.75': [
    'One good price is a mood. Ten is a trade. Win ten bargains, at any counters you like, and nobody may be crying at the end of it. I will hear if they were crying.',
    'Oriel, at the market in Mirage, wants ten better prices won across a counter.',
    'The ten bargains.',
  ],
  'deciphering.75': [
    'There are six stones left standing in the old city that I have read, and never told anybody what they say. Read all six. Then come and tell me which one made you laugh. If it is the right one, you are better than I am.',
    'Idris, at the House of Rules, wants the six standing stones of the buried city read.',
    'The six stones.',
  ],
  'enchanting.75': [
    'Everyone asks for the rune that hits harder. Nobody asks for the one that keeps a person in one piece, and it is twice as hard to cut. The greater rune of defense, please. Put it on something that somebody you like will wear.',
    'Senna, in the rune wagon at Mirage, wants the greater rune of defense put on a piece of gear.',
    'The rune that keeps.',
  ],
  'cooking.75': [
    'A caravan feast. You know the one, everyone brings a bowl. It has four things in it that hate each other, and you have to make them sit down together. Superior, please. I will be in the next tent, not looking.',
    'Marlo, at the inn tent in Mirage, wants a caravan feast of Superior quality cooked.',
    'The feast.',
  ],
  'smithing.75': [
    'A sun hammer! There is a stone in the middle of it, and star iron all round, and if you are one breath late the stone goes and so do your eyebrows. Make me a Superior one. I have not had eyebrows since the spring.',
    'Leda, at the forge wagon in Mirage, wants a sun hammer of Superior quality made.',
    'The sun hammer.',
  ],
  'woodworking.75': [
    'Ironpalm does not want to be a bow. It wants to be a gatepost. You have to talk it round, very slowly, with steam. Make one that is Superior, and I will hang it over the bench, and tell people that I taught you.',
    'Joss, at the wright wagon in Mirage, wants an ironpalm bow of Superior quality made.',
    'The ironpalm bow.',
  ],
  'tailoring.75': [
    'Sunweave throws the light back, so you cannot see your own stitches. You have to do it by feeling, and by listening, a little. A robe, please. Superior. Close your eyes for the hem. I always do.',
    'Sabeth, at the loom wagon in Mirage, wants a sunweave robe of Superior quality made.',
    'The sunweave robe.',
  ],
  'tinkering.75': [
    'I can make smoked glasses that show you what is not there. Yours would have to be better, so that I can see what is wrong with mine. Superior! And if you find a well in them, please do not tell me. I am over it.',
    'Haddon, at the gadget wagon in Mirage, wants smoked glasses of Superior quality made.',
    'The better glasses.',
  ],
  'mining.75': [
    'Star iron does not come in a seam. It fell, so it is wherever it was going. Twelve lumps, cut by you. You will walk a good way, and most of what you pick up will be a rock. That is the job, really.',
    'Farrow, at Saltcamp, wants twelve star iron ore cut by your own hand.',
    'The twelve lumps.',
  ],
  'farming.75': [
    'Five crops is a garden. Eight is a conversation. Bring in eight different ones, and let one of them be Superior, and I will let you water the square that I do not let anybody water.',
    'Amara, at the oasis gardens, wants eight different crops harvested, one of them Superior.',
    'The eight crops.',
  ],
  'ember.75': [
    'Jackals are not afraid of fire. They are afraid of somebody who is not afraid of it. Six of them, after dark, with Ember and nothing else. Keep it small. Anyone can burn a thing down. I want to see it lit.',
    'Cyprian, at Lantern Steps, wants six Moon Jackals put down after dark with Ember alone.',
    'The six jackals.',
  ],
  'archery.75': [
    'A vulture circles because it thinks that you are tired. So look tired. Three Cinder Vultures, arrows only, and if one of them so much as takes your hat, you start again.',
    'Linnet, at Lantern Steps, wants three Cinder Vultures brought down with arrows alone, untouched.',
    'The three vultures.',
  ],
  'heavy_arms.75': [
    'Those things on the roofs were holding up a gutter once. Then they got ideas. Take down three, with something heavy and nothing else. And you are not to be under one when it lands. If it touches you, that is a wall you did not look at, and you start again.',
    'Maud, at the leaning wall, wants three Gargoyles put down with a heavy weapon alone, untouched.',
    'The three gargoyles.',
  ],
  'shieldcraft.75': [
    'Anybody can hold a gate for a minute. I have held this one for twenty six years, and the trick is that you never do more than one blow at a time. Turn eight of them aside, in the one fight. I will be able to tell. It is in the shoulders.',
    'Aldous, at the western gate, wants eight blows turned aside in a single fight.',
    'The eight blows.',
  ],
  'stone.75': [
    'Those poor footmen. All that walking up and down. They are stone, dear, they would much sooner lie still, and nobody has asked them properly. Ask four. Stone, and only stone. Anything else is shouting.',
    'Hester, on the drifting stone, wants four Footmen laid to rest with Stone alone.',
    'The four footmen.',
  ],
  'logging.75': [
    'Crownwood does not hurry, and it does not care for people who do. Twelve logs, by your own hand. You will find that the first four take you all morning, and then you will stop fighting it. That is the test. The rest is only carrying.',
    'Ambrose, at the lodge in the crownwood, wants twelve crownwood logs cut by your own hand.',
    'The twelve logs.',
  ],
  'leadership.75': [
    'It is not about being in front. Any fool can be in front. Take people out with you, and call it right, when it is loud, and they are looking at you. And then bring them all back. I will want to know how many. It had better be the same number.',
    'Winifred, at First Camp, wants to see a party led well in one hard fight.',
    'The same number back.',
  ],
  'taming.75': [
    'I do not want to know how MANY. Everybody tells me how many. I want to know what they asked you for. One wants it to be raining. One wants its mother to go away. Win over six, and let every one of them have wanted something different.',
    'Roswell, at the Lightning House, wants six creatures tamed, each on terms of its own.',
    'The six different askings.',
  ],
  'blades.100': [
    'I have one sentence of praise in me, and I have been saving it. Up in the Crown the statues have swords, and very good manners. Five of them, with a blade, one after another, and not a mark on you. Then I shall say it, and we need never speak of it again.',
    'Bram, at the Ninth Bell, wants five Stone Heralds put down with a blade, untouched.',
    'The sentence you were saving.',
  ],
  'heavy_arms.100': [
    'There is a stag down there made of hedge, and somebody used to trim it. Nobody trims it now. It wants four good strokes and a heavy hand. Four of them, and do not let one lean on you. They lean like a wall coming down.',
    'Maud, at the leaning wall, wants four Topiary Stags felled with a heavy weapon alone, untouched.',
    'The hedges.',
  ],
  'polearms.100': [
    'I am still only looking. There is an elk on the storm side that is bigger than a Rimehorn, and it brings the weather with it. Four. The point goes where it is going to be. You know that now. Stand still for me one more time.',
    'Ingrid, on the wall, wants four Thunder Elk met with the point and nothing else, untouched.',
    'One more time.',
  ],
  'archery.100': [
    'Shh. There is a hawk in the Crown that lives in the gap between two winds. It is not where you see it. It is where it is about to be bored. Five, with arrows, and it must not touch you. If it does, you were looking at the hawk.',
    'Linnet, at the hide, wants five Rift Hawks brought down with arrows alone, untouched.',
    'The hawk between the winds.',
  ],
  'unarmed.100': [
    'I have counted icicles for eleven years, and I believe that I have learned one thing. It falls when it falls. There are drakes in the crownwood with skin like a door. Knock. Four of them, with your hands, and be somewhere else when they answer.',
    'Oswin, by the icicle, wants four Bark Drakes put down with bare hands, untouched.',
    'The doors.',
  ],
  'shieldcraft.100': [
    'I am going to sit down for a minute. First time in twenty six years. While I am sitting down, somebody has to do the gate. Sixteen blows, turned aside, in the one fight. I will not be watching. I will be sitting down.',
    'Aldous, at the western gate, wants sixteen blows turned aside in a single fight.',
    'Sit down. I have the gate.',
  ],
  'evasion.100': [
    'It has come to my attention that you are good. I find that very tiring, as I was the good one. Twelve, all perfect, in one fight. If you manage it I will tell people that I taught you, and you will have to nod.',
    'Kasper, at the Ninth Bell, wants twelve perfect dodges in one fight.',
    'I will nod.',
  ],
  'ember.100': [
    'You have been carrying a candle about, and I have watched you learn not to spill it. Now. In the crownwood there is a thing with bark for skin that has never once caught fire. It is proud of that. Five of them. Fire alone. Do it quietly.',
    'Cyprian, in the lens house, wants five Bark Drakes brought down with Ember alone.',
    'Quietly.',
  ],
  'tide.100': [
    'All water is on its way down. That is the whole of my trade. A Storm Drake has had it all up in the air and thinks that is the same as owning it. Four of them, with the water and nothing else, and I will put your name on the wheel.',
    'Nerys, at the Weir, wants four Storm Drakes brought down with Tide alone.',
    'My name on the wheel.',
  ],
  'gale.100': [
    'Good ear, this side. When I was small I thought that the wind was one thing. It is a great many small things that have agreed. There are sparks on the storm rim that have agreed about something else. Eight swarms, with Gale, and only Gale. Talk them out of it.',
    'Yrsa, a hundred and twelve steps up, wants eight Spark Swarms scattered with Gale alone.',
    'What the sparks agreed.',
  ],
  'stone.100': [
    'You were very kind to the footmen, dear. The ones on the roofs are harder. They have been pretending to be birds, and it has gone on so long that nobody likes to say. Six. Tell them in Stone, so that they hear it from family.',
    'Hester, on the drifting stone, wants six Gargoyles brought down with Stone alone.',
    'I will tell them.',
  ],
  'mending.100': [
    'I have been asked how you know when you are finished learning this. You are not. But there is a day when somebody sits in the good chair and you have started before they have pointed. Cleanse twelve times in a single fight. By the end, do not think about it.',
    'Bede, at the clinic, wants twelve cleansings in a single fight.',
    'The good chair.',
  ],
  'hexing.100': [
    'The marks are dry. All of them. There are heralds in a hall up there that go on announcing somebody who is not coming. It is the best curse that I have ever seen, and nobody signed it. Five, with hexes and nothing else, and none of them to touch you. Then write yours down, and sign it.',
    'Morwen, among the drying marks, wants five Court Heralds silenced with hexes alone, untouched.',
    'I will sign it.',
  ],
  'mining.100': [
    'Morning. There is a rock up in the Crown that is lighter than the hole it leaves. I never got on with it. Forty, by your own hand. You will know when you have it, because you will stop hitting it. Then come and have a sit.',
    'Farrow, behind the stack, wants forty skystone ore dug by your own hand.',
    'A sit, after.',
  ],
  'logging.100': [
    'The wood is softest when it cannot tell if the day is coming or going. I worked that out in my ninth year here, and I have had nobody to tell. Forty logs of crownwood, cut at first light or last. There. Now you know, and I feel a good deal better.',
    'Ambrose, at the lodge in the crownwood, wants forty crownwood logs, cut at dawn or dusk.',
    'First light or last.',
  ],
  'foraging.100': [
    'Do not step there! No, you know. You have known for ages where not to step, and I have only been saying it for company. Bring yourself ten crown truffles. They grow where nobody has walked, and you will have to find them without walking there. That is all of it, really.',
    'Posy, on the soft ground, wants ten crown truffles found by your own hand.',
    'Where nobody has walked.',
  ],
  'fishing.100': [
    'Quiet. I want to tell you about a trout that I never caught. It lives so high up that the water is mostly weather. My mother had one on for an hour and it broke her line and her heart. Land me five. I do not need to see them. I only need to know that it can be done.',
    'Roz, on the boards, wants five cloud trout landed.',
    'It can be done.',
  ],
  'farming.100': [
    'Go round by the path. Good. You always do, now. A garden with one thing in it is a shop. Sixteen different crops, brought in by you, and at least one of them good enough that I am a little bit jealous. I am not often jealous. It is the onions.',
    'Amara, in the walled garden, wants sixteen different crops harvested, one of them Superior.',
    'A little bit jealous.',
  ],
  'husbandry.100': [
    'I have had a good look at you, love, and so have the ewes. Every kind that will live with a person. All eight, each of them with one at five hearts, and every kind giving. Then I am not going to say anything clever. I am going to put the kettle on.',
    'Dorte, at the fold, wants all eight kinds of animal giving, each with one at five hearts.',
    'Put the kettle on.',
  ],
  'smithing.100': [
    'SORRY! Sorry. I get excited. There is a hammer with a keystone in it. It is the stone that everything else in an arch is leaning on, and you have to hit it exactly as hard as it will let you. A Masterwork, please! One breath off and you have made a very expensive doorstop.',
    'Leda, at the axle forge, wants a Masterwork keystone maul.',
    'No doorstops.',
  ],
  'woodworking.100': [
    'I kept the last one you made. It is over the bench, and I tell everybody. So now I need a better one, or I am just a man with an old bow. Crownwood, sky silk, all of it. A Masterwork. When it is right it will hum, and you will want to sit down.',
    'Joss, under the cloth, wants a Masterwork horizon bow.',
    'It will hum.',
  ],
  'tailoring.100': [
    'Turn round. Again. Yes. You have started dressing like somebody who knows where the seams are. Skycloth, dear. It weighs less than you think of it. A robe, and a Masterwork, and when it is done I want you to drop it, and tell me how long it took to land.',
    'Sabeth, in the light, wants a Masterwork skycloth robe.',
    'How long it took to land.',
  ],
  'cooking.100': [
    'Shoes off. Sit. No, not there, that is my chair. Oh, go on, then. There is a banquet that was laid once, up in the palace, and nobody came. All the plates went cold. Cook it again, a Masterwork, and this time let somebody eat it. That is the whole test. Do not touch the pot.',
    'Marlo, at the pot, wants the Last Banquet cooked to a Masterwork.',
    'This time somebody eats it.',
  ],
  'alchemy.100': [
    'Touch whatever you like. You have noticed that I stopped saying it. A Sure Hand, Masterwork grade. The joke is that you need one to brew one. I made my first at fifty, by thinking about something else. Do not tell me what you thought about.',
    'Silas, on the right hand side, wants a Masterwork elixir of the sure hand.',
    'I was not thinking of anything.',
  ],
  'enchanting.100': [
    'Oh, good, it is you, is it morning? There is one rune that I do not cut any more. It looks for the place where a thing is weakest, and it is always right, and it is horrible. The highest rune of the keen edge, Superior. If your hands are steady after that one, they will be steady.',
    'Senna, up at the wrong hour, wants the eighth rune of the keen edge, cut Superior.',
    'My hands are steady.',
  ],
  'tinkering.100': [
    'I have sold the glasses. All of them. I do not look for wells now, I look at wells. It is much better. Could you make me a star sapphire amulet? A Masterwork. It does nothing clever at all. I would just like to own one thing that is exactly what it looks like.',
    'Haddon, looking at a well, wants a Masterwork star sapphire amulet.',
    'Exactly what it looks like.',
  ],
  'bartering.100': [
    'Sit. Drink something. I am going to tell you the secret of the trade, and then I am going to deny it. They must be pleased to see you the second time. Thirty bargains, won, at any counters you like. By the end they should be putting the kettle on when you come in.',
    'Oriel, of the caravan, wants thirty bargains won.',
    'The second time.',
  ],
  'performance.100': [
    'I have heard it now, you know. Every song there is came through that door with wet feet. I would like to hear one more. Play for the whole room, wherever the room is, six evenings, right to the end. You will feel it when they stop listening to you and start listening to each other. That is the good bit.',
    'Ivo, at the Dry Boot, wants the Whole Room played through six times, at dusk or by night.',
    'The good bit.',
  ],
  'leadership.100': [
    'The same number came back. I counted them twice. Now do it when it is not a good day. Four fights, eight against you or more, and three beside you, and every one of them walks home every time. Afterwards they will tell people that they did it themselves. That is how you will know.',
    'Winifred, at First Camp, wants four hard fights led with nobody lost.',
    'They did it themselves.',
  ],
  'taming.100': [
    'Six different askings, and you listened to every one. Most people hear two. There are more. There is one that wants the tide out, and one that wants you somewhere high. Nine, all different, and then do not come and tell me how you did it. Come and tell me what they were like.',
    'Roswell, at the Lightning House, wants nine creatures tamed, each on terms of its own.',
    'What they were like.',
  ],
  'stealth.100': [
    'The third step has stopped talking. I do not know what you did to it. Anyone can fail to be noticed by people who are not looking. Vanish in front of ones who are. Twelve times. When you have finished, I expect that I shall find out from somebody else.',
    'Lisbet, at Halfway House, wants you to Vanish in the middle of twelve fights.',
    'You will find out.',
  ],
  'survival.100': [
    'Hands. Good. I said that I would not test you again, and I am not. I am telling you to take a week. Seven nights with nothing over you, wherever you like best. A person who can sleep anywhere is at home everywhere. I never managed it. I kept getting up to look at the fire.',
    'Eirik, at the rescue hut, wants seven nights slept under the sky.',
    'I will take a week.',
  ],
  'athletics.100': [
    'I moved the record! It was mine, so I was allowed. All three clock posts, two and a half minutes from the first to the last. I have been lying awake about it. Please go and do it, because until somebody does I am going to keep thinking that I can.',
    'Sunniva, at Base Camp, wants all three clock posts touched inside two and a half minutes.',
    'So you can sleep.',
  ],
  'cartography.100': [
    'Do not move. No, do. I have finished the mountain. The sheet is full, and I sat and looked at it, and I found that I missed the white. Uncover two thousand more blocks for me, anywhere there are any. And leave me one. You need not say where.',
    'Nils, at the easel, wants two thousand more blocks of map uncovered, anywhere.',
    'I will leave you one.',
  ],
  'deciphering.100': [
    'You were right about the one that made you laugh. So. Read the six again. All of them, from the first one. You will find that they say something else now. They have not changed. I have been waiting four years for somebody that I could say that to.',
    'Idris, on the comma, wants the six stones of the old city read once more.',
    'From the first one.',
  ],
  'delving.100': [
    'I will tell you what I think it is. You go down a hole enough times, and one day you notice that you are not going down it, you are going home. Same steps, same cells. Four minutes. Do not run. If you have to run then it is not your house yet.',
    'Col, at the peat stacks, wants the cells of the Bog Court reached within four minutes of its steps.',
    'My house.',
  ],
};

/** Every Trial's words, by string key. */
export const TRIAL_TEXT: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(ROWS).flatMap(([id, [intro, hint, button]]) => {
    const key = `dlg.rq.t_${id.replace(/\.15$/, '').replace('.', '_')}`;
    return [
      [`trial.${id}.intro`, intro],
      [`trial.${id}.hint`, hint],
      ...(button === undefined ? [] : [[key, button]]),
    ];
  }),
);
