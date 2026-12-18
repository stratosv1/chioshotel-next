#!/usr/bin/env python3
"""Generates the gravitational-field formula sheet (A4) for /mixalis/varytiko.

  python3 scripts/mixalis/varytiko_poster.py

Writes into public/mixalis/:
  varytiko-typologio-A4.svg               page 1: 30 formula cells, 6 bands × 5
  varytiko-typologio-A4-periptoseis.svg   page 2: exercise cases, groups Α–Β
  varytiko-typologio-A4-periptoseis-2.svg page 3: exercise cases, groups Γ–Δ
  varytiko-typologio-A4-periptoseis-3.svg page 4: exercise cases, groups Ε–Η
                                          (the 45 cases Θ1–Θ15, Π1–Π30 come from
                                          components/mixalis/varytiko/typologio-cases.json)
  varytiko-typologio-A4.pdf               all as A4 pages (needs rsvg-convert, pypdf)

Drawing primitives come from ergo_poster.py, so the sheets of the lessons look alike.
"""

from __future__ import annotations

import json
import math
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ergo_poster import FAINT, F_RED, INK, MUTED, U_GREEN, V_BLUE, K_ORANGE, Svg, f  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "public" / "mixalis"

SEA = "#2f6fb0"
LAND = "#4f9a5c"
G_GREEN = "#1f9d55"
U_OR = "#e08a1e"
STAR = "#f2b632"

SECTIONS = [
    ("1. ΝΟΜΟΣ ΤΟΥ NEWTON – ΣΥΝΘΕΣΗ", "#1f8a70", "#e9f6f1"),
    ("2. ΕΝΤΑΣΗ ΤΟΥ ΠΕΔΙΟΥ g", "#1f6fd1", "#eaf2fd"),
    ("3. ΔΥΝΑΜΙΚΟ – ΔΥΝΑΜΙΚΗ ΕΝΕΡΓΕΙΑ – ΕΡΓΟ", "#6a4c93", "#f3edfa"),
    ("4. ΕΚΤΟΞΕΥΣΗ – ΔΙΑΦΥΓΗ – ΕΚΡΗΞΗ", "#c9822f", "#fdf3e6"),
    ("5. ΔΟΡΥΦΟΡΟΙ", "#d9342b", "#fcecea"),
    ("6. ΔΟΡΥΦΟΡΟΙ – ΕΙΔΙΚΕΣ ΠΕΡΙΠΤΩΣΕΙΣ", "#0f7d8c", "#e6f6f8"),
]

CELL_W, CELL_H = 226, 212


# ───────────────────────── shared little drawings ─────────────────────────

def planet(s: Svg, x, y, r, label="Γη"):
    s.circle(x, y, r, SEA, "#1f4f86", 1.2)
    if r > 14:
        s.add(f'<ellipse cx="{f(x - r * 0.3)}" cy="{f(y - r * 0.2)}" rx="{f(r * 0.28)}" ry="{f(r * 0.16)}" fill="{LAND}" opacity="0.85"/>')
        s.add(f'<ellipse cx="{f(x + r * 0.3)}" cy="{f(y + r * 0.28)}" rx="{f(r * 0.2)}" ry="{f(r * 0.12)}" fill="{LAND}" opacity="0.85"/>')
    if label and r > 13:
        s.text(x, y + 4, label, min(11, r * 0.5), "#ffffff")


def orbit(s: Svg, x, y, r, rx=None):
    rx = rx or r
    s.add(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(r)}" fill="none" stroke="#b9bfca" stroke-width="1" stroke-dasharray="3 4"/>')


def mass(s: Svg, x, y, r, label=None, fill="#8fb4e3"):
    s.circle(x, y, r, fill, "#2b3545", 1)
    if label:
        s.text(x, y - r - 5, label, 11, INK, italic=True)


def sat(s: Svg, x, y):
    s.rect(x - 5, y - 4, 10, 8, "#c7ced9", "#2b3545", 0.9, 2)
    s.rect(x - 14, y - 2, 8, 4, "#5b8fd1")
    s.rect(x + 6, y - 2, 8, 4, "#5b8fd1")


def rocket(s: Svg, x, y):
    s.path(f"M {f(x - 5)} {f(y)} L {f(x - 5)} {f(y - 18)} L {f(x)} {f(y - 26)} L {f(x + 5)} {f(y - 18)} L {f(x + 5)} {f(y)} Z", "#2b3545", 1, "#c7ced9")
    s.poly([(x - 4, y), (x + 4, y), (x, y + 9)], "#f28c28")


def formulas(s: Svg, x, y, color, a, b=None, hint=None, size_a=14, size_b=12):
    s.text(x + 113, y + 158, a, size_a, color, italic=True)
    if b:
        s.text(x + 113, y + 177, b, size_b, color, italic=True)
    if hint:
        s.text(x + 113, y + 203, hint, 10, MUTED, bold=False)


def C(i):
    return SECTIONS[i][1]


# ───────────────────────── 1 · Newton ─────────────────────────

def c1(s, x, y):
    mass(s, x + 50, y + 82, 14, "m₁")
    mass(s, x + 176, y + 82, 10, "m₂", "#f0b36a")
    s.arrow(x + 64, y + 82, 34, 0, F_RED, 3, "F", 0, -8)
    s.arrow(x + 166, y + 82, -34, 0, F_RED, 3, "F", 0, -8)
    s.dim(x + 50, x + 176, y + 116, "r")
    formulas(s, x, y, C(0), "F = G·m₁·m₂/r^2", "G = 6,67·10^{−11} N·m^2/kg^2", "Πάντα έλξη · ίσες και αντίθετες.", 14, 11)


def c2(s, x, y):
    for i, (d, lab) in enumerate([(40, "F"), (80, "F/4"), (120, "F/9")]):
        yy = y + 52 + i * 30
        mass(s, x + 30, yy, 7)
        mass(s, x + 30 + d, yy, 7)
        s.text(x + 30 + d / 2, yy - 6, ["r", "2r", "3r"][i], 10, MUTED, italic=True)
        s.text(x + 200, yy + 4, lab, 12, F_RED)
    formulas(s, x, y, C(0), "F'/F = (m'/m)·(r/r')^2", "r × 2 ⇒ F : 4", "Αλλάζει απόσταση: τετράγωνο ανάποδα.", 13, 12)


def c3(s, x, y):
    mass(s, x + 36, y + 84, 20, "M₁")
    mass(s, x + 196, y + 84, 9, "M₂", "#d4cfe0")
    px = x + 36 + 0.72 * 160
    s.circle(px, y + 84, 3.5, INK)
    s.arrow(px - 3, y + 84, -30, 0, G_GREEN, 2.4, "g₁", -4, -9, 10)
    s.arrow(px + 3, y + 84, 30, 0, G_GREEN, 2.4, "g₂", 4, -9, 10)
    s.text(px, y + 108, "g = 0", 11, G_GREEN)
    s.dim(x + 36, px, y + 124, "x")
    formulas(s, x, y, C(0), "GM₁/x^2 = GM₂/(d − x)^2", "Γη–Σελήνη (81:1): x = 0,9·d", "Ανάμεσα, πιο κοντά στο ελαφρύ.", 13, 11.5)


def c4(s, x, y):
    A = (x + 113, y + 44)
    B = (x + 60, y + 130)
    G = (x + 166, y + 130)
    s.poly([A, B, G], "none", stroke=MUTED)
    for P in (A, B, G):
        mass(s, P[0], P[1], 6)
    for P in (B, G):
        dx, dy = P[0] - A[0], P[1] - A[1]
        L = math.hypot(dx, dy)
        s.arrow(A[0], A[1], dx / L * 38, dy / L * 38, F_RED, 2.2)
    s.arrow(A[0], A[1], 0, 62, F_RED, 3.2, "ΣF", 14, 10, 11)
    formulas(s, x, y, C(0), "ΣF = 2F·συν(φ/2)", "ισόπλευρο: F√3 · ορθή γωνία: F√2", "Δυνάμεις και εντάσεις: διανύσματα.", 13, 11.5)


def c5(s, x, y):
    mass(s, x + 70, y + 76, 9, "m₁")
    mass(s, x + 156, y + 76, 14, "m₂")
    s.arrow(x + 70, y + 102, 40, 0, V_BLUE, 2.4, "υ₁", 0, 14, 11)
    s.arrow(x + 156, y + 102, -20, 0, V_BLUE, 2.4, "υ₂", 0, 14, 11)
    s.circle(x + 113, y + 128, 2.5, FAINT)
    formulas(s, x, y, C(0), "0 = m₁υ₁ − m₂υ₂ (ΑΔΟ)", "U_{αρχ} = K₁ + K₂ + U_{τελ}", "Κινούνται και τα δύο: ΑΔΟ + ΑΔΜΕ.", 13, 12)


# ───────────────────────── 2 · ένταση ─────────────────────────

def c6(s, x, y):
    planet(s, x + 70, y + 80, 30)
    s.circle(x + 176, y + 80, 3.5, INK)
    s.arrow(x + 176, y + 80, -34, 0, G_GREEN, 2.8, "g", 0, -8)
    s.dim(x + 70, x + 176, y + 124, "r")
    formulas(s, x, y, C(1), "g = G·M/r^2", "GM = g₀·R^2", "Ένταση = επιτάχυνση: g₀ = 10 m/s².", 14, 12.5)


def c7(s, x, y):
    planet(s, x + 70, y + 112, 26)
    s.line(x + 70, y + 86, x + 70, y + 46, MUTED, 0.9, "3 3")
    s.circle(x + 70, y + 46, 3.5, INK)
    s.arrow(x + 70, y + 50, 0, 14, G_GREEN, 2.2)
    s.text(x + 80, y + 70, "h", 11, MUTED, "start", italic=True)
    s.text(x + 160, y + 62, "h = R ⇒ g₀/4", 11.5, G_GREEN)
    s.text(x + 160, y + 84, "h = 3R ⇒ g₀/16", 11.5, G_GREEN)
    formulas(s, x, y, C(1), "g = g₀·(R/(R + h))^2", "r = R + h", "Πρώτα βρες το r, μετά το h.", 13, 12)


def c8(s, x, y):
    s.circle(x + 80, y + 88, 46, "#f6d48a", "#c9822f", 1.4)
    s.circle(x + 80, y + 88, 26, "none", "#c9822f", 1)
    s.line(x + 80, y + 42, x + 80, y + 62, INK, 1)
    s.text(x + 88, y + 56, "d", 10.5, INK, "start", italic=True)
    s.circle(x + 80, y + 62, 3, INK)
    s.text(x + 170, y + 70, "κέντρο: g = 0", 11, G_GREEN)
    s.text(x + 170, y + 92, "επιφάνεια: g₀", 11, G_GREEN)
    formulas(s, x, y, C(1), "g = g₀·(1 − d/R)", "μέσα: g ∝ r", "Ομογενής Γη · Καρατζίκος, όχι σχολικό.", 14, 12)


def c9(s, x, y):
    planet(s, x + 60, y + 84, 22, "")
    s.circle(x + 160, y + 84, 36, "#e9b36b", "#a0662a", 1.2)
    s.text(x + 60, y + 124, "Γη", 10.5, INK)
    s.text(x + 160, y + 136, "Πλανήτης", 10.5, INK)
    formulas(s, x, y, C(1), "g_Π/g₀ = (M_Π/M_Γ)·(R_Γ/R_Π)^2", "ίδια πυκνότητα: g ∝ R", "Βάρος w = m·g · η m μένει ίδια.", 12, 12)


def c10(s, x, y):
    planet(s, x + 80, y + 86, 38)
    s.line(x + 80, y + 86, x + 118, y + 86, "#ffffff", 1.2)
    s.text(x + 99, y + 80, "R", 10, "#ffffff", italic=True)
    s.text(x + 176, y + 70, "V = (4/3)πR^3", 11, INK, bold=False)
    s.text(x + 176, y + 92, "ρ = M/V", 11, INK, bold=False)
    formulas(s, x, y, C(1), "M = g₀R^2/G", "ρ = 3g₀/(4πGR)", "Από το g βρίσκω μάζα και πυκνότητα.", 13.5, 12.5)


# ───────────────────────── 3 · δυναμικό ─────────────────────────

def well(s, x, y, x0, x1, top, depth):
    pts = []
    for i in range(41):
        xx = x0 + (x1 - x0) * i / 40
        r = 1 + 5 * i / 40
        pts.append(f"{f(xx)},{f(top + depth / r)}")
    s.add(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{U_OR}" stroke-width="2"/>')
    s.line(x0, top, x1 + 6, top, INK, 1)


def c11(s, x, y):
    well(s, x, y, x + 24, x + 200, y + 44, 80)
    s.text(x + 204, y + 40, "0", 10, MUTED)
    s.text(x + 30, y + 136, "V = −g₀R", 10.5, U_OR)
    s.text(x + 150, y + 64, "r → ∞: V → 0", 10, MUTED, bold=False)
    formulas(s, x, y, C(2), "V = −GM/r · U = −GMm/r", "στην επιφάνεια: V = −g₀R", "Πάντα αρνητικά · 0 στο άπειρο.", 13, 12)


def c12(s, x, y):
    mass(s, x + 30, y + 90, 12, "M₁")
    mass(s, x + 196, y + 90, 12, "M₂")
    s.circle(x + 113, y + 90, 3.5, INK)
    s.arrow(x + 111, y + 90, -26, 0, G_GREEN, 2.2)
    s.arrow(x + 115, y + 90, 26, 0, G_GREEN, 2.2)
    s.rect(x + 92, y + 108, 14, 22, U_OR, opacity=0.75)
    s.rect(x + 120, y + 108, 14, 22, U_OR, opacity=0.75)
    s.text(x + 113, y + 60, "Σ", 12, INK)
    formulas(s, x, y, C(2), "V = V₁ + V₂ (αριθμοί)", "g = g₁ + g₂ (διανύσματα)", "Δυναμικά προστίθενται με πρόσημο.", 13, 12.5)


def c13(s, x, y):
    P = [(x + 60, y + 44), (x + 166, y + 44), (x + 166, y + 128), (x + 60, y + 128)]
    for a, b in [(0, 1), (1, 2), (2, 3), (3, 0)]:
        s.line(*P[a], *P[b], U_OR, 2)
    for a, b in [(0, 2), (1, 3)]:
        s.line(*P[a], *P[b], U_OR, 1.4, "4 3")
    for p in P:
        mass(s, p[0], p[1], 6)
    formulas(s, x, y, C(2), "U = Σ (−G·mᵢmⱼ/rᵢⱼ)", "n μάζες: n(n − 1)/2 ζευγάρια", "Τετράγωνο: 4 πλευρές + 2 διαγώνιοι.", 13, 11.5)


def c14(s, x, y):
    planet(s, x + 50, y + 92, 30)
    s.circle(x + 110, y + 74, 3.5, INK)
    s.circle(x + 196, y + 54, 3.5, INK)
    s.text(x + 110, y + 66, "A", 11, INK)
    s.text(x + 196, y + 46, "B", 11, INK)
    s.path(f"M {f(x + 112)} {f(y + 74)} Q {f(x + 150)} {f(y + 100)} {f(x + 194)} {f(y + 56)}", V_BLUE, 1.6, dash="4 3")
    s.text(x + 160, y + 118, "όποια διαδρομή", 10, MUTED, bold=False)
    formulas(s, x, y, C(2), "W_{A→B} = m·(V_A − V_B)", "= U_A − U_B = −ΔU", "Μεγάλα ύψη: ΟΧΙ m·g·h.", 13, 12.5)


def c15(s, x, y):
    planet(s, x + 64, y + 118, 24, "")
    s.line(x + 20, y + 58, x + 140, y + 58, FAINT, 0.9, "3 3")
    s.text(x + 144, y + 62, "h = R", 10, MUTED, "start", italic=True)
    rocket(s, x + 120, y + 100)
    s.arrow(x + 134, y + 94, 0, -26, F_RED, 2.4, "F", 9, 0, 11)
    formulas(s, x, y, C(2), "ΔK = W_F + (U_A − U_B)", "σταθερή F: W_F = F·h", "Ως h = R: W_w = −m·g₀R/2.", 13, 12)


# ───────────────────────── 4 · εκτόξευση ─────────────────────────

def c16(s, x, y):
    planet(s, x + 64, y + 118, 24, "")
    s.line(x + 24, y + 50, x + 150, y + 50, V_BLUE, 1, "3 3")
    s.text(x + 154, y + 54, "υ = 0", 10.5, V_BLUE, "start")
    s.circle(x + 100, y + 96, 4, INK)
    s.arrow(x + 100, y + 92, 0, -32, V_BLUE, 2.4, "υ₀", 10, 6, 11)
    formulas(s, x, y, C(3), "½υ₀^2 − GM/R = −GM/r", "h_{max} = r − R", "ΑΔΜΕ ως το ψηλότερο σημείο.", 13, 12.5)


def c17(s, x, y):
    planet(s, x + 64, y + 118, 24, "")
    s.circle(x + 120, y + 46, 4, INK)
    s.line(x + 120, y + 52, x + 120, y + 100, FAINT, 1, "3 3")
    s.arrow(x + 120, y + 100, 0, 18, V_BLUE, 2.4, "υ", 10, 0, 11)
    s.text(x + 130, y + 46, "r₀", 10.5, INK, "start", italic=True)
    formulas(s, x, y, C(3), "½υ^2 = GM·(1/R − 1/r₀)", "από το άπειρο: 1/r₀ = 0", "Ύψος 3R ⇒ r₀ = 4R.", 13, 12)


def c18(s, x, y):
    planet(s, x + 60, y + 100, 40)
    s.path(f"M {f(x + 96)} {f(y + 84)} Q {f(x + 150)} {f(y + 60)} {f(x + 206)} {f(y + 40)}", F_RED, 1.6, dash="5 3")
    rocket(s, x + 180, y + 62)
    formulas(s, x, y, C(3), "υ_δ = √(2GM/R) = √(2g₀R)", "από ύψος: υ_δ = √(2GM/r)", "Γη ≈ 11,2 km/s · δεν εξαρτάται από m.", 13, 12)


def c19(s, x, y):
    rows = [("E < 0", "ξαναπέφτει", F_RED), ("E = 0", "φεύγει οριακά", K_ORANGE), ("E > 0", "φεύγει με υ_∞", U_GREEN)]
    for i, (a, b, col) in enumerate(rows):
        yy = y + 58 + i * 28
        s.text(x + 22, yy, a, 12.5, col, "start")
        s.text(x + 96, yy, b, 11.5, INK, "start", bold=False)
    formulas(s, x, y, C(3), "E = ½mυ^2 − GMm/r", "υ_∞^2 = υ₀^2 − υ_δ^2", "Πρώτα το πρόσημο της E.", 13, 12.5)


def c20(s, x, y):
    s.add(f'<circle cx="{f(x + 113)}" cy="{f(y + 84)}" r="14" fill="#f6c453" opacity="0.6"/>')
    mass(s, x + 113, y + 84, 7, None, "#c7ced9")
    s.arrow(x + 104, y + 84, -60, 0, V_BLUE, 2.4, "υ₁", 0, -8, 11)
    s.arrow(x + 122, y + 84, 72, 0, V_BLUE, 2.4, "υ₂", 0, -8, 11)
    s.text(x + 113, y + 122, "πριν: m·υ", 11, INK, bold=False)
    formulas(s, x, y, C(3), "m·υ = −m₁υ₁ + m₂υ₂", "E_{έκρ} = K_{μετά} − K_{πριν}", "Η θέση δεν αλλάζει: ΔU = 0.", 13, 12)


# ───────────────────────── 5 · δορυφόροι ─────────────────────────

def sat_scene(s, x, y, r=52, ang=-50, v=True, Rp=20):
    cx, cy = x + 82, y + 88
    orbit(s, cx, cy, r)
    planet(s, cx, cy, Rp, "")
    a = math.radians(ang)
    sx, sy = cx + r * math.cos(a), cy + r * math.sin(a)
    sat(s, sx, sy)
    if v:
        s.arrow(sx, sy, -math.sin(a) * 28, math.cos(a) * 28, V_BLUE, 2.2, "υ", 8, 0, 11)
    return cx, cy, sx, sy


def c21(s, x, y):
    cx, cy, sx, sy = sat_scene(s, x, y)
    s.arrow(sx, sy, (cx - sx) * 0.4, (cy - sy) * 0.4, F_RED, 2.2)
    formulas(s, x, y, C(4), "υ = √(GM/r)", "T = 2πr/υ = 2π·√(r^3/GM)", "Βάρος = κεντρομόλος · ίδια r ⇒ ίδια υ.", 14, 12)


def c22(s, x, y):
    cx, cy = x + 82, y + 88
    orbit(s, cx, cy, 24)
    orbit(s, cx, cy, 58)
    planet(s, cx, cy, 12, "")
    sat(s, cx + 24, cy)
    sat(s, cx, cy - 58)
    s.text(x + 186, y + 72, "r × 4", 12, INK)
    s.text(x + 186, y + 94, "T × 8", 12, F_RED)
    formulas(s, x, y, C(4), "T₁^2/r₁^3 = T₂^2/r₂^3", "(3ος Kepler)", "Ίδιο κεντρικό σώμα.", 14, 12)


def c23(s, x, y):
    for i, (lab, h, col) in enumerate([("K", 26, U_GREEN), ("U", -52, U_OR), ("E", -26, F_RED)]):
        bx = x + 40 + i * 54
        y0 = y + 86
        if h > 0:
            s.rect(bx, y0 - h, 30, h, col, opacity=0.85)
        else:
            s.rect(bx, y0, 30, -h, col, opacity=0.85)
        s.text(bx + 15, y0 + (14 if h > 0 else -6), lab, 11, col)
    s.line(x + 30, y + 86, x + 200, y + 86, INK, 1)
    formulas(s, x, y, C(4), "K = GMm/2r · U = −2K", "E = −K = −GMm/2r", "E < 0: ο δορυφόρος είναι «δεμένος».", 13, 13)


def c24(s, x, y):
    cx, cy = x + 82, y + 88
    orbit(s, cx, cy, 56)
    orbit(s, cx, cy, 34)
    planet(s, cx, cy, 16, "")
    pts = []
    for i in range(60):
        t = i / 59
        r = 56 - 22 * t
        a = -math.pi / 2 + t * 5.5
        pts.append(f"{f(cx + r * math.cos(a))},{f(cy + r * math.sin(a))}")
    s.add(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{V_BLUE}" stroke-width="1.2" opacity="0.7"/>')
    s.text(x + 180, y + 70, "υ ↑", 12, V_BLUE)
    s.text(x + 180, y + 92, "E ↓", 12, F_RED)
    formulas(s, x, y, C(4), "W = E₂ − E₁", "χαμηλότερα: υ ↑ αλλά E ↓", "Τριβή: η K ΑΥΞΑΝΕΤΑΙ.", 14, 12)


def c25(s, x, y):
    cx, cy = x + 82, y + 88
    orbit(s, cx, cy, 46)
    planet(s, cx, cy, 18, "")
    sat(s, cx, cy - 46)
    s.arrow(cx, cy - 46, 30, 0, V_BLUE, 2.2, "υ", 0, -8, 11)
    sat(s, cx, cy + 46)
    s.arrow(cx, cy + 46, -30, 0, V_BLUE, 2.2, "−υ", 0, -8, 11)
    s.text(x + 186, y + 84, "T/2", 12, INK)
    formulas(s, x, y, C(4), "|Δp| = 2mυ (μισός γύρος)", "ολόκληρος γύρος: Δp = 0", "Η ορμή είναι διάνυσμα.", 13, 12)


# ───────────────────────── 6 · ειδικές ─────────────────────────

def c26(s, x, y):
    cx, cy = x + 82, y + 88
    orbit(s, cx, cy, 56)
    planet(s, cx, cy, 20, "")
    s.circle(cx, cy - 20, 3, "#f6c453", "#8a5a00")
    s.line(cx, cy - 20, cx, cy - 56, FAINT, 1, "3 3")
    sat(s, cx, cy - 56)
    s.text(x + 180, y + 72, "T = 24 h", 11.5, INK)
    s.text(x + 178, y + 94, "h ≈ 36.000 km", 10, F_RED)
    formulas(s, x, y, C(5), "r^3 = GM·T^2/4π^2", "μένει πάντα πάνω από το ίδιο σημείο", "Ισημερινός · ίδια φορά με τη Γη.", 13, 10.5)


def c27(s, x, y):
    cx, cy = x + 82, y + 88
    orbit(s, cx, cy, 26)
    orbit(s, cx, cy, 56)
    planet(s, cx, cy, 12, "")
    sat(s, cx + 26 * math.cos(-1.2), cy + 26 * math.sin(-1.2))
    sat(s, cx + 56 * math.cos(-0.6), cy + 56 * math.sin(-0.6))
    s.text(x + 186, y + 72, "κερδίζει", 11, INK, bold=False)
    s.text(x + 186, y + 92, "1 γύρο", 12, F_RED)
    formulas(s, x, y, C(5), "1/t = 1/T₁ − 1/T₂", "αντίθετες φορές: 1/T₁ + 1/T₂", "Δορυφόρος–παρατηρητής: T₂ = 24 h.", 13, 11.5)


def c28(s, x, y):
    s.rect(x + 22, y + 40, 182, 100, "#eef1f6", "#b9c1cf", 1, 12)
    s.rect(x + 40, y + 108, 146, 6, "#c8a27a")
    s.block(x + 80, y + 86, 26, 22, label="m")
    s.arrow(x + 106, y + 97, 30, 0, V_BLUE, 2, "υ₀", 0, -8, 10.5)
    s.text(x + 113, y + 130, "N = 0 · T = 0", 11, F_RED)
    formulas(s, x, y, C(5), "w = m·g ≠ 0, αλλά N = 0", "ζυγαριά 0 · τριβή 0", "Όλα «πέφτουν» μαζί με την ίδια g.", 12.5, 12)


def c29(s, x, y):
    cx, cy = x + 100, y + 88
    orbit(s, cx, cy, 36, 76)
    s.circle(cx - 46, cy, 9, STAR, "#c98a12", 1)
    s.circle(cx - 76, cy, 4, SEA)
    s.circle(cx + 76, cy, 4, SEA)
    s.text(cx - 76, cy + 18, "Π", 10.5, INK)
    s.text(cx + 76, cy + 18, "Α", 10.5, INK)
    s.arrow(cx - 76, cy, 0, -26, V_BLUE, 2.2)
    s.arrow(cx + 76, cy, 0, 12, V_BLUE, 2.2)
    formulas(s, x, y, C(5), "½υ_Π^2 − GM/r_Π = ½υ_Α^2 − GM/r_Α", "κοντά: πιο γρήγορα", "Π: περιήλιο (κοντά) · Α: αφήλιο.", 11.5, 12)


def c30(s, x, y):
    cx, cy = x + 92, y + 88
    orbit(s, cx, cy, 52)
    orbit(s, cx, cy, 18)
    s.circle(cx - 52, cy, 7, STAR, "#c98a12", 1)
    s.circle(cx + 18, cy, 12, "#f08c3a", "#b25e17", 1)
    s.circle(cx, cy, 2.5, MUTED)
    s.line(cx - 52, cy, cx + 18, cy, FAINT, 1, "2 2")
    s.text(x + 190, y + 72, "ίδια T", 11.5, INK)
    s.text(x + 190, y + 94, "d = r₁ + r₂", 11, INK, bold=False)
    formulas(s, x, y, C(5), "m₁·r₁ = m₂·r₂", "G·m₁m₂/d^2 = m₁·ω^2·r₁", "Στη δύναμη d, στον κύκλο r₁.", 14, 12)


CELLS = [
    ("Πόσο έλκονται δύο μάζες;", c1), ("Αλλάζω m ή r: πόσο αλλάζει η F;", c2), ("Πού μηδενίζεται η ένταση ανάμεσα σε δύο μάζες;", c3),
    ("Συνολική δύναμη από πολλές μάζες", c4), ("Δύο σώματα αφήνονται και πλησιάζουν", c5),
    ("Πόση είναι η ένταση στην επιφάνεια;", c6), ("Πόση είναι η ένταση σε ύψος h;", c7), ("Ένταση μέσα στη Γη, σε βάθος d", c8),
    ("Ένταση σε άλλον πλανήτη", c9), ("Βρίσκω μάζα και πυκνότητα από το g₀", c10),
    ("Δυναμικό και δυναμική ενέργεια στο r", c11), ("Δυναμικό από δύο ή περισσότερες μάζες", c12), ("Ενέργεια συστήματος πολλών μαζών", c13),
    ("Έργο του βάρους από το Α στο Β", c14), ("Μηχανή σπρώχνει + βαρύτητα (ΘΜΚΕ)", c15),
    ("Πετάω σώμα πάνω: ως πού φτάνει;", c16), ("Πέφτει από ψηλά: με τι ταχύτητα φτάνει;", c17), ("Πόση ταχύτητα θέλει για να ξεφύγει;", c18),
    ("Με δοσμένη ταχύτητα: ξεφεύγει ή όχι;", c19), ("Έκρηξη ή κρούση στο πεδίο (ΑΔΟ)", c20),
    ("Δορυφόρος σε κύκλο: ταχύτητα και περίοδος", c21), ("Kepler: σύγκριση περιόδων", c22),
    ("Κινητική, δυναμική, ολική ενέργεια δορυφόρου", c23), ("Αλλάζω τροχιά: πόση ενέργεια θέλει;", c24), ("Αλλαγή ορμής σε μισό γύρο", c25),
    ("Γεωστατικός δορυφόρος", c26), ("Πότε ξανασυναντιούνται δύο δορυφόροι;", c27), ("Γιατί αιωρούνται τα σώματα στον δορυφόρο;", c28),
    ("Ελλειπτική τροχιά: πού πάει πιο γρήγορα;", c29), ("Δύο αστέρια γύρω από κοινό κέντρο", c30),
]


def cell(s: Svg, n: int, x: float, y: float, color: str):
    title, draw = CELLS[n - 1]
    s.rect(x, y, CELL_W, CELL_H, "#ffffff", "#d6dae1", 1, 7)
    s.circle(x + 15, y + 15, 10, color)
    s.text(x + 15, y + 19.5, str(n), 11.5 if n > 9 else 12, "#ffffff")
    lines = wrap_text(title, 25)
    if len(lines) == 1:
        s.text(x + 30, y + 20, title, 12.5, INK, "start")
    else:
        s.text(x + 30, y + 15, lines[0], 11.5, INK, "start")
        s.text(x + 30, y + 29, " ".join(lines[1:]), 11.5, INK, "start")
    draw(s, x, y)


def a4_poster() -> tuple[str, int, int]:
    W = 14 * 2 + 6 * 2 + CELL_W * 5 + 6 * 4
    s = Svg()
    s.text(W / 2, 48, "ΒΑΡΥΤΙΚΟ ΠΕΔΙΟ · ΤΥΠΟΛΟΓΙΟ · 1. ΟΙ ΤΥΠΟΙ", 34, "#14306b", bold=True)
    s.text(W / 2, 76, "30 τύποι με σχήμα • στη 2η σελίδα οι 45 περιπτώσεις ασκήσεων • Φυσική Προσανατολισμού Β΄ Λυκείου • g₀ = 10 m/s^2 • R = 6400 km", 16, "#1e5fb4")
    s.text(W / 2, 96, "σχήμα → ποιος νόμος (Newton, ΑΔΜΕ, ΑΔΟ, κεντρομόλος) → πρώτα το r από το κέντρο → μετά οι αριθμοί", 12.5, MUTED, bold=False)
    top = 108
    band_h = 32 + CELL_H + 8
    for i, (title, color, bg) in enumerate(SECTIONS):
        y0 = top + i * (band_h + 6)
        s.rect(14, y0, W - 28, band_h, bg, color, 1.5, 10)
        s.rect(14, y0, W - 28, 28, color, rx=10)
        s.rect(14, y0 + 18, W - 28, 10, color)
        s.text(26, y0 + 20, title, 14, "#ffffff", "start")
        for col in range(5):
            n = i * 5 + col + 1
            cell(s, n, 20 + col * (CELL_W + 6), y0 + 32, color)
    y = top + 6 * (band_h + 6)
    s.text(W / 2, y + 18, "G = 6,67·10^{−11} N·m^2/kg^2 • GM = g₀R^2 • r = R + h • g: N/kg = m/s^2 • V: J/kg • U, K, E: J • υ_δ(Γη) ≈ 11,2 km/s", 11.5, MUTED, bold=False)
    s.text(W / 2, y + 38, "Δεν ισχύει m·g·h σε μεγάλα ύψη: πάντα U = −GMm/r. Δυναμικά: αριθμοί που προστίθενται. Εντάσεις και δυνάμεις: διανύσματα.", 11.5, INK)
    H = y + 52
    return wrap(s, W, H), W, H


CASES_JSON = Path(__file__).resolve().parents[2] / "components" / "mixalis" / "varytiko" / "typologio-cases.json"


def wrap_text(text: str, max_chars: int) -> list[str]:
    """Greedy word wrap by character count (the cards use one font size per line kind)."""
    lines, cur = [], ""
    for word in text.split():
        if cur and len(cur) + 1 + len(word.replace("_{", "").replace("}", "").replace("_", "")) > max_chars:
            lines.append(cur)
            cur = word
        else:
            cur = f"{cur} {word}" if cur else word
    if cur:
        lines.append(cur)
    return lines


def cases_poster(groups: list[dict], page: str) -> tuple[str, int, int]:
    """Pages 2–3: the 44 exercise cases, each with a clear title, the method and the key formula."""
    cols, gap = 3, 10
    W = 14 * 2 + 6 * 2 + CELL_W * 5 + 6 * 4
    cw = (W - 28 - 12 - gap * (cols - 1)) / cols
    s = Svg()
    s.text(W / 2, 46, f"ΒΑΡΥΤΙΚΟ ΠΕΔΙΟ · ΤΥΠΟΛΟΓΙΟ · 2. ΟΙ 45 ΠΕΡΙΠΤΩΣΕΙΣ ΑΣΚΗΣΕΩΝ ({page})", 26, "#14306b", bold=True)
    s.text(W / 2, 72, "Βρες την ομάδα που μοιάζει με την άσκησή σου · ο τίτλος λέει τι συμβαίνει · «Πώς» = ο τρόπος · «Και για» = ασκήσεις που λύνονται ίδια · στο χρωματιστό ο βασικός τύπος", 13, "#1e5fb4")
    s.text(W / 2, 91, "Θ = άσκηση θεωρίας (βήμα 3) • Π = πρόβλημα (βήμα 4) • κάθε περίπτωση έχει λύση με κίνηση στη σελίδα /mixalis/varytiko", 11.5, MUTED, bold=False)
    y = 104
    for g in groups:
        color, bg = g["color"], g["bg"]
        cards = []
        for c in g["cases"]:
            t_lines = wrap_text(c["title"], int((cw - 24) / 8.4))
            h_lines = wrap_text("Πώς: " + c["how"], int((cw - 22) / 6.5))
            if c.get("also"):
                h_lines += wrap_text("Και για: " + c["also"], int((cw - 22) / 6.5))
            f_lines = wrap_text(c["f"], int((cw - 24) / 8.0))
            h = 30 + 18 * len(t_lines) + 4 + 15 * len(h_lines) + 6 + 19 * len(f_lines) + 12
            cards.append((c, t_lines, h_lines, f_lines, h))
        rows = [cards[i : i + cols] for i in range(0, len(cards), cols)]
        row_h = [max(cd[4] for cd in r) for r in rows]
        band_h = 30 + sum(row_h) + gap * (len(rows) - 1) + 8
        s.rect(14, y, W - 28, band_h, bg, color, 1.5, 10)
        s.rect(14, y, W - 28, 26, color, rx=10)
        s.rect(14, y + 16, W - 28, 10, color)
        s.text(26, y + 18.5, f'{g["title"]}  ({len(g["cases"])})', 13.5, "#ffffff", "start")
        yy = y + 30
        for r, rh in zip(rows, row_h):
            for k, (c, t_lines, h_lines, f_lines, _h) in enumerate(r):
                x = 20 + k * (cw + gap)
                s.rect(x, yy, cw, rh, "#ffffff", "#d6dae1", 1, 7)
                bw = 34 if len(c["id"]) > 2 else 28
                s.rect(x + 8, yy + 8, bw, 20, color, rx=10)
                s.text(x + 8 + bw / 2, yy + 22.5, c["id"], 12, "#ffffff")
                ty = yy + 21
                ty += 20
                for line in t_lines:
                    s.text(x + 12, ty, line, 13.5, INK, "start")
                    ty += 18
                ty += 2
                for i, line in enumerate(h_lines):
                    s.text(x + 12, ty, line, 11.5, MUTED, "start", bold=False)
                    ty += 15
                fy = ty + 2
                s.rect(x + 8, fy - 2, cw - 16, 19 * len(f_lines) + 7, bg, rx=6)
                for line in f_lines:
                    s.text(x + cw / 2, fy + 14, line, 13.5, INK, italic=True)
                    fy += 19
            yy += rh + gap
        y += band_h + 6
    s.text(W / 2, y + 16, "GM = g₀R^2 • r = R + h (από το κέντρο) • δυναμικά: αριθμοί που προστίθενται • εντάσεις και δυνάμεις: διανύσματα • m·g·h μόνο κοντά στο έδαφος", 11.5, MUTED, bold=False)
    H = int(y + 30)
    return wrap(s, W, H), W, H


def wrap(s: Svg, W: int, H: int) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" '
        f"font-family=\"Inter, 'Segoe UI', Roboto, Arial, sans-serif\">\n"
        f'<rect width="{W}" height="{H}" fill="#fbfaf7"/>\n' + "\n".join(p for p in s.parts if p) + "\n</svg>\n"
    )


def pdf_page(svg_path: Path, w: int, h: int, out: Path) -> None:
    # A4 portrait 595 × 842 pt, the drawing scaled to fit and centred.
    pw, ph = 595.28, 841.89
    scale = min(pw / w, ph / h)
    subprocess.run(
        ["rsvg-convert", "-f", "pdf", "--page-width", f"{pw}pt", "--page-height", f"{ph}pt",
         "--left", f"{(pw - w * scale) / 2:.2f}pt", "--top", f"{(ph - h * scale) / 2:.2f}pt",
         "--width", f"{w * scale:.2f}pt", "--height", f"{h * scale:.2f}pt",
         "-o", str(out), str(svg_path)],
        check=True,
    )


if __name__ == "__main__":
    import tempfile

    svg, w, h = a4_poster()
    svg_path = OUT / "varytiko-typologio-A4.svg"
    svg_path.write_text(svg, encoding="utf-8")
    print("a4 page 1", w, h, round(h / w, 3))
    groups = json.loads(CASES_JSON.read_text(encoding="utf-8"))["groups"]
    halves = [
        (groups[:2], "Α–Β", "varytiko-typologio-A4-periptoseis.svg"),
        (groups[2:4], "Γ–Δ", "varytiko-typologio-A4-periptoseis-2.svg"),
        (groups[4:], "Ε–Η", "varytiko-typologio-A4-periptoseis-3.svg"),
    ]
    pages = [(svg_path, w, h)]
    for part, label, name in halves:
        svg2, w2, h2 = cases_poster(part, label)
        path2 = OUT / name
        path2.write_text(svg2, encoding="utf-8")
        print("a4 cases", label, w2, h2, round(h2 / w2, 3))
        pages.append((path2, w2, h2))
    with tempfile.TemporaryDirectory() as tmp:
        from pypdf import PdfWriter

        writer = PdfWriter()
        for i, (pth, pw_, ph_) in enumerate(pages):
            out = Path(tmp) / f"{i}.pdf"
            pdf_page(pth, pw_, ph_, out)
            writer.append(str(out))
        with open(OUT / "varytiko-typologio-A4.pdf", "wb") as fh:
            writer.write(fh)
    print(f"pdf written ({len(pages)} pages)")
