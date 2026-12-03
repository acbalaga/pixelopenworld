# Frame budget, the harvest fair at the evening peak

Headless Chromium, 360 x 800, CPU throttled 4x as a proxy for a mid-range phone. Year 1 harvest fair, evening, the square dressed (stall, stage, bunting), crowd pulled toward the hub.

| | Fair square, evening |
| --- | --- |
| Traveler entities | 22 |
| fps | 33 |
| frame ms (p95) | 30.5 (44.1) |
| render ms | 13.13 |
| sim tick ms (max) | 3.08 (8) |

Budgets (tech/04): 60 fps in a busy hub, never below 45; render under 8 ms; tick under 6 ms average, 12 ms worst. A proxy, not the reference device.

Control: the same square, same throttle and crowd, on an ordinary day (no fair): fps 29, frame 35 ms (p95 48.5), render 15.2 ms, tick 3.6 ms (max 14.4). The fair day costs no more than the plain square. Both runs are slower than the M6-21 hall figures because the open square draws far more terrain and buildings under a 4x throttle in a shared container; the fair's own dressing adds 8 static fixtures.
