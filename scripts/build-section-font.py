"""Build the section heading font with FontTools. The A and R match the favicon."""

from itertools import groupby
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen


LETTERS = {
    "A": "0110 1001 1001 1111 1001 1001",
    "B": "1110 1001 1110 1001 1001 1110",
    "C": "0111 1000 1000 1000 1000 0111",
    "D": "1110 1001 1001 1001 1001 1110",
    "E": "1111 1000 1110 1000 1000 1111",
    "F": "1111 1000 1110 1000 1000 1000",
    "G": "0111 1000 1000 1011 1001 0111",
    "H": "1001 1001 1111 1001 1001 1001",
    "I": "111 010 010 010 010 111",
    "J": "0111 0010 0010 0010 1010 0100",
    "K": "1001 1010 1100 1100 1010 1001",
    "L": "1000 1000 1000 1000 1000 1111",
    "M": "10001 11011 10101 10001 10001 10001",
    "N": "1001 1101 1101 1011 1011 1001",
    "O": "0110 1001 1001 1001 1001 0110",
    "P": "1110 1001 1001 1110 1000 1000",
    "Q": "0110 1001 1001 1001 1010 0101",
    "R": "1110 1001 1001 1110 1010 1001",
    "S": "0111 1000 0110 0001 0001 1110",
    "T": "11111 00100 00100 00100 00100 00100",
    "U": "1001 1001 1001 1001 1001 0110",
    "V": "10001 10001 10001 01010 01010 00100",
    "W": "10001 10001 10101 10101 11011 01010",
    "X": "1001 1001 0110 0110 1001 1001",
    "Y": "10001 01010 00100 00100 00100 00100",
    "Z": "1111 0001 0010 0100 1000 1111",
}

PIXEL = 100
EM = 8 * PIXEL


def draw_letter(rows):
    pen = TTGlyphPen(None)
    for index, row in enumerate(rows):
        left = 0
        bottom = (len(rows) - 1 - index) * PIXEL
        for ink, pixels in groupby(row):
            right = left + len(list(pixels)) * PIXEL
            if ink == "1":
                pen.moveTo((left, bottom))
                pen.lineTo((left, bottom + PIXEL))
                pen.lineTo((right, bottom + PIXEL))
                pen.lineTo((right, bottom))
                pen.closePath()
            left = right
    return pen.glyph()


def build_font():
    builder = FontBuilder(EM, isTTF=True)
    builder.setupGlyphOrder([".notdef", "space", *LETTERS])
    builder.setupCharacterMap({32: "space", **{ord(letter): letter for letter in LETTERS}})
    glyphs = {name: draw_letter([]) for name in (".notdef", "space")}
    metrics = {".notdef": (5 * PIXEL, 0), "space": (3 * PIXEL, 0)}

    for letter, pattern in LETTERS.items():
        rows = pattern.split()
        glyphs[letter] = draw_letter(rows)
        metrics[letter] = ((len(rows[0]) + 1) * PIXEL, 0)

    builder.setupGlyf(glyphs)
    builder.setupHorizontalMetrics(metrics)
    builder.setupHorizontalHeader(ascent=7 * PIXEL, descent=-PIXEL)
    builder.setupNameTable({
        "familyName": "RA Section Pixel",
        "styleName": "Regular",
        "uniqueFontIdentifier": "RA Section Pixel Regular 1.0",
        "fullName": "RA Section Pixel Regular",
        "psName": "RASectionPixel-Regular",
        "version": "Version 1.0",
    })
    builder.setupOS2(sTypoAscender=7 * PIXEL, sTypoDescender=-PIXEL,
                     usWinAscent=7 * PIXEL, usWinDescent=PIXEL, sCapHeight=6 * PIXEL)
    builder.setupPost()
    builder.font["head"].created = builder.font["head"].modified = 3880137600
    builder.font.recalcTimestamp = False
    builder.font.flavor = "woff"
    target = Path(__file__).resolve().parents[1] / "src" / "assets" / "ra-section-pixel.woff"
    target.parent.mkdir(parents=True, exist_ok=True)
    builder.font.save(target)


if __name__ == "__main__":
    build_font()
