# Frame budget, Stamp Square with the Traveler cap reached

Headless Chromium with no GPU, 360 x 640 at 2x, all 30 promoted Travelers (`ENTITY.cap`) standing in the part of the square on screen. Hearthford's square, filled the same way in the same run, is the yardstick. Render is the cost of the render callback over the last 240 frames.

|                 | Stamp Square | Hearthford | Stamp Square, CPU 4x slower | Hearthford, CPU 4x slower |
| --------------- | ------------ | ---------- | --------------------------- | ------------------------- |
| fps             | 60           | 60         | 28                          | 23                        |
| frame ms (p95)  | 16.7 (18.6)  | 16.7 (19)  | 35.5 (49.6)                 | 43.3 (69.7)               |
| render ms (p95) | 4.78 (6.1)   | 5.61 (7.1) | 19.51 (26.8)                | 22.31 (36.6)              |
| sim tick ms     | 2.88         | 2.24       | 4.08                        | 6.97                      |
| draw calls      | 377          | 545        | 377                         | 544                       |
