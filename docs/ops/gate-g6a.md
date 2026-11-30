# Gate G6a checklist

**Question:** after the field, the kitchen, fishing and the inn room, is coming back worth it, and does offline growth read right? (D30)
**If no:** a finding on one item is a ticket. A home loop that feels like a chore, or growth that does not match the clock, is a rework: change design/05 and design/13 before wave C starts. Husbandry, house plots, friendship, taming, the homestead, the fair and shops (POW-M6-03, 06, 08, 09, 10, 11, 13) do not start until this passes.
**Who:** the owner, on a real phone, over three real days. About 20 minutes on day 1, 15 on day 2, 15 on day 3.

Record what you see next to each step. A step that behaves differently from "Expect" is a finding. Write it down exactly and send it to the planning agent.

## 0. Before you start

1. On the computer: `npm ci && npm run verify`. It must pass.
2. Start the dev server so the phone can reach it: `npm run dev -- --host`. Open the printed network URL on the phone. Keep this one build for all three days, so a save from day 1 loads on day 3.
3. Make a **new** character. Do not use `?kit=dev`.
4. Time facts you need. One in-game day is 48 real minutes, and the world clock keeps running while the game is closed. A crop with "1 day" is ripe about 48 minutes after planting, a "2 day" crop about 96 minutes, if it is watered. A dry plot grows at half speed, so it takes twice as long. Seasons are seven in-game days (5 hours 36 minutes) long. Note the season on day 1 (the clock at the top shows it in the Menu).
5. Prices: a lease is 12 coin a plot a week. Seeds are a few coin. You will need about 60 coin. Hunt, sell or take requests until you have it.

## Day 1: the field and the room (about 20 minutes)

### D1.1 Lease and plant

1. Talk to Edda, the reeve, in the bell tower. Choose "About the field past the east gate", then lease **two plots for one week**.
   Expect: she names the price before you pay, and says nothing is taken if the lease lapses. Your coin drops by the price.
2. Buy a hoe and a watering can from Brin (market street). Buy turnip seeds and potato seeds from Brin. Check that the seed is in season; if it is not, the shop still sells it but the plot will say the crop waits.
3. Go out the east gate to the field. Stand in front of your first plot and press the context button. Till it. Do the same for the second.
4. Plant **turnip** in the first plot and **potato** in the second. Water the first. **Do not water the second.**
   Expect: each plot's sheet says what it holds and its stage ("just planted"). The watered plot shows "Watered". The dry one shows "Dry. It grows at half speed." The can shows waterings left.
5. Write down the real time and each plot's stage.

### D1.2 The inn room

1. Go to the inn. East of the yard fence there is a dark arch. Walk into it.
   Expect: the screen changes to a small wooden room, 4 by 4 tiles, with a straw bed and a small chest. The camera does not wobble and nothing from outside is drawn in the room.
2. Open the Bag (B). Expect: "Your room at the inn" at the top, with the bed and the chest listed under "Standing here".
3. Walk to the bed and press the context button. Expect: you sleep and get Rested, as the bedroll in the old inn yard used to. The old bed in the yard is gone.
4. Open the chest. Expect: it is your storage, with the same items as any other storage chest.
5. Visit Pell at the carpentry. Choose "Do you have furniture for sale?". Buy one rug and one stool.
6. Go back up. In the Bag, under "Pieces in your bag", press **Place** on the rug, then on the stool. Use the arrows to move them and **Turn** on the stool.
   Expect: a piece goes on the first free spot. A piece will not go on the door tile or the tile in front of it, off the floor, or on another piece, and a toast says why. The rug lies under the stool if you put the stool on it. **Store** puts a piece back in the bag.
7. Leave by the door in the bottom wall. Expect: you land beside the arch in Hearthford and the world is as you left it.

Close the game now. Do not water the second plot.

## Day 2: coming back (about 15 minutes)

Come back **at least 8 hours after day 1**. Sleep, work, anything. Note the real time you open the game.

### D2.1 Offline growth

1. Open the game and go to the field.
2. For each plot, read its sheet.
   Expect: the **watered turnip** (1 day, 48 minutes) is **ripe**. The **dry potato** (2 days at half speed, about 192 minutes) is also **ripe** after 8 hours. If you came back earlier than that, work out what it should be from the figures in section 0 and compare. A plot that is a stage behind or ahead of the clock is a finding. Write down the real minutes since you planted and the stage.
3. Check the lease on each sheet. Expect: "Leased for N more days", and N is the lease length minus the days since you leased.
4. Open the Menu. Expect: nothing was lost or sold while you were away.

### D2.2 Harvest and cook

1. Harvest both plots. Expect: crops go into the bag, and some are Fine quality now and then. Water the plots and plant again (turnip in one, a crop of your choice in the other).
2. Take the crops to the inn kitchen (the oven in the inn yard) or a camp pot, and **cook three different dishes** that use what you grew. Cooking recipes are in the Chronicle under Recipes once known. Hesper, the cook, teaches some.
   Expect: each dish uses the crop, and the recipe page shows which dishes you know. A dish that tastes of nothing you grew is a finding.
3. Eat one. Expect: a Fed buff for its length.

### D2.3 Fish at three waters

1. **The river bank** east of Hearthford (the four spots by the river). Cast with the context button. Wait for the bite (a toast says "A bite! Tap now."). Tap, then **hold** anywhere on the screen to reel: the marker rises while you hold and sinks when you let go. Keep it inside the gold band until the bar under it is full.
   Expect: one thumb is enough. A fish that gets away costs nothing but a minnow if you had one on the hook. You can recast at once. Land at least two fish.
2. **Reedmouth** (the jetty and the reed bank). Land one fish at the jetty (estuary) and one on the reed bank (marsh, quieter by day).
3. **Millbrook pond** (the shore of the lake, east). Land one fish.
4. Open the Chronicle. Expect: a "Fish records" section with the biggest of each kind and where it came from.
   Expect for all three: the fish differ between waters, the time of day changes what bites, and the fight is calm: something you can do while talking, not a test.

Leave the game open or closed as you like. You will be back on day 3.

## Day 3: the second harvest (about 15 minutes)

Come back **a day after day 2**.

### D3.1 The second round

1. Go to the field. Expect: both second crops are ripe (the turnip needs 48 minutes watered; the other as its table says). Harvest them. Check the soil line on each sheet. Expect: it changes with rotation and fallow, and a rich plot is a little better.
2. Cook one more dish, fish once more, and sleep in the room.
3. Add pieces to the room until the floor feels like yours. Expect: no piece vanishes, and the room is the same after you close the game and open it again.

### D3.2 Lease and loss

1. Check the lease on a plot. If one is close to running out, let it. Expect: "The lease has run out. Nothing grows until it is paid. Nothing is taken." and the crop is still there when you pay again.
2. Reload the page. Expect: every plot, crop, piece of furniture and record is as it was.

## Questions to answer in the verdict

Answer each in a line.

1. Did you want to go back to the field on day 2? What pulled you back, or what would have?
2. Did the field's stages match the clock? Was there a point where you did not know when to return?
3. Was waiting a day for a harvest fine, a chore, or a reason to play something else?
4. Was cooking worth the walk, or did you skip it?
5. Did fishing feel calm? Was the reel too easy, too hard, or about right? Was it too long to wait for a bite?
6. Did you care about the room? Did the furniture feel like yours?
7. Was there a point where you were told something or had to guess something that the game should have said? (The field's sheet has no "ready in" time; say whether you missed it.)
8. Anything lost, confusing, slow or wrong.

## Verdict

Record, for the planning agent: the real times of each session, the stage of each plot on day 2, the answers above, and one of:

- **pass** (wave C starts);
- **adjust** (wave C starts, with the tickets you list);
- **rework** (change design/05 and design/13 before wave C).

## Dev shortcuts (you may use them, and must not need them)

All work in the dev build only. They are absent from production builds, and a build test holds that.

- `?tick=N` starts the world clock N ticks later. There are 30 ticks a second, so one in-game day (48 minutes) is 86,400 ticks. Use it to test growth without waiting, then check it against the table in section 0.
- `?time=dawn|day|dusk|night` freezes the time of day. `?weather=rain|storm|clear` sets the weather (rain waters the field and brings the tench; a storm brings the sea bass).
- `?kit=dev` gives gear and coin. `?at=x,y` starts at a tile. The room floor is tiles 355 to 358 by 483 to 486; the stair house door is at 183,214 and the way in is 183,215.
- `__pow.stageField()` (dev overlay, Backquote) leases and plants the whole field at mixed stages. `__pow.furnishRoom(true)` fills the room with all twelve pieces, `furnishRoom(false)` empties it.
- Add `&nosave=1` to start without saving.

## Findings to carry in

- The plot sheet shows a stage name but no "ready in" time. The checklist uses the crop table and the clock instead. If you missed a time on the sheet, say so in the verdict, and the planning agent will decide whether to add one.

## Recorded verdict (2026-11-30)

**Adjust.** The owner played the field, the kitchen, fishing and the inn room on a phone. Farming drew no further comment. The first notes and the fixes made from them are in `docs/proposals/g6a-playtest-1.md`; the answers to its design queries are D32 in the master plan and wave D in `docs/tickets/M6-second-life.md` (POW-M6-24 to 32). Wave C starts.
