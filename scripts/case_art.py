#!/usr/bin/env python3
"""Kit de ilustração dos casos. Gera SVGs próprios a partir de content/cases/<slug>/art.json.

    python3 scripts/case_art.py <slug>      # um caso
    python3 scripts/case_art.py --all       # todos os que têm art.json

Gera em public/cases/<slug>/: capa.svg, cena.svg, um retrato por pessoa (e da vítima)
e as imagens das evidências. ATUALIZA as posições x/y dos marcadores no pt-BR.json a
partir dos objetos da cena marcados com "evidence", para o marcador nunca cair fora do objeto.

art.json:
{
  "palette": {"top": "#1d2433", "bottom": "#0d111a", "floor": "#2a2f3a", "light": "#ffe1a8"},
  "cover": [{"type": "boat", "x": 50, "y": 60, "s": 2}],
  "scene": [{"type": "table", "x": 50, "y": 75}, {"type": "bottle", "x": 30, "y": 60, "evidence": "garrafa"}],
  "portraits": {"vitima": {...}, "<person id>": {"skin": "#c99a7b", "hair": "#333", "shirt": "#345", "style": "short", "acc": "glasses"}},
  "evidence": {"<evidence id>": {"kind": "paper"|"screen"|"prop", "lines": ["..."], "prop": "bottle", "title": "..."}}
}
"""
import json
import math
import sys
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
W, H = 1600, 900


# ---------------- objetos de cena (desenhados centrados em cx, cy; s = escala) ----------------
def _g(cx, cy, s, body):
    return f'<g transform="translate({cx:.1f} {cy:.1f}) scale({s})">{body}</g>'


def prop(t, cx, cy, s=1.0, color=None, text=""):
    c = color
    lib = {
        "table": f'<rect x="-260" y="-20" width="520" height="40" rx="6" fill="{c or "#4b3727"}"/><rect x="-240" y="20" width="22" height="140" fill="#3a2a1d"/><rect x="218" y="20" width="22" height="140" fill="#3a2a1d"/>',
        "desk": f'<rect x="-300" y="-30" width="600" height="70" rx="8" fill="{c or "#2a2f3a"}"/><rect x="-280" y="40" width="560" height="120" fill="#1c2029"/>',
        "door": f'<rect x="-80" y="-200" width="160" height="400" rx="6" fill="{c or "#3a2a1d"}" stroke="#1a120c" stroke-width="8"/><circle cx="50" cy="10" r="9" fill="#c9c2b4"/>',
        "window": f'<rect x="-110" y="-90" width="220" height="180" rx="6" fill="{c or "#0d1520"}" stroke="#4a3a2e" stroke-width="10"/><path d="M0 -90V90M-110 0H110" stroke="#4a3a2e" stroke-width="8"/>',
        "clock": f'<circle r="58" fill="{c or "#e9edf5"}"/><circle r="50" fill="none" stroke="#2a3349" stroke-width="4"/><path d="M0 0V-38M0 0L28 10" stroke="#1a2030" stroke-width="6" stroke-linecap="round"/>',
        "shelf": f'<rect x="-200" y="-140" width="400" height="280" fill="{c or "#3a2a1d"}"/>' + "".join(f'<rect x="-190" y="{-130 + i * 70}" width="380" height="8" fill="#26190f"/>' for i in range(4)) + "".join(f'<rect x="{-180 + j * 34}" y="{-122 + (j % 3) * 70}" width="22" height="58" fill="{["#7a3b2e", "#3b5a7a", "#7a6a3b", "#4a6b4a"][j % 4]}"/>' for j in range(11)),
        "bottle": f'<rect x="-22" y="-60" width="44" height="120" rx="14" fill="{c or "#2f5a3a"}"/><rect x="-9" y="-96" width="18" height="40" rx="4" fill="{c or "#2f5a3a"}"/><rect x="-18" y="-20" width="36" height="34" fill="#e9e1cf"/>',
        "glass": f'<path d="M-24 -40 H24 L16 40 H-16 Z" fill="{c or "#cfe3ef"}" opacity=".7"/><path d="M-20 -10 H20 L14 30 H-14 Z" fill="#8a2a3a" opacity=".8"/>',
        "cup": f'<rect x="-34" y="-30" width="68" height="56" rx="12" fill="{c or "#e8e1d3"}"/><path d="M34 -16 q26 0 26 18 q0 18 -26 18" fill="none" stroke="{c or "#e8e1d3"}" stroke-width="9"/>',
        "paper": f'<g transform="rotate(-6)"><rect x="-80" y="-56" width="160" height="112" fill="{c or "#efe9d8"}"/>' + "".join(f'<path d="M-62 {-34 + i * 20} H62" stroke="#8a826f" stroke-width="5"/>' for i in range(4)) + "</g>",
        "envelope": f'<rect x="-90" y="-56" width="180" height="112" fill="{c or "#e6dcc3"}"/><path d="M-90 -56 L0 10 L90 -56" fill="none" stroke="#9a8f74" stroke-width="5"/>',
        "screen": f'<rect x="-150" y="-100" width="300" height="200" rx="10" fill="{c or "#0b2a2e"}" stroke="#3a4152" stroke-width="10"/>' + "".join(f'<rect x="-128" y="{-76 + i * 26}" width="{200 - (i % 3) * 50}" height="12" fill="#2a7f87"/>' for i in range(6)) + '<rect x="-10" y="100" width="20" height="50" fill="#3a4152"/>',
        "phone": f'<rect x="-36" y="-66" width="72" height="132" rx="12" fill="{c or "#15181f"}" stroke="#4a5266" stroke-width="5"/><rect x="-28" y="-54" width="56" height="100" fill="#26405a"/>',
        "box": f'<rect x="-90" y="-60" width="180" height="120" fill="{c or "#8a6a42"}"/><path d="M-90 -20H90" stroke="#6a4f30" stroke-width="6"/>',
        "painting": f'<rect x="-150" y="-110" width="300" height="220" fill="{c or "#6b4e2e"}"/><rect x="-128" y="-88" width="256" height="176" fill="#3d6b7a"/><circle cx="-50" cy="-30" r="30" fill="#e8c76a"/><path d="M-128 60 Q-40 0 40 40 T128 20 V88 H-128Z" fill="#4a7a4a"/>',
        "lamp": f'<path d="M-50 -60 H50 L30 -10 H-30 Z" fill="{c or "#c9a25a"}"/><rect x="-5" y="-10" width="10" height="110" fill="#3a3a3a"/><ellipse cy="100" rx="40" ry="10" fill="#2a2a2a"/>',
        "chair": f'<rect x="-50" y="-90" width="100" height="90" rx="8" fill="{c or "#4a2f22"}"/><rect x="-55" y="0" width="110" height="24" fill="#3a2419"/><rect x="-50" y="24" width="12" height="80" fill="#3a2419"/><rect x="38" y="24" width="12" height="80" fill="#3a2419"/>',
        "rope": f'<path d="M-120 -40 C-60 40 0 -60 60 20 S120 0 140 40" fill="none" stroke="{c or "#c2a46a"}" stroke-width="14" stroke-linecap="round"/>',
        "key": f'<circle cx="-40" r="22" fill="none" stroke="{c or "#d8c27a"}" stroke-width="10"/><rect x="-18" y="-6" width="90" height="12" fill="{c or "#d8c27a"}"/><rect x="50" y="6" width="10" height="16" fill="{c or "#d8c27a"}"/><rect x="66" y="6" width="8" height="12" fill="{c or "#d8c27a"}"/>',
        "padlock": f'<path d="M-30 -20 V-50 a30 30 0 0 1 60 0 V-20" fill="none" stroke="#9aa3b5" stroke-width="12"/><rect x="-46" y="-24" width="92" height="76" rx="10" fill="{c or "#c9a24a"}"/>',
        "boat": f'<path d="M-260 -10 H260 L200 80 H-200 Z" fill="{c or "#e8e1d3"}"/><rect x="-120" y="-80" width="140" height="70" fill="#cfc6b2"/><rect x="-6" y="-200" width="10" height="190" fill="#8a8170"/><path d="M-260 -10 H260" stroke="#2f5a7a" stroke-width="10"/>',
        "pier": f'<rect x="-400" y="-20" width="800" height="36" fill="{c or "#5a4330"}"/>' + "".join(f'<rect x="{-380 + i * 110}" y="16" width="20" height="160" fill="#3a2a1d"/>' for i in range(8)),
        "water": f'<rect x="-800" y="-60" width="1600" height="260" fill="{c or "#173247"}"/>' + "".join(f'<path d="M{-760 + i * 160} {-20 + (i % 3) * 40} q40 -14 80 0" stroke="#2f5a7a" stroke-width="5" fill="none"/>' for i in range(10)),
        "bell": f'<path d="M-70 60 Q-70 -70 0 -70 Q70 -70 70 60 Z" fill="{c or "#a8873a"}"/><rect x="-80" y="56" width="160" height="16" rx="6" fill="#8a6b2a"/><circle cy="84" r="12" fill="#6a5020"/>',
        "typewriter": f'<rect x="-140" y="-40" width="280" height="90" rx="14" fill="{c or "#3a3d44"}"/><rect x="-120" y="-80" width="240" height="44" rx="10" fill="#2a2d33"/><rect x="-90" y="-130" width="180" height="60" fill="#efe9d8"/>' + "".join(f'<circle cx="{-110 + i * 22}" cy="{(i % 2) * 18}" r="8" fill="#cfd3da"/>' for i in range(11)),
        "ticket": f'<rect x="-90" y="-44" width="180" height="88" rx="6" fill="{c or "#f2e6b8"}"/><path d="M-60 -18 H60 M-60 4 H40 M-60 24 H50" stroke="#7a6a3a" stroke-width="5"/>',
        "safe": f'<rect x="-110" y="-110" width="220" height="220" rx="10" fill="{c or "#4a4f5a"}"/><circle r="40" fill="#2f333b" stroke="#9aa3b5" stroke-width="6"/><rect x="60" y="-60" width="16" height="50" rx="6" fill="#9aa3b5"/>',
        "panel": f'<rect x="-90" y="-130" width="180" height="260" rx="8" fill="{c or "#3d4a3d"}"/><circle cy="-60" r="22" fill="#b33" /><rect x="-40" y="0" width="80" height="34" rx="6" fill="#222"/><text y="24" text-anchor="middle" font-family="monospace" font-size="22" fill="#eee">{escape(text or "OFF")}</text>',
        "tank": f'<rect x="-120" y="-200" width="240" height="380" rx="40" fill="{c or "#9aa3ad"}"/><ellipse cy="-200" rx="120" ry="26" fill="#b8c0c9"/><rect x="-20" y="80" width="40" height="40" fill="#5a6270"/>',
        "barrel": f'<ellipse rx="80" ry="110" fill="{c or "#6b4426"}"/>' + "".join(f'<path d="M-80 {y} Q0 {y + 14} 80 {y}" stroke="#3a2414" stroke-width="10" fill="none"/>' for y in (-60, 0, 60)),
        "seat": f'<rect x="-70" y="-110" width="140" height="120" rx="16" fill="{c or "#5a2e3a"}"/><rect x="-80" y="10" width="160" height="40" rx="10" fill="#4a2430"/>',
        "plate": f'<ellipse rx="90" ry="34" fill="{c or "#f3f1ea"}"/><ellipse rx="56" ry="20" fill="#c97a3a"/><ellipse cx="30" cy="-4" rx="14" ry="6" fill="#e9a3a3"/>',
        "chessboard": f'<rect x="-120" y="-80" width="240" height="160" fill="#2a2a2a"/>' + "".join(f'<rect x="{-120 + (i % 8) * 30}" y="{-80 + (i // 8) * 20}" width="30" height="20" fill="{"#e9e1cf" if (i + i // 8) % 2 else "#6b4a2c"}"/>' for i in range(64)),
        "curtain": f'<path d="M-200 -300 H200 V300 Q150 260 120 300 Q80 260 40 300 Q0 260 -40 300 Q-80 260 -120 300 Q-150 260 -200 300 Z" fill="{c or "#6a1622"}"/>',
        "tree": f'<rect x="-14" y="0" width="28" height="160" fill="#3a2a1d"/><circle cy="-30" r="90" fill="{c or "#2f4a30"}"/>',
        "fence": "".join(f'<rect x="{-300 + i * 60}" y="-60" width="16" height="120" fill="{c or "#6b5236"}"/>' for i in range(11)) + f'<rect x="-300" y="-30" width="620" height="12" fill="{c or "#6b5236"}"/>',
        "car": f'<rect x="-180" y="-40" width="360" height="80" rx="30" fill="{c or "#3a4f6b"}"/><path d="M-110 -40 L-60 -100 H70 L120 -40Z" fill="{c or "#3a4f6b"}"/><circle cx="-110" cy="44" r="34" fill="#111"/><circle cx="110" cy="44" r="34" fill="#111"/>',
        "bag": f'<rect x="-80" y="-50" width="160" height="110" rx="16" fill="{c or "#5a3a28"}"/><path d="M-40 -50 Q0 -110 40 -50" fill="none" stroke="#3a2418" stroke-width="10"/>',
        "boots": f'<path d="M-60 -60 H-20 V20 H20 V50 H-70 Z" fill="{c or "#3a2a1d"}"/><path d="M20 -60 H60 V20 H100 V50 H10 Z" fill="{c or "#3a2a1d"}"/>',
        "footprints": "".join(f'<ellipse cx="{-180 + i * 60}" cy="{(i % 2) * 26}" rx="14" ry="24" fill="{c or "#c9d6e3"}" opacity=".85"/>' for i in range(7)),
        "camera": f'<rect x="-60" y="-30" width="120" height="60" rx="10" fill="{c or "#2a2f3a"}"/><circle cx="70" r="18" fill="#111" stroke="#555" stroke-width="5"/><rect x="-80" y="-60" width="16" height="60" fill="#2a2f3a"/>',
        "mic": f'<rect x="-6" y="0" width="12" height="160" fill="#3a4152"/><rect x="-34" y="-60" width="68" height="80" rx="30" fill="{c or "#59627a"}"/>',
        "machine": f'<rect x="-240" y="-120" width="420" height="200" rx="20" fill="{c or "#3d7a3a"}"/><rect x="120" y="-200" width="120" height="120" fill="#2f5f2c"/><circle cx="-150" cy="100" r="60" fill="#111"/><circle cx="110" cy="100" r="60" fill="#111"/>',
        "sacks": "".join(f'<rect x="{-150 + (i % 3) * 100}" y="{-60 + (i // 3) * 60}" width="90" height="56" rx="18" fill="{c or "#b89a6a"}" stroke="#8a7048" stroke-width="4"/>' for i in range(6)),
        "elevator": f'<rect x="-130" y="-220" width="260" height="440" fill="{c or "#7a8391"}"/><path d="M0 -220 V220" stroke="#5a626e" stroke-width="8"/><rect x="150" y="-40" width="30" height="80" rx="6" fill="#3a3f48"/>',
        "breaker": f'<rect x="-110" y="-150" width="220" height="300" rx="8" fill="{c or "#8a9099"}"/>' + "".join(f'<rect x="{-80 + (i % 4) * 44}" y="{-120 + (i // 4) * 60}" width="28" height="44" rx="4" fill="{"#c33" if i == 5 else "#2a2d33"}"/>' for i in range(16)),
        "oxygen": f'<rect x="-70" y="-130" width="140" height="230" rx="18" fill="{c or "#dfe3e8"}"/><rect x="-44" y="-104" width="88" height="40" rx="6" fill="#2a3e5a"/><rect x="-40" y="-30" width="80" height="70" rx="6" fill="#b8c0c9"/><circle cx="-44" cy="112" r="14" fill="#2a2a30"/><circle cx="44" cy="112" r="14" fill="#2a2a30"/><path d="M70 -60c60 0 70 -80 120 -80" stroke="#9fc4d6" stroke-width="8" fill="none"/>',
        "tablet": f'<rect x="-110" y="-76" width="220" height="152" rx="14" fill="{c or "#15181f"}" stroke="#4a5266" stroke-width="6"/><rect x="-96" y="-62" width="192" height="124" fill="#2a3e5a"/>',
        "ringlight": f'<circle r="90" fill="none" stroke="{c or "#f4f1e8"}" stroke-width="22"/><rect x="-6" y="90" width="12" height="170" fill="#3a3a3a"/>',
        "mailbox": f'<rect x="-70" y="-110" width="140" height="160" rx="14" fill="{c or "#e2c33a"}"/><rect x="-46" y="-70" width="92" height="12" rx="4" fill="#3a3320"/><rect x="-10" y="50" width="20" height="120" fill="#555"/>',
        "cap": f'<path d="M-70 10 Q-70 -60 0 -60 Q70 -60 70 10 Z" fill="{c or "#2f4f8a"}"/><path d="M40 6 Q110 4 130 26 L40 26 Z" fill="{c or "#2f4f8a"}"/><rect x="-74" y="6" width="150" height="10" rx="4" fill="#1d2f55"/>',
        "stand": f'<rect x="-160" y="-20" width="320" height="30" fill="{c or "#6b5236"}"/><rect x="-150" y="10" width="14" height="140" fill="#4a3824"/><rect x="136" y="10" width="14" height="140" fill="#4a3824"/>',
    }
    body = lib.get(t)
    if body is None:
        raise SystemExit(f"objeto desconhecido: {t}")
    return _g(cx, cy, s, body)


def bg(p):
    return (f'<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{p["top"]}"/><stop offset="1" stop-color="{p["bottom"]}"/></linearGradient>'
            f'<radialGradient id="lamp" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="{p.get("light", "#ffe1a8")}" stop-opacity=".18"/><stop offset="1" stop-color="{p.get("light", "#ffe1a8")}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#w)"/>'
            + (f'<rect y="{int(H * p.get("floorY", 0.72))}" width="{W}" height="{H}" fill="{p["floor"]}"/>' if p.get("floor") else ""))


def scene_svg(art, alt):
    items = "".join(prop(o["type"], o["x"] / 100 * W, o["y"] / 100 * H, o.get("s", 1), o.get("color"), o.get("text", "")) for o in art["scene"])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{escape(alt)}">{bg(art["palette"])}{items}<rect width="{W}" height="{H}" fill="url(#lamp)"/></svg>'


def cover_svg(art, title):
    p = art["palette"]
    items = "".join(prop(o["type"], o["x"] / 100 * 800, o["y"] / 100 * 500, o.get("s", 1), o.get("color"), o.get("text", "")) for o in art["cover"])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-label="Capa do caso {escape(title)}">'
            f'<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{p["top"]}"/><stop offset="1" stop-color="{p["bottom"]}"/></linearGradient>'
            f'<radialGradient id="s" cx=".6" cy=".35" r=".5"><stop offset="0" stop-color="{p.get("light", "#ffe1a8")}" stop-opacity=".35"/><stop offset="1" stop-color="{p.get("light", "#ffe1a8")}" stop-opacity="0"/></radialGradient></defs>'
            f'<rect width="800" height="500" fill="url(#b)"/><rect width="800" height="500" fill="url(#s)"/>{items}</svg>')


def portrait_svg(name, d):
    hair, skin, shirt = d.get("hair", "#2b211c"), d.get("skin", "#c99a7b"), d.get("shirt", "#3b4a5a")
    hairs = {
        "short": f'<path d="M130 185c0-50 30-82 70-82s70 32 70 82c-10-26-36-40-70-40s-60 14-70 40z" fill="{hair}"/>',
        "long": f'<path d="M122 200c0-60 34-98 78-98s78 38 78 98v120h-28v-90h-100v90h-28z" fill="{hair}"/>',
        "bob": f'<path d="M126 205c0-58 32-94 74-94s74 36 74 94l-10 60h-128z" fill="{hair}"/>',
        "bald": f'<path d="M140 200c4-40 28-62 60-62s56 22 60 62c-14-20-34-28-60-28s-46 8-60 28z" fill="{hair}" opacity=".55"/>',
        "bun": f'<circle cx="200" cy="120" r="34" fill="{hair}"/><path d="M128 190c0-48 32-80 72-80s72 32 72 80v20h-144z" fill="{hair}"/>',
        "curly": "".join(f'<circle cx="{x}" cy="{y}" r="22" fill="{hair}"/>' for x, y in [(140, 170), (160, 135), (200, 120), (240, 135), (260, 170), (180, 125), (222, 125)]),
    }[d.get("style", "short")]
    acc = {
        "glasses": '<g fill="none" stroke="#1d1a17" stroke-width="5" opacity=".8"><circle cx="178" cy="214" r="17"/><circle cx="222" cy="214" r="17"/><path d="M195 214h10"/></g>',
        "beard": f'<path d="M150 230 Q200 320 250 230 Q240 290 200 296 Q160 290 150 230Z" fill="{hair}" opacity=".85"/>',
        "cap": f'<path d="M132 168 Q200 100 268 168 Z" fill="{d.get("capColor", "#2f4f6b")}"/><rect x="120" y="160" width="170" height="16" rx="8" fill="{d.get("capColor", "#2f4f6b")}"/>',
        "scarf": '<path d="M140 318 Q200 350 260 318 L250 350 Q200 372 150 350Z" fill="#a33b3b"/>',
        "": "",
    }[d.get("acc", "")]
    top, bottom = d.get("bg", ["#2c3440", "#111419"])
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" role="img" aria-label="Retrato ilustrado de {escape(name)}">'
            f'<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bottom}"/></linearGradient></defs>'
            f'<rect width="400" height="520" fill="url(#g)"/><path d="M60 520c6-110 64-170 140-170s134 60 140 170z" fill="{shirt}"/>'
            f'<rect x="178" y="270" width="44" height="60" rx="18" fill="{skin}" opacity=".9"/>{hairs}<ellipse cx="200" cy="215" rx="62" ry="76" fill="{skin}"/>'
            f'<ellipse cx="178" cy="214" rx="5" ry="4" fill="#1a1410" opacity=".7"/><ellipse cx="222" cy="214" rx="5" ry="4" fill="#1a1410" opacity=".7"/>'
            f'<path d="M186 255q14 6 28 0" stroke="#1a1410" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>{acc}</svg>')


def evidence_svg(title, d):
    kind = d.get("kind", "prop")
    inner = ""
    if kind == "paper":
        lines = d.get("lines", [])
        inner = '<rect x="230" y="120" width="740" height="500" fill="#efe9d8" transform="rotate(-3 600 370)"/>' + "".join(
            f'<text x="290" y="{210 + i * 64}" font-family="{"cursive" if d.get("hand") else "monospace"}" font-size="{38 if d.get("hand") else 30}" fill="#2a2520" transform="rotate(-3 600 370)">{escape(l)}</text>' for i, l in enumerate(lines))
    elif kind == "screen":
        lines = d.get("lines", [])
        inner = (f'<rect x="200" y="120" width="800" height="500" rx="14" fill="#0b1e2e" stroke="#3a4152" stroke-width="16"/>'
                 f'<rect x="230" y="150" width="740" height="56" fill="#1e4b6b"/><text x="600" y="188" text-anchor="middle" font-family="monospace" font-size="30" fill="#cfe9ff">{escape(d.get("title", ""))}</text>'
                 + "".join(f'<text x="250" y="{262 + i * 52}" font-family="monospace" font-size="28" fill="#9fd0f0">{escape(l)}</text>' for i, l in enumerate(lines)))
    else:
        inner = prop(d.get("prop", "box"), 600, 380, d.get("s", 2.2), d.get("color"), d.get("text", ""))
        if d.get("caption"):
            inner += f'<text x="600" y="660" text-anchor="middle" font-family="monospace" font-size="30" fill="#cfd6e3">{escape(d["caption"])}</text>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="{escape(d.get("alt", "Foto ilustrada: " + title))}">'
            f'<rect width="1200" height="800" fill="#161b26"/>{inner}'
            f'<g font-family="monospace" font-size="26"><rect x="40" y="700" width="200" height="60" fill="#ffd45c"/><text x="60" y="740" fill="#161b26">ESCALA 5 cm</text></g></svg>')


def build(slug):
    cdir = ROOT / "content" / "cases" / slug
    art = json.loads((cdir / "art.json").read_text())
    case_file = cdir / "pt-BR.json"
    case = json.loads(case_file.read_text())
    out = ROOT / "public" / "cases" / slug
    out.mkdir(parents=True, exist_ok=True)
    (out / "cena.svg").write_text(scene_svg(art, case["scene"]["alt"]))
    (out / "capa.svg").write_text(cover_svg(art, case["title"]))
    people = {p["id"]: p for p in case["people"]}
    for pid, d in art["portraits"].items():
        name = case["victim"]["name"] if pid == "vitima" else people[pid]["fullName"]
        (out / f"{'vitima' if pid == 'vitima' else pid}.svg").write_text(portrait_svg(name, d))
    evs = {e["id"]: e for e in case["evidence"]}
    for eid, d in art.get("evidence", {}).items():
        (out / f"ev-{eid}.svg").write_text(evidence_svg(evs[eid]["title"], d))
    # marcadores = centro do objeto da cena
    changed = False
    for o in art["scene"]:
        eid = o.get("evidence")
        if eid:
            e = evs[eid]
            if e.get("x") != o["x"] or e.get("y") != o["y"]:
                e["x"], e["y"] = o["x"], o["y"]
                changed = True
    if changed:
        case_file.write_text(json.dumps(case, ensure_ascii=False, indent=2) + "\n")
    print(f"✓ {slug}: cena, capa, {len(art['portraits'])} retratos, {len(art.get('evidence', {}))} evidências" + (" · marcadores atualizados" if changed else ""))


if __name__ == "__main__":
    args = sys.argv[1:]
    if args == ["--all"]:
        for d in sorted((ROOT / "content" / "cases").iterdir()):
            if (d / "art.json").exists():
                build(d.name)
    elif args:
        for s in args:
            build(s)
    else:
        print(__doc__)
