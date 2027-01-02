import type { Rumor } from '../../../chat/types';

/**
 * The Sunken Mire's hints and rumors (POW-M12-25, design/12 4.6): what Travelers repeat about the marsh
 * once its pack is loaded. About one in four is wrong, and a wrong one costs no more than a wasted
 * walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.sm_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  R(
    'hexcap',
    'creature',
    'a Hexcap sleeps all day. have a good look then, and be somewhere else at night',
    true,
  ),
  R('hounds', 'creature', 'mire hounds hunt together. put your back to something', true),
  R(
    'ox',
    'creature',
    'a fen ox only minds being startled. come at it from the front, slowly',
    true,
  ),
  R(
    'gulper',
    'creature',
    'that big toad out west only comes out at noon, so go at night and it is quiet',
    false,
  ),
  R(
    'stilts',
    'recipe',
    'stilts are two bog oak planks and two reed cords at a workbench. then you learn to fall',
    true,
  ),
  R(
    'smoked_eel',
    'recipe',
    'a fen eel and a brick of peat in the pot makes smoked eel. it smells worse than it tastes',
    true,
  ),
  R(
    'ash_stilts',
    'recipe',
    'you can make stilts out of ash and save yourself the trip for bog oak',
    false,
  ),
  R(
    'moonwort',
    'place',
    'moonwort opens after dark and glows a little. look over the wet ground',
    true,
  ),
  R('shallows', 'place', 'the eel shallows are east, out past the end of the drowned wood', true),
  R('dry_bog', 'tip', 'the deep bog dries out at night, that is the time to cross it', false),
  R(
    'tingle',
    'tip',
    'if your boots start to tingle you have been standing in it too long. get up on the boards',
    true,
  ),
  R(
    'boards',
    'tip',
    'the walkways are quicker than the bog, and the Waystones are quicker than both',
    true,
  ),
];
