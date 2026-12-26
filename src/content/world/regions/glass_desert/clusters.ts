import type { Placement } from '../types';

/**
 * The Glass Desert's gathering clusters and salt holes (POW-M9-06), in region tiles. Every open chunk
 * holds two, so there is something to find in each. Kinds follow the land: star iron where it fell on
 * the flats, coal under the salt, lapis in the canyons and the shade cliffs, dates and ironpalm by
 * water, resin where the glass is, and night blooms in the quiet places. The wells and the oasis pools
 * carry their own fishing spots.
 */
const at = (kind: string, x: number, y: number): Placement => ({ kind, x, y });

export const GLASS_DESERT_CLUSTERS: readonly Placement[] = [
  at('node.silk_grass', 42, 40),
  at('node.silk_grass', 44, 41),
  at('node.silk_grass', 41, 42),

  at('node.star_iron_fall', 56, 50),
  at('node.star_iron_fall', 58, 51),
  at('node.star_iron_fall', 55, 52),

  at('node.cactus_fig', 87, 56),
  at('node.cactus_fig', 89, 57),
  at('node.cactus_fig', 86, 58),

  at('node.resin_beads', 71, 43),
  at('node.resin_beads', 73, 44),
  at('node.resin_beads', 70, 45),

  at('node.lapis_vein', 117, 53),
  at('node.star_iron_fall', 119, 54),
  at('node.star_iron_fall', 116, 55),

  at('node.cactus_fig', 100, 51),
  at('node.cactus_fig', 102, 52),
  at('node.cactus_fig', 99, 53),

  at('node.star_iron_fall', 133, 46),
  at('node.star_iron_fall', 135, 47),
  at('node.star_iron_fall', 132, 48),

  at('node.lapis_vein', 149, 55),
  at('node.salt_coal_seam', 151, 56),
  at('node.salt_coal_seam', 148, 57),

  at('node.lapis_vein', 167, 53),
  at('node.star_iron_fall', 169, 54),
  at('node.star_iron_fall', 166, 55),

  at('node.cactus_fig', 184, 53),
  at('node.cactus_fig', 186, 54),
  at('node.cactus_fig', 183, 55),

  at('node.cactus_fig', 213, 50),
  at('node.cactus_fig', 215, 51),
  at('node.cactus_fig', 212, 52),

  at('node.resin_beads', 196, 53),
  at('node.resin_beads', 198, 54),
  at('node.resin_beads', 195, 55),

  at('node.silk_grass', 240, 41),
  at('node.silk_grass', 242, 42),
  at('node.silk_grass', 239, 43),

  at('node.star_iron_fall', 233, 36),
  at('node.star_iron_fall', 235, 37),
  at('node.star_iron_fall', 232, 38),

  at('node.cactus_fig', 267, 48),
  at('node.cactus_fig', 269, 49),
  at('node.cactus_fig', 266, 50),

  at('node.resin_beads', 282, 44),
  at('node.resin_beads', 284, 45),
  at('node.resin_beads', 281, 46),

  at('node.resin_beads', 297, 45),
  at('node.resin_beads', 299, 46),
  at('node.resin_beads', 296, 47),

  at('node.star_iron_fall', 305, 51),
  at('node.star_iron_fall', 307, 52),
  at('node.star_iron_fall', 304, 53),

  at('node.resin_beads', 332, 44),
  at('node.resin_beads', 334, 45),
  at('node.resin_beads', 331, 46),

  at('node.night_bloom', 345, 48),
  at('node.night_bloom', 347, 49),
  at('node.night_bloom', 344, 50),

  at('node.silk_grass', 53, 70),
  at('node.silk_grass', 55, 71),
  at('node.silk_grass', 52, 72),

  at('node.star_iron_fall', 51, 78),
  at('node.star_iron_fall', 53, 79),
  at('node.star_iron_fall', 50, 80),

  at('node.star_iron_fall', 72, 79),
  at('node.star_iron_fall', 74, 80),
  at('node.star_iron_fall', 71, 81),

  at('node.lapis_vein', 71, 89),
  at('node.salt_coal_seam', 73, 90),
  at('node.salt_coal_seam', 70, 91),

  at('node.lapis_vein', 109, 82),
  at('node.star_iron_fall', 111, 83),
  at('node.star_iron_fall', 108, 84),

  at('node.cactus_fig', 118, 85),
  at('node.cactus_fig', 120, 86),
  at('node.cactus_fig', 117, 87),

  at('node.star_iron_fall', 142, 68),
  at('node.star_iron_fall', 144, 69),
  at('node.star_iron_fall', 141, 70),

  at('node.lapis_vein', 148, 82),
  at('node.salt_coal_seam', 150, 83),
  at('node.salt_coal_seam', 147, 84),

  at('node.lapis_vein', 184, 84),
  at('node.star_iron_fall', 186, 85),
  at('node.star_iron_fall', 183, 86),

  at('node.cactus_fig', 183, 69),
  at('node.cactus_fig', 185, 70),
  at('node.cactus_fig', 182, 71),

  at('node.cactus_fig', 214, 86),
  at('node.cactus_fig', 216, 87),
  at('node.cactus_fig', 213, 88),

  at('node.resin_beads', 207, 84),
  at('node.resin_beads', 209, 85),
  at('node.resin_beads', 206, 86),

  at('node.silk_grass', 232, 86),
  at('node.silk_grass', 234, 87),
  at('node.silk_grass', 231, 88),

  at('node.star_iron_fall', 230, 77),
  at('node.star_iron_fall', 232, 78),
  at('node.star_iron_fall', 229, 79),

  at('node.resin_beads', 265, 87),
  at('node.resin_beads', 267, 88),
  at('node.resin_beads', 264, 89),

  at('node.night_bloom', 283, 76),
  at('node.night_bloom', 285, 77),
  at('node.night_bloom', 282, 78),

  at('node.resin_beads', 305, 69),
  at('node.resin_beads', 307, 70),
  at('node.resin_beads', 304, 71),

  at('node.star_iron_fall', 296, 83),
  at('node.star_iron_fall', 298, 84),
  at('node.star_iron_fall', 295, 85),

  at('node.resin_beads', 339, 75),
  at('node.resin_beads', 341, 76),
  at('node.resin_beads', 338, 77),

  at('node.night_bloom', 333, 75),
  at('node.night_bloom', 335, 76),
  at('node.night_bloom', 332, 77),

  at('node.silk_grass', 44, 111),
  at('node.silk_grass', 46, 112),
  at('node.silk_grass', 43, 113),

  at('node.star_iron_fall', 59, 117),
  at('node.star_iron_fall', 61, 118),
  at('node.star_iron_fall', 58, 119),

  at('node.cactus_fig', 68, 123),
  at('node.cactus_fig', 70, 124),
  at('node.cactus_fig', 67, 125),

  at('node.resin_beads', 73, 106),
  at('node.resin_beads', 75, 107),
  at('node.resin_beads', 72, 108),

  at('node.lapis_vein', 100, 118),
  at('node.star_iron_fall', 102, 119),
  at('node.star_iron_fall', 99, 120),

  at('node.cactus_fig', 110, 101),
  at('node.cactus_fig', 112, 102),
  at('node.cactus_fig', 109, 103),

  at('node.star_iron_fall', 149, 103),
  at('node.star_iron_fall', 151, 104),
  at('node.star_iron_fall', 148, 105),

  at('node.lapis_vein', 133, 110),
  at('node.salt_coal_seam', 135, 111),
  at('node.salt_coal_seam', 132, 112),

  at('node.lapis_vein', 183, 120),
  at('node.star_iron_fall', 185, 121),
  at('node.star_iron_fall', 182, 122),

  at('node.cactus_fig', 186, 105),
  at('node.cactus_fig', 188, 106),
  at('node.cactus_fig', 185, 107),

  at('node.ironpalm', 200, 121),
  at('node.ironpalm', 202, 122),
  at('node.ironpalm', 199, 123),

  at('node.date_palm', 196, 103),
  at('node.date_palm', 198, 104),
  at('node.date_palm', 195, 105),

  at('node.silk_grass', 239, 112),
  at('node.silk_grass', 241, 113),
  at('node.silk_grass', 238, 114),

  at('node.star_iron_fall', 246, 118),
  at('node.star_iron_fall', 248, 119),
  at('node.star_iron_fall', 245, 120),

  at('node.resin_beads', 277, 108),
  at('node.resin_beads', 279, 109),
  at('node.resin_beads', 276, 110),

  at('node.night_bloom', 266, 104),
  at('node.night_bloom', 268, 105),
  at('node.night_bloom', 265, 106),

  at('node.resin_beads', 293, 110),
  at('node.resin_beads', 295, 111),
  at('node.resin_beads', 292, 112),

  at('node.star_iron_fall', 300, 123),
  at('node.star_iron_fall', 302, 124),
  at('node.star_iron_fall', 299, 125),

  at('node.resin_beads', 341, 119),
  at('node.resin_beads', 343, 120),
  at('node.resin_beads', 340, 121),

  at('node.night_bloom', 346, 108),
  at('node.night_bloom', 348, 109),
  at('node.night_bloom', 345, 110),

  at('node.salt_coal_seam', 49, 132),
  at('node.salt_coal_seam', 51, 133),
  at('node.salt_coal_seam', 48, 134),

  at('node.salt_coal_seam', 52, 148),
  at('node.salt_coal_seam', 54, 149),
  at('node.salt_coal_seam', 51, 150),

  at('node.cactus_fig', 70, 151),
  at('node.cactus_fig', 72, 152),
  at('node.cactus_fig', 69, 153),

  at('node.resin_beads', 73, 138),
  at('node.resin_beads', 75, 139),
  at('node.resin_beads', 72, 140),

  at('node.silk_grass', 113, 136),
  at('node.silk_grass', 115, 137),
  at('node.silk_grass', 112, 138),

  at('node.star_iron_fall', 122, 149),
  at('node.star_iron_fall', 124, 150),
  at('node.star_iron_fall', 121, 151),

  at('node.ironpalm', 138, 147),
  at('node.ironpalm', 140, 148),
  at('node.ironpalm', 137, 149),

  at('node.date_palm', 145, 142),
  at('node.date_palm', 147, 143),
  at('node.date_palm', 144, 144),

  at('node.silk_grass', 166, 140),
  at('node.silk_grass', 168, 141),
  at('node.silk_grass', 165, 142),

  at('node.cactus_fig', 184, 142),
  at('node.cactus_fig', 186, 143),
  at('node.cactus_fig', 183, 144),

  at('node.ironpalm', 217, 155),
  at('node.ironpalm', 219, 156),
  at('node.ironpalm', 216, 157),

  at('node.date_palm', 200, 136),
  at('node.date_palm', 202, 137),
  at('node.date_palm', 199, 138),

  at('node.silk_grass', 228, 152),
  at('node.silk_grass', 230, 153),
  at('node.silk_grass', 227, 154),

  at('node.star_iron_fall', 240, 149),
  at('node.star_iron_fall', 242, 150),
  at('node.star_iron_fall', 239, 151),

  at('node.cactus_fig', 281, 141),
  at('node.cactus_fig', 283, 142),
  at('node.cactus_fig', 280, 143),

  at('node.resin_beads', 283, 133),
  at('node.resin_beads', 285, 134),
  at('node.resin_beads', 282, 135),

  at('node.resin_beads', 296, 150),
  at('node.resin_beads', 298, 151),
  at('node.resin_beads', 295, 152),

  at('node.star_iron_fall', 311, 141),
  at('node.star_iron_fall', 313, 142),
  at('node.star_iron_fall', 310, 143),

  at('node.resin_beads', 339, 139),
  at('node.resin_beads', 341, 140),
  at('node.resin_beads', 338, 141),

  at('node.night_bloom', 331, 150),
  at('node.night_bloom', 333, 151),
  at('node.night_bloom', 330, 152),

  at('node.salt_coal_seam', 36, 173),
  at('node.salt_coal_seam', 38, 174),
  at('node.salt_coal_seam', 35, 175),

  at('node.salt_coal_seam', 44, 183),
  at('node.salt_coal_seam', 46, 184),
  at('node.salt_coal_seam', 43, 185),

  at('node.star_iron_fall', 80, 184),
  at('node.star_iron_fall', 82, 185),
  at('node.star_iron_fall', 79, 186),

  at('node.cactus_fig', 83, 171),
  at('node.cactus_fig', 85, 172),
  at('node.cactus_fig', 82, 173),

  at('node.silk_grass', 117, 181),
  at('node.silk_grass', 119, 182),
  at('node.silk_grass', 116, 183),

  at('node.star_iron_fall', 102, 184),
  at('node.star_iron_fall', 104, 185),
  at('node.star_iron_fall', 101, 186),

  at('node.ironpalm', 136, 174),
  at('node.ironpalm', 138, 175),
  at('node.ironpalm', 135, 176),

  at('node.date_palm', 136, 182),
  at('node.date_palm', 138, 183),
  at('node.date_palm', 135, 184),

  at('node.resin_beads', 175, 187),
  at('node.resin_beads', 177, 188),
  at('node.resin_beads', 174, 189),

  at('node.ironpalm', 185, 164),
  at('node.ironpalm', 187, 165),
  at('node.ironpalm', 184, 166),

  at('node.silk_grass', 202, 179),
  at('node.silk_grass', 204, 180),
  at('node.silk_grass', 201, 181),

  at('node.night_bloom', 197, 170),
  at('node.night_bloom', 199, 171),
  at('node.night_bloom', 196, 172),

  at('node.resin_beads', 234, 186),
  at('node.resin_beads', 236, 187),
  at('node.resin_beads', 233, 188),

  at('node.ironpalm', 231, 170),
  at('node.ironpalm', 233, 171),
  at('node.ironpalm', 230, 172),

  at('node.cactus_fig', 271, 171),
  at('node.cactus_fig', 273, 172),
  at('node.cactus_fig', 270, 173),

  at('node.resin_beads', 261, 178),
  at('node.resin_beads', 263, 179),
  at('node.resin_beads', 260, 180),

  at('node.resin_beads', 294, 184),
  at('node.resin_beads', 296, 185),
  at('node.resin_beads', 293, 186),

  at('node.star_iron_fall', 305, 184),
  at('node.star_iron_fall', 307, 185),
  at('node.star_iron_fall', 304, 186),

  at('node.resin_beads', 337, 165),
  at('node.resin_beads', 339, 166),
  at('node.resin_beads', 336, 167),

  at('node.night_bloom', 328, 178),
  at('node.night_bloom', 330, 179),
  at('node.night_bloom', 327, 180),

  at('node.salt_coal_seam', 43, 207),
  at('node.salt_coal_seam', 45, 208),
  at('node.salt_coal_seam', 42, 209),

  at('node.salt_coal_seam', 55, 213),
  at('node.salt_coal_seam', 57, 214),
  at('node.salt_coal_seam', 54, 215),

  at('node.star_iron_fall', 77, 217),
  at('node.star_iron_fall', 79, 218),
  at('node.star_iron_fall', 76, 219),

  at('node.cactus_fig', 70, 202),
  at('node.cactus_fig', 72, 203),
  at('node.cactus_fig', 69, 204),

  at('node.silk_grass', 112, 203),
  at('node.silk_grass', 114, 204),
  at('node.silk_grass', 111, 205),

  at('node.star_iron_fall', 106, 205),
  at('node.star_iron_fall', 108, 206),
  at('node.star_iron_fall', 105, 207),

  at('node.ironpalm', 139, 213),
  at('node.ironpalm', 141, 214),
  at('node.ironpalm', 138, 215),

  at('node.date_palm', 154, 202),
  at('node.date_palm', 156, 203),
  at('node.date_palm', 153, 204),

  at('node.resin_beads', 172, 212),
  at('node.resin_beads', 174, 213),
  at('node.resin_beads', 171, 214),

  at('node.ironpalm', 186, 201),
  at('node.ironpalm', 188, 202),
  at('node.ironpalm', 185, 203),

  at('node.silk_grass', 206, 213),
  at('node.silk_grass', 208, 214),
  at('node.silk_grass', 205, 215),

  at('node.night_bloom', 198, 218),
  at('node.night_bloom', 200, 219),
  at('node.night_bloom', 197, 220),

  at('node.resin_beads', 247, 196),
  at('node.resin_beads', 249, 197),
  at('node.resin_beads', 246, 198),

  at('node.ironpalm', 235, 219),
  at('node.ironpalm', 237, 220),
  at('node.ironpalm', 234, 221),

  at('node.cactus_fig', 283, 215),
  at('node.cactus_fig', 285, 216),
  at('node.cactus_fig', 282, 217),

  at('node.resin_beads', 278, 197),
  at('node.resin_beads', 280, 198),
  at('node.resin_beads', 277, 199),

  at('node.silk_grass', 315, 200),
  at('node.silk_grass', 317, 201),
  at('node.silk_grass', 314, 202),

  at('node.star_iron_fall', 310, 198),
  at('node.star_iron_fall', 312, 199),
  at('node.star_iron_fall', 309, 200),

  at('node.lapis_vein', 338, 200),
  at('node.salt_coal_seam', 340, 201),
  at('node.salt_coal_seam', 337, 202),

  at('node.silk_grass', 334, 218),
  at('node.silk_grass', 336, 219),
  at('node.silk_grass', 333, 220),

  at('node.salt_coal_seam', 46, 246),
  at('node.salt_coal_seam', 48, 247),
  at('node.salt_coal_seam', 45, 248),

  at('node.salt_coal_seam', 48, 234),
  at('node.salt_coal_seam', 50, 235),
  at('node.salt_coal_seam', 47, 236),

  at('node.cactus_fig', 72, 235),
  at('node.cactus_fig', 74, 236),
  at('node.cactus_fig', 71, 237),

  at('node.resin_beads', 81, 232),
  at('node.resin_beads', 83, 233),
  at('node.resin_beads', 80, 234),

  at('node.silk_grass', 106, 235),
  at('node.silk_grass', 108, 236),
  at('node.silk_grass', 105, 237),

  at('node.star_iron_fall', 111, 243),
  at('node.star_iron_fall', 113, 244),
  at('node.star_iron_fall', 110, 245),

  at('node.ironpalm', 151, 250),
  at('node.ironpalm', 153, 251),
  at('node.ironpalm', 150, 252),

  at('node.date_palm', 141, 238),
  at('node.date_palm', 143, 239),
  at('node.date_palm', 140, 240),

  at('node.resin_beads', 186, 247),
  at('node.resin_beads', 188, 248),
  at('node.resin_beads', 185, 249),

  at('node.ironpalm', 167, 249),
  at('node.ironpalm', 169, 250),
  at('node.ironpalm', 166, 251),

  at('node.silk_grass', 208, 230),
  at('node.silk_grass', 210, 231),
  at('node.silk_grass', 207, 232),

  at('node.night_bloom', 197, 232),
  at('node.night_bloom', 199, 233),
  at('node.night_bloom', 196, 234),

  at('node.resin_beads', 228, 234),
  at('node.resin_beads', 230, 235),
  at('node.resin_beads', 227, 236),

  at('node.ironpalm', 250, 230),
  at('node.ironpalm', 252, 231),
  at('node.ironpalm', 249, 232),

  at('node.cactus_fig', 268, 230),
  at('node.cactus_fig', 270, 231),
  at('node.cactus_fig', 267, 232),

  at('node.resin_beads', 266, 251),
  at('node.resin_beads', 268, 252),
  at('node.resin_beads', 265, 253),

  at('node.night_bloom', 298, 246),
  at('node.night_bloom', 300, 247),
  at('node.night_bloom', 297, 248),

  at('node.ironpalm', 302, 242),
  at('node.ironpalm', 304, 243),
  at('node.ironpalm', 301, 244),

  at('node.lapis_vein', 345, 251),
  at('node.salt_coal_seam', 347, 252),
  at('node.salt_coal_seam', 344, 253),

  at('node.silk_grass', 340, 251),
  at('node.silk_grass', 342, 252),
  at('node.silk_grass', 339, 253),

  at('node.silk_grass', 49, 265),
  at('node.silk_grass', 51, 266),
  at('node.silk_grass', 48, 267),

  at('node.star_iron_fall', 50, 260),
  at('node.star_iron_fall', 52, 261),
  at('node.star_iron_fall', 49, 262),

  at('node.cactus_fig', 79, 261),
  at('node.cactus_fig', 81, 262),
  at('node.cactus_fig', 78, 263),

  at('node.resin_beads', 73, 260),
  at('node.resin_beads', 75, 261),
  at('node.resin_beads', 72, 262),

  at('node.silk_grass', 113, 260),
  at('node.silk_grass', 115, 261),
  at('node.silk_grass', 112, 262),

  at('node.cactus_fig', 103, 280),
  at('node.cactus_fig', 105, 281),
  at('node.cactus_fig', 102, 282),

  at('node.ironpalm', 144, 260),
  at('node.ironpalm', 146, 261),
  at('node.ironpalm', 143, 262),

  at('node.date_palm', 148, 280),
  at('node.date_palm', 150, 281),
  at('node.date_palm', 147, 282),

  at('node.silk_grass', 174, 269),
  at('node.silk_grass', 176, 270),
  at('node.silk_grass', 173, 271),

  at('node.cactus_fig', 180, 270),
  at('node.cactus_fig', 182, 271),
  at('node.cactus_fig', 179, 272),

  at('node.ironpalm', 217, 281),
  at('node.ironpalm', 219, 282),
  at('node.ironpalm', 216, 283),

  at('node.date_palm', 215, 275),
  at('node.date_palm', 217, 276),
  at('node.date_palm', 214, 277),

  at('node.silk_grass', 239, 264),
  at('node.silk_grass', 241, 265),
  at('node.silk_grass', 238, 266),

  at('node.cactus_fig', 251, 269),
  at('node.cactus_fig', 253, 270),
  at('node.cactus_fig', 250, 271),

  at('node.ironpalm', 278, 262),
  at('node.ironpalm', 280, 263),
  at('node.ironpalm', 277, 264),

  at('node.date_palm', 268, 266),
  at('node.date_palm', 270, 267),
  at('node.date_palm', 267, 268),

  at('node.night_bloom', 298, 276),
  at('node.night_bloom', 300, 277),
  at('node.night_bloom', 297, 278),

  at('node.ironpalm', 300, 264),
  at('node.ironpalm', 302, 265),
  at('node.ironpalm', 299, 266),

  at('node.lapis_vein', 341, 265),
  at('node.salt_coal_seam', 343, 266),
  at('node.salt_coal_seam', 340, 267),

  at('node.silk_grass', 325, 275),
  at('node.silk_grass', 327, 276),
  at('node.silk_grass', 324, 277),

  at('node.silk_grass', 51, 300),
  at('node.silk_grass', 53, 301),
  at('node.silk_grass', 50, 302),

  at('node.star_iron_fall', 56, 296),
  at('node.star_iron_fall', 58, 297),
  at('node.star_iron_fall', 55, 298),

  at('node.cactus_fig', 69, 293),
  at('node.cactus_fig', 71, 294),
  at('node.cactus_fig', 68, 295),

  at('node.resin_beads', 78, 303),
  at('node.resin_beads', 80, 304),
  at('node.resin_beads', 77, 305),

  at('node.silk_grass', 106, 315),
  at('node.silk_grass', 108, 316),
  at('node.silk_grass', 105, 317),

  at('node.star_iron_fall', 106, 300),
  at('node.star_iron_fall', 108, 301),
  at('node.star_iron_fall', 105, 302),

  at('node.cactus_fig', 153, 293),
  at('node.cactus_fig', 155, 294),
  at('node.cactus_fig', 152, 295),

  at('node.resin_beads', 143, 305),
  at('node.resin_beads', 145, 306),
  at('node.resin_beads', 142, 307),

  at('node.date_palm', 166, 294),
  at('node.date_palm', 168, 295),
  at('node.date_palm', 165, 296),

  at('node.ironpalm', 165, 315),
  at('node.ironpalm', 167, 316),
  at('node.ironpalm', 164, 317),

  at('node.cactus_fig', 203, 307),
  at('node.cactus_fig', 205, 308),
  at('node.cactus_fig', 202, 309),

  at('node.resin_beads', 196, 301),
  at('node.resin_beads', 198, 302),
  at('node.resin_beads', 195, 303),

  at('node.silk_grass', 231, 309),
  at('node.silk_grass', 233, 310),
  at('node.silk_grass', 230, 311),

  at('node.star_iron_fall', 234, 301),
  at('node.star_iron_fall', 236, 302),
  at('node.star_iron_fall', 233, 303),

  at('node.cactus_fig', 275, 312),
  at('node.cactus_fig', 277, 313),
  at('node.cactus_fig', 274, 314),

  at('node.resin_beads', 260, 303),
  at('node.resin_beads', 262, 304),
  at('node.resin_beads', 259, 305),

  at('node.silk_grass', 303, 293),
  at('node.silk_grass', 305, 294),
  at('node.silk_grass', 302, 295),

  at('node.star_iron_fall', 297, 294),
  at('node.star_iron_fall', 299, 295),
  at('node.star_iron_fall', 296, 296),

  at('node.lapis_vein', 327, 313),
  at('node.salt_coal_seam', 329, 314),
  at('node.salt_coal_seam', 326, 315),

  at('node.silk_grass', 347, 293),
  at('node.silk_grass', 349, 294),
  at('node.silk_grass', 346, 295),

  at('node.silk_grass', 87, 347),
  at('node.silk_grass', 89, 348),
  at('node.silk_grass', 86, 349),

  at('node.star_iron_fall', 77, 341),
  at('node.star_iron_fall', 79, 342),
  at('node.star_iron_fall', 76, 343),

  at('node.cactus_fig', 123, 332),
  at('node.cactus_fig', 125, 333),
  at('node.cactus_fig', 122, 334),

  at('node.resin_beads', 104, 326),
  at('node.resin_beads', 106, 327),
  at('node.resin_beads', 103, 328),

  at('node.date_palm', 154, 336),
  at('node.date_palm', 156, 337),
  at('node.date_palm', 153, 338),

  at('node.ironpalm', 140, 324),
  at('node.ironpalm', 142, 325),
  at('node.ironpalm', 139, 326),

  at('node.ironpalm', 183, 346),
  at('node.ironpalm', 185, 347),
  at('node.ironpalm', 182, 348),

  at('node.date_palm', 187, 343),
  at('node.date_palm', 189, 344),
  at('node.date_palm', 186, 345),

  at('node.date_palm', 200, 327),
  at('node.date_palm', 202, 328),
  at('node.date_palm', 199, 329),

  at('node.ironpalm', 201, 346),
  at('node.ironpalm', 203, 347),
  at('node.ironpalm', 200, 348),

  at('node.cactus_fig', 232, 329),
  at('node.cactus_fig', 234, 330),
  at('node.cactus_fig', 231, 331),

  at('node.resin_beads', 251, 336),
  at('node.resin_beads', 253, 337),
  at('node.resin_beads', 250, 338),

  at('node.silk_grass', 260, 329),
  at('node.silk_grass', 262, 330),
  at('node.silk_grass', 259, 331),

  at('node.star_iron_fall', 270, 337),
  at('node.star_iron_fall', 272, 338),
  at('node.star_iron_fall', 269, 339),

  at('node.cactus_fig', 302, 331),
  at('node.cactus_fig', 304, 332),
  at('node.cactus_fig', 301, 333),

  at('node.resin_beads', 295, 331),
  at('node.resin_beads', 297, 332),
  at('node.resin_beads', 294, 333),
  at('node.fishing_salt_hole', 37, 146),
  at('node.fishing_salt_hole', 46, 146),
  at('node.fishing_salt_hole', 51, 216),
  at('node.fishing_salt_hole', 46, 196),
  at('node.fishing_salt_hole', 36, 235),
  at('node.fishing_salt_hole', 43, 231),
  at('node.fishing_salt_hole', 69, 183),
  at('node.fishing_salt_hole', 70, 170),

  // By the Weir's yard.
  at('node.date_palm', 170, 360),
  at('node.date_palm', 182, 363),

  // The caravan ledge to the Crown.
  at('node.cactus_fig', 367, 171),
  at('node.cactus_fig', 369, 172),
];
