# Evidence, POW-M8-07 part B: Anvil Rest and the rail yards

- `town.png`: the town and the yards, baked, at half size.
- `<district>-day.png` and `<district>-night.png`: each district on a phone (360 x 640 at 2x).
- `stamp-square-crowd.png` and `frame-budget.md`: Stamp Square with 30 promoted Travelers.

## Reading the frame numbers

The budget is render under 8 ms a frame at p95 on the reference profile. The container these were
taken in has no GPU, so the browser draws every sprite on the CPU, and it is much slower than the
one that took the earlier evidence. The fully built homestead (`pow-m6-08`, 2.22 ms with the CPU
slowed 4x) takes 13.78 ms here with the same slowdown, and 4.25 ms with none.

- With no slowdown, Stamp Square is inside the budget. That is already harder on this container than
  the earlier phone proxy was.
- With the CPU slowed 4x, it is over 8 ms here, and so is Hearthford, which costs more.

This is a proxy. The check on the reference phone is still to do.
