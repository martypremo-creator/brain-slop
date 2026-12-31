// The lie of the land. Real heights lift everything in a real town: the ground, the grass, the houses, the people and the mountains.
// The game itself stays flat: every square is still just x and z, so nothing anyone laid can move. Only the drawing goes up and down.
// The person stands at height 0 and the world is drawn relative to them.
{
const T3 = THREE, S1 = 1024, LEVELS = 13, blank = () => { const t = new T3.DataTexture(new Float32Array(1), 1, 1, T3.RedFormat, T3.FloatType); t.needsUpdate = true; return t; }, none = blank(), bare = new T3.DataTexture(new Uint8Array(4), 1, 1); bare.needsUpdate = true;
const U = { lN: { value: none }, lM: { value: none }, lF: { value: none }, lW: { value: bare }, lA: { value: new T3.Vector4() }, lB: { value: new T3.Vector4(0, 0, 1, 0) }, lC: { value: new T3.Vector4(0, 0, 1, 0) }, lR: { value: new T3.Vector4() }, lD: { value: new T3.Vector4(0, 0, 0, 0) }, lS: { value: 1 }, lThin: { value: 0 }, lNight: { value: 0 }, lGlow: { value: .24 } };
// lA: where you are (x, z), the ground there, and how much of the relief is showing. lB and lC: corner, spacing and size of the middle and far grids. lR: middle of the fine grid, 1 if there is one, 1 for real-town haze. lD: middle of the wide picture, 1 if there is one, the town's height above the sea. lS: how much the city's smog thickens the haze. lThin: how close to the camera things start to thin out, in feet.
const GLSL = `uniform sampler2D lN,lM,lF;uniform vec4 lA,lB,lC,lR;
float lGrid(sampler2D t,vec2 u,int n){vec2 i=floor(u),f=u-i;ivec2 a=clamp(ivec2(i),ivec2(0),ivec2(n-1)),b=clamp(ivec2(i)+1,ivec2(0),ivec2(n-1));return mix(mix(texelFetch(t,a,0).r,texelFetch(t,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(t,ivec2(a.x,b.y),0).r,texelFetch(t,b,0).r,f.x),f.y);}
float lNear(vec2 u){vec2 i=floor(u),f=u-i;ivec2 a=ivec2(i)&127,b=(ivec2(i)+1)&127;return mix(mix(texelFetch(lN,a,0).r,texelFetch(lN,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(lN,ivec2(a.x,b.y),0).r,texelFetch(lN,b,0).r,f.x),f.y);}
float lHigh(vec2 p){if(lA.w<=0.)return 0.;vec2 q=abs(p-lA.xy);float w=lR.z*(1.-smoothstep(1050.,1500.,max(q.x,q.y))),h=0.;if(w>0.)h=lNear(p/32.)*w;
if(w<1.){vec2 e=(p-lB.xy)/lB.z,o=abs(e/lB.w-.5);float v=1.-smoothstep(.37,.47,max(o.x,o.y)),m=0.;if(v>0.)m=lGrid(lM,e,int(lB.w))*v;if(v<1.){vec2 g=(p-lC.xy)/lC.z,s=abs(g/lC.w-.5);m+=(1.-v)*lGrid(lF,g,int(lC.w))*(1.-smoothstep(.4,.49,max(s.x,s.y)));}h+=m*(1.-w);}return h*lA.w;}
// One corner of the ground sheet: where it is from you (x, z) and how high the ground is there (y). Toward the edge of its grid every other corner slides onto the line between its neighbors, which is where the next, coarser grid has it, so there is never a gap or a jump between the two.
vec2 lMid;float lMix;
vec3 lPin(vec3 a){float s=4.*exp2(a.y),S=s*2.;vec2 c=floor(lA.xy/S)*S,o=floor(lA.xy/(S*2.))*S*2.,w=clamp(c+a.xz*s,o-12.*S,o+13.*S),r=w-lA.xy,g=abs(r)/s;lMix=clamp((max(g.x,g.y)-14.)/7.,0.,1.);lMid=step(.5,mod(floor(w/s+.5),2.))*s;float h=lHigh(w);if(lMix>0.&&(lMid.x>0.||lMid.y>0.))h=mix(h,(lHigh(w-lMid)+lHigh(w+lMid))*.5,lMix);return vec3(r.x,h,r.y);}
vec3 lLean(vec2 w,vec2 r){float e=max(24.,length(r)*.045),h=lHigh(w);return normalize(vec3(h-lHigh(w+vec2(e,0.)),e,h-lHigh(w+vec2(0.,e))));}
`;
const Land = window.Land = { U, thin: U.lThin, night: U.lNight, glow: U.lGlow, /* the brightest anything right by the camera may be at night: each game may set its own */ on: false, GLSL, map: null,
  // Trim that lies right on a wall is drawn a hair nearer (half an inch at a hundred feet), so the wall never shows through it by turns. The usual way, polygonOffset, does nothing with the kind of depth picture this game uses.
  over: f => f.replace('#include <logdepthbuf_fragment>', '#include <logdepthbuf_fragment>\n#if defined(USE_LOGDEPTHBUF)&&defined(USE_LOGDEPTHBUF_EXT)\ngl_FragDepthEXT-=2e-5;\n#endif'),
  deck: 0, // deck: how far your feet are above the ground, on a landmark's stairs
  // Ground height in feet above the town's first square, the same as the picture shows.
  height(x, z) { const M = this.map; return M ? M.height(x, z) : 0; },
  // The same from where you stand: under a bridge, that is the ground under the bridge. `under` says which of the two you would be on at a spot, by which is nearer to where your feet are now.
  under(x, z) { const M = this.map; if (!M || !(M.up > .5)) return false; const q = M.two(x, z), y = this.own ?? 0; return !!q && q[0] - q[1] > 6 && Math.abs(y - q[1]) < Math.abs(y - q[0]); },
  lift(x, z) { const M = this.map; return (M && this.under(x, z) ? (M.solid(x, z) + M.deep(x, z)) * M.up : this.height(x, z)) - U.lA.value.z; },
  // The sheet of ground. Its corners are pinned to the world, on a grid of four feet near you that doubles in size again and again toward the horizon, and only whole steps of the grid come and go as you walk. If the corners moved along with you, every hill would ripple. Far beyond the hills it turns into rings around the rest of the Earth.
  // In `position`: which corner (x and z, counted from the middle) and which grid (y). `lPin` below turns that into a place and a height. With `edge`, just the middle, so shadows lie exactly on it.
  sheet(R, edge = 1e99) { const P = [], D = [], N = [], I = [], H = 26, W = H * 2 + 1, top = edge < 1e6 ? Math.ceil(Math.log2(edge / 48)) : LEVELS; for (let l = 0; l < top; l++) { const at = P.length / 3; for (let j = -H; j <= H; j++) for (let i = -H; i <= H; i++) { P.push(i, l, j); D.push(0, 0, 0); N.push(0, 1, 0); } for (let j = 0; j < W - 1; j++) for (let i = 0; i < W - 1; i++) { const x = i - H, z = j - H; if (l && x >= -12 && x < 13 && z >= -12 && z < 13) continue; const k = at + j * W + i; I.push(k, k + W, k + W + 1, k, k + W + 1, k + 1); } }
    if (edge > 1e6) { let r = 3.3e5, was = -1; const put = th => { const q = Math.sin(th / 2), y = -2 * q * q, s = Math.sin(th), at = P.length / 3; for (let a = 0; a <= 128; a++) { const f = a / 128 * 6.283185307, x = s * Math.cos(f), z = s * Math.sin(f); P.push(x * R, y * R, z * R); D.push(x, y, z); N.push(0, 1, 0); if (was >= 0 && a < 128) I.push(was + a, was + a + 1, at + a, was + a + 1, at + a + 1, at + a); } was = at; }; for (; r < 4.2e5; r *= 1.05) put(2 * Math.asin(r / 2 / R)); const last = Math.log(2 * Math.asin(r / 2 / R)); for (let i = 0; i <= 50; i++) put(Math.min(Math.PI, Math.exp(last + (Math.log(Math.PI) - last) * i / 50))); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('d', new T3.Float32BufferAttribute(D, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; },
  // Pieces for the ground shader in walk.js. `vert` moves the sheet and works out which way the ground leans; lPaint paints the town and the hills beyond the streets around you, and lRange the mountains on the horizon: dark blue forest and snow, with no fine detail, so nothing shimmers out there.
  vars: 'varying vec3 vn;varying float va;', vert: `vec3 lp=position,ld=d;vn=vec3(0.,1.,0.);va=0.;if(d.y>=0.){vec3 a=lPin(position);vec2 m=lMid;float k=lMix;lp=vec3(a.x,-dot(a.xz,a.xz)/4.18e7,a.z);ld=lp/20902231.;va=a.y;if(lA.w>0.){vec2 w=lp.xz+lA.xy;vn=lLean(w,lp.xz);if(k>0.&&(m.x>0.||m.y>0.))vn=normalize(mix(vn,(lLean(w-m,lp.xz-m)+lLean(w+m,lp.xz+m))*.5,k));lp.y+=va-lA.z;}}else lp.y-=200.*(1.-smoothstep(4.2e5,8e5,length(lp.xz)));`,
  pars: `uniform sampler2D lW;uniform vec4 lA,lD,lR;varying vec3 vn;varying float va;
float lh(vec2 p){return fract(sin(dot(mod(p,997.),vec2(12.9898,78.233)))*43758.5453);}float ln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lh(i),lh(i+vec2(1,0)),f.x),mix(lh(i+vec2(0,1)),lh(i+1.),f.x),f.y);}
vec3 lPaint(vec3 c,vec2 p,float d,float px,vec2 at){vec3 n=normalize(vn);float s=1.-n.y;if(d<900.&&s<.05)return c;float z=ln(p/900.)*.55+ln(p/240.)*.3+ln(p/61.)*.15*(1.-smoothstep(20.,80.,px)),far=smoothstep(900.,5200.,d);vec2 e=abs(p-at),o=abs(p-lD.xy)/${MapTiles.WIDTH}.;float out1=smoothstep(1960.,2036.,max(e.x,e.y)),has=lD.z*(1.-smoothstep(.45,.495,max(o.x,o.y)));vec4 w=has>0.?texture2D(lW,(p-lD.xy)/${MapTiles.WIDTH}.+.5)/.988:vec4(0.);
float wood=mix(smoothstep(.42,.6,z+s*.4)*smoothstep(1.4e4,2.6e4,d),clamp(w.a,0.,1.)*(.55+.45*smoothstep(.25,.5,z)),has);float A=va/max(lA.w,.001)+lD.w;wood=max(wood,smoothstep(6900.,8600.,A+z*900.)*.45);vec3 wild=mix(mix(vec3(.37,.32,.21),vec3(.45,.37,.25),ln(p/1700.)),vec3(.14,.19,.10),wood);wild*=.86+.28*ln(p/33.+9.)*(1.-smoothstep(10.,40.,px))+.14*smoothstep(10.,40.,px);
vec3 rock=mix(vec3(.43,.35,.29),vec3(.34,.30,.29),ln(vec2(va*.03+z*3.,p.x*.0007)))*(.8+.35*ln(vec2(p.x+p.y,va*3.)*.05));wild=mix(wild,rock,smoothstep(.16,.34,s+z*.07));wild=mix(wild,vec3(.84,.83,.89),smoothstep(9300.,11600.,A+z*1500.)*(1.-smoothstep(.35,.6,s)));
c=mix(c,wild,max(far*.86,smoothstep(.1,.24,s)*.8));if(has>0.){float k=out1*has;c=mix(c,mix(vec3(.29,.25,.23),vec3(.46,.38,.33),lh(floor(p/90.))),clamp(w.g*1.5,0.,.92)*k);c=mix(c,vec3(.21,.205,.215),smoothstep(.08,.6,w.r)*.95*k);c=mix(c,vec3(.13,.23,.31),smoothstep(.25,.7,w.b)*k);}return c;}
vec3 lRange(vec3 c,float d){float A=va/max(lA.w,.001)+lD.w,k=smoothstep(4e4,1.1e5,d)*smoothstep(500.,1900.,va);return mix(c,mix(vec3(.13,.14,.27),vec3(.95,.95,1.),smoothstep(9600.,11800.,A)),k*.9);}
uniform float lS;float lHaze(float r){r*=lS;return 1.-exp(-r/1.9e5-r*r/1.4e11);}`,
  // People carry their whole height in their y, one number for all of them. Everything else goes by where each piece of it is, and that would bend a person on a hillside and pull one at the edge of a bridge apart.
  solo(o) { o.traverse(m => { const g = m.geometry; if (g && !g.attributes.solo) g.setAttribute('solo', new T3.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); }); return o; },
  // Give any of the game's own materials the same lift. Things that stand on the ground ride on it; `LAND_BASE` marks houses, which stay level and carry their own height.
  dress(s) { Object.assign(s.uniforms, U); s.vertexShader = Land.GLSL + 'float lUp;\nattribute float solo;\n' + s.vertexShader.replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    mvPosition=instanceMatrix*mvPosition;vec3 lo=mvPosition.xyz-instanceMatrix[3].xyz;vec2 lq=(modelMatrix*vec4(instanceMatrix[3].xyz+lo*min(1.,1.3/max(1.3,length(lo.xz))),1.)).xz;mvPosition=modelMatrix*mvPosition;
    #else
    mvPosition=modelMatrix*mvPosition;vec2 lq=mvPosition.xz;
    #endif
    #ifdef LAND_PIN
    lUp=lA.w>0.?lPinY-lA.z:0.;
    #elif defined(LAND_BASE)
    lUp=base*lA.w-lA.z;
    #else
    lUp=lA.w>0.&&abs(lq.x)<4.4e5&&abs(lq.y)<4.4e5?lHigh(lq+lA.xy)-lA.z:0.;
    #ifdef LAND_OFF
    lUp+=off*lA.w*lFade(lq+lA.xy);
    #ifdef LAND_SOFT
    lUp+=min(.03+length(lq)*.0015,1.5);
    #endif
    #else
    if(lE>0.&&lA.w>0.){
    #ifdef USE_INSTANCING
    lUp+=lTop((modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xz+lA.xy)*lA.w;
    #else
    lUp=solo>.5?0.:lUp+lTop(lq+lA.xy)*lA.w;
    #endif
    }
    #endif
    #endif
    lUp-=dot(lq,lq)/4.18e7*lA.w;if(lA.w<=0.)lUp=0.;mvPosition.y+=lUp;mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`).replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
    #if defined(USE_ENVMAP)||defined(DISTANCE)||defined(USE_SHADOWMAP)||defined(USE_TRANSMISSION)||NUM_SPOT_LIGHT_COORDS>0
    worldPosition.y+=lUp;
    #endif`); // Whatever the camera is about to pass through (a porch post, an awning, a fence, a pole) thins out over its last few feet. It used to fill part of the picture for a single frame. Walls stay, the camera is kept out of those.
    s.fragmentShader = 'uniform vec4 lR;uniform float lS,lThin,lNight,lGlow;\n' + s.fragmentShader.replace('#include <fog_fragment>', `
    #ifndef LAND_THIN
    #define LAND_THIN 1.
    #endif
    #ifndef LAND_NEAR
    #define LAND_NEAR 6.,70.
    #endif
    {float nz=1./gl_FragCoord.w,lt=lThin*(LAND_THIN);if(nz<lt&&smoothstep(lt*.35,lt,nz)<=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))discard;}
{float hi=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)),cap=mix(1.,mix(lGlow,1.,smoothstep(LAND_NEAR,1./gl_FragCoord.w)),lNight);if(hi>cap)gl_FragColor.rgb*=cap/hi;} /* at night nothing right by the camera shines: a lit shop window filled half the picture and was gone a step later */
    #ifdef USE_FOG
    float lr=vFogDepth*lS,lf=lR.w>.5?1.-exp(-lr/1.9e5-lr*lr/1.4e11):1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,lf);
    #endif`); },
  // Where a line of sight from (0, 0, 0)-relative `o` along `d` meets the ground, in feet from you. Null if it only finds sky.
  hit(x, z, o, d) { const M = this.map; if (!M) return null; const f = t => o[1] + d[1] * t - this.lift(x + o[0] + d[0] * t, z + o[2] + d[2] * t); let a = 0, b = 0, s = .5; if (f(0) < 0) return null; for (let i = 0; i < 260; i++) { b = a + s; if (f(b) < 0) { for (let k = 0; k < 26; k++) { const m = (a + b) / 2; f(m) < 0 ? b = m : a = m; } return [o[0] + d[0] * b, o[2] + d[2] * b]; } a = b; s = Math.max(.4, Math.min(f(b) * .4, a * .06 + .5)); if (a > 2e5) break; } return null; },
  // How steeply the camera must look down so no hill comes between it and you. `yaw` as in walk.js, `ty` the height of your head.
  clear(x, z, yaw, d, ty) { if (!this.map) return -9; let p = -9; for (let i = 1; i <= 14; i++) { const t = d * i / 14; p = Math.max(p, Math.atan2(this.lift(x + Math.sin(yaw) * t, z + Math.cos(yaw) * t) + Math.min(1.6, t * .3) - ty, t)); } return p; },
  // Called every frame. The relief flattens out when you rise toward space. Heights that come in after you have already seen the town wait: a town never rises or sinks around you, so its hills are there the next time you travel, or come down from high up.
  step(M, x, z, dist, dt) { const real = M && !M.sky0 ? M : null; if (this.map !== real) { this.map = real; this.was = null; for (const k of ['lM', 'lF', 'lW']) { const t = U[k].value; U[k].value = k === 'lW' ? bare : none; if (t !== none && t !== bare) t.dispose(); } U.lD.value.z = 0; this.own = null; if (this.near) this.near.held.fill(null); if (real) real.rise = real.grid ? 1 : 0; } U.lR.value.w = real ? 1 : 0; this.deck = 0; if (!real) { U.lA.value.set(x, z, 0, 0); U.lR.value.z = 0; return; }
    const high = Math.min(1, Math.max(0, (Math.log(dist) - Math.log(6e4)) / Math.log(8))); if (real.grid && !real.rise && (high === 1 || !real.seen || Math.hypot(x - (this.ox ?? x), z - (this.oz ?? z)) > 1500)) real.rise = 1; const up = real.rise * (1 - high); real.up = real.grid ? up : 0;
    const w = this.was ||= {}; if (real.grid && w.grid !== real.grid) { w.grid = real.grid; put('lM', 'lB', real.grid.mid, w); put('lF', 'lC', real.grid.far, w); fine(this, real, true); } if (real.wide && w.wide !== real.wide) { w.wide = real.wide; const o = U.lW.value, n = Math.sqrt(real.wide.pic.length / 4), t = new T3.DataTexture(real.wide.pic, n, n); t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; U.lW.value = t; if (o !== bare) o.dispose(); U.lD.value.set(real.wide.x, real.wide.z, 1, real.grid?.far.up || 0); } if (w.wide) { w.see = Math.min(1, (w.see ?? 0) + dt / 3); U.lD.value.z = w.see; } if (real.grid) U.lD.value.w = real.grid.far.up;
    this.ring(real, x, z); this.deck = high < 1 ? real.deck?.(x, z, real.up) || 0 : 0; const u = real.up, base = real.solid(x, z), moved = Math.hypot(x - (this.ox ?? 1e9), z - (this.oz ?? 0)); if (moved > 60 || this.own == null) this.own = base + real.off(x, z);
    // Your feet follow the ground exactly on a slope, and drop or climb quickly but not at once at an edge.
    const low = this.down = this.under(x, z), to = base + (low ? real.deep(x, z) : real.off(x, z)), d = to - this.own; const most = (Math.abs(d) < 7 ? 8 : 45) * dt; /* up the side of a low bridge is a short climb, not a hop */ this.own = Math.abs(d) < .35 + moved * 1.2 ? to : this.own + Math.max(-most, Math.min(most, d * (1 - Math.exp(-dt * 9)))); this.ox = x; this.oz = z; U.lO.value.set(this.own - base, low ? 1 : 0); U.lA.value.set(x, z, this.own * u + this.deck, u); },
  ring(M, x, z) { if (!M.grid) return; const n = this.near ||= { t: null, held: Array(16).fill(null) }; const a = Math.round(x / S1) - 2, b = Math.round(z / S1) - 2; U.lR.value.set((a + 2) * S1, (b + 2) * S1, 1, 1); fine(this, M); },
};
const put = (t, v, g) => { const o = U[t].value, q = new T3.DataTexture(g.H, g.n, g.n, T3.RedFormat, T3.FloatType); q.needsUpdate = true; U[t].value = q; if (o !== none) o.dispose(); U[v].value.set(g.x0, g.z0, g.step, g.n); };
// The fine grid, 32 feet between points, for the sixteen game tiles around you. It wraps, so walking on only swaps the tiles that changed.
function fine(L, M, all) { const n = L.near ||= { t: null, held: Array(16).fill(null) }; if (!n.t) { n.t = new T3.DataTexture(new Float32Array(128 * 128), 128, 128, T3.RedFormat, T3.FloatType); } if (all) n.held.fill(null); U.lN.value = n.t; const a = U.lR.value.x / S1 - 2, b = U.lR.value.y / S1 - 2; let did = false; for (let i = 0; i < 16; i++) { const X = a + (i & 3), Z = b + (i >> 2), s = (Z & 3) * 4 + (X & 3), t = M.tiles.get(X + ',' + Z), k = X + ',' + Z + (t?.H ? 1 : 0); if (n.held[s] === k) continue; n.held[s] = k; did = true; for (let v = 0; v < 32; v++) for (let u = 0; u < 32; u++) n.t.image.data[((Z & 3) * 32 + v) * 128 + (X & 3) * 32 + u] = t?.H ? t.H[v * 33 + u] : M.coarse(X * S1 + u * 32, Z * S1 + v * 32); } if (did) n.t.needsUpdate = true; }
const grid = (g, x, z) => { const u = Math.max(0, Math.min(g.n - 1.001, (x - g.x0) / g.step)), v = Math.max(0, Math.min(g.n - 1.001, (z - g.z0) / g.step)), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * g.n + i; return (g.H[k] * (1 - p) + g.H[k + 1] * p) * (1 - q) + (g.H[k + g.n] * (1 - p) + g.H[k + g.n + 1] * p) * q; }, soft = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// Heights for one place, from its grids and its tiles.
Land.of = M => { M.coarse = (x, z) => { const { mid: m, far: f } = M.grid, w = m.step * m.n, v = 1 - soft(.37, .47, Math.max(Math.abs((x - m.x0) / w - .5), Math.abs((z - m.z0) / w - .5))); return (v > 0 ? grid(m, x, z) * v : 0) + (v < 1 ? grid(f, x, z) * (1 - v) : 0); };
  M.solid = (x, z) => { if (!M.grid) return 0; const t = M.tiles.get(Math.floor(x / S1) + ',' + Math.floor(z / S1)); if (!t?.H) return M.coarse(x, z); const u = x / 32 - Math.floor(x / S1) * 32, v = z / 32 - Math.floor(z / S1) * 32, i = Math.min(31, u | 0), j = Math.min(31, v | 0), p = u - i, q = v - j, k = j * 33 + i, H = t.H; return (H[k] * (1 - p) + H[k + 1] * p) * (1 - q) + (H[k + 33] * (1 - p) + H[k + 34] * p) * q; };
  Spans.of(M); M.height = (x, z) => M.grid && (M.up ?? 1) ? (M.solid(x, z) + M.off(x, z)) * (M.up ?? 1) : 0; };
// Every built-in material made while a town is showing gets the lift by itself, shadows included.
const proto = T3.Material.prototype, plain = function () {}; Object.defineProperty(proto, 'onBeforeCompile', { configurable: true, get() { const f = this._made || plain; if (!Land.on || this.isShaderMaterial) return f; return this._land?.f === f ? this._land : (this._land = Object.assign(function (s, r) { f.call(this, s, r); Land.dress(s); }, { f, toString: () => 'land' + f })); }, set(f) { this._made = f; } });
}
