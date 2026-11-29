# -*- coding: utf-8 -*-
"""Paternoster app icon. Writes icon-full.svg, icon-foreground.svg, icon-background.svg (1024 x 1024)."""
import math
# Canvas is Android's 108dp adaptive grid: launchers show only the central two thirds (171..853).
CX, CY = 512, 470          # centre of the arch's curve
R = 196                    # arch radius
SX, SY = 512, 516          # star centre
FADE = 790                 # where the arch's legs dissolve
GOLD_HI, GOLD, GOLD_LO, GOLD_DEEP = '#fbeab2', '#e2bd66', '#b88a2c', '#8a6417'

def pt(cx, cy, r, deg):
    a = math.radians(deg); return cx + r * math.cos(a), cy + r * math.sin(a)

def star():
    """Eight points, faceted like a gilt compass rose: each point is a lit half and a shaded half."""
    radii = {0: 166, 90: 130, 180: 206, 270: 130}          # up/down long, left/right shorter
    out = []; ri = 41
    order = [45, 135, 225, 315, 90, 270, 0, 180]            # diagonals first so the main points sit on top
    for k in order:
        deg = k - 90
        r = radii.get(k, 80)
        tip = pt(SX, SY, r, deg); l = pt(SX, SY, ri, deg - 22.5); rr = pt(SX, SY, ri, deg + 22.5)
        lit, shade = ('url(#gLit)', 'url(#gShade)')
        # light falls from the upper left: the facet facing it is the lit one
        nl = math.cos(math.radians(deg - 90 - 135)); nr = math.cos(math.radians(deg + 90 - 135))
        fl, fr = (lit, shade) if nl >= nr else (shade, lit)
        out.append(f'<path d="M{SX},{SY}L{l[0]:.1f},{l[1]:.1f}L{tip[0]:.1f},{tip[1]:.1f}Z" fill="{fl}"/>')
        out.append(f'<path d="M{SX},{SY}L{tip[0]:.1f},{tip[1]:.1f}L{rr[0]:.1f},{rr[1]:.1f}Z" fill="{fr}"/>')
    return '\n'.join(out)

def sparkle(x, y, r, o):
    p = []
    for k in range(8):
        rr = r if k % 2 == 0 else r * .28
        px, py = pt(x, y, rr, k * 45 - 90); p.append(f'{px:.1f},{py:.1f}')
    return f'<path d="M{"L".join(p)}Z" fill="{GOLD}" fill-opacity="{o}"/>'

DEFS = f'''<defs>
  <radialGradient id="gSky" cx="50%" cy="44%" r="75%">
    <stop offset="0" stop-color="#2c47ad"/><stop offset=".45" stop-color="#1b2c78"/><stop offset="1" stop-color="#0a1136"/>
  </radialGradient>
  <radialGradient id="gHalo" cx="{SX}" cy="{SY}" r="300" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ffe9a8" stop-opacity=".55"/><stop offset=".3" stop-color="#e9c46a" stop-opacity=".2"/>
    <stop offset=".7" stop-color="#e9c46a" stop-opacity=".05"/><stop offset="1" stop-color="#e9c46a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gLit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6d6"/><stop offset="1" stop-color="{GOLD}"/></linearGradient>
  <linearGradient id="gShade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{GOLD_LO}"/><stop offset="1" stop-color="{GOLD_DEEP}"/></linearGradient>
  <linearGradient id="gArch" x1="0" y1="{CY - R}" x2="0" y2="{FADE}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="{GOLD_HI}"/><stop offset=".45" stop-color="{GOLD}"/><stop offset=".8" stop-color="{GOLD}" stop-opacity=".55"/><stop offset="1" stop-color="{GOLD}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="gBead" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD_DEEP}"/></radialGradient>
  <linearGradient id="gDoor" x1="0" y1="{CY - R}" x2="0" y2="{FADE}" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#3554c4" stop-opacity=".55"/><stop offset=".6" stop-color="#2a43a3" stop-opacity=".25"/><stop offset="1" stop-color="#2a43a3" stop-opacity="0"/>
  </linearGradient>
</defs>'''

def background():
    sp = [(262, 318, 15, .6), (756, 312, 11, .5), (806, 500, 8, .4), (226, 540, 9, .42), (285, 728, 11, .45),
          (748, 706, 15, .55), (712, 222, 7, .38), (316, 226, 7, .36), (222, 420, 5, .3), (800, 610, 6, .32),
          (120, 180, 12, .4), (910, 150, 10, .35), (90, 800, 9, .3), (930, 860, 12, .35), (500, 80, 8, .3), (540, 950, 8, .3)]
    return '<rect width="1024" height="1024" fill="url(#gSky)"/>\n' + '\n'.join(sparkle(*s) for s in sp)

def foreground():
    arch = f'M{CX - R},{FADE}V{CY}A{R},{R} 0 0 1 {CX + R},{CY}V{FADE}'
    beads = []
    for deg in (195, 225, 255, 285, 315, 345):          # six beads on the curve: the six languages
        x, y = pt(CX, CY, R, deg)
        beads.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="27" fill="#101a4c"/><circle cx="{x:.1f}" cy="{y:.1f}" r="20.5" fill="url(#gBead)"/>')
    return f'''<path d="{arch}Z" fill="url(#gDoor)"/>
<circle cx="{SX}" cy="{SY}" r="300" fill="url(#gHalo)"/>
<path d="{arch}" fill="none" stroke="url(#gArch)" stroke-width="10" stroke-linecap="round"/>
<path d="M{CX - R + 26},{FADE}V{CY}A{R - 26},{R - 26} 0 0 1 {CX + R - 26},{CY}V{FADE}" fill="none" stroke="url(#gArch)" stroke-width="2.5" stroke-opacity=".55"/>
{''.join(beads)}
{star()}
<circle cx="{SX}" cy="{SY}" r="10" fill="#fffbe6"/>'''

def svg(body): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">\n{DEFS}\n{body}\n</svg>\n'
open('icon-full.svg', 'w').write(svg(background() + '\n' + foreground()))
open('icon-background.svg', 'w').write(svg(background()))
open('icon-foreground.svg', 'w').write(svg(foreground()))
