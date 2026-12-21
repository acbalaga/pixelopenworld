# Saltreach design queries: owner decisions

**Written by:** an executor session, 2026-12-21, from the owner's answers to the open Design Queries in PRs #266 and #267 (POW-M8-04 to POW-M8-06).
**Audience:** the planning agent (doc notes and new tickets), then the executors who pick up the work below. Nothing in `docs/design/` or `docs/tech/` was changed.

## 1. Decisions that change behavior

| Query                   | Decision                                                                                                                                                                                                                      | Where it lands                                                                        |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Tool gates on nodes     | Rock and ore nodes need a pick (`needsTool`), as trees need an axe. Ash trees need an iron axe or better (tier gate, not just "any axe").                                                                                     | New small ticket. Needs a tool-tier rule on `needsTool` (a minimum tier), with tests. |
| First pick              | New players do not start with tools; the Hearthford smith sells them. With the pick gate, the smith's first request rewards a copper pick so a fresh player is not blocked on coin. Check the first-hour pacing ledger holds. | Same ticket as the tool gates.                                                        |
| Summer stall            | The summer festival gets its own sea-themed goods (six to eight: a boat pennant, sailcloth dye, a derby rod charm, a sea furniture piece and similar). The shared 30-per-fair token cap stays.                                | New small ticket (content, sprites, stall stock).                                     |
| r10 (Saltreach request) | Build the real check: net trade profit over 7 days. One new ledger counter. Replaces "two haggles and ten salt".                                                                                                              | New small ticket. Save bump if the counter lives in state.                            |
| r25 (Saltreach request) | Build the real check: a Performance emote on the pier at dusk. Replaces "standing at dusk with Performance 30".                                                                                                               | Same ticket as r10.                                                                   |
| Empty land chunks       | The 47 Saltreach land chunks on `pendingDiscoverables` get gather node clusters, placed once POW-M8-09 Part A's tier 3 materials exist, so the new materials have sources there.                                              | After POW-M8-09 Part A. Can ride with Part A's "every input has a source" check.      |
| Mini-dungeon stand-ins  | Swap the tide gates for the designed swim sections (swimming shipped in POW-M8-05 Part A). Bells (for ledger codes) and vents (for brine pools) stay.                                                                         | New small ticket.                                                                     |
| Whisperwood Singulars   | Author Whisperwood's three Singulars now, using the vocabulary Saltreach added (tide predicate, stand-on-fixture event).                                                                                                      | New small ticket, can run beside POW-M8-09.                                           |
| Brinefield plots        | A second farm site is allowed. Leasing Brinefield's six plots goes in with POW-M8-10, where `state.region` and the save already change shape.                                                                                 | Add to POW-M8-10 scope (planning agent).                                              |

## 2. Decisions that keep what shipped

| Query                | Decision                                                                                                                                                                    |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creature count       | Saltreach has 17 counting the Jellyfloat, which spawns in the tide-flat shallows as a sea creature. No code change. The region doc should say the Jellyfloat counts as sea. |
| Traveler buy orders  | Stay seeded by save and day. The 12% premium and the 3 to 7 order count stay as starting numbers and move to the M12 balance pass.                                          |
| Port Brine buildings | Facades stay, with guild posts and the plaque outside the doors. The five shopkeepers and the regional price of 110 stand. Revisit only if the playtest flags them.         |

## 3. Not yet asked

Left in the PR bodies, lower stakes: the quay stock pools, the six new origins' wake subsets, Thread t1's maiden-run flag and missing Perrin stage, t5's verse stones as Thread fixtures, the Singular details (lowest-tide stair, trinket-only gull reward, plain-item cave chart), the Captain's door taking any fish pie, Twins' cove at Cartography 30 only, and the old floor's Bartering 50 vigil.
