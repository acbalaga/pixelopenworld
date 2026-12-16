import type { Rumor } from '../../../chat/types';

/**
 * Whisperwood's hints and rumors (POW-M8-03C3, design/12 4.6): what Travelers repeat about the wood
 * once its pack is loaded. About one in four is wrong or half right, and a wrong one costs no more
 * than a wasted walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.ww_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  // Creatures.
  R(
    'moss_deer',
    'creature',
    'moss deer bolt if you rush them. feed them by hand and they come round',
    true,
  ),
  R(
    'squirrel',
    'creature',
    'nutcache squirrels come right up to look, then run off with something of yours. keep moving',
    true,
  ),
  R('moths', 'creature', 'lantern moths gather where a lantern is hung, after dark', true),
  R(
    'moths_noon',
    'creature',
    'lantern moths are out at noon, round the flowers in the square',
    false,
  ),
  R(
    'fog_wolf',
    'creature',
    'fog wolves go for you on sight. never walk the pens alone at night',
    true,
  ),
  R('beetle', 'creature', 'barkback beetles leave you be unless you hit them first', true),
  R(
    'beetle_charge',
    'creature',
    'barkback beetles charge anything that comes within a few steps',
    false,
  ),
  R(
    'greymaw',
    'creature',
    'something big and grey walks the old wood east of the Lodge after dark. same loop every night',
    true,
  ),
  // Recipes.
  R(
    'lantern',
    'recipe',
    'a hanging lantern is a copper ingot and a flask of lantern oil at a tinker bench',
    true,
  ),
  R(
    'lantern_iron',
    'recipe',
    'a hanging lantern wants an iron ingot, copper will not hold the heat',
    false,
  ),
  R('moss_cake', 'recipe', 'moss cake is a honey cake and two moss tufts in the pot', true),
  // Places.
  R(
    'lodge',
    'place',
    "the Wardens' Lodge is north west of the village under the Bole, by the pens and the tall pine",
    true,
  ),
  R(
    'fog_ring',
    'place',
    'the white stones of the Fog Ring stand round a Waystone, far north east',
    true,
  ),
  R('fog_ring_south', 'place', 'the Fog Ring is south of Barkhollow, near the coast', false),
  // Tips.
  R(
    'waystone',
    'tip',
    'the village Waystone sits in the hollow between two roots, by the square',
    true,
  ),
  R('barkhollow', 'tip', 'Barkhollow is the woodcutters camp. best logging in the wood', true),
];
