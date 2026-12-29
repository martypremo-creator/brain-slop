# Bakes js/tex.js from Poly Haven textures (CC0). The game's sun never moves, so the light and shade of the ground are baked in from the normal maps.
# Usage: python3 make-textures.py <folder with <name>-d.jpg and <name>-n.jpg> <out.js>
import sys, io, base64, json, numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; o = {}; sun = np.array([-.6, .35, .55]); sun /= np.linalg.norm(sun)
for key, name, size, q, relief in (('dirt', 'brown_mud_dry', 1024, 74, 1.5), ('road', 'asphalt_02', 512, 78, 1.2), ('path', 'concrete_floor_worn_001', 512, 72, .8), ('brick', 'brick_wall_006', 512, 80, .9), ('roof', 'grey_roof_tiles', 512, 74, .8)):
    a = np.asarray(Image.open(f'{D}/{name}-d.jpg').convert('RGB').resize((size, size), Image.LANCZOS)).astype(float)
    n = np.asarray(Image.open(f'{D}/{name}-n.jpg').convert('RGB').resize((size, size), Image.LANCZOS)).astype(float) / 127.5 - 1
    # picture right is +x, picture down is +z on the ground; the normal map's green points up the picture
    s = sun if key not in ('brick', 'roof') else np.array([-.45, -.55, .7]) / np.linalg.norm([-.45, -.55, .7])
    d = n[..., 0] * s[0] * relief - n[..., 1] * s[1] * relief + n[..., 2] * s[2]; l = np.clip(d / s[2], .25, 2.2); a = np.clip(a * (l / l.mean())[..., None], 0, 255)
    b = io.BytesIO(); Image.fromarray(a.astype('uint8')).save(b, 'JPEG', quality=q, optimize=True); o[key] = ['data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), [round(v / 255, 3) for v in a.reshape(-1, 3).mean(0)]]; print(key, len(b.getvalue()), o[key][1])
open(OUT, 'w').write('// Made by tools/make-textures.py from Poly Haven textures (CC0). Each entry is the picture and its average color.\nwindow.TEX = ' + json.dumps(o, separators=(',', ':')) + ';\n')
