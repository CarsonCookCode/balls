// Builds Duel King's sound file from the sound library kept on this PC (outside the repo).
//   node tools/sfx-build.js
// Output: sfx/brawl.mp3 (every sound end to end, with silence between) and brawl-sfx.js (where each one starts, and a
// fingerprint of the file so a phone never plays new positions against an old cached copy).
// Needs ffmpeg on PATH. Sources are Kenney's audio packs (kenney.nl) and four packs from opengameart.org kept under
// oga/ in the library, all public domain (CC0), so the built file may be published.
// Which sounds are used was chosen by ear on the picker pages (the user's picks of 2026-11-26). Round four gave each
// kind of fighter a sound of its own: the groups from `katana` to `block` below. Which fighter plays which group is
// HIT_SFX and SHOT_SFX in brawl-app.js.
// Some sounds (sn(...) below) come from the Sonniss #GameAudioGDC bundle, kept under sonniss/ in the library. Its
// licence (https://sonniss.com/gdc-bundle-license/) allows them inside a game, which is what this built file is, and
// forbids supplying them as sounds: never publish them as separate clips (the public picker page must not use them).
//
// Build 113 put the 47 new units into the game, and their sounds (UNIT_GROUPS below) into this one file: there is no
// second file any more, and the review page units.html plays from this one.
//
// To change the sound of something: edit GROUPS below (several takes per sound keep repeats from grating),
// run this script, and bump the ?v= on brawl-sfx.js in index.html.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const LIB = process.env.BRAWL_AUDIO_LIBRARY || 'C:/repos/balls-audio-library';
const OUT = path.join(__dirname, '..');
const RATE = 44100, GAP = 0.18, LEAD = 0.03;

const imp = (n, ...i) => i.map(k => 'impact-sounds/impact' + n + '_00' + k);
// from the opengameart packs: og(pack folder, names...). A name ending in * takes every file that starts with it.
const og = (pack, ...names) => ({ og: pack, names });
// from the Sonniss bundle: sn(part of the library's folder name, part of the file name[, takes]). With `takes`, the file
// is a long recording of several (five gunshots, say) and that many single takes are cut out of it.
const sn = (lib, name, takes) => ({ sn: lib, name, takes: takes || 0 });
// a stretch of a long steady recording (a running chainsaw): one clip of `len` seconds starting at each time in `at`
const seg = (lib, name, at, len) => ({ sn: lib, name, at, len });
// any file of the library by its path under the library folder: lf('commons/whip-koenig/Whip-sound.ogg'[, options]).
// Options (also usable on sn(...) through Object.assign): takes (cut that many single takes), at + len (stretches),
// best: seconds (the loudest stretch of that length in a long recording), af (an ffmpeg audio filter applied first).
const lf = (file, o) => Object.assign({ lib: file }, o || {});
// several recordings laid over one another into one sound of `len` seconds: mix(len, {lib | sn + name, g: its share,
// at: seconds in at which it starts, best: take the loudest stretch of that many seconds, af: an ffmpeg filter first}, ...)
const mix = (len, ...layers) => ({ made: () => {
  const out = new Float32Array(Math.round(len * RATE));
  for (const L of layers) {
    let file;
    if (L.sn) { const hit = SON.filter(x => x.rel.includes(L.sn.toLowerCase()) && x.base.includes(L.name.toLowerCase())); if (!hit.length) throw new Error('not in the library: sonniss / ' + L.sn + ' / ' + L.name); file = hit[0].f; }
    else { file = path.join(LIB, L.lib); if (!fs.existsSync(file)) throw new Error('not in the library: ' + L.lib); }
    let x = decode(file, L.af); if (L.best) x = loudest(x, L.best);
    let a = 0; while (a < x.length && Math.abs(x[a]) < .006) a++;           // start where the sound does
    let peak = 0; for (let i = a; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
    const k = (L.g || 1) / (peak || 1), o = Math.round((L.at || 0) * RATE);
    for (let i = a; i < x.length && o + i - a < out.length; i++) out[o + i - a] += x[i] * k;
  }
  return [out];
} });
// name: { g: playback gain, cap: longest it may run (seconds), gap: shortest time between two plays, files }
const GROUPS = {
  // blows, by what is doing the hitting
  slash:   { g: .75, cap: .42, gap: .07, files: ['rpg-audio/knifeSlice', 'rpg-audio/knifeSlice2'] },
  metal:   { g: .7,  cap: .5,  gap: .06, files: og('swords-starninjas', 'sword_clash.1', 'sword_clash.2', 'sword_clash.3', 'sword_clash.4', 'sword_clash.5') },
  clang:   { g: .6,  cap: .45, gap: .09, files: og('swords-starninjas', 'sword_clash.1', 'sword_clash.2', 'sword_clash.3', 'sword_clash.4', 'sword_clash.5') },   // the ring on a critical hit, and a parry
  iron:    { g: .85, cap: .36, gap: .08, files: imp('Metal_heavy', 0, 1, 2, 3, 4) },
  punch:   { g: .75, cap: .45, gap: .07, files: imp('Punch_medium', 0, 1, 2, 3) },
  heavy:   { g: .9,  cap: .6,  gap: .09, files: og('combat-150', 'BlastImpact*') },
  soft:    { g: .45, cap: .2,  gap: .12, files: imp('Soft_medium', 0, 1, 2, 3, 4) },
  // The Drummer's beat (Build 98; the user: "The drum needs a drum sound when it bangs the drum like when the stick goes
  // down on itself"). The library has no drum, so this one is made here: see drumHit. Unheard by me; the user judges it.
  drum:    { g: .8,  cap: .5,  gap: .12, files: { made: () => [drumHit(92, 1), drumHit(86, 2), drumHit(99, 3)] } },
  thump:   { g: .8,  cap: .55, gap: .1,  files: imp('Soft_heavy', 0, 1, 2, 3) },
  wood:    { g: .7,  cap: .33, gap: .07, files: imp('Wood_medium', 0, 1, 2, 3) },
  twig:    { g: .55, cap: .27, gap: .08, files: imp('Wood_light', 0, 1, 2) },
  chop:    { g: .85, cap: .31, gap: .08, files: ['rpg-audio/chop', ...imp('Wood_heavy', 0, 2)] },
  glass:   { g: .5,  cap: .4,  gap: .08, files: og('combat-150', 'BreakGlass*') },   // Mirror, Crystal, Glacier, Mime, Alchemist, the Wizard's touch
  shatter: { g: .7,  cap: .6,  gap: .2,  files: og('combat-150', 'BreakGlass*') },   // frozen solid
  bell:    { g: .6,  cap: .7,  gap: .25, files: imp('Bell_heavy', 2, 3, 4) },
  toll:    { g: .75, cap: 1.5, gap: .6,  files: imp('Bell_heavy', 0) },
  tick:    { g: .4,  cap: .14, gap: .09, files: imp('Generic_light', 0, 1, 2, 3, 4) },
  tin:     { g: .45, cap: .2,  gap: .09, files: imp('Tin_medium', 0, 1, 2, 3) },
  // a sound of its own for each kind of fighter (round four of the picker)
  katana:  { g: .8,  cap: .65, gap: .1,  files: sn('Melee Weapons', 'Axe Flesh Hit', 3) },      // Samurai
  axe:     { g: .85, cap: .5,  gap: .08, files: sn('Melee Weapons', 'Axe Flesh Hit', 4) },      // Berserker, Viking, Mimic
  dagger:  { g: .6,  cap: .32, gap: .07, files: sn('Sound Effects Collection', 'Shears') },      // Ninja, Shadow
  slam:    { g: .8,  cap: .55, gap: .1,  files: imp('Plank_medium', 0, 1, 2, 3) },               // body slams: Snowball, Penguin, Frog...
  clunk:   { g: .65, cap: .45, gap: .07, files: [sn('Steampunk Machines', 'texture_038'), sn('Steampunk Machines', 'texture_053')] },   // Clockmaker, Engineer, Emperor, Gladiator, Echo
  thorn:   { g: .55, cap: .3,  gap: .08, files: sn('Videogame Foley', 'Dry Tree Branches') },    // Bramble, Cactus, Archer
  goo:     { g: .6,  cap: .4,  gap: .1,  files: sn('Gore Mini', 'Gore Splatter', 3) },           // Spider, Plague Doc, Mushroom, Moth, Chef
  buzz:    { g: .5,  cap: .4,  gap: .12, files: seg('Lumberjack', 'Chainsaw Working', [8, 14], .45) },   // Chainsaw
  sting:   { g: .55, cap: .3,  gap: .09, files: og('own-synth', 'bee*') },   // Beekeeper: a short insect buzz, synthesised with ffmpeg for this game (unheard by me)
  knock:   { g: .6,  cap: .3,  gap: .09, files: og('rpg-rubberduck', 'wood_0*') },                              // Yo-yo (my guess, unheard: wood on wood)
  thunder: { g: .7,  cap: 1.1, gap: .3,  files: [lf('oga/sfx100-v2/sfx100v2_thunder_01.ogg', { best: 1.1 })] },   // Storm Cloud's bolts, Zeus: a recorded clap of thunder (2026-12-11: the user called the electric sounds weird; chosen unheard)
  spark:   { g: .5,  cap: .3,  gap: .09, files: sn('Battle Droid', 'Droid-UI') },                // Netrunner, Glitch, Drone Pilot, Battery
  touch:   { g: 0.95, cap: 0.227, gap: .09, files: [lf("kenney/impact-sounds/Audio/footstep_snow_001.ogg", { at: [0], len: 0.21 })] },   // Painter, Pharaoh, Lighthouse, the Priest's rays. Since Build 137 the recording the owner chose for the Lich's bolt landing (li_bolthit), which this sound used to be
  wave:    { g: .55, cap: .8,  gap: .2,  files: og('combat-150', 'Water Spell Impact*') },       // Tide's wave
  block:   { g: .7,  cap: .7,  gap: .25, files: sn('Melee Weapons', 'Shield Block', 5) },        // a shield stops a hit
  wall:    { g: .4,  cap: .16, gap: .1,  files: ['impact-sounds/footstep_concrete_000', 'impact-sounds/footstep_concrete_001', 'impact-sounds/footstep_concrete_002', 'impact-sounds/footstep_concrete_003', 'impact-sounds/footstep_concrete_004'] },   // a fighter bounces off a wall: a soft, short thud (my choice, unheard)
  // launching, casting and the larger events
  gun:     { g: .5,  cap: .35, gap: .12, files: sn('Desert Eagle', '4m Left', 4) },   // the Gunner
  revolver:{ g: .55, cap: .55, gap: .12, files: sn('Smith & Wesson', '3m Behind', 4) },   // the Cowboy
  rail:    { g: .5,  cap: .7,  gap: .12, files: sn('Sci-Fi Energy Weapons', 'Shot Pulse') },   // the Railgun: a charged energy pulse
  loose:   { g: .45, cap: .35, gap: .12, files: og('rpg-artisticdude', 'swing', 'swing2', 'swing3') },   // the bow, the Frog's tongue, the Cactus's spines, the Fisher's line
  whoosh:  { g: .45, cap: .45, gap: .15, files: og('rpg-artisticdude', 'swing', 'swing2', 'swing3') },   // thrown things
  cast:    { g: 0.93, cap: 0.269, gap: .15, files: [lf("oga/fantasy-sound-effects-tinysized-sfx/tinysized/sfx-cc0/tube-plastic-whoosh-02.wav", { at: [0.03], len: 0.249 })] },   // Wizard, Witch, Zeus. Since Build 137 the recording the owner chose for the Lich's bolt (li_bolt), which this sound used to be (they had called the old one "that weird sound")
  zap:     { g: .55, cap: .4,  gap: .1,  files: [lf('oga/electricity-bmaczero/spark.wav'), lf('oga/electricity-bmaczero/continuousspark.wav'), lf('oga/electricity-faxcorp/groundhit.wav')] },   // lightning: recordings of a real spark from a small Tesla coil (2026-12-11: replaced; chosen unheard)
  boom:    { g: .9,  cap: 1.1, gap: .15, files: sn('Explosion SFX', 'Medium Realistic Explosion') },
  rumble:  { g: .9,  cap: 1.0, gap: .4,  files: ['sci-fi-sounds/lowFrequency_explosion_001'] },
  ko:      { g: .9,  cap: 1.3, gap: .4,  files: og('combat-150', 'ElectricExplosion*') },   // a fighter falls
  hum:     { g: .35, cap: .95, gap: .5,  files: ['sci-fi-sounds/forceField_000', 'sci-fi-sounds/forceField_002'] },
  rise:    { g: .3,  cap: .42, gap: .2,  files: ['digital-audio/phaserUp2', 'digital-audio/phaserUp4', 'digital-audio/phaserUp6'] },
  fall:    { g: .3,  cap: .47, gap: .2,  files: ['digital-audio/phaserDown1', 'digital-audio/phaserDown2'] },
  pop:     { g: .45, cap: .2,  gap: .1,  files: ['interface-sounds/drop_001', 'interface-sounds/drop_002', 'interface-sounds/drop_003'] },
  latch:   { g: .5,  cap: .3,  gap: .15, files: ['rpg-audio/metalLatch', 'rpg-audio/metalClick'] },
  // the scroll and the plates
  page:    { g: .5,  cap: .4,  gap: .05, files: ['rpg-audio/bookFlip2', 'rpg-audio/bookFlip3', 'rpg-audio/bookPlace1'] },
  open:    { g: .55, cap: .3,  gap: .05, files: ['rpg-audio/bookOpen', 'rpg-audio/bookClose'] },
  place:   { g: .5,  cap: .35, gap: .05, files: ['rpg-audio/bookPlace2', 'rpg-audio/bookPlace3'] },
  draw:    { g: .8,  cap: .48, gap: .2,  files: ['rpg-audio/drawKnife1', 'rpg-audio/drawKnife2', 'rpg-audio/drawKnife3'] },
  coins:   { g: .6,  cap: .85, gap: .2,  files: ['rpg-audio/handleCoins', 'rpg-audio/handleCoins2'] },
  click:   { g: .35, cap: .1,  gap: .04, files: ['ui-audio/click1', 'ui-audio/click2', 'ui-audio/click3'] },
  door:    { g: .75, cap: .7,  gap: .4,  files: ['rpg-audio/doorClose_1', 'rpg-audio/doorClose_4'] },
};

// The sounds of the 47 units that joined in Build 113 (they were candidates on the review page until then). Chosen by name, length and loudness: I
// cannot hear them, so every one is a guess for the user's ear to judge. Sources: the library's public-domain packs,
// more public-domain packs from opengameart.org fetched that day (each folder has a LICENCE-NOTE.txt), two files from
// Wikimedia Commons (a wolf's howl, public domain; a whip crack by Mike Koenig, CC BY 3.0, credited), and the Sonniss
// bundle for guns, the tree, the aeroplane and the energy blade (inside the built file only).
const UNIT_GROUPS = {
  holy:    { g: .55, cap: .9,  gap: .25, files: og('combat-150', 'Healing Spell Impact 10_s*', 'Healing Spell Impact 11_s*', 'Healing Spell Impact 12_s*') },
  heal:    { g: .5,  cap: .8,  gap: .25, files: og('combat-150', 'Healing Spell Impact 1_s*', 'Healing Spell Impact 2_s*', 'Healing Spell Impact 3_s*') },
  fire:    { g: .65, cap: .9,  gap: .2,  files: og('combat-150', 'Fire Spell Impact 1_s*', 'Fire Spell Impact 2_s*', 'Fire Spell Impact 3_s*', 'Fire Spell Impact 4_s*') },
  roar:    { g: .75, cap: 1.3, gap: .5,  files: [lf('oga/deep-monster-roar/monster_roar.wav', { best: 1.3 }), lf('oga/creature-80/roar_01.ogg'), lf('oga/creature-80/roar_03.ogg')] },
  howl:    { g: .7,  cap: 1.9, gap: .8,  files: [lf('commons/wolf-howls/Wolf_howls.ogg', { best: 1.9 })] },
  bark:    { g: .7,  cap: .5,  gap: .2,  files: [lf('oga/dog-sounds/Dog/Dog 2.wav', { takes: 3, af: 'asetrate=37500,aresample=44100' })] },   // the hound: a full recording slowed 15% for a bigger dog (the first bark was a tiny 8 kHz clip: "sounds like a puppy")
  growl:   { g: .75, cap: 1.0, gap: .35, files: [lf('oga/wolf-monster/wolf_monster_6.mp3', { best: 1.0 }), Object.assign(sn('Robotic Creatures', 'Long Growl'), { best: 1.0 })] },   // the Werewolf
  bite:    { g: .8,  cap: .35, gap: .08, files: ['bite-small', 'bite-small2', 'bite-small3'].map(n => lf('oga/rpg-artisticdude/RPG Sound Pack/NPC/beetle/' + n + '.wav', { af: 'asetrate=33000,aresample=44100' })) },   // jaws: the Hydra's heads (a small creature's bite slowed by a third)
  branch:  { g: .95, cap: .45, gap: .08, files: [lf('oga/sfx100-v2/sfx100v2_wood_hit_01.ogg'), lf('oga/sfx100-v2/sfx100v2_wood_hit_02.ogg'), lf('oga/sfx100-v2/sfx100v2_wood_hit_03.ogg')] },   // the Treant's blows
  banish:  { g: 0.97, cap: 0.564, gap: .15, files: [lf("freesound/fsd50k/clips/403642.wav", { at: [0.035], len: 0.544 })] },   // the Cultist's fiend destroyed. Since Build 137 the recording the owner chose for the Lich's dead struck down (li_break; its ghost's, li_fade, is the other that replaced this sound: my choice between the two)
  gem:     { g: .5,  cap: .4,  gap: .08, files: og('rpg-rubberduck', 'item_gem_0*') },   // an experience pip picked up
  swish:   { g: .55, cap: .35, gap: .1,  files: [1, 2, 3, 4, 5, 6].map(k => lf('oga/swishes/swishes/swish-' + k + '.wav')) },
  grunt:   { g: .6,  cap: .6,  gap: .25, files: [lf('oga/creature-80/grunt_02.ogg'), lf('oga/creature-80/grunt_04.ogg'), lf('oga/creature-80/grunt_05.ogg')] },
  bonk:    { g: .75, cap: .5,  gap: .2,  files: [lf('oga/sfx100/pot_01.ogg'), lf('oga/sfx100/pot_02.ogg')] },   // a struck pot: the Blue Guy meeting a wall
  ooh:     { g: .6,  cap: .75, gap: .5,  files: [lf('oga/creature-80/ooh.ogg')] },
  flagsnap:{ g: .6,  cap: .4,  gap: .3,  files: og('rpg-artisticdude', 'cloth-heavy', 'cloth') },
  whip:    { g: .8,  cap: .5,  gap: .15, files: [lf('commons/whip-koenig/Whip-sound.ogg')] },
  slap:    { g: .8,  cap: .35, gap: .1,  files: [lf('oga/thwack/PCM/thwack-01.wav'), lf('oga/thwack/PCM/thwack-03.wav'), lf('oga/thwack/PCM/thwack-05.wav'), lf('oga/thwack/PCM/thwack-07.wav')] },
  coin:    { g: .5,  cap: .35, gap: .07, files: og('rpg-artisticdude', 'coin', 'coin2', 'coin3') },
  levelup: { g: .5,  cap: 1.0, gap: .5,  files: [lf('oga/levelup-13/Rise01.aif'), lf('oga/levelup-13/Rise02.aif')] },
  chant:   { g: .6,  cap: 1.8, gap: 1.2, files: [lf('oga/creepy-chanting/chant1.wav', { best: 1.8 }), lf('oga/creepy-chanting/chant7.wav', { best: 1.8 })] },
  dark:    { g: .6,  cap: 1.1, gap: .5,  files: og('combat-150', 'GravityBomb_01_s*', 'GravityBomb_02_s*', 'GravityBomb_03_s*') },
  bones:   { g: .6,  cap: .5,  gap: .15, files: ['casino-audio/dice-shake-1', 'casino-audio/dice-shake-2', 'casino-audio/dice-shake-3'] },   // the Skeleton falls apart and gathers again. (Build 137 gave it the Lich's twigs-dropping recording; the owner the same day: "revert the skeleton falling appart and gathering sound". The Lich no longer uses this sound.)
  stone:   { g: .7,  cap: .6,  gap: .12, files: og('rpg-rubberduck', 'stones_0*') },
  saber:   { g: .45, cap: .6,  gap: .12, files: [sn('Distinct Whooshes', 'Pure SciFi-Whoosh'), sn('Essential Scifi', 'WHOOSH PASS')] },
  saberhit:{ g: .6,  cap: .6,  gap: .1,  files: sn('Anime Studio', 'Energy Sword Cut', 3) },
  cannon:  { g: .8,  cap: .9,  gap: .12, files: [sn('Steampunk Weapon', 'cannon_shot'), og('combat-150', 'HeavyShot_01*', 'HeavyShot_02*')] },
  launch:  { g: .8,  cap: .4,  gap: .15, files: [Object.assign(sn('Beretta 1201', 'FIRING - Close'), { af: 'lowpass=f=800,volume=6', best: .4 })] },   // a shotgun's report with the top taken off: the thump of a launcher
  rifle:   { g: .5,  cap: .4,  gap: .05, files: sn('SVD Dragunov', 'SOURCE Single Shots', 3) },
  mg:      { g: .5,  cap: .42, gap: .2,  files: sn('Indoor Gun Acoustics', 'MP5 9mm', 2) },
  horn:    { g: .6,  cap: 1.6, gap: 1,   files: [lf('oga/horn-their-coming/theircoming_0.ogg', { best: 1.6 })] },
  prop:    { g: .55, cap: 1.4, gap: 1,   files: [Object.assign(sn('Aircraft Ambient', 'Airplane - FLY - By'), { best: 1.4 })] },
  servo:   { g: .45, cap: .45, gap: .2,  files: [sn('Drill - Foley', 'Drill_09'), sn('Drill - Foley', 'Drill_22')] },
  rocket:  { g: .6,  cap: .8,  gap: .2,  files: ['sci-fi-sounds/thrusterFire_000', 'sci-fi-sounds/thrusterFire_002'] },
  croak:   { g: .65, cap: .5,  gap: .2,  files: [lf('oga/frog-croaks/croak_01_0.mp3'), lf('oga/frog-croaks/croak_03.mp3'), lf('oga/frog-croaks/croak_04.mp3')] },
  gulp:    { g: .65, cap: .5,  gap: .2,  files: [lf('oga/creature-80/eat_01.ogg'), lf('oga/creature-80/eat_02.ogg'), lf('oga/creature-80/eat_03.ogg')] },
  timber:  { g: .75, cap: 1.5, gap: .6,  files: [Object.assign(sn('Lumberjack', 'Tree Crack and Fall'), { best: 1.5 })] },
  wail:    { g: 0.96, cap: 0.853, gap: .4, files: [lf("oga/rpg-artisticdude/RPG Sound Pack/NPC/shade/shade13.wav", { at: [0.02], len: 0.833 })] },   // the Spirit takes a body. Since Build 137 the recording the owner chose for the Lich's ghost (li_chill), which this sound used to be
  flap:    { g: .6,  cap: .4,  gap: .2,  files: og('rpg-artisticdude', 'cloth-heavy', 'cloth') },   // heavy cloth snapping: the nearest thing in the library to a wingbeat
  crown:   { g: .5,  cap: .9,  gap: .5,  files: og('rpg-artisticdude', 'metal-ringing') },
  // The stages of a fight (Build 121). The user, 2026-12-24: "the sound should be better when it's done and themed to
  // each effect". One sound per stage, each several recordings laid over one another (mix below). Chosen by name and
  // length, unheard by me; the user judges them.
  //   double damage: a sword drawn, then a heavy struck drum
  //   speed:         a fast whoosh with a rising tone under it
  //   triple damage: a deep horn blast over a boom
  stage1:  { g: .9,  cap: 1.4, gap: 1,   files: mix(1.4, { lib: 'oga/rpg-artisticdude/RPG Sound Pack/battle/sword-unsheathe.wav', g: .9 }, { sn: 'Modern Cinematic Impact', name: 'impact_percussion_009', g: 1, at: .14 }) },
  stage2:  { g: .9,  cap: 1.3, gap: 1,   files: mix(1.3, { sn: 'Distinct Whooshes', name: 'Pure SciFi-Whoosh Fast 03', g: 1 }, { lib: 'oga/levelup-13/Rise01.aif', g: .45, at: .1 }) },
  stage3:  { g: 1,   cap: 1.9, gap: 1,   files: mix(1.9, { sn: 'Cinematic Feel', name: 'Cinematic Horn', g: 1, best: 1.9 }, { sn: 'Modern Cinematic Impact', name: 'impact_boom_003', g: .85, best: 1.6 }) },
  // The War Drummer and the Bomb as reworked (Build 134). These are the takes the fighters had in the video the user watched
  // and approved on 2026-12-30 ("These versions of drummer and bomb should be in the live game"): the first take of each row
  // on the rework page. All four are CC0. Unheard by me. (The Bomb's fuse makes no sound: "Remove that horrible fuse sound".)
  drumbeat:  { g: 1, cap: .66, gap: .06, files: [lf('github/sonic-pi-samples/drum_tom_lo_soft.flac')] },                                              // an ordinary beat: a low tom, soft stick
  drumboom:  { g: 1, cap: .96, gap: .06, files: [lf('github/vcsl/Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v7_rr1_Sum.wav')] },   // the big fourth beat: a concert bass drum
  drumwave:  { g: 1, cap: .6,  gap: .06, files: [lf('freesound/fsd50k/clips/243400.wav', { at: [.434], len: .574 })] },                               // a wave strikes the rival: a low poof of air
  bombblast: { g: 1, cap: 1.45, gap: .06, files: [lf('freesound/fsd50k/clips/251759.wav', { at: [.085], len: 1.422 })] },                             // the Bomb blows up: a close, booming explosion
  // The Lich (Build 136). The user asked for "new sounds for all of the lich sounds" and chose each of these by ear on
  // soundpick.html on 2026-12-31 ("Lich sounds 1: li_bolt=A ... li_spent=C"; the bone thrower's throw keeps `swish`).
  // One take each, cut and levelled as it was on that page (g = how loud it stood there). All CC0.
  li_bolt:    { g: 0.93, cap: 0.269, gap: .06, files: [lf("oga/fantasy-sound-effects-tinysized-sfx/tinysized/sfx-cc0/tube-plastic-whoosh-02.wav", { at: [0.03], len: 0.249 })] },   // the Lich throws a bolt of cold fire: Hollow tube whoosh
  li_bolthit: { g: 0.95, cap: 0.227, gap: .06, files: [lf("kenney/impact-sounds/Audio/footstep_snow_001.ogg", { at: [0], len: 0.21 })] },   // the bolt hits the rival: Packed snow crunch, soft
  li_rise0:   { g: 1.01, cap: 0.437, gap: .06, files: [lf("oga/breaking-rock/rock_break.ogg", { at: [0.005], len: 0.429 })] },   // a skeleton climbs out of the floor: Rock cracks apart, hard
  li_rise1:   { g: 1.03, cap: 0.693, gap: .06, files: [lf("freesound/fsd50k/clips/249319.wav", { at: [1.931], len: 0.673 })] },   // a bone thrower climbs out: Bones and shells, quick shake
  li_rise2:   { g: 0.95, cap: 1.427, gap: .06, files: [lf("oga/misc-sfx-pack/SFX/SFX/GhostOhh.ogg", { at: [0], len: 1.407 })] },   // a ghost rises: Ghost ohh moan
  li_cut:     { g: 0.96, cap: 0.284, gap: .06, files: [lf("oga/fantasy-sound-effects-tinysized-sfx/tinysized/sfx-cc0/apple-cut-01.wav", { at: [0.025], len: 0.264 })] },   // a skeleton's blade cuts the rival: Knife through apple, low
  li_bone:    { g: 0.94, cap: 0.112, gap: .06, files: [lf("oga/bones-rattle/bones_rattle/4.ogg", { at: [0], len: 0.11 })] },   // a thrown bone hits the rival: Lower bone knock
  li_chill:   { g: 0.96, cap: 0.853, gap: .06, files: [lf("oga/rpg-artisticdude/RPG Sound Pack/NPC/shade/shade13.wav", { at: [0.02], len: 0.833 })] },   // a ghost passes through the rival: Shade's low sigh
  li_break:   { g: 0.97, cap: 0.564, gap: .06, files: [lf("freesound/fsd50k/clips/403642.wav", { at: [0.035], len: 0.544 })] },   // a skeleton or a bone thrower is struck down: Dry crack, bones break
  li_fade:    { g: 0.85, cap: 0.878, gap: .06, files: [lf("freesound/fsd50k/clips/237407.wav", { at: [0.06], len: 0.858 })] },   // a ghost is struck down: Match hisses out
  li_spent:   { g: 0.94, cap: 0.544, gap: .06, files: [lf("archive/designers-choice/WOOD/IMPACT/WOODImpt-Blue Snowball Microphone, CU_Small Pile of Twigs, Drop to Floor_Nicholas Judy_TDC.flac", { at: [0], len: 0.524 })] },   // one of the dead is worn out and falls apart: Pile of twigs dropped, soft
  // Zeus and Prometheus (Build 140). The owner chose these by ear on soundpick.html on 2027-01-01 ("Prometheus sounds 1:
  // pm_throw=C pm_hit=now pm_split=F pm_dagger=now", "Zeus sounds 1: zs_bolt=C zs_hit=L zs_thunder=now zs_lost=A
  // zs_sword=now"). One take each, cut and levelled as it was on that page. The moments left at "now" stay in SAME below.
  pm_throw:  { g: 0.66, cap: 0.414, gap: 0.2, files: [lf("oga/catching-fire/flame.ogg", { at: [0.05], len: 0.399 })] },   // Prometheus throws a ball of fire: Something catches fire, deep whoof (C; CC0 1.0)
  pm_split:  { g: 0.93, cap: 0.21, gap: 0.06, flat: 1, files: [lf("freesound/fsd50k/clips/378636.wav", { at: [2.868], len: 0.19 })] },   // a fire splits in two at a wall: Burning stick knocked, dull crack (F; CC0 1.0)
  zs_bolt:   { g: 0.98, cap: 0.424, gap: 0.06, files: [lf("archive/designers-choice/ELECTRICITY/ARC/ELECArc-Samsung Galaxy Smartphone, CU_Tesla Coil, Sparking, Bursts_Nicholas Judy_TDC.flac", { at: [14.078], len: 0.404 })] },   // Zeus hurls a thunderbolt: Tesla coil burst, buzzing snap (C; CC0 1.0)
  zs_hit:    { g: 0.92, cap: 0.155, gap: 0.1, files: [lf("archive/designers-choice/FIREWORKS/RECREATIONAL/FRWKRec-Samsung Galaxy Smartphone, CU_Firecracker Sizzling, Crackling_Nicholas Judy_TDC.flac", { at: [34.691], len: 0.135 })] },   // a small bolt strikes the rival: Tiny firecracker crackle (L; CC0 1.0)
  zs_lost:   { g: 0.85, cap: 0.878, gap: 0.09, flat: 1, files: [lf("freesound/fsd50k/clips/237407.wav", { at: [0.06], len: 0.858 })] },   // a blow knocks the charge out of Zeus: Match doused, crackling sizzle (A; CC0 1.0)
};

// library lookup: 'pack/name' -> file path
function walk(d, out = []) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (/\.(ogg|wav|mp3|flac)$/i.test(e.name)) out.push(p); } return out; }
const index = {};
for (const f of walk(path.join(LIB, 'kenney'))) index[path.relative(path.join(LIB, 'kenney'), f).split(path.sep)[0] + '/' + path.basename(f).replace(/\.\w+$/, '')] = f;
const OGA = fs.existsSync(path.join(LIB, 'oga')) ? walk(path.join(LIB, 'oga')).filter(f => !/__MACOSX|[\\/]\./.test(f)).map(f => ({ f, pack: path.relative(path.join(LIB, 'oga'), f).split(path.sep)[0], base: path.basename(f).replace(/\.\w+$/, '') })) : [];
const SON = fs.existsSync(path.join(LIB, 'sonniss')) ? walk(path.join(LIB, 'sonniss')).map(f => ({ f, rel: path.relative(LIB, f).split(path.sep).join('/').toLowerCase(), base: path.basename(f).replace(/\.\w+$/, '').toLowerCase() })) : [];
// single takes out of a long recording: where the sound jumps up out of quiet, the loudest `max` of those, in time order
function cutTakes(x, cap, max) {
  const hop = Math.round(.01 * RATE), env = [];
  for (let i = 0; i + hop <= x.length; i += hop) { let m = 0; for (let k = 0; k < hop; k++) m = Math.max(m, Math.abs(x[i + k])); env.push(m); }
  let peak = 0; for (const v of env) peak = Math.max(peak, v);
  const th = peak * .22, quiet = peak * .06, starts = [];
  let calm = 100;
  for (let i = 0; i < env.length; i++) { if (env[i] > th && calm >= 18) { let p = 0; for (let k = i; k < Math.min(env.length, i + 8); k++) p = Math.max(p, env[k]); starts.push({ i, p }); calm = 0; } else if (env[i] < quiet) calm++; else if (env[i] > th) calm = 0; }
  return starts.sort((a, b) => b.p - a.p).slice(0, max).sort((a, b) => a.i - b.i).map(s => tidy(x.slice(Math.max(0, s.i * hop - Math.round(.004 * RATE)), s.i * hop + Math.round((cap + .3) * RATE)), cap));
}
// A drum made from nothing: the skin's note falling from a little over twice its pitch as the head settles (f1 is where
// it settles, in Hz: about a floor tom), two of a drumhead's own overtones (1.59 and 2.3 times the note, which is what
// makes it a drum and not a bell), and a few milliseconds of noise for the stick.
function drumHit(f1, seed) {
  const n = Math.round(RATE * .5), x = new Float32Array(n), f0 = f1 * 2.2;
  let s = seed * 7919 + 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2147483648 - 1; };
  for (let i = 0; i < n; i++) {
    const t = i / RATE, ph = 2 * Math.PI * (f1 * t + (f0 - f1) * (1 - Math.exp(-20 * t)) / 20);
    x[i] = .9 * Math.sin(ph) * Math.exp(-8 * t) + .3 * Math.sin(ph * 1.59) * Math.exp(-14 * t) + .18 * Math.sin(ph * 2.3) * Math.exp(-20 * t) + .4 * rnd() * Math.exp(-80 * t);
  }
  return x;
}
// the clips of one sound, ready to be laid end to end
function clips(G) {
  if (G.files && G.files.made) return G.files.made().map(x => tidy(x, G.cap));
  const one = F => {
    if (F && (F.sn || F.lib)) {
      let file;
      if (F.sn) {
        const hit = SON.filter(x => x.rel.includes(F.sn.toLowerCase()) && x.base.includes(F.name.toLowerCase())).sort((a, b) => a.base.localeCompare(b.base, 'en', { numeric: true }));
        if (!hit.length) throw new Error('not in the library: sonniss / ' + F.sn + ' / ' + F.name);
        file = hit[0].f;
      } else { file = path.join(LIB, F.lib); if (!fs.existsSync(file)) throw new Error('not in the library: ' + F.lib); }
      const x = decode(file, F.af);
      const out = F.at ? F.at.map(t => tidy(x.slice(Math.round(t * RATE), Math.round((t + F.len) * RATE)), G.cap)) : F.best ? [tidy(loudest(x, F.best), G.cap)] : F.takes ? cutTakes(x, G.cap, F.takes) : [tidy(x, G.cap)];
      if (!out.length) throw new Error('no takes found in ' + file);
      return out;
    }
    return resolve(typeof F === 'string' ? [F] : F).map(f => tidy(decode(f), G.cap));
  };
  return Array.isArray(G.files) && G.files.some(F => typeof F !== 'string') ? G.files.flatMap(one) : one(G.files);
}
function resolve(files) {
  if (Array.isArray(files)) return files.map(id => { if (!index[id]) throw new Error('not in the library: ' + id); return index[id]; });
  const out = [];
  for (const n of files.names) {
    const hit = OGA.filter(x => x.pack === files.og && (n.endsWith('*') ? x.base.toLowerCase().startsWith(n.slice(0, -1).toLowerCase()) : x.base.toLowerCase() === n.toLowerCase())).sort((a, b) => a.base.localeCompare(b.base, 'en', { numeric: true }));
    if (!hit.length) throw new Error('not in the library: oga/' + files.og + '/' + n);
    for (const x of hit) if (!out.includes(x.f)) out.push(x.f);
  }
  return out;
}

// the loudest stretch of `len` seconds in a long recording (by its summed loudness), starting a little before it rises
function loudest(x, len) {
  const hop = Math.round(.02 * RATE), n = Math.round(len * RATE), env = [];
  for (let i = 0; i + hop <= x.length; i += hop) { let e = 0; for (let k = 0; k < hop; k++) e += x[i + k] * x[i + k]; env.push(e); }
  const w = Math.max(1, Math.round(n / hop)); let sum = 0, best = -1, at = 0;
  for (let i = 0; i < env.length; i++) { sum += env[i]; if (i >= w) sum -= env[i - w]; if (i >= w - 1 && sum > best) { best = sum; at = i - w + 1; } }
  const a = Math.max(0, at * hop - Math.round(.03 * RATE));
  return x.slice(a, a + n);
}
function decode(file, af) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, ...(af ? ['-af', af] : []), '-ac', '1', '-ar', String(RATE), '-f', 's16le', '-'], { maxBuffer: 1 << 29 });
  if (r.status !== 0) throw new Error('ffmpeg could not read ' + file + ': ' + r.stderr);
  const b = r.stdout, n = b.length >> 1, out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = b.readInt16LE(i * 2) / 32768;
  return out;
}
// trim silence, cap the length, bring the peak to a common level, and fade the ends so nothing clicks
function tidy(x, cap) {
  let a = 0, b = x.length - 1; const th = 0.006;
  while (a < b && Math.abs(x[a]) < th) a++;
  while (b > a && Math.abs(x[b]) < th) b--;
  a = Math.max(0, a - 40); b = Math.min(x.length - 1, b + 400);
  let y = x.slice(a, Math.min(b + 1, a + Math.round(cap * RATE)));
  let peak = 0; for (const v of y) peak = Math.max(peak, Math.abs(v));
  const k = peak > 0 ? 0.89 / peak : 1, cut = y.length === Math.round(cap * RATE);
  const fin = Math.min(y.length, Math.round(.002 * RATE)), fout = Math.min(y.length, Math.round((cut ? .09 : .02) * RATE));
  for (let i = 0; i < y.length; i++) { let g = k; if (i < fin) g *= i / fin; const e = y.length - 1 - i; if (e < fout) g *= e / fout; y[i] *= g; }
  return y;
}
// Names that for now play another name's recordings (no sound is added to the file). Build 139 gave every sound moment
// of Zeus and Prometheus a name of its own, so the owner's choices on the sound-picking page can replace them one by one
// without touching the rules: a chosen recording becomes a group of that name in UNIT_GROUPS and leaves this list.
const SAME = {
  zs_thunder: ['thunder', .3], zs_sword: ['slash', .07],
  pm_hit: ['fire', .1], pm_dagger: ['dagger', .07],
};
const parts = [new Float32Array(Math.round(.25 * RATE))], map = {};
let pos = parts[0].length, takes = 0;
for (const n in UNIT_GROUPS) { if (GROUPS[n]) throw new Error('two sounds are called ' + n); GROUPS[n] = UNIT_GROUPS[n]; }
const TABLE = GROUPS, STEM = 'brawl';
for (const [name, G] of Object.entries(TABLE)) {
  map[name] = { g: G.g, gap: G.gap, v: [] };
  if (G.flat) map[name].flat = 1;                       // played at its own pitch whatever the event asks (see brawl-app.js sfx)
  for (const y of clips(G)) {
    map[name].v.push([+(pos / RATE).toFixed(4), +(y.length / RATE).toFixed(4)]);
    parts.push(y, new Float32Array(Math.round(GAP * RATE)));
    pos += y.length + Math.round(GAP * RATE); takes++;
  }
}
for (const [name, [of, gap]] of Object.entries(SAME)) { if (map[name] || !map[of]) throw new Error('SAME: ' + name + ' -> ' + of); map[name] = { g: map[of].g, gap, v: map[of].v }; if (map[of].flat) map[name].flat = 1; }
// write a WAV, then let ffmpeg make the MP3
const total = pos, pcm = Buffer.alloc(total * 2);
let o = 0; for (const p of parts) for (const v of p) { pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), o); o += 2; }
const head = Buffer.alloc(44);
head.write('RIFF', 0); head.writeUInt32LE(36 + pcm.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(pcm.length, 40);
fs.mkdirSync(path.join(OUT, 'sfx'), { recursive: true });
const wav = path.join(OUT, 'sfx', STEM + '.build.wav'), mp3 = path.join(OUT, 'sfx', STEM + '.mp3');
fs.writeFileSync(wav, Buffer.concat([head, pcm]));
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-codec:a', 'libmp3lame', '-b:a', '80k', '-ac', '1', '-ar', String(RATE), mp3], { encoding: 'utf8' });
fs.unlinkSync(wav);
if (r.status !== 0) throw new Error('ffmpeg could not write the mp3: ' + r.stderr);
fs.writeFileSync(path.join(OUT, 'sfx', 'CREDITS.txt'), 'brawl.mp3 is assembled mostly from public-domain (Creative Commons Zero) sound effects.\n\nFrom opengameart.org, licence checked 2026-11-26:\n  20 Sword Sound Effects (Attacks and Clashes), by StarNinjas: https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes\n  150 Combat Sound Effects, compiled by untamedpixels (its LICENSES.txt names each source): https://opengameart.org/content/150-combat-sound-effects\n  RPG Sound Pack, by artisticdude: https://opengameart.org/content/rpg-sound-pack\n  80 CC0 RPG SFX, by rubberduck: https://opengameart.org/content/80-cc0-rpg-sfx\n  and, checked 2026-12-11 (all CC0):\n  Magic Spell SFX, by JaggedStone: https://opengameart.org/content/magic-spell-sfx\n  Electricity Sound Effects, by BMacZero: https://opengameart.org/content/electricity-sound-effects-0\n  Electricity Game Sound Pack, by faxcorp: https://opengameart.org/content/electricity-game-sound-pack\n  100 CC0 SFX and 100 CC0 SFX #2, by rubberduck: https://opengameart.org/content/100-cc0-sfx https://opengameart.org/content/100-cc0-sfx-2\n  80 CC0 creature SFX, by rubberduck: https://opengameart.org/content/80-cc0-creature-sfx\n  CC0 Deep Monster Roar: https://opengameart.org/content/cc0-deep-monster-roar\n  Dog sounds: https://opengameart.org/content/dog-sounds\n  Thwack Sounds: https://opengameart.org/content/thwack-sounds\n  Frog Croaks: https://opengameart.org/content/frog-croaks\n  Creepy Incoherent Chanting: https://opengameart.org/content/creepy-incoherent-chanting\n  Their Coming (generic horn sound): https://opengameart.org/content/their-coming-generic-horn-sound\n  Level up, power up, Coin get (13 Sounds): https://opengameart.org/content/level-up-power-up-coin-get-13-sounds\n  Swishes Sound Pack: https://opengameart.org/content/swishes-sound-pack\n  Wolf Monster Sound: https://opengameart.org/content/wolf-monster-sound\n\nFrom Wikimedia Commons:\n  Wolf howls (public domain): https://commons.wikimedia.org/wiki/File:Wolf_howls.ogg\n  Whip sound, by Mike Koenig, used under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), trimmed and levelled: https://commons.wikimedia.org/wiki/File:Whip-sound.ogg\n\nOther public-domain (CC0) recordings, added 2026-12-30 for the War Drummer and the Bomb:\n  drum_tom_lo_soft, from the Sonic Pi project\'s samples: https://github.com/sonic-pi-net/sonic-pi/tree/dev/etc/samples\n  Bass Drum 1, from the Versilian Community Sample Library (VCSL): https://github.com/sgossner/VCSL\n  woosh, by freakinbehemoth: https://freesound.org/s/243400/\n  BOOMING PUNCHY EXPLOSION, by misosound: https://freesound.org/s/251759/\n\nPublic-domain (CC0) recordings added 2026-12-31 for the Lich, chosen by the owner:\n  tube-plastic-whoosh-02, by Vehicle: https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx\n  footstep_snow_001, by Kenney (kenney.nl): https://kenney.nl/assets/impact-sounds\n  rock_break, by themightyglider: https://opengameart.org/content/breaking-rock\n  bone shell, by blukotek (freesound.org): https://freesound.org/s/249319/\n  GhostOhh, by Timopy: https://opengameart.org/content/misc-sfx-pack\n  apple-cut-01, by Vehicle: https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx\n  4, by congusbongus: https://opengameart.org/content/bones-rattle\n  shade13, by artisticdude: https://opengameart.org/content/rpg-sound-pack\n  Wood_Bones_Break_Quick_Dry - 04, by LamaMakesMusic (freesound.org): https://freesound.org/s/403642/\n  Match Sizzle 02, by squareal (freesound.org): https://freesound.org/s/237407/\n  CU Small Pile of Twigs Drop to Floor, by Nicholas A. Judy (The Designer\'s Choice): https://archive.org/details/designers-choice-complete\n\nRecordings added 2027-01-01 for Zeus and Prometheus, chosen by the owner:\n  flame, by themightyglider (CC0 1.0): https://opengameart.org/content/catching-fire\n  fire_stick_shake, by 13FPanska_Kolar_Jan (freesound.org) (CC0 1.0): https://freesound.org/s/378636/\n  CU Tesla Coil Sparking Bursts, by Nicholas A. Judy (The Designer\'s Choice) (CC0 1.0): https://archive.org/details/designers-choice-complete\n  CU Firecracker Sizzling Crackling, by Nicholas A. Judy (The Designer\'s Choice) (CC0 1.0): https://archive.org/details/designers-choice-complete\n  Match Sizzle 02, by squareal (freesound.org) (CC0 1.0): https://freesound.org/s/237407/\n\nFrom the Sonniss #GameAudioGDC bundle (sonniss.com/gameaudiogdc), used under its licence: some sounds inside brawl.mp3 only. They are licensed for use in this game and are not offered for reuse.\n\nFrom Kenney (www.kenney.nl):\nPacks used: Impact Sounds, RPG Audio, Interface Sounds, UI Audio, Digital Audio, Sci-fi Sounds, Casino Audio.\n');
fs.writeFileSync(path.join(OUT, 'brawl-sfx.js'),
  '// Generated by tools/sfx-build.js. Where each sound sits inside sfx/brawl.mp3: name -> gain, shortest gap between plays, and its takes as [start, length] in seconds.\n' +
  "const SFX_FILE='sfx/brawl.mp3?h=" + require('crypto').createHash('md5').update(fs.readFileSync(mp3)).digest('hex').slice(0, 8) + "',SFX_LEAD=" + LEAD + ';\nconst SFX=' + JSON.stringify(map).replace(/"(\w+)":/g, '$1:') + ';\n');
console.log(Object.keys(GROUPS).length + ' sounds, ' + takes + ' takes, ' + (total / RATE).toFixed(1) + ' s, ' + Math.round(fs.statSync(mp3).size / 1024) + ' KB -> sfx/brawl.mp3');
