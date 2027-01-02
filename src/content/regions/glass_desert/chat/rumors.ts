import type { Rumor } from '../../../chat/types';

/**
 * The Glass Desert's hints and rumors (POW-M12-25, design/12 4.6): what Travelers repeat about the sand
 * once its pack is loaded. About one in four is wrong, and a wrong one costs no more than a wasted
 * walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.gd_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  R(
    'fennec',
    'creature',
    'fennecs will take food from your hand if you wait. they will also take your hat',
    true,
  ),
  R('vipers', 'creature', 'two little horns sticking out of the sand is a viper. go round', true),
  R('camels', 'creature', 'a wild camel only kicks if you start it', true),
  R(
    'salt_golem',
    'creature',
    'salt golems chase you right across the flats, do not even look at one',
    false,
  ),
  R(
    'mirage_stew',
    'recipe',
    'the stew they make out there is meat, a dune date and an onion. then leave it alone, that is the hard part',
    true,
  ),
  R('lamp_bread', 'recipe', 'lamp bread is two flour and a night bloom, in an oven', true),
  R(
    'water_skin',
    'recipe',
    'a water skin is two pieces of viper leather and a bit of glass resin on a loom',
    true,
  ),
  R('bread_noon', 'recipe', 'lamp bread rises best if you leave it out in the noon sun', false),
  R(
    'mirage_moves',
    'place',
    'the town in the desert packs up and moves. if it is not where you left it, you are not going mad',
    true,
  ),
  R('tilapia', 'place', 'there are fish in the oasis pools. in a desert. i checked twice', true),
  R('silk', 'tip', 'dune silk comes away clean at dawn. by noon it is just string', true),
  R('no_water', 'tip', 'you do not need water if you keep running, the breeze does it', false),
];
