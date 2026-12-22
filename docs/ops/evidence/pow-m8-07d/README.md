# POW-M8-07 part D, rails and carts

Phone screenshots (360 x 640 at 2x) from `tests/e2e/ironvaleRails.spec.ts` with `POW_EVIDENCE=1`.

| File                                       | Shows                                                       |
| ------------------------------------------ | ----------------------------------------------------------- |
| `picker-yards_north`, `picker-yards_south` | A station's destination picker                              |
| `under-way-cinderwell`, `-copperbottom`    | A station ride under way, on a throttled network            |
| `arrived-cinderwell`, `-copperbottom`      | Set down on the platform at the end of the ride             |
| `lever-straight`, `lever-branch`           | A junction's lever both ways                                |
| `free-ride-boarded`, `-north`, `-left`     | A free ride from a stop: aboard, rolling, stepped off       |
| `cart-level`, `cart-arch`, `quarry-spur`   | A spur's end in a shaft, its arch below and its mouth above |
| `out-of-the-spur`                          | A cart that climbed out of Copperbottom's shaft             |
| `mine-map-rails`                           | The rails on the mine map                                   |
| `main-junction`, `yard-bend`               | The junction by the mines, and the bend in the yards        |
| `sealed-iron-door`                         | The west line's end                                         |

The two station rides run at 150 ms latency and about 1.6 Mbit/s. Every frame of each ride is checked
for a chunk in view that is not loaded, and none was.
