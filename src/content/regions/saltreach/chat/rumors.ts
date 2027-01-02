import type { Rumor } from '../../../chat/types';

/**
 * Saltreach's hints and rumors (POW-M12-25, design/12 4.6): what Travelers repeat about the coast
 * once its pack is loaded. About one in four is wrong, and a wrong one costs no more than a wasted
 * walk. Every true one matches content as built. None touches the hidden layer.
 */
const R = (id: string, about: Rumor['about'], text: string, truth: boolean): Rumor => ({
  id: `rumor.sr_${id}`,
  about,
  text,
  true: truth,
});

export const RUMORS: readonly Rumor[] = [
  R(
    'tortoise',
    'creature',
    'shellback tortoises never start it. walk round them and they walk round you',
    true,
  ),
  R(
    'jackals',
    'creature',
    'dune jackals come in from the dunes on the west side after dark. bring a light',
    true,
  ),
  R(
    'wreck_rats',
    'creature',
    'the rats come ashore north of the long pier once it is dark. the quay crew calls it the ring',
    true,
  ),
  R(
    'crabs',
    'creature',
    'saltcrabs run at anyone who walks the flats. cross with a weapon out',
    false,
  ),
  R(
    'cod_chowder',
    'recipe',
    'cod chowder is a cod, an ear of corn and milk. any camp pot will do',
    true,
  ),
  R(
    'sail_robe',
    'recipe',
    'three lengths of sail canvas and a bit of hemp make a robe that laughs at rain',
    true,
  ),
  R(
    'spiced',
    'recipe',
    'the spice in a spiced chowder is just salt. everyone pretends it is a secret',
    false,
  ),
  R(
    'twins',
    'place',
    'the Twins are east across the water. close enough for a first boat, or a long swim',
    true,
  ),
  R(
    'gannet_rock',
    'place',
    'Gannet Rock is far to the south. pick your weather before you go',
    true,
  ),
  R(
    'wreck_isle',
    'place',
    'Wreck Isle is north of the Twins, you can see it from the lighthouse',
    false,
  ),
  R(
    'tide_board',
    'tip',
    'the tide board in Harbor Square tells you when the flats are dry. the bell tells you when you forgot',
    true,
  ),
  R(
    'lampwick_bell',
    'tip',
    'when the Lampwick bell rings you have an hour to get off the causeway',
    true,
  ),
];
