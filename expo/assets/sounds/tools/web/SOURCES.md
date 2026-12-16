# Web tool recordings

The 12 mono WAVs in this directory are original edits of the same five
CC0 sources listed in [the source manifest](../SOURCES.md). The parent
directory retains the earlier audio for native clients. No new downloads
or third-party sound libraries are needed.

From `expo/`, place the three MP3s and two intact ZIP archives named in
the source manifest in `.expo/foley/`. Run
`python scripts/prepare-web-foley.py` with FFmpeg on the path. The script
verifies each source SHA-256 before decoding the recording or reading the
archived OGG files. These files were rendered with FFmpeg 8.1.1, NumPy 2.4.2
and SciPy 1.17.1. The source recordings stay out of Git.

| Cue | Motion or tick | Finish | Recording and mix |
| --- | ---: | ---: | --- |
| Bottle | 8.000 s | 0.320 s | Eight different glass rolls from mincedbeats. Overlapping cuts slow down and lose high frequencies as the bottle settles. A separate light contact closes the motion. |
| Dice | 1.400 s | 0.190 s | Kenney Casino Audio dice-shake 1/2, die-throw 1/4 and dice-throw 3. First landing at about 0.868 s, smaller contacts at 1.22 s, and the final die-throw 2 tap. |
| Coin | 1.800 s | 0.240 s | One flick, a quiet moving metallic tail and the second strike at about 1.368 s, cut from janbezouska's recording. A shorter edge wobble follows. |
| Wheel | 0.120 s | 0.260 s | Kenney Impact Sounds impactWood_light 001/003 form a single rounded detent. The stop combines 002/004 with a quieter rebound. |
| Hourglass | 0.160 s | 1.600 s | A pitched-down dland timer tick and a fine fragment of Kenney Casino Audio card-fan 1. The final chime blends the recorded bell decay at two slower speeds with an exponential fade. |
| Teams | 0.500 s | 0.280 s | Kenney Casino Audio card-slide 4/6 and card-fan 2 overlap. Card-place 1 settles the hand. |

All outputs are 24 kHz mono PCM16. Each layer has independent timing,
resampling, band limits and cosine fades. The final soft knee starts at
0.50 amplitude and caps sample peaks at 0.765. Active RMS is measured over
20 ms windows above 15% of the loudest window, before playback gain.
The rendered clips measure from −20.0 to −17.1 dBFS active RMS. Motion
clips play once. Only the detent and countdown are individual tick sounds.
