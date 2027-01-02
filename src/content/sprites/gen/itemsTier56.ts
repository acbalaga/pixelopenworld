import type { SpriteDef } from '../types';
import type { Img } from './img';
import {
  CREAM,
  FIRE,
  GOLD,
  LEAF,
  LEATHER,
  METAL,
  ROSE,
  STONE,
  VIOLET,
  WATER,
  WOOD,
  disc,
  icon,
  line,
  type Ramp,
} from './iconKit';
import { axe, cap, hammer, hood, ring, skirt, spear } from './gearShapes';
import {
  bowIcon,
  chunkOre,
  cloth,
  fiber,
  gem,
  helm,
  ingot,
  log,
  mail,
  maulIcon,
  pick,
  plank,
  rod,
  sickle,
  swordGuarded,
  trousers,
  tunic,
  wrapsIcon,
} from './items';

/**
 * Tier 5 and 6 item icons (design/15, POW-M9-10A). The common line recolors its family's shape
 * with the tier's metal or wood; each finer piece has a shape of its own. Sunken Mire is rust,
 * moss and amber. Frostspine is pale blue, snow and violet shade.
 */
/** Bog iron: rust over dark metal. */
const BOG: Ramp = [4, 32, 33, 21];
/** Bog oak: near-black wood with an ochre grain. */
const BOAK: Ramp = [0, 16, 32, 45];
const EEL: Ramp = [16, 8, 9, 14];
const WAX: Ramp = [8, 9, 45, 11];
const REED: Ramp = [9, 45, 11, 47];
const AMBER: Ramp = [44, 22, 46, 23];
/** Froststeel: bright blue-white metal. */
const FROST: Ramp = [13, 15, 3, 3];
const CLOUD: Ramp = [37, 38, 39, 3];
const RIME: Ramp = [12, 18, 15, 31];
const SNOW: Ramp = [18, 19, 3, 31];
const TOPAZ: Ramp = [12, 13, 15, 3];
const MOON: Ramp = [25, 27, 3, 43];

type Pts = readonly (readonly [number, number])[];
const dots = (im: Img, pts: Pts, c: number): void => {
  for (const [x, y] of pts) im.set(x, y, c);
};

/** A stoppered flask for throwing: a round bulb, a rag or a wire at the neck, and a mark inside. */
function throwFlask(name: string, c: Ramp, neck: number, mark: (im: Img) => void): SpriteDef {
  return icon(name, (im) => {
    im.rect(7, 0, 9, 1, neck);
    im.rect(6, 2, 7, 3, STONE[3]);
    disc(im, 5, 7, 4, c);
    mark(im);
  });
}

/** An elixir: a slim twisted vial that leans, with a bead of its color on the stopper. */
function elixirVial(name: string, c: Ramp, bead: number): SpriteDef {
  return icon(name, (im) => {
    im.rect(8, 0, 10, 1, bead);
    line(im, 8, 2, 3, 8, c[3]);
    line(im, 9, 2, 4, 9, c[2]);
    line(im, 9, 3, 5, 9, c[2]);
    line(im, 10, 3, 6, 9, c[1]);
    im.rect(1, 9, 6, 10, c[1]);
    im.rect(1, 9, 3, 9, c[3]);
  });
}

/** Tier 5 potions: a squat clay pot under a cloth cap. */
function potPotion(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(3, 1, 8, 2, REED[2]);
    im.rect(4, 3, 7, 3, REED[1]);
    im.rect(1, 4, 10, 9, c[2]);
    im.rect(1, 4, 2, 8, c[3]);
    im.rect(9, 5, 10, 9, c[1]);
    im.rect(3, 5, 8, 7, REED[3]);
    im.rect(4, 6, 7, 6, c[1]);
    im.rect(2, 10, 9, 10, c[1]);
  });
}

/** Tier 6 potions: a tall horn of blue glass on a silver foot. */
function hornPotion(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    im.rect(2, 0, 9, 1, SNOW[1]);
    im.rect(3, 2, 8, 4, c[2]);
    im.rect(4, 5, 7, 7, c[2]);
    im.rect(3, 2, 4, 4, c[3]);
    im.rect(8, 2, 8, 4, c[1]);
    im.rect(5, 8, 6, 8, c[1]);
    im.rect(3, 9, 8, 9, SNOW[3]);
    im.rect(2, 10, 9, 10, SNOW[0]);
  });
}

/** An old essence: the light held in a cage of dark wood. */
function oldEssence(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    disc(im, 6, 6, 3, c);
    im.rect(1, 1, 10, 1, BOAK[2]);
    im.rect(1, 10, 10, 10, BOAK[2]);
    im.rect(1, 1, 1, 10, BOAK[3]);
    im.rect(10, 1, 10, 10, BOAK[1]);
    im.rect(6, 1, 6, 3, BOAK[3]);
    im.rect(6, 9, 6, 10, BOAK[3]);
  });
}

/** A high essence: a star of it, pale at the points. */
function highEssence(name: string, c: Ramp): SpriteDef {
  return icon(name, (im) => {
    line(im, 6, 0, 6, 11, c[3]);
    line(im, 0, 6, 11, 6, c[3]);
    disc(im, 6, 6, 3, c);
    im.rect(5, 5, 7, 7, 3);
    dots(
      im,
      [
        [2, 2],
        [9, 2],
        [2, 9],
        [9, 9],
      ],
      SNOW[3],
    );
  });
}

export const TIER56_ICONS: readonly SpriteDef[] = [
  // Materials, tier 5.
  chunkOre('bog_iron_ore', BOAK, FIRE, true),
  ingot('bog_iron_ingot', BOG),
  icon('peat_brick', (im) => {
    im.rect(1, 2, 9, 5, 5);
    im.rect(1, 2, 9, 2, 6);
    im.rect(2, 6, 10, 9, 4);
    im.rect(2, 6, 10, 6, 5);
    dots(
      im,
      [
        [3, 4],
        [6, 3],
        [8, 5],
        [4, 8],
        [7, 7],
        [9, 9],
      ],
      LEAF[2],
    );
  }),
  log('bog_oak_log', BOAK, REED),
  plank('bog_oak_plank', BOAK),
  icon('eelskin', (im) => {
    line(im, 2, 1, 8, 3, EEL[3]);
    line(im, 2, 2, 8, 4, EEL[2]);
    line(im, 9, 4, 4, 6, EEL[2]);
    line(im, 9, 5, 3, 7, EEL[3]);
    line(im, 3, 8, 9, 10, EEL[2]);
    line(im, 3, 7, 10, 10, EEL[1]);
    im.set(2, 1, GOLD[3]);
  }),
  cloth('eelskin_leather', EEL),
  icon('bog_cotton', (im) => {
    line(im, 4, 5, 5, 11, LEAF[2]);
    line(im, 8, 4, 6, 11, LEAF[1]);
    disc(im, 3, 3, 2, SNOW);
    disc(im, 8, 2, 2, SNOW);
    disc(im, 6, 6, 1, SNOW);
  }),
  cloth('waxed_cloth', WAX),
  icon('amber', (im) => {
    im.rect(3, 2, 8, 9, AMBER[2]);
    im.rect(2, 4, 9, 8, AMBER[2]);
    im.rect(3, 3, 5, 5, AMBER[3]);
    im.rect(7, 7, 9, 8, AMBER[1]);
    im.rect(4, 10, 7, 10, AMBER[1]);
    // The fly in it.
    im.rect(5, 6, 6, 6, 0);
    im.set(4, 5, 0);
    im.set(7, 7, 0);
  }),
  icon('jet', (im) => {
    im.rect(3, 3, 8, 8, 16);
    im.rect(2, 5, 9, 7, 16);
    im.rect(4, 2, 6, 3, 1);
    im.rect(3, 4, 5, 4, 27);
    im.set(4, 5, 27);
    im.rect(6, 8, 8, 9, 24);
  }),
  icon('bog_tar', (im) => {
    im.rect(2, 3, 9, 10, WOOD[2]);
    im.rect(2, 3, 3, 10, WOOD[3]);
    im.rect(2, 5, 9, 5, METAL[1]);
    im.rect(2, 8, 9, 8, METAL[1]);
    im.rect(2, 1, 9, 3, 16);
    im.rect(4, 4, 4, 7, 16);
    im.rect(7, 4, 7, 5, 16);
  }),
  icon('reed_cord', (im) => {
    disc(im, 6, 6, 4, REED);
    im.rect(5, 5, 7, 7, null);
    line(im, 2, 4, 4, 2, REED[1]);
    line(im, 2, 8, 4, 10, REED[1]);
    line(im, 8, 2, 10, 4, REED[1]);
    line(im, 9, 9, 11, 11, REED[3]);
  }),
  // Materials, tier 6.
  chunkOre('rime_ore', METAL, SNOW, true),
  ingot('froststeel_ingot', FROST),
  icon('blue_coal', (im) => {
    disc(im, 4, 4, 3, [12, 12, 16, 17]);
    disc(im, 7, 8, 3, [12, 12, 16, 17]);
    im.set(4, 4, WATER[3]);
    im.set(3, 5, WATER[2]);
    im.set(7, 7, 3);
    im.set(8, 8, WATER[3]);
    im.set(6, 9, WATER[2]);
  }),
  log('cloud_pine_log', CLOUD, RIME),
  plank('cloud_pine_plank', CLOUD),
  fiber('rimehide', RIME),
  cloth('rime_leather', RIME),
  icon('snow_wool', (im) => {
    disc(im, 4, 5, 3, SNOW);
    disc(im, 8, 5, 3, SNOW);
    disc(im, 6, 8, 3, SNOW);
    line(im, 4, 5, 6, 6, 18);
    line(im, 7, 8, 9, 7, 18);
  }),
  cloth('snowfelt', SNOW),
  gem('blue_topaz', TOPAZ),
  icon('moonstone', (im) => {
    disc(im, 6, 6, 4, MOON);
    disc(im, 8, 5, 3, [27, 27, 26, 26]);
  }),
  icon('horn_glue', (im) => {
    im.rect(1, 5, 10, 9, CREAM[1]);
    im.rect(1, 5, 10, 5, CREAM[3]);
    im.rect(2, 10, 9, 10, CREAM[0]);
    im.rect(3, 6, 8, 7, 39);
    line(im, 7, 5, 10, 0, WOOD[2]);
    line(im, 8, 5, 11, 0, WOOD[3]);
  }),
  icon('ice_rope', (im) => {
    for (let k = 0; k < 3; k++) {
      line(im, 1, 2 + k * 3, 10, 1 + k * 3, FROST[2]);
      line(im, 1, 3 + k * 3, 10, 2 + k * 3, FROST[1]);
      for (let x = 2; x <= 10; x += 3) im.set(x, 2 + k * 3, 3);
    }
    line(im, 10, 9, 11, 11, FROST[2]);
  }),
  ...(['ember', 'tide', 'gale', 'stone'] as const).flatMap((e, k) => {
    const c = [FIRE, WATER, CREAM, STONE][k] as Ramp;
    return [oldEssence(`essence_${e}_old`, c), highEssence(`essence_${e}_high`, c)];
  }),
  // Weapons.
  swordGuarded('sword_bog_iron', BOG, REED),
  icon('reed_blade', (im) => {
    line(im, 11, 0, 4, 9, REED[2]);
    line(im, 10, 0, 3, 9, REED[3]);
    line(im, 11, 1, 6, 8, REED[1]);
    im.rect(1, 8, 5, 8, BOG[2]);
    line(im, 3, 9, 1, 11, BOAK[3]);
  }),
  maulIcon('maul_bog_iron', BOAK, BOG),
  icon('maul_sluice', (im) => {
    line(im, 1, 11, 6, 6, BOAK[3]);
    im.rect(3, 1, 10, 7, BOAK[2]);
    im.rect(3, 1, 10, 1, BOAK[3]);
    im.rect(3, 3, 10, 3, BOG[3]);
    im.rect(3, 6, 10, 6, BOG[3]);
    im.rect(5, 1, 5, 7, 5);
    im.rect(8, 1, 8, 7, 5);
  }),
  spear('spear_bog_iron', BOAK, BOG),
  icon('eel_fork', (im) => {
    line(im, 1, 11, 7, 5, BOAK[3]);
    line(im, 2, 11, 7, 6, BOAK[2]);
    line(im, 5, 4, 8, 7, BOG[3]);
    line(im, 5, 3, 7, 1, METAL[2]);
    line(im, 7, 5, 10, 2, METAL[2]);
    line(im, 9, 7, 11, 5, METAL[2]);
    im.set(8, 1, METAL[3]);
    im.set(11, 2, METAL[3]);
    im.set(11, 4, METAL[3]);
  }),
  bowIcon('bow_bog_oak', [0, 16, 33, 32], REED[3]),
  icon('bow_heron', (im) => {
    line(im, 3, 0, 8, 3, STONE[2]);
    line(im, 8, 4, 8, 7, STONE[1]);
    line(im, 8, 8, 3, 11, STONE[2]);
    line(im, 9, 3, 9, 8, STONE[3]);
    line(im, 3, 0, 3, 11, REED[3]);
    im.rect(8, 1, 11, 2, WATER[3]);
    im.rect(8, 9, 11, 10, WATER[3]);
    im.set(2, 0, GOLD[2]);
    im.set(2, 11, GOLD[2]);
  }),
  wrapsIcon('wraps_eelskin', EEL),
  icon('knuckles_toad', (im) => {
    im.rect(1, 5, 10, 9, LEAF[2]);
    im.rect(1, 5, 10, 5, LEAF[3]);
    im.rect(2, 10, 9, 10, LEAF[1]);
    disc(im, 3, 3, 1, REED);
    disc(im, 8, 3, 1, REED);
    im.set(3, 3, 0);
    im.set(8, 3, 0);
    im.rect(3, 7, 8, 7, BOG[1]);
    dots(
      im,
      [
        [2, 8],
        [5, 6],
        [9, 6],
      ],
      BOG[3],
    );
  }),
  swordGuarded('sword_froststeel', FROST, VIOLET),
  icon('saber_ice', (im) => {
    line(im, 5, 0, 9, 4, FROST[3]);
    line(im, 9, 4, 8, 7, FROST[2]);
    line(im, 6, 0, 10, 4, FROST[2]);
    line(im, 10, 4, 7, 8, FROST[1]);
    im.rect(4, 8, 9, 8, SNOW[1]);
    line(im, 6, 9, 5, 11, RIME[1]);
    line(im, 7, 9, 6, 11, RIME[2]);
  }),
  maulIcon('maul_froststeel', CLOUD, FROST),
  icon('maul_avalanche', (im) => {
    line(im, 1, 11, 5, 7, CLOUD[1]);
    disc(im, 7, 4, 4, SNOW);
    line(im, 4, 2, 9, 7, FROST[1]);
    line(im, 8, 1, 10, 4, FROST[1]);
    im.set(7, 4, STONE[1]);
  }),
  spear('spear_froststeel', CLOUD, FROST),
  icon('pike_ice', (im) => {
    line(im, 0, 11, 6, 5, CLOUD[1]);
    line(im, 1, 11, 7, 5, CLOUD[3]);
    line(im, 6, 5, 11, 0, FROST[2]);
    line(im, 7, 5, 11, 1, FROST[3]);
    line(im, 6, 4, 10, 0, FROST[3]);
    im.rect(4, 5, 5, 6, VIOLET[2]);
    im.rect(6, 7, 7, 7, VIOLET[2]);
  }),
  bowIcon('bow_cloud_pine', CLOUD, WATER[2]),
  icon('bow_summit', (im) => {
    line(im, 2, 1, 6, 1, CLOUD[1]);
    line(im, 6, 1, 9, 5, FROST[2]);
    line(im, 9, 6, 6, 10, FROST[2]);
    line(im, 6, 10, 2, 10, CLOUD[1]);
    line(im, 7, 1, 10, 5, FROST[1]);
    line(im, 10, 6, 7, 10, FROST[1]);
    line(im, 2, 1, 2, 10, 3);
    im.rect(8, 5, 11, 6, VIOLET[2]);
  }),
  wrapsIcon('wraps_rime', RIME),
  icon('wraps_claw', (im) => {
    im.rect(2, 6, 9, 10, RIME[1]);
    im.rect(2, 6, 9, 6, RIME[3]);
    im.rect(2, 10, 9, 10, RIME[0]);
    for (const x of [2, 5, 8]) {
      line(im, x, 5, x + 1, 1, FROST[3]);
      line(im, x + 1, 5, x + 2, 1, FROST[1]);
    }
  }),
  // Shields.
  icon('shield_bog_iron', (im) => {
    im.rect(1, 1, 10, 7, BOG[2]);
    im.rect(2, 8, 9, 9, BOG[1]);
    im.rect(4, 10, 7, 10, BOG[1]);
    im.rect(1, 1, 10, 1, BOG[3]);
    im.rect(1, 1, 1, 7, BOG[3]);
    disc(im, 6, 5, 2, BOAK);
    im.set(6, 5, REED[3]);
  }),
  icon('shield_snapback', (im) => {
    disc(im, 6, 6, 5, LEAF);
    line(im, 6, 1, 6, 10, LEAF[0]);
    line(im, 2, 4, 9, 4, LEAF[0]);
    line(im, 2, 8, 9, 8, LEAF[0]);
    im.rect(5, 5, 7, 7, REED[1]);
    im.set(6, 6, REED[3]);
  }),
  icon('shield_froststeel', (im) => {
    im.rect(1, 1, 10, 6, FROST[1]);
    im.rect(2, 7, 9, 8, FROST[1]);
    im.rect(4, 9, 7, 10, FROST[0]);
    im.rect(1, 1, 4, 6, FROST[2]);
    im.rect(1, 1, 10, 1, FROST[3]);
    line(im, 6, 2, 6, 9, 3);
    line(im, 3, 4, 9, 4, 3);
  }),
  icon('shield_gate', (im) => {
    im.rect(1, 0, 10, 11, CLOUD[2]);
    for (const x of [3, 6, 9]) im.rect(x, 0, x, 11, CLOUD[0]);
    im.rect(1, 2, 10, 3, FROST[1]);
    im.rect(1, 8, 10, 9, FROST[1]);
    im.rect(5, 5, 6, 6, VIOLET[2]);
  }),
  // Caster cloth.
  hood('hood_waxed', WAX),
  tunic('robe_waxed', WAX),
  skirt('skirt_waxed', WAX),
  hood('hood_snowfelt', SNOW),
  tunic('robe_snowfelt', SNOW),
  skirt('skirt_snowfelt', SNOW),
  // Light leather.
  cap('cap_eelskin', EEL),
  tunic('jerkin_eelskin', EEL, false),
  trousers('chaps_eelskin', EEL),
  cap('cap_rime', RIME),
  tunic('jerkin_rime', RIME, false),
  trousers('chaps_rime', RIME),
  // Heavy metal.
  helm('helm_bog_iron', BOG),
  mail('cuirass_bog_iron', BOG),
  trousers('greaves_bog_iron', BOG),
  helm('helm_froststeel', FROST),
  mail('cuirass_froststeel', FROST),
  trousers('greaves_froststeel', FROST),
  // Accessories.
  ring('ring_amber', BOG, AMBER),
  icon('charm_jet', (im) => {
    line(im, 3, 0, 5, 3, REED[2]);
    line(im, 9, 0, 7, 3, REED[2]);
    im.rect(4, 4, 8, 10, 16);
    im.rect(3, 6, 9, 9, 16);
    im.rect(4, 5, 5, 7, 27);
    im.rect(7, 8, 8, 9, 24);
  }),
  icon('belt_reed', (im) => {
    for (let x = 0; x <= 11; x++) {
      im.set(x, 3 + (x % 3), REED[3]);
      im.set(x, 4 + (x % 3), REED[1]);
      im.set(x, 5 + ((x + 1) % 3), REED[2]);
    }
    im.rect(5, 2, 7, 8, BOG[3]);
    im.rect(6, 4, 6, 6, null);
  }),
  ring('ring_topaz', [18, 37, 38, 39], [12, 12, 13, 15]),
  icon('amulet_moonstone', (im) => {
    line(im, 1, 0, 4, 5, SNOW[1]);
    line(im, 10, 0, 7, 5, SNOW[1]);
    disc(im, 6, 8, 3, MOON);
    disc(im, 8, 7, 2, [27, 26, 26, 26]);
  }),
  icon('belt_ice_rope', (im) => {
    for (let x = 0; x <= 11; x++) {
      im.set(x, 4 + (x % 2), 3);
      im.set(x, 5 - (x % 2), FROST[1]);
      im.set(x, 7 - (x % 2), FROST[2]);
      im.set(x, 6 + (x % 2), FROST[1]);
    }
    im.rect(4, 3, 7, 8, CLOUD[1]);
    line(im, 2, 8, 2, 11, FROST[2]);
  }),
  // Tools.
  pick('pick_bog_iron', BOG, BOAK),
  axe('axe_bog_iron', BOG),
  sickle('sickle_bog_iron', BOG, BOAK),
  rod('rod_bog_oak', [0, 32, 33, 35]),
  hammer('hammer_bog_iron', BOG),
  pick('pick_froststeel', FROST, CLOUD),
  axe('axe_froststeel', FROST),
  sickle('sickle_froststeel', FROST, CLOUD),
  rod('rod_cloud_pine', CLOUD),
  hammer('hammer_froststeel', FROST),
  // Special pieces.
  icon('waders_waxed', (im) => {
    im.rect(3, 0, 3, 3, REED[2]);
    im.rect(8, 0, 8, 3, REED[2]);
    im.rect(2, 3, 9, 6, WAX[1]);
    im.rect(2, 3, 9, 3, WAX[3]);
    im.rect(2, 7, 5, 10, WAX[1]);
    im.rect(7, 7, 10, 10, WAX[0]);
    im.rect(1, 9, 5, 10, BOAK[2]);
    im.rect(7, 9, 11, 10, BOAK[2]);
  }),
  icon('stilts', (im) => {
    im.rect(2, 0, 3, 11, BOAK[3]);
    im.rect(8, 0, 9, 11, BOAK[3]);
    im.rect(3, 0, 3, 11, BOAK[2]);
    im.rect(9, 0, 9, 11, BOAK[2]);
    im.rect(1, 6, 5, 7, REED[2]);
    im.rect(7, 6, 11, 7, REED[2]);
  }),
  icon('ice_spikes', (im) => {
    im.rect(1, 3, 10, 5, LEATHER[1]);
    im.rect(1, 3, 10, 3, LEATHER[3]);
    for (const x of [1, 4, 7, 10]) {
      line(im, x, 6, x, 9, FROST[2]);
      im.set(x, 10, 3);
    }
    im.rect(4, 1, 7, 2, FROST[1]);
  }),
  icon('hand_warmer', (im) => {
    im.rect(2, 3, 9, 10, METAL[1]);
    im.rect(2, 3, 9, 3, METAL[3]);
    im.rect(3, 5, 8, 8, WATER[3]);
    im.rect(4, 6, 7, 7, 3);
    for (const x of [4, 7]) im.rect(x, 5, x, 8, METAL[0]);
    im.rect(4, 1, 7, 1, SNOW[1]);
    im.set(3, 2, SNOW[1]);
    im.set(8, 2, SNOW[1]);
  }),
  // Potions, elixirs and bombs.
  potPotion('potion_health_5', FIRE),
  potPotion('potion_stamina_5', LEAF),
  potPotion('potion_focus_5', WATER),
  potPotion('potion_ward_5', STONE),
  potPotion('potion_clarity_5', VIOLET),
  icon('antidote_5', (im) => {
    im.rect(4, 0, 7, 1, BOAK[3]);
    im.rect(2, 2, 9, 10, LEAF[1]);
    im.rect(2, 2, 3, 10, LEAF[2]);
    im.rect(5, 3, 6, 8, 3);
    im.rect(4, 5, 7, 6, 3);
    im.rect(2, 9, 9, 10, LEAF[0]);
  }),
  hornPotion('potion_health_6', FIRE),
  hornPotion('potion_stamina_6', LEAF),
  hornPotion('potion_focus_6', WATER),
  hornPotion('potion_ward_6', STONE),
  hornPotion('potion_vigor_6', GOLD),
  icon('warming_tonic', (im) => {
    im.rect(2, 4, 8, 10, ROSE[1]);
    im.rect(2, 4, 3, 10, ROSE[3]);
    im.rect(9, 5, 11, 5, ROSE[2]);
    im.rect(11, 5, 11, 8, ROSE[2]);
    im.rect(9, 8, 11, 8, ROSE[2]);
    im.rect(3, 4, 7, 5, FIRE[2]);
    im.set(4, 1, 3);
    im.set(5, 2, 3);
    im.set(7, 0, 3);
    im.set(6, 1, 3);
  }),
  elixirVial('elixir_stillwater', WATER, SNOW[2]),
  elixirVial('elixir_breath', LEAF, WATER[3]),
  elixirVial('elixir_quiet', [16, 16, 24, 25], VIOLET[3]),
  elixirVial('elixir_steady', GOLD, FIRE[1]),
  elixirVial('elixir_cold', FROST, ROSE[1]),
  throwFlask('flask_fire', FIRE, GOLD[3], (im) => {
    im.rect(4, 6, 5, 9, FIRE[3]);
    im.set(5, 5, FIRE[3]);
  }),
  throwFlask('flask_smoke', [16, 1, 17, 18], WOOD[2], (im) => {
    im.rect(3, 6, 5, 7, 2);
    im.rect(5, 8, 7, 8, 2);
  }),
  throwFlask('flask_frost', WATER, SNOW[2], (im) => {
    line(im, 5, 4, 5, 10, 3);
    line(im, 2, 7, 8, 7, 3);
  }),
  throwFlask('flask_flash', [45, 46, 47, 3], VIOLET[2], (im) => {
    im.rect(4, 6, 6, 8, 3);
    dots(
      im,
      [
        [2, 4],
        [8, 4],
        [2, 10],
        [8, 10],
      ],
      3,
    );
  }),
  icon('pool_cleanser', (im) => {
    im.rect(2, 4, 9, 10, 39);
    im.rect(2, 4, 3, 9, 3);
    im.rect(8, 5, 9, 10, CREAM[2]);
    im.rect(3, 2, 8, 3, 39);
    im.rect(3, 4, 8, 4, LEAF[2]);
    im.rect(5, 6, 6, 8, WATER[2]);
    im.set(5, 5, WATER[2]);
  }),
  // Arrows: a barbed rust head on a dark shaft, and a long pale one.
  icon('arrow_t3', (im) => {
    line(im, 1, 10, 8, 3, BOAK[3]);
    line(im, 2, 10, 8, 4, BOAK[2]);
    im.rect(8, 1, 10, 3, BOG[3]);
    im.set(7, 1, BOG[2]);
    im.set(10, 4, BOG[2]);
    im.rect(0, 8, 2, 8, LEAF[3]);
    im.rect(3, 9, 3, 11, LEAF[3]);
  }),
  icon('arrow_t4', (im) => {
    line(im, 2, 9, 7, 4, CLOUD[3]);
    line(im, 7, 4, 11, 0, FROST[2]);
    line(im, 8, 4, 11, 1, FROST[3]);
    line(im, 7, 3, 10, 0, FROST[1]);
    im.rect(0, 8, 2, 9, VIOLET[3]);
    im.rect(2, 10, 3, 11, VIOLET[3]);
  }),
];
