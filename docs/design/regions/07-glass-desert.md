# Region 7: Glass Desert

A tier 7 desert of dunes, glass flats and a buried city. Its town is a caravan that moves. The sun is the danger here, and not everything you see is there.

**Approved by the owner on December 25, 2026, as it stands.** Tickets: POW-M9-06 and POW-M9-07. Tier 7 materials, gear and consumables are in [16-tiers-7-and-8](../16-tiers-7-and-8.md).

## The choices that shape it

1. **The town moves.** Mirage camps at three wells in turn, through the week. The city is built once and its gate stands at whichever well it's at, so your bed, chest and requests always go with it.
2. **Heat** uses the same gauge as Frostspine's cold. The sun fills it and shade empties it. Nights are cold instead.
3. **Mirages:** by day the desert shows you wells, chests and people that aren't there. Each has a tell: it throws no shadow.
4. **Sandstorms move the sand.** A storm covers some doors and uncovers others, so the map after one isn't the map before.
5. **The way on:** the pass dungeon leads east to the Crown, as Frostspine's leads west to it. Neither region needs the other.

The size matches Frostspine: about 20 hours and 16 new creatures.

## Identity

- **Feeling.** White noon, long blue dusk, wind that has a tune in it. Shade feels like a room.
- **Signature activities.** Deciphering and Enchanting.
- **What you leave with.** Tier 7 gear, a camel, a wagon of your own in the caravan, some skill at reading what's carved on things, and the road to the Crown.

## Map sketch

12 x 12 chunks, one cell each. North is up. The south edge meets Sunken Mire.

```
############
#ddkkkdddgg^
#dKkkkddgGg^
#ddkkk3dggg^
#sddrrrddggP
#Ssdrbbbdgg^
#ssdrbBbddh^
#sddrbbbdhH^
#dd2rrrrrhh^
#ddddoddddh^
#^ddo1oddd^^
^^^^^W^^^^^^
```

| Mark    | Place                                              |
| ------- | -------------------------------------------------- |
| 1, 2, 3 | South Well, West Well and Old Gate Well: Mirage    |
| r       | The Drover's Line, a road of tall poles with flags |
| d, o    | Dunes, and the oasis                               |
| g, G    | Glass flats, and the Burning Glass (dungeon)       |
| b, B    | The buried city, and the House of Rules (dungeon)  |
| s, S    | Salt pan, and the Hourglass (dungeon)              |
| k, K    | Red canyons, and the Folded Map's hall             |
| h, H    | Shade cliffs, and Lantern Steps (settlement)       |
| P       | The Mirror Stair (pass dungeon)                    |
| W       | The way in from the Weir                           |
| ^, #    | Cliffs, and the world's edge                       |

## The town that moves

| Days of the week | Where it is   | What's special there                             |
| ---------------- | ------------- | ------------------------------------------------ |
| 1 and 2          | South Well    | Goods from the Mire, the best cook               |
| 3, 4 and 5       | West Well     | Market days, salt and camels                     |
| 6 and 7          | Old Gate Well | The rune house works all night, scholars come by |

- **It never leaves you behind.** It packs up at dawn, and not while you're inside. If you slept there, you wake where it has gone.
- **You can always find it.** A smoke column shows over the camp from far off, the map marks it, and its Waystone moves with it.
- **Nothing is lost.** Requests, orders and stored goods belong to the city, not to the well.
- **Your wagon:** in place of house plots, you can buy a wagon in the caravan. It holds a bed, a chest and room for furniture.

## Creatures

| Zone         | Day                                                                                 | Night                                                               |
| ------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Dunes        | Sand Skink (shy, dives), Dune Hopper (shy, herd), Antlion (hostile, waits in a pit) | Moon Jackal (hostile, pack), Fennec (curious, steals)               |
| Oasis        | Saltback Camel (defensive, herd), Fennec (curious)                                  | Saltback Camel (defensive)                                          |
| Salt pan     | Salt Golem (defensive, guard), Cinder Vulture (hostile, circles the tired)          | Moon Jackal (hostile, pack), Salt Golem (defensive)                 |
| Canyons      | Horned Viper (hostile, waits in shade), Sunray Lizard (territorial, shoots light)   | Horned Viper (hostile)                                              |
| Glass flats  | Glass Scorpion (territorial, guard), Mirrorfly (curious, swarm)                     | Glass Scorpion (hostile), **Manyfold** (field boss)                 |
| Buried city  | Dust Clerk (territorial, walks rounds)                                              | Jar Lurker (hostile, sits still as a pot), Dust Clerk (territorial) |
| Shade cliffs | Cinder Vulture (hostile), **Stone Herald** (hostile, tier 8 visitor from the Crown) | Stone Herald (hostile)                                              |

- **Dungeon only:** Glass Sentry (hostile, turns light back at you) and Ink Blot (hostile, eats the words off a wall).
- **Six you can tame:** Saltback Camel (ride, and it crosses sand at full speed), Dune Hopper, Fennec, Sand Skink, Mirrorfly, Sunray Lizard.
- **Safe ground:** nothing hostile within 12 tiles of the Drover's Line, a Waystone, a well or a settlement.
- **Manyfold,** the field boss, is a mantis that shows as five at once. Only one of the five has a shadow. It can be calmed with Taming 60 and a bowl of water.

## Rules of the desert

| Rule           | What you see                                                                                                                         | What it reuses               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------- |
| **Heat**       | Sun fills the gauge. Shade, wells, a water skin and light clothes bring it down. Half full slows Stamina, full drains Health slowly. | Frostspine's cold            |
| **Shade**      | Shadows are real ground. They lengthen toward dusk, so a way that's deadly at noon is easy at four.                                  | Time of day                  |
| **Mirages**    | False wells, chests and travelers by day. Walk close and they fade. Smoked glasses show them for what they are.                      | Fixtures that come and go    |
| **Sandstorms** | You see a short way and are pushed downwind. Afterwards some doors are uncovered and others are gone until the next one.             | Blizzards, wind on a beat    |
| **Glass**      | Glass ground rings when you run, and everything near hears it. Walk, and it's silent. Light bounces off it.                          | Creature notice, light beams |

You can't get stuck: wells, Waystones and shade cliffs are always cool, and a Waystone always works. The Gentle cold setting becomes **Gentle weather** and covers both regions.

### As built (POW-M9-06)

- **Numbers** are in `src/content/balance/desert.ts`. Bare-headed at noon, the gauge fills in about a minute and a half on the dunes and in under one on the glass. A sunweave robe and hood, or a shade cloak, cover the dunes. The sun is up from minute 4 to minute 34 of the day, strongest at minute 19.
- **Shade** is worked out from the height of what stands on the ground and where the sun is (`src/content/world/shade.ts`). The picture darkens the same ground the rule cools.
- **The town** stands on ground of its own in the rows under the land. Its gate, and the wagons round it, are at South Well on days 1 and 2, West Well on 3 to 5 and Old Gate Well on 6 and 7. On the map it has a sheet of its own, and from outside it's marked at whichever well it's at. A trip to its Waystone costs what the walk to that well would.
- **Sandstorms** come on about three dry days in eight and blow for four minutes, with two minutes' warning. They push whoever is out in one gently west, and not in the lee of a wall. Each leaves one of three sets of hatches bare: nine hatches in all, each opened once.
- **Mirages** fade from six tiles off and are gone at three. Nothing in one can be used.
- **The water skin** holds four drinks, and any well fills it.
- **Twelve by twelve chunks of land:** about 92,000 open tiles, and all of it can be walked to from either road.
- **Shut until POW-M9-07:** the four dungeons' fronts, the Mirror Stair's gates and every door in the settlements. Nobody lives here yet.

## Settlements

- **Mirage (the town):** a ring of wagons round a fire. Square, craft wagons, the inn tent, the market, the rune house. Everything a town has.
- **Lantern Steps:** a village cut into the shade cliffs, awake at night and asleep by day.
- **Saltcamp:** salt cutters and camel breeders on the pan.
- **The Folded Map's hall:** the mapmakers' guild, high in the red canyons.

Six Waystones: Mirage (it moves), Lantern Steps, Saltcamp, the guild hall, the pass gate, and the top of the buried tower, which is hard to reach.

## Ways in and out

| Side  | Leads to             | Easy way                               | Harder ways                                                                               |
| ----- | -------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| South | Sunken Mire (tier 5) | The drove road                         | The Weir and its boss, the old culvert, the drover's ford                                 |
| East  | The Crown (tier 8)   | The Mirror Stair and its regional boss | A climb up the shade cliffs (Athletics 65). A sealed gate you read open (Deciphering 60). |
| North | Frostspine (tier 6)  | The salt road                          | You can also land here from the long glide off the summit. There's no way back up it.     |
| West  | The world's edge     | None until M11                         | None                                                                                      |

**Open roads (owner, December 25, 2026).** "The loading screen is okay as long as we're not restricting the player of wandering around the different maps." So every border here has a road anybody can walk, both ways, with no boss, skill or key:

- **The drove road** runs from Sunken Mire's north edge, west of the Weir, to the Desert's south edge.
- **The salt road** runs from the Desert's north edge to Frostspine's west edge.
- **To the Crown,** proposed: a plain walk round the foot of the Mirror Stair, built with the Crown. The Mirror Stair stays the short way, with its boss, its reward and its Waystone.

## Dungeons and bosses

### The Burning Glass

A tower of lenses. **Idea:** you turn mirrors to steer one beam of sunlight, and the beam burns, opens and lifts things. **Twist:** creatures walk into it and block it, and some you want in it. **Boss: the Lens,** a great eye of glass that turns the beam on you. Turn it back at the cracks. **Without a fight:** split the beam into its seven colors (Enchanting 60) and it closes.

### The House of Rules

A hall in the buried city. **Idea:** over every door is a sign, and the room obeys it: "Nothing falls here", "Speak and be heard", "Only the small". **Twist:** you can take a sign down and hang it over another door. **Boss: the Recorder,** who writes a new rule for you in the middle of the fight, such as "No rolling". Find its sign and swap it. **Without a fight:** put its five books back in the order they were written (Deciphering 60).

### The Hourglass

Two halls joined by a neck. **Idea:** turn the glass, and the sand runs from one to the other. Low rooms fill, high ones empty, and you walk on what was a ceiling. **Twist:** the sand never stops while you're in the neck. **Boss: the Grinder,** an antlion as big as the hall, which drags the floor toward itself. Lead it under the fall. **Without a fight:** set the glass on its side (Tinkering 60). The sand stops, and so does it.

### The Mirror Stair (pass dungeon)

A stair up through the cliff, with a glass wall down its middle. **Idea:** another you walks on the far side, and what it stands on counts too. **Twist:** later on, it moves the other way.

Regional boss: **the Noon Lion,** the shape people see lying on the horizon at midday. Three phases, 3 to 5 minutes at par:

1. It hunts in the open, and there are five of it. The real one throws a shadow.
2. It lies in the light and heals. Break the lenses that feed it.
3. It goes behind the glass, and you fight it through your own reflection.

**Without a fight: Shade for a Lion.** Three sails hang rolled up in the hall. Mend them (Tailoring 50), read the winch's marks (Deciphering 60) and raise them one after another while it stalks you. In the shade it lies down and sleeps. Same reward as the fight, with a different title line.

Each dungeon also keeps one secret for a return visit.

### Twelve small dungeons

| #   | Name                 | Where        | Idea                                                       |
| --- | -------------------- | ------------ | ---------------------------------------------------------- |
| 1   | The Dry Cistern      | South Well   | Fill it, floor by floor, and swim up                       |
| 2   | Jackal Den           | Dunes        | Steal back a caravan's bells without ringing one           |
| 3   | The Antlion Farm     | Dunes        | Cross a floor of pits on planks you carry with you         |
| 4   | Potter's Cellar      | Buried city  | One of these forty jars is breathing                       |
| 5   | The Long Queue       | Buried city  | Stand in line among the Dust Clerks, and move when they do |
| 6   | Whispering Slot      | Canyons      | A narrow canyon that repeats any noise, a beat late        |
| 7   | Vulture's Table      | Canyons      | Climb while the shade climbs with you                      |
| 8   | The Salt Maze        | Salt pan     | White walls that wet hands can cut                         |
| 9   | Glassblower's Shop   | Glass flats  | Three things to make in the heat, and one breath each      |
| 10  | The Singing Floor    | Glass flats  | Cross it by playing the tune it wants                      |
| 11  | A Wagon Gone Missing | Dunes        | It's here only after a storm                               |
| 12  | The Night School     | Shade cliffs | A lesson, a test and a teacher who can't leave             |

### As built (POW-M9-07 part A)

The rooms, twists and ways without a fight follow the plan above. These things were settled while building:

- **A phone sees both of you.** In the Mirror Stair the glass runs across each room, not down it. You walk below it and the other you above, no more than seven steps from the glass, and the view stays between the two of you. In the later room it goes left as you go right.
- **Signs are carried.** The House of Rules has four, and any of them fits any hook. They can't be dropped or sold, so the way through can't be lost.
- **The Hourglass:** a hole full of sand is floor, and a buried door is shut. Turning the glass swaps which hall has which.
- **The Dry Cistern** lifts you a floor at a time as you shut its drains. There is no swimming in it.
- **Jackal Den** sleeps until somebody runs, rolls or strikes in it. Walking wakes nothing, on glass or off it.
- **A Wagon Gone Missing** is uncovered on the days a storm leaves that hatch bare, about one storm in three.
- **The pass:** the stair past the Noon Lion goes up to a door that stays shut until the Crown is built. A second door there opens back on the first landing, so whoever has beaten it never walks the rooms again.
- **The Noon Lion** mends slowly in the light. Cracking its three lenses is much quicker than out-hitting it, and lays it open.

Fights were tuned with the fight simulator at tier 7 par: the Lens has 6,400 Health, the Recorder 8,800, the Grinder 6,200 and the Noon Lion 11,000. The simulator only trades blows, and knows nothing of mirrors, boards, falls or lenses. Face-on losses there (Heavy, Ember and Tide above all) are a prompt to use the room, to be judged at gate G10.

The save format is unchanged. Turned mirrors, hung signs, the great glass and opened ways stay as they were left. The parts of a boss's room are set back when you leave.

## People, requests and the rest

13 named people, which leaves six for the Crown. Four of them can become partners.

| Name    | Who they are                          | Tests at 75 |
| ------- | ------------------------------------- | ----------- |
| Oriel   | Caravan master, runs Mirage           | Bartering   |
| Idris   | Reader of inscriptions                | Deciphering |
| Senna   | Rune-carver, works all night          | Enchanting  |
| Marlo   | Cook at the inn tent                  | Cooking     |
| Leda    | Smith with a forge on wheels          | Smithing    |
| Joss    | Wagon-maker                           | Woodworking |
| Sabeth  | Weaver of dune silk                   | Tailoring   |
| Haddon  | Gadget maker, sells smoked glasses    | Tinkering   |
| Farrow  | Salt cutter at Saltcamp               | Mining      |
| Amara   | Keeper of the oasis gardens           | Farming     |
| Cyprian | Lamplighter of Lantern Steps          | Ember       |
| Linnet  | Hunter, sleeps by day                 | Archery     |
| Corvin  | Head of the Society of the Folded Map |             |

- **Requests:** 25, of which at least 18 can be done without a fight. **Quest lines:** 5.
- **Hidden quests:** 3. **Secrets:** 10. **Places to find:** 30. **Story slots:** 18, the most of any region, left empty until M10.
- **Fish:** 10, in wells, cisterns and one lake under the salt. **Dishes:** 12.
- **No festival.** Spring's belongs in Whisperwood, and I'd build that one after M10.

### The five quest lines

| Quest line          | Centered on    | Shape                                                                      |
| ------------------- | -------------- | -------------------------------------------------------------------------- |
| The Fourth Well     | Oriel, Amara   | The caravan's wells are going down. Find the one on no map.                |
| Forty Names         | Idris          | Read the forty names over the city's gate, a few at a time                 |
| What the Storm Took | Joss           | After each storm, a wagon lost years ago is a little less buried           |
| A Corrected Map     | Corvin, Linnet | The guild's best map has one deliberate mistake. Find it, and who made it. |
| Bread by Lamplight  | Cyprian, Marlo | Lantern Steps and Mirage haven't spoken in a generation. Cook for both.    |

### As built (POW-M9-07 part B)

- **Twenty one of the 25 requests** can be done without a fight. The four who can become partners (Senna, Leda, Haddon and Farrow) give no requests (design/13), only their Trials.
- **Night workers.** Cyprian and Linnet are up from dusk to dawn, and so is Senna's rune wagon. By day they can be woken.
- **The trading wagon** has some goods from one well only: saffron and dew at South Well, salt and salt coal at West Well, lapis and rune dust at Old Gate Well.
- **The Fourth Well** is there for whoever dug it, and works like any other.
- **A wagon of your own** stands on the first of Mirage's two plots, at 20,000 coin and Renown 20 in the Glass Desert. It's a second home beside a house in Hearthford, with the inn room's floor. It has no garden, and nobody calls there yet. The save format is unchanged: owning it is having its room.
- **The buried city's creatures** have their own spots in the ruins, a clerk by day and a jar by night, because its walls leave no room for a spawn zone.
- **The Society of the Folded Map** keeps its hall's post. Its weekly goals are the ones it had, and measuring blocks of the map isn't one of them yet.
- **The hidden quests' rewards** are a paper parasol that keeps a little sun off, a clear bead with some Survival experience, and a camel bell that rings some hours before a sandstorm.
- **Hearthford's evenings.** With the Glass Desert's Travelers at home, other regions' Travelers now visit Hearthford on 28 days in a hundred (it was 25). Groups in the square are fewer than before Frostspine opened: they form on about half of the evenings tested, not three quarters.
- The 18 story slots stand and hold nothing yet, as planned.

## Pacing

| Source                        | Count | Minutes                   |
| ----------------------------- | ----- | ------------------------- |
| Dungeons                      | 4     | 135                       |
| Small dungeons                | 12    | 96                        |
| Places to find                | 30    | 120                       |
| Requests                      | 25    | 255                       |
| Quest lines                   | 5     | 225                       |
| Trials                        | 12    | 240                       |
| Hidden quests                 | 3     | 90                        |
| Field boss, Waystones, routes |       | 90                        |
| **Total**                     |       | **1,251, about 21 hours** |
