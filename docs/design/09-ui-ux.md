# 09 UI and UX

## Screen model

Portrait first. The game renders to a low-resolution logical canvas and scales by an integer factor so pixels stay square and sharp.

- Logical width: 180 to 239 px. Scale = the largest integer that keeps logical width at or above 180.
- Logical height: whatever the device gives at that scale (tall phones see more world).
- The canvas uses `image-rendering: pixelated`. Device safe areas (notch, home bar) are respected and never hold controls.

### Portrait layout

```
+--------------------------+
| pools  [notice lane] map |   pools and statuses, clock and weather, minimap toggle
| ticks    (banners)       |   skill ticks under pools, banners and notices under the clock
|                          |
|      [action meter]      |   above the avatar while it works (gather, craft, fish)
|        WORLD VIEW        |   top ~62% of height
|                          |
+--------------------------+
|   [t1][t2]               |
|        [t3][t4]  [ctx]   |   thumb zone, bottom ~38%
|   ( floating stick )     |   world continues underneath, dimmed controls
|  [menu]          [bag]   |
| chat (2 lines)     build |   chat lane in the stick's corner, touches pass through
+--------------------------+   build label dim, opposite corner
```

The world renders full-screen behind the thumb zone. The camera is offset so the avatar sits in the center of the upper region and is never under the thumb.

### Device class and orientation (D35)

The game decides once, at boot, which device it runs on, and lays itself out for that device. The class does not change while the page is open; only the orientation does.

| Class   | How it is told                                                               | Orientation   | Menu                              |
| ------- | ---------------------------------------------------------------------------- | ------------- | --------------------------------- |
| Phone   | Touch is the primary pointer and the screen's short side is under 600 CSS px | Portrait only | Full-height sheet                 |
| Tablet  | Touch is the primary pointer and the short side is 600 CSS px or more        | Any           | Full sheet upright, card sideways |
| Desktop | A fine pointer that hovers is the primary pointer (mouse, trackpad)          | Any           | Centered card                     |

- **Portrait lock on phones.** The game asks the browser for a portrait lock where the browser allows it (an installed app on Android). Where it cannot (iOS Safari, a browser tab), a phone turned sideways shows a full-screen card, "Turn your phone upright to keep playing," with a pixel phone glyph. The world holds behind it exactly as it does when the tab is hidden: the world clock runs on and the gap is settled. Turning back removes the card at once.
- The physical orientation is read from the screen, not the window, so an on-screen keyboard that shortens the window never shows the card.
- The class is published on the page root (`data-device`) so layout rules name a class instead of guessing from a width. `?device=phone|tablet|desktop` overrides it, for testing and for a tablet that wants the phone layout.

### Landscape (tablet and desktop)

World full screen, Classic controls on the sides, chat in the bottom corner on the stick's side, minimap top-right. Desktop adds keyboard, mouse, and gamepad. Menus open as a centered card.

### UI unit

DOM chrome (the Menu, sheets, the title and setup screens) is sized on a UI unit, not on the canvas scale. The canvas scale is about 2 CSS px per logical px on a phone but 4 to 5 on a desktop, which made the Menu's tabs and frames two and a half times too big there. The UI unit is the canvas unit capped between 2 and 3 CSS px (`UI_BALANCE.layout`). HUD pieces that sit on the canvas keep the canvas unit so they line up with it.

## The text rule

This is how "pixel where it reads, something else where it does not" is enforced.

Two text renderers:

| Renderer       | Used for                                                                                                                                                  | How                                                                                                       |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Pixel text** | HUD numbers, button labels, names over heads, damage numbers, short labels up to about 24 characters                                                      | Bitmap font on the canvas. Two sizes: 5x7 and 7x9 glyph cells.                                            |
| **Clear text** | Anything read as sentences: dialogue, chat log, letters, lore fragments, item and technique descriptions, settings, request text, tooltips over two lines | DOM overlay using the system UI font stack, sized in CSS, inside pixel-art frames (9-slice border images) |

Hard rules:

1. Pixel text is used only if its capital height is at least 2.0 mm physical on the current device at the current scale. Below that, the element switches to clear text automatically. The check lives in one function used by every label.
2. More than 24 characters, or more than one line, is always clear text.
3. Clear text respects the OS font size setting and an in-game text scale (80% to 160%). Layouts reflow. Nothing truncates silently.
4. Minimum contrast 4.5:1 for all text against its panel.
5. Numbers that matter in combat (Health, damage) are pixel text with a dark outline, and big.
6. The chat ticker on the HUD is clear text at small size. Chat is read constantly and must be effortless.

Clear text is styled to belong: off-white on dark panel colors from the master palette, pixel frames, pixel icons inline. It is not themed as a different app.

## Touch rules

- Minimum touch target 44 x 44 CSS px. Preferred 48.
- All frequent actions reachable in the lower 40% of the screen in portrait.
- No action requires two simultaneous touches in Flow.
- No hover-only information. Long-press shows details anywhere a desktop user would hover.
- Destructive actions (discard, demolish) need a hold-to-confirm, not a modal.
- The browser's own gestures are suppressed inside the game surface (pull to refresh, text selection, double-tap zoom, context menu). Pinch zoom stays available on clear-text reading panels.

## HUD

Minimal by default. Elements fade when unchanged for a few seconds, return on change.

- Three pool bars, top left. Status icons under them.
- Clock and weather glyph, top center. Tap for calendar, which opens with the date (season, day, year).
- Minimap toggle, top right. Tap for full map.
- Chat lane in the bottom corner on the stick's side (see Message lanes).
- Build label in the opposite bottom corner, dim (alpha 0.45), never interactive.
- Four technique buttons, context button, menu, bag, and the quick slot: one button for a consumable, pinned from the Bag (up to three, a long press steps between them). Spare Hand (Tinkering 75) adds a second button above it for the next one along (R on a keyboard, d-pad right on a pad).
- Target frame (name, health, stagger) when locked.
- Party frames, left edge, when in a party.
- No quest tracker by default. The player can pin one request, which shows as a single line of the asker's own words. A tap on it shows the way on the map, or opens the request's page when there is no way to show here (POW-M8-30).
- **Giver marks.** A person on screen who would give a Trial or request now shows "?" over their head; one waiting for a hand-in the player can make now shows a gold tick. Only over people in view: never on the map, the minimap or the screen edge. A System setting turns them off. ("!" stays the creature-chase mark.)

## Action meter

Every timed step the player performs (gather sweep, craft step, fishing bite, and any later minigame) is an **action meter** (D16).

- **Where.** In the world view, centered above the avatar's head, 6 logical px above the name plate. If that would leave the upper world view (near the top edge, or under the status row) it flips below the avatar's feet. It never enters the thumb zone and never covers the thing being worked.
- **Size.** At least 72 logical px wide and 7 tall for a sweep or rhythm track. A craft step is a small scene of its station, 124 by 40, and the loom and the rune stone use a panel up to 120 px square, anchored the same way, with the avatar still visible beside it. Widths are in `src/content/balance/ui.ts`.
- **Work feedback.** The avatar plays the work animation of the skill (swing, chop, stir, hammer, cast) on each beat. The node or station being worked gets a 1 px highlight outline. A hit lands with a small spark and a sound on the node, not on the meter.
- **Input.** One press anywhere on the game, or the context key, is a hit, judged as the finger lands (owner, 2027-01-01). In a gather, a bite, a held out hand and a song the other buttons keep their own jobs, and a drag still walks off. In a craft step the stick and the buttons rest until it ends, all but the Menu and the Bag. A press over the chat lines is a press too, and opens no chat. The needle of the loom and the rune stone moves as the thumb moves, so the thumb never covers the line.
- **Leaving.** Moving off cancels a gather as today. The meter fades in 150 ms.
- Reduced motion: no spark, no pulse, the marker still moves.

## Message lanes

Every transient message has one lane (D21). Lanes never overlap each other, the action meter, or any button. A lane may sit inside the thumb zone only if it passes touches through to the walk stick and opens on a quick tap (lifted within 300 ms and 10 px, `UI_BALANCE.messages.laneTapMs` and `laneTapPx`). Only touches that reach the game surface count, so a panel or tab bar above it can never open a lane. Today only the chat lane uses this (owner, 2026-11-27). A **System log** keeps every message for review.

| Lane        | Where                                                                                                  | What                                                                                   | Rules                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Floaters    | Over the avatar, pixel text                                                                            | Pickups ("+2 Moss"), XP pips, damage numbers                                           | Up to 40 characters, over as many rows as its column needs, never past the side of the screen. Repeats within 1.5 s merge ("+5 Moss"). Max 3 stacked, 5 rows.                                                                               |
| Skill ticks | Under the pool bars                                                                                    | Skill XP gains                                                                         | As today (M3). Fades when unchanged.                                                                                                                                                                                                        |
| Notices     | Under the clock, clear text                                                                            | Short system news: request updated, item cannot be carried, a Waystone attuned, a hint | Max 2 visible, newest on top. 2.6 s each, longer for longer text (40 ms per character, capped at 6 s). Merges duplicates. Tap to dismiss.                                                                                                   |
| Banners     | Under the clock, wide, one at a time                                                                   | Rank-ups, awakening, a Path earned, a Singular step, a world first                     | Queue, never stack. 3 s. Notices wait while a banner shows.                                                                                                                                                                                 |
| Chat        | Bottom corner on the stick's side (left, right when left-handed), above the swipe-up strip, clear text | Traveler and system chat (M5 adds volume)                                              | 2 lines, newest at the bottom. Drags pass through to the stick. A quick tap opens the chat sheet. Reply and collapse sit above the lines; collapse hides it to a one-glyph unread count. Reply opens the newest line waiting for an answer. |
| Hints       | Notices lane, with a hint glyph                                                                        | First-time contextual hints                                                            | Same lane as notices, never a separate box over the clock.                                                                                                                                                                                  |

The chat sheet opens from the bottom, half height, with channel tabs (World, Local, Party, Guild, Whisper, System). The System tab is the System log: every notice, banner and pickup since login, newest at the bottom.

**Replies by tab.** The reply chips show only the offer for the tab on show, and the answer is posted in that tab: a whisper is answered under Whisper. Offers are kept per Traveler and per channel, so a Local greeting never replaces a whispered friend request. A tab holding a line that waits for a reply has a gold edge and dot, and a screen-reader label that says so (not color alone).

While the Menu, a shop, dialogue or a craft panel is open, floaters and notices pause and queue. Banners queue too. Nothing is lost.

## The Menu

Presented in-fiction as the game's system window (the player is "in a VR game"). Opens with the menu button or a swipe up from the bottom edge. Full-height sheet in portrait with a tab bar at the bottom. Rebuilt in M4 (D21) on a small set of shared parts so every tab behaves the same.

**One structure, two sizes (D35).** Every device sees the same Menu: a slim header, the tab's content, and the tab bar at the bottom.

- **Phone, and a tablet held upright.** The sheet fills the screen inside the safe areas. The header is one 44 px row: the grip in the middle and a square close button (an X glyph, labelled "Close menu") on the right. The word "Menu" is for screen readers only; the open tab's name stands at the left of that row (POW-M8-29). The tab bar sits above the home indicator, never under it. A tablet that turns switches between the two sizes at once (owner, 2026-12-05).
- **Desktop, and a tablet held sideways.** The same sheet as a centered card, at most 40rem wide and 52rem tall (90% of the window when smaller), over a dimmed world. A click outside the card closes it, as Escape does.
- **Tab bar.** Every enabled tab fits in one row with its icon and its full label at any width from 320 CSS px. Labels shrink to fit (down to 10 px) rather than clip; the text setting does not grow them past the cell. The open tab is filled gold, and a 2 px bar marks it for colorblind presets.
- **Icon tabs (POW-M8-31).** A tab with several things in it turns between pages: a strip of 12 px icons, each over one short word, at the top of the tab. The strip takes a second row when it must and never scrolls out of sight. The page is remembered. A dot on a page's tab means something there waits for the player.
- **Icon buttons.** An icon stands alone only where a picture says it by itself (zoom, find me, close, order up and down, delete a note), and it then has a name for screen readers and a tooltip. Every other button keeps its words beside the icon. All of them are at least 44 px.
- Lists inside tabs use the Row part (48 px). Calendar and similar read-outs are compact two-column rows, not one paragraph per line.

| Tab       | Contents                                                                |
| --------- | ----------------------------------------------------------------------- |
| Character | Pages: Gear (avatar, slots and their sheets, pools), Paths              |
| Skills    | The four action buttons, Trials that wait, a page for each family       |
| Bag       | Inventory grid, an icon for each kind with its count, Tidy, quick slots |
| Map       | World map with fog and names; lists: Requests, Places, Waystones, Notes |
| Chronicle | Pages: Requests, Recipes, Creatures, People, Home, Fair, Story          |
| Social    | Pages: Friends, Events, Rankings                                        |
| Routines  | Pages: Workers (who needs you first), Tactics, Patrol                   |
| System    | Pages: Screen, Controls, Sound, Calendar, Save, Account (**Log Out**)   |

Tabs whose system does not exist yet are hidden, not greyed out. The tab bar shows a 16 px icon and a short label for each tab, and a badge dot when something new is inside.

Log Out returns to the login screen. It always works. (It matters to the lore that it does.)

The game does not pause when the Menu is open in the open world (it is an online game in-fiction), except: the game fully pauses when the tab or app loses focus, and the Menu is safe to open in hubs. An accessibility option makes the Menu pause the world.

**Shared parts.** Every tab is built from these, so the look and the touch behavior are learned once:

- **Header.** Tab title at left, one or two tab-level actions at right (sort, filter). Never more than two.
- **Section.** A collapsible group with a title and a count ("Gathering, 3"). Remembers open or closed per player.
- **Row.** Icon, name, one line of state at right (rank, quantity, price). Whole row is the touch target, at least 48 px tall. Tap opens the detail sheet. Long-press shows the same text as a tooltip.
- **Grid cell.** For the bag and storage: icon, quantity corner, quality pip, broken mark. 48 px minimum.
- **Detail sheet.** Slides up over the tab at about 60% height: large icon, name, description in clear text, numbers as a two-column list, and at most three action buttons at the bottom (the primary one on the thumb side). Back or a swipe down closes it.
- **Empty state.** One sentence that says what fills this space and how ("Skills awaken the first time you use them."), never a blank panel.

**Navigation rules.**

- One level of depth below a tab: a detail sheet. No sheet opens another sheet. A confirm is a hold-to-confirm on the button (Touch rules).
- Back (system back, Escape, or swipe down) closes the sheet first, then the Menu.
- The Menu reopens on the last tab and scroll position.
- Gear, technique and loadout changes made in the Menu show at once on the doll and the HUD behind the sheet.

**Character tab layout.** The doll at the center, drawn at 2x, with its gear slots around it (head, body, legs, main, off, two accessories). Under it, the three pools with their numbers, then worn Paths. A tap on a slot opens its sheet with what is worn and what in the bag fits, each compared with it (POW-M8-29).

**What a tab puts first (POW-M8-29).** The thing that needs the player, then the common job, then the rest. A list that grows long gets chips with counts, not a longer scroll. A line in a list says what to do next. A button that cannot act says why, and a change keeps itself, so no tab has a Save button. How a tab is arranged is remembered on the device.

**The map's labels.** Names are drawn on the picture, towns and request places first, and one that would cover another is left out until the player zooms in. A mark opens a card with how far and which way. A place the player is asked to find is never named.

**What the map shows (POW-M8-31).** The open land only. Dungeon rooms, mines and houses stand on ground of their own below it, which stays off the map and the minimap. Whole map is a switch: on, it adds the dungeon areas the player has been in, for reference. Inside a mine or a dungeon the Map shows that place, as far as it has been walked.

**Show on map (POW-M8-31).** It leads to where the next step gets done: the shop, plant, vein, station, creature or door, and back to the asker once there is only the hand-in left. A thing to be searched for gets a dashed circle to look in, never its exact spot. A step that can be done anywhere says so.

**People (POW-M8-30).** The Chronicle's People page lists everyone the player has met, by region, with portrait, work and hearts. A tap opens the person: where they are now, what they do for the player, and Show on map. Nobody is listed, counted or hinted at before they are met.

**Skills tab layout.** The four action buttons in use at the top, as the HUD shows them. A tap on one lists the known techniques, those usable now first.

**Crafting station.** The skill's rank and a close button at the top. Icon tabs under it: Recipes with its count, Try (find a recipe by putting things together), and Repair at the anvil. The tinker bench has Trinkets beside Recipes and Break down: every accessory is made there, where gear is taken apart (POW-M12-20, owner 2027-01-01). Seven recipes or more get Show and Sort. Each recipe says what it needs, its tier and how many can be made, and opens in place: what it is, how it compares with what is worn, the odds with a flawless hand, and for an enchant the pieces it can go on. The foot never scrolls away: the step in one line, how many, Max, and Craft in gold. After crafting the panel comes back as it was, with what was made and how the hand did.

**Skills tab layout.** Awakened skills only, by family, each family a section. A row shows name, rank name and a progress bar. The detail sheet shows the XP to next point, the Trial hint or progress, and that skill's techniques with their source state ("Known", "Insight 18 of 30", "Someone in Hearthford teaches this"). Assigning a technique to a slot happens from the detail sheet.

## Avatar setup

Presented as the game's own character setup screen (D22). No class, no stats, no starting choice that changes power.

- **Body:** two body types, three heights (short, middle, tall: the sprite is 1 px shorter or taller in the legs).
- **Face:** eight eye shapes, six brow shapes, five mouths, face marks (none, freckles, a scar, a birthmark, war paint), each mark with its own color.
- **Skin:** six tones.
- **Hair:** twelve styles, eleven colors, an optional second color for tips or streaks. Facial hair: none, stubble, short, full.
- **Clothes:** the starting rags are fixed, but their two colors are chosen. Those two colors are remembered as the character's "own" colors and offered as the default dye on crafted gear.
- **Accessory:** none, headband, scarf, earring, eyepatch, flower.
- **Origin (optional):** a short line of flavor with a pixel vignette. Each origin draws its wake point from a subset of the eight, and sets the first contextual line on waking. "Unremembered" is the default and draws from all eight. Origins give no item, stat, XP, technique or reputation. There are twelve: Unremembered, Farmhand, Road-weary, Hunter's ward, River-found, Pilgrim's child, Fog-born, Lamp-minder, Dockhand's kin, Tinker's foundling, Herb-wife's charge and Far-shore born. All of them wake in Dawnmeadow, and the screen says so. The vignette is a picture of where the character comes from.
- **Randomize** button re-rolls every look option at once. Each group also has its own small dice.
- The preview turns with a drag and shows the avatar in the chosen origin's own place.
- **Layout (POW-M12-07C).** The preview is always on top, with Randomize on it. Under it is one page of choices at a time: Body, Face, Hair, Clothes, Origin. The tabs, the handle and Enter the world are at the bottom, under a thumb, on every page. A choice of shape is a small picture of this very character with it, a choice of color is that color's light, middle and dark, and an origin is a card with its place on it. Each has a name for screen readers, and the chosen one has a tick as well as a frame. The keyboard opens only when the handle is tapped. A wide window puts the preview and the handle on the left and the choices on the right. The inn mirror uses the same pages without Origin.

Everything here is cosmetic and is changeable later at a mirror in the inn (M6 adds a barber and a tailor for paid changes; until then the mirror is free).

## Dialogue

Clear text in a bottom sheet with the speaker's pixel portrait. Tap to advance, choices as large buttons. A log of the conversation is scrollable. Travelers' lines look like chat messages, NPCs' lines look like speech. That difference is deliberate.

## Feedback

- Every tap answers within 100 ms (visual, plus haptic where supported).
- Hit pause (2 to 4 frames) and a small screen shake on heavy hits. Both scale down with the reduced-motion setting.
- Skill gains show as a small unobtrusive tick near the pool bars. Rank-ups and awakenings get a banner. Lanes are in Message lanes.
- Rare discoveries get a distinct chime and a Chronicle badge on the menu button.

## Save status

A small glyph in the System tab and on the login screen shows trust state: Intact or Flagged. See tech/02. An export reminder appears after every 5 hours of play since the last export, dismissible.

## Accessibility

- Text scale, HUD scale, button size and opacity, left-handed mirror. The mirror moves the stick and the chat lane to the right and the build label to the left.
- Colorblind-safe: no information by color alone. Status, rarity, and element all have shapes or glyphs. Three palette presets tested for protan, deutan, tritan.
- Reduced motion (no shake, no flashes, gentler transitions). Honors the OS setting on first run.
- Flash limit: no full-screen flashes above 3 per second, ever.
- Hold-versus-toggle options for sprint, block, and aim.
- Assist options from 04-combat. Tactics assist as an input alternative.
- Captions for meaningful sounds (off-screen telegraph cues appear as edge indicators).
- All Menu and dialogue UI is DOM, so it is screen-reader navigable with proper roles and labels. The action world is not, and this is documented in Help.
- Volume sliders for music, effects, and UI, and for ambience once there is some. Game is fully playable muted.

## Startup

The page paints a splash from its own HTML and stylesheet before any game code arrives (POW-M6-38). It stays until the title is drawn, then fades out in 200 ms (none with reduced motion).

- **What it shows.** The stone gate with the daylight world inside it, on the evening sky, and a wood-framed bar of ten cells that light up warm (POW-M12-07C). No text in the shell (D34). The light in the gate moves between two still pictures, slowly enough to keep with reduced motion. The gate is drawn once in `src/content/sprites/ui/gate.ts`, and `npm run splash` writes it into the page. It stands exactly where the title's gate will be, so the title appears round it. The bar fills by real stages: game code, saves read, art decoded, region index read, title drawn. A stage that is already done (a repeat visit, served from cache) fills at once. While the game code downloads, the longest wait on a slow line, the bar creeps a cell at a time up to the cell before "code", so it never looks stuck and never claims a stage that has not happened.
- **What loads when.** The shell asks the browser to preload the shared atlas images and the sprite table while the game code downloads. A first visit's title waits for the first land only (POW-M12-11): the other lands come in behind it, and stepping through waits only for the art of where the character stands. The game then reads saves, art and the region index at the same time, not one after another. The region's chunks start downloading at the title, so Continue and Enter find the world ready.
- **Failure.** If the game code cannot be fetched (offline on a first visit), the bar turns red and a reload button with a circular-arrow glyph appears under it (labelled "Reload" for screen readers).

## Title

One character per device, so this is also the character screen (POW-M12-07C).

![Loading, title and setup, before and after](art/front-end-built.png)

- **The scene.** The gate in a clearing at dusk, with its light on the ground. The ground is the kind the character last stood on (meadow, forest, shore, hills, town, indoors), from the game's own tiles. The saved character stands in front of it, or a silhouette when there is none.
- **The card.** Handle, save seal, where they were last seen (the nearest Waystone's name and the region) and time played.
- **One main button.** "Log In as {name}", brass, full width, in the lower part of the screen. A build that is waiting shows above it with Update now.
- **More.** Everything needed once in a while opens in a sheet: Import, Check for updates, the build id, and last, set apart, Delete character, which still asks for a yes and offers an export. Delete is never on the same screen as Log In. With no character, Import stays on the title, because a new phone is when it is needed.
- **Install (POW-M12-11).** A button beside More while the game is not installed and the browser offers a way. Where there is an install window it opens it. On an iPhone or iPad it opens the three steps, and says that the installed game keeps its own save: with a character it offers Export, without one it says to install first.
- **Downloads.** One line with a thin bar under the buttons while a new version or the other lands are on their way. It never blocks Log In, and goes when it is done.
- **Stepping through.** The character walks up the steps, the gate fills with light, and the world opens. Any tap skips it.

## Onboarding

No tutorial mode. Contextual hints: one line, appears the first time an action becomes possible, dismissed by doing it. A Help section in System lists everything hints would have said. Hints never appear for hidden-layer content.

## Art direction for UI

- Master palette of 32 colors (defined in tech/03). UI uses a 6 color subset.
- Panels are 9-slice pixel frames with 2 px borders at logical scale.
- Icons are 12x12 or 16x16 pixel art. Every icon has a text label reachable by long-press.
- Fantasy game UI with a hint of "system window": thin, clean, slightly luminous. It should read as a game inside the fiction.
