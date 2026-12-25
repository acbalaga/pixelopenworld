import type { Placement } from '../types';

/**
 * The Crown's gathering spots (POW-M9-08), in region tiles. Every open chunk holds two groups, off the
 * road and clear of what is built. Kinds follow the land: skystone and geodes where it breaks off, flax
 * and pears on the terraces, crownwood and its sap in the wood, white coal and gold wire where the city
 * kept them. After those come the drift's islands and the streets under them, where the fish are too
 * (their waters are placed by their stamps).
 */
const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });

export const CROWN_CLUSTERS: readonly Placement[] = [
  at('node.skystone_vein', 38, 60),
  at('node.skystone_vein', 40, 61),
  at('node.sky_geode', 37, 62),

  at('node.cloudcress', 54, 41),
  at('node.cloudcress', 56, 42),
  at('node.cloudflax', 53, 43),

  at('node.sky_geode', 75, 54),
  at('node.skystone_vein', 77, 55),
  at('node.skystone_vein', 74, 56),

  at('node.skystone_vein', 87, 58),
  at('node.skystone_vein', 89, 59),
  at('node.sky_geode', 86, 60),

  at('node.cloudcress', 113, 42),
  at('node.cloudcress', 115, 43),
  at('node.cloudflax', 112, 44),

  at('node.sky_geode', 104, 55),
  at('node.skystone_vein', 106, 56),
  at('node.skystone_vein', 103, 57),

  at('node.skystone_vein', 292, 48),
  at('node.skystone_vein', 294, 49),
  at('node.sky_geode', 291, 50),

  at('node.cloudcress', 306, 35),
  at('node.cloudcress', 308, 36),
  at('node.cloudflax', 305, 37),

  at('node.sky_geode', 347, 41),
  at('node.skystone_vein', 349, 42),
  at('node.skystone_vein', 346, 43),

  at('node.skystone_vein', 345, 55),
  at('node.skystone_vein', 347, 56),
  at('node.sky_geode', 344, 57),

  at('node.cloudcress', 37, 85),
  at('node.cloudcress', 39, 86),
  at('node.cloudflax', 36, 87),

  at('node.sky_geode', 47, 92),
  at('node.skystone_vein', 49, 93),
  at('node.skystone_vein', 46, 94),

  at('node.skystone_vein', 92, 68),
  at('node.skystone_vein', 94, 69),
  at('node.sky_geode', 91, 70),

  at('node.cloudcress', 79, 74),
  at('node.cloudcress', 81, 75),
  at('node.cloudflax', 78, 76),

  at('node.sky_geode', 120, 90),
  at('node.skystone_vein', 122, 91),
  at('node.skystone_vein', 119, 92),

  at('node.skystone_vein', 112, 78),
  at('node.skystone_vein', 114, 79),
  at('node.sky_geode', 111, 80),

  at('node.cloudcress', 292, 76),
  at('node.cloudcress', 294, 77),
  at('node.cloudflax', 291, 78),

  at('node.sky_geode', 306, 87),
  at('node.skystone_vein', 308, 88),
  at('node.skystone_vein', 305, 89),

  at('node.skystone_vein', 324, 84),
  at('node.skystone_vein', 326, 85),
  at('node.sky_geode', 323, 86),

  at('node.cloudcress', 344, 91),
  at('node.cloudcress', 346, 92),
  at('node.cloudflax', 343, 93),

  at('node.sky_geode', 42, 108),
  at('node.skystone_vein', 44, 109),
  at('node.skystone_vein', 41, 110),

  at('node.skystone_vein', 50, 120),
  at('node.skystone_vein', 52, 121),
  at('node.sky_geode', 49, 122),

  at('node.cloudcress', 75, 111),
  at('node.cloudcress', 77, 112),
  at('node.cloudflax', 74, 113),

  at('node.sky_geode', 71, 123),
  at('node.skystone_vein', 73, 124),
  at('node.skystone_vein', 70, 125),

  at('node.crownwood', 344, 102),
  at('node.crownwood', 346, 103),
  at('node.silver_sap', 343, 104),

  at('node.crown_truffle', 343, 120),
  at('node.crown_truffle', 345, 121),
  at('node.crownwood', 342, 122),

  at('node.cloudflax', 47, 135),
  at('node.cloudflax', 49, 136),
  at('node.cloudflax', 46, 137),

  at('node.sky_pear', 46, 155),
  at('node.sky_pear', 48, 156),
  at('node.cloudcress', 45, 157),

  at('node.cloudcress', 84, 151),
  at('node.cloudflax', 86, 152),
  at('node.sky_pear', 83, 153),

  at('node.cloudflax', 87, 131),
  at('node.cloudflax', 89, 132),
  at('node.cloudflax', 86, 133),

  at('node.sky_pear', 308, 131),
  at('node.cloudflax', 310, 132),
  at('node.sky_pear', 307, 133),

  at('node.crownwood', 294, 152),
  at('node.crown_truffle', 296, 153),
  at('node.crownwood', 293, 154),

  at('node.cloudcress', 348, 137),
  at('node.cloudcress', 350, 138),
  at('node.skystone_vein', 347, 139),

  at('node.sky_pear', 324, 154),
  at('node.cloudflax', 326, 155),
  at('node.sky_pear', 323, 156),

  at('node.sky_pear', 45, 169),
  at('node.sky_pear', 47, 170),
  at('node.cloudcress', 44, 171),

  at('node.cloudcress', 38, 186),
  at('node.cloudflax', 40, 187),
  at('node.sky_pear', 37, 188),

  at('node.cloudflax', 69, 186),
  at('node.cloudflax', 71, 187),
  at('node.cloudflax', 68, 188),

  at('node.sky_pear', 92, 188),
  at('node.sky_pear', 94, 189),
  at('node.cloudcress', 91, 190),

  at('node.cloudcress', 103, 188),
  at('node.cloudflax', 105, 189),
  at('node.sky_pear', 102, 190),

  at('node.cloudflax', 107, 172),
  at('node.cloudflax', 109, 173),
  at('node.cloudflax', 106, 174),

  at('node.crownwood', 311, 184),
  at('node.crown_truffle', 313, 185),
  at('node.crownwood', 310, 186),

  at('node.cloudcress', 314, 163),
  at('node.cloudcress', 316, 164),
  at('node.skystone_vein', 313, 165),

  at('node.silver_sap', 324, 187),
  at('node.crownwood', 326, 188),
  at('node.crownwood', 323, 189),

  at('node.crownwood', 338, 187),
  at('node.crownwood', 340, 188),
  at('node.silver_sap', 337, 189),

  at('node.sky_pear', 37, 196),
  at('node.cloudflax', 39, 197),
  at('node.sky_pear', 36, 198),

  at('node.crownwood', 50, 199),
  at('node.crown_truffle', 52, 200),
  at('node.crownwood', 49, 201),

  at('node.cloudcress', 88, 196),
  at('node.cloudcress', 90, 197),
  at('node.skystone_vein', 87, 198),

  at('node.sky_pear', 87, 217),
  at('node.cloudflax', 89, 218),
  at('node.sky_pear', 86, 219),

  at('node.crownwood', 102, 199),
  at('node.crown_truffle', 104, 200),
  at('node.crownwood', 101, 201),

  at('node.cloudcress', 122, 201),
  at('node.cloudcress', 124, 202),
  at('node.skystone_vein', 121, 203),

  at('node.sky_pear', 133, 203),
  at('node.cloudflax', 135, 204),
  at('node.sky_pear', 132, 205),

  at('node.crownwood', 151, 219),
  at('node.crown_truffle', 153, 220),
  at('node.crownwood', 150, 221),

  at('node.cloudcress', 243, 218),
  at('node.cloudcress', 245, 219),
  at('node.skystone_vein', 242, 220),

  at('node.sky_pear', 246, 206),
  at('node.cloudflax', 248, 207),
  at('node.sky_pear', 245, 208),

  at('node.crownwood', 269, 212),
  at('node.crown_truffle', 271, 213),
  at('node.crownwood', 268, 214),

  at('node.cloudcress', 277, 203),
  at('node.cloudcress', 279, 204),
  at('node.skystone_vein', 276, 205),

  at('node.sky_pear', 291, 199),
  at('node.cloudflax', 293, 200),
  at('node.sky_pear', 290, 201),

  at('node.crownwood', 310, 199),
  at('node.crown_truffle', 312, 200),
  at('node.crownwood', 309, 201),

  at('node.crown_truffle', 339, 207),
  at('node.crown_truffle', 341, 208),
  at('node.crownwood', 338, 209),

  at('node.silver_sap', 326, 195),
  at('node.crownwood', 328, 196),
  at('node.crownwood', 325, 197),

  at('node.sky_pear', 47, 246),
  at('node.sky_pear', 49, 247),
  at('node.cloudcress', 46, 248),

  at('node.cloudcress', 60, 244),
  at('node.cloudflax', 62, 245),
  at('node.sky_pear', 59, 246),

  at('node.cloudflax', 68, 242),
  at('node.cloudflax', 70, 243),
  at('node.cloudflax', 67, 244),

  at('node.sky_pear', 81, 234),
  at('node.sky_pear', 83, 235),
  at('node.cloudcress', 80, 236),

  at('node.cloudcress', 114, 243),
  at('node.cloudcress', 116, 244),
  at('node.skystone_vein', 113, 245),

  at('node.sky_pear', 121, 233),
  at('node.cloudflax', 123, 234),
  at('node.sky_pear', 120, 235),

  at('node.gilt_panel', 138, 250),
  at('node.gilt_panel', 140, 251),
  at('node.white_coal_store', 137, 252),

  at('node.sky_pear', 149, 244),
  at('node.crownwood', 151, 245),
  at('node.crown_truffle', 148, 246),

  at('node.gilt_panel', 252, 240),
  at('node.gilt_panel', 254, 241),
  at('node.white_coal_store', 251, 242),

  at('node.sky_pear', 229, 227),
  at('node.crownwood', 231, 228),
  at('node.crown_truffle', 228, 229),

  at('node.crownwood', 282, 235),
  at('node.crown_truffle', 284, 236),
  at('node.crownwood', 281, 237),

  at('node.cloudcress', 280, 250),
  at('node.cloudcress', 282, 251),
  at('node.skystone_vein', 279, 252),

  at('node.crownwood', 296, 251),
  at('node.crownwood', 298, 252),
  at('node.silver_sap', 295, 253),

  at('node.crown_truffle', 312, 231),
  at('node.crown_truffle', 314, 232),
  at('node.crownwood', 311, 233),

  at('node.silver_sap', 334, 240),
  at('node.crownwood', 336, 241),
  at('node.crownwood', 333, 242),

  at('node.crownwood', 347, 250),
  at('node.crownwood', 349, 251),
  at('node.silver_sap', 346, 252),

  at('node.cloudcress', 60, 267),
  at('node.cloudflax', 62, 268),
  at('node.sky_pear', 59, 269),

  at('node.cloudflax', 53, 280),
  at('node.cloudflax', 55, 281),
  at('node.cloudflax', 52, 282),

  at('node.gilt_panel', 68, 272),
  at('node.white_coal_store', 70, 273),
  at('node.gilt_panel', 67, 274),

  at('node.crownwood', 77, 262),
  at('node.crown_truffle', 79, 263),
  at('node.silver_sap', 76, 264),

  at('node.sky_pear', 119, 274),
  at('node.sky_pear', 121, 275),
  at('node.cloudflax', 118, 276),

  at('node.gilt_panel', 101, 277),
  at('node.white_coal_store', 103, 278),
  at('node.gilt_panel', 100, 279),

  at('node.sky_pear', 155, 267),
  at('node.cloudflax', 157, 268),
  at('node.sky_pear', 154, 269),

  at('node.crownwood', 136, 283),
  at('node.crown_truffle', 138, 284),
  at('node.crownwood', 135, 285),

  at('node.cloudcress', 237, 281),
  at('node.cloudcress', 239, 282),
  at('node.skystone_vein', 236, 283),

  at('node.sky_pear', 241, 267),
  at('node.cloudflax', 243, 268),
  at('node.sky_pear', 240, 269),

  at('node.crownwood', 281, 281),
  at('node.crown_truffle', 283, 282),
  at('node.silver_sap', 280, 283),

  at('node.sky_pear', 261, 265),
  at('node.sky_pear', 263, 266),
  at('node.cloudflax', 260, 267),

  at('node.crown_truffle', 291, 278),
  at('node.crown_truffle', 293, 279),
  at('node.crownwood', 290, 280),

  at('node.silver_sap', 314, 266),
  at('node.crownwood', 316, 267),
  at('node.crownwood', 313, 268),

  at('node.crownwood', 326, 281),
  at('node.crownwood', 328, 282),
  at('node.silver_sap', 325, 283),

  at('node.crown_truffle', 342, 281),
  at('node.crown_truffle', 344, 282),
  at('node.crownwood', 341, 283),

  at('node.gilt_panel', 43, 294),
  at('node.white_coal_store', 45, 295),
  at('node.gilt_panel', 42, 296),

  at('node.crownwood', 36, 311),
  at('node.crown_truffle', 38, 312),
  at('node.silver_sap', 35, 313),

  at('node.sky_pear', 73, 316),
  at('node.sky_pear', 75, 317),
  at('node.cloudflax', 72, 318),

  at('node.gilt_panel', 85, 309),
  at('node.white_coal_store', 87, 310),
  at('node.gilt_panel', 84, 311),

  at('node.crownwood', 106, 310),
  at('node.crown_truffle', 108, 311),
  at('node.silver_sap', 105, 312),

  at('node.sky_pear', 121, 315),
  at('node.sky_pear', 123, 316),
  at('node.cloudflax', 120, 317),

  at('node.crownwood', 155, 313),
  at('node.crown_truffle', 157, 314),
  at('node.crownwood', 154, 315),

  at('node.cloudcress', 140, 309),
  at('node.cloudcress', 142, 310),
  at('node.skystone_vein', 139, 311),

  at('node.sky_pear', 169, 295),
  at('node.cloudflax', 171, 296),
  at('node.sky_pear', 168, 297),

  at('node.crownwood', 183, 291),
  at('node.crown_truffle', 185, 292),
  at('node.crownwood', 182, 293),

  at('node.cloudcress', 214, 291),
  at('node.cloudcress', 216, 292),
  at('node.skystone_vein', 213, 293),

  at('node.sky_pear', 220, 314),
  at('node.cloudflax', 222, 315),
  at('node.sky_pear', 219, 316),

  at('node.crownwood', 252, 305),
  at('node.crown_truffle', 254, 306),
  at('node.crownwood', 251, 307),

  at('node.cloudcress', 251, 292),
  at('node.cloudcress', 253, 293),
  at('node.skystone_vein', 250, 294),

  at('node.gilt_panel', 263, 302),
  at('node.white_coal_store', 265, 303),
  at('node.gilt_panel', 262, 304),

  at('node.crownwood', 284, 296),
  at('node.crown_truffle', 286, 297),
  at('node.silver_sap', 283, 298),

  at('node.sky_pear', 293, 311),
  at('node.sky_pear', 295, 312),
  at('node.cloudflax', 292, 313),

  at('node.gilt_panel', 314, 296),
  at('node.white_coal_store', 316, 297),
  at('node.gilt_panel', 313, 298),

  at('node.silver_sap', 342, 306),
  at('node.crownwood', 344, 307),
  at('node.crownwood', 341, 308),

  at('node.crownwood', 325, 293),
  at('node.crownwood', 327, 294),
  at('node.silver_sap', 324, 295),

  at('node.white_coal_store', 42, 346),
  at('node.white_coal_store', 44, 347),
  at('node.gilt_panel', 41, 348),

  at('node.skystone_vein', 60, 336),
  at('node.skystone_vein', 62, 337),
  at('node.sky_geode', 59, 338),

  at('node.crown_truffle', 73, 348),
  at('node.cloudcress', 75, 349),
  at('node.cloudcress', 72, 350),

  at('node.white_coal_store', 70, 332),
  at('node.white_coal_store', 72, 333),
  at('node.gilt_panel', 69, 334),

  at('node.crownwood', 105, 334),
  at('node.crown_truffle', 107, 335),
  at('node.silver_sap', 104, 336),

  at('node.sky_pear', 124, 337),
  at('node.sky_pear', 126, 338),
  at('node.cloudflax', 123, 339),

  at('node.gilt_panel', 145, 336),
  at('node.white_coal_store', 147, 337),
  at('node.gilt_panel', 144, 338),

  at('node.crownwood', 132, 329),
  at('node.crown_truffle', 134, 330),
  at('node.silver_sap', 131, 331),

  at('node.sky_pear', 163, 333),
  at('node.sky_pear', 165, 334),
  at('node.cloudflax', 162, 335),

  at('node.gilt_panel', 184, 328),
  at('node.white_coal_store', 186, 329),
  at('node.gilt_panel', 183, 330),

  at('node.crownwood', 195, 344),
  at('node.crown_truffle', 197, 345),
  at('node.silver_sap', 194, 346),

  at('node.sky_pear', 197, 331),
  at('node.sky_pear', 199, 332),
  at('node.cloudflax', 196, 333),

  at('node.gilt_panel', 245, 334),
  at('node.white_coal_store', 247, 335),
  at('node.gilt_panel', 244, 336),

  at('node.crownwood', 227, 329),
  at('node.crown_truffle', 229, 330),
  at('node.silver_sap', 226, 331),

  at('node.sky_pear', 265, 337),
  at('node.sky_pear', 267, 338),
  at('node.cloudflax', 264, 339),

  at('node.gilt_panel', 280, 331),
  at('node.white_coal_store', 282, 332),
  at('node.gilt_panel', 279, 333),

  at('node.skystone_vein', 293, 327),
  at('node.skystone_vein', 295, 328),
  at('node.sky_geode', 292, 329),

  at('node.crown_truffle', 315, 348),
  at('node.cloudcress', 317, 349),
  at('node.cloudcress', 314, 350),

  at('node.white_coal_store', 328, 340),
  at('node.white_coal_store', 330, 341),
  at('node.gilt_panel', 327, 342),

  at('node.skystone_vein', 330, 325),
  at('node.skystone_vein', 332, 326),
  at('node.sky_geode', 329, 327),

  at('node.cloudflax', 12, 299),
  at('node.cloudflax', 14, 300),
  at('node.skystone_vein', 20, 309),

  at('node.crownwood', 372, 235),
  at('node.sky_pear', 370, 236),
  at('node.cloudcress', 376, 244),

  at('node.sky_pear', 163, 268),
  at('node.sky_pear', 165, 269),

  at('node.crownwood', 220, 268),
  at('node.crown_truffle', 222, 269),

  at('node.gilt_panel', 185, 136),
  at('node.gilt_panel', 214, 166),
  at('node.gilt_panel', 232, 133),
  at('node.white_coal_store', 206, 148),
  at('node.white_coal_store', 171, 139),
  at('node.sky_pear', 174, 127),
  at('node.sky_pear', 212, 156),
  at('node.silver_sap', 196, 158),
  at('node.crownwood', 230, 117),

  at('node.white_coal_store', 213, 64),
  at('node.white_coal_store', 216, 81),
  at('node.gilt_panel', 210, 76),
  at('node.skystone_vein', 197, 64),

  at('node.skystone_vein', 126, 126),
  at('node.sky_geode', 123, 120),

  at('node.skystone_vein', 159, 91),
  at('node.sky_geode', 160, 86),

  at('node.skystone_vein', 265, 64),
  at('node.sky_geode', 268, 70),

  at('node.skystone_vein', 267, 130),
  at('node.sky_geode', 260, 131),

  at('node.skystone_vein', 147, 169),
  at('node.sky_geode', 152, 166),

  at('node.white_coal_store', 193, 430),
  at('node.white_coal_store', 249, 426),
  at('node.gilt_panel', 138, 456),
  at('node.white_coal_store', 164, 456),
  at('node.gilt_panel', 140, 404),
  at('node.cloudcress', 245, 449),
  at('node.white_coal_store', 211, 452),
  at('node.gilt_panel', 274, 438),
  at('node.cloudcress', 174, 414),
];
