# Quests, lore and the open feel: audit, January 2, 2027

**Asked for by the owner on 2027-01-01:** "Full public-ready audit, deslop, and update of the code, README.md and improvements on: [...] quests (base and secret) - lore - "immersion" of the player to treat the game as they can do anything without the pressures of a story quest and show them the openness."

**Build:** `main` at `3a77e89` (after PR 369). What was built is POW-M12-25. Steps, pay and the save format are unchanged. No story spoilers in this file.

## The short version

- **The quests work. Many of the first ones read flat.** The later four lands are well written. The first four, where every player starts, told a job the way a form does: 161 quests, and now each has its own voice.
- **The world did not notice a player who takes no jobs.** People and Travelers spoke up for a boss, a rank or a finished quest. A tamed animal, a boat, a home, a song, a long fish or a night outdoors got silence. That is the reverse of an open game, and it was the largest find.
- **People you were sent to hear out had nothing to say about it.** In every land.
- **The secret quests and the found texts are the best writing in the game.** Nothing there needed a change.

## How findings are scored

As in the earlier audits: **score = effect x reach**, each 1 to 5. Effect is how much it changes what a player feels or does. Reach is how many players meet it.

## Findings, ranked

| #   | Score    | What a player meets                                                                                                       | Where                            | State                                        |
| --- | -------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------- |
| 1   | 20 (4x5) | The jobs of the first four lands are flat: a need, a thank you, often the same words                                      | 161 quests                       | Built: new words, same steps and pay         |
| 2   | 20 (4x5) | Nobody notices a life with no jobs in it                                                                                  | All lands                        | Built: people, Travelers and Edda            |
| 3   | 15 (5x3) | A job says "hear them out", and the person talks about the weather                                                        | 12 people, every land            | Built: each tells their side                 |
| 4   | 12 (3x4) | Friends thank the player for things they may never have done ("You sat there last night", "You told Dad about the fence") | Dawnmeadow, 11 friends           | Built: rewritten                             |
| 5   | 12 (3x4) | Nothing in the game says that a job can be left, or that selling goods also makes a name                                  | All lands                        | Built: Edda, Travelers, the empty quest log  |
| 6   | 9 (3x3)  | Six lands have no rumors, so Travelers there repeat Dawnmeadow's                                                          | Saltreach to the Crown           | Built: 12 a land, mostly told where they fit |
| 7   | 9 (3x3)  | Two people greet the player with the same line                                                                            | 4 pairs, and 8 shared sayings    | Built: each has their own                    |
| 8   | 6 (2x3)  | Three story quests are called "Fire:" and two "Names:"                                                                    | Ironvale, Frostspine, the desert | Built: Number Nine, Hearth and Forty         |
| 9   | 6 (2x3)  | Two quest texts did not match what the player finds, and one person contradicted themselves                               | Ironvale                         | Built                                        |
| 10  | 6 (3x2)  | Ironvale and the Crown have no request board                                                                              | Ironvale, the Crown              | Open: see below                              |
| 11  | 4 (2x2)  | Near-twin errands: planks, lamp oil, salt, a lullaby                                                                      | Several lands                    | Words differ now. Steps are the same         |
| 12  | 4 (2x2)  | Wren asks 16 quests and Winifred 11, and some people ask one                                                              | Dawnmeadow, Whisperwood          | Open: no harm seen                           |

## For the owner to decide

- **The found notes in Dawnmeadow.** The owner, December 28: "It's all over the place for now and too much information but it was somehow a good way of scattered info, it's just that there's an itch to "solve" the information." Nothing was changed while the testers play. Proposed, in this order:
  1. Keep every note, and let the journal group them by where they were found, so that a pile reads as places.
  2. Let the first hour hold three or four notes, and move the rest a walk further out.
  3. Never show a count of how many are left. A count turns scattered things into a list to finish.
- **A request board for Ironvale and the Crown.** Each of the other lands has one. It needs a spot in town, its own pay, and a check that the jobs fit the land.

## For the other threads

- **Screens:** the seven first hints are all controls. One line about the world would help, such as "Nothing here has to be done. Look about."
- **Screens:** the reply "What is there to do?" is new in a talk with a Traveler. Check that the row of replies still fits a small phone.
- **Mechanics:** 200 coin of sales give 1 Renown. It is now said aloud by Travelers, so it should stay true.

## How it was checked

- `tests/unit/livesAndWords.test.ts`: every job in the first four lands taken, marked and paid; everyone a job sends the player to has words for it; no two jobs, greetings or quiet moments share a line; Travelers remark on eight ways of living, and only on the player's; every land's rumors.
- The full test set, lint, types and the build checks.
- Not tried on a phone. Whether the jokes land is for the players to say.
