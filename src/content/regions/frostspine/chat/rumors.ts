import type { Rumor } from '../../../chat/types';

/**
 * The Frostspine's hints and rumors (POW-M12-25, design/12 4.6): what Travelers repeat about the mountains
 * once its pack is loaded. About one in four is wrong, and a wrong one costs no more than a wasted
 * walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.fs_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  R(
    'wolves',
    'creature',
    'rime wolves work the road after dark. if you can see one, there are more behind you',
    true,
  ),
  R(
    'fox',
    'creature',
    'frost foxes come right up to look at you. hold still, it is worth it',
    true,
  ),
  R(
    'rimeback',
    'creature',
    'that thing in the snow pasture hits like a wall but it is slow to turn. stay beside it',
    true,
  ),
  R(
    'woolback_bite',
    'creature',
    'never go into the pens, woolbacks charge anyone who walks in',
    false,
  ),
  R(
    'hearth_soup',
    'recipe',
    'hearth soup is meat, a snowcap and a leek. the monks say the patience is the fourth thing',
    true,
  ),
  R(
    'ice_rope',
    'recipe',
    'ice rope is snow wool and horn glue on a loom. you will want it for the high walls',
    true,
  ),
  R(
    'warmer',
    'recipe',
    'a hand warmer is just a hot stone in a sock, anyone who sells you one is laughing',
    false,
  ),
  R(
    'blue_coal',
    'place',
    'blue coal is out west where the glacier meets the rock. it looks like a bruise',
    true,
  ),
  R(
    'cloud_pine',
    'place',
    'cloud pines grow below Snowline, to the south. nothing that tall up here',
    true,
  ),
  R(
    'coal_pines',
    'place',
    'there is blue coal under the pines south of Snowline if you dig',
    false,
  ),
  R(
    'bell',
    'tip',
    'when the bell goes up on the crag you have about an hour before the blizzard',
    true,
  ),
  R(
    'bell_court',
    'tip',
    'tap anyone in the yard at Bell Court on the shoulder and they will fight you. politely',
    true,
  ),
];
