import type { Rumor } from '../../../chat/types';

/**
 * Ironvale's hints and rumors (POW-M12-25, design/12 4.6): what Travelers repeat about the hills
 * once its pack is loaded. About one in four is wrong, and a wrong one costs no more than a wasted
 * walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.iv_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  R(
    'sentinels',
    'creature',
    'some of the statues in the old works only move when you look away. so do not look away',
    true,
  ),
  R(
    'ore_hound',
    'creature',
    'ore hounds trot up to sniff you. leave them be and they leave you be',
    true,
  ),
  R(
    'fell_wolves',
    'creature',
    'fell wolves come in low through the heather, and they do not wait to be hit first',
    true,
  ),
  R('grubs', 'creature', 'glowworm grubs swarm anyone who carries a light', false),
  R(
    'miners_stew',
    'recipe',
    'miners stew is two cuts of meat, a frostroot and garlic. no potato, they get cross about potato',
    true,
  ),
  R(
    'climbing_pick',
    'recipe',
    'a climbing pick is a deepiron ingot, rivets and two lengths of rope, at an anvil',
    true,
  ),
  R('stew_salt', 'recipe', 'the trick with miners stew is a handful of ore dust. honest', false),
  R(
    'oathhold',
    'place',
    'Oathhold is up the north road and over the Fells. wear something warm',
    true,
  ),
  R(
    'ember_carp',
    'place',
    'ember carp live in the warm pools by the bathhouse. yes, people bathe next to them',
    true,
  ),
  R(
    'ember_coal',
    'place',
    'ember coal is lying around on the surface outside Anvilrest, just bend down',
    false,
  ),
  R('larch', 'tip', 'if somebody asks you for pit props they mean larch. pine splits', true),
  R(
    'shaft',
    'tip',
    'you can lease a shaft of your own from Greta at the inn, once people here know your name',
    true,
  ),
];
