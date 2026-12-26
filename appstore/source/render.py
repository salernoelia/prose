#!/usr/bin/env python3
"""Compose the App Store images from the simulator captures in ./raw."""
import glob, os, shutil, subprocess, tempfile
from pathlib import Path

SRC = Path(__file__).resolve().parent
OUT = SRC.parent
ROOT = OUT.parent
FONT = (ROOT / 'node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2').as_uri()
RIBS = (ROOT / 'public/ribs.webp').as_uri()
CHROME = (glob.glob(os.path.expanduser('~/Library/Caches/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell'))
          or ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'])[-1]

SLIDES = [  # file, capture, lead, rest, theme
    ('01-home', 'home', 'Read a little.', 'Every day.', 'ribs'),
    ('02-reader', 'reader', 'Just the page.', 'Nothing in the way.', 'white'),
    ('03-stats', 'stats', 'See the habit.', 'Streaks, goals and trends.', 'white'),
    ('04-library', 'library', 'Your books.', 'ePub and PDF, on your device.', 'white'),
    ('05-appearance', 'appearance', 'Make it yours.', 'Six themes, four typefaces.', 'sepia'),
]
THEMES = {  # background, lead, rest
    'white': ('#fff', '#0a0a0a', '#777'),
    'sepia': ('#e8dfcb', '#2e2218', '#857660'),
    'ribs': (f'#7a2a20 url({RIBS}) left center / cover', '#fff', '#ffffffb3'),
}

def raw(device, name):
    return (SRC / 'raw' / device / f'{name}.png').as_uri()

def device(kind, name, width, style=''):
    # Bezel and corner radius as fractions of the screen width.
    bezel, radius = (0.028, 0.15) if kind == 'iphone' else (0.022, 0.045)
    b, r = width * bezel, width * radius
    island = (f'<i style="position:absolute;left:35.5%;top:{b + width * .03}px;width:29%;'
              f'height:{width * .086}px;border-radius:99px;background:#000"></i>') if kind == 'iphone' else ''
    return (f'<div style="position:absolute;width:{width}px;padding:{b}px;background:#0a0a0a;'
            f'border-radius:{r + b}px;{style}"><img src="{raw(kind, name)}" '
            f'style="display:block;width:100%;border-radius:{r}px">{island}</div>')

def render(path, w, h, body, background):
    path.parent.mkdir(parents=True, exist_ok=True)
    html = (f'<style>@font-face{{font-family:S;src:url({FONT})}}*{{margin:0;padding:0;box-sizing:border-box}}'
            f'body{{width:{w}px;height:{h}px;overflow:hidden;position:relative;background:{background};'
            f'font-family:S;letter-spacing:-.025em;line-height:1.08}}</style><body>{body}</body>')
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / 'p.html'
        page.write_text(html)
        shot = Path(tmp) / 'p.png'
        subprocess.run([CHROME, '--headless', '--hide-scrollbars', '--force-device-scale-factor=1',
                        '--allow-file-access-from-files', '--virtual-time-budget=5000',
                        f'--window-size={w},{h}', f'--screenshot={shot}', page.as_uri()],
                       check=True, capture_output=True)
        # App Store Connect rejects images with an alpha channel.
        subprocess.run(['magick', str(shot), '-alpha', 'off', str(path)], check=True)
    print(path.relative_to(ROOT))

def screenshots():
    for kind, folder, w, h, size, screen, top in (
            ('iphone', 'iphone-6.9', 1320, 2868, 108, 1000, 520),
            ('iphone', 'iphone-6.3', 1206, 2622, 99, 914, 475),
            ('ipad', 'ipad-13', 2064, 2752, 132, 1500, 600)):
        for file, name, lead, rest, theme in SLIDES:
            bg, ink, mute = THEMES[theme]
            body = (f'<h1 style="position:absolute;left:{w * .08}px;top:{size * 1.35}px;font-size:{size}px;'
                    f'font-weight:500;color:{ink}">{lead}<br><span style="color:{mute};font-size:{size * .68}px">{rest}</span></h1>'
                    + device(kind, name, screen, f'left:{(w - screen * (1 + 2 * (.028 if kind == "iphone" else .022))) / 2}px;top:{top}px'))
            render(OUT / folder / f'{file}.png', w, h, body, bg)

def banners():
    bg = THEMES['ribs'][0]
    # Header art: centred, so device crops keep the wordmark.
    for w, h in ((5244, 2950), (3840, 1646)):
        body = (f'<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;'
                f'justify-content:center;color:#fff"><div style="font-size:{h * .24}px;font-weight:600">Prose</div>'
                f'<div style="font-size:{h * .065}px;margin-top:{h * .02}px">Read a little. Every day.</div></div>')
        render(OUT / 'header' / f'header-{w}x{h}.png', w, h, body, bg)
    w, h = 3840, 2560
    body = (f'<h1 style="position:absolute;left:260px;top:620px;font-size:250px;font-weight:500;color:#fff">'
            f'Read a little.<br>Every day.</h1>'
            f'<p style="position:absolute;left:260px;top:1240px;font-size:100px;color:#ffffffcc">'
            f'ePub and PDF reader with goals<br>and streaks. Local first.</p>'
            + device('iphone', 'reader', 820, 'left:1830px;top:520px')
            + device('iphone', 'home', 920, 'left:2680px;top:280px'))
    render(OUT / 'search-results' / f'search-results-{w}x{h}.png', w, h, body, bg)

if __name__ == '__main__':
    screenshots()
    banners()
