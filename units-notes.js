// Round three of the candidate units (units.html): what the user wrote about a unit in their second review on
// 2026-12-11 (`said`, their words) and what was changed in answer (`did`). Only the units they wrote about are here;
// the page lists these first, under "Changed this round". Anubis and the Portal Mage were marked "leave out" and are
// gone (47 units). Round two's notes are in this file's history (commit af00501).
const UNIT_NOTES={
  paladin:{said:'Hammer hit sound should be like the ogre hit sound',did:''},
  priest:{said:'Staff should be like the witches but blue tip maybe.',did:''},
  zeus:{said:'These electric sounds are weird still. Wherever these are used they need to be replaced.',did:''},
  lich:{said:'I feel like this guys mechanic is a little weird. Also there’s that weird sound again. Idk why but I feel like this guys mechanic should have 3 different kinds of minions that do different things but idk if that makes sense with the theme. Like minions that wander independently not like connected to him. Idk',did:''},
  phoenix:{said:'Should have some kind of active flame ability that’s unique, like an attack',did:''},
  dragon:{said:'Flames shouldn’t lock on perfectly like that',did:''},
  hydra:{said:'Hitting a head sjiuld lke instantly chop it off and spawn another or something, make the mechanic make more sense. Also there’s hit sound is weird.',did:''},
  werewolf:{said:'It’s bark currently sounds like a puppy',did:''},
  treant:{said:'Doesn’t seem like there’s a good hitting sound when the branches hit the enemy',did:''},
  hero:{said:'There’s that weird sound again. Also it shouldn’t just level up over time it should be from hits getting hit and maybe xp pips that are around the map.',did:''},
  witch:{said:'There’s that weird sound again.',did:''},
  cultist:{said:'There should be a better sound and visual effect when the summoned guys die, also I feel like sometimes they just don’t get hit by the enemy weapon.',did:''},
  king:{said:'Rivals shouldn’t try to pick up the crown, it should just happen if they go over it incidentally.',did:''},
  execut:{said:'Hit sound shiuld be like the over hit sound.',did:''},
  blueguy:{said:'Change his sounds.',did:''},
  soldier:{said:'I feel like the gun isn’t make in a sound for every bullet',did:''},
  captain:{said:'I feel like it’s not visually clear what kind of buffs he’s getting in there, also he should heal in there. Also there’s flag and fence should be like a realistic flowing flag and like matching our art style',did:''},
};
// What was done about each note (filled in from the builders' reports).
const UNIT_DID={
  paladin:'His hammer now lands with the Ogre’s heavy impact sound.',
  zeus:'The lightning, the thunder and the spell-cast sound are all new: a recorded spark from a Tesla coil, a recorded clap of thunder, and a different set of spell sounds. They are replaced everywhere, including the live game (Tesla, Storm Cloud, Wizard and the rest).',
  witch:'The “weird sound” was the spell-cast sound she shares with Zeus, the Lich and the Adventurer. It is replaced with a different set of spell sounds, here and in the live game, and she plays it at most once every two seconds (her hex always has it; her other bolts make a quiet staff swish).',
  hero:'Nothing comes with time any more. He earns experience by landing a blow, by taking one (half as much), and by rolling over blue gems that appear two at a time around the arena; each gain is a gem that flies into a small four-cell bar under him, and a full cell turns gold as he levels. The rival cannot take the gems and is not drawn to them. His spell uses the new cast sound, and far less often.',
  cultist:'Fiends are now solid: a rival’s weapon no longer passes through one (it did in about two passes out of three). Each blow or shot flashes it, cracks it and throws it back, and the third ends it. A dying fiend is cut in two over a crack of red light in the floor, its halves drop in, the crack closes and its dagger is left lying for a moment, with a new sound.',
  king:'The rival is no longer drawn towards a fallen crown. It moves exactly as it would with no crown there and wears it only if its own path happens to cross it; the King still goes straight back for it.',
  hydra:'Its heads are now solid things that come off. Any real blow takes the head on the side it lands (swords, bullets, arrows, thrown axes, lightning, body slams): it drops to the floor and two grow back from the stump within a second (two to start, six at most). Every head bites on its own, with a jaw-snap sound in place of the old chop and a mouth that opens with two fangs. Each head lost costs it a point of health, and new heads cannot be cut for a moment.',
  werewolf:'The puppy bark is gone: he now snarls with a deep wolf growl. (The Houndmaster’s hound also has a bigger dog’s bark.)',
  execut:'I read “over” as “ogre”: his axe now lands with the Ogre’s heavy impact sound.',
  priest:'He now swings the Witch’s staff, with the crystal blue where hers is green. His rays of light leave from the crystal.',
  lich:'The soul jar is gone. He now raises the dead out of cracks in the floor, one every few seconds and three at a time: a bone-white skeleton with a rusty blade that walks up and cuts, a violet bone thrower that keeps its distance, and a pale ghost that drifts onto the rival and chills it (ice on the rival, slow, no damage). Each wanders on its own and one blow of the rival’s weapon destroys it. The Lich himself throws a slow bolt of cold green fire, and casts less than half as often as before.',
  phoenix:'It now swoops. Every few seconds it slows, draws back and spreads burning wings, then flies one fixed curve past the rival at twice its speed: a wing sets the rival alight, and a line of fire is left on the floor for about two seconds that burns a rival standing in it. It still falls to ashes and rises again.',
  dragon:'The fire no longer follows the rival. The Dragon picks its direction once, as it draws breath, and after that the cone only swings round slowly like a hose, so a rival that runs across it gets clear. Stand in front of it and you still burn; each lick of flame hurts a little more to make up for the misses.',
  treant:'Every branch that lands now makes a heavy wooden blow. The creak when it roots and the snap when it pulls up are much quieter, so they no longer cover the hits.',
  soldier:'Every bullet now has its own rifle report, on the instant it leaves the muzzle (about 28 a fight; the sound player was dropping the quick ones before).',
  captain:'The standard is now cloth on a wooden pole with a gilt point: it hangs and stirs when he is away and streams out with a snap when he steps on, and it throws a moving shadow. The ground is fenced with squared wooden posts and sagging rope round a worn painted field in his colours. On it he now heals (green numbers, his health bar climbing), his sword grows and turns gold, and a shield comes up on the side his rival is on. He pays for it with less health.',
  blueguy:'All new sounds: a swish as he winds up, a grunt as he charges, meaty smacks for the flurry, and a struck-pot bonk with an “ooh” when he meets the wall.',
};
for(const k in UNIT_DID)if(UNIT_NOTES[k])UNIT_NOTES[k].did=UNIT_DID[k];
