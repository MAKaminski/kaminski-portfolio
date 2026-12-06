"""Generate the figures for the lottrace extractor essay (2026-12-06).

Pure stdlib. Every number is hardcoded from the essay prose so the figures
can never drift from it. Palette matches the site (ink #060606, accent #fff500).
Pattern: scripts/make-lineage-figures.py.
"""
import pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'images' / 'essays'
OUT.mkdir(parents=True, exist_ok=True)

INK = '#060606'
ACCENT = '#fff500'
FG = '#f4f4f5'
MUTED = 'rgba(244,244,245,0.55)'
GRID = 'rgba(255,255,255,0.10)'
WARN = '#ff6b6b'
BLUE = '#7cc4ff'
FONT = "'Space Grotesk',Inter,system-ui,sans-serif"


def label(parts, x, y, text, fill, size=13, anchor='start', weight='400', pad=5):
    """Text on an ink plate so it never sits on a bar or grid line."""
    w = len(text) * size * 0.56 + pad * 2
    if anchor == 'end':
        rx = x - w + pad
    elif anchor == 'middle':
        rx = x - w / 2
    else:
        rx = x - pad
    parts.append(f'<rect x="{rx:.1f}" y="{y - size:.1f}" width="{w:.1f}" height="{size + 6}" fill="{INK}" rx="3"/>')
    parts.append(f'<text x="{x:.1f}" y="{y:.1f}" fill="{fill}" font-size="{size}" text-anchor="{anchor}" '
                 f'font-weight="{weight}" font-family="{FONT}">{text}</text>')


# ---------------------------------------------------------------- figure 1
# Extractor eval by prompt version (ADR 0001, D7). Origin match % and invented count.
RUNS = [
    ('v2 on 9 sample PDFs', 88.9, 0, '8 of 9', WARN),
    ('v3 on 9 sample PDFs', 100.0, 0, '9 of 9', FG),
    ('v3 on all 30', 96.7, 1, '29 of 30, 1 invented', WARN),
    ('v4 on all 30', 100.0, 0, '30 of 30, 0 invented', ACCENT),
]
BAR = 95.0


def fig1():
    W, H = 920, 400
    L, R, T, B = 230, 40, 60, 64
    pw, ph = W - L - R, H - T - B

    def X(pct):
        return L + pct / 100 * pw

    g = []
    for pct in (0, 25, 50, 75, 100):
        g.append(f'<line x1="{X(pct):.1f}" y1="{T}" x2="{X(pct):.1f}" y2="{H - B}" stroke="{GRID}" stroke-width="1"/>')
        g.append(f'<text x="{X(pct):.1f}" y="{H - B + 24}" fill="{MUTED}" font-size="13" text-anchor="middle" font-family="{FONT}">{pct}%</text>')
    g.append(f'<text x="{L + pw / 2:.1f}" y="{H - B + 48}" fill="{MUTED}" font-size="13" text-anchor="middle" font-family="{FONT}">origin_country match</text>')

    bars = []
    n = len(RUNS)
    bh = ph / n
    for i, (name, pct, inv, note, col) in enumerate(RUNS):
        y = T + i * bh
        bars.append(f'<text x="{L - 14}" y="{y + bh / 2 + 5:.1f}" fill="{FG}" font-size="14" text-anchor="end" font-family="{FONT}">{name}</text>')
        bars.append(f'<rect x="{L}" y="{y + bh * 0.22:.1f}" width="{X(pct) - L:.1f}" height="{bh * 0.56:.1f}" fill="{col}" rx="2"/>')
        verdict = 'FAIL' if (pct < BAR or inv > 0) else 'PASS'
        # Ink plate at the bar end, light text: legible on every bar colour.
        label(bars, X(pct) - 8, y + bh / 2 + 5, f'{pct:.1f}%  ·  {note}  ·  {verdict}', ACCENT if verdict == 'PASS' else WARN, size=13, anchor='end', weight='700')
    marks = []
    marks.append(f'<line x1="{X(BAR):.1f}" y1="{T - 8}" x2="{X(BAR):.1f}" y2="{H - B}" stroke="{FG}" stroke-width="2" stroke-dasharray="7 5"/>')
    label(marks, X(BAR) - 10, T - 14, f'pass bar: at least {BAR:.0f}% match AND 0 invented', FG, size=14, anchor='end', weight='600')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%" role="img" aria-labelledby="f1t f1d">
<title id="f1t">lottrace extractor eval by prompt version, 2026-12-02 to 2026-12-03</title>
<desc id="f1d">Horizontal bars of origin-country match rate for four eval runs. Prompt v2 on the 9 sample PDFs scored 88.9%, a fail. Prompt v3 on the same 9 scored 100%. Prompt v3 on all 30 documents scored 96.7%, above the 95% line, but with 1 invented origin, so it failed. Prompt v4 on all 30 scored 100% with 0 invented origins and passed.</desc>
<rect width="{W}" height="{H}" fill="{INK}"/>
{''.join(g)}
{''.join(marks)}
{''.join(bars)}
</svg>
'''
    (OUT / 'lottrace-fig1-prompt-versions.svg').write_text(svg)


# ---------------------------------------------------------------- figure 2
# What the 30-document eval set is made of, and which check holds each slice.
SLICES = [
    ('Origin stated, clean', 11, FG, 'quote found word for word; confirmed at 0.80 or above'),
    ('Origin stated, hedged or two countries', 8, BLUE, 'confidence capped at 0.75; a person confirms'),
    ('No origin: the right answer is null', 11, WARN, '8 invoices and shipping papers, 2 letterhead traps, 1 "we comply"'),
]


def fig2():
    W, H = 920, 360
    L, R, T = 40, 40, 70
    pw = W - L - R
    total = sum(n for _, n, _, _ in SLICES)
    bh = 64
    y = T
    parts = []
    x = L
    for name, n, col, _ in SLICES:
        w = n / total * pw
        parts.append(f'<rect x="{x:.1f}" y="{y}" width="{w - 3:.1f}" height="{bh}" fill="{col}" rx="3"/>')
        parts.append(f'<text x="{x + (w - 3) / 2:.1f}" y="{y + bh / 2 + 9:.1f}" fill="{INK}" font-size="26" font-weight="700" text-anchor="middle" font-family="{FONT}">{n}</text>')
        x += w
    label(parts, L, T - 18, '30 documents: 9 sample PDFs + 21 written variants', FG, size=15, weight='600')

    rows = []
    ry = T + bh + 40
    for name, n, col, how in SLICES:
        rows.append(f'<rect x="{L}" y="{ry - 13}" width="16" height="16" fill="{col}" rx="3"/>')
        rows.append(f'<text x="{L + 26}" y="{ry}" fill="{FG}" font-size="15" font-weight="600" font-family="{FONT}">{name}: {n}</text>')
        rows.append(f'<text x="{L + 26}" y="{ry + 22}" fill="{MUTED}" font-size="14" font-family="{FONT}">{how}</text>')
        ry += 58

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%" role="img" aria-labelledby="f2t f2d">
<title id="f2t">What the 30-document extractor eval is made of</title>
<desc id="f2d">One bar split into three parts. 11 documents state an origin cleanly and are confirmed. 8 state an origin with a hedge word or a second country in the same passage, are capped at 0.75 confidence and go to a person. 11 have no origin statement at all, so the right answer is null: 8 invoices and shipping papers, 2 letterhead traps and 1 letter that only says "we comply".</desc>
<rect width="{W}" height="{H}" fill="{INK}"/>
{''.join(parts)}
{''.join(rows)}
</svg>
'''
    (OUT / 'lottrace-fig2-eval-set.svg').write_text(svg)


if __name__ == '__main__':
    fig1()
    fig2()
    for f in sorted(OUT.glob('lottrace-fig*-*.svg')):
        if 'prompt-versions' in f.name or 'eval-set' in f.name:
            print(f, f.stat().st_size, 'bytes')
