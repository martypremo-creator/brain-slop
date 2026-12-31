// Real surfaces: one set of photographs (js/photos.js) on the graphics card, with their bumps, for walls, roofs and landmarks alike.
// `Photo.start(renderer)` fetches them once the game is running, a piece per frame so nothing stalls, then lets them fade in. Until then `phOn` is 0 and everything looks as it did.
// In a shader: put `Photo.glsl` in the fragment part and call `Photo.uniforms(s)`. Then
//   vec3 k = ph(PH_BRICK, feet);          a color to multiply paint by, 1 on average
//   vec3 b = phBump(PH_BRICK, feet);      xy the lean of the surface, z how open it is (0 in a crack, 1 out in the open)
//   normal = phTurn(normal, feet, b.xy * strength);   leans a view-space normal. Works for any mapping, because it reads which way the feet run on screen
// `feet` is a place on the surface in feet, x along it and y up it.
{
const NAMES = ['brick', 'siding', 'stucco', 'concrete', 'block', 'shingle', 'tile', 'tar', 'metal', 'stone'], FEET = [5.2, 4, 5.9, 8.9, 13.3, 14, 9.8, 7.2, 6.56, 6.56], SRC = 'js/photos.js?v=1'; // Bump the 1 only when the pictures change, so an update doesn't fetch them again.
const U = { phC: { value: null }, phN: { value: null }, phOn: { value: 0 }, phRush: { value: 0 } }; let job = 0, words = null;
const fetchThem = () => words ||= window.PHOTOS ? Promise.resolve() : new Promise((ok, no) => { const e = document.createElement('script'); e.src = SRC; e.onload = ok; e.onerror = () => { words = null; e.remove(); no(); }; document.head.append(e); });
const frame = () => new Promise(r => setTimeout(r, 30)), pic = b64 => fetchable(b64).then(b => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none', imageOrientation: 'flipY' }));
const fetchable = b64 => new Promise(r => setTimeout(() => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); r(new Blob([a], { type: 'image/webp' })); }));
window.Photo = { NAMES, FEET, on: U.phOn, rush: U.phRush,
  uniforms(s) { Object.assign(s.uniforms, U); },
  glsl: `uniform highp sampler2DArray phC,phN;uniform float phOn,phRush;${NAMES.map((n, i) => `\n#define PH_${n.toUpperCase()} ${i}`).join('')}
const float phFt[${FEET.length}]=float[${FEET.length}](${FEET.map(f => f.toFixed(2)).join()});
vec3 ph(int i,vec2 p){vec3 t=texture(phC,vec3(p/phFt[i],float(i))).rgb;return t*t/.3;}
vec3 phBump(int i,vec2 p){vec3 t=texture(phN,vec3(p/phFt[i],float(i))).rgb;return vec3(t.xy*2.-1.,t.z);}
vec3 phTurn(vec3 n,vec2 p,vec2 b){vec3 a=dFdx(-vViewPosition),c=dFdy(-vViewPosition);vec2 u=dFdx(p),v=dFdy(p);vec3 r=cross(c,n),q=cross(n,a),T=r*u.x+q*v.x,B=r*u.y+q*v.y;float m=max(dot(T,T),dot(B,B));return m<=0.?n:normalize(n+(T*b.x+B*b.y)*inversesqrt(m)*sign(dot(a,r)));}
`,
  // One renderer at a time: a new one starts over, and an old one's pictures go with it.
  async start(T3, r) {
    const me = ++job, gl = r.getContext(), dead = () => me !== job || gl.isContextLost(); U.phOn.value = 0; const blank = U.phC.value = U.phN.value = new T3.DataArrayTexture(new Uint8Array([140, 140, 140, 255]), 1, 1, 1); blank.needsUpdate = true;
    if (!r.capabilities.isWebGL2) return; try { await fetchThem(); } catch (e) { return; } if (dead()) return;
    const ty = gl.TEXTURE_2D_ARRAY, ani = r.capabilities.getMaxAnisotropy(), ext = gl.getExtension('EXT_texture_filter_anisotropic'), hold = (size, i) => { const t = new T3.DataArrayTexture(null, size, size, NAMES.length), g = gl.createTexture(); r.properties.get(t).__webglTexture = g; r.state.bindTexture(ty, g); gl.texStorage3D(ty, Math.log2(size) + 1, gl.RGBA8, size, size, NAMES.length); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(ty, k, v); if (ext) gl.texParameterf(ty, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(i ? 2 : 8, ani)); return { t, g, size, i }; };
    const sets = [hold(1024, 0), hold(512, 1)];
    for (let n = 0; n < NAMES.length; n++) for (const s of sets) { const b = await pic(PHOTOS[NAMES[n]][1 + s.i]); if (dead()) return; r.state.bindTexture(ty, s.g); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texSubImage3D(ty, 0, 0, 0, n, s.size, s.size, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); b.close(); await frame(); if (dead()) return; }
    for (const s of sets) { r.state.bindTexture(ty, s.g); gl.generateMipmap(ty); await frame(); if (dead()) return; }
    U.phC.value = sets[0].t; U.phN.value = sets[1].t; const t0 = performance.now(); await new Promise(ok => { const f = () => { if (dead()) return ok(); const k = Math.min(1, (performance.now() - t0) / 4000); U.phOn.value = k * k * (3 - 2 * k); k < 1 ? setTimeout(f, 30) : ok(); }; f(); });
  } };
}
