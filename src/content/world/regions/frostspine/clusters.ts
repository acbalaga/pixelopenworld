import type { Placement } from '../types';

/**
 * Frostspine's gathering clusters and fishing spots (POW-M9-04), in region tiles. Every open chunk
 * holds at least one cluster, so there is something to find in each. Kinds follow the land: rime ore
 * and edelweiss in the crags and on the ledges, coal and moonstone under the snowfields and the White,
 * wool and berries on the pasture, timber and mushrooms under the pines. The ice holes are cut where
 * the ice is widest; the meltwater is fished from its banks.
 */
const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });

export const FROSTSPINE_CLUSTERS: readonly Placement[] = [
  at('node.moonstone_drift', 45, 37),
  at('node.moonstone_drift', 47, 38),
  at('node.moonstone_drift', 44, 39),

  at('node.blue_coal_seam', 56, 49),
  at('node.blue_coal_seam', 58, 50),
  at('node.blue_coal_seam', 55, 51),

  at('node.rime_vein', 87, 55),
  at('node.rime_vein', 89, 56),
  at('node.rime_vein', 86, 57),

  at('node.moonstone_drift', 91, 41),
  at('node.moonstone_drift', 93, 42),
  at('node.moonstone_drift', 90, 43),

  at('node.edelweiss', 110, 46),
  at('node.edelweiss', 112, 47),
  at('node.edelweiss', 109, 48),

  at('node.rime_vein', 103, 41),
  at('node.rime_vein', 105, 42),
  at('node.rime_vein', 102, 43),

  at('node.moonstone_drift', 153, 51),
  at('node.moonstone_drift', 155, 52),
  at('node.moonstone_drift', 152, 53),

  at('node.edelweiss', 132, 46),
  at('node.edelweiss', 134, 47),
  at('node.edelweiss', 131, 48),

  at('node.rime_vein', 187, 51),
  at('node.rime_vein', 189, 52),
  at('node.rime_vein', 186, 53),

  at('node.moonstone_drift', 170, 44),
  at('node.moonstone_drift', 172, 45),
  at('node.moonstone_drift', 169, 46),

  at('node.blue_coal_seam', 207, 53),
  at('node.blue_coal_seam', 209, 54),
  at('node.blue_coal_seam', 206, 55),

  at('node.rime_vein', 197, 42),
  at('node.rime_vein', 199, 43),
  at('node.rime_vein', 196, 44),

  at('node.moonstone_drift', 244, 57),
  at('node.moonstone_drift', 246, 58),
  at('node.moonstone_drift', 243, 59),

  at('node.blue_coal_seam', 232, 49),
  at('node.blue_coal_seam', 234, 50),
  at('node.blue_coal_seam', 231, 51),

  at('node.rime_vein', 267, 51),
  at('node.rime_vein', 269, 52),
  at('node.rime_vein', 266, 53),

  at('node.moonstone_drift', 275, 46),
  at('node.moonstone_drift', 277, 47),
  at('node.moonstone_drift', 274, 48),

  at('node.blue_coal_seam', 295, 58),
  at('node.blue_coal_seam', 297, 59),
  at('node.blue_coal_seam', 294, 60),

  at('node.rime_vein', 297, 43),
  at('node.rime_vein', 299, 44),
  at('node.rime_vein', 296, 45),

  at('node.moonstone_drift', 53, 82),
  at('node.moonstone_drift', 55, 83),
  at('node.moonstone_drift', 52, 84),

  at('node.blue_coal_seam', 52, 70),
  at('node.blue_coal_seam', 54, 71),
  at('node.blue_coal_seam', 51, 72),

  at('node.rime_vein', 79, 75),
  at('node.rime_vein', 81, 76),
  at('node.rime_vein', 78, 77),

  at('node.moonstone_drift', 69, 70),
  at('node.moonstone_drift', 71, 71),
  at('node.moonstone_drift', 68, 72),

  at('node.edelweiss', 107, 83),
  at('node.edelweiss', 109, 84),
  at('node.edelweiss', 106, 85),

  at('node.rime_vein', 115, 77),
  at('node.rime_vein', 117, 78),
  at('node.rime_vein', 114, 79),

  at('node.moonstone_drift', 135, 89),
  at('node.moonstone_drift', 137, 90),
  at('node.moonstone_drift', 134, 91),

  at('node.edelweiss', 146, 75),
  at('node.edelweiss', 148, 76),
  at('node.edelweiss', 145, 77),

  at('node.rime_vein', 164, 80),
  at('node.rime_vein', 166, 81),
  at('node.rime_vein', 163, 82),

  at('node.moonstone_drift', 182, 78),
  at('node.moonstone_drift', 184, 79),
  at('node.moonstone_drift', 181, 80),

  at('node.blue_coal_seam', 215, 69),
  at('node.blue_coal_seam', 217, 70),
  at('node.blue_coal_seam', 214, 71),

  at('node.rime_vein', 198, 77),
  at('node.rime_vein', 200, 78),
  at('node.rime_vein', 197, 79),

  at('node.moonstone_drift', 251, 75),
  at('node.moonstone_drift', 253, 76),
  at('node.moonstone_drift', 250, 77),

  at('node.blue_coal_seam', 241, 68),
  at('node.blue_coal_seam', 243, 69),
  at('node.blue_coal_seam', 240, 70),

  at('node.rime_vein', 268, 78),
  at('node.rime_vein', 270, 79),
  at('node.rime_vein', 267, 80),

  at('node.moonstone_drift', 259, 71),
  at('node.moonstone_drift', 261, 72),
  at('node.moonstone_drift', 258, 73),

  at('node.blue_coal_seam', 301, 68),
  at('node.blue_coal_seam', 303, 69),
  at('node.blue_coal_seam', 300, 70),

  at('node.rime_vein', 309, 78),
  at('node.rime_vein', 311, 79),
  at('node.rime_vein', 308, 80),

  at('node.moonstone_drift', 338, 81),
  at('node.moonstone_drift', 340, 82),
  at('node.moonstone_drift', 337, 83),

  at('node.blue_coal_seam', 346, 73),
  at('node.blue_coal_seam', 348, 74),
  at('node.blue_coal_seam', 345, 75),

  at('node.rime_vein', 48, 105),
  at('node.rime_vein', 50, 106),
  at('node.rime_vein', 47, 107),

  at('node.blue_coal_seam', 42, 118),
  at('node.blue_coal_seam', 44, 119),
  at('node.blue_coal_seam', 41, 120),

  at('node.edelweiss', 67, 121),
  at('node.edelweiss', 69, 122),
  at('node.edelweiss', 66, 123),

  at('node.rime_vein', 84, 121),
  at('node.rime_vein', 86, 122),
  at('node.rime_vein', 83, 123),

  at('node.edelweiss', 107, 100),
  at('node.edelweiss', 109, 101),
  at('node.edelweiss', 106, 102),

  at('node.rime_vein', 119, 113),
  at('node.rime_vein', 121, 114),
  at('node.rime_vein', 118, 115),

  at('node.moonstone_drift', 136, 100),
  at('node.moonstone_drift', 138, 101),
  at('node.moonstone_drift', 135, 102),

  at('node.edelweiss', 152, 100),
  at('node.edelweiss', 154, 101),
  at('node.edelweiss', 151, 102),

  at('node.rime_vein', 170, 101),
  at('node.rime_vein', 172, 102),
  at('node.rime_vein', 169, 103),

  at('node.moonstone_drift', 174, 110),
  at('node.moonstone_drift', 176, 111),
  at('node.moonstone_drift', 173, 112),

  at('node.moonstone_drift', 214, 108),
  at('node.moonstone_drift', 216, 109),
  at('node.moonstone_drift', 213, 110),

  at('node.blue_coal_seam', 218, 122),
  at('node.blue_coal_seam', 220, 123),
  at('node.blue_coal_seam', 217, 124),

  at('node.snow_wool_tufts', 242, 120),
  at('node.snow_wool_tufts', 244, 121),
  at('node.snow_wool_tufts', 241, 122),

  at('node.moonstone_drift', 240, 110),
  at('node.moonstone_drift', 242, 111),
  at('node.moonstone_drift', 239, 112),

  at('node.blue_coal_seam', 276, 103),
  at('node.blue_coal_seam', 278, 104),
  at('node.blue_coal_seam', 275, 105),

  at('node.snow_wool_tufts', 261, 99),
  at('node.snow_wool_tufts', 263, 100),
  at('node.snow_wool_tufts', 260, 101),

  at('node.rime_vein', 303, 112),
  at('node.rime_vein', 305, 113),
  at('node.rime_vein', 302, 114),

  at('node.moonstone_drift', 314, 104),
  at('node.moonstone_drift', 316, 105),
  at('node.moonstone_drift', 313, 106),

  at('node.blue_coal_seam', 331, 107),
  at('node.blue_coal_seam', 333, 108),
  at('node.blue_coal_seam', 330, 109),

  at('node.rime_vein', 336, 99),
  at('node.rime_vein', 338, 100),
  at('node.rime_vein', 335, 101),

  at('node.blue_coal_seam', 52, 148),
  at('node.blue_coal_seam', 54, 149),
  at('node.blue_coal_seam', 51, 150),

  at('node.edelweiss', 59, 138),
  at('node.edelweiss', 61, 139),
  at('node.edelweiss', 58, 140),

  at('node.rime_vein', 68, 141),
  at('node.rime_vein', 70, 142),
  at('node.rime_vein', 67, 143),

  at('node.blue_coal_seam', 86, 152),
  at('node.blue_coal_seam', 88, 153),
  at('node.blue_coal_seam', 85, 154),

  at('node.edelweiss', 107, 145),
  at('node.edelweiss', 109, 146),
  at('node.edelweiss', 106, 147),

  at('node.rime_vein', 104, 135),
  at('node.rime_vein', 106, 136),
  at('node.rime_vein', 103, 137),

  at('node.frostberry_bush', 132, 152),
  at('node.frostberry_bush', 134, 153),
  at('node.frostberry_bush', 131, 154),

  at('node.cloud_pine', 143, 149),
  at('node.cloud_pine', 145, 150),
  at('node.cloud_pine', 142, 151),

  at('node.snow_wool_tufts', 184, 140),
  at('node.snow_wool_tufts', 186, 141),
  at('node.snow_wool_tufts', 183, 142),

  at('node.snowcap_patch', 176, 152),
  at('node.snowcap_patch', 178, 153),
  at('node.snowcap_patch', 175, 154),

  at('node.frostberry_bush', 206, 131),
  at('node.frostberry_bush', 208, 132),
  at('node.frostberry_bush', 205, 133),

  at('node.cloud_pine', 199, 141),
  at('node.cloud_pine', 201, 142),
  at('node.cloud_pine', 198, 143),

  at('node.moonstone_drift', 238, 155),
  at('node.moonstone_drift', 240, 156),
  at('node.moonstone_drift', 237, 157),

  at('node.blue_coal_seam', 249, 131),
  at('node.blue_coal_seam', 251, 132),
  at('node.blue_coal_seam', 248, 133),

  at('node.snow_wool_tufts', 274, 153),
  at('node.snow_wool_tufts', 276, 154),
  at('node.snow_wool_tufts', 273, 155),

  at('node.moonstone_drift', 274, 141),
  at('node.moonstone_drift', 276, 142),
  at('node.moonstone_drift', 273, 143),

  at('node.edelweiss', 292, 138),
  at('node.edelweiss', 294, 139),
  at('node.edelweiss', 291, 140),

  at('node.rime_vein', 301, 152),
  at('node.rime_vein', 303, 153),
  at('node.rime_vein', 300, 154),

  at('node.blue_coal_seam', 347, 154),
  at('node.blue_coal_seam', 349, 155),
  at('node.blue_coal_seam', 346, 156),

  at('node.edelweiss', 325, 152),
  at('node.edelweiss', 327, 153),
  at('node.edelweiss', 324, 154),

  at('node.snow_wool_tufts', 51, 167),
  at('node.snow_wool_tufts', 53, 168),
  at('node.snow_wool_tufts', 50, 169),

  at('node.snowcap_patch', 53, 185),
  at('node.snowcap_patch', 55, 186),
  at('node.snowcap_patch', 52, 187),

  at('node.frostberry_bush', 70, 169),
  at('node.frostberry_bush', 72, 170),
  at('node.frostberry_bush', 69, 171),

  at('node.cloud_pine', 81, 166),
  at('node.cloud_pine', 83, 167),
  at('node.cloud_pine', 80, 168),

  at('node.snow_wool_tufts', 122, 165),
  at('node.snow_wool_tufts', 124, 166),
  at('node.snow_wool_tufts', 121, 167),

  at('node.snowcap_patch', 112, 173),
  at('node.snowcap_patch', 114, 174),
  at('node.snowcap_patch', 111, 175),

  at('node.frostberry_bush', 138, 183),
  at('node.frostberry_bush', 140, 184),
  at('node.frostberry_bush', 137, 185),

  at('node.cloud_pine', 155, 182),
  at('node.cloud_pine', 157, 183),
  at('node.cloud_pine', 154, 184),

  at('node.snow_wool_tufts', 260, 163),
  at('node.snow_wool_tufts', 262, 164),
  at('node.snow_wool_tufts', 259, 165),

  at('node.snowcap_patch', 260, 186),
  at('node.snowcap_patch', 262, 187),
  at('node.snowcap_patch', 259, 188),

  at('node.frostberry_bush', 311, 167),
  at('node.frostberry_bush', 313, 168),
  at('node.frostberry_bush', 310, 169),

  at('node.cloud_pine', 292, 173),
  at('node.cloud_pine', 294, 174),
  at('node.cloud_pine', 291, 175),

  at('node.rime_vein', 340, 178),
  at('node.rime_vein', 342, 179),
  at('node.rime_vein', 339, 180),

  at('node.rime_vein', 56, 196),
  at('node.rime_vein', 58, 197),
  at('node.rime_vein', 55, 198),

  at('node.moonstone_drift', 54, 206),
  at('node.moonstone_drift', 56, 207),
  at('node.moonstone_drift', 53, 208),

  at('node.rime_vein', 85, 217),
  at('node.rime_vein', 87, 218),
  at('node.rime_vein', 84, 219),

  at('node.moonstone_drift', 68, 212),
  at('node.moonstone_drift', 70, 213),
  at('node.moonstone_drift', 67, 214),

  at('node.rime_vein', 106, 212),
  at('node.rime_vein', 108, 213),
  at('node.rime_vein', 105, 214),

  at('node.moonstone_drift', 119, 201),
  at('node.moonstone_drift', 121, 202),
  at('node.moonstone_drift', 118, 203),

  at('node.snow_wool_tufts', 145, 218),
  at('node.snow_wool_tufts', 147, 219),
  at('node.snow_wool_tufts', 144, 220),

  at('node.snowcap_patch', 133, 217),
  at('node.snowcap_patch', 135, 218),
  at('node.snowcap_patch', 132, 219),

  at('node.frostberry_bush', 281, 218),
  at('node.frostberry_bush', 283, 219),
  at('node.frostberry_bush', 280, 220),

  at('node.cloud_pine', 270, 198),
  at('node.cloud_pine', 272, 199),
  at('node.cloud_pine', 269, 200),

  at('node.blue_coal_seam', 314, 201),
  at('node.blue_coal_seam', 316, 202),
  at('node.blue_coal_seam', 313, 203),

  at('node.edelweiss', 297, 198),
  at('node.edelweiss', 299, 199),
  at('node.edelweiss', 296, 200),

  at('node.rime_vein', 336, 213),
  at('node.rime_vein', 338, 214),
  at('node.rime_vein', 335, 215),

  at('node.blue_coal_seam', 324, 215),
  at('node.blue_coal_seam', 326, 216),
  at('node.blue_coal_seam', 323, 217),

  at('node.rime_vein', 59, 248),
  at('node.rime_vein', 61, 249),
  at('node.rime_vein', 58, 250),

  at('node.moonstone_drift', 40, 234),
  at('node.moonstone_drift', 42, 235),
  at('node.moonstone_drift', 39, 236),

  at('node.rime_vein', 85, 243),
  at('node.rime_vein', 87, 244),
  at('node.rime_vein', 84, 245),

  at('node.moonstone_drift', 70, 242),
  at('node.moonstone_drift', 72, 243),
  at('node.moonstone_drift', 69, 244),

  at('node.rime_vein', 102, 251),
  at('node.rime_vein', 104, 252),
  at('node.rime_vein', 101, 253),

  at('node.moonstone_drift', 111, 228),
  at('node.moonstone_drift', 113, 229),
  at('node.moonstone_drift', 110, 230),

  at('node.snow_wool_tufts', 150, 232),
  at('node.snow_wool_tufts', 152, 233),
  at('node.snow_wool_tufts', 149, 234),

  at('node.snowcap_patch', 149, 249),
  at('node.snowcap_patch', 151, 250),
  at('node.snowcap_patch', 148, 251),

  at('node.frostberry_bush', 260, 227),
  at('node.frostberry_bush', 262, 228),
  at('node.frostberry_bush', 259, 229),

  at('node.cloud_pine', 282, 230),
  at('node.cloud_pine', 284, 231),
  at('node.cloud_pine', 281, 232),

  at('node.blue_coal_seam', 297, 243),
  at('node.blue_coal_seam', 299, 244),
  at('node.blue_coal_seam', 296, 245),

  at('node.frostberry_bush', 302, 233),
  at('node.frostberry_bush', 304, 234),
  at('node.frostberry_bush', 301, 235),

  at('node.moonstone_drift', 329, 235),
  at('node.moonstone_drift', 331, 236),
  at('node.moonstone_drift', 328, 237),

  at('node.blue_coal_seam', 347, 242),
  at('node.blue_coal_seam', 349, 243),
  at('node.blue_coal_seam', 346, 244),

  at('node.rime_vein', 56, 273),
  at('node.rime_vein', 58, 274),
  at('node.rime_vein', 55, 275),

  at('node.moonstone_drift', 36, 274),
  at('node.moonstone_drift', 38, 275),
  at('node.moonstone_drift', 35, 276),

  at('node.rime_vein', 73, 272),
  at('node.rime_vein', 75, 273),
  at('node.rime_vein', 72, 274),

  at('node.moonstone_drift', 91, 267),
  at('node.moonstone_drift', 93, 268),
  at('node.moonstone_drift', 90, 269),

  at('node.cloud_pine', 116, 269),
  at('node.cloud_pine', 118, 270),
  at('node.cloud_pine', 115, 271),

  at('node.snowcap_patch', 109, 263),
  at('node.snowcap_patch', 111, 264),
  at('node.snowcap_patch', 108, 265),

  at('node.snow_wool_tufts', 155, 271),
  at('node.snow_wool_tufts', 157, 272),
  at('node.snow_wool_tufts', 154, 273),

  at('node.snowcap_patch', 133, 282),
  at('node.snowcap_patch', 135, 283),
  at('node.snowcap_patch', 132, 284),

  at('node.frostberry_bush', 168, 259),
  at('node.frostberry_bush', 170, 260),
  at('node.frostberry_bush', 167, 261),

  at('node.cloud_pine', 187, 269),
  at('node.cloud_pine', 189, 270),
  at('node.cloud_pine', 186, 271),

  at('node.snow_wool_tufts', 195, 282),
  at('node.snow_wool_tufts', 197, 283),
  at('node.snow_wool_tufts', 194, 284),

  at('node.snowcap_patch', 212, 277),
  at('node.snowcap_patch', 214, 278),
  at('node.snowcap_patch', 211, 279),

  at('node.frostberry_bush', 246, 272),
  at('node.frostberry_bush', 248, 273),
  at('node.frostberry_bush', 245, 274),

  at('node.cloud_pine', 228, 279),
  at('node.cloud_pine', 230, 280),
  at('node.cloud_pine', 227, 281),

  at('node.snow_wool_tufts', 266, 283),
  at('node.snow_wool_tufts', 268, 284),
  at('node.snow_wool_tufts', 265, 285),

  at('node.snowcap_patch', 280, 269),
  at('node.snowcap_patch', 282, 270),
  at('node.snowcap_patch', 279, 271),

  at('node.frostberry_bush', 303, 264),
  at('node.frostberry_bush', 305, 265),
  at('node.frostberry_bush', 302, 266),

  at('node.moonstone_drift', 299, 274),
  at('node.moonstone_drift', 301, 275),
  at('node.moonstone_drift', 298, 276),

  at('node.blue_coal_seam', 334, 278),
  at('node.blue_coal_seam', 336, 279),
  at('node.blue_coal_seam', 333, 280),

  at('node.frostberry_bush', 335, 259),
  at('node.frostberry_bush', 337, 260),
  at('node.frostberry_bush', 334, 261),

  at('node.cloud_pine', 53, 308),
  at('node.cloud_pine', 55, 309),
  at('node.cloud_pine', 52, 310),

  at('node.snowcap_patch', 53, 295),
  at('node.snowcap_patch', 55, 296),
  at('node.snowcap_patch', 52, 297),

  at('node.cloud_pine', 73, 315),
  at('node.cloud_pine', 75, 316),
  at('node.cloud_pine', 72, 317),

  at('node.snowcap_patch', 75, 303),
  at('node.snowcap_patch', 77, 304),
  at('node.snowcap_patch', 74, 305),

  at('node.cloud_pine', 99, 299),
  at('node.cloud_pine', 101, 300),
  at('node.cloud_pine', 98, 301),

  at('node.snowcap_patch', 113, 303),
  at('node.snowcap_patch', 115, 304),
  at('node.snowcap_patch', 112, 305),

  at('node.cloud_pine', 135, 305),
  at('node.cloud_pine', 137, 306),
  at('node.cloud_pine', 134, 307),

  at('node.snowcap_patch', 146, 310),
  at('node.snowcap_patch', 148, 311),
  at('node.snowcap_patch', 145, 312),

  at('node.frostberry_bush', 184, 291),
  at('node.frostberry_bush', 186, 292),
  at('node.frostberry_bush', 183, 293),

  at('node.cloud_pine', 181, 311),
  at('node.cloud_pine', 183, 312),
  at('node.cloud_pine', 180, 313),

  at('node.snow_wool_tufts', 210, 310),
  at('node.snow_wool_tufts', 212, 311),
  at('node.snow_wool_tufts', 209, 312),

  at('node.snowcap_patch', 213, 301),
  at('node.snowcap_patch', 215, 302),
  at('node.snowcap_patch', 212, 303),

  at('node.snow_wool_tufts', 238, 301),
  at('node.snow_wool_tufts', 240, 302),
  at('node.snow_wool_tufts', 237, 303),

  at('node.frostberry_bush', 228, 303),
  at('node.frostberry_bush', 230, 304),
  at('node.frostberry_bush', 227, 305),

  at('node.snow_wool_tufts', 267, 313),
  at('node.snow_wool_tufts', 269, 314),
  at('node.snow_wool_tufts', 266, 315),

  at('node.frostberry_bush', 267, 298),
  at('node.frostberry_bush', 269, 299),
  at('node.frostberry_bush', 266, 300),

  at('node.moonstone_drift', 314, 312),
  at('node.moonstone_drift', 316, 313),
  at('node.moonstone_drift', 313, 314),

  at('node.blue_coal_seam', 301, 310),
  at('node.blue_coal_seam', 303, 311),
  at('node.blue_coal_seam', 300, 312),

  at('node.frostberry_bush', 334, 298),
  at('node.frostberry_bush', 336, 299),
  at('node.frostberry_bush', 333, 300),

  at('node.moonstone_drift', 330, 306),
  at('node.moonstone_drift', 332, 307),
  at('node.moonstone_drift', 329, 308),

  at('node.cloud_pine', 82, 330),
  at('node.cloud_pine', 84, 331),
  at('node.cloud_pine', 81, 332),

  at('node.snowcap_patch', 91, 346),
  at('node.snowcap_patch', 93, 347),
  at('node.snowcap_patch', 90, 348),

  at('node.cloud_pine', 105, 337),
  at('node.cloud_pine', 107, 338),
  at('node.cloud_pine', 104, 339),

  at('node.snowcap_patch', 113, 342),
  at('node.snowcap_patch', 115, 343),
  at('node.snowcap_patch', 112, 344),

  at('node.cloud_pine', 152, 334),
  at('node.cloud_pine', 154, 335),
  at('node.cloud_pine', 151, 336),

  at('node.snowcap_patch', 134, 339),
  at('node.snowcap_patch', 136, 340),
  at('node.snowcap_patch', 133, 341),

  at('node.cloud_pine', 176, 335),
  at('node.cloud_pine', 178, 336),
  at('node.cloud_pine', 175, 337),

  at('node.snowcap_patch', 163, 325),
  at('node.snowcap_patch', 165, 326),
  at('node.snowcap_patch', 162, 327),

  at('node.frostberry_bush', 219, 329),
  at('node.frostberry_bush', 221, 330),
  at('node.frostberry_bush', 218, 331),

  at('node.cloud_pine', 196, 332),
  at('node.cloud_pine', 198, 333),
  at('node.cloud_pine', 195, 334),

  at('node.snow_wool_tufts', 245, 328),
  at('node.snow_wool_tufts', 247, 329),
  at('node.snow_wool_tufts', 244, 330),

  at('node.frostberry_bush', 230, 327),
  at('node.frostberry_bush', 232, 328),
  at('node.frostberry_bush', 229, 329),

  at('node.snow_wool_tufts', 266, 327),
  at('node.snow_wool_tufts', 268, 328),
  at('node.snow_wool_tufts', 265, 329),

  at('node.frostberry_bush', 276, 330),
  at('node.frostberry_bush', 278, 331),
  at('node.frostberry_bush', 275, 332),

  at('node.cloud_pine', 74, 375),
  at('node.cloud_pine', 76, 376),
  at('node.cloud_pine', 73, 377),

  at('node.snowcap_patch', 89, 363),
  at('node.snowcap_patch', 91, 364),
  at('node.snowcap_patch', 88, 365),

  at('node.snow_wool_tufts', 172, 357),
  at('node.snow_wool_tufts', 174, 358),
  at('node.snow_wool_tufts', 171, 359),

  at('node.snowcap_patch', 216, 367),
  at('node.snowcap_patch', 218, 368),
  at('node.snowcap_patch', 215, 369),

  at('node.frostberry_bush', 204, 366),
  at('node.frostberry_bush', 206, 367),
  at('node.frostberry_bush', 203, 368),

  at('node.snow_wool_tufts', 227, 359),
  at('node.snow_wool_tufts', 229, 360),
  at('node.snow_wool_tufts', 226, 361),

  at('node.frostberry_bush', 248, 370),
  at('node.frostberry_bush', 250, 371),
  at('node.frostberry_bush', 247, 372),

  at('node.fishing_ice_hole', 74, 259),
  at('node.fishing_ice_hole', 62, 263),
  at('node.fishing_ice_hole', 70, 196),
  at('node.fishing_ice_hole', 44, 248),
  at('node.fishing_ice_hole', 53, 226),
  at('node.fishing_ice_hole', 96, 239),
  at('node.fishing_ice_hole', 117, 241),
  at('node.fishing_ice_hole', 39, 258),
  at('node.fishing_ice_hole', 96, 222),
  at('node.fishing_ice_hole', 83, 203),
  at('node.fishing_ice_hole', 83, 290),
  at('node.fishing_ice_hole', 75, 225),
  at('node.fishing_ice_hole', 90, 254),
  at('node.fishing_ice_hole', 44, 268),
  at('node.fishing_ice_hole', 61, 288),
  at('node.fishing_ice_hole', 121, 220),
  at('node.fishing_meltwater', 87, 317),
  at('node.fishing_meltwater', 94, 280),
  at('node.fishing_meltwater', 69, 330),
  at('node.fishing_meltwater', 99, 273),
  at('node.fishing_meltwater', 92, 306),
  at('node.fishing_meltwater', 90, 294),

  // The mule track to the Crown.
  at('node.edelweiss', 12, 266),
  at('node.edelweiss', 14, 267),
];
