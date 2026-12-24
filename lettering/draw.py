import json, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
fonts, out = sys.argv[1:3]
FACE = {
    'title': ('VengefulGodsBB/VengefulGodsBB-Bold.otf', 110, ('#fffaf0', '#ffd98a'), 0),
    'shout': ('SevenSwordsmenBB/SevenSwordsmenBB-Regular.ttf', 120, ('#fff6c9', '#ff9a3d'), -6),
    'banner': ('SevenSwordsmenBB/SevenSwordsmenBB-Regular.ttf', 130, ('#fffbe6', '#ffb43d'), -4),
}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
for job in json.load(sys.stdin):
    path, size, (top, low), lean = FACE[job['kind']]
    font = ImageFont.truetype(fonts + path, size)
    words = job['words'].replace('’', "'")
    edge = 5 if job['kind'] == 'title' else 9
    x0, y0, x1, y1 = font.getbbox(words, stroke_width=edge)
    w, h = x1 - x0 + 40, y1 - y0 + 40
    at = (20 - x0, 20 - y0)
    def mask(stroke):
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).text(at, words, font=font, fill=255, stroke_width=stroke); return m
    art = Image.new('RGBA', (w, h))
    art.paste((14, 10, 28, 150), (0, 0), mask(edge).filter(ImageFilter.GaussianBlur(6)))
    art.paste((36, 20, 48, 255), (0, 0), mask(edge))
    a, b = rgb(top), rgb(low)
    ramp = Image.new('RGBA', (1, h)); [ramp.putpixel((0, y), tuple(round(a[i] + (b[i] - a[i]) * y / h) for i in range(3)) + (255,)) for y in range(h)]
    art.paste(ramp.resize((w, h)), (0, 0), mask(0))
    if lean: art = art.rotate(-lean, expand=True, resample=Image.BICUBIC)
    art = art.crop(art.getbbox())
    art.quantize(64, method=Image.Quantize.FASTOCTREE).save(out + job['id'] + '.png', optimize=True)
