# Rotterdam Rig Studio

A single-page web app for animating rigged 2D versions of Kirikou and Ryu.

Open `index.html` in a browser (or host it, e.g. GitHub Pages).

- **Showcase**: character-select screen on a Rotterdam skyline stage; click a move to play it.
- **Animate**: drag bones (FK) or hands/feet (IK) to pose, keyframe on the timeline, create new animations (they appear in both lists).
- **Reference**: load a video or image behind the rig; *Copy whole clip* uses MediaPipe Pose to key the motion automatically (needs internet access to cdn.jsdelivr.net and storage.googleapis.com).
- Animations are stored in the browser's localStorage; use *Export / import* to back them up.

# Quay Kings (pygame fighting game)

`quay_kings.py` is a playable 2D versus fighting game grown out of the pygame "2D Fighting Game Sandbox Engine".

```
pip install pygame
python quay_kings.py
```

- **Modes**: 1 player vs CPU, or 2 players on one keyboard. Best of three rounds, 99-second timer.
- **Player 1**: `A`/`D` move, `W` jump, `S` crouch, `F` punch, `G` kick, `H` fireball, `R` super (when POWER is MAX).
- **Player 2**: arrow keys, `Num1`/`,` punch, `Num2`/`.` kick, `Num3`/`/` fireball, `Num0`/`Right Shift` super.
- Hold back to block (crouch-block sweeps, stand-block jump-ins). Land a punch or kick and press fireball or super right away to combo.
- `ESC`/`P` pause, `F1` show hitboxes.

# Prologue demo story (16-bit)

Open `story.html` in a browser. On a black 16:9 screen, Itachi's voice line (`art/itachi_intro.mp3`) plays with movie-style subtitles typed in sync at the bottom. The last line is "Mister <name>". Names with an Itachi recording in `art/voices/<name>.mp3` are heard in his voice; other names show in the subtitle only. The name comes from `?name=` in the URL, or from the signed-in V-Devil profile. Click to continue or wait 10 seconds for **ACT 1**. The V-Devil site's Panel Sewi game panel opens it with its **SEE THE DEMO STORY** button.

After the ACT 1 card the story continues with seven narrated scenes (`art/act1/`: Fish Audio narration cut into one clip per screen, the portal and battle images, the villains clip that freezes into a 16-bit still). Each scene waits for a tap, or moves on by itself after 30 seconds. After "relief." the friends scene fades in and plays on its own (a dramatic build-up starts with the zoom on the girl and ends exactly on the cut to black) (each friend named with their picture, then a slow black-and-white zoom on the girl), then after "Back then, he believed her." the screen cuts to black and ACT II — THE LAST PERIOD slams in on a bell strike (`art/act2/sting.mp3`), with its dates typed in red.

Five seconds after the ACT II card it fades to black and ACT II begins on its own: "Between April and August" (`art/act2/`: the Kenos-leaves clip, the members, the haircut, the close-up that slowly turns red and trembles), one track (`story2.mp3`) carrying the narration, the clip's whoosh and the closing clap that cuts to black.

Then "September." and the title KENOS RISE (`art/act2b/`): a 16-bit Eurostar rides the destination map from Paris to Lille, Brussels and Rotterdam, then the spending, the station, the chicken spot, Zara, the texting clip, his texts popping up on her phone, the KFC pair and the mask, ending on black. It is all timed on `story3.mp3`, and ends inside the mask picture: a tall camera window frames only the mask, then glides to her face before the cut to black. Add `?jump=s3` to the URL to start straight at September when testing.

Then "27 SEPTEMBER - 2 OCTOBER 2026" (`art/act2c/`, timed on `story4.mp3` with its impact, thud and TV-off sounds): Rotterdam, the city, the video call, Gare du Nord, one message, the shock, his stare bouncing in, and "the beginning of cursed October" before the picture switches off like an old TV. `?jump=s4` starts straight there.

# Kenos intro (Kanel Gang production)

Open `intro.html` and tap to start. It is one self-contained file (all pictures embedded), so it can be sent or opened on its own. Phones held upright see a "turn your phone sideways" screen; on phones the first tap also goes fullscreen where the browser allows it.

The poster (`art/intro/poster.jpg`) is always shown whole at full screen height; any extra width is filled with a blurred copy of it. Its own text is cut out of it (`t-newdanger.png`, `t-2025.png`, `t-swirl.png`, `t-kenos.png`) over a text-free copy (`kenos-wide.jpg`, patched from the square art `kenos.jpg`): NEW DANGER drops in letter by letter, the swirl sweeps in, 2025 slams, KENOS punches up, then the real poster crossfades in, so that frame is an exact copy of the poster. Then the whole board snaps purple, the poster slides left and "KANEL GANG PRODUCTION" lands on the right. All sounds are made in the browser.

`kenos-intro.mp4` is the same intro as a video (1920x1080, 30 fps, 13 s, with sound) to save or share. Remake it after changing the page with `node art/intro/tools/render_video.js` (needs ffmpeg): it steps the page one frame at a time on a fake clock, so every frame is exact, and renders the sound effects at the moments the page plays them.

To rebuild after changing a picture or the page: `pip install pillow numpy scipy`, then `python3 art/intro/tools/cut_text.py` (cuts the text pieces) and `python3 art/intro/tools/build_intro.py` (writes `intro.html` from `art/intro/tools/intro.src.html`).
