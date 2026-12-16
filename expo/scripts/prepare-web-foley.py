"""Render web-only tool cues from the CC0 recordings in .expo/foley.

Requires Python 3, NumPy, SciPy and FFmpeg. Run from expo/ with
python scripts/prepare-web-foley.py. No source downloads or generated tones.
"""

import hashlib
import re
import subprocess
import zipfile
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / ".expo/foley"
OUTPUT = ROOT / "assets/sounds/tools/web"
RATE = 24000
GLASS = "bottle-spin-new.mp3"
METAL = "coin-new.mp3"
TIMER = "timer-new.mp3"


@lru_cache(None)
def source(name):
    digest = hashlib.sha256((SOURCE / name).read_bytes()).hexdigest()
    credits = (OUTPUT.parent / "SOURCES.md").read_text(encoding="utf-8")
    if not re.search(r"\| " + re.escape(name) + r" \| " + digest + r" \|", credits):
        raise ValueError(f"{name}: incorrect source file, check SOURCES.md")
    return SOURCE / name


@lru_cache(None)
def recording(name):
    if name.endswith(".mp3"):
        data = source(name).read_bytes()
    else:
        archive = "impact.zip" if name.startswith("impact") else "casino.zip"
        with zipfile.ZipFile(source(archive)) as bank:
            data = bank.read(f"Audio/{name}.ogg")
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
        input=data,
    )
    return np.frombuffer(raw, dtype="<f4").astype(float)


def n(seconds):
    return round(seconds * RATE)


def rms(samples):
    return np.sqrt(np.mean(np.square(samples)))


def active_rms(samples):
    # Measure only active 20 ms windows. Gaps between impacts should stay quiet.
    windows = samples[:len(samples) // n(.02) * n(.02)].reshape(-1, n(.02))
    levels = np.sqrt(np.mean(windows**2, axis=1))
    return rms(levels[levels > max(levels) * .15])


def trim_edges(samples, attack, release):
    for edge, seconds in ((samples, attack), (samples[::-1], release)):
        count = min(n(seconds), len(samples))
        edge[:count] *= .5 - .5 * np.cos(np.linspace(0, np.pi, count))


def layer(mix, at, file, start, end, gain, speed=1., fades=(.003, .04), band=(120, 4800)):
    """Cut, pitch with a polyphase resampler, shape, then sum into a mono bus."""
    take = recording(file)[n(start):n(end)]
    sound = signal.resample_poly(take, 1000, round(speed * 1000))
    eq = signal.butter(3, band, btype="bandpass", fs=RATE, output="sos")
    sound = signal.sosfiltfilt(eq, sound)
    target = mix[n(at):n(at) + len(sound)]
    sound = sound[:len(target)]
    trim_edges(sound, *fades)
    # Balance quiet rolling beds against individual strong contacts.
    frame = n(.005)
    blocks = sound[:len(sound) // frame * frame].reshape(-1, frame)
    energy = np.sqrt(np.mean(blocks**2, axis=1))
    target += sound * gain / max(np.percentile(energy, 90), .6 * max(energy))


def write(name, mix, level=-17):
    trim_edges(mix, .001, .018)
    mix *= 10 ** (level / 20) / active_rms(mix)
    # Preserve the quiet tail and avoid hard clipping individual transients.
    peaks = np.abs(mix) > .50
    mix[peaks] = np.sign(mix[peaks]) * (.50 + .265 * np.tanh((np.abs(mix[peaks]) - .50) / .265))
    assert np.isfinite(mix).all() and .1 < max(abs(mix)) < .78
    wavfile.write(OUTPUT / (name + ".wav"), RATE, np.rint(mix * 32767).astype("<i2"))
    print(f"{name:<15} {len(mix)/RATE:.3f}s   peak {max(abs(mix)):.3f}   active {20*np.log10(active_rms(mix)):.1f} dBFS")


def bottle():
    # Blend eight distinct rolls. Darker, longer, quieter contacts as it slows.
    roll = np.zeros(n(8))
    for at, start, end, gain, speed, cutoff in [
        (0, 7.785, 8.59, 1, 1.01, 3100),
        (.55, 14.91, 16.12, .93, .93, 2850),
        (1.65, 2.30, 2.99, .84, .84, 2630),
        (2.25, 19.5, 20.31, .78, .78, 2200),
        (3.04, 12.20, 12.80, .71, .70, 2050),
        (3.69, 4.26, 4.91, .59, .65, 1820),
        (4.48, 35.84, 36.94, .48, .58, 1750),
        (6.10, 25.72, 26.62, .27, .47, 1400),
    ]:
        layer(roll, at, GLASS, start, end, gain, speed, (.16 if at else .012, .21), (110, cutoff))
    trim_edges(roll, .005, 1.3)
    write("bottle-tick", roll, -18)
    rest = np.zeros(n(.32))
    layer(rest, 0, GLASS, 21.46, 21.70, .55, .82, (.008, .12), (150, 2600))
    layer(rest, .025, GLASS, 8.93, 9.17, .48, .90, (.028, .08), (140, 1540))
    write("bottle-end", rest, -20)


def dice():
    throw = np.zeros(n(1.40))
    layer(throw, 0, "dice-shake-1", .30, .81, .56, .89, (.012, .10), (170, 3700))
    layer(throw, .35, "dice-shake-2", .47, .69, .45, .77, (.035, .09), (210, 3300))
    # Landing at .62 * 1.4 s, with two diminishing contacts.
    layer(throw, .848, "die-throw-1", .14, .30, 1.0, .97)
    layer(throw, .848, "dice-throw-3", .042, .36, .47, .88)
    layer(throw, 1.201, "die-throw-4", .107, .28, .39, .93)
    write("dice-tick", throw)
    rest = np.zeros(n(.19))
    layer(rest, 0, "die-throw-2", .346, .51, .75, .85, (.005, .055), (125, 3100))
    write("dice-end", rest, -20)


def coin():
    flip = np.zeros(n(1.80))
    layer(flip, 0, METAL, .699, 1.23, .55, 1.13, (.004, .17))
    layer(flip, .16, METAL, 1.33, 2.66, .12, 1.05, (.12, .15), (380, 2800))
    # First metal contact at .76 * 1.8 s, followed by a lighter rim wobble.
    layer(flip, 1.35, METAL, 11.23, 11.55, 1, .98, (.004, .09))
    layer(flip, 1.64, METAL, 8.99, 9.17, .42, 1.05, (.008, .05))
    write("coin-tick", flip)
    rest = np.zeros(n(.24))
    layer(rest, 0, METAL, 19.92, 20.18, .5, .94, (.008, .085), (300, 4100))
    write("coin-end", rest, -20)


def wheel():
    click = np.zeros(n(.12))
    layer(click, 0, "impactWood_light_001", 0, .125, 1, 1.06, (.002, .035), (225, 2400))
    layer(click, .008, "impactWood_light_003", 0, .083, .30, .69, (.004, .044), (140, 1850))
    write("wheel-tick", click, -19)
    stop = np.zeros(n(.26))
    layer(stop, 0, "impactWood_light_002", 0, .15, 1, .72, (.002, .065), (150, 2550))
    layer(stop, .082, "impactWood_light_004", 0, .11, .23, .65, (.005, .06), (120, 2000))
    write("wheel-end", stop)


def hourglass():
    trickle = np.zeros(n(.16))
    layer(trickle, 0, TIMER, 1.808, 1.95, .68, .51, (.009, .048), (100, 3150))
    layer(trickle, .014, "card-fan-1", .27, .47, .56, 1.4, (.02, .06), (850, 3800))
    write("hourglass-tick", trickle, -19)
    bell = np.zeros(n(1.6))
    # Two transpositions of the physical bell decay, without its striker.
    layer(bell, 0, TIMER, 2.265, 3.2, 1, .37, (.022, .81), (300, 2350))
    layer(bell, .005, TIMER, 2.32, 3.2, .20, .555, (.026, 1.04), (400, 2500))
    bell *= np.exp(-np.arange(len(bell)) / n(.58))
    write("hourglass-end", bell, -19)


def teams():
    deal = np.zeros(n(.50))
    layer(deal, 0, "card-slide-4", .093, .30, .74, .92, (.009, .09))
    layer(deal, .06, "card-fan-2", .715, 1.20, .6, 1.06, (.004, .06))
    layer(deal, .30, "card-slide-6", .128, .30, .57, .96, (.010, .075))
    write("teams-tick", deal)
    land = np.zeros(n(.28))
    layer(land, 0, "card-place-1", .145, .42, 1, .90, (.004, .11), (100, 3400))
    write("teams-end", land, -19)


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True)
    for render in (bottle, dice, coin, wheel, hourglass, teams):
        render()
