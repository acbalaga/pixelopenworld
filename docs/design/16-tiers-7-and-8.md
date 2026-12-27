# Tiers 7 and 8

Shared content for the Glass Desert (tier 7) and the Crown (tier 8), built as one ticket (POW-M9-10 part B) before the Desert opens: 117 items and the 36 rank 75 techniques. Owner approved December 25, 2026. The numbers are in `src/content/balance/{items,consumables78,techniques75}.ts`.

Three choices the owner made with it:

1. One rank 75 technique for each of the 36 skills. With one more each at rank 100 the game has 117, close to the 120 picked.
2. There is no town in the Crown, so skysteel is worked at a ruined forge the player relights there (POW-M9-08). Everything else can be made in any hub.
3. Tier 8 is the last tier that can be made. Unique pieces from the Undercroft are different, not stronger.

## Materials

17 for each tier, as in tiers 5 and 6.

| Family  | Tier 7, Glass Desert                        | Tier 8, the Crown              |
| ------- | ------------------------------------------- | ------------------------------ |
| Metal   | Star iron ore, star iron ingot              | Skystone ore, skysteel ingot   |
| Fuel    | Salt coal                                   | White coal                     |
| Wood    | Ironpalm log, ironpalm plank                | Crownwood log, crownwood plank |
| Hide    | Viperskin, viper leather                    | Stormhide, storm leather       |
| Cloth   | Dune silk, sunweave                         | Cloudflax, skycloth            |
| Gem     | Sunstone, lapis                             | Diamond, star sapphire         |
| Essence | Ember, tide, gale and stone, great strength | The same four, pure            |
| Binding | Glass resin, sinew cord                     | Gold wire, silver sap          |

## Gear

| Family      | Tier 7                                        | Tier 8                                            |
| ----------- | --------------------------------------------- | ------------------------------------------------- |
| Sword       | Star iron sword, glass scimitar               | Skysteel sword, herald's blade                    |
| Maul        | Star iron maul, sun hammer                    | Skysteel maul, keystone hammer                    |
| Spear       | Star iron spear, sand lance                   | Skysteel spear, banner pike                       |
| Bow         | Ironpalm bow, mirage bow                      | Crownwood bow, horizon bow                        |
| Wraps       | Viper wraps, scorpion claws                   | Storm wraps, king's gauntlets                     |
| Shield      | Star iron shield, mirror shield               | Skysteel shield, gatehouse shield                 |
| Cloth set   | Sunweave hood, robe, skirt                    | Skycloth hood, robe, skirt                        |
| Leather set | Viper leather cap, jerkin, chaps              | Storm leather cap, jerkin, chaps                  |
| Metal set   | Star iron helm, cuirass, greaves              | Skysteel helm, cuirass, greaves                   |
| Accessories | Sunstone ring, lapis amulet, silk sash        | Diamond ring, star sapphire amulet, gold belt     |
| Tools       | Star iron pick, axe, sickle, hammer; palm rod | Skysteel pick, axe, sickle, hammer; crownwood rod |
| Special     | Water skin, shade cloak, smoked glasses       | Feather boots, stone caller                       |

- **Water skin:** a drink that brings the heat down. Fill it at any well.
- **Shade cloak:** slows the heat, as snowfelt slows the cold.
- **Smoked glasses:** you see a mirage for what it is.
- **Feather boots:** a longer step between the Crown's floating stones.
- **Stone caller:** brings a drifting stone to you, once a minute.

The special pieces exist from this ticket and get their rules with their region: the water skin, shade cloak and smoked glasses with the Desert's heat (POW-M9-06), the feather boots and the stone caller with the Crown's drifting stones (POW-M9-08).

A tier stays about a quarter stronger than the one before.

|                            | Tier 6 | Tier 7 | Tier 8 |
| -------------------------- | ------ | ------ | ------ |
| Common sword, power        | 38     | 47     | 59     |
| Metal chest piece, defense | 20     | 25     | 31     |
| Weapon durability          | 220    | 250    | 280    |
| Par rank (`parRank`)       | 50     | 60     | 70     |

## Potions, elixirs, bombs and arrows

| Kind    | Tier 7                                                         | Tier 8                                                                         |
| ------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Potions | Health, Stamina, Focus and Ward Essence, Cooling Tonic         | Health, Stamina, Focus and Ward Spirit, Full Measure                           |
| Elixirs | Cool Head (heat fills slower), Clear Eye (hidden things glint) | Light Foot (a slip off a wall costs nothing), Sure Hand (one craft can't fail) |
| Bombs   | Sand Flask (blinds a group), Glass Flask (sharp ground)        | Storm Flask (jumps from foe to foe), Quiet Flask (stops spells)                |
| Arrows  | Star iron, +50% damage                                         | Skysteel, +60% damage                                                          |

An elixir works as in [tiers 5 and 6](15-tiers-5-and-6.md): five minutes, one at a time. Cool Head waits for the Desert's heat. Sure Hand is used up by the one craft it saves. Clear Eye, the Sand Flask and the Glass Flask are made from what the first six regions give.

| Bomb        | What it does where it breaks                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Sand Flask  | Blinds what it hits for 3 s: it stands where it is and forgets who it was after. Minibosses and bosses are only dazed for 1 s. |
| Glass Flask | Sharp ground for 8 s. A foe that stands on it bleeds.                                                                          |
| Storm Flask | Lightning through up to five foes, each within 72 px of the last, a quarter weaker at every jump.                              |
| Quiet Flask | No spell, spit or shot from what it hits for 6 s, 2.5 s for minibosses and bosses.                                             |

## Rank 75 techniques

Each comes with that skill's rank 75 Trial. The Trials of Sunken Mire and Frostspine cover half of them. The Glass Desert brings twelve more (POW-M9-07 part B), and the Crown the last six: Heavy Arms, Shieldcraft, Stone, Logging, Leadership and Taming (POW-M9-08). A technique whose Trial is not built yet waits for it.

### Fighting and magic

| Skill       | Technique       | What it does                                                                     |
| ----------- | --------------- | -------------------------------------------------------------------------------- |
| Blades      | Thousand Cuts   | Keep cutting for as long as Stamina lasts. A hit taken ends it.                  |
| Heavy Arms  | Fault Line      | A crack runs ahead of you and staggers everything along it                       |
| Polearms    | Hold the Line   | Plant the point. What charges you takes its own force.                           |
| Archery     | Arrowfall       | Mark a circle, and arrows come down in it for three seconds                      |
| Unarmed     | Open Hand       | Take hold of a foe and throw it into another                                     |
| Shieldcraft | Gatehouse       | A wall in front of you and your party stops arrows and spells for four seconds   |
| Evasion     | Afterimage      | Your dodge leaves a double that foes go for                                      |
| Ember       | Falling Star    | A slow, heavy strike on a marked spot that leaves the ground burning             |
| Tide        | Spring Tide     | A wave goes out all round you, puts out fires and pushes everything back         |
| Gale        | Skystep         | Leap over foes or a gap, up to three times running                               |
| Stone       | Standing Stones | Four pillars rise as cover. Break one and it bursts.                             |
| Mending     | Second Breath   | For ten seconds, one blow that would fell you or a friend leaves 1 Health        |
| Hexing      | Borrowed Shadow | The shadow of the last creature you beat fights beside you for a while           |
| Stealth     | Vanish          | Hide in the middle of a fight, once a fight                                      |
| Performance | The Whole Room  | A song that helps your party, and any Traveler near joins in and makes it longer |

### Everything else

| Skill       | Technique         | What it does                                                         |
| ----------- | ----------------- | -------------------------------------------------------------------- |
| Mining      | Deep Ring         | A clean strike shows every vein near you for a minute                |
| Logging     | One Stroke        | A clean strike on a tree you've felled before brings it down at once |
| Foraging    | Second Bloom      | One plant in five can be picked again right away                     |
| Fishing     | Read the Water    | You see what's biting before you cast                                |
| Farming     | Long Season       | Your crops live through the change of season                         |
| Husbandry   | Good Name         | Every new animal comes with two hearts                               |
| Smithing    | Maker's Mark      | A Masterwork with your name on it wears half as fast on you          |
| Woodworking | Nothing Wasted    | One plank in four comes back                                         |
| Tailoring   | Lined             | Clothes you make keep off a little heat and a little cold            |
| Cooking     | House Dish        | Name one dish as your own. It lasts twice as long.                   |
| Alchemy     | Two in One        | A potion you drink also gives a weaker one of your choice            |
| Enchanting  | Third Rune        | A third enchantment on tier 5 gear and up                            |
| Tinkering   | Spare Hand        | A second quick slot, showing the next pinned item                    |
| Bartering   | First Name        | A shopkeeper with two hearts for you opens a haggle at the fair ask  |
| Leadership  | Well Led          | Your party members fall back when hurt instead of falling            |
| Taming      | Two at Heel       | A second companion follows you, and only one fights                  |
| Survival    | Nothing Out There | Weather fills the heat and cold gauge a third slower                 |
| Athletics   | No Ledge Needed   | You can rest once anywhere on a climbing wall                        |
| Cartography | The Lie of It     | The edges of places you haven't found yet show on your map           |
| Deciphering | Old Hand          | You read an inscription in passing, from four tiles away             |
| Delving     | Room Sense        | A dungeon's map shows the next room before you open its door         |

The passive ones are asked for through `mastered` (`sim/combat/knowledge.ts`), each by the system it belongs to. The fighting ones run in `sim/combat/mastery.ts`. House Dish and Two in One take a choice on their skill's page, and Two at Heel on the Companions page.

The planned Beast Warden Path also gives a second companion, so it gets a different gift when it's built.

## Count

|                                 | Tier 7 | Tier 8 |
| ------------------------------- | ------ | ------ |
| Materials                       | 17     | 17     |
| Weapons, armor, tools           | 32     | 31     |
| Potions, elixirs, bombs, arrows | 10     | 10     |
| Dishes, built with each region  | 12     | 12     |
| **Total**                       | **71** | **70** |
