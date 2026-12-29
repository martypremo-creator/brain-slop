# Bakes js/denver.js: real streets, buildings, trees, lamps, city boundary and the mountain skyline for Denver.
# Streets, buildings, trees and boundary: Overture Maps 2026-12-16 (OpenStreetMap contributors, ODbL). Elevation: Terrain Tiles on AWS (USGS 3DEP and others).
# Usage: python3 make-denver.py <folder with the parquet extracts> <out.js>. Extracts are bbox filters of the Overture themes around 39.7393,-104.983.
import sys, math, json, io, os, urllib.request, numpy as np, pyarrow.parquet as pq, shapely
from shapely import wkb
from PIL import Image
D, OUT = sys.argv[1:3]; la0, lo0 = 39.74, -104.98; OX, OZ = 85, 213; KX, KZ = math.cos(math.radians(la0)) * 364829, 364290
def geo(r): return shapely.transform(wkb.loads(r['geometry']), lambda a: np.column_stack([(a[:, 0] - lo0) * KX - OX, -(a[:, 1] - la0) * KZ - OZ]))
T = lambda n: pq.read_table(f'{D}/{n}.parquet').to_pylist(); nm = lambda r: (r.get('names') or {}).get('primary') or ''
def ring(p, tol=.7):
    c = [(round(x), round(z)) for x, z in p.simplify(tol).exterior.coords[:-1]]; o = []
    for q in c:
        if not o or o[-1] != q: o.append(q)
    return o
def flat(c):
    out = []; px = pz = 0
    for x, z in c: out += [x - px, z - pz]; px, pz = x, z
    return out
KIND = {'house': 0, 'detached': 0, 'semidetached_house': 0, 'terrace': 1, 'apartments': 1, 'residential': 1, 'garage': 4, 'garages': 4, 'shed': 4, 'carport': 4, 'roof': 4}
Bs = []; far = []; parts = {}
for q in T('part'): parts.setdefault(q['building_id'], []).append(q)
marks = []
for r in T('bld'):
    g = geo(r); g = max(g.geoms, key=lambda q: q.area) if g.geom_type == 'MultiPolygon' else g; c = g.centroid; n = nm(r); cl = r.get('class') or ''; k = KIND.get(cl, 2 if r.get('subtype') not in ('residential', 'outbuilding') else 1)
    if r.get('class') is None and g.area < 700: k = 4
    h = r.get('height'); fl = r.get('num_floors'); h = h * 3.281 if h else (fl * 11 if fl else {0: 24, 1: 34, 2: 20, 4: 10}[k]); h = max(8, h); 
    if fl: h = max(h, fl * 9.5)
    if n in ('State Capitol Building', 'Cathedral of the Immaculate Conception', 'Molly Brown House Museum'):
        ps = []
        for q in parts.get(r['id'], []):
            if not q.get('height'): continue
            pg = geo(q); pg = pg if pg.geom_type == 'Polygon' else max(pg.geoms, key=lambda a: a.area)
            if pg.area < 12 and q['height'] < 15: continue
            cc = [(round(x, 1), round(z, 1)) for x, z in pg.simplify(.3).exterior.coords[:-1]]
            ps.append([round(q['height'] * 3.281, 1), round((q.get('min_height') or 0) * 3.281, 1), {'dome': 1, 'pyramidal': 2, 'gabled': 3, 'hipped': 3, 'skillion': 4}.get(q.get('roof_shape'), 0), round((q.get('roof_height') or 0) * 3.281, 1), q.get('facade_color') or '#c8ccd0', q.get('roof_color') or '#8a9098', [v for p in cc for v in p]])
        marks.append({'n': n, 'p': ring(g), 'h': round(h), 'parts': ps}); continue
    if max(abs(c.x), abs(c.y)) < 2030 and g.area > 60:
        rr = g.minimum_rotated_rectangle; full = g.area / rr.area
        Bs.append([k + (8 if full > .72 and (k in (0, 4) or (k == 1 and h < 34 and g.area < 3200)) else 0), round(h)] + flat(ring(g)))
    elif h > 95 and math.hypot(c.x, c.y) < 9000: far.append([round(h)] + flat(ring(g.simplify(6), 6)))
W = {'motorway': 70, 'trunk': 62, 'primary': 56, 'secondary': 46, 'tertiary': 40, 'residential': 32, 'unclassified': 30, 'living_street': 22, 'service': 13, 'pedestrian': 16, 'footway': 5, 'cycleway': 8, 'path': 5, 'steps': 7}
box = shapely.box(-2047, -2047, 2047, 2047); Rs = []
for r in T('seg'):
    w = W.get(r.get('class'));
    if not w: continue
    g = geo(r).intersection(box)
    for l in (g.geoms if hasattr(g, 'geoms') else [g]):
        if l.geom_type != 'LineString' or l.length < 3: continue
        c = [(round(x), round(z)) for x, z in l.simplify(.8).coords]; Rs.append([w * (-1 if r['class'] in ('footway', 'cycleway', 'path', 'steps', 'pedestrian') else 1)] + flat(c))
pts = lambda rows: flat(sorted({(round(g.x), round(g.y)) for g in rows if g.geom_type == 'Point' and max(abs(g.x), abs(g.y)) < 2040}, key=lambda p: (p[0] // 64, p[1])))
trees = pts([geo(r) for r in T('land') if r['class'] == 'tree']); lamps = pts([geo(r) for r in T('infra') if r['class'] == 'street_lamp'])
# What the land is, painted in this order under the streets: 4 paved lot, 3 plaza, 5 grass, 12 pitch or playground, 6 garden, 9 woods, 7 water.
CODE = {'parking': 4, 'pedestrian': 3, 'park': 5, 'grass': 5, 'pitch': 12, 'playground': 12, 'garden': 6, 'flowerbed': 6, 'wood': 9, 'pond': 7, 'basin': 7, 'swimming_pool': 7}; Gs = []
for n in ('infra', 'use', 'land', 'water'):
    for r in T(n):
        k = CODE.get(r.get('class'))
        if not k: continue
        g = geo(r).intersection(box)
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            if p.geom_type == 'Polygon' and p.area > 40: Gs.append(((4, 3, 5, 12, 6, 9, 7).index(k) + (.5 if r['class'] == 'grass' else 0), [k] + flat(ring(p, 1))))
Gs = [g for _, g in sorted(Gs, key=lambda q: q[0])]
dv = [r for r in T('div') if nm(r) == 'Denver'][0]; dg = wkb.loads(dv['geometry']); area = round(geo(dv).area); parts_ = list(dg.geoms) if hasattr(dg, 'geoms') else [dg]
edge = [[round(v, 4) for p in q.simplify(.0006).exterior.coords for v in p] for q in parts_]
# What you can see of the mountains: for each compass step, how far above level the land rises, in three distance bands.
Z = 9; n = 2 ** Z; tx = lambda lo: (lo + 180) / 360 * n; ty = lambda la: (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * n
x0, x1, y0, y1 = int(tx(-107)), int(tx(-103.6)), int(ty(41.0)), int(ty(38.4)); dem = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256))
for x in range(x0, x1 + 1):
    for y in range(y0, y1 + 1):
        f = f'{D}/dem-{Z}-{x}-{y}.png'
        if not os.path.exists(f): urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', f)
        a = np.asarray(Image.open(f).convert('RGB')).astype(float); dem[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def el(la, lo): return dem[int((ty(la) - y0) * 256), int((tx(lo) - x0) * 256)]
me = el(la0, lo0) + 2; sky = []
for lo_, hi in ((9, 28), (28, 55), (55, 135)):
    row = []
    for a in range(720):
        th = math.radians(a / 2); best = -9
        for d in np.arange(lo_, hi, .22):
            la, lo = la0 + d * math.cos(th) / 110.57, lo0 + d * math.sin(th) / (111.32 * math.cos(math.radians(la0)))
            if not (38.45 < la < 40.95 and -106.95 < lo < -103.65): break
            best = max(best, math.degrees(math.atan2(el(la, lo) - me - (d * 1000) ** 2 / (2 * 6371000 * 7 / 6), d * 1000)))
        row.append(max(0, round(best * 100)))
    sky.append(row)
o = {'la': la0, 'lo': lo0, 'dx': OX, 'dz': OZ, 'area': area, 'edge': edge, 'b': Bs, 'r': Rs, 'g': Gs, 't': trees, 'l': lamps, 'far': far, 'm': marks, 'sky': sky}
s = '// Made by tools/make-denver.py. Map data (c) OpenStreetMap contributors (ODbL) by way of Overture Maps. Elevation: Terrain Tiles on AWS.\nwindow.REAL = { "39.74,-104.98": ' + json.dumps(o, separators=(',', ':')) + ' };\n'
open(OUT, 'w').write(s); print(len(s), 'bld', len(Bs), 'roads', len(Rs), 'trees', len(trees) // 2, 'lamps', len(lamps) // 2, 'far', len(far), 'marks', [(m['n'], len(m['parts'])) for m in marks], 'area', area, 'edge', [len(e) for e in edge], 'sky max', [max(r) for r in sky], 'west', [r[540] for r in sky])
