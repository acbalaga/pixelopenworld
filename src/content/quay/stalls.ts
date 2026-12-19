/**
 * What the eight quay stalls carry (POW-M8-06 C2e). `pool` is every good the stall can put out;
 * which ones are on the table today is picked by the weekday. The first four are general stalls,
 * the last four fish stalls (`QUAY.fishFrom`). Counted north to south along the quay.
 */
export interface QuayStall {
  id: string;
  /** Text key in `strings/quay.ts`. */
  name: string;
  pool: readonly string[];
}

export const QUAY_STALL_DATA: readonly QuayStall[] = [
  {
    id: 'quay.salter',
    name: 'quay.salter',
    pool: [
      'item.salt',
      'item.flour',
      'item.onion',
      'item.linen_cloth',
      'item.rope',
      'item.pitch',
      'item.scrap',
    ],
  },
  {
    id: 'quay.ropewalk',
    name: 'quay.ropewalk',
    pool: [
      'item.rope',
      'item.pitch',
      'item.tarred_plank',
      'item.linen_cloth',
      'item.scrap',
      'item.salt',
      'item.onion',
    ],
  },
  {
    id: 'quay.chandler',
    name: 'quay.chandler',
    pool: [
      'item.pitch',
      'item.scrap',
      'item.copper_ingot',
      'item.iron_ingot',
      'item.rope',
      'item.salt',
      'item.tarred_plank',
    ],
  },
  {
    id: 'quay.grocer',
    name: 'quay.grocer',
    pool: [
      'item.flour',
      'item.onion',
      'item.salt',
      'item.linen_cloth',
      'item.flour',
      'item.onion',
      'item.rope',
    ],
  },
  {
    id: 'quay.fish_a',
    name: 'quay.fish_a',
    pool: [
      'item.fish_cod',
      'item.fish_herring',
      'item.fish_mackerel',
      'item.fish_sardine',
      'item.fish_flounder',
      'item.fish_sea_bass',
    ],
  },
  {
    id: 'quay.fish_b',
    name: 'quay.fish_b',
    pool: [
      'item.fish_sea_bream',
      'item.fish_squid',
      'item.fish_crab',
      'item.fish_shrimp',
      'item.fish_red_snapper',
      'item.fish_octopus',
    ],
  },
  {
    id: 'quay.fish_c',
    name: 'quay.fish_c',
    pool: [
      'item.fish_mackerel',
      'item.fish_herring',
      'item.fish_sea_bass',
      'item.fish_cod',
      'item.fish_crab',
      'item.fish_shrimp',
    ],
  },
  {
    id: 'quay.fish_d',
    name: 'quay.fish_d',
    pool: [
      'item.fish_sardine',
      'item.fish_flounder',
      'item.fish_sea_bream',
      'item.fish_squid',
      'item.fish_red_snapper',
      'item.fish_cod',
    ],
  },
];
