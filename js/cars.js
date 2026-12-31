// The cars: a hatchback, a sedan, a tall wagon and a pickup, for lots, driveways and the ones left on the highways.
// Each body is one smooth skin pulled over cross-sections, 1 unit to the foot, nose toward +z. The windows, seams, lamps and grille are worked out in the shader from where on the body a dot sits, so they stay sharp up close and look the same on the light version drawn farther off.
{
// deck: the top edge of the doors, hood and trunk. up: how far the cabin rises above it. wide: half its width. All as [z, value].
const KINDS = [
  { L: 6.9, low: .62, R: 1.04, ax: [-4.15, 4.35], roof: 2.05, deck: [[-6.9, 2.7], [-6.4, 3.15], [0, 3.12], [3, 3.05], [5.6, 2.72], [6.6, 2.35], [6.9, 2]], up: [[-6.7, 0], [-5.3, 1.45], [-1.5, 1.76], [.6, 1.6], [3.7, 0]], wide: [[-6.9, 2.35], [-6.2, 2.78], [-4, 2.9], [4.4, 2.9], [6.2, 2.62], [6.9, 2]], win: [-5.2, 2.75], post: [-.75, -3.6], front: [.75, 3.55], back: [-6.6, -5.35], lamp: [2.12, .2, 1.25], tail: [2.75, .34, 1.95], bed: 99 },
  { L: 7.8, low: .6, R: 1.07, ax: [-4.75, 4.8], roof: 2.02, deck: [[-7.8, 2.7], [-7.4, 3.1], [-5.6, 3.22], [-2, 3.1], [3.2, 2.98], [6.2, 2.66], [7.4, 2.3], [7.8, 1.95]], up: [[-6.1, 0], [-3.1, 1.4], [-.8, 1.62], [.9, 1.5], [4, 0]], wide: [[-7.8, 2.35], [-7.1, 2.8], [-5, 2.97], [5, 2.97], [7, 2.68], [7.8, 2.05]], win: [-4.15, 3], post: [-.85, 99], front: [1.05, 3.85], back: [-5.95, -3.3], lamp: [2.1, .18, 1.3], tail: [2.72, .22, 1.6], bed: 99 },
  { L: 7.7, low: .82, R: 1.2, ax: [-4.6, 4.8], roof: 2.28, deck: [[-7.7, 2.9], [-7.3, 3.55], [0, 3.5], [3.4, 3.5], [6.3, 3.24], [7.4, 2.85], [7.7, 2.35]], up: [[-7.45, 0], [-6.6, 1.95], [-3, 2.2], [0, 2.14], [1.2, 1.98], [4.2, 0]], wide: [[-7.7, 2.7], [-7.2, 2.98], [-5, 3.1], [5, 3.1], [7, 2.86], [7.7, 2.3]], win: [-6.35, 3.2], post: [-.7, -4], front: [1.35, 4.05], back: [-7.4, -6.7], lamp: [2.6, .2, 1.4], tail: [3.05, .45, 2.1], bed: 99 },
  { L: 9.2, low: 1.05, R: 1.36, ax: [-5.7, 6.05], roof: 2.42, deck: [[-9.2, 3.85], [-9, 4], [-2.6, 4], [4, 3.95], [7.4, 3.78], [8.9, 3.5], [9.2, 3]], up: [[-2.75, 0], [-2.35, 2], [0, 2.22], [1.5, 2.08], [4.5, 0]], wide: [[-9.2, 3.02], [-8.8, 3.15], [6, 3.18], [8.4, 3.02], [9.2, 2.6]], win: [-2, 3.5], post: [.35, 99], front: [1.7, 4.35], back: [-2.72, -2.42], lamp: [2.95, .28, 1.6], tail: [3.2, .5, 2.6], bed: -2.9 }];
const line = (l, z) => { if (z <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (z <= l[i][0]) { const [a, b] = l[i - 1], [c, d] = l[i]; return b + (d - b) * (z - a) / (c - a); } return l[l.length - 1][1]; }, soft = (l, z, r) => { let s = 0; for (let i = -3; i <= 3; i++) s += line(l, z + i * r / 3); return s / 7; };
// Three versions: 0 close up, 1 across a lot, 2 far off, where a car is a few dots tall.
function shape(T3, k, lod) { const full = !lod, far = lod === 2;
  const pos = [], at = [], part = [], idx = [], put = (x, y, z, a, p) => { pos.push(x, y, z); at.push(...a); part.push(p); return part.length - 1; };
  const zs = new Set([-k.L, k.L, -k.L + .12, k.L - .12]), arch = k.R + .17; for (const l of [k.deck, k.up, k.wide]) for (const [z] of l) if (full || l !== k.wide) zs.add(z); for (const a of k.ax) for (const f of full ? [-1.001, -.97, -.85, -.6, -.3, 0, .3, .6, .85, .97, 1.001] : far ? [-1, 1] : [-1.001, -.8, 0, .8, 1.001]) zs.add(a + f * arch); if (full) for (let z = -k.L; z < k.L; z += .8) zs.add(z);
  let Z = [...zs].sort((a, b) => a - b); Z = Z.filter((z, i) => !i || z - Z[i - 1] > (full ? .035 : far ? .45 : .1));
  const SIDE = full ? [[0, .95], [.12, .988], [.5, 1], [.8, .992], [.93, .975], [1, .945]] : far ? [[0, .98], [1, .95]] : [[0, .96], [.5, 1], [1, .95]], UP = full ? [.4, .75, .92, 1] : far ? [1] : [.6, 1], TOP = full ? [.93, .75, .4, 0] : far ? [0] : [.8, 0];
  const ring = (z, s) => { const w = soft(k.wide, z, .3), d = soft(k.deck, z, .22), u = soft(k.up, z, .24), end = Math.max(0, 1 - (k.L - Math.abs(z)) / .5), e = w * .8 + (k.roof - w * .8) * Math.min(1, u / 1.2); let low = k.low + end * .18; for (const a of k.ax) { const q = Math.abs(z - a); if (q < arch && !far) low = Math.max(low, k.R + Math.sqrt(arch * arch - q * q)); }
    const l = []; for (const [t, f] of SIDE) l.push([w * f * (1 - end * .04 * t), low + (d - low) * t, t * .5]); const top = d + u, w0 = w * .945; for (const t of UP) l.push([w0 + (e - w0) * (t + .1 * Math.sin(t * Math.PI)), d + (u - .07 * Math.min(1, u)) * t + .05 * t, .5 + t * .5]); for (const t of TOP) l.push([e * t, top + .05 + .07 * (1 - t * t) * (1 + (u < .1 ? .5 : 0)), 1 + (1 - t)]);
    return l.map(([x, y, v]) => put(s * x, y, z, [v, d, top, e], 0)); };
  for (const s of [-1, 1]) { const rows = Z.map(z => ring(z, s)); for (let i = 1; i < rows.length; i++) for (let j = 1; j < rows[i].length; j++) { const a = rows[i - 1][j - 1], b = rows[i][j - 1], c = rows[i][j], d = rows[i - 1][j]; s > 0 ? idx.push(a, d, c, a, c, b) : idx.push(a, c, d, a, b, c); }
    // nose and tail
    for (const [r, f] of [[rows[0], -1], [rows[rows.length - 1], 1]]) for (let j = 1; j < r.length; j++) { const P = r[j - 1] * 3, Q = r[j] * 3, z = pos[P + 2], A = at.slice(r[j - 1] * 4, r[j - 1] * 4 + 4), g = [[pos[P], pos[P + 1]], [pos[Q], pos[Q + 1]], [0, pos[Q + 1]], [0, pos[P + 1]]].map(([x, y]) => put(x, y, z, [.3, A[1], A[2], A[3]], 0)); s * f > 0 ? idx.push(g[0], g[1], g[2], g[0], g[2], g[3]) : idx.push(g[0], g[2], g[1], g[0], g[3], g[2]); } }
  const quad = (a, b, c, d, p, q) => { const n = [a, b, c, d].map((v, i) => put(...v, q ? q[i] : [0, 0, 0, 0], p)); idx.push(n[0], n[1], n[2], n[0], n[2], n[3]); }, box = (x0, x1, y0, y1, z0, z1, p) => { quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], p); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], p); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], p); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], p); quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], p); quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], p); };
  // what fills the wheel wells and the underside
  box(-1.95, 1.95, k.low - .12, k.R * 2 + .25, -k.L + .5, k.L - .5, 2);
  if (full) for (const s of [-1, 1]) { const z = k.front[1] - .85, x = line(k.wide, z) * .95, y = line(k.deck, z) + .12; box(Math.min(s * x, s * (x + .62)), Math.max(s * x, s * (x + .62)), y, y + .42, z - .14, z + .14, 3); }
  // wheels: a rounded tire with the rim set a little back in it
  const n = full ? 20 : far ? 7 : 9, out = (line(k.wide, 0)) - .1; for (const s of [-1, 1]) for (const a of k.ax) { const P = (i, r, x) => { const q = i / n * Math.PI * 2; return [[s * x, k.R + Math.sin(q) * r, a + Math.cos(q) * r], [Math.cos(q) * r / k.R, Math.sin(q) * r / k.R, 0, 0]]; }, L = full ? [[k.R, out - .75], [k.R, out - .1], [k.R * .95, out], [k.R * .7, out], [k.R * .66, out - .13], [0, out - .1]] : far ? [[k.R, out + .16], [0, out + .16]] : [[k.R, out - .5], [k.R, out], [0, out]];
    for (let j = 1; j < L.length; j++) for (let i = 0; i < n; i++) { const g = [P(i, ...L[j - 1]), P(i + 1, ...L[j - 1]), P(i + 1, ...L[j]), P(i, ...L[j])]; if (s > 0) g.reverse(); quad(...g.map(v => v[0]), 1, g.map(v => v[1])); } }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(pos, 3)); g.setAttribute('at', new T3.Float32BufferAttribute(at, 4)); g.setAttribute('part', new T3.Float32BufferAttribute(part, 1)); g.setIndex(idx); g.computeVertexNormals();
  // The two halves meet on the middle line, and there the roof faces straight up.
  const N = g.attributes.normal; for (let i = 0; i < part.length; i++) if (!part[i] && at[i * 4] > 1.99) { const l = Math.hypot(N.getY(i), N.getZ(i)) || 1; N.setXYZ(i, 0, N.getY(i) / l, N.getZ(i) / l); } return g; }
const f1 = v => (+v).toFixed(3);
const PAINT = `
float px=length(fwidth(vP))*.6+.0015,near=1.-smoothstep(.05,.3,px),gls=0.,coat=1.;vec3 body=diffuseColor.rgb;
#define S(v) smoothstep(-px,px,v)
if(vPart>.5&&vPart<1.5){coat=.12;float r=length(vA.xy),a=atan(vA.y,vA.x),px2=px*.8,sp=abs(fract(a*.7957747+.5)-.5)*1.2566*r;vec3 rim=mix(vec3(.022),vec3(.40,.41,.42),max(max(1.-smoothstep(.085-px2,.085+px2,sp),1.-smoothstep(.15-px2,.15+px2,r)),smoothstep(.58-px2,.58+px2,r)));diffuseColor.rgb=mix(rim,vec3(.022,.022,.023)*(.8+.5*fract(r*9.)*near),smoothstep(.67-px2,.67+px2,r));if(vPart>1.)coat=0.;}
else if(vPart>1.5&&vPart<2.5){coat=0.;diffuseColor.rgb=vec3(.008);}
else if(vPart<.5){float x=abs(vP.x),y=vP.y,z=vP.z,s=vA.x,belt=vA.y,top=vA.z,ed=vA.w,side=1.-S(s-1.),up=1.-side,nose=S(z-cL+cLamp.z),tail=S(-z-cL+.9),L=cL;
  float g=side*S(y-belt-.08)*S(top-y-.20)*S(z-cWin.x)*S(cWin.y-z),fr=side*S(y-belt-.01)*S(top-y-.12)*S(z-cWin.x+.08)*S(cWin.y+.12-z);
  float ws=up*S(ed-.13-x)*max(S(z-cF.x)*S(cF.y-z),S(z-cB.x)*S(cB.y-z)),wf=up*S(ed-.06-x)*max(S(z-cF.x+.07)*S(cF.y+.3-z),S(z-cB.x+.06)*S(cB.y+.06-z));
  for(int i=0;i<2;i++){float p=i==0?cPost.x:cPost.y;g*=S(abs(z-p)-.12);}
  // doors and hood: thin dark gaps, a crease along the side, a handle by each door's back edge
  float gap=0.;for(int i=0;i<3;i++){float p=i==0?cPost.x:i==1?cPost.y:cF.y-.35;if(i==1&&p>50.)p=cWin.x+.2;gap=max(gap,1.-smoothstep(.018,.018+px,abs(z-p)));}gap*=side*S(belt-y)*S(y-cLow-.35);
  gap=max(gap,up*S(z-cF.y-.3)*S(L-.75-z)*(1.-smoothstep(.02,.02+px,abs(x-ed*.93))));gap=max(gap,up*S(ed-x)*(1.-smoothstep(.025,.025+px,abs(z-L+.7))));
  vec3 c=body*(1.-.85*gap*near);
  for(int i=0;i<2;i++){float p=(i==0?cPost.x:cPost.y>50.?cWin.x+.35:cPost.y)+.42;float h=side*S(.26-abs(z-p))*S(.055-abs(y-belt+.34));c=mix(c,body*.45,h*near);}
  c=mix(c,vec3(.02),side*(1.-S(y-cLow-cTrim)));
  // the front: lamps that wrap the corner, a dark grille with bars, and the intake under the bumper
  float lamp=side*nose*S(cLamp.y*(1.-.35*smoothstep(1.2,2.6,x))-abs(y-cLamp.x))*S(x-1.32),gr=side*S(z-L+.3)*S(1.2-x)*S(.27*cTall-abs(y-cLamp.x+.02)),in2=side*S(z-L+.35)*S(1.75-x)*S(.17-abs(y-cLow-.42));
  c=mix(c,vec3(.018)+.07*step(.72,fract(y*7.))*near,max(gr,in2));c=mix(c,vec3(.42,.43,.44)*(.55+.6*smoothstep(.0,.2,abs(fract(x*1.6)-.5))),lamp);
  // the back: red lamps, a plate, a dark lower bumper
  float red=side*tail*S(cTail.y-abs(y-cTail.x))*S(x-cTail.z),pl=side*S(-z-L+.2)*S(.5-x)*S(.25-abs(y-cTail.x+.55*cTall));c=mix(c,vec3(.02),side*S(-z-L+.35)*S(cLow+.55-y));c=mix(c,vec3(.27,.016,.014)*(.7+.5*step(.5,fract(y*5.))*near),red);c=mix(c,vec3(.45,.46,.44),pl);
  if(cBed<50.){float bd=up*S(cBed-z)*S(z+L-.28)*S(ed*1.0-x);c=mix(c,vec3(.03),bd);coat*=1.-.85*bd;}
  c=mix(c,vec3(.012),max(fr,wf));gls=max(g,ws);c=mix(c,vec3(.010,.012,.013),gls);gls=max(gls,.55*max(lamp,red));
  // road dirt from the sills up, and dust on what faces the sky
  float n=hn(vP.zy*vec2(.9,2.)+vq.xz*.01),d=dirt*(1.-smoothstep(cLow,cLow+1.5,y+n*.7))*.8+dirt*.35*up*n;c=mix(c,vec3(.19,.165,.13),clamp(d,0.,.75)*(1.-.5*gls));coat*=1.-clamp(d,0.,.8);diffuseColor.rgb=c;}
if(coat>0.){vec3 V=normalize(vViewPosition),N=normalize(vNormal),up3=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),R=reflect(-V,N);float h=dot(R,up3),q=1.-max(dot(V,N),0.),fz=(.045+.75*q*q*q*q)*mix(.75,1.5,gls)*coat+.015*gls;vec3 w=inverseTransformDirection(R,viewMatrix);
  vec3 sky=mix(hz*.95,hz*vec3(.36,.52,.80),smoothstep(.05,.7,h));sky=mix(hz*vec3(.15,.14,.13),sky,smoothstep(-.02,.07,h-.13*hn(vec2(atan(w.z,w.x)*4.+vq.x*.02,2.))));totalEmissiveRadiance+=sky*fz*(1.-.93*night);}`;
const SHINE = `
#if NUM_DIR_LIGHTS>0
{vec3 V=normalize(vViewPosition),S1=directionalLights[0].direction;float nl=max(dot(normal,S1),0.),lit=clamp(reflectedLight.directDiffuse.g/max(1e-4,nl*directionalLights[0].color.g*diffuseColor.g*RECIPROCAL_PI),0.,1.);totalEmissiveRadiance+=directionalLights[0].color*min(.5,pow(max(dot(normal,normalize(V+S1)),0.),110.)*.45)*coat*lit*step(.02,nl);}
#endif
`;
let made = null; const shapes = T3 => made ||= KINDS.map(k => [0, 1, 2].map(i => shape(T3, k, i)));
const paints = (T3, k, dirt) => { const SK = Heavens.kit(T3), v = (...a) => ({ value: a.length === 1 ? a[0] : a.length === 2 ? new T3.Vector2(...a) : new T3.Vector3(...a) }), own = { cL: v(k.L), cLow: v(k.low), cTall: v(k.R > 1.3 ? 1.75 : k.R > 1.1 ? 1.25 : 1), cTrim: v(k.R > 1.1 ? .3 : .1), cWin: v(...k.win), cPost: v(...k.post), cF: v(...k.front), cB: v(...k.back), cLamp: v(...k.lamp), cTail: v(...k.tail), cBed: v(k.bed), dirt: v(dirt), hz: SK.hz, night: SK.night, shadeT: SK.cast, castAt: SK.castAt, castBy: SK.castBy, castWas: SK.castWas, castNow: SK.castNow };
  const m = new T3.MeshLambertMaterial({ shadowSide: T3.DoubleSide }); m.customProgramCacheKey = () => 'cars'; m.onBeforeCompile = s => { Object.assign(s.uniforms, own); const vary = 'varying vec3 vP,vq;varying vec4 vA;varying float vPart;\n';
    s.vertexShader = 'attribute vec4 at;attribute float part;' + vary + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vA=at;vPart=part;vq=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = vary + 'uniform float cL,cLow,cTall,cTrim,cBed,dirt,night;uniform vec2 cWin,cPost,cF,cB;uniform vec3 cLamp,cTail,hz;float hh(vec2 p){return fract(sin(dot(mod(p,991.),vec2(12.9898,78.233)))*43758.5453);}\n' + Look.noise + Heavens.CAST + Look.sun(s.fragmentShader).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + PAINT).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + SHINE); }; return m; };
// Draws a list of cars, nearest first: [distance, x, z, turn, kind, color].
window.realCars = (T3, name, CN, dirt = .4) => { const NEAR = 60, MID = 190, FULL = 10, group = new T3.Group(), mats = KINDS.map(k => paints(T3, k, dirt)), rows = shapes(T3).map((g, i) => g.map((q, j) => { const o = new T3.InstancedMesh(q, mats[i], j ? CN : FULL); o.count = 0; o.name = name; o.frustumCulled = false; o.castShadow = j < 2; o.receiveShadow = true; group.add(o); return o; })), m4 = new T3.Matrix4(), Q = new T3.Quaternion(), P = new T3.Vector3(), UP = new T3.Vector3(0, 1, 0), one = new T3.Vector3(1, 1, 1);
  return { group, kinds: KINDS.length, get count() { return rows.reduce((a, r) => a + r.reduce((n, o) => n + o.count, 0), 0); },
    set(l) { const n = rows.map(() => [0, 0, 0]); for (const [d, x, z, a, k, c] of l) { const j = d < NEAR && n[k][0] < FULL ? 0 : d < MID ? 1 : 2; if (n[k][0] + n[k][1] + n[k][2] >= CN) continue; const o = rows[k][j], i = n[k][j]++; m4.compose(P.set(x, 0, z), Q.setFromAxisAngle(UP, a), one); o.setMatrixAt(i, m4); o.setColorAt(i, c); } rows.forEach((r, k) => r.forEach((o, j) => { o.count = n[k][j]; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; })); },
    dispose() { for (const r of rows) for (const o of r) o.dispose(); for (const m of mats) m.dispose(); } }; };
}
