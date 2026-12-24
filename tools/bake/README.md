# tools/bake: weapon pictures from 3D models

The weapons and parts fighters carry are not drawn in code. Each is a small picture in `art/weapons/<name>-v3.webp`,
rendered ("baked") once from a free 3D model. This folder is the tool that bakes them. It replaces the scratch pages
(`w3d-bake.html`, `w3d-bake2.html`, `w3d-bake3.html`) that made the existing pictures and were lost; its look was
worked out from those pictures and checked against them (see "How the look was recovered").

| File | What it is |
| --- | --- |
| `bake.js` | The command. Serves the page and the model, drives headless Chrome, writes the picture, prints the line that registers it. |
| `bake.html` | The page that does the rendering (three.js 0.160). The look's numbers are in `LOOK` at its top. |
| `find.js` | Finds CC0 models on Poly Pizza and fetches one into the art library with its licence note. |

Needs: Node 22 or later, Chrome (or `CHROME_PATH`), and the internet (three.js is loaded from cdn.jsdelivr.net,
pinned to 0.160.0). Nothing is installed; nothing here is loaded by the game.

## One command

```
node tools/bake/bake.js --model <file or URL: .glb .gltf .obj .fbx> --name kite --kind held|part --out <file.webp>
```

It writes the picture, a check sheet beside it (`<out>.preview.png`: look at it every time), and prints the line that
registers the picture, for example:

```
ART.register('sniper',[194,126]);                      a held weapon
ART.register('kite',[110,130,96,57.6,1]);              a part: [frame width, frame height, pixels to one model unit,
                                                       origin across the frame, frames]
```

Nothing is written into the game. Bake to a scratch folder, look, and copy the file in when it is right
("Putting a picture into the game").

## What a picture is

`brawl-art.js` (the header and `STRIPS`, `PARTS`, `drawHeld`, `drawAt`) is the reader's side. In short:

- Frames are stacked top to bottom. In each the thing lies along +x, held end at the left, seen from straight above,
  no outline, nothing behind it. Its origin (where the game pins it) is half way down the frame.
- Frame `k` of `n` is lit as the thing looks when the game has turned it `k/n` of a full turn. The game turns the
  picture and fades between the two nearest frames, so the lamp stays top left on screen. One frame = a thing that
  never turns (the Spartan's shield, a mine).
- **held** (`HELD` in `brawl-art.js`, drawn by `ART.drawHeld`): always 8 frames, 194 px wide, origin 17 px in, 170 px
  from origin to tip. The origin is where the weapon meets the ball; whatever is left of it is inside the ball. It is
  baked darker where it enters the ball.
- **part** (`PARTS`, `ART.register`, drawn by `ART.drawAt` from a `brawl-parts*.js` file): any size and frame count.
  One model unit is `--len` pixels; the frame is `--len` x 8/7 wide; the origin is a tenth of a unit in (`--origin
  end`) or six tenths in, the thing's middle (`--origin mid`). The game draws one model unit at whatever arena length
  it is given.

## Options

| Option | Meaning |
| --- | --- |
| `--model` | A file (its folder is served, so a `.gltf` finds its `.bin` and textures) or an address of a single-file model. |
| `--name` | Lower-case letters and digits; the picture is `art/weapons/<name>-v3.webp`. |
| `--kind held` | A weapon set into the ball's side: 8 frames, `--len 170`, origin at the end. These cannot be changed. |
| `--kind part` | Anything else. Defaults: `--frames 8 --len 96 --origin mid`. |
| `--frames 8` or `1` | 8 = it turns in the fight; 1 = it never turns. |
| `--len 96` | Pixels to one model unit. A weapon is 25 to 60 arena units long and about one screen pixel to the unit on a phone, so 60 to 170 is plenty. |
| `--origin end` or `mid` | Origin at the held end, or in the middle. |
| `--grip 0.09` | With the origin at the end: the share of the model's length that lies behind the origin. The default puts the model's end on the frame's left edge. `--grip origin` uses the model's own origin (KayKit models have it at the grip). |
| `--oy 0.02` | Moves the origin across the weapon, as a share of its length (+ is up the picture). By default the origin is centred on what lies in the first eighth of the length (the handle), or on the whole thing with `--origin mid`. |
| `--rot x,y,z` | Turns the model first (degrees). Then nothing is turned automatically, unless `--auto` is also given. |
| `--flip` `--turn` `--roll 20` `--spin 90` | End for end; other face up; about its length; in the picture's plane. Applied after the automatic turn. |
| `--pca` | Find the long side from the model's shape, not its box (for a model stored on a slant). |
| `--thicken 1.4` | Wider across its length, about the origin line. Thin models vanish at fight size: the old pictures used 1.3 (KayKit sword and axe) to 1.65 (hammer) and more. `--depth` does the same towards the eye (default: as `--thicken`, so facets keep their slope and catch the light as before). |
| `--fatten 14` | Every separate thin piece (a barrel, a bolt, a trigger) is widened to at least this many pixels, about its own middle (at most 5 times; `--fatten-max`). Wide pieces are left alone, so heads, stocks and scopes are not stretched. |
| `--tint "Wood=#d8d0bc,Steel=#8e1a22"` | `name=#hex` paints a material (add `!` to drop its texture too); a bare `#hex` multiplies every colour. |
| `--metal auto` | What is steel. `auto`: light grey colours (and, on a textured model, light grey texels). `all`, `none`, `keep` (the model's own values), or names: `--metal Blade,Rim`. `--matte Wood,Grip` is the opposite. |
| `--only a,b` / `--hide a,b` | Keep or drop meshes by node or material name. |
| `--flat` | Flat-shaded faces. |
| `--margin 3` `--width` `--height` | Clear pixels above and below; or force the frame's size (to line up with an old picture). |
| `--quality 0.9` | WebP quality (1 = lossless). The old pictures are lossy at about this. |
| `--png` | Also write `<out>.png` (lossless). |
| `--no-preview` | Do not write `<out>.preview.png`. `--reach 40 --ball 22` set the arm length and ball radius it is drawn at. |
| `--against old.webp` | Compare with an existing picture of the same thing: prints the mean colour difference per frame and writes `<out>.against.png`, old left, new right. |
| `--no-join` / `--join` | Leave out (held) or add (part) the shading where a weapon enters the ball. |
| `--info` | Only list the model's materials, their colours and what was taken for steel. |
| `--gpu` | Render on the PC's graphics card. The default is Chrome's software renderer, which gives the same bytes on every PC; the card differs by about half a level of 255. |
| `--ss 4` | Samples each way per pixel. |
| `--look '{"key":3}'` | Override a number of the look, for experiments. Not for pictures that go into the game. |

Names: a word that is exactly the name of a material or mesh in the model means only that one (`Steel` is not also
`LightSteel`); any other word matches as part of a name (`Wood` is both `DarkWood` and `LightWood`). `--info` lists
the names.

Colours come out brighter than the model's own (the lamp is strong, as in the old pictures): a tint of `#8e1a22`
bakes to about `#d42a3a` where it faces the eye. Pick tints darker than the colour you want.

## Getting a model

The owner's rules: weapons must look like real objects with real materials (wood, steel, leather), and come from
game-ready low-poly models in asset libraries: "They should probably not be made from scratch in most cases". CC0
needs no credit. CC-BY is allowed but the model, author and licence must be added to `credits.html` before the
picture goes live.

Models are kept **outside the game repo**, in `C:\repos\balls-art-library\<source>\...`, each with a
`LICENCE-NOTE.txt` beside it (source address, author, licence, date).

```
node tools/bake/find.js sniper rifle              what Poly Pizza has: id, title, maker, licence, preview picture
node tools/bake/find.js --get TKaBjAEofL --as sniper-rifle
        -> C:/repos/balls-art-library/polypizza/quaternius/sniper-rifle-TKaBjAEofL/sniper-rifle.glb + LICENCE-NOTE.txt
```

`find.js` lists only CC0 models unless `--any` is given, and fetches only CC0 and CC-BY ones. It reads the address
Poly Pizza's own search page reads and the model record in the model's page; neither is a documented interface, so
it may stop working. Then download by hand from the model's page and write the note yourself. Other good sources:
the KayKit packs (github.com/KayKit-Game-Assets, CC0; the Adventurers pack's weapons and shields are already in
`balls-art-library/kaykit/adventurers-1.0/`), quaternius.com, kenney.nl. Never work around a login wall or a bot
check; pick another source.

## Checking a bake

1. **The preview** (`<out>.preview.png`): the frames at twice their size with a red cross on the origin, then the
   picture on a ball the way `ART.drawHeld` / `ART.drawAt` draws it, at eight directions, at twice phone size and at
   phone size. Check: held end at the ball, business end out, the right face up, readable at the small size, nothing
   cut off. The command also prints a NOTE when it turned the model end for end, could not tell which end is held,
   or cut something off.
2. **Against an old picture**, when re-baking something that exists: `--against art/weapons/<name>-v3.webp`.
3. **In a real fight**, without touching the game: copy the repo's top-level `*.html *.js *.css` and `art/` into a
   scratch folder, put the new `.webp` into its `art/weapons/`, add one `<script src="bake-test-pack.js"></script>`
   after `brawl-parts4.js` in the scratch copy of `units.html`, and in that scratch file write, for example:

   ```js
   ART.register('tsword',[194,102]);ART.HELD.blade='tsword';          // the Knight holds it
   ART.register('kite',[110,130,96,57.6,1]);ART.use('spartan',['kite']);
   LOOKS.spartan.over=function(f,m){const h=f.s.head,r=f.r,T=ART.strip('kite');
     if(T){const a=g.globalAlpha;ART.drawAt(g,T,f.x+Math.cos(h)*r*.95,f.y+Math.sin(h)*r*.95,0,r*1.06,a,{ball:f,lift:4});resetInk(a)}};
   ```

   then: `node tools/shot.js --root <scratch folder> --url "units.html?all=1&sheet=blade,spartan&vs=mace&t=3,7" --title "sheet ready" --size 700x1120 --dpr 2 --out <file.png>`

## Putting a picture into the game

1. Copy the `.webp` to `art/weapons/<name>-v3.webp`.
2. Register it with the printed line. A held weapon: add `<name>:[194,<height>]` to `STRIPS` and
   `<classkey>:'<name>'` to `HELD` in `brawl-art.js` (or `ART.register` and `ART.HELD.<classkey>=` from a parts
   file). A part: `ART.register('<name>',[...]);ART.use('<classkey>',['<name>'])` in the `brawl-parts*.js` file that
   draws it with `ART.drawAt`.
3. If the picture replaces one that is already live under the same name, raise `WV` in `brawl-art.js` (it is part of
   the file name, so no phone goes on showing the old one) and rename the files to match.
4. Credit the model in `credits.html` (required for CC-BY, done anyway for CC0).

## How the look was recovered

The old page is gone, so its settings were read off its pictures and then fitted:

- **The room.** `art/weapons/round-v3.webp` is a brass cylinder: across it the metal shows a full slice of what it
  reflects. In every frame the upper half is bright with a thin dark band and a second bright band near the middle,
  and the lower half is dark. That is three.js's `RoomEnvironment` (ceiling light, and the wall light behind the
  camera) seen by a camera looking along -z with the picture's up as the room's up, and it does **not** turn from
  frame to frame. Only one bright spot moves round: the lamp.
- **The lamp.** A directional light from `K=(-.5,-.6,.62)` (the arena's lamp in `brawl-art.js`), turned against the
  held angle. A weaker blue highlight sits nearly opposite it.
- **Tone.** Whites in the old pictures stop at about 250 and bright colours are paler than their paint: three's ACES
  film curve. With no tone mapping the best fit was 12.6 of 255 off; with ACES, 3.
- **Geometry.** The KayKit two-handed sword baked with `--grip origin --thicken 1.3` lands on the old `sword2`
  outline exactly once the length is scaled by 1.012 (`LOOK.over`); the axe with `--grip 0.044 --thicken 1.3`.
- **The join.** Dividing old by new along the handle gives a straight ramp from 0.38 at the origin to 1.0 a fifth of a
  unit further out (`LOOK.join`, `LOOK.joinTo`).
- **Materials.** Steel is metalness 1, roughness 0.34; a colour is steel when its saturation is under 0.2 and it is
  light. Everything else is fully rough and keeps the model's own metalness (Poly Pizza's converted models say 0.4
  for every material; without that the Quaternius hammer came out a quarter too bright).
- **The numbers** (`LOOK` in `bake.html`) were then fitted by coordinate descent against `sword2` and `axe2`.

Result, measured with `--against` (mean absolute colour difference where both pictures are solid; re-encoding one
picture as WebP at 0.9 costs about 2 by itself):

| Old picture | Re-bake | Difference of 255 | Outline |
| --- | --- | --- | --- |
| `sword2` | KayKit `sword_2handed.gltf --grip origin --thicken 1.3` | 3.4 | identical |
| `axe2` | KayKit `axe_2handed.gltf --grip 0.044 --thicken 1.3 --height 176` | 3.1 | 32 px differ |
| `hammer` | Quaternius Doublesided Hammer `--pca --turn --grip 0.098 --thicken 1.64 --height 156` | 10.8 | 65 px differ |

To run the check again (it should print the same numbers):

```
node tools/bake/bake.js --model C:/repos/balls-art-library/kaykit/adventurers-1.0/gltf/sword_2handed.gltf --name sword2 --kind held --grip origin --thicken 1.3 --against art/weapons/sword2-v3.webp --out %TEMP%/bake-check/sword2-v3.webp
node tools/bake/bake.js --model C:/repos/balls-art-library/kaykit/adventurers-1.0/gltf/axe_2handed.gltf --name axe2 --kind held --grip 0.044 --thicken 1.3 --height 176 --against art/weapons/axe2-v3.webp --out %TEMP%/bake-check/axe2-v3.webp
node tools/bake/bake.js --model C:/repos/balls-art-library/polypizza/quaternius/hammer-doublesided-UIXvQ73DS1/hammer-doublesided.glb --name hammer --kind held --pca --turn --grip 0.098 --thicken 1.64 --height 156 --against art/weapons/hammer-v3.webp --out %TEMP%/bake-check/hammer-v3.webp
```

## What does not match, and what is fragile

- **It is a reconstruction.** The settings were inferred; only three old pictures were re-baked from their own
  models. On textured KayKit models the result is within compression noise of the old one. On flat-coloured Poly
  Pizza models (the hammer) matte surfaces come out a little lighter than the old picture (about 7% on the blue-grey
  head), and the cause was not found.
- **Hand-finished pictures cannot be re-made by a command.** The Spartan's shield was recoloured and given its mark,
  the Crab's pincer cropped, and many parts (`sword3`, `sword4`, `clock`, `gun2`, `round`, legs, horns, plates...)
  were modelled for the game inside the lost page. This tool only bakes model files; those models are gone.
- **What counts as steel is a guess between two bounds.** The old pictures fix the saturation limit (0.2) but only
  say the lightness limit is somewhere under 0.4; 0.3 to 0.4 is used. Dark greys therefore bake matte. Look at the
  `steel` column the command prints and use `--metal` / `--matte` when it is wrong.
- **The lamp's and the cool light's colours** (`keyCol`, `fillCol`) are estimates; the fit only set their strengths
  and directions.
- **Frame heights** follow a rule of this tool (three clear pixels); the old pictures' heights differ by a few pixels
  (`--height` forces one).
- **Orientation is automatic only up to a point.** Long side along x and thinnest side to the eye are found; which
  end is held is taken from the model's own origin when that says anything; which face is up is never known. Look at
  the preview and use `--flip`, `--turn`, `--roll`, `--spin`.
- **Thin models.** `--thicken` stretches heads and curves (as the old tool did); `--fatten` only helps pieces that
  are separate in the model (a barrel welded to its receiver is one piece). A long thin weapon is still hard to read
  at fight size: the sniper rifle below needed `--thicken 3`.
- **Needs the internet** for three.js (pinned, so the look does not drift), and Chrome. `find.js` depends on Poly
  Pizza's undocumented page data.
- **One-frame pictures are lit for one direction.** If the game turns one, its light turns with it.

## Worked examples

```
node tools/bake/bake.js --model C:/repos/balls-art-library/polypizza/quaternius/shield-heater-cross-xoHSnOjsBG/shield-heater-cross.glb --name kite --kind part --frames 1 --len 96 --spin 90 --tint "Wood=#d8d0bc,Steel=#8e1a22" --matte Wood,Steel --out %TEMP%/dkr3/rw/bake/test-pictures/kite-v3.webp
node tools/bake/bake.js --model C:/repos/balls-art-library/polypizza/quaternius/sniper-rifle-TKaBjAEofL/sniper-rifle.glb --name sniper --kind held --thicken 3 --fatten 20 --tint "DarkMetal=#8f9399,Grey=#70747a,Green=#566440" --grip 0.05 --out %TEMP%/dkr3/rw/bake/test-pictures/sniper-v3.webp
node tools/bake/bake.js --model C:/repos/balls-art-library/polypizza/creativetrio/time-bomb-zal0xmobqX/time-bomb.glb --name tbomb --kind part --frames 1 --len 72 --roll -90 --thicken 1.3 --out %TEMP%/dkr3/rw/bake/test-pictures/tbomb-v3.webp
```

- The heater shield stands upright (`--spin 90`: a one-frame part is drawn without turning), its wood painted white
  and its steel cross and rim red; the boss and rivets stay steel.
- The rifle's dark metals are lightened so they bake as steel and its barrel fattened; the stock goes a twentieth of
  its length into the ball.
- The bomb is rolled so its dial faces the eye.

(In Git Bash write `"$TEMP/..."` for `%TEMP%/...`.)
