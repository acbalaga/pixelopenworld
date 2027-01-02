import type { Rumor } from '../../../chat/types';

/**
 * The Crown's hints and rumors (POW-M12-25, design/12 4.6): what Travelers repeat about the sky lands
 * once its pack is loaded. About one in four is wrong, and a wrong one costs no more than a wasted
 * walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.cr_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  R(
    'gargoyle',
    'creature',
    'the statues on the roofs are statues until dark. listen for grit',
    true,
  ),
  R('bark_drake', 'creature', 'tap a log before you chop it. some of them are drakes', true),
  R(
    'footmen',
    'creature',
    'the Footmen in the courts still have their orders. they will not ask twice',
    true,
  ),
  R(
    'footmen_pass',
    'creature',
    'salute the Footmen and they let you through, works every time',
    false,
  ),
  R(
    'storm_broth',
    'recipe',
    'storm broth is a cloud trout, garlic and salt. keep the lid on',
    true,
  ),
  R(
    'cress',
    'recipe',
    'cress sandwiches are two bunches of cloudcress and some flour. cut them thin or hear about it',
    true,
  ),
  R(
    'broth_coal',
    'recipe',
    'you have to cook storm broth over white coal or it does not count',
    false,
  ),
  R(
    'undercity',
    'place',
    'any of the stairs by the edge go down to the undercity. bring a lamp and hold on to it',
    true,
  ),
  R(
    'truffles',
    'place',
    'there are truffles under the trees in the crownwood. look where the ground is a bit lumpy',
    true,
  ),
  R('perch_noon', 'tip', 'moon perch bite at noon when the light goes down deep', false),
  R(
    'edge',
    'tip',
    'if you go over the edge you wake up sore and embarrassed, not dead. ask me how i know',
    true,
  ),
  R('pears', 'tip', 'sky pears pull up, not down. put a stone in the bag', true),
];
