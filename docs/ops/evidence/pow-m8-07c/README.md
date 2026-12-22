# Evidence, POW-M8-07 part C: Underground

Phone screenshots (360 x 640 at 2x) from `tests/e2e/ironvaleMines.spec.ts` with `POW_EVIDENCE=1`.

- `headframe-<shaft>.png`: the six claimable shafts from above, each with its ladder and claim sign.
- `claim-sign.png`: a claim sign read. Claims are POW-M8-08.
- `level-1-lit.png`, `level-2-landing.png`, `level-2-dark.png`, `level-3-landing.png`,
  `level-3-dark.png`: Copperbottom shaft 2, level by level. The first level is lit, a room someone
  comes down into has a lamp, and the side galleries are dark.
- `old-works-level-3.png`: the old works' lowest gallery.
- `lift-top.png`, `lift-bottom.png`: before and after a ride on Copperbottom shaft 1's lift.
- `ladder-top.png`, `ladder-bottom.png`: before and after a climb down its ladder.
- `map-level-1.png`, `map-level-2.png`: the mine map on each level. Only rooms entered are drawn.

The rules (both ways on every ladder and lift, light, the resumed save, the map's sheets, the bake
check and its failing cases) are in `tests/unit/ironvaleMines.test.ts`.
