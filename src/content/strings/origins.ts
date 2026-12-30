/**
 * Origin text (M4-19). Each first line describes the moment of waking and nothing else, and is true
 * at every wake point its origin draws from (`content/world/origins.ts`). It never
 * explains the world or the hidden layer. No em dashes.
 */
export const ORIGIN_STRINGS: Readonly<Record<string, string>> = {
  'origin.unremembered.name': 'Unremembered',
  'origin.unremembered.blurb':
    'You do not recall how you came here. Anywhere in the meadow might do.',
  'origin.unremembered.first':
    'Grass under you, wind over you, a town somewhere near. That is as much as you have.',

  'origin.farmhand.name': 'Farmhand',
  'origin.farmhand.blurb': 'Hands used to hay and fences, and a back that knows a long day.',
  'origin.farmhand.first': 'Hay in your hair. Somewhere close, a gate creaks on its hinge.',

  'origin.road_weary.name': 'Road-weary',
  'origin.road_weary.blurb': 'A long way behind you, and your feet remember every mile of it.',
  'origin.road_weary.first': 'Your boots are worn through. The road runs on toward a town.',

  'origin.hunters_ward.name': "Hunter's ward",
  'origin.hunters_ward.blurb':
    'Raised near the tree line, with a quiet step and a habit of watching.',
  'origin.hunters_ward.first':
    'You wake without a sound, the way you were taught. Something moves in the brush.',

  'origin.river_found.name': 'River-found',
  'origin.river_found.blurb':
    'Someone found you by the water, and the sound of it still settles you.',
  'origin.river_found.first':
    'Water over stones, close by. You are dry, which is its own small mystery.',

  'origin.pilgrims_child.name': "Pilgrim's child",
  'origin.pilgrims_child.blurb':
    'You grew up between shrines and roadside benches, always on the way.',
  'origin.pilgrims_child.first':
    'Worn stone, a few flowers, a bell somewhere far off. You know this kind of place.',

  'origin.fog_born.name': 'Fog-born',
  'origin.fog_born.blurb':
    'Raised where the wood meets the fog, and you still walk slowly out of habit.',
  'origin.fog_born.first':
    'Damp air, the smell of moss, and a lantern lit somewhere you cannot see.',

  'origin.lamp_minder.name': 'Lamp-minder',
  'origin.lamp_minder.blurb':
    'You trimmed wicks before you could read. A flame, even a far one, steadies you.',
  'origin.lamp_minder.first': 'A low light at the edge of sight. It is only a lamp in a window.',

  'origin.dockhands_kin.name': "Dockhand's kin",
  'origin.dockhands_kin.blurb':
    'Raised on rope and tar, with a ready word for anyone lifting wrong.',
  'origin.dockhands_kin.first':
    'The wind smells of salt. Your hand closes on a rope that is not there.',

  'origin.tinkers_foundling.name': "Tinker's foundling",
  'origin.tinkers_foundling.blurb':
    'Raised on a cart of odd parts, and quick to find a use for them.',
  'origin.tinkers_foundling.first':
    'A wheel turns somewhere, slowly. A loose spoke clicks with each turn.',

  'origin.herb_wifes_charge.name': "Herb-wife's charge",
  'origin.herb_wifes_charge.blurb':
    'Taught to tell a cure from a poison by smell, and not to say which you prefer.',
  'origin.herb_wifes_charge.first':
    'Crushed mint under your cheek. Someone has been drying herbs close by.',

  'origin.far_shore.name': 'Far-shore born',
  'origin.far_shore.blurb':
    'Born across the water. You came as far inland as the road would carry you.',
  'origin.far_shore.first':
    'You listen for gulls, but the sky holds only crows. The road smells of rain.',
};
