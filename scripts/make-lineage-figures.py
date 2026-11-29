"""Generate the figures for the lineage rate-limit essay (2026-11-29).

Pure stdlib. Every number is hardcoded from the essay prose so the figures
can never drift from it. Palette matches the site (ink #060606, accent #fff500).
Pattern: scripts/make-field-note-figures.py.
"""
import math, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'images' / 'essays'
OUT.mkdir(parents=True, exist_ok=True)

INK = '#060606'
ACCENT = '#fff500'
FG = '#f4f4f5'
MUTED = 'rgba(244,244,245,0.55)'
GRID = 'rgba(255,255,255,0.10)'
WARN = '#ff6b6b'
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
# /api/graph latency, live, keyless, measured 2026-11-28 (pnpm measure, 10 papers)
# plus the budget. Log scale: 10 ms .. 20,000 ms.
ROWS = [
    ('Cold, keyless, p95', 11384, WARN),
    ('Cold, keyless, p50', 4634, WARN),
    ('Cold, single probe (Mistral 7B, 0 retries)', 1929, FG),
    ('Function overhead, worst of 10', 339, MUTED),
    ('Warm (CDN HIT), p95', 74, ACCENT),
    ('Warm (CDN HIT), p50', 57, ACCENT),
]
BUDGET = 3500


def fig1():
    W, H = 920, 470
    L, R, T, B = 330, 40, 56, 70
    pw, ph = W - L - R, H - T - B
    lo, hi = math.log10(10), math.log10(20000)

    def X(ms):
        return L + (math.log10(ms) - lo) / (hi - lo) * pw

    g = []
    for ms in (10, 100, 1000, 10000):
        g.append(f'<line x1="{X(ms):.1f}" y1="{T}" x2="{X(ms):.1f}" y2="{H - B}" stroke="{GRID}" stroke-width="1"/>')
        txt = f'{ms:,} ms'
        g.append(f'<text x="{X(ms):.1f}" y="{H - B + 24}" fill="{MUTED}" font-size="13" text-anchor="middle" font-family="{FONT}">{txt}</text>')
    g.append(f'<text x="{L + pw / 2:.1f}" y="{H - B + 48}" fill="{MUTED}" font-size="13" text-anchor="middle" font-family="{FONT}">log scale</text>')

    bars = []
    n = len(ROWS)
    bh = ph / n
    for i, (name, ms, col) in enumerate(ROWS):
        y = T + i * bh
        bars.append(f'<text x="{L - 14}" y="{y + bh / 2 + 5:.1f}" fill="{FG}" font-size="14" text-anchor="end" font-family="{FONT}">{name}</text>')
        bars.append(f'<rect x="{L}" y="{y + bh * 0.22:.1f}" width="{X(ms) - L:.1f}" height="{bh * 0.56:.1f}" fill="{col}" rx="2"/>')
        label(bars, X(ms) + 8, y + bh / 2 + 5, f'{ms:,}', col, size=14, weight='700')

    marks = []
    marks.append(f'<line x1="{X(BUDGET):.1f}" y1="{T - 8}" x2="{X(BUDGET):.1f}" y2="{H - B}" stroke="{FG}" stroke-width="2" stroke-dasharray="7 5"/>')
    label(marks, X(BUDGET), T - 14, f'budget {BUDGET:,} ms (p95)', FG, size=14, anchor='middle', weight='600')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%" role="img" aria-labelledby="f1t f1d">
<title id="f1t">lineage /api/graph latency, live, measured 2026-11-28</title>
<desc id="f1d">Horizontal bars on a log scale. Cold keyless requests take 4,634 ms at p50 and 11,384 ms at p95, both past the 3,500 ms budget. A single probe with no retries took 1,929 ms. Function overhead is at most 339 ms. Warm requests served from the CDN take 57 ms at p50 and 74 ms at p95.</desc>
<rect width="{W}" height="{H}" fill="{INK}"/>
{''.join(g)}
{''.join(marks)}
{''.join(bars)}
</svg>
'''
    (OUT / 'lineage-fig1-latency.svg').write_text(svg)


# ---------------------------------------------------------------- figure 2
# How often Semantic Scholar throttled, by client mode, 2026-11-28.
# Keyless: 8 of 18 calls retried (seeds:build --live). Keyed, unpaced: 9 of 10 cold builds
# hit 429 on call 2. Keyed, paced at 1,050 ms: not yet measured.
MODES = [
    ('Keyless shared pool', 'calls retried', 8, 18, WARN),
    ('With key, unpaced', 'builds throttled', 9, 10, WARN),
    ('With key, paced 1,050 ms', 'builds throttled', None, None, MUTED),
]


def fig2():
    W, H = 920, 420
    L, R, T, B = 60, 60, 70, 60
    pw, ph = W - L - R, H - T - B
    n = len(MODES)
    cw = pw / n

    g = []
    for pct in (0, 25, 50, 75, 100):
        y = T + ph - pct / 100 * ph
        g.append(f'<line x1="{L}" y1="{y:.1f}" x2="{W - R}" y2="{y:.1f}" stroke="{GRID}" stroke-width="1"/>')
        g.append(f'<text x="{L - 10}" y="{y + 4:.1f}" fill="{MUTED}" font-size="13" text-anchor="end" font-family="{FONT}">{pct}%</text>')

    bars = []
    for i, (name, unit, k, tot, col) in enumerate(MODES):
        cx = L + i * cw + cw / 2
        bw = cw * 0.42
        if k is None:
            bars.append(f'<rect x="{cx - bw / 2:.1f}" y="{T:.1f}" width="{bw:.1f}" height="{ph:.1f}" fill="none" stroke="{MUTED}" stroke-width="1.5" stroke-dasharray="6 5" rx="2"/>')
            label(bars, cx, T + ph / 2 + 5, 'TBD', MUTED, size=20, anchor='middle', weight='700')
            label(bars, cx, T + ph / 2 + 30, 'not measured yet', MUTED, size=13, anchor='middle')
        else:
            pct = k / tot * 100
            y = T + ph - pct / 100 * ph
            bars.append(f'<rect x="{cx - bw / 2:.1f}" y="{y:.1f}" width="{bw:.1f}" height="{T + ph - y:.1f}" fill="{col}" rx="2"/>')
            label(bars, cx, y - 12, f'{pct:.0f}%', col, size=22, anchor='middle', weight='700')
            label(bars, cx, y - 38, f'{k} of {tot} {unit}', FG, size=13, anchor='middle')
        bars.append(f'<text x="{cx:.1f}" y="{H - B + 26}" fill="{FG}" font-size="14" text-anchor="middle" font-weight="600" font-family="{FONT}">{name}</text>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%" role="img" aria-labelledby="f2t f2d">
<title id="f2t">How often Semantic Scholar throttled lineage, by client mode, 2026-11-28</title>
<desc id="f2d">Three columns. Keyless shared pool: 8 of 18 calls were retried, 44 percent. With an API key and no pacing: 9 of 10 cold builds were throttled on the second call, 90 percent. With the key and calls paced 1,050 milliseconds apart: not measured yet.</desc>
<rect width="{W}" height="{H}" fill="{INK}"/>
{''.join(g)}
{''.join(bars)}
</svg>
'''
    (OUT / 'lineage-fig2-throttle.svg').write_text(svg)


if __name__ == '__main__':
    fig1()
    fig2()
    print('wrote', OUT / 'lineage-fig1-latency.svg', OUT / 'lineage-fig2-throttle.svg')
