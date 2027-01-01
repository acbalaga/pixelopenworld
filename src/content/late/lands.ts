import type { LandTally, Tallies } from '../completion/types';

// Written by `npx tsx tools/audit-100/index.ts --write` from the packs and the baked maps. Do not edit:
// `tests/unit/audit100.test.ts` holds it to both.

const list = (s: string): string[] => (s === '' ? [] : s.split(' '));

function land(
  region: string,
  chunks: string,
  requests: string,
  threads: string,
  dungeons: string,
  people: string,
  halls: string,
  lore: string,
): LandTally {
  return {
    region,
    chunks: list(chunks),
    requests: list(requests),
    threads: list(threads).map((t) => t.split('+')),
    dungeons: list(dungeons).map((d) => {
      const [boss, chests] = d.split(':') as [string, string];
      return {
        ...(boss ? { boss: `boss.${boss}` } : {}),
        chests: chests === '' ? [] : chests.split('+').map(Number),
      };
    }),
    people: list(people),
    halls: list(halls).map((h) => h.split('+').map(Number) as [number, number]),
    lore: list(lore),
  };
}

export const TALLIES: Tallies = {
  apart: list(
    'sword_rusty outfit_ragged old_key hand_bell grey_cloak candle_hat tenth_bell carrot_hat guest_scarf dancing_shoes weather_jar glass_bell camel_bell mirage_bead paper_parasol moth_lantern agaric_cap crow_feather_charm sea_pennant cave_chart gull_feather_charm keepers_coat canary_pin gilt_cart_plate miners_tag lost_tongs cold_hammer manual_hex manual_ambush old_brine furnace_koi the_abbot the_winter_king grandmother_carp the_ambassador fogking old_gnarl boardmans_boots counters_cap cooks_apron shared_mitten tall_hat stubborn_handle dry_towel carriers_strap sump_stone hoarmane_collar noon_scale swathe_whisker green_twig kettle_lid',
  ),
  lands: [
    land(
      'dawnmeadow',
      '10 3ff 3ff fff fff fff fff fff fff 7ff 7fe 18c',
      'clear_pests ember_pods old_lamps cave_boar watch_supper anvil_metal deep_room bread_road song_inn wool_downs moss_poultice kindling_forge copper_pots blade_orla thornling_fernside chapel_roof boar_fence pie_aldo crabs_bait oil_quarry moorhounds_dusk rats_cellar grist_sluice net_nessa cart_wheels readings_wren tower_clock pilgrim_errand barrow_lights stock_stalls wasps_orchard below_lifts below_scales below_same',
      'mill_gears+mill_sails+mill_sluice+mill_flour watch_1+watch_2+watch_3 strike_meal+strike_shoring+strike_below pages_wrecks+pages_hermits+pages_map ledger_prices+ledger_goods+ledger_return+ledger_settled round_first+round_road+round_roots+round_lake+round_street+round_iron+round_dark+round_scales+round_again+round_bottom',
      'old_bramblehide:430252+434348+461995+474253+496773+496777 millrace_eel:404813+430379+433508+436583+442703 foremans_engine:397419+432167+434214+442383 hedge_warden:497736+508937 :398581+398585 :398620 :446693 :479479 :430327 :446726 :464157 :495853 :494871 :464103 :464135 :511224',
      'shopkeeper smith outfitter herbalist cook guard scholar pilgrim carpenter tinker miller farmer fisher foreman hermit reeve',
      '44+54 49+54 51+54',
      'dm_f01 dm_f02 dm_f03 dm_f04 dm_f05 dm_f06 dm_f07 dm_f08 dm_f09 dm_f10 dm_f11 dm_f12 dm_f13 dm_f14 dm_f15 dm_f16 dm_f17 dm_f18',
    ),
    land(
      'whisperwood',
      '330 3fe ffe ffe ffe ffe fff fff fff fff 7fe d8',
      'ww_lamp_oil ww_squirrels ww_fletching ww_range_bow ww_glowcaps ww_lost_fawn ww_pen_wolves ww_sawpit_props ww_bridge_planks ww_deep_silk ww_fine_lantern ww_moth_season ww_jetty_crayfish ww_smoke_racks ww_greythorn_map ww_chart_sinks ww_ring_readings ww_tonic ww_owl_tower ww_bough_stock ww_honey ww_charcoal ww_sinks_visitor ww_hollow_song ww_crown_wager',
      'rw_why+rw_refit+rw_relight oath_tame+oath_feed+oath_watch yew_find+yew_stave+yew_bow road_map+road_marks+road_end silk_bolts+silk_brine+silk_salt',
      'mothwife:397414+430154+438309 mother_gloom:403619+429221+433351+442503 canopy_talon:432422+441615 veiled_stag:474319+494790 :464119 :462101+463131 :463175 :462183 :478439 :478471 :479543 :478551 :496870 :494856 :495907 :495959',
      'thessaly sorrel ysolde hob corran pim wick greythorn nightjar ondine liss kestrel tansy osric edwy wynn fidget hale agaric',
      '30+13',
      'ww_f01 ww_f02 ww_f03 ww_f04 ww_f05 ww_f06 ww_f07 ww_f08 ww_f09 ww_f10 ww_f11 ww_f12 ww_f13 ww_f14 ww_f15 ww_f16 ww_f17 ww_f18',
    ),
    land(
      'saltreach',
      '40 dfe 7ff 3ff 1ff ff 2ff 2ff ff 7',
      'sr_fish_market sr_ice_house sr_chowder sr_canvas sr_hull_patch sr_pitch sr_harbor_seal sr_jackals sr_compost sr_salt_price sr_short_ledger sr_lamp_oil sr_signal_log sr_tonic sr_eggs sr_causeway sr_pike sr_quay_ring sr_rope_wire sr_market_rush sr_nails sr_tide_board sr_cliff_visitor sr_shrine_offerings sr_pier_song',
      'keel_timber+keel_sail+keel_run lamp_why+lamp_lens+lamp_watch seat_week+seat_rival+seat_bargain merrow_reach+merrow_hold+merrow_captain shanty_near+shanty_far+shanty_pool',
      'sea_hags_crab:397414+429158+439365+442409 drowned_captain:494596+494664 razorbeak_queen:561190+563216 old_coil:625734+628756 :691223 :692296 :707623 :709708 :725031 :724039 :740376 :740439 :756759 :759879 :773144 :773193',
      'quill gannet ottilie ebb dagny perrin vell halvard brannagh sprat maren abel ruth dunstan orrin iona tibbet juno',
      '46+42 62+38',
      'sr_f01 sr_f02 sr_f03 sr_f04 sr_f05 sr_f06 sr_f07 sr_f08 sr_f09 sr_f10 sr_f11 sr_f12 sr_f13 sr_f14 sr_f15 sr_f16 sr_f17 sr_f18',
    ),
    land(
      'ironvale',
      '20 7fe 7fe 7fe 7fe 7ff 7fe 7fe 7fe 3fc 1f8 40',
      'iv_assay_ore iv_ale_rats iv_night_stew iv_pit_props iv_shaft_two iv_canary iv_heat_cloth iv_burn_salve iv_cart_brake iv_signals iv_union_rivets iv_oath_steel iv_fell_wolves iv_stray_pony iv_old_works_hall iv_shieldwall iv_teodor_bout iv_stone_songs iv_smelter_cinders iv_assay_vault iv_gate_runes iv_bath_carp iv_pass_visitor iv_gorge_bridge iv_shift_song',
      'shaft_lease+shaft_props+shaft_hands contract_hear+contract_terms+contract_seal fire_witnesses+fire_levels+fire_firedamp line_map+line_yard+line_terminus anvil_ore+anvil_heat+anvil_niche',
      'firedamp:464909+494661+573451 clatterjaw:499882+510098 slag_golem:499014+506158 gatekeeper:527560+527590+560260+564454+572591 :594967 :592950 :594007 :594039 :593047 :593079 :593111 :595191 :593174 :593206 :593239 :593269',
      'greta dirk brannoc ada gunnhild bjarte teodor hask cass vintor nan bryn hogg marta jory sulla fen lark sabine',
      '54+37 73+11',
      'iv_f01 iv_f02 iv_f03 iv_f04 iv_f05 iv_f06 iv_f07 iv_f08 iv_f09 iv_f10 iv_f11 iv_f12 iv_f13 iv_f14 iv_f15 iv_f16 iv_f17 iv_f18',
    ),
    land(
      'sunken_mire',
      'fff fff ffe ffe ffe ffe 7fe 7fe 7fe 3fe 1fe 60',
      'sm_duckwalk_lamps sm_beer_leeches sm_waxed_boots sm_first_stilts sm_white_stakes sm_tide_table sm_under_the_weir sm_moonwort sm_hexcap_whole sm_smoking_eels sm_lamp_eater sm_dry_peat sm_peat_hounds sm_stuck_ox sm_old_cut sm_dozen_antidotes sm_still_sample sm_bandages sm_reed_fever sm_read_quietly sm_hex_for_hexer sm_unseen_delivery sm_swamp_iron sm_punt_stock sm_wet_night_song',
      'water_posts+water_still+water_gate post_first+post_far+post_three_doors cure_root+cure_base+cure_dose peat_figure+peat_ring+peat_name planks_timber+planks_lay+planks_end',
      'old_proof:440395+444428+446502 peat_judge:400589+409771+411782+430249+441447 sexton:429320+442596+445740 grey_heron:462855+495623+508973+513106 :527383 :527415 :527447 :527479 :531623 :527559 :527591 :527623 :527655 :527687 :527719 :543751',
      'hettie silas morwen lisbet bede nerys posy col roz ivo tam petra gil agnes crake',
      '60+76',
      'sm_f01 sm_f02 sm_f03 sm_f04 sm_f05 sm_f06 sm_f07 sm_f08 sm_f09 sm_f10 sm_f11 sm_f12 sm_f13 sm_f14',
    ),
    land(
      'frostspine',
      '0 3fe 7fe 7ff 7ff 7ff 7fe 7fe 7ff 7fe 1fc ec',
      'fs_hearth_wood fs_cheese_martens fs_soup_for_forty fs_coat_that_works fs_hut_three fs_man_went_out fs_road_wolves fs_braziers_out fs_bell_rope fs_storm_lambs fs_combing_season fs_thing_in_pasture fs_first_run fs_second_run fs_blue_coal fs_froststeel_once fs_seam_sprites fs_three_views fs_paint_from_stone fs_flags_on_wall fs_breakfast_bout fs_long_spear fs_sit_still fs_southern_stock fs_hearth_song',
      'flame_coal+flame_ask+flame_carry up_foot+up_over+up_top bells_first_three+bells_middle_three+bells_last_three names_doors+names_dorte+names_wall road_south+road_glacier+road_pass',
      'shardback:431108+432203+443433 hearthless:399559+433293+435377+444620 ram_king:430316+432427+445705 whitemane:494694+496743+506894+513075 :527383 :527415 :527447 :527479 :527511 :527543 :527575 :527607 :527639 :527671 :528711 :527720',
      'ursel eirik sunniva bram kasper ingrid oswin yrsa nils dorte magnus astrid jonas signe',
      '85+43 44+75',
      'fs_f01 fs_f02 fs_f03 fs_f04 fs_f05 fs_f06 fs_f07 fs_f08 fs_f09 fs_f10 fs_f11 fs_f12',
    ),
    land(
      'glass_desert',
      '80 7fe 7fe 7fe ffe ffe 7fe 7fe 7fe 7fe 3fc 128 f 7 7',
      'gd_ten_days_dates gd_night_watch gd_flags_on_line gd_supper_moves gd_fish_in_desert gd_dry_cistern gd_wheels gd_axles_deep gd_silk_at_dawn gd_robe_for_road gd_thieves_with_ears gd_long_queue gd_rubbings gd_breathing_jars gd_shade_for_seedlings gd_night_blooms gd_camels_in_beans gd_oil_for_steps gd_stone_on_ledge gd_song_by_day gd_read_the_sand gd_one_arrow_each gd_waits_in_shade gd_white_on_map gd_survey_pegs',
      'well_gauge+well_amara+well_dig names_west+names_east+names_last storm_pole+storm_side+storm_step map_marks+map_linnet+map_spring bread_down+bread_up+bread_table',
      'burning_lens:406694+430247+444554 recorder:396559+430343+442615 grinder:400741+430439+438565+443722 noon_lion:463175+476368+479509 :494615 :494647 :494679 :494708+494711+494714+496755+496763+497780+497786+498788+498789+498790+498792+498793+498794+498795+499812+499813+499814+499816+499817+499818+499819+501861+501862+501863+501864+501866+501867+501868+502885+502886+502887+502888+502890+502891+502892+504932+504933+504934+504935+504939+504940 :494743 :494775 :494807 :494839 :494871 :494903 :494935 :494968',
      'oriel idris marlo joss sabeth amara cyprian linnet corvin senna leda haddon farrow',
      '19+20',
      'gd_f01 gd_f02 gd_f03 gd_f04 gd_f05 gd_f06 gd_f07 gd_f08 gd_f09 gd_f10 gd_f11 gd_f12 gd_f13 gd_f14 gd_f15 gd_f16 gd_f17 gd_f18',
    ),
    land(
      'crown',
      '0 73e 71e 7fe ffe 7fe 7ff ffe 7fe 7ff ffe',
      'cr_lamps_at_gate cr_who_goes_there cr_inspection_tea cr_new_straps cr_ferry_marks cr_pears_in_apron cr_kites_up cr_perch_for_supper cr_ten_logs_slow cr_five_small_trees cr_bark_with_teeth cr_under_the_leaves cr_broth_for_climbers cr_packs_below cr_rope_on_ledge cr_off_the_roof',
      'cr_fire_pot+cr_fire_bed+cr_fire_bench+cr_fire_table duty_boards+duty_desk+duty_stand stone_chalk+stone_rope+stone_anchor home_sack+home_letters+home_last',
      'gate_stone:527434+548935+568368+574547 drillmaster:536741+560295+568433+573591 chamberlain:536837+560391+569552+573687 regent:558420+560423 :592919 :592951 :592983 :593015 :593047 :593079 :593111 :593143 :593175 :593207 :593239 :593271',
      'maud aldous hester ambrose winifred roswell',
      '',
      'cr_f01 cr_f02 cr_f03 cr_f04 cr_f05 cr_f06 cr_f07 cr_f08 cr_f09 cr_f10 cr_f11 cr_f12 cr_f13 cr_f14 cr_f15 cr_f16 cr_f17 cr_f18',
    ),
    land(
      'undercroft',
      '4 0 290 0 104 80 0 800 10c 0 0 4',
      '',
      '',
      ':42088+44073+105510 taproot:38086+40139+41127+41160+74994 :41256+74034+75048 lanternjaw:110789+138410+173286+173298 :122197+152841+155930 lodestone:204871+271430+271442 :236651+270450+271464 weigher:201991+201994+271634 :237938+238952+240972 sleeper:337934+368720+369734',
      '',
      '',
      'uc_f1 uc_f2 uc_f3 uc_f4 uc_f5 uc_f6 uc_f7 uc_f8 uc_f9 uc_f10',
    ),
  ],
};
