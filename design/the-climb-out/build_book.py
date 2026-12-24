#!/usr/bin/env python3
"""Fixed-layout character book for the seven. Art is painted; type is set here."""
import hashlib
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

SRC = Path("/Users/m5/.grok/sessions/%2FUsers%2Fm5/01a2a437-1d21-7cd0-ac6f-bef40702b618/images")
ROOT = Path("/Users/m5/Developer/shiftline/design/the-climb-out")
PAGES = ROOT / "pages"

W, H = 1600, 2560
BG = (244, 236, 214)
CREAM = (28, 42, 72)
GOLD = (176, 78, 32)
MUTED = (48, 88, 112)
DIM = (110, 122, 132)

DIDOT = "/System/Library/Fonts/Supplemental/Didot.ttc"
HOEF = "/System/Library/Fonts/Supplemental/Hoefler Text.ttc"

CAST = [
    {
        "file": "13.jpg",
        "name": "Ash",
        "num": "I",
        "sin": "Pride",
        "virtue": "Humility",
        "role": "Sentinel",
        "prologue": "The Last Watch",
        "fall": "Ash kept the south gate of a salt town and refused the recruit Pell the arch. The boats were ready. The order to run never came. Pell died on the stair behind them. In the morning the gate was still held, and the town was gone.",
        "road": "Let someone else take the hit, and live through a fight that did not need you.",
    },
    {
        "file": "10.jpg",
        "name": "Io",
        "num": "II",
        "sin": "Envy",
        "virtue": "Kindness",
        "role": "Synergist",
        "prologue": "The Rewritten Line",
        "fall": "Io kept the infirmary book in a house of singers. Four doses of bark, and the house would spend them on the star, Maren. Io rewrote the line. The chorus girl Sef lived. Maren died in a room Io would not visit.",
        "road": "Help the person who is already winning, and do not call it a correction.",
    },
    {
        "file": "8.jpg",
        "name": "Cal",
        "num": "III",
        "sin": "Wrath",
        "virtue": "Patience",
        "role": "Commando",
        "prologue": "The Clean Order",
        "fall": "Cal had one order left. The gang and the hostages were mixed in the cloth hall, so a volley would kill both. Cal waited for a clean shot. The hall went quiet. The order, when it came, was perfect and late.",
        "road": "Spend the chain while it is still ugly, before it is ready.",
    },
    {
        "file": "11.jpg",
        "name": "Vex",
        "num": "IV",
        "sin": "Sloth",
        "virtue": "Diligence",
        "role": "Ravager",
        "prologue": "The Dry Letter",
        "fall": "Vex carried the evacuation order for a mining camp. The bridge, the horses, and the wording were checked, and the rain was waited out so the paper would stay dry. The seal was beautiful. The seam had already blown.",
        "road": "Leave once, with a full slot still unspent.",
    },
    {
        "file": "9.jpg",
        "name": "Nia",
        "num": "V",
        "sin": "Greed",
        "virtue": "Charity",
        "role": "Medic",
        "prologue": "The Second Room",
        "fall": "Nia kept the free beds. Her student Oss opened a second room and let people pay him back in work. She emptied his stores until the ward had only her hands. One vial left. She gave it to a stranger. Oss died looking at her.",
        "road": "Let one person stay down long enough for the others to leave.",
    },
    {
        "file": "12.jpg",
        "name": "Rue",
        "num": "VI",
        "sin": "Gluttony",
        "virtue": "Temperance",
        "role": "Saboteur",
        "prologue": "The Locked Kitchen",
        "fall": "The battle was already won and the kitchen was full. The wounded needed meat and wine if they were going to walk out. Rue locked the stores and gave them broth. By morning the weak had died temperate.",
        "road": "Stay at the table while the window is actually open.",
    },
    {
        "file": "14.jpg",
        "name": "Len",
        "num": "VII",
        "sin": "Lust",
        "virtue": "Chastity",
        "role": "Commando",
        "prologue": "Three Openings",
        "fall": "Len was the sworn sword of a clerk named Ivo. In the alley there were three ugly chances. Len let each one go. The beautiful fourth arrived after Ivo had stopped making sound. Len took it.",
        "road": "Spend a flawed hit on purpose.",
    },
]


def face(path, size, index):
    return ImageFont.truetype(path, size, index=index)


def wrap(draw, text, fnt, width):
    words = text.split()
    lines, cur = [], ""
    for word in words:
        trial = word if not cur else cur + " " + word
        if draw.textlength(trial, font=fnt) <= width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def draw_lines(draw, lines, fnt, x, y, fill, leading, width, align="left"):
    for line in lines:
        lw = draw.textlength(line, font=fnt)
        lx = x if align == "left" else x + (width - lw) / 2
        draw.text((lx, y), line, font=fnt, fill=fill)
        y += leading
    return y


def contain(canvas, im, box):
    x, y, w, h = box
    im = im.convert("RGB")
    scale = min(w / im.width, h / im.height)
    nw, nh = max(1, int(im.width * scale)), max(1, int(im.height * scale))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas.paste(im, (x + (w - nw) // 2, y + (h - nh) // 2))


def new_page():
    img = Image.new("RGB", (W, H), BG)
    return img, ImageDraw.Draw(img)


def save_page(img, name):
    path = PAGES / name
    img.save(path, "JPEG", quality=95, subsampling=0)
    return path


def cover():
    img, d = new_page()
    kicker = face(HOEF, 36, 0)
    title = face(DIDOT, 132, 2)
    sub = face(HOEF, 40, 1)
    small = face(HOEF, 32, 0)
    y = 100
    y = draw_lines(d, ["SHIFTLINE"], kicker, 0, y, GOLD, 48, W, "center")
    y += 16
    y = draw_lines(d, ["The Climb Out"], title, 0, y, CREAM, 140, W, "center")
    y += 10
    d.line((560, y, 1040, y), fill=GOLD, width=2)
    y += 28
    y = draw_lines(d, ["Seven who fell"], sub, 0, y, CREAM, 52, W, "center")
    lineup = Image.open(SRC / "cast-bright.jpg")
    contain(img, lineup, (70, y + 36, 1460, 820))
    y = y + 36 + 820 + 56
    rows = [
        ("I", "Pride", "Ash, the gate"),
        ("II", "Envy", "Io, the book"),
        ("III", "Wrath", "Cal, the order"),
        ("IV", "Sloth", "Vex, the letter"),
        ("V", "Greed", "Nia, the second room"),
        ("VI", "Gluttony", "Rue, the kitchen"),
        ("VII", "Lust", "Len, the three chances"),
    ]
    y += 24
    for num, sin, who in rows:
        d.text((470, y), num, font=small, fill=GOLD)
        d.text((620, y), sin, font=small, fill=MUTED)
        d.text((920, y), who, font=small, fill=CREAM)
        y += 72
    d.text((80, H - 90), "01", font=small, fill=DIM)
    return save_page(img, "0001.jpg")


def cast_page():
    img, d = new_page()
    kicker = face(HOEF, 34, 0)
    title = face(DIDOT, 92, 2)
    body = face(HOEF, 32, 0)
    y = 90
    draw_lines(d, ["THE PARTY"], kicker, 0, y, GOLD, 44, W, "center")
    draw_lines(d, ["Seven on the road"], title, 0, 150, CREAM, 100, W, "center")
    contain(img, Image.open(SRC / "cast-bright.jpg"), (60, 320, 1480, 832))
    labels = [
        (120, "Ash"),
        (310, "Io"),
        (500, "Cal"),
        (690, "Vex"),
        (880, "Nia"),
        (1080, "Rue"),
        (1280, "Len"),
    ]
    for x, name in labels:
        d.text((x, 1170), name, font=body, fill=CREAM, anchor="mt")
    note = "A fight still fields three. The book is the roster. Left to right is the order of the mountain: Pride, Envy, Wrath, Sloth, Greed, Gluttony, Lust."
    draw_lines(d, wrap(d, note, body, 1200), body, 200, 1320, MUTED, 48, 1200, "center")
    rows = [
        "Ash  Sentinel     the gate that had to be theirs",
        "Io   Synergist    the book rewritten for the quiet",
        "Cal  Commando     the clean order, given too late",
        "Vex  Ravager      the letter that stayed dry",
        "Nia  Medic        the second room, emptied",
        "Rue  Saboteur     the kitchen, locked",
        "Len  Commando     three chances, unspent",
    ]
    y = 1560
    row_font = face(HOEF, 36, 0)
    for row in rows:
        draw_lines(d, [row], row_font, 0, y, CREAM, 52, W, "center")
        y += 78
    d.text((80, H - 90), "02", font=body, fill=DIM)
    return save_page(img, "0002.jpg")


def character_page(i, c):
    img, d = new_page()
    kicker = face(HOEF, 30, 0)
    name_f = face(DIDOT, 108, 2)
    role_f = face(HOEF, 32, 1)
    title_f = face(DIDOT, 48, 0)
    body = face(HOEF, 34, 0)
    road_f = face(HOEF, 32, 1)
    small = face(HOEF, 28, 0)

    y = 64
    kick = f"TERRACE  {c['num']}      {c['sin'].upper()}      {c['virtue'].upper()}"
    draw_lines(d, [kick], kicker, 0, y, GOLD, 40, W, "center")
    draw_lines(d, [c["name"]], name_f, 0, 118, CREAM, 110, W, "center")
    draw_lines(d, [c["role"]], role_f, 0, 240, MUTED, 40, W, "center")
    d.line((620, 310, 980, 310), fill=GOLD, width=2)

    art = Image.open(SRC / c["file"])
    contain(img, art, (80, 350, 1440, 1280))

    y = 1680
    draw_lines(d, [c["prologue"]], title_f, 0, y, CREAM, 60, W, "center")
    y += 80
    lines = wrap(d, c["fall"], body, 1280)
    y = draw_lines(d, lines, body, 160, y, CREAM, 50, 1280, "left")
    y += 36
    d.line((160, y, 420, y), fill=GOLD, width=2)
    y += 24
    draw_lines(d, ["The road out"], road_f, 160, y, GOLD, 42, 1280, "left")
    y += 48
    road_lines = wrap(d, c["road"], body, 1280)
    draw_lines(d, road_lines, body, 160, y, MUTED, 48, 1280, "left")
    d.text((80, H - 80), f"{i:02d}", font=small, fill=DIM)
    return save_page(img, f"{i:04d}.jpg")


def build_epub(page_paths):
    epub = ROOT / "The-Climb-Out.epub"
    items = []
    for i, path in enumerate(page_paths, 1):
        items.append((i, path.name))
    opf_items = []
    spine = []
    manifest_imgs = []
    for i, name in items:
        manifest_imgs.append(
            f'    <item id="img{i}" href="images/{name}" media-type="image/jpeg"/>'
        )
        opf_items.append(
            f'    <item id="p{i}" href="page-{i:04d}.xhtml" media-type="application/xhtml+xml"/>'
        )
        spine.append(f'    <itemref idref="p{i}"/>')
    opf = f"""<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="uid" version="3.0" prefix="rendition: http://www.idpf.org/vocab/rendition/#">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="uid">shiftline-the-climb-out</dc:identifier>
    <dc:title>The Climb Out</dc:title>
    <dc:language>en</dc:language>
    <dc:creator>Shiftline</dc:creator>
    <meta property="dcterms:modified">2026-12-23T00:00:00Z</meta>
    <meta property="rendition:layout">pre-paginated</meta>
    <meta property="rendition:orientation">portrait</meta>
    <meta property="rendition:spread">none</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
{chr(10).join(opf_items)}
{chr(10).join(manifest_imgs)}
  </manifest>
  <spine>
{chr(10).join(spine)}
  </spine>
</package>
"""
    nav_points = "\n".join(
        f'      <li><a href="page-{i:04d}.xhtml">Page {i}</a></li>' for i, _ in items
    )
    nav = f"""<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
  <head><title>Contents</title></head>
  <body>
    <nav epub:type="toc"><ol>
{nav_points}
    </ol></nav>
  </body>
</html>
"""
    container = """<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
"""

    def page_xhtml(i, name):
        return f"""<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <title>Page {i}</title>
    <meta name="viewport" content="width=1600, height=2560"/>
    <style>
      html, body {{ margin:0; padding:0; background:#f4ecd6; }}
      img {{ width:1600px; height:2560px; }}
    </style>
  </head>
  <body><img src="images/{name}" alt=""/></body>
</html>
"""

    if epub.exists():
        epub.unlink()
    with zipfile.ZipFile(epub, "w") as z:
        info = zipfile.ZipInfo("mimetype")
        info.compress_type = zipfile.ZIP_STORED
        z.writestr(info, "application/epub+zip")
        z.writestr("META-INF/container.xml", container)
        z.writestr("OEBPS/content.opf", opf)
        z.writestr("OEBPS/nav.xhtml", nav)
        for i, name in items:
            z.writestr(f"OEBPS/page-{i:04d}.xhtml", page_xhtml(i, name))
            z.write(PAGES / name, f"OEBPS/images/{name}")
    digest = hashlib.sha256(epub.read_bytes()).hexdigest()[:12]
    print(f"{epub}  {epub.stat().st_size}  {digest}  pages={len(page_paths)}")


def main():
    PAGES.mkdir(parents=True, exist_ok=True)
    paths = [cover(), cast_page()]
    for n, c in enumerate(CAST, start=3):
        paths.append(character_page(n, c))
    for p in paths:
        im = Image.open(p)
        assert im.size == (W, H), (p, im.size)
        print(p.name, im.size)
    build_epub(paths)


if __name__ == "__main__":
    main()
