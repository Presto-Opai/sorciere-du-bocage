# -*- coding: utf-8 -*-
"""Génère js/geo.js : la carte en tuiles du Bocage aux Sorts d'après OpenStreetMap."""
import json, math, random, os, heapq
from collections import deque
import numpy as np
from matplotlib.path import Path as MPath
from scipy.spatial import Voronoi

random.seed(1832); np.random.seed(1832)
HERE = os.path.dirname(os.path.abspath(__file__))  # game_osm.json doit être à côté de ce script
OUT = os.path.join(r"C:\Users\arthu\Documents\Arthur\Idées fantasy du bocage\Le Bocage aux Sorts - jeu", "js", "geo.js")

LAT0, LAT1, LON0, LON1 = 48.688, 48.848, -0.545, -0.345
COS = math.cos(math.radians((LAT0 + LAT1) / 2))
TILE_M = 110
K = 111200 / TILE_M
W = int(round((LON1 - LON0) * COS * K))
H = int(round((LAT1 - LAT0) * K))
print("grid", W, H)

def P(lat, lon):
    return ((lon - LON0) * COS * K, (LAT1 - lat) * K)

def cell(lat, lon):
    x, y = P(lat, lon)
    return int(x), int(y)

def inb(x, y):
    return 0 <= x < W and 0 <= y < H

osm = json.load(open(os.path.join(HERE, "game_osm.json"), encoding="utf-8"))["elements"]

g = np.full((H, W), ".", dtype="<U1")
rnd = np.random.rand(H, W)
g[rnd < 0.16] = ","
g[rnd > 0.975] = "*"

# ---------------------------------------------------------------- helpers
def stitch(segs):
    segs = [list(s) for s in segs]
    rings = []
    while segs:
        ring = segs.pop(0)
        grown = True
        while ring[0] != ring[-1] and grown:
            grown = False
            for i, s in enumerate(segs):
                if s[0] == ring[-1]: ring += s[1:]
                elif s[-1] == ring[-1]: ring += s[::-1][1:]
                elif s[-1] == ring[0]: ring = s + ring[1:]
                elif s[0] == ring[0]: ring = s[::-1] + ring[1:]
                else: continue
                segs.pop(i); grown = True; break
        rings.append(ring)
    return rings

def rings_of(e):
    if e["type"] == "way":
        return [[(p["lat"], p["lon"]) for p in e["geometry"]]]
    return stitch([[(p["lat"], p["lon"]) for p in m["geometry"]]
                   for m in e.get("members", []) if m.get("role") == "outer" and m.get("geometry")])

YY, XX = np.mgrid[0:H, 0:W]
CENTERS = np.c_[XX.ravel() + 0.5, YY.ravel() + 0.5]

def poly_mask(rings):
    m = np.zeros(H * W, bool)
    for r in rings:
        if len(r) < 4: continue
        pts = [P(a, b) for a, b in r]
        xs, ys = zip(*pts)
        x0, x1 = max(0, int(min(xs)) - 1), min(W, int(max(xs)) + 2)
        y0, y1 = max(0, int(min(ys)) - 1), min(H, int(max(ys)) + 2)
        if x0 >= x1 or y0 >= y1: continue
        sub = (CENTERS[:, 0] >= x0) & (CENTERS[:, 0] < x1) & (CENTERS[:, 1] >= y0) & (CENTERS[:, 1] < y1)
        idx = np.where(sub)[0]
        m[idx[MPath(pts).contains_points(CENTERS[idx])]] = True
    return m.reshape(H, W)

def line_cells(pts):
    """4-connected raster of a polyline given in tile coords"""
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = max(1, int(math.hypot(x1 - x0, y1 - y0) * 4))
        for i in range(L + 1):
            t = i / L
            c = (int(x0 + (x1 - x0) * t), int(y0 + (y1 - y0) * t))
            if out and c == out[-1]: continue
            if out and abs(c[0] - out[-1][0]) == 1 and abs(c[1] - out[-1][1]) == 1:
                out.append((c[0], out[-1][1]))
            out.append(c)
    return [c for c in out if inb(*c)]

def way_px(e):
    return [P(p["lat"], p["lon"]) for p in e["geometry"]]

T = lambda e: e.get("tags", {})

# ---------------------------------------------------------------- landuse
for e in osm:
    t = T(e)
    if t.get("landuse") == "farmland":
        m = poly_mask(rings_of(e)); g[m & (rnd < 0.55)] = "w"
for e in osm:
    t = T(e)
    if t.get("landuse") == "meadow":
        m = poly_mask(rings_of(e)); g[m & (rnd < 0.45)] = ","
for e in osm:
    if T(e).get("landuse") == "orchard":
        m = poly_mask(rings_of(e)); g[m] = "o"

forest = np.zeros((H, W), bool)
for e in osm:
    t = T(e)
    if t.get("landuse") == "forest" or t.get("natural") == "wood":
        forest |= poly_mask(rings_of(e))
edge = forest & ~(np.roll(forest, 1, 0) & np.roll(forest, -1, 0) & np.roll(forest, 1, 1) & np.roll(forest, -1, 1))
g[forest] = "T"
g[edge] = "t"
r2 = np.random.rand(H, W)
g[forest & ~edge & (r2 < 0.12)] = "t"
g[forest & ~edge & (r2 > 0.96)] = ","

for e in osm:
    if T(e).get("natural") == "scrub":
        m = poly_mask(rings_of(e)); g[m & (r2 < 0.4)] = "h"

marsh = np.zeros((H, W), bool)
for e in osm:
    if T(e).get("natural") == "wetland":
        marsh |= poly_mask(rings_of(e))
g[marsh] = "m"
g[marsh & (r2 < 0.18)] = "~"

# ---------------------------------------------------------------- bocage hedges
# synthetic field network (Voronoi) on open land, with gates
pts = np.c_[np.random.uniform(-10, W + 10, int(W * H / 60)), np.random.uniform(-10, H + 10, int(W * H / 60))]
vor = Voronoi(pts)
open_land = set(".,*w")
for a, b in vor.ridge_vertices:
    if a < 0 or b < 0: continue
    cells = line_cells([tuple(vor.vertices[a]), tuple(vor.vertices[b])])
    if len(cells) < 2: continue
    gate = random.randrange(len(cells)) if random.random() < 0.9 else -1
    for i, (x, y) in enumerate(cells):
        if abs(i - gate) <= 0: continue
        if g[y, x] in open_land:
            g[y, x] = "h"
for e in osm:
    if T(e).get("barrier") == "hedge":
        for x, y in line_cells(way_px(e)):
            if g[y, x] in open_land or g[y, x] == "o":
                g[y, x] = "h"

# ---------------------------------------------------------------- water
for e in osm:
    if T(e).get("natural") == "water":
        m = poly_mask(rings_of(e)); g[m] = "~"
for e in osm:
    if T(e).get("waterway") == "stream":
        for x, y in line_cells(way_px(e)):
            if g[y, x] not in "~W": g[y, x] = "r"
river_names = {}
for e in osm:
    t = T(e)
    if t.get("waterway") != "river": continue
    name = t.get("name") or ""
    cells = line_cells(way_px(e))
    big = name in ("L'Orne", "La Rouvre")
    for x, y in cells:
        g[y, x] = "W" if big else "~"
        river_names[(x, y)] = name
    if name == "L'Orne":
        for x, y in cells:
            for dx, dy in ((1, 0), (0, 1)):
                if inb(x + dx, y + dy) and g[y + dy, x + dx] not in "W":
                    g[y + dy, x + dx] = "~"

# ---------------------------------------------------------------- roads
ROADS_BIG = {"primary", "secondary", "tertiary"}
ROADS_SMALL = {"unclassified", "residential"}
for kind in ("small", "big"):
    for e in osm:
        hw = T(e).get("highway")
        if not hw: continue
        if (kind == "big") != (hw in ROADS_BIG): continue
        if hw not in ROADS_BIG | ROADS_SMALL: continue
        ch = "#" if hw in ROADS_BIG else "="
        for x, y in line_cells(way_px(e)):
            if g[y, x] in "~W": g[y, x] = "B"
            elif g[y, x] == "B": pass
            else: g[y, x] = ch

# ---------------------------------------------------------------- communes
AVR = [("athis", "Athis-de-l'Orne"), ("breel", "Bréel"), ("carneille", "La Carneille"),
       ("ndrocher", "Notre-Dame-du-Rocher"), ("ronfeugerai", "Ronfeugerai"), ("segrie", "Ségrie-Fontaine"),
       ("opportune", "Sainte-Opportune"), ("taillebois", "Taillebois"), ("tourailles", "Les Tourailles")]
avr_names = {n: k for k, n in AVR}
cnames = [n for _, n in AVR]
cgrid = np.full((H, W), -1, int)
others = []
for e in osm:
    t = T(e)
    if t.get("boundary") != "administrative" or not t.get("ref:INSEE"): continue
    nm = t.get("name")
    if nm in avr_names and t.get("admin_level") in ("9", "8") and nm != "Athis-Val-de-Rouvre":
        cgrid[poly_mask(rings_of(e))] = cnames.index(nm)
    elif t.get("admin_level") == "8" and nm not in ("Athis-Val-de-Rouvre", "Condé-en-Normandie", "Putanges-le-Lac"):
        others.append((nm, e))
for nm, e in others:
    m = poly_mask(rings_of(e)) & (cgrid == -1)
    if m.any():
        if nm not in cnames: cnames.append(nm)
        cgrid[m] = cnames.index(nm)
for nm in ("Putanges-le-Lac", "Condé-en-Normandie"):
    for e in osm:
        t = T(e)
        if t.get("name") == nm and t.get("boundary") == "administrative" and t.get("admin_level") == "8":
            m = poly_mask(rings_of(e)) & (cgrid == -1)
            if m.any():
                cnames.append(nm); cgrid[m] = cnames.index(nm)
print("communes:", cnames)

# ---------------------------------------------------------------- churches, houses, places
FREE = set(".,*wo")
def free_rect(x, y, w, h, allow=FREE):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if not inb(xx, yy) or g[yy, xx] not in allow: return False
    return True

def put_house(x, y, w=2, roof="R"):
    for xx in range(x, x + w):
        g[y, xx] = roof
        g[y + 1, xx] = "L"
    g[y + 1, x + w // 2] = "D"
    if inb(x + w // 2, y + 2) and g[y + 2, x + w // 2] not in "=#B":
        g[y + 2, x + w // 2] = "="

def near_spot(x, y, w, h, rad=4, allow=FREE):
    best = None
    for r in range(0, rad + 1):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r: continue
                if free_rect(x + dx, y + dy - 1, w, h + 2, allow | set("=#")) and free_rect(x + dx, y + dy, w, h, allow):
                    return x + dx, y + dy
    return best

churches = []
for e in osm:
    t = T(e)
    if t.get("amenity") != "place_of_worship": continue
    gg = e.get("geometry") or [{"lat": e.get("lat"), "lon": e.get("lon")}]
    lat = sum(p["lat"] for p in gg) / len(gg); lon = sum(p["lon"] for p in gg) / len(gg)
    x, y = cell(lat, lon)
    if not inb(x, y) or t.get("name") == "Temple": continue
    churches.append((t.get("name"), x, y, lat, lon))
    g[y, x] = "C"
    if inb(x, y + 1) and g[y + 1, x] not in "=#B": g[y + 1, x] = "="

places = []
for e in osm:
    t = T(e)
    pl = t.get("place")
    if e["type"] != "node" or pl not in ("village", "hamlet", "isolated_dwelling", "town") or not t.get("name"): continue
    x, y = cell(e["lat"], e["lon"])
    if not inb(x, y): continue
    places.append({"name": t["name"], "x": x, "y": y, "k": pl[0]})
    n = {"village": 3, "town": 5, "hamlet": 1, "isolated_dwelling": 1}[pl]
    for i in range(n):
        ox, oy = [(1, -2), (-3, -1), (1, 2), (-3, 2), (3, 0)][i]
        s = near_spot(x + ox, y + oy, 2, 2, rad=3)
        if s: put_house(*s, roof="R" if pl != "village" or i else "X")

# ---------------------------------------------------------------- landmarks (lieux du jeu)
LANDMARKS = [
    ("roche", "La Roche d'Oëtre", 48.8283, -0.3814),
    ("grotte", "Grotte aux Fées", 48.8278, -0.3800),
    ("forge", "Forge Bisson", 48.8262, -0.4060),
    ("croix", "Croix des Quatre-Chemins", 48.7900, -0.4420),
    ("moulin", "Moulin Hamel", 48.7221, -0.3523),
    ("lerebours", "Ferme Lerebours", 48.7135, -0.3740),
    ("chapelle", "Chapelle de Saint-Hazé (ruines)", 48.7085, -0.3855),
    ("hamel", "Chaumière de la Mère Hamel", 48.7075, -0.3975),
    ("haze", "Marais du Grand Hazé", 48.6995, -0.3830),
    ("recouvrance", "Basilique de la Recouvrance", 48.7553, -0.4001),
    ("blancrocher", "Chapelle du Blanc-Rocher", 48.8122, -0.3766),
]
lm = {}
for key, name, lat, lon in LANDMARKS:
    x, y = cell(lat, lon)
    lm[key] = {"name": name, "x": x, "y": y}

# Roche d'Oëtre : falaise
rx, ry = lm["roche"]["x"], lm["roche"]["y"]
for dy in range(-2, 2):
    for dx in range(-3, 3):
        if inb(rx + dx, ry + dy) and g[ry + dy, rx + dx] not in "~WB=#" and random.random() < 0.8:
            g[ry + dy, rx + dx] = "^"
for key in ("roche", "blancrocher"):
    x, y = lm[key]["x"], lm[key]["y"]
    for dy in range(-1, 2):
        for dx in range(-1, 2):
            if inb(x + dx, y + dy) and g[y + dy, x + dx] in FREE | set("ht") and random.random() < 0.5:
                g[y + dy, x + dx] = "^"

# Marais : on le rend plus "marais" encore autour du centre
hx, hy = lm["haze"]["x"], lm["haze"]["y"]
for dy in range(-7, 8):
    for dx in range(-9, 10):
        x, y = hx + dx, hy + dy
        if inb(x, y) and (dx / 9) ** 2 + (dy / 7) ** 2 < 1 and g[y, x] not in "=#BCRLDX":
            g[y, x] = "~" if random.random() < 0.22 else "m"

# Ruines de la chapelle Saint-Hazé, moulin, forge, ferme Lerebours, chaumière Hamel
def place_struct(key, w, roof):
    x, y = lm[key]["x"], lm[key]["y"]
    s = near_spot(x, y, w, 2, rad=4, allow=FREE | set("hmt,"))
    if s:
        put_house(*s, w=w, roof=roof)
        lm[key]["x"], lm[key]["y"] = s[0] + w // 2, s[1] + 2
place_struct("moulin", 3, "X")
place_struct("lerebours", 3, "R")
place_struct("hamel", 2, "R")
place_struct("forge", 2, "X")
cx_, cy_ = lm["chapelle"]["x"], lm["chapelle"]["y"]
for dy in range(-1, 1):
    for dx in range(-1, 2):
        if inb(cx_ + dx, cy_ + dy) and random.random() < 0.6: g[cy_ + dy, cx_ + dx] = "^"
g[cy_, cx_] = "C"
# croix au carrefour
x, y = lm["croix"]["x"], lm["croix"]["y"]
best = min(((abs(xx - x) + abs(yy - y), xx, yy) for yy in range(y - 4, y + 5) for xx in range(x - 4, x + 5)
            if inb(xx, yy) and g[yy, xx] in "=#" and sum(g[yy + a, xx + b] in "=#" for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)) if inb(xx + b, yy + a)) >= 3),
           default=(0, x, y))
lm["croix"]["x"], lm["croix"]["y"] = best[1], best[2]

# ---------------------------------------------------------------- commune centres (place de l'église)
CHURCH_OF = {"athis": "Église Saint-Vigor", "breel": "Église Saint-Pierre-et-Saint-Paul", "carneille": "Église Saint-Pierre-et-Saint Paul",
             "ndrocher": "Église Notre-Dame de l’Assomption", "ronfeugerai": "Église Saint-Hilaire", "segrie": "Église Sainte-Anne",
             "opportune": "Église Sainte-Opportune", "taillebois": "Église Saint-Laurent", "tourailles": "Basilique Notre-Dame de la Recouvrance"}
centers = {}
for key, name in AVR:
    cands = [c for c in churches if c[0] == CHURCH_OF[key] and cgrid[c[2], c[1]] == cnames.index(name)]
    if not cands:
        cands = [c for c in churches if c[0] == CHURCH_OF[key]]
    c = cands[0]
    centers[key] = {"name": name, "x": c[1], "y": c[2] + 1}
print(centers)

# Athis : la mairie, à côté de l'église
ax, ay = centers["athis"]["x"], centers["athis"]["y"]
s = near_spot(ax + 3, ay - 1, 3, 2, rad=5, allow=FREE | set("h=t"))
put_house(*s, w=3, roof="X")
mairie = {"x": s[0] + 1, "y": s[1] + 2}

# Potager de la sorcière : bloc libre de 8x6 près d'Athis
garden = None
for r in range(2, 25):
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if max(abs(dx), abs(dy)) != r or garden: continue
            x0, y0 = ax + dx, ay + dy
            if free_rect(x0 - 1, y0 - 1, 8, 6, set(".,*whotT=r")):
                garden = {"x": x0 + 1, "y": y0 + 1}
    if garden: break
if not garden:
    print("\n".join("".join(r[max(0, ax - 25):ax + 25]) for r in g[max(0, ay - 20):ay + 20]))
for yy in range(garden["y"] - 2, garden["y"] + 4):
    for xx in range(garden["x"] - 2, garden["x"] + 6):
        g[yy, xx] = "."
print("garden", garden)

# ---------------------------------------------------------------- connectivity
WALK = set(".,*=#Bwomr D")
def reach(start):
    seen = np.zeros((H, W), bool)
    q = deque([start]); seen[start[1], start[0]] = True
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if inb(nx, ny) and not seen[ny, nx] and g[ny, nx] in WALK:
                seen[ny, nx] = True; q.append((nx, ny))
    return seen

start = (ax, ay)
if g[ay, ax] not in WALK: g[ay, ax] = "="
COST = {"h": 1, "t": 1, "T": 1, "^": 6, "~": 2, "W": 3, "r": 0}
for it in range(6):
    seen = reach(start)
    walk = np.isin(g, list(WALK))
    unreach = walk & ~seen
    if not unreach.any(): break
    # components
    comp = np.full((H, W), -1, int); comps = []
    for y, x in zip(*np.where(unreach)):
        if comp[y, x] >= 0: continue
        cid = len(comps); q = deque([(x, y)]); comp[y, x] = cid; members = [(x, y)]
        while q:
            cx, cy = q.popleft()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = cx + dx, cy + dy
                if inb(nx, ny) and unreach[ny, nx] and comp[ny, nx] < 0:
                    comp[ny, nx] = cid; q.append((nx, ny)); members.append((nx, ny))
        comps.append(members)
    # tiny pockets become thicket
    big = []
    for cid, mem in enumerate(comps):
        if len(mem) <= 3 and all(g[y, x] not in "=#BD" for x, y in mem):
            for x, y in mem: g[y, x] = "T" if forest[y, x] else "h"
        else:
            big.append(cid)
    if not big: continue
    # dijkstra from reachable set
    dist = np.full((H, W), 1e9); prev = {}
    pq = []
    for y, x in zip(*np.where(seen)):
        dist[y, x] = 0; pq.append((0, x, y))
    heapq.heapify(pq)
    targets = set(big); found = {}
    while pq and targets:
        d, x, y = heapq.heappop(pq)
        if d > dist[y, x]: continue
        c = comp[y, x]
        if c in targets:
            found[c] = (x, y); targets.discard(c); continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if not inb(nx, ny): continue
            ch = g[ny, nx]
            if ch in WALK: c2 = 0
            elif ch in COST: c2 = COST[ch]
            else: continue
            nd = d + c2 + 0.01
            if nd < dist[ny, nx]:
                dist[ny, nx] = nd; prev[(nx, ny)] = (x, y); heapq.heappush(pq, (nd, nx, ny))
    for c, (x, y) in found.items():
        node = prev.get((x, y))
        while node and not seen[node[1], node[0]]:
            nx, ny = node
            ch = g[ny, nx]
            if ch in "~W": g[ny, nx] = "B"
            elif ch in "htT^": g[ny, nx] = ","
            node = prev.get(node)
    print("iteration", it, "components", len(comps), "carved", len(found))

seen = reach(start)
print("unreachable walkable left:", int((np.isin(g, list(WALK)) & ~seen).sum()))

# ---------------------------------------------------------------- NPC positions
NPC_AT = {
    "maire": (mairie["x"], mairie["y"] + 1),
    "apiculteur": cell(48.8150, -0.5050),
    "fermiere": (centers["taillebois"]["x"] + 2, centers["taillebois"]["y"] + 1),
    "bucheron": cell(48.7740, -0.4520),
    "herboriste": (lm["hamel"]["x"], lm["hamel"]["y"] + 1),
    "pecheur": cell(48.8150, -0.3870),
    "garde": (centers["ronfeugerai"]["x"] - 2, centers["ronfeugerai"]["y"] + 1),
    "meunier": (lm["moulin"]["x"], lm["moulin"]["y"] + 1),
    "soeur": (centers["tourailles"]["x"], centers["tourailles"]["y"] + 1),
    "abbe": (centers["ndrocher"]["x"] + 1, centers["ndrocher"]["y"] + 1),
    "forgeron": (lm["forge"]["x"], lm["forge"]["y"] + 1),
    "colporteur": (centers["opportune"]["x"] + 2, centers["opportune"]["y"]),
    "berger": (lm["lerebours"]["x"], lm["lerebours"]["y"] + 1),
}
taken = set()
def npc_spot(x, y, near_water=False):
    for r in range(0, 12):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                if max(abs(dx), abs(dy)) != r: continue
                xx, yy = x + dx, y + dy
                if not inb(xx, yy) or not seen[yy, xx] or g[yy, xx] in "=#BD" or (xx, yy) in taken: continue
                nb = sum(1 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if inb(xx + a, yy + b) and g[yy + b, xx + a] in WALK)
                if nb < 3: continue
                if near_water and not any(inb(xx + a, yy + b) and g[yy + b, xx + a] in "~W" for a in range(-1, 2) for b in range(-1, 2)):
                    continue
                return xx, yy
    return x, y
npc_pos = {}
for k, (x, y) in NPC_AT.items():
    p = npc_spot(x, y, near_water=(k == "pecheur")) if k == "pecheur" else npc_spot(x, y)
    if k == "pecheur" and p == (x, y): p = npc_spot(x, y)
    taken.add(p); npc_pos[k] = {"x": int(p[0]), "y": int(p[1])}

# ---------------------------------------------------------------- resources
res = []
def add_res(pred, item, qty, n, region=None):
    cand = [(x, y) for y in range(1, H - 1) for x in range(1, W - 1)
            if seen[y, x] and g[y, x] in ".,*wo" and (x, y) not in taken and pred(x, y)
            and (region is None or region(x, y))]
    random.shuffle(cand)
    picked = []
    for c in cand:
        if all(abs(c[0] - p[0]) + abs(c[1] - p[1]) > 6 for p in picked + [(r["x"], r["y"]) for r in res]):
            picked.append(c)
        if len(picked) >= n: break
    for x, y in picked:
        res.append({"x": x, "y": y, "item": item, "qty": qty})
def adj(x, y, chars, r=1):
    return any(g[y + b, x + a] in chars for a in range(-r, r + 1) for b in range(-r, r + 1) if inb(x + a, y + b))
near_athis = lambda x, y: abs(x - ax) + abs(y - ay) < 18
add_res(lambda x, y: adj(x, y, "tT"), "bois", 3, 4, near_athis)
add_res(lambda x, y: adj(x, y, "~W"), "poisson", 2, 2, near_athis)
add_res(lambda x, y: g[y, x] == "o", "pomme", 2, 3, near_athis)
add_res(lambda x, y: adj(x, y, "tT"), "bois", 3, 26)
add_res(lambda x, y: adj(x, y, "T", 2), "champignon", 2, 16)
add_res(lambda x, y: adj(x, y, "~W"), "poisson", 2, 14)
add_res(lambda x, y: adj(x, y, "^", 2), "pierre", 3, 10)
add_res(lambda x, y: adj(x, y, "#") and random.random() < 0.15, "pierre", 2, 14)
add_res(lambda x, y: g[y, x] == "o", "pomme", 2, 14)
add_res(lambda x, y: adj(x, y, "m~", 2), "herbes", 2, 10)
add_res(lambda x, y: g[y, x] == "*", "fleur", 2, 10)
print("resources", len(res))

# ---------------------------------------------------------------- signs
signs = []
def put_sign(x, y, text):
    for r in range(0, 4):
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                xx, yy = x + dx, y + dy
                if inb(xx, yy) and g[yy, xx] in ".,*w" and (xx, yy) not in taken and seen[yy, xx]:
                    nb = sum(1 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if inb(xx + a, yy + b) and g[yy + b, xx + a] in WALK)
                    if nb >= 3:
                        old = g[yy, xx]; g[yy, xx] = "S"
                        if int((np.isin(g, list(WALK)) & ~reach(start)).sum()) > 0:
                            g[yy, xx] = old; continue
                        signs.append({"x": xx, "y": yy, "t": text}); taken.add((xx, yy)); return
for key, c in centers.items():
    put_sign(c["x"] - 2, c["y"] + 1, c["name"])
for key in ("roche", "croix", "moulin", "chapelle", "haze", "lerebours", "forge"):
    put_sign(lm[key]["x"] + 1, lm[key]["y"] + 1, lm[key]["name"])
for p in places:
    if p["k"] == "v" and cnames[cgrid[p["y"], p["x"]]] not in [n for _, n in AVR] if cgrid[p["y"], p["x"]] >= 0 else False:
        put_sign(p["x"] + 1, p["y"] + 1, p["name"])

# re-check connectivity after signs
seen2 = reach(start)
print("unreachable after signs:", int((np.isin(g, list(WALK)) & ~seen2).sum()))

# ---------------------------------------------------------------- export
CODES = {".": 0, ",": 1, "*": 2, "=": 3, "#": 4, "~": 5, "W": 6, "t": 7, "T": 8, "^": 9, "L": 11, "B": 12,
         "w": 15, "h": 17, "X": 18, "R": 19, "D": 20, "S": 21, "C": 25, "o": 26, "m": 27, "r": 28}
rows = ["".join(r) for r in g]
cg = ["".join(chr(48 + v) if v >= 0 else "~" for v in row) for row in cgrid]  # '0'.. ; '~' = hors carte
rivers = {}
for (x, y), nm in river_names.items():
    if nm: rivers.setdefault(nm, []).append((x, y))
river_labels = []
for nm, cells in rivers.items():
    cells.sort(key=lambda c: (c[1], c[0]))
    for frac in (0.3, 0.75):
        x, y = cells[int(len(cells) * frac)]
        river_labels.append({"name": nm, "x": x, "y": y})
geo = {
    "W": W, "H": H, "tileMeters": TILE_M,
    "bbox": [LAT0, LAT1, LON0, LON1],
    "codes": CODES, "rows": rows,
    "communeRows": cg, "communeNames": cnames, "avr": [k for k, _ in AVR],
    "centers": centers, "landmarks": lm, "places": places, "signs": signs,
    "npcPos": npc_pos, "resources": res, "garden": garden, "mairie": mairie,
    "start": {"x": int(ax), "y": int(ay)}, "riverLabels": river_labels,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    f.write("// Généré automatiquement depuis OpenStreetMap (© contributeurs OSM, ODbL) par gen_geo.py\n")
    f.write("// 1 tuile ≈ %d m. Ne pas éditer à la main.\n" % TILE_M)
    f.write("const GEO = " + json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("written", OUT, os.path.getsize(OUT))

# debug preview
from PIL import Image
PAL = {".": (126, 200, 80), ",": (106, 175, 61), "*": (200, 160, 200), "=": (212, 165, 116), "#": (184, 160, 138),
       "~": (91, 155, 213), "W": (58, 123, 191), "t": (60, 130, 50), "T": (30, 90, 30), "^": (150, 150, 150),
       "L": (196, 168, 130), "B": (184, 149, 106), "w": (232, 208, 96), "h": (70, 120, 40), "X": (198, 93, 62),
       "R": (130, 100, 50), "D": (139, 110, 78), "S": (255, 255, 0), "C": (255, 255, 255), "o": (170, 200, 90),
       "m": (100, 140, 130), "r": (120, 180, 230)}
img = Image.new("RGB", (W, H))
img.putdata([PAL[c] for row in rows for c in row])
img = img.resize((W * 5, H * 5), Image.NEAREST)
img.save(os.path.join(HERE, "geo_preview.png"))
