import type { SpriteDef } from '../types';
import type { Img } from './img';
import {
  FIRE,
  GOLD,
  LEAF,
  LEATHER,
  METAL,
  ROSE,
  STONE,
  WATER,
  WOOD,
  disc,
  icon,
  line,
  type Ramp,
} from './iconKit';
import {
  axe,
  bowIcon,
  chunkOre,
  cloth,
  fiber,
  hammer,
  helm,
  hood,
  ingot,
  log,
  mail,
  maulIcon,
  pick,
  plank,
  rod,
  sickle,
  skirt,
  spear,
  swordGuarded,
  trousers,
  tunic,
  wrapsIcon,
} from './items';

/**
 * Tier 7 and 8 item icons (design/16, POW-M9-10B). The common line recolors its family's shape with
 * the tier's metal or wood; each finer piece has a shape of its own. The Glass Desert is wine-dark
 * iron, sand and orange. The Crown is pale blue, gold and white.
 */
/** Star iron: dark wine-red metal with a pale edge. */
const STAR: Ramp = [16, 40, 41, 42];
/** Ironpalm: green-black wood with a sand grain. */
const PALM: Ramp = [8, 9, 10, 46];
const VIPER: Ramp = [32, 44, 21, 47];
const SUN: Ramp = [44, 46, 47, 3];
const RESIN: Ramp = [45, 23, 47, 3];
const OPAL: Ramp = [20, 21, 22, 47];
const LAPIS: Ramp = [12, 12, 13, 46];
/** Skysteel: a pale metal with sky in its shadow. */
const SKYSTEEL: Ramp = [13, 14, 39, 3];
const SKY: Ramp = [13, 14, 15, 3];
/** Crownwood: bone white. */
const CROWN: Ramp = [18, 19, 31, 3];
/** Gold wire round a tool's handle. */
const GRIP: Ramp = [44, 45, 45, 47];
const STORM: Ramp = [16, 24, 25, 15];
const FLAX: Ramp = [19, 31, 3, 3];
const WIRE: Ramp = [44, 45, 46, 47];
const SAP: Ramp = [29, 30, 31, 3];
const SAPPHIRE: Ramp = [12, 13, 14, 3];

type Pts = readonly (readonly [number, number])[];
const dots = (im: Img, pts: Pts, c: number): void => {
  for (const [x, y] of pts) im.set(x, y, c);
};

/** A net flask for throwing: a round bulb in a rope net, with a long neck and a mark inside. */
function netFlask(name: string, c: Ramp, neck: number, mark: (im: Img) => void): SpriteDef {
  return icon(name, (im) => {
    im.rect(4, 0, 6, 1, neck);
    im.rect(4, 2, 6, 3, c[1]);
    disc(im, 5, 7, 4, c);
    line(im, 1, 6, 4, 11, LEATHER[1]);
    line(im, 9, 6, 6, 11, LEATHER[1]);
    im.rect(2, 5, 8, 5, LEATHER[2]);
    mark(im);
  });
}

/** An elixir of the last tiers: a small round flask on a stand, with a band of its color. */
function standVial(name: string, c: Ramp, bead: number): SpriteDef {
  return icon(name, (im) => {
    im.set(5, 0, bead);
    im.set(6, 0, bead);
    im.rect(5, 1, 6, 3, c[3]);
    disc(im, 6, 6, 3, c);
    im.rect(2, 9, 9, 9, GOLD[2]);
    im.rect(3, 10, 3, 11, GOLD[1]);
    im.rect(8, 10, 8, 11, GOLD[1]);
  });
}

/** Tier 7 potions: a gourd with a cord round its waist. */
function gourdPotion(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(5, 0, 6, 1, WOOD[2]);
    disc(im, 6, 3, 2, c);
    disc(im, 6, 8, 3, c);
    im.rect(4, 5, 8, 5, SUN[1]);
    line(im, 9, 5, 11, 9, SUN[2]);
    line(im, 2, 2, 1, 6, SUN[2]);
    im.rect(4, 11, 8, 11, SUN[0]);
  });
}

/** Tier 8 potions: a crowned glass, wide at the top. */
function crownPotion(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    for (const x of [1, 5, 9]) im.rect(x, 0, x + 1, 1, GOLD[2]);
    im.rect(1, 2, 10, 2, GOLD[1]);
    im.rect(2, 3, 9, 7, c[2]);
    im.rect(2, 3, 3, 6, c[3]);
    im.rect(8, 4, 9, 7, c[1]);
    im.rect(4, 8, 7, 8, c[1]);
    im.rect(5, 9, 6, 10, GOLD[1]);
    im.rect(3, 11, 8, 11, GOLD[2]);
  });
}

/** A great essence: the light held between two curved horns. */
function greatEssence(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 5, 3, c);
    im.rect(5, 4, 6, 5, 3);
    line(im, 1, 1, 1, 7, STAR[1]);
    line(im, 1, 7, 4, 10, STAR[2]);
    line(im, 10, 1, 10, 7, STAR[1]);
    line(im, 10, 7, 7, 10, STAR[2]);
    im.rect(4, 10, 7, 11, STAR[1]);
  });
}

/** A pure essence: a drop of it with rays, pale all through. */
function pureEssence(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 6, 0, 3, 6, c[3]);
    line(im, 6, 0, 8, 6, c[3]);
    disc(im, 6, 7, 3, [c[1], c[2], c[3], 3]);
    im.rect(5, 6, 6, 8, 3);
    dots(
      im,
      [
        [0, 3],
        [11, 3],
        [0, 9],
        [11, 9],
        [1, 6],
        [10, 6],
      ],
      GOLD[3],
    );
  });
}

export const TIER78_ICONS: readonly SpriteDef[] = [
  // Materials, tier 7.
  chunkOre('star_iron_ore', STAR, [24, 25, 26, 27], true),
  ingot('star_iron_ingot', STAR),
  icon('salt_coal', (im) => {
    disc(im, 4, 7, 3, [0, 0, 16, 17]);
    disc(im, 8, 5, 3, [0, 0, 16, 17]);
    im.rect(3, 5, 5, 5, 3);
    im.rect(7, 3, 9, 3, 3);
    dots(
      im,
      [
        [2, 7],
        [6, 5],
        [10, 6],
        [5, 9],
      ],
      19,
    );
  }),
  log('ironpalm_log', PALM, SUN),
  plank('ironpalm_plank', PALM),
  icon('viperskin', (im) => {
    line(im, 1, 2, 10, 2, VIPER[1]);
    im.rect(1, 3, 10, 8, VIPER[3]);
    line(im, 1, 9, 10, 9, VIPER[1]);
    for (const x of [2, 5, 8]) {
      im.set(x + 1, 3, VIPER[2]);
      im.rect(x, 4, x + 2, 5, VIPER[2]);
      im.set(x + 1, 6, VIPER[2]);
      im.set(x, 8, VIPER[0]);
    }
  }),
  cloth('viper_leather', VIPER),
  icon('dune_silk', (im) => {
    for (const [x, d] of [
      [2, -1],
      [4, 0],
      [6, 0],
      [8, 1],
      [10, 1],
    ] as const) {
      line(im, 6, 11, x, 3, SUN[1]);
      line(im, x, 3, x + d, 0, SUN[2]);
    }
    im.rect(4, 8, 8, 8, LEATHER[2]);
  }),
  cloth('sunweave', SUN),
  icon('sunstone', (im) => {
    // A six-sided cut stone with a bright table.
    im.rect(4, 1, 7, 1, OPAL[2]);
    im.rect(2, 2, 9, 3, OPAL[2]);
    im.rect(1, 4, 10, 7, OPAL[1]);
    im.rect(2, 8, 9, 9, OPAL[0]);
    im.rect(4, 10, 7, 10, OPAL[0]);
    im.rect(4, 4, 7, 7, 47);
    line(im, 2, 3, 4, 4, 3);
    line(im, 7, 7, 9, 9, GOLD[1]);
  }),
  icon('lapis', (im) => {
    im.rect(2, 3, 9, 9, LAPIS[2]);
    im.rect(3, 2, 7, 2, LAPIS[2]);
    im.rect(2, 3, 4, 4, WATER[2]);
    im.rect(7, 7, 9, 10, LAPIS[0]);
    dots(
      im,
      [
        [5, 5],
        [7, 4],
        [4, 8],
        [8, 6],
        [6, 9],
      ],
      GOLD[2],
    );
  }),
  icon('glass_resin', (im) => {
    disc(im, 3, 4, 2, RESIN);
    disc(im, 8, 3, 2, RESIN);
    disc(im, 6, 8, 3, RESIN);
    dots(
      im,
      [
        [3, 3],
        [8, 2],
        [5, 7],
      ],
      3,
    );
  }),
  icon('sinew_cord', (im) => {
    line(im, 1, 10, 10, 1, ROSE[3]);
    line(im, 2, 10, 10, 2, 38);
    line(im, 1, 3, 8, 10, ROSE[3]);
    line(im, 2, 3, 9, 10, 37);
    im.rect(4, 5, 7, 7, 39);
  }),
  // Materials, tier 8.
  icon('skystone_ore', (im) => {
    im.rect(2, 1, 9, 4, STONE[3]);
    im.rect(3, 5, 8, 6, STONE[2]);
    im.rect(5, 7, 7, 8, STONE[1]);
    im.rect(3, 2, 4, 3, SKY[2]);
    im.rect(6, 3, 8, 4, SKY[1]);
    // It floats: a shadow well below it.
    im.rect(4, 11, 7, 11, STONE[0]);
  }),
  ingot('skysteel_ingot', SKYSTEEL),
  icon('white_coal', (im) => {
    disc(im, 4, 5, 3, [18, 19, 31, 3]);
    disc(im, 8, 8, 3, [18, 19, 31, 3]);
    line(im, 3, 6, 5, 4, FIRE[2]);
    line(im, 7, 9, 9, 7, FIRE[2]);
  }),
  log('crownwood_log', FLAX, CROWN),
  plank('crownwood_plank', [44, 45, 47, 3]),
  fiber('stormhide', STORM),
  cloth('storm_leather', STORM),
  icon('cloudflax', (im) => {
    line(im, 6, 5, 6, 11, LEAF[3]);
    disc(im, 3, 3, 2, FLAX);
    disc(im, 6, 2, 2, FLAX);
    disc(im, 9, 4, 2, FLAX);
    dots(
      im,
      [
        [3, 3],
        [6, 2],
        [9, 4],
      ],
      WATER[2],
    );
  }),
  cloth('skycloth', SKY),
  icon('diamond', (im) => {
    im.rect(3, 2, 8, 2, 3);
    im.rect(1, 3, 10, 4, 31);
    im.rect(2, 5, 9, 5, 15);
    im.rect(3, 6, 8, 6, 31);
    im.rect(4, 7, 7, 7, 15);
    im.rect(5, 8, 6, 9, 31);
    line(im, 4, 3, 5, 8, 3);
    line(im, 8, 3, 6, 8, 14);
  }),
  icon('star_sapphire', (im) => {
    disc(im, 6, 6, 5, [12, 12, 13, 14]);
    line(im, 6, 3, 6, 9, 3);
    line(im, 3, 5, 9, 7, 3);
    line(im, 9, 5, 3, 7, 3);
  }),
  icon('gold_wire', (im) => {
    for (const y of [2, 5, 8]) {
      im.rect(2, y, 9, y, WIRE[2]);
      im.rect(2, y + 1, 9, y + 1, WIRE[1]);
      im.set(1, y + 1, WIRE[0]);
      im.set(10, y, WIRE[3]);
    }
    line(im, 9, 10, 11, 11, WIRE[3]);
  }),
  icon('silver_sap', (im) => {
    im.rect(4, 0, 7, 3, WOOD[1]);
    im.rect(4, 0, 4, 3, WOOD[3]);
    line(im, 6, 4, 6, 6, SAP[2]);
    disc(im, 6, 8, 2, SAP);
    im.set(5, 7, 3);
  }),
  ...(['ember', 'tide', 'gale', 'stone'] as const).flatMap((e, k) => {
    const c = [FIRE, WATER, LEAF, STONE][k] as Ramp;
    return [greatEssence(`essence_${e}_great`, c), pureEssence(`essence_${e}_pure`, c)];
  }),
  // Weapons, tier 7.
  swordGuarded('sword_star_iron', STAR, OPAL),
  icon('scimitar_glass', (im) => {
    line(im, 10, 1, 10, 4, RESIN[3]);
    line(im, 10, 4, 6, 8, RESIN[2]);
    line(im, 9, 1, 9, 4, RESIN[2]);
    line(im, 9, 4, 5, 8, RESIN[1]);
    line(im, 11, 2, 11, 5, RESIN[1]);
    line(im, 3, 6, 6, 9, STAR[1]);
    line(im, 4, 9, 2, 11, VIPER[1]);
  }),
  maulIcon('maul_star_iron', PALM, STAR),
  icon('maul_sun', (im) => {
    line(im, 1, 11, 5, 7, PALM[2]);
    disc(im, 7, 4, 4, STAR);
    disc(im, 7, 4, 2, OPAL);
    dots(
      im,
      [
        [7, 0],
        [11, 4],
        [3, 4],
        [7, 8],
      ],
      GOLD[2],
    );
  }),
  spear('spear_star_iron', PALM, STAR),
  icon('lance_sand', (im) => {
    line(im, 0, 11, 11, 0, SUN[1]);
    line(im, 1, 11, 8, 4, SUN[2]);
    line(im, 7, 3, 11, 0, STAR[3]);
    line(im, 2, 7, 5, 10, PALM[1]);
    line(im, 3, 6, 6, 9, PALM[2]);
  }),
  bowIcon('bow_ironpalm', PALM, STONE[3]),
  icon('bow_mirage', (im) => {
    line(im, 3, 0, 9, 5, RESIN[2]);
    line(im, 9, 6, 3, 11, RESIN[2]);
    for (const y of [1, 4, 7, 10]) im.set(y < 6 ? y + 3 : 14 - y, y, STAR[3]);
    line(im, 3, 0, 3, 11, 3);
    im.rect(8, 5, 10, 6, STAR[1]);
  }),
  wrapsIcon('wraps_viper', VIPER),
  icon('claws_scorpion', (im) => {
    im.rect(3, 7, 8, 10, STAR[1]);
    im.rect(3, 7, 8, 7, STAR[2]);
    line(im, 3, 6, 1, 3, STAR[2]);
    line(im, 1, 3, 3, 0, STAR[3]);
    line(im, 8, 6, 10, 3, STAR[2]);
    line(im, 10, 3, 8, 0, STAR[3]);
    im.rect(5, 8, 6, 9, OPAL[2]);
  }),
  // Weapons, tier 8.
  swordGuarded('sword_skysteel', SKYSTEEL, SAPPHIRE),
  icon('sword_herald', (im) => {
    line(im, 10, 0, 4, 6, SKY[3]);
    line(im, 11, 1, 5, 7, SKY[2]);
    for (const k of [1, 3, 5]) im.set(10 - k, 1 + k, WIRE[2]);
    line(im, 2, 5, 6, 9, WIRE[2]);
    line(im, 3, 8, 1, 10, WIRE[1]);
    im.set(0, 11, OPAL[1]);
  }),
  maulIcon('maul_skysteel', CROWN, SKYSTEEL),
  icon('maul_keystone', (im) => {
    line(im, 1, 11, 6, 6, CROWN[1]);
    im.rect(2, 0, 11, 1, STONE[3]);
    im.rect(3, 2, 10, 4, STONE[2]);
    im.rect(4, 5, 9, 7, STONE[2]);
    im.rect(4, 5, 4, 7, STONE[3]);
    im.rect(9, 2, 10, 4, STONE[1]);
    im.rect(6, 2, 7, 5, WIRE[2]);
  }),
  spear('spear_skysteel', CROWN, SKYSTEEL),
  icon('pike_banner', (im) => {
    line(im, 1, 11, 9, 1, CROWN[1]);
    line(im, 2, 11, 9, 2, CROWN[2]);
    im.rect(9, 0, 10, 1, SKY[3]);
    im.rect(2, 2, 6, 6, OPAL[1]);
    im.rect(2, 2, 6, 2, OPAL[2]);
    im.rect(2, 7, 3, 8, OPAL[1]);
    im.rect(5, 7, 5, 7, OPAL[1]);
  }),
  bowIcon('bow_crownwood', CROWN, ROSE[3]),
  icon('bow_horizon', (im) => {
    line(im, 0, 7, 3, 4, CROWN[1]);
    line(im, 3, 4, 8, 4, CROWN[2]);
    line(im, 8, 4, 11, 7, CROWN[1]);
    line(im, 3, 3, 8, 3, WIRE[2]);
    line(im, 0, 8, 11, 8, SKY[3]);
    im.rect(5, 2, 6, 5, SKY[1]);
  }),
  wrapsIcon('wraps_storm', STORM),
  icon('gauntlets_king', (im) => {
    im.rect(2, 4, 9, 10, SKY[2]);
    im.rect(2, 4, 3, 9, SKY[3]);
    for (const x of [2, 4, 6, 8]) im.rect(x, 1, x, 3, SKY[2]);
    im.rect(10, 5, 10, 7, SKY[1]);
    im.rect(2, 8, 9, 8, WIRE[2]);
    im.rect(1, 10, 10, 11, WIRE[1]);
    im.set(5, 6, OPAL[1]);
  }),
  // Shields.
  icon('shield_star_iron', (im) => {
    disc(im, 6, 6, 5, STAR);
    disc(im, 6, 6, 2, PALM);
    for (const [x, y] of [
      [6, 1],
      [1, 6],
      [10, 6],
      [6, 10],
    ] as const)
      im.set(x, y, STAR[3]);
  }),
  icon('shield_mirror', (im) => {
    im.rect(2, 0, 9, 11, PALM[1]);
    im.rect(3, 1, 8, 10, 31);
    line(im, 3, 5, 7, 1, 3);
    line(im, 3, 6, 8, 1, 3);
    line(im, 5, 10, 8, 7, 15);
    im.rect(2, 0, 9, 0, GOLD[2]);
  }),
  icon('shield_skysteel', (im) => {
    im.rect(1, 1, 10, 5, SKY[1]);
    im.rect(2, 6, 9, 8, SKY[1]);
    im.rect(4, 9, 7, 10, SKY[0]);
    im.rect(1, 1, 10, 1, SKY[3]);
    im.rect(4, 3, 7, 6, WIRE[2]);
    im.rect(5, 7, 6, 7, WIRE[1]);
    im.rect(4, 3, 4, 3, WIRE[3]);
  }),
  icon('shield_gatehouse', (im) => {
    im.rect(1, 1, 10, 11, STONE[2]);
    for (const x of [1, 5, 9]) im.rect(x, 0, x + 1, 0, STONE[3]);
    im.rect(1, 1, 1, 11, STONE[3]);
    im.rect(3, 3, 8, 4, 0);
    im.rect(3, 6, 8, 11, CROWN[1]);
    im.rect(5, 6, 5, 11, CROWN[0]);
  }),
  // Caster cloth.
  hood('hood_sunweave', SUN),
  tunic('robe_sunweave', SUN),
  skirt('skirt_sunweave', SUN),
  hood('hood_skycloth', SKY),
  tunic('robe_skycloth', SKY),
  skirt('skirt_skycloth', SKY),
  // Light leather.
  hood('cap_viper', VIPER),
  tunic('jerkin_viper', VIPER, false),
  trousers('chaps_viper', VIPER),
  hood('cap_storm', STORM),
  tunic('jerkin_storm', STORM, false),
  icon('chaps_storm', (im) => {
    im.rect(2, 1, 9, 2, STORM[3]);
    im.rect(2, 3, 5, 10, STORM[2]);
    im.rect(7, 3, 9, 10, STORM[2]);
    im.rect(5, 3, 5, 9, STORM[1]);
    im.rect(9, 3, 9, 9, STORM[1]);
    line(im, 3, 5, 4, 7, 47);
    line(im, 4, 7, 3, 9, 47);
    im.rect(1, 10, 5, 10, STORM[0]);
    im.rect(7, 10, 10, 10, STORM[0]);
  }),
  // Heavy metal.
  helm('helm_star_iron', STAR),
  mail('cuirass_star_iron', STAR),
  trousers('greaves_star_iron', STAR),
  helm('helm_skysteel', SKYSTEEL, true),
  mail('cuirass_skysteel', SKYSTEEL),
  trousers('greaves_skysteel', SKYSTEEL),
  // Accessories.
  icon('ring_sunstone', (im) => {
    disc(im, 6, 8, 3, STAR);
    im.rect(5, 7, 7, 9, null);
    im.rect(3, 1, 8, 4, OPAL[2]);
    im.rect(4, 2, 7, 3, 47);
    im.set(3, 1, 3);
    im.rect(4, 5, 7, 5, GOLD[1]);
  }),
  icon('amulet_lapis', (im) => {
    line(im, 2, 0, 5, 4, ROSE[3]);
    line(im, 10, 0, 7, 4, ROSE[3]);
    disc(im, 6, 7, 3, [12, 12, 13, 14]);
    im.set(5, 6, GOLD[2]);
    im.set(7, 8, GOLD[2]);
  }),
  icon('sash_silk', (im) => {
    im.rect(0, 3, 11, 6, SUN[1]);
    im.rect(0, 3, 11, 3, SUN[2]);
    im.rect(7, 2, 9, 7, OPAL[1]);
    im.rect(7, 7, 8, 11, SUN[1]);
    im.rect(9, 8, 10, 10, SUN[2]);
  }),
  icon('ring_diamond', (im) => {
    disc(im, 6, 8, 3, WIRE);
    im.rect(5, 7, 7, 9, null);
    im.rect(4, 0, 8, 1, 3);
    im.rect(3, 2, 9, 2, 31);
    im.rect(4, 3, 8, 3, 15);
    im.rect(5, 4, 7, 4, 14);
    im.rect(5, 1, 6, 1, 15);
  }),
  icon('amulet_sapphire', (im) => {
    line(im, 1, 0, 5, 5, WIRE[2]);
    line(im, 10, 0, 7, 5, WIRE[2]);
    im.rect(4, 5, 8, 10, WIRE[1]);
    im.rect(5, 6, 7, 9, SAPPHIRE[1]);
    im.set(6, 7, 3);
    im.set(5, 8, SAPPHIRE[2]);
  }),
  icon('belt_gold', (im) => {
    for (let x = 0; x <= 11; x++) {
      im.set(x, 4 + (x % 2), WIRE[3]);
      im.set(x, 6 + (x % 2), WIRE[2]);
      im.set(x, 5 + (x % 2), WIRE[1]);
    }
    im.rect(4, 3, 7, 8, STORM[1]);
    im.rect(5, 4, 6, 7, WIRE[3]);
  }),
  // Tools.
  pick('pick_star_iron', STAR, PALM),
  axe('axe_star_iron', STAR),
  sickle('sickle_star_iron', STAR, PALM),
  rod('rod_ironpalm', PALM),
  hammer('hammer_star_iron', STAR),
  pick('pick_skysteel', SKYSTEEL, GRIP),
  axe('axe_skysteel', SKYSTEEL),
  sickle('sickle_skysteel', SKYSTEEL, GRIP),
  rod('rod_crownwood', CROWN),
  hammer('hammer_skysteel', SKYSTEEL),
  // Special pieces.
  icon('water_skin', (im) => {
    im.rect(7, 0, 9, 1, WOOD[2]);
    im.rect(6, 2, 8, 3, VIPER[1]);
    disc(im, 5, 7, 4, VIPER);
    line(im, 1, 4, 6, 2, LEATHER[1]);
    im.rect(4, 6, 6, 8, WATER[2]);
    im.set(4, 6, WATER[3]);
  }),
  icon('cloak_shade', (im) => {
    im.rect(4, 0, 7, 2, SUN[1]);
    im.rect(3, 3, 8, 5, SUN[1]);
    im.rect(2, 6, 9, 8, SUN[1]);
    im.rect(1, 9, 10, 11, SUN[1]);
    line(im, 4, 3, 2, 11, SUN[2]);
    line(im, 6, 1, 6, 11, SUN[0]);
    im.rect(5, 1, 6, 2, 16);
  }),
  icon('glasses_smoked', (im) => {
    disc(im, 3, 6, 2, [0, 16, 16, 18]);
    disc(im, 9, 6, 2, [0, 16, 16, 18]);
    im.rect(5, 5, 7, 5, STAR[3]);
    line(im, 0, 4, 1, 5, STAR[3]);
    im.set(11, 4, STAR[3]);
    im.set(3, 5, 3);
    im.set(9, 5, 3);
  }),
  icon('boots_feather', (im) => {
    im.rect(3, 1, 6, 7, STORM[2]);
    im.rect(3, 1, 3, 7, STORM[3]);
    im.rect(3, 8, 10, 10, STORM[2]);
    im.rect(3, 11, 10, 11, STORM[0]);
    line(im, 7, 5, 11, 1, 3);
    line(im, 7, 6, 11, 3, 31);
    line(im, 7, 7, 10, 5, 3);
  }),
  icon('stone_caller', (im) => {
    disc(im, 6, 4, 3, [17, 18, 19, 15]);
    line(im, 2, 1, 9, 7, WIRE[2]);
    line(im, 9, 1, 3, 7, WIRE[1]);
    im.rect(5, 8, 6, 11, WIRE[2]);
    im.rect(4, 11, 7, 11, WIRE[1]);
  }),
  // Potions, elixirs and bombs.
  gourdPotion('potion_health_7', FIRE),
  gourdPotion('potion_stamina_7', LEAF),
  gourdPotion('potion_focus_7', WATER),
  gourdPotion('potion_ward_7', STONE),
  icon('cooling_tonic', (im) => {
    im.rect(3, 3, 8, 10, 31);
    im.rect(3, 3, 4, 10, 3);
    im.rect(4, 5, 7, 9, WATER[3]);
    im.rect(5, 6, 6, 7, 3);
    line(im, 7, 0, 5, 5, LEAF[2]);
    im.rect(8, 1, 9, 2, LEAF[3]);
    im.rect(2, 11, 9, 11, WATER[1]);
  }),
  crownPotion('potion_health_8', FIRE),
  crownPotion('potion_stamina_8', LEAF),
  crownPotion('potion_focus_8', WATER),
  crownPotion('potion_ward_8', STONE),
  icon('potion_full_8', (im) => {
    im.rect(4, 0, 7, 1, GOLD[2]);
    im.rect(2, 2, 9, 10, 31);
    im.rect(3, 3, 8, 4, FIRE[1]);
    im.rect(3, 5, 8, 6, LEAF[2]);
    im.rect(3, 7, 8, 9, WATER[2]);
    im.rect(3, 3, 3, 9, 3);
    im.rect(3, 11, 8, 11, GOLD[1]);
  }),
  standVial('elixir_cool', WATER, 3),
  standVial('elixir_clear_eye', RESIN, WATER[1]),
  standVial('elixir_light_foot', FLAX, LEAF[2]),
  standVial('elixir_sure_hand', ROSE, GOLD[2]),
  netFlask('flask_sand', [44, 45, 46, 47], WOOD[2], (im) => {
    im.rect(3, 8, 7, 9, 45);
    im.set(4, 6, 3);
  }),
  netFlask('flask_glass', [13, 15, 31, 3], METAL[1], (im) => {
    line(im, 3, 9, 5, 6, 3);
    line(im, 5, 9, 7, 7, 13);
  }),
  netFlask('flask_storm', [24, 25, 25, 26], GOLD[2], (im) => {
    line(im, 6, 5, 4, 8, 47);
    line(im, 4, 8, 6, 8, 47);
    line(im, 6, 8, 4, 11, 47);
  }),
  netFlask('flask_quiet', [28, 29, 29, 30], 3, (im) => {
    im.rect(3, 7, 7, 7, 3);
    im.set(5, 6, 28);
  }),
  // Arrows: a broad dark head on a red shaft, and a gold shaft with a winged pale head.
  icon('arrow_t5', (im) => {
    line(im, 1, 10, 7, 4, PALM[2]);
    line(im, 2, 10, 7, 5, PALM[1]);
    im.rect(7, 2, 10, 4, STAR[1]);
    im.rect(8, 1, 11, 2, STAR[2]);
    im.set(11, 0, STAR[3]);
    im.rect(0, 8, 1, 9, SUN[2]);
    im.rect(2, 10, 3, 11, SUN[2]);
  }),
  icon('arrow_t6', (im) => {
    line(im, 1, 10, 8, 3, CROWN[1]);
    line(im, 8, 3, 11, 0, SKY[3]);
    line(im, 6, 1, 9, 3, SKY[2]);
    line(im, 8, 3, 10, 5, SKY[2]);
    im.rect(0, 7, 1, 9, SKY[2]);
    im.rect(2, 10, 4, 11, SKY[2]);
  }),
];
