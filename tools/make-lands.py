# Real land area, water left out, of every country and of every state, province or region the town lists name.
# usage: python3 tools/make-lands.py NE_ADMIN1.shp LAKES.shp[,LAKES.shp...] cb_2016_us_state_500k.shp FACTBOOK_DIR > js/lands.js
# Shapes: Natural Earth 1:10m states and lakes (public domain), measured on the real globe. The United States uses the Census Bureau's own land figures,
# from the plotly-geo Python package, and countries use the land area in the CIA World Factbook, from the factbook.json npm package (public domain).
# The town lists name regions the GeoNames way, which is not always how Natural Earth cuts a country up, so each shape goes to the region most of its towns are in.
import sys, re, json, glob, os, unicodedata
from collections import Counter, defaultdict
import shapefile
from shapely.geometry import shape, Point
from shapely.strtree import STRtree
from shapely.ops import unary_union
from pyproj import Geod
FT = 10.763910417; geod = Geod(ellps='WGS84'); root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fold = lambda q: ''.join(c for c in unicodedata.normalize('NFD', q) if not unicodedata.combining(c)).lower()
def area(g): return abs(geod.geometry_area_perimeter(g)[0]) if not g.is_empty else 0
def read(f): r = shapefile.Reader(f, encoding='utf-8', encodingErrors='replace'); return [(s.record.as_dict(), shape(s.shape.__geo_interface__).buffer(0)) for s in r.iterShapeRecords()]
towns = []
src = open(os.path.join(root, 'js/towns.js'), encoding='utf-8').read(); T = json.loads(re.search(r'const TOWNS = (".*?(?<!\\)");', src).group(1)); R = json.loads(re.search(r'const REGIONS = (".*?(?<!\\)");', src).group(1)).split(';')
for t in T.split(';'): n, la, lo, pop, cc, r = t.split('|'); towns.append((int(lo) / 100, int(la) / 100, cc, R[int(r, 36)]))
for f in glob.glob(os.path.join(root, 'js/more/*.js')):
    a, r = json.loads(re.search(r'\] = (\[.*\]);', open(f, encoding='utf-8').read(), re.S).group(1)); r = r.split(';')
    for t in a.split(';'): n, la, lo, pop, cc, q = t.split('|'); towns.append((int(lo) / 1000, int(la) / 1000, cc, r[int(q, 36)]))
S = read(sys.argv[1]); geo = [g for _, g in S]; tree = STRtree(geo); votes = defaultdict(Counter); lost = 0
for x, y, cc, r in towns:
    p = Point(x, y); i = next(iter(tree.query(p, predicate='intersects')), None)
    if i is None:
        i = tree.nearest(p)
        if geo[i].distance(p) > .3: lost += 1; continue
    votes[int(i)][(cc, r)] += 1
print(len(towns), 'towns', lost, 'nowhere near land', file=sys.stderr)
lakes = [g for f in sys.argv[2].split(',') for d, g in read(f)]; ltree = STRtree(lakes)
land = {}; country = defaultdict(float); region = defaultdict(float); split = defaultdict(set); mine = {}
for i, (d, g) in enumerate(S):
    near = [lakes[k] for k in ltree.query(g, predicate='intersects')]; land[i] = area(g.difference(unary_union(near)) if near else g)
    if votes[i]: mine[i] = votes[i].most_common(1)[0][0]
for i, (d, g) in enumerate(S):
    iso = d.get('iso_a2') or ''
    if i in mine: cc, r = mine[i]
    else: # nobody lives here: same country, nearest shape that has a region
        same = [k for k in mine if S[k][0]['adm0_a3'] == d['adm0_a3']]
        if not same: continue
        k = min(same, key=lambda k: geo[k].distance(g)); cc, r = mine[k]
    country[cc] += land[i]
    if r: region[(cc, r)] += land[i]
for d, _ in read(sys.argv[3]):
    if d['STUSPS'] == 'PR': country['PR'] = d['ALAND']
    elif ('US', d['NAME']) in region or d['NAME'] in ('District of Columbia', 'Washington, D.C.'): region[('US', d['NAME'])] = d['ALAND']; country['USA'] += d['ALAND']
country['US'] = country.pop('USA')
fips = defaultdict(Counter)
for d, _ in S: fips[(d.get('fips') or '')[:2].lower()][d.get('iso_a2')] += 1
used = 0
for f in glob.glob(os.path.join(sys.argv[4], '**/*.json'), recursive=True):
    code = os.path.basename(f)[:-5]; cc = {'mc': 'MO', 'hk': 'HK', 'rq': 'PR', 'wi': 'EH', 'sv': 'SJ', 'vt': 'VA'}.get(code) or (fips[code].most_common(1) or [('', 0)])[0][0]
    try: m = re.match(r'\s*([\d,.]+)( million)? sq km', json.load(open(f, encoding='utf-8'))['Geography']['Area']['land']['text'])
    except (KeyError, TypeError, ValueError): continue
    if not m or not re.fullmatch('[A-Z]{2}', cc or '') or cc == 'US': continue
    a = float(m[1].replace(',', '')) * (1e12 if m[2] else 1e6); had = country.get(cc)
    if cc == 'FR': continue # counts its overseas parts, which stand on their own here
    if had and not .88 < a / had < 1.12: print('map and factbook differ:', cc, round(had / 1e6), round(a / 1e6), file=sys.stderr)
    country[cc] = a; used += 1
for k in list(region):
    if region[k] > country[k[0]] * 1.001: print('bigger than its country:', k, round(region.pop(k) / 1e6), file=sys.stderr)
print(used, 'countries from the factbook', file=sys.stderr)
# A region that is only part of a bigger shape has no area of its own here, and one shape's towns can't be split: leave both out rather than guess.
share = defaultdict(Counter)
for i, c in votes.items():
    for k, n in c.items(): share[k][i] += n
bad = []
for k in list(region):
    c = share[k]; out = sum(n for i, n in c.items() if mine.get(i) != k); tot = sum(c.values())
    if out > tot * .25: bad.append(k)
other = defaultdict(int)
for i, k in mine.items():
    for q, n in votes[i].items():
        if q != k and q[0] == k[0] and n > .5 * sum(share[q].values()) and n > .1 * votes[i][k]: other[k] += 1 # a stray spelling or a single suburb doesn't count
for k in set(bad) | set(other):
    if k[0] != 'US': region.pop(k, None)
allr = {k for k in share if k[1]}; miss = sorted(allr - set(region)); print(len(region), 'regions,', len(miss), 'left out', Counter(k[0] for k in miss).most_common(40), file=sys.stderr)
print({c: round(country[c] / 1e6) for c in 'US CA RU CN BR AU IN FR GB DE JP NZ IS MX PR NL FI SE EG VA MC SG AQ GL'.split() if c in country}, file=sys.stderr)
print([(k, round(region[k] / 1e6)) for k in [('US', 'Colorado'), ('US', 'New Mexico'), ('CA', 'Ontario'), ('GB', 'England'), ('GB', 'Scotland'), ('FR', 'Île-de-France'), ('JP', 'Tokyo'), ('MX', 'Quintana Roo'), ('AU', 'Queensland'), ('IS', 'Capital Region'), ('DE', 'Bavaria')] if k in region], len(country), file=sys.stderr)
print('no country', sorted({k[0] for k in share} - set(country)), 'planet', round(sum(land.values()) * FT / 1e12), file=sys.stderr)
by = defaultdict(list)
for (cc, r), a in region.items(): by[cc].append(f'{r}|{round(a * FT / 1e6)}')
out = {cc: ';'.join([str(round(a * FT / 1e6)), *sorted(by[cc])]) for cc, a in sorted(country.items())}
print('// Generated by tools/make-lands.py from Natural Earth, the CIA World Factbook and the US Census Bureau, all public domain. Land only, lakes left out, in millions of square feet: country first, then name|land for each state, province or region.\nconst LANDS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';')
