"""Generate the figures for the "42 sites, one $20 bill" essay.

Pure stdlib. Every number is copied from the essay's source (Vercel billing
charges API, read 24-29 November 2026, Pro list prices before the included
credit) and hardcoded so the figures cannot drift from the prose.
Palette matches the site (ink #060606, accent #fff500).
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
BAR = 'rgba(244,244,245,0.35)'
FONT = "'Space Grotesk',Inter,system-ui,sans-serif"


def label(parts, x, y, text, fill, size=13, anchor='start', weight='400', pad=5):
    w = len(text) * size * 0.56 + pad * 2
    rx = x - w + pad if anchor == 'end' else x - w / 2 if anchor == 'middle' else x - pad
    parts.append(f'<rect x="{rx:.1f}" y="{y - size:.1f}" width="{w:.1f}" height="{size + 6}" fill="{INK}" rx="3"/>')
    parts.append(f'<text x="{x:.1f}" y="{y:.1f}" fill="{fill}" font-size="{size}" text-anchor="{anchor}" '
                 f'font-weight="{weight}" font-family="{FONT}">{text}</text>')


def svg_open(W, H, tid, title, desc):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="100%" role="img" aria-labelledby="{tid}t {tid}d">\n'
            f'<title id="{tid}t">{title}</title>\n<desc id="{tid}d">{desc}</desc>\n'
            f'<rect width="{W}" height="{H}" fill="{INK}"/>\n')


# ---------------------------------------------------------------- figure 1
# Usage cost per billing day, 13 Oct - 28 Nov 2026. 13-23 Nov not pulled per day.
DAILY = [("10-13", .43), ("10-14", .26), ("10-15", .31), ("10-16", .22), ("10-17", .23), ("10-18", .56), ("10-19", .69),
         ("10-20", .93), ("10-21", 1.11), ("10-22", 1.05), ("10-23", .66), ("10-24", .28), ("10-25", .21), ("10-26", .29),
         ("10-27", .63), ("10-28", .73), ("10-29", .53), ("10-30", .39), ("10-31", .75), ("11-01", .63), ("11-02", .87),
         ("11-03", .84), ("11-04", .33), ("11-05", .65), ("11-06", .75), ("11-07", .56), ("11-08", .47), ("11-09", .59),
         ("11-10", .26), ("11-11", .59), ("11-12", .43), ("gap", None), ("11-24", .59), ("11-25", .31), ("11-26", .21),
         ("11-28", .45)]
MON = {"10": "Oct", "11": "Nov"}


def lab(d):
    return f"{int(d[3:])} {MON[d[:2]]}"


def fig1():
    W, H = 920, 420
    L, R, T, B = 64, 20, 44, 64
    pw, ph = W - L - R, H - T - B
    vmax = 1.2
    n = len(DAILY)
    bw = pw / n

    def Y(v):
        return T + ph * (1 - v / vmax)

    g = []
    for v in (0, .4, .8, 1.2):
        g.append(f'<line x1="{L}" y1="{Y(v):.1f}" x2="{W - R}" y2="{Y(v):.1f}" stroke="{GRID}" stroke-width="1"/>')
        g.append(f'<text x="{L - 10}" y="{Y(v) + 4:.1f}" fill="{MUTED}" font-size="13" text-anchor="end" font-family="{FONT}">${v:.2f}</text>')

    bars = []
    for i, (d, v) in enumerate(DAILY):
        x = L + i * bw
        if v is None:
            bars.append(f'<text x="{x + bw / 2:.1f}" y="{Y(.12):.1f}" fill="{MUTED}" font-size="16" text-anchor="middle" font-family="{FONT}">…</text>')
            continue
        burst = "10-18" <= d <= "11-03"
        after = d >= "11-24"
        col = ACCENT if after else WARN if burst else BAR
        bars.append(f'<rect x="{x + 1.5:.1f}" y="{Y(v):.1f}" width="{max(1, bw - 3):.1f}" height="{Y(0) - Y(v):.1f}" rx="1.5" fill="{col}"/>')
        if d in ("10-13", "10-21", "11-03", "11-12", "11-28"):
            bars.append(f'<text x="{x + bw / 2:.1f}" y="{H - B + 22}" fill="{MUTED}" font-size="13" text-anchor="middle" font-family="{FONT}">{lab(d)}</text>')
    # peak label
    pi = [d for d, _ in DAILY].index("10-21")
    label(bars, L + pi * bw + bw / 2, Y(1.11) - 10, 'peak 21 Oct $1.11', WARN, size=13, anchor='middle', weight='600')

    leg = []
    lx = L
    for col, txt in ((BAR, 'usage per day'), (WARN, 'genome-of-games POST burst, 18 Oct–3 Nov'), (ACCENT, 'after the fixes, on Pro')):
        leg.append(f'<rect x="{lx}" y="{H - 22}" width="12" height="12" fill="{col}" rx="2"/>')
        leg.append(f'<text x="{lx + 18}" y="{H - 11}" fill="{MUTED}" font-size="13" font-family="{FONT}">{txt}</text>')
        lx += 18 + len(txt) * 7.4 + 24

    svg = svg_open(W, H, 'f1', 'Vercel usage cost per billing day, 13 October to 28 November 2026',
                   'Bar chart of usage cost per day at Pro list prices. Days before 18 October sit between $0.22 and $0.43. '
                   'The genome-of-games POST burst from 18 October to 3 November lifts most days above $0.50, peaking at $1.11 on 21 October. '
                   '13 to 23 November is not drawn. After the fixes on 24 November the days read $0.59, $0.31, $0.21 and $0.45, the last two including build minutes.')
    svg += ''.join(g) + ''.join(bars) + ''.join(leg) + '\n</svg>\n'
    (OUT / 'vercel-bill-fig1-daily.svg').write_text(svg)


# ---------------------------------------------------------------- figure 2
# Cost by project, 13 Oct - 12 Nov 2026 (Vercel's own per-project attribution).
PROJ = [("genome-of-games", 6.61), ("women-luxury-resale (lace-luxx.com)", 5.67), ("top-github-users", 2.93), ("37 other projects", 2.01)]


def fig2():
    W, H = 920, 250
    L, R, T, B = 330, 70, 20, 20
    pw = W - L - R
    rowh = (H - T - B) / len(PROJ)
    vmax = 7.0

    def X(v):
        return L + pw * v / vmax

    parts = []
    for i, (p, v) in enumerate(PROJ):
        y = T + i * rowh
        col = WARN if i < 3 else BAR
        parts.append(f'<text x="{L - 14}" y="{y + rowh / 2 + 5:.1f}" fill="{FG}" font-size="14" text-anchor="end" font-family="{FONT}">{p}</text>')
        parts.append(f'<rect x="{L}" y="{y + rowh * 0.2:.1f}" width="{X(v) - L:.1f}" height="{rowh * 0.6:.1f}" rx="2" fill="{col}"/>')
        label(parts, X(v) + 8, y + rowh / 2 + 5, f'${v:.2f}', col, size=14, weight='700')
    svg = svg_open(W, H, 'f2', 'Vercel usage cost by project, 13 October to 12 November 2026',
                   'Horizontal bars. genome-of-games $6.61, women-luxury-resale (lace-luxx.com) $5.67, top-github-users $2.93, and the 37 other projects $2.01 together. Total $17.23.')
    svg += ''.join(parts) + '\n</svg>\n'
    (OUT / 'vercel-bill-fig2-projects.svg').write_text(svg)


# ---------------------------------------------------------------- figure 3
# 31-day usage as a multiple of the Hobby monthly limit.
METERS = [("Image transformations", 4.51), ("Image cache writes", 3.23), ("CDN requests", 2.99), ("Function invocations", 2.48),
          ("Fluid active CPU", 2.17), ("Fast origin transfer", 1.49), ("ISR reads", 1.24), ("ISR writes", .69),
          ("Image cache reads", .66), ("Fast data transfer", .14)]


def fig3():
    W, H = 920, 420
    L, R, T, B = 250, 60, 16, 40
    pw = W - L - R
    rowh = (H - T - B) / len(METERS)
    vmax = 5.0

    def X(v):
        return L + pw * v / vmax

    parts = []
    parts.append(f'<line x1="{X(1):.1f}" y1="{T}" x2="{X(1):.1f}" y2="{H - B + 4}" stroke="{FG}" stroke-width="1.5" stroke-dasharray="5 4"/>')
    for i, (m, v) in enumerate(METERS):
        y = T + i * rowh
        col = WARN if v > 1 else ACCENT
        parts.append(f'<text x="{L - 14}" y="{y + rowh / 2 + 5:.1f}" fill="{FG}" font-size="14" text-anchor="end" font-family="{FONT}">{m}</text>')
        parts.append(f'<rect x="{L}" y="{y + rowh * 0.2:.1f}" width="{X(v) - L:.1f}" height="{rowh * 0.6:.1f}" rx="2" fill="{col}"/>')
        label(parts, X(v) + 8, y + rowh / 2 + 5, f'{v:.1f}×', col, size=14, weight='700')
    label(parts, X(1), H - B + 24, 'Hobby limit', FG, size=13, anchor='middle', weight='600')
    svg = svg_open(W, H, 'f3', '31-day usage as a multiple of each Hobby monthly limit',
                   'Horizontal bars with a dashed line at 1x, the Hobby limit. Seven meters are over: image transformations 4.5x, image cache writes 3.2x, '
                   'CDN requests 3.0x, function invocations 2.5x, Fluid active CPU 2.2x, fast origin transfer 1.5x, ISR reads 1.2x. '
                   'ISR writes 0.7x, image cache reads 0.7x and fast data transfer 0.1x are under.')
    svg += ''.join(parts) + '\n</svg>\n'
    (OUT / 'vercel-bill-fig3-meters.svg').write_text(svg)


if __name__ == '__main__':
    fig1(); fig2(); fig3()
    print('wrote 3 figures to', OUT)
