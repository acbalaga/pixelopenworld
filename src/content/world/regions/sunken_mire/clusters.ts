import { divesIn } from '../../dives';
import { LOWLIGHT_FISHING } from '../../stamps/sunkenMire';
import type { Placement } from '../types';

/**
 * Sunken Mire's gathering clusters, fishing spots and dive holes (POW-M9-02), in region tiles. Every
 * land chunk with no camp, stone or landmark of its own holds at least one cluster, so there is
 * something to find in each. Kinds follow the land: reeds and cotton in the shallows, bog oak and
 * moonwort under the alders, peat and iron in the west, tar in the still marsh.
 */
const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });
/** Lowlight's corner, which its jetty's spots are counted from (`AT.lowlight` in the spec). */
const LOWLIGHT = { x: 258, y: 226 } as const;

export const SUNKEN_MIRE_CLUSTERS: readonly Placement[] = [
  at('node.bog_iron_bed', 180, 16),
  at('node.bog_iron_bed', 182, 17),
  at('node.bog_iron_bed', 179, 18),

  at('node.reed_bed', 171, 17),
  at('node.reed_bed', 173, 18),
  at('node.reed_bed', 170, 19),

  at('node.bog_iron_bed', 40, 36),
  at('node.bog_iron_bed', 42, 37),
  at('node.bog_iron_bed', 39, 38),

  at('node.peat_cutting', 59, 37),
  at('node.peat_cutting', 61, 38),
  at('node.peat_cutting', 58, 39),

  at('node.tar_pool', 68, 42),
  at('node.tar_pool', 70, 43),
  at('node.tar_pool', 67, 44),

  at('node.bog_iron_bed', 69, 55),
  at('node.bog_iron_bed', 71, 56),
  at('node.bog_iron_bed', 68, 57),

  at('node.peat_cutting', 116, 36),
  at('node.peat_cutting', 118, 37),
  at('node.peat_cutting', 115, 38),

  at('node.bog_iron_bed', 132, 40),
  at('node.bog_iron_bed', 134, 41),
  at('node.bog_iron_bed', 131, 42),

  at('node.reed_bed', 149, 47),
  at('node.reed_bed', 151, 48),
  at('node.reed_bed', 148, 49),

  at('node.bog_oak', 185, 51),
  at('node.bog_oak', 187, 52),
  at('node.bog_oak', 184, 53),

  at('node.bog_iron_bed', 182, 58),
  at('node.bog_iron_bed', 184, 59),
  at('node.bog_iron_bed', 181, 60),

  at('node.reed_bed', 200, 43),
  at('node.reed_bed', 202, 44),
  at('node.reed_bed', 199, 45),

  at('node.moonwort', 240, 53),
  at('node.moonwort', 242, 54),
  at('node.moonwort', 239, 55),

  at('node.cloudberry_patch', 282, 52),
  at('node.cloudberry_patch', 284, 53),
  at('node.cloudberry_patch', 281, 54),

  at('node.bog_iron_bed', 37, 74),
  at('node.bog_iron_bed', 39, 75),
  at('node.bog_iron_bed', 36, 76),

  at('node.peat_cutting', 57, 85),
  at('node.peat_cutting', 59, 86),
  at('node.peat_cutting', 56, 87),

  at('node.bog_iron_bed', 73, 90),
  at('node.bog_iron_bed', 75, 91),
  at('node.bog_iron_bed', 72, 92),

  at('node.tar_pool', 84, 90),
  at('node.tar_pool', 86, 91),
  at('node.tar_pool', 83, 92),

  at('node.tar_pool', 102, 91),
  at('node.tar_pool', 104, 92),
  at('node.tar_pool', 101, 93),

  at('node.bog_iron_bed', 117, 91),
  at('node.bog_iron_bed', 119, 92),
  at('node.bog_iron_bed', 116, 93),

  at('node.bog_iron_bed', 136, 81),
  at('node.bog_iron_bed', 138, 82),
  at('node.bog_iron_bed', 135, 83),

  at('node.reed_bed', 132, 72),
  at('node.reed_bed', 134, 73),
  at('node.reed_bed', 131, 74),

  at('node.bog_oak', 166, 69),
  at('node.bog_oak', 168, 70),
  at('node.bog_oak', 165, 71),

  at('node.bog_iron_bed', 168, 87),
  at('node.bog_iron_bed', 170, 88),
  at('node.bog_iron_bed', 167, 89),

  at('node.reed_bed', 209, 88),
  at('node.reed_bed', 211, 89),
  at('node.reed_bed', 208, 90),

  at('node.bog_oak', 198, 91),
  at('node.bog_oak', 200, 92),
  at('node.bog_oak', 197, 93),

  at('node.bog_oak', 241, 83),
  at('node.bog_oak', 243, 84),
  at('node.bog_oak', 240, 85),

  at('node.cloudberry_patch', 240, 72),
  at('node.cloudberry_patch', 242, 73),
  at('node.cloudberry_patch', 239, 74),

  at('node.reed_bed', 282, 69),
  at('node.reed_bed', 284, 70),
  at('node.reed_bed', 281, 71),

  at('node.moonwort', 299, 73),
  at('node.moonwort', 301, 74),
  at('node.moonwort', 298, 75),

  at('node.bog_oak', 315, 75),
  at('node.bog_oak', 317, 76),
  at('node.bog_oak', 314, 77),

  at('node.reed_bed', 326, 69),
  at('node.reed_bed', 328, 70),
  at('node.reed_bed', 325, 71),

  at('node.peat_cutting', 53, 122),
  at('node.peat_cutting', 55, 123),
  at('node.peat_cutting', 52, 124),

  at('node.tar_pool', 38, 123),
  at('node.tar_pool', 40, 124),
  at('node.tar_pool', 37, 125),

  at('node.bog_iron_bed', 90, 118),
  at('node.bog_iron_bed', 92, 119),
  at('node.bog_iron_bed', 89, 120),

  at('node.peat_cutting', 69, 107),
  at('node.peat_cutting', 71, 108),
  at('node.peat_cutting', 68, 109),

  at('node.tar_pool', 112, 120),
  at('node.tar_pool', 114, 121),
  at('node.tar_pool', 111, 122),

  at('node.bog_iron_bed', 115, 113),
  at('node.bog_iron_bed', 117, 114),
  at('node.bog_iron_bed', 114, 115),

  at('node.cloudberry_patch', 144, 103),
  at('node.cloudberry_patch', 146, 104),
  at('node.cloudberry_patch', 143, 105),

  at('node.reed_bed', 155, 123),
  at('node.reed_bed', 157, 124),
  at('node.reed_bed', 154, 125),

  at('node.bog_oak', 168, 122),
  at('node.bog_oak', 170, 123),
  at('node.bog_oak', 167, 124),

  at('node.reed_bed', 197, 122),
  at('node.reed_bed', 199, 123),
  at('node.reed_bed', 196, 124),

  at('node.bog_oak', 199, 101),
  at('node.bog_oak', 201, 102),
  at('node.bog_oak', 198, 103),

  at('node.cloudberry_patch', 230, 107),
  at('node.cloudberry_patch', 232, 108),
  at('node.cloudberry_patch', 229, 109),

  at('node.reed_bed', 230, 122),
  at('node.reed_bed', 232, 123),
  at('node.reed_bed', 229, 124),

  at('node.bog_oak', 262, 105),
  at('node.bog_oak', 264, 106),
  at('node.bog_oak', 261, 107),

  at('node.cloudberry_patch', 279, 101),
  at('node.cloudberry_patch', 281, 102),
  at('node.cloudberry_patch', 278, 103),

  at('node.reed_bed', 300, 122),
  at('node.reed_bed', 302, 123),
  at('node.reed_bed', 299, 124),

  at('node.bog_oak', 310, 118),
  at('node.bog_oak', 312, 119),
  at('node.bog_oak', 309, 120),

  at('node.reed_bed', 327, 119),
  at('node.reed_bed', 329, 120),
  at('node.reed_bed', 326, 121),

  at('node.reed_bed', 358, 100),
  at('node.reed_bed', 360, 101),
  at('node.reed_bed', 357, 102),

  at('node.peat_cutting', 52, 136),
  at('node.peat_cutting', 54, 137),
  at('node.peat_cutting', 51, 138),

  at('node.bog_iron_bed', 43, 149),
  at('node.bog_iron_bed', 45, 150),
  at('node.bog_iron_bed', 42, 151),

  at('node.bog_cotton', 75, 133),
  at('node.bog_cotton', 77, 134),
  at('node.bog_cotton', 74, 135),

  at('node.peat_cutting', 78, 143),
  at('node.peat_cutting', 80, 144),
  at('node.peat_cutting', 77, 145),

  at('node.cloudberry_patch', 100, 135),
  at('node.cloudberry_patch', 102, 136),
  at('node.cloudberry_patch', 99, 137),

  at('node.reed_bed', 109, 134),
  at('node.reed_bed', 111, 135),
  at('node.reed_bed', 108, 136),

  at('node.bog_oak', 248, 146),
  at('node.bog_oak', 250, 147),
  at('node.bog_oak', 247, 148),

  at('node.moonwort', 266, 145),
  at('node.moonwort', 268, 146),
  at('node.moonwort', 265, 147),

  at('node.reed_bed', 297, 141),
  at('node.reed_bed', 299, 142),
  at('node.reed_bed', 296, 143),

  at('node.bog_cotton', 307, 152),
  at('node.bog_cotton', 309, 153),
  at('node.bog_cotton', 306, 154),

  at('node.reed_bed', 327, 142),
  at('node.reed_bed', 329, 143),
  at('node.reed_bed', 326, 144),

  at('node.bog_cotton', 377, 132),
  at('node.bog_cotton', 379, 133),
  at('node.bog_cotton', 376, 134),

  at('node.peat_cutting', 44, 166),
  at('node.peat_cutting', 46, 167),
  at('node.peat_cutting', 43, 168),

  at('node.bog_oak', 39, 187),
  at('node.bog_oak', 41, 188),
  at('node.bog_oak', 38, 189),

  at('node.bog_iron_bed', 88, 170),
  at('node.bog_iron_bed', 90, 171),
  at('node.bog_iron_bed', 87, 172),

  at('node.bog_cotton', 68, 187),
  at('node.bog_cotton', 70, 188),
  at('node.bog_cotton', 67, 189),

  at('node.bog_oak', 104, 167),
  at('node.bog_oak', 106, 168),
  at('node.bog_oak', 103, 169),

  at('node.cloudberry_patch', 247, 182),
  at('node.cloudberry_patch', 249, 183),
  at('node.cloudberry_patch', 246, 184),

  at('node.moonwort', 241, 170),
  at('node.moonwort', 243, 171),
  at('node.moonwort', 240, 172),

  at('node.bog_oak', 280, 174),
  at('node.bog_oak', 282, 175),
  at('node.bog_oak', 279, 176),

  at('node.cloudberry_patch', 261, 165),
  at('node.cloudberry_patch', 263, 166),
  at('node.cloudberry_patch', 260, 167),

  at('node.moonwort', 309, 179),
  at('node.moonwort', 311, 180),
  at('node.moonwort', 308, 181),

  at('node.bog_oak', 295, 173),
  at('node.bog_oak', 297, 174),
  at('node.bog_oak', 294, 175),

  at('node.reed_bed', 341, 168),
  at('node.reed_bed', 343, 169),
  at('node.reed_bed', 340, 170),

  at('node.peat_cutting', 39, 215),
  at('node.peat_cutting', 41, 216),
  at('node.peat_cutting', 38, 217),

  at('node.bog_iron_bed', 50, 196),
  at('node.bog_iron_bed', 52, 197),
  at('node.bog_iron_bed', 49, 198),

  at('node.bog_cotton', 71, 202),
  at('node.bog_cotton', 73, 203),
  at('node.bog_cotton', 70, 204),

  at('node.peat_cutting', 80, 216),
  at('node.peat_cutting', 82, 217),
  at('node.peat_cutting', 79, 218),

  at('node.reed_bed', 101, 203),
  at('node.reed_bed', 103, 204),
  at('node.reed_bed', 100, 205),

  at('node.bog_oak', 121, 198),
  at('node.bog_oak', 123, 199),
  at('node.bog_oak', 120, 200),

  at('node.cloudberry_patch', 228, 204),
  at('node.cloudberry_patch', 230, 205),
  at('node.cloudberry_patch', 227, 206),

  at('node.cloudberry_patch', 281, 196),
  at('node.cloudberry_patch', 283, 197),
  at('node.cloudberry_patch', 280, 198),

  at('node.moonwort', 263, 207),
  at('node.moonwort', 265, 208),
  at('node.moonwort', 262, 209),

  at('node.bog_oak', 304, 219),
  at('node.bog_oak', 306, 220),
  at('node.bog_oak', 303, 221),

  at('node.cloudberry_patch', 311, 203),
  at('node.cloudberry_patch', 313, 204),
  at('node.cloudberry_patch', 310, 205),

  at('node.bog_iron_bed', 46, 250),
  at('node.bog_iron_bed', 48, 251),
  at('node.bog_iron_bed', 45, 252),

  at('node.bog_cotton', 37, 234),
  at('node.bog_cotton', 39, 235),
  at('node.bog_cotton', 36, 236),

  at('node.tar_pool', 84, 246),
  at('node.tar_pool', 86, 247),
  at('node.tar_pool', 83, 248),

  at('node.bog_iron_bed', 70, 240),
  at('node.bog_iron_bed', 72, 241),
  at('node.bog_iron_bed', 69, 242),

  at('node.bog_oak', 118, 251),
  at('node.bog_oak', 120, 252),
  at('node.bog_oak', 117, 253),

  at('node.cloudberry_patch', 111, 233),
  at('node.cloudberry_patch', 113, 234),
  at('node.cloudberry_patch', 110, 235),

  at('node.reed_bed', 148, 242),
  at('node.reed_bed', 150, 243),
  at('node.reed_bed', 147, 244),

  at('node.cloudberry_patch', 166, 246),
  at('node.cloudberry_patch', 168, 247),
  at('node.cloudberry_patch', 165, 248),

  at('node.bog_oak', 206, 250),
  at('node.bog_oak', 208, 251),
  at('node.bog_oak', 205, 252),

  at('node.cloudberry_patch', 218, 247),
  at('node.cloudberry_patch', 220, 248),
  at('node.cloudberry_patch', 217, 249),

  at('node.reed_bed', 228, 246),
  at('node.reed_bed', 230, 247),
  at('node.reed_bed', 227, 248),

  at('node.bog_oak', 230, 228),
  at('node.bog_oak', 232, 229),
  at('node.bog_oak', 229, 230),

  at('node.reed_bed', 257, 225),
  at('node.reed_bed', 259, 226),
  at('node.reed_bed', 256, 227),

  at('node.cloudberry_patch', 306, 233),
  at('node.cloudberry_patch', 308, 234),
  at('node.cloudberry_patch', 305, 235),

  at('node.reed_bed', 299, 228),
  at('node.reed_bed', 301, 229),
  at('node.reed_bed', 298, 230),

  at('node.bog_cotton', 42, 264),
  at('node.bog_cotton', 44, 265),
  at('node.bog_cotton', 41, 266),

  at('node.tar_pool', 57, 269),
  at('node.tar_pool', 59, 270),
  at('node.tar_pool', 56, 271),

  at('node.bog_iron_bed', 73, 274),
  at('node.bog_iron_bed', 75, 275),
  at('node.bog_iron_bed', 72, 276),

  at('node.cloudberry_patch', 82, 280),
  at('node.cloudberry_patch', 84, 281),
  at('node.cloudberry_patch', 81, 282),

  at('node.bog_iron_bed', 102, 260),
  at('node.bog_iron_bed', 104, 261),
  at('node.bog_iron_bed', 101, 262),

  at('node.bog_cotton', 104, 276),
  at('node.bog_cotton', 106, 277),
  at('node.bog_cotton', 103, 278),

  at('node.tar_pool', 135, 271),
  at('node.tar_pool', 137, 272),
  at('node.tar_pool', 134, 273),

  at('node.moonwort', 151, 266),
  at('node.moonwort', 153, 267),
  at('node.moonwort', 150, 268),

  at('node.reed_bed', 183, 262),
  at('node.reed_bed', 185, 263),
  at('node.reed_bed', 182, 264),

  at('node.tar_pool', 168, 268),
  at('node.tar_pool', 170, 269),
  at('node.tar_pool', 167, 270),

  at('node.moonwort', 199, 276),
  at('node.moonwort', 201, 277),
  at('node.moonwort', 198, 278),

  at('node.reed_bed', 199, 263),
  at('node.reed_bed', 201, 264),
  at('node.reed_bed', 198, 265),

  at('node.bog_oak', 248, 262),
  at('node.bog_oak', 250, 263),
  at('node.bog_oak', 247, 264),

  at('node.reed_bed', 268, 263),
  at('node.reed_bed', 270, 264),
  at('node.reed_bed', 267, 265),

  at('node.reed_bed', 311, 258),
  at('node.reed_bed', 313, 259),
  at('node.reed_bed', 310, 260),

  at('node.reed_bed', 341, 267),
  at('node.reed_bed', 343, 268),
  at('node.reed_bed', 340, 269),

  at('node.peat_cutting', 50, 296),
  at('node.peat_cutting', 52, 297),
  at('node.peat_cutting', 49, 298),

  at('node.bog_oak', 58, 308),
  at('node.bog_oak', 60, 309),
  at('node.bog_oak', 57, 310),

  at('node.tar_pool', 91, 303),
  at('node.tar_pool', 93, 304),
  at('node.tar_pool', 90, 305),

  at('node.bog_iron_bed', 68, 296),
  at('node.bog_iron_bed', 70, 297),
  at('node.bog_iron_bed', 67, 298),

  at('node.bog_cotton', 107, 307),
  at('node.bog_cotton', 109, 308),
  at('node.bog_cotton', 106, 309),

  at('node.tar_pool', 121, 296),
  at('node.tar_pool', 123, 297),
  at('node.tar_pool', 120, 298),

  at('node.tar_pool', 155, 296),
  at('node.tar_pool', 157, 297),
  at('node.tar_pool', 154, 298),

  at('node.moonwort', 146, 292),
  at('node.moonwort', 148, 293),
  at('node.moonwort', 145, 294),

  at('node.tar_pool', 177, 312),
  at('node.tar_pool', 179, 313),
  at('node.tar_pool', 176, 314),

  at('node.reed_bed', 179, 292),
  at('node.reed_bed', 181, 293),
  at('node.reed_bed', 178, 294),

  at('node.reed_bed', 218, 292),
  at('node.reed_bed', 220, 293),
  at('node.reed_bed', 217, 294),

  at('node.tar_pool', 201, 306),
  at('node.tar_pool', 203, 307),
  at('node.tar_pool', 200, 308),

  at('node.reed_bed', 225, 314),
  at('node.reed_bed', 227, 315),
  at('node.reed_bed', 224, 316),

  at('node.reed_bed', 264, 292),
  at('node.reed_bed', 266, 293),
  at('node.reed_bed', 263, 294),

  at('node.bog_iron_bed', 46, 325),
  at('node.bog_iron_bed', 48, 326),
  at('node.bog_iron_bed', 45, 327),

  at('node.peat_cutting', 44, 342),
  at('node.peat_cutting', 46, 343),
  at('node.peat_cutting', 43, 344),

  at('node.bog_oak', 75, 327),
  at('node.bog_oak', 77, 328),
  at('node.bog_oak', 74, 329),

  at('node.bog_iron_bed', 68, 346),
  at('node.bog_iron_bed', 70, 347),
  at('node.bog_iron_bed', 67, 348),

  at('node.peat_cutting', 100, 331),
  at('node.peat_cutting', 102, 332),
  at('node.peat_cutting', 99, 333),

  at('node.moonwort', 148, 331),
  at('node.moonwort', 150, 332),
  at('node.moonwort', 147, 333),

  at('node.reed_bed', 135, 339),
  at('node.reed_bed', 137, 340),
  at('node.reed_bed', 134, 341),

  at('node.tar_pool', 179, 327),
  at('node.tar_pool', 181, 328),
  at('node.tar_pool', 178, 329),

  at('node.moonwort', 164, 335),
  at('node.moonwort', 166, 336),
  at('node.moonwort', 163, 337),

  at('node.reed_bed', 213, 329),
  at('node.reed_bed', 215, 330),
  at('node.reed_bed', 212, 331),

  // Fishing: the shallows and channels, then the deep pools.
  at('node.fishing_mire', 349, 79),
  at('node.fishing_mire', 349, 106),
  at('node.fishing_mire', 366, 101),
  at('node.fishing_mire', 240, 150),
  at('node.fishing_mire', 259, 147),
  at('node.fishing_mire', 310, 138),
  at('node.fishing_mire', 337, 140),
  at('node.fishing_mire', 369, 150),
  at('node.fishing_mire', 249, 165),
  at('node.fishing_mire', 262, 181),
  at('node.fishing_mire', 304, 171),
  at('node.fishing_mire', 338, 162),
  at('node.fishing_mire', 280, 204),
  at('node.fishing_mire', 291, 212),
  at('node.fishing_mire', 145, 260),
  at('node.fishing_mire', 175, 259),
  at('node.fishing_mire', 220, 281),
  at('node.fishing_mire', 279, 260),
  at('node.fishing_mire', 306, 266),
  at('node.fishing_mire', 346, 260),
  at('node.fishing_mire', 231, 291),
  at('node.fishing_mire', 279, 292),
  at('node.fishing_mire_deep', 173, 2),
  at('node.fishing_mire_deep', 145, 40),
  at('node.fishing_mire_deep', 164, 58),
  at('node.fishing_mire_deep', 194, 60),
  at('node.fishing_mire_deep', 231, 43),
  at('node.fishing_mire_deep', 156, 91),
  at('node.fishing_mire_deep', 187, 83),
  at('node.fishing_mire_deep', 214, 72),
  at('node.fishing_mire_deep', 251, 76),
  at('node.fishing_mire_deep', 259, 77),
  at('node.fishing_mire_deep', 290, 69),
  at('node.fishing_mire_deep', 121, 266),
  at('node.fishing_mire_deep', 154, 259),
  at('node.fishing_mire_deep', 121, 314),
  // Off Lowlight's jetty, the best water in the region.
  ...LOWLIGHT_FISHING.map(([x, y]) => at('node.fishing_mire', LOWLIGHT.x + x, LOWLIGHT.y + y)),
  // The ways down into the water.
  ...divesIn('sunken_mire'),
];
