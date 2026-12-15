"""Makes every Noor icon from assets/brand/logo-source.png (needs Pillow).

Run from the app folder: /usr/bin/python3 scripts/make-icons.py
The artwork is the crescent and mosque that was the Tariq logo before its
current one (tariq-app commit ec3c8d2, replaced in 52920f7).
"""
from PIL import Image

SRC = Image.open('assets/brand/logo-source.png').convert('RGB')
BG = (7, 11, 22)  # the artwork's night blue, also the Android icon background


def glyph():
    """The gold mark and its glow on transparency: undo the blend with the background."""
    out = Image.new('RGBA', SRC.size)
    src, dst = SRC.load(), out.load()
    for y in range(SRC.height):
        for x in range(SRC.width):
            p = src[x, y]
            a = max((c - b) / (255 - b) for c, b in zip(p, BG))
            a = max(0.0, (a - 0.03) / 0.97)  # drop the faint noise of the flat background
            if a <= 0:
                continue
            dst[x, y] = tuple(min(255, max(0, round((c - (1 - a) * b) / a))) for c, b in zip(p, BG)) + (round(a * 255),)
    return out


def centred(mark, size, share):
    """`mark` at `share` of a transparent square."""
    w = round(size * share)
    m = mark.resize((w, w), Image.LANCZOS)
    out = Image.new('RGBA', (size, size))
    out.paste(m, ((size - w) // 2, (size - w) // 2), m)
    return out


g = glyph()
SRC.resize((1024, 1024), Image.LANCZOS).save('assets/icon.png', optimize=True)
SRC.resize((512, 512), Image.LANCZOS).save('assets/brand/logo.png', optimize=True)
SRC.resize((96, 96), Image.LANCZOS).save('assets/favicon.png', optimize=True)
centred(g, 800, 1.0).save('assets/splash-icon.png', optimize=True)
# Android crops the icon to a circle two thirds of the canvas wide.
centred(g, 1024, 0.78).save('assets/android-icon-foreground.png', optimize=True)
alpha = centred(g, 1024, 0.78).getchannel('A').point(lambda a: 0 if a < 150 else min(255, (a - 150) * 5))
mono = Image.new('RGBA', (1024, 1024), (255, 255, 255, 0))
mono.putalpha(alpha)
mono.save('assets/android-icon-monochrome.png', optimize=True)
# Status-bar icon for Android notifications: white only, filling the canvas.
a = g.getchannel('A').point(lambda v: 0 if v < 150 else min(255, (v - 150) * 5))
box = a.getbbox()
note = Image.new('RGBA', (box[2] - box[0], box[3] - box[1]), (255, 255, 255, 0))
note.putalpha(a.crop(box))
side = max(note.size)
sq = Image.new('RGBA', (side, side), (255, 255, 255, 0))
sq.paste(note, ((side - note.width) // 2, (side - note.height) // 2))
sq.resize((96, 96), Image.LANCZOS).save('assets/notification-icon.png', optimize=True)
