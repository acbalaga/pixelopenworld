<p align="center">
  <img src="docs/readme/title.png" alt="The Pixel Open World title screen: a character in front of a stone gate at dusk, with a sunlit valley on the other side and the game's name on a hanging wooden sign" width="320">
</p>

<h1 align="center">Pixel Open World</h1>

<p align="center">
  <b>A pixel RPG that pretends to be an MMO.</b><br>
  Runs in the browser, made for a phone held in one hand, and plays offline.
</p>

<p align="center">
  <a href="https://github.com/acbalaga/pixelopenworld/actions/workflows/ci.yml"><img src="https://github.com/acbalaga/pixelopenworld/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <img src="https://img.shields.io/badge/status-playtest-orange" alt="Status: playtest">
  <img src="https://img.shields.io/badge/runtime%20dependencies-0-brightgreen" alt="Zero runtime dependencies">
  <img src="https://img.shields.io/badge/ads%20%C2%B7%20accounts%20%C2%B7%20analytics-none-blue" alt="No ads, accounts or analytics">
</p>

---

You log in and the square is busy. Somebody is selling bread, two people are arguing in chat, and a party is leaving for the woods without you. They keep their own hours, and they go on with their evening after you log out. None of them are real people. It is a single-player game.

Nobody hands you a class or a main quest. You can fight, or you can spend a month as the best cook in Hearthford. What you do is what you get good at, and the world starts to treat you accordingly.

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/readme/town.png" alt="Hearthford's square by day, with Travelers around the fountain, the well and the bread stall"></td>
    <td align="center" width="25%"><img src="docs/readme/character.png" alt="Creating a character: a preview on top, hairstyles and hair colors as pictures below, and tabs for body, face, hair, clothes and origin"></td>
    <td align="center" width="25%"><img src="docs/readme/woods.png" alt="A clearing in Whisperwood, with a dirt road above it and a woodcutter's platform below"></td>
    <td align="center" width="25%"><img src="docs/readme/night.png" alt="Hearthford at night, with Travelers out on a street lit by the windows"></td>
  </tr>
  <tr>
    <td align="center"><sub>Hearthford's square, any afternoon</sub></td>
    <td align="center"><sub>Pick a face, a past and a name</sub></td>
    <td align="center"><sub>Whisperwood, past the first region</sub></td>
    <td align="center"><sub>Travelers keep their own hours</sub></td>
  </tr>
</table>

<p align="center"><sub>Drawn by the game's own code from the current development build, phone portrait.</sub></p>

## What is in it

- **A continent to walk:** eight lands, from the meadows around Hearthford to the mountains and the old capital, with what lies under them, and open country past the edge of the map that has no end.
- **36 skills and no classes.** A skill wakes up the first time you use it and grows with use. Cooking, mapmaking, fishing, taming and trading are full careers, with their own trials and their own people who care.
- **240 Travelers** who keep schedules, form parties and guilds, trade on a market that moves without you, climb the rankings, and write to you if you get on.
- **A life outside of fighting:** crops, animals, a house and a homestead, festivals, friendships, and hired hands who carry on while the game is closed.
- **More than one way past most gates.** If you can't beat what guards the door, there is often a cliff, a boat, a song or a conversation.
- **Something under the surface.** The game never brings it up. You can finish a long, full game and not notice.

A three minute session gets something done. Seeing everything should take around 180 hours, by our own estimate.

Every sprite, tile, tune and sound is generated from data in this repository. There are no asset packs, no game framework and no runtime dependencies. There are also no ads, purchases, accounts or analytics. Your save stays on your device, encrypted, and you can export it to a file.

> [!WARNING]
> **This repository spoils the game.** It holds the whole design, the answer to its mystery included. `docs/design/08-lore-SPOILERS.md`, `docs/tickets/M10-hidden-layer.md` and `src/content/lore/` give it away outright. `docs/design/17-the-unwritten.md`, the region docs, the dialogue and the tests hint at it or spoil places worth finding. If you mean to play, play first.

## Where it stands

The whole world is built and playable, and it is being playtested. Version 1.0 is next.

| Milestone | What it delivered                                                            | State                            |
| --------- | ---------------------------------------------------------------------------- | -------------------------------- |
| M0 to M2  | Engine, first playable slice, save security                                  | Done                             |
| M3        | Skills, gathering, crafting, combat                                          | Done                             |
| M4, M5    | The first land, Dawnmeadow, and the crowd that lives in it                   | Done                             |
| M6, M7    | Farming, homes, animals, friendships, shops; then hired hands and automation | Done                             |
| M8, M9    | The other seven lands, and what lies under them                              | Done                             |
| M10       | The hidden layer                                                             | Done                             |
| M11       | The country past the edge of the map, outposts, caravans                     | Built, in its playtest (gate 11) |
| M12       | Balance, accessibility, device testing, release                              | Under way                        |

Each milestone is broken into tickets in [docs/tickets/](docs/tickets/README.md).

## Tell us how it went

Notes from people who played are worth more here than code.

| You have                     | Open                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| Notes from a play session    | [Playtest note](../../issues/new?template=playtest_feedback.yml)                                          |
| A bug                        | [Bug report](../../issues/new?template=bug_report.yml)                                                    |
| An idea or a design critique | [Design idea](../../issues/new?template=design_idea.yml), or a thread in [Discussions](../../discussions) |
| A security problem           | [Report it privately](SECURITY.md), not in an issue                                                       |

Code pull requests are not accepted for now. [CONTRIBUTING.md](CONTRIBUTING.md) says why.

## Run it locally

You need Node 22 or newer.

```bash
npm ci
npm run dev
```

`npm run verify` runs the lint, the types, the unit tests, the build and the release checks. `npm run e2e` runs the browser tests, which need Playwright's Chromium (`npx playwright install chromium`).

## How it is built

It is TypeScript on a 2D canvas, with a small Cloudflare Worker that serves the files and tells the time. The game's rules live in `src/sim/`, which never touches the browser, a clock or a random number it was not given. That is what lets the same code settle the time you were away, check a save for made-up numbers, and run thousands of test fights from the command line.

AI coding agents write most of the code, one ticket to a pull request, against a written plan and the rules in [CLAUDE.md](CLAUDE.md). The owner sets the direction, plays every build at its gate, and approves every merge.

| To read about                   | Start with                                                           |
| ------------------------------- | -------------------------------------------------------------------- |
| The plan, and why it is so      | [docs/MASTER_PLAN.md](docs/MASTER_PLAN.md)                           |
| The design                      | [docs/design/](docs/design/), with the warning above in mind         |
| The engine and the save         | [docs/tech/](docs/tech/)                                             |
| What the save can't protect     | [docs/ops/security-review.md](docs/ops/security-review.md)           |
| Working on a ticket as an agent | [CLAUDE.md](CLAUDE.md), then [docs/tickets/](docs/tickets/README.md) |

## License

No license is granted. The source is published so that people can read it and give feedback, and all rights are reserved by the owner. You may not copy, modify, redistribute or host the code, art, data or game content without written permission.

The one thing here that is not ours is the reading font, [Atkinson Hyperlegible](src/assets/fonts/README.md) by the Braille Institute of America, used under the SIL Open Font License.
