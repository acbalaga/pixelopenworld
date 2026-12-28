# Frame budget, the Pit hall with a bout and full ledges

Headless Chromium, 360 x 800, CPU throttled 4x as a proxy for a mid-range phone. Two fighters on the floor and sixteen spectators on the ledges, promoted.

|                   | Hall, bout under way |
| ----------------- | -------------------- |
| Traveler entities | 20                   |
| fps               | 55                   |
| frame ms (p95)    | 18.3 (17.8)          |
| render ms         | 4.46                 |
| sim tick ms (max) | 0.77 (9.2)           |

Budgets (tech/04): 60 fps in a busy hub, never below 45; render under 8 ms; tick under 6 ms average, 12 ms worst. A proxy, not the reference device.
