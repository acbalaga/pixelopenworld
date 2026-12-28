import { TECHNIQUE_75_STRINGS } from './techniques75';

/** Names and one-sentence descriptions of techniques. Short, clear text for the Skills tab. */
const TABLE: Record<string, string> = {
  'technique.blades_lunge.name': 'Lunge',
  'technique.blades_lunge.desc': 'A fast dash that cuts through whoever it reaches.',
  'technique.blades_crosscut.name': 'Crosscut',
  'technique.blades_crosscut.desc':
    'Two quick cuts. The second hits as if the target were staggered.',
  'technique.heavy_overhead.name': 'Overhead',
  'technique.heavy_overhead.desc': 'A slow slam around you with a ground marker. Large stagger.',
  'technique.heavy_whirl.name': 'Whirl',
  'technique.heavy_whirl.desc': 'A full circle. Costly, and it breaks a raised guard.',
  'technique.polearms_lunge.name': 'Lunge',
  'technique.polearms_lunge.desc': 'A stepping thrust that runs the whole line through.',
  'technique.polearms_sweep.name': 'Sweep',
  'technique.polearms_sweep.desc': 'A wide arc that throws what it hits well back.',
  'technique.archery_aimed.name': 'Aimed Shot',
  'technique.archery_aimed.desc': 'Hold to aim. Standing still charges the shot faster.',
  'technique.archery_scatter.name': 'Scatter',
  'technique.archery_scatter.desc': 'Three arrows in a cone.',
  'technique.unarmed_palm.name': 'Palm',
  'technique.unarmed_palm.desc': 'A palm strike that knocks back and refunds Stamina on a hit.',
  'technique.unarmed_flurry.name': 'Flurry',
  'technique.unarmed_flurry.desc': 'Five fast hits, each refunding a little Stamina.',
  'technique.staff_orb.name': 'Orb',
  'technique.staff_orb.desc': 'A slow, heavy orb that bursts and hurts everything near.',
  'technique.wand_quickfire.name': 'Quickfire',
  'technique.wand_quickfire.desc': 'Five quick bolts, one after the other, at one target.',
  'technique.rod_siphon.name': 'Siphon',
  'technique.rod_siphon.desc':
    'Strikes all around you, draws Focus from each thing it hits, and wards you.',
  'technique.shieldcraft_bash.name': 'Bash',
  'technique.shieldcraft_bash.desc':
    'A short shove with the shield. Heavy stagger. Needs a shield.',
  'technique.shieldcraft_bulwark.name': 'Bulwark',
  'technique.shieldcraft_bulwark.desc': 'Warded for a moment. Needs a shield.',
  'technique.evasion_light_feet.name': 'Light Feet',
  'technique.evasion_light_feet.desc': 'The perfect dodge window is 2 ticks longer.',
  'technique.evasion_shadowstep.name': 'Shadowstep',
  'technique.evasion_shadowstep.desc': 'Slip behind the creature you have locked on to.',
  'technique.ember_bolt.name': 'Ember Bolt',
  'technique.ember_bolt.desc': 'A bolt of fire. Burns what it hits.',
  'technique.ember_flame_ring.name': 'Flame Ring',
  'technique.ember_flame_ring.desc': 'A ring of fire around you. Burns whatever it touches.',
  'technique.tide_splash.name': 'Splash',
  'technique.tide_splash.desc': 'A cone of water. Soaks, and pushes a little.',
  'technique.tide_undertow.name': 'Undertow',
  'technique.tide_undertow.desc': 'A line that pulls what it touches in toward you.',
  'technique.gale_gust.name': 'Gust',
  'technique.gale_gust.desc': 'A line of wind with a strong knockback.',
  'technique.gale_tailwind.name': 'Tailwind',
  'technique.gale_tailwind.desc': 'Move faster and dodge for less Stamina for a short while.',
  'technique.stone_fist.name': 'Stone Fist',
  'technique.stone_fist.desc': 'A heavy stone thrown a short way. It staggers more than it hurts.',
  'technique.stone_earth_wall.name': 'Earth Wall',
  'technique.stone_earth_wall.desc': 'Raises a wall for 4 seconds that blocks bolts and walkers.',
  'technique.mending_mend.name': 'Mend',
  'technique.mending_mend.desc': 'Restores Health over a few seconds.',
  'technique.mending_ward.name': 'Ward',
  'technique.mending_ward.desc': 'Warded for a while: damage is reduced.',
  'technique.hexing_hex.name': 'Hex',
  'technique.hexing_hex.desc': 'A line that Hexes what it hits.',
  'technique.hexing_drain.name': 'Drain',
  'technique.hexing_drain.desc': 'Damage that heals you for half of what it does.',
  'technique.stealth_hide.name': 'Hide',
  'technique.stealth_hide.desc':
    'Out of combat only. Creatures notice you from half as far. You move slower.',
  'technique.stealth_ambush.name': 'Ambush',
  'technique.stealth_ambush.desc': 'The first strike out of Hide always hits hard.',
  'technique.performance_hum.name': 'Hum of Courage',
  'technique.performance_hum.desc': 'A short song. Stamina comes back faster afterwards.',
  'technique.performance_lullaby.name': 'Lullaby',
  'technique.performance_lullaby.desc': 'Needs an instrument. Dazes weak creatures nearby.',
  // Taught by Wren.
  taughtBy: 'Taught by Wren',
  notYet: 'Reach {skill} {n} to learn it.',
  // The third band, rank 30 (POW-M8-09 part B).
  'technique.blades_rend.name': 'Rend',
  'technique.blades_rend.desc':
    'A drawing cut that leaves the target Bleeding, twice as long if it is Staggered.',
  'technique.heavy_quake.name': 'Quake',
  'technique.heavy_quake.desc':
    'A slam that runs a shockwave along a line. Dazes, and breaks a raised guard.',
  'technique.polearms_vault.name': 'Vault',
  'technique.polearms_vault.desc':
    'Leap three tiles forward over anyone in the way and land in a sweep. Not over walls, water or gaps.',
  'technique.archery_pinning.name': 'Pinning Shot',
  'technique.archery_pinning.desc':
    'A heavy arrow that roots what it hits. Charges like Aimed Shot.',
  'technique.unarmed_counter_grip.name': 'Counter Grip',
  'technique.unarmed_counter_grip.desc':
    'A short stance. A melee hit taken in it is caught, and the attacker thrown and Dazed.',
  'technique.shieldcraft_reflect.name': 'Reflect',
  'technique.shieldcraft_reflect.desc':
    'Raise the shield for a second. Projectiles that strike it fly back at their source.',
  'technique.evasion_riposte.name': 'Riposte',
  'technique.evasion_riposte.desc':
    'The first attack within a second of a perfect dodge is a critical hit.',
  'technique.ember_fire_field.name': 'Fire Field',
  'technique.ember_fire_field.desc':
    'Sets a circle of ground burning for a time. Anything in it catches fire. It gives light.',
  'technique.tide_bubble.name': 'Bubble',
  'technique.tide_bubble.desc': 'Wraps a target in water: Wet, and Rooted for a moment.',
  'technique.gale_cyclone.name': 'Cyclone',
  'technique.gale_cyclone.desc': 'A whirlwind around you that pulls small creatures to its center.',
  'technique.stone_stoneskin.name': 'Stoneskin',
  'technique.stone_stoneskin.desc':
    'Your skin turns to stone: the next two hits are absorbed. You move slower.',
  'technique.mending_cleanse.name': 'Cleanse',
  'technique.mending_cleanse.desc':
    'Removes harmful statuses from you and companions near you, and heals a little.',
  'technique.hexing_echo.name': 'Echo',
  'technique.hexing_echo.desc':
    'Marks a Hexed target. The next damage it takes lands again at half.',
  'technique.stealth_pickpocket.name': 'Pickpocket',
  'technique.stealth_pickpocket.desc':
    'From Hide, take something from a creature that has not noticed you. Once per creature.',
  'technique.performance_rally.name': 'Rally',
  'technique.performance_rally.desc':
    'A song that gives Courage to your party and Travelers near you. In a town, Travelers may tip.',
  ...TECHNIQUE_75_STRINGS,
};

/** Adds the words that come after the start (`content/late`). */
export const addTechniqueStrings = (t: Readonly<Record<string, string>>): void =>
  void Object.assign(TABLE, t);

export const TECHNIQUE_STRINGS: Readonly<Record<string, string>> = TABLE;
