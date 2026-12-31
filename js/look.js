// The last step of every picture: soft shade where things meet, a little glow round lights, and film-like tones instead of raw screen colors.
// The town is drawn into a picture of its own first, with its depth, and this turns that into what you see. If a computer can't do it, or is falling behind, the game draws straight to the screen as it used to.
{
// Built-in materials always write screen colors, whether they draw to the screen or into a picture, so they match the hand-written shaders.
if (window.THREE) THREE.ShaderChunk.colorspace_fragment = 'gl_FragColor = sRGBTransferOETF( gl_FragColor );';
const FAR = 3e8, VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', DEPTH = `uniform highp sampler2D dep;uniform vec2 ta;float far(vec2 p){return exp2(texture2D(dep,p).r*${Math.log2(FAR + 1).toFixed(6)})-1.;}vec3 at(vec2 p){float w=far(p);return vec3((p*2.-1.)*ta*w,w);}`;
// Paint for the daylight game: what towns are really built of. Weathered shingle, old brick, faded siding.
const KIN = { cool: { wood: ['#d6d0c2', '#c4baa6', '#aaa595', '#8d9089', '#7b858b', '#938a77', '#737067', '#b9ad93', '#9ba08f', '#e0dcd0', '#6b7472', '#a3927a'], brick: ['#84503f', '#965f49', '#744538', '#a78668', '#b39a7c', '#6d473b', '#8c6350', '#a07058'], flat: ['#b3aa9a', '#8f8b83', '#a39a89', '#c4bcab', '#7c7a75', '#968472'], tall: ['#a9aaa6', '#8d9294', '#b9b2a4', '#767b7e', '#8f7362', '#c4c0b5'], roof: ['#4b4845', '#5b554f', '#6a6158', '#434547', '#74695d', '#585049', '#66645f', '#50534f', '#6b574b'] },
  dry: { wood: ['#d8cbb3', '#cbb693', '#bf9f7c', '#ddd5c5', '#b08d6f', '#c9bda4', '#a9a994', '#cda889'], brick: ['#a5765a', '#b48a68', '#946450', '#c0a282'], flat: ['#d2c3a8', '#bf9f7e', '#cbbda3', '#ad8468', '#d9d2c4'], tall: ['#c9c5ba', '#b0b5b5', '#c2b196', '#8f9a9e', '#d3cfc5'], roof: ['#97614a', '#a56f55', '#8b5a47', '#7b5e50', '#b5a68f', '#8a7768'] },
  warm: { wood: ['#ddd6c6', '#d5bd8c', '#c78e77', '#9fb8b1', '#dccfae', '#c08876', '#a9bcc6', '#e0ddd3'], brick: ['#b0785c', '#c09a78', '#9a6852'], flat: ['#d9d0be', '#cdaa7c', '#a3bab5', '#cba893', '#dedacf'], tall: ['#d5d2c9', '#b3c1c4', '#cfc0a2', '#93a7ae'], roof: ['#9a614c', '#a8755d', '#989a96', '#806052', '#bdb8ab'] } };
// Which walls are brick, by kind and how the dice fell. The shader draws the courses, so both sides have to agree.
const BRICK = [[.45, .12, .04], [.75, .25, .1], [.35, .15, .05]], ZONES = la => Math.abs(la) < 24 ? 2 : Math.abs(la) < 37.5 ? 1 : 0;
const paint = (la, kind, sd) => { const z = ZONES(la), k = KIN[['cool', 'dry', 'warm'][z]], l = kind < 3 && sd < BRICK[kind][z] ? k.brick : kind === 0 ? k.wood : kind === 1 ? k.flat : k.tall; return l[Math.floor(sd * 7919 % 1 * l.length)]; };
const NOISE = 'float hn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}\n';
// Shingles in rows on a slope, stained gravel on the flat.
// How far along the wall or eave a point is, whichever way the building is turned.
const ALONG = 'float along(vec2 p){float l=length(vO.xz);return l>.05?dot(p,vec2(-vO.z,vO.x)/l):p.x;}\nvec2 phP=vec2(0.),phB=vec2(0.);float phK=0.;\n';
const ROOF = `if(vw.z<=0.&&abs(vO.y)>.2&&phK>0.){float cv=max(.2,sqrt(max(0.,1.-vO.y*vO.y)));bool sl=abs(vO.y)<.97;if(sl||vq.y>9.){int L=!sl?PH_TAR:diffuseColor.r>diffuseColor.b*2.1?PH_TILE:PH_SHINGLE;vec2 f=sl?vec2(along(vq.xz),vq.y/cv):vq.xz;vec3 b=phBump(L,f);phP=f;phB=b.xy*(sl?1.:.6)*phK;diffuseColor.rgb*=mix(vec3(1.),clamp(ph(L,f),.25,2.4)*mix(1.,b.z,.7)*(.8+.4*hn(vq.xz*.11))*(sl?1.:.75+.5*hn(vq.xz*.035)),phK);}}
if(vw.z<=0.&&abs(vO.y)>.2&&phOn<1.){vec3 was=diffuseColor.rgb;float sl=vq.y/max(.3,sqrt(1.-vO.y*vO.y)),row=floor(sl/.46),k=1.-smoothstep(.1,.42,fwidth(sl)),t=(wx+hh(vec2(row,5.))*3.)/1.05;if(abs(vO.y)<.97)diffuseColor.rgb*=(1.+k*(.34*(hh(vec2(floor(t),row))-.5)-.3*(1.-smoothstep(0.,.16,fract(sl/.46)))-.12*(1.-smoothstep(0.,.05,fract(t)))))*(.93+.14*hn(vec2(wx*.9,sl*.2)))*(.84+.32*hn(vq.xz*.13));else if(vq.y>9.)diffuseColor.rgb*=(.74+.4*hn(vq.xz*.09))*(.86+.28*hn(vq.xz*1.7));diffuseColor.rgb=mix(diffuseColor.rgb,was,phOn);}
if(abs(vw.z+1.)<.01&&abs(vO.y)<.2)diffuseColor.rgb*=(.84+.22*hn(vec2(wx*.35,vq.y*.12)))*(.92+.16*hn(vec2(wx*3.,vq.y*.7)));`;
// Walls: siding, brick or plaster with the weather on it, and windows that sit back in the wall. The glass shows the sky and what hangs behind it, and the sun throws the shadow of the frame across it.
const WALL = (la, bright) => { const z = ZONES(la); return `if(vw.z>7.){vec3 V=normalize(vViewPosition),N=normalize(vNormal);if(dot(N,V)<0.)N=-N;vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),T=normalize(cross(up,N));float vn=max(dot(V,N),.16),px=fwidth(vw.x)+fwidth(vw.y),nr=1.-smoothstep(.15,1.2,px),ref=dot(reflect(-V,N),up),fz=.09+.75*pow(1.-max(dot(V,N),0.),3.5);
    vec3 sky=mix(hz*.95,hz*vec3(.36,.52,.80),smoothstep(.05,.7,ref));sky=mix(hz*vec3(.17,.16,.15)*(.7+.6*hn(vec2(wx*.11,3.))),sky,smoothstep(0.,.08,ref-.20*hn(vec2(wx*.035,2.))));
    vec3 ax=-dFdx(vViewPosition),ay=-dFdy(vViewPosition);float sg=dot(ax,T)*dFdx(vw.x)+dot(ay,T)*dFdy(vw.x)<0.?-1.:1.;vec2 in1=vec2(vw.x,vw.y)-vec2(dot(V,T)*sg,dot(V,up))/vn*5.;float gy=in1.y;
    float sl=step(gy,6.2)*step(.8,gy),it=hh(vec2(floor(in1.x/.42+.3*floor(gy/1.45)),floor(gy/1.45)));vec3 rm=mix(vec3(.030,.029,.028),vec3(.075,.068,.06),smoothstep(1.,-.6,gy));rm=mix(rm,vec3(.075,.068,.061)*(.55+.9*it)*mix(vec3(1.),vec3(1.15,.95,.8),fract(it*7.)),sl*step(.12+.3*it,1.-fract(gy/1.45))*step(.3,hh(vec2(floor(in1.x/7.),9.)))*nr);
    rm*=.75+.5*hn(in1*.3);float bar=max(1.-smoothstep(.07,.07+px,abs(fract(vw.x/4.6+.5)-.5)*4.6),0.)*nr;diffuseColor.rgb=mix(rm*(1.-fz),vec3(.13,.13,.135),bar);totalEmissiveRadiance+=sky*fz*(1.-bar)*(1.-.93*night)+(rm*5.+.12)*vec3(1.,.74,.45)*vw.w*night*(1.-none)*(1.-bar);}
  else if(vw.z>0.){float kd=floor(vw.z),sd=floor(fract(vw.z)*1024.+.5)/1024.;vec2 at=vec2(wx,vw.y);float px=max(fwidth(vw.y),.002)+fwidth(wx)*.5,nr=1.-smoothstep(.2,.8,px);
  bool bk=(kd<.5&&sd<${BRICK[0][z]})||(kd>.5&&kd<1.5&&sd<${BRICK[1][z]})||(kd>1.5&&kd<2.5&&sd<${BRICK[2][z]});
  float wl=vw.w>1999.?vw.w-2000.:vw.w>999.?vw.w-1000.:vw.w;vec2 pf=vec2(vw.w>5.9?vw.x*wl/max(1.,floor(wl/(kd<.5?7.6:kd<1.5?7.:kd<2.5?9.:kd<3.5?8.:kd<4.5?99.:11.)+.5)):kd>5.5?vw.x:along(vq.xz),vw.y);vec3 k0=vec3(1.);
  if(phOn<1.){if(bk)k0=clamp(pow(texture2D(tB,at/5.2).rgb/mB,vec3(1.25)),.45,1.7);else{k0=clamp(pow(texture2D(tP,at/11.).rgb/mP,vec3(1.2)),.6,1.5);if(kd<.5)k0*=1.-nr*.34*(1.-smoothstep(0.,.22,fract(vw.y/.62)));}k0=mix(k0,vec3(1.),phOn);}
  if(phK>0.){float pk=fract(sd*71.3);int L=bk?PH_BRICK:kd<.5||(kd>3.5&&kd<4.5&&sd!=.5)?(pk<${[.12, .8, .85][z]}?PH_STUCCO:PH_SIDING):kd<1.5?(pk<.7?PH_STUCCO:PH_BLOCK):kd<2.5?(pk<.35?PH_STUCCO:pk<.6?PH_BLOCK:PH_CONCRETE):kd<3.5&&pk<.5?PH_BLOCK:PH_CONCRETE;vec3 b=phBump(L,pf);phP=pf;phB=b.xy*phK;k0=mix(k0,clamp(ph(L,pf),.2,2.2)*mix(1.06,b.z,.8),phK);
    if(kd>1.5&&!bk){float w=kd>2.5&&kd<3.5?20.:0.;if(w>0.){vec2 j=abs(vec2(fract(pf.x/w)-.5,fract(pf.y/12.)-.5));k0*=1.-phOn*.35*(1.-smoothstep(.06,.06+px,min(j.x*w,j.y*12.)));}}}
  if(kd>5.5){vec2 pn=vec2(vw.x/2.05,vw.y/1.725),c=abs(fract(pn)-.5)*vec2(2.05,1.725),h=vec2(.80,.62);float ed=max(c.x-h.x,c.y-h.y),seam=1.-smoothstep(.02,.02+px,.8625-c.y);k0=mix(k0,vec3(1.),.6)*(1.-nr*.30*(1.-smoothstep(.0,.05+px,abs(ed))))*(1.-nr*.5*seam);phB*=.3;if(vw.y>5.2&&sd<.45){float gw=1.-smoothstep(0.,px,ed);k0=mix(k0,vec3(.10,.12,.14),gw);phB*=1.-gw;}}
  else if(vw.w>5.9){float ed=min(pf.x,vw.w-pf.x);if(!bk&&kd<.5&&vw.w<999.&&fract(sd*71.3)>${[.12, .8, .85][z]}){float cb=1.-smoothstep(.40,.40+px,ed);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.63,.57),cb*.85);k0=mix(k0,vec3(1.),cb);k0*=1.-.35*nr*(1.-smoothstep(0.,.12+px,abs(ed-.46)));phB*=1.-cb;}
    if(phOn>0.&&(kd<1.5||(kd>3.5&&kd<4.5&&sd!=.5))){float ft=1.-smoothstep(.85,.85+px,vw.y);if(ft>0.&&phK>0.)k0=mix(k0,ph(PH_CONCRETE,pf)*.9,ft*phK);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.345,.32),ft*phOn);phB*=1.-ft;k0*=1.-.3*nr*phOn*(1.-smoothstep(0.,.15+px,abs(vw.y-.95)));}}
  if(bk)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),.22*phOn);k0=mix(k0,vec3(1.),phRush*(1.-smoothstep(14.,30.,vViewPosition.z)));diffuseColor.rgb*=k0;
  diffuseColor.rgb*=.8+.2*hn(at*.06+sd*50.)+.18*hn(at*vec2(.55,.09)+sd*9.);diffuseColor.rgb*=mix(vec3(.62,.58,.53),vec3(1.),smoothstep(-.3,3.2,vw.y+hn(vec2(wx*.6,1.))*1.6));
  if(vw.w>5.9&&vw.y>1.2){bool dr=vw.w>999.&&vw.w<1999.,fx=vw.w>999.;float L=vw.w>1999.?vw.w-2000.:vw.w,sp=kd<.5?7.6:kd<1.5?7.:kd<2.5?9.:kd<3.5?8.:kd<4.5?99.:11.,cw=dr?vw.w-1000.:L/max(1.,floor(L/sp+.5)),fh=kd>4.5?17.:kd>1.5&&kd<2.5?12.:10.4,fl=floor((vw.y-1.2)/fh);vec2 q=vec2(fract(vw.x),fract((vw.y-1.2)/fh)),hw=kd<.5?vec2(.2,.23):kd<1.5?vec2(.23,.25):kd<2.5?vec2(.41,.31):kd>4.5?vec2(.16,.36):vec2(0.);
    float id=hh(vec2(floor(vw.x)+sd*311.,fl*7.+sd*97.)),i2=fract(id*57.31),i3=fract(id*913.7);float my=.52;if(dr){hw=vec2(.29,.35);my=.42;}else if(!fx){if(kd<.5){hw.x*=.8+.5*fract(sd*37.);if(i2<.24)hw=vec2(0.);}else if(kd<1.5&&i2<.1)hw=vec2(0.);}
    if(hw.x>0.){vec2 H=hw*vec2(cw,fh),l=(q-vec2(.5,my))*vec2(cw,fh);vec3 V=normalize(vViewPosition),N=normalize(vNormal);if(dot(N,V)<0.)N=-N;vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),T=normalize(cross(up,N));vec3 ax=-dFdx(vViewPosition),ay=-dFdy(vViewPosition);float sg=dot(ax,T)*dFdx(vw.x)+dot(ay,T)*dFdy(vw.x)<0.?-1.:1.,rec=(kd<.5?.32:kd<1.5?.5:kd>4.5?.9:.42)*nr,vn1=max(dot(V,N),.14);
      vec2 d=abs(l)-H,g=l-vec2(dot(V,T)*sg,dot(V,up))/vn1*rec;float win=(1.-smoothstep(-px*.5,px*.5,d.x))*(1.-smoothstep(-px*.5,px*.5,d.y));
      vec3 wall=diffuseColor.rgb,trim=mix(vec3(.62,.59,.53),vec3(.16,.14,.12),step(.62,fract(sd*53.)));float sill=(1.-smoothstep(0.,px,abs(l.x)-H.x-.3))*(1.-smoothstep(0.,px,abs(l.y+H.y+.22)-.22)),under=(1.-smoothstep(0.,.2+px,abs(l.x)-H.x-.3))*smoothstep(-1.5,-.44,l.y+H.y)*step(l.y+H.y,-.44);
      if(kd<2.5){if(!bk){float cs=(1.-smoothstep(0.,px,d.x-.34))*(1.-smoothstep(0.,px,d.y-.34));diffuseColor.rgb=mix(diffuseColor.rgb,trim,cs*(kd<.5?.85:.3));}diffuseColor.rgb*=1.-.4*under*nr;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.40,.36),sill*(1.-win)*.8);}
      vec2 e=H-abs(g);float in1=step(0.,min(e.x,e.y)),bar=1.-smoothstep(.13,.13+px,min(e.x,e.y));if(kd<.5||(kd>4.5))bar=max(bar,1.-smoothstep(.07,.07+px,abs(g.y)));else if(kd<1.5)bar=max(bar,1.-smoothstep(.06,.06+px,abs(g.x)));else bar=max(bar,max(1.-smoothstep(.06,.06+px,abs(abs(g.x)-H.x*.36)),1.-smoothstep(.06,.06+px,abs(g.y+H.y*.45))));
      float ref=dot(reflect(-V,N),up),fz=.10+.75*pow(1.-max(dot(V,N),0.),3.5);vec3 sky=mix(hz*.95,hz*vec3(.36,.52,.80),smoothstep(.05,.7,ref));sky=mix(hz*vec3(.16,.15,.14),sky,smoothstep(0.,.1,ref-.16*hn(vec2(wx*.05+id,2.))));
      float drop=i2>.4?i3*.95:0.,cur=step(H.y-2.*H.y*drop,g.y)*(.88+.12*step(.4,fract(g.y*3.)));if(kd>.5&&kd<1.5&&i3>.7)cur=max(cur,step(H.x*.55,abs(g.x))*.9);vec3 in3=mix(vec3(.012,.013,.016)+.02*i3,vec3(.26,.235,.20)*(.6+.5*i2),cur);
      float sh=0.;
      #if NUM_DIR_LIGHTS>0
      vec3 S=directionalLights[0].direction;vec2 so=g+vec2(dot(S,T)*sg,dot(S,up))/max(dot(S,N),.12)*rec;sh=step(0.,max(abs(so.x)-H.x,abs(so.y)-H.y));
      #endif
      vec3 glass=mix(in3*(1.-fz),trim*.8,bar*(.35+.65*nr))*(1.-.6*sh);glass=mix(wall*.5,glass,in1);diffuseColor.rgb=mix(diffuseColor.rgb,glass,win);phB*=1.-win;
      float dayl=1.-.93*night;totalEmissiveRadiance+=sky*fz*win*in1*(1.-bar*nr)*dayl;
      float on=max(ON*.5*(1.-none),smoothstep(0.,.05,vl*.42-1.+id)*.95);on=max(on*(.45+.55*night),(1.-none)*night*${bright ? '.9*smoothstep(1.-.42*night,1.-.40*night,id)' : '.8*smoothstep(1.-.24*night,1.-.22*night,id)'});totalEmissiveRadiance+=mix(vec3(1.,.52,.20),vec3(1.,.80,.55),i3)*(.6+.75*cur)*(1.+.7*night*smoothstep(.3,1.6,px))*(.75+.35*smoothstep(-H.y,H.y,g.y))*win*in1*(1.-bar*.85)*on;}}totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.30)*night*(1.-none)*.42*exp(-max(vw.y,0.)/11.)*(.35+.65*smoothstep(.35,.8,hn(vq.xz*.022+7.)));}`; };
// A waking building sends its lit windows up the wall: how lit it was, how lit it will be, and which of the two each window has reached.
const OLD = 'smoothstep(0.,.05,vl*.42-1.+id)', NEW = 'mix(smoothstep(0.,.05,vk.x*.42-1.+id),smoothstep(0.,.05,vk.y*.42-1.+id),ks)';
// Sunlight that another building is standing in never reaches the wall.
const SUN = s => s.replace('#include <lights_fragment_begin>', () => THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );{vec3 nw=inverseTransformDirection(geometryNormal,viewMatrix);directLight.color*=1.-castOn(vq.xz+nw.xz*1.6,max(vq.y,0.));}'));
const calmer = new Map();
window.Look = { paint, noise: NOISE, sun: SUN,
  // Clothes and tools that have been outdoors: every color a step nearer to gray.
  worn(c) { let v = calmer.get(c); if (!v) { const k = new THREE.Color(c), h = {}; k.getHSL(h); k.setHSL(h.h, h.s * .62, h.l * .92 + .01); calmer.set(c, v = '#' + k.getHexString()); } return v; },
  // Folds and weave, so cloth isn't one flat color.
  cloth(m) { m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=position;'); s.fragmentShader = 'varying vec3 vC;float hh(vec2 p){return fract(sin(dot(mod(p,991.),vec2(12.9898,78.233)))*43758.5453);}' + NOISE + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat ca=atan(vC.z,vC.x);diffuseColor.rgb*=(.80+.34*hn(vec2(ca*2.2+vC.y*1.6,vC.y*3.1)))*(.92+.16*hn(vec2(ca*9.,vC.y*11.)));'); }; m.customProgramCacheKey = () => 'cloth'; },
  // Sun coming through a blade or a leaf from behind.
  leaf: `
#if NUM_DIR_LIGHTS>0
totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,1.,.45)*directionalLights[0].color*pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.)*.13;
#endif
`, roofs: la => KIN[['cool', 'dry', 'warm'][ZONES(la)]].roof,
  // Turns the old wall shader into this one.
  // `phK` is how much of the photographs to use: none where a dot on the screen covers most of a foot, since they average out to plain paint there anyway.
  // Safety: with the camera right beside a sunny wall, light bricks and dark joints race past while you walk and the picture flickers. So a wall close to the camera loses its fine detail as you get going, slowly, the way a camera blurs it, and gets it back when you stop.
  walls(s, SK, la, far, bright) { s.uniforms.shadeT = SK.cast; s.uniforms.castAt = SK.castAt; s.uniforms.castBy = SK.castBy; s.uniforms.castWas = SK.castWas; s.uniforms.castNow = SK.castNow; s.uniforms.hz = SK.hz; let f = s.fragmentShader; const cut = (a, b, to) => { const i = f.indexOf(a), j = b ? f.indexOf(b, i) : i + a.length; if (i < 0 || j < 0) throw Error('look: ' + a); f = f.slice(0, i) + to + f.slice(j); };
    cut('if(abs(gn.y)>.2&&abs(gn.y)<.97)q=pow(texture2D(tR', 'diffuseColor.rgb*=clamp(q,.25,2.2);', ''); cut('diffuseColor.rgb*=clamp(q,.25,2.2);', null, 'q=mix(vec3(1.),q,.6);diffuseColor.rgb*=clamp(q,.5,1.6);' + ROOF);
    cut('float kt=vk.w', null, 'phK=phOn*(1.-smoothstep(.4,.85,length(fwidth(vq))))*(1.-phRush*(1.-smoothstep(14.,30.,vViewPosition.z)));float kt=vk.w'); cut('else if(vw.z<-1.5)totalEmissiveRadiance+=diffuseColor.rgb*(.5+night)*(1.-none);', null, 'else if(vw.z<-1.5){totalEmissiveRadiance+=diffuseColor.rgb*(.06+1.44*night)*(1.-.55*none);diffuseColor.rgb*=.5+.5*night;}'); /* tubes that are only glass by day */
    cut('if(vw.z>0.){float kd=', 'vec3(1.,.62,.24)*win*on;}}', (f.includes('varying vec4 vk') ? WALL(la, bright).replace(OLD, NEW) : WALL(la, bright)).replace('ON*', (far ? 'step(.985,id)' : 'step(.996,id)') + '*')); cut('vec3(1.,.62,.24)*win*on;}}', null, '');
    s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=normal;'); Photo.uniforms(s);
    s.fragmentShader = 'uniform vec3 hz;varying vec3 vO;' + Heavens.CAST + SUN(f).replace('void main() {', NOISE + Photo.glsl + ALONG + 'void main() {').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(phOn>0.&&dot(phB,phB)>0.)normal=phTurn(normal,phP,phB);'); },
  make(T3, r) {
  const gl = r.getContext(); if (!r.capabilities.isWebGL2 || !gl.getExtension('EXT_color_buffer_float')) return null;
  const pic = (type, o = {}) => new T3.WebGLRenderTarget(4, 4, { type, depthBuffer: false, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, ...o }), dep = new T3.DepthTexture(4, 4, T3.UnsignedIntType); dep.minFilter = dep.magFilter = T3.NearestFilter;
  const main = pic(T3.HalfFloatType, { depthBuffer: true, depthTexture: dep, samples: 4 }), ao = pic(T3.UnsignedByteType), g1 = pic(T3.HalfFloatType), g2 = pic(T3.HalfFloatType), quad = new T3.Mesh(new T3.PlaneGeometry(2, 2)), stage = new T3.Scene(), eye = new T3.Camera(); quad.frustumCulled = false; stage.add(quad);
  const ta = { value: new T3.Vector2() }, mat = (uniforms, fragmentShader) => new T3.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: 'varying vec2 u;' + fragmentShader, depthTest: false, depthWrite: false });
  // How closed in each spot is: under eaves, along the foot of a wall, between parked cars. Wider the farther off it is, so whole blocks sit in their own shade.
  const AO = mat({ dep: { value: dep }, ta, px: { value: new T3.Vector2() } }, `uniform vec2 px;${DEPTH}
    void main(){vec3 p=at(u);if(p.z>6000.){gl_FragColor=vec4(1.);return;}vec3 r=at(u+vec2(px.x,0.)),l=at(u-vec2(px.x,0.)),t=at(u+vec2(0.,px.y)),b=at(u-vec2(0.,px.y));vec3 dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b;vec3 n=normalize(cross(dy,dx));
      float R=clamp(p.z*.055,1.1,26.),a=0.,j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));vec2 s=R/(p.z*ta)*.5;s=min(s,vec2(.12));
      for(int i=0;i<10;i++){float f=(float(i)+j)/10.,g=float(i)*2.39996+j*6.2831853;vec3 v=at(u+vec2(cos(g),sin(g))*s*(.08+.92*f))-p;float d=dot(v,v);a+=max(0.,dot(v,n)-.02*R-.0012*p.z)/(d+.06*R*R)*R*smoothstep(R*R*2.2,R*R*.2,d);}
      a=clamp(1.-a*.115,0.,1.);gl_FragColor=vec4(mix(a,1.,smoothstep(2500.,6000.,p.z)));}`);
  const PICK = mat({ t: { value: main.texture }, px: { value: new T3.Vector2() }, k: { value: 1 } }, `uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);vec3 v=pow(clamp(texture2D(t,u+o*px).rgb,0.,3.),vec3(2.2));c+=v*smoothstep(.45,1.1,max(v.r,max(v.g,v.b)));}gl_FragColor=vec4(c*.25*k,1.);}`);
  const BLUR = mat({ t: { value: null }, d: { value: new T3.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.16;for(int i=1;i<7;i++){float f=float(i),w=.16*exp(-f*f/14.);c+=(texture2D(t,u+d*f*1.5).rgb+texture2D(t,u-d*f*1.5).rgb)*w;}gl_FragColor=vec4(c*.93,1.);}');
  const U = { t: { value: main.texture }, ao: { value: ao.texture }, gl: { value: g1.texture }, dep: { value: dep }, ta, px: { value: new T3.Vector2() }, night: { value: 0 }, amt: { value: 1 }, deep: { value: 1 } };
  const LAST = mat(U, `uniform sampler2D t,ao,gl;uniform vec2 px;uniform float night,amt,deep;${DEPTH}
    vec3 film(vec3 x){return x*(x*2.51+.03)/(x*(x*2.43+.59)+.14);}
    void main(){vec3 c0=clamp(texture2D(t,u).rgb,0.,4.),c=pow(c0,vec3(2.2));float w=far(u),a=0.,n=0.;
      for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 q=u+vec2(float(i),float(j))*px*1.3;float k=1./(1.+abs(far(q)-w)/(w*.02+.05)*4.);a+=texture2D(ao,q).r*k;n+=k;}a=mix(1.,a/n,deep);
      c*=mix(vec3(a),vec3(1.),vec3(.06,.07,.11)*(1.-a)*2.);c+=texture2D(gl,u).rgb*mix(.10,.8,night);
      c*=mix(vec3(1.),vec3(1.05,1.22,1.08),night);float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,mix(1.02,.74,night)));vec3 f=mix(film(c*.95),1.-exp(-c*1.5),.5);f=mix(f,f*mix(vec3(.96,.99,1.05),vec3(1.035,1.005,.955),smoothstep(.04,.7,l)),.8*(1.-night));
      f=pow(clamp(f,0.,1.),vec3(1./2.2));f+=(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(mix(c0,f,amt),1.);}`);
  let W = 0, H = 0; const v2 = new T3.Vector2(), pass = (m, to) => { quad.material = m; r.setRenderTarget(to); r.render(stage, eye); };
  return { main, U,
    // amt: 1 on the ground, 0 out in space. deep: how much of the soft shade to use.
    draw(scene, c, { night = 0, amt = 1, deep = 1 } = {}) { r.getDrawingBufferSize(v2); if (v2.x !== W || v2.y !== H) { W = v2.x; H = v2.y; main.setSize(W, H); ao.setSize(Math.ceil(W / 2), Math.ceil(H / 2)); for (const q of [g1, g2]) q.setSize(Math.ceil(W / 6), Math.ceil(H / 6)); }
      const t = Math.tan(c.fov * Math.PI / 360), auto = r.shadowMap.autoUpdate; ta.value.set(t * c.aspect, t); r.setRenderTarget(main); r.render(scene, c); r.shadowMap.autoUpdate = false; AO.uniforms.px.value.set(1 / W, 1 / H); U.px.value.set(2 / W, 2 / H); if (amt > 0 && deep > 0) pass(AO, ao); if (amt > 0) { PICK.uniforms.px.value.set(1.5 / W, 1.5 / H); pass(PICK, g1); for (const k of [4, 9]) { BLUR.uniforms.t.value = g1.texture; BLUR.uniforms.d.value.set(k / W, 0); pass(BLUR, g2); BLUR.uniforms.t.value = g2.texture; BLUR.uniforms.d.value.set(0, k / H); pass(BLUR, g1); } }
      U.night.value = night; U.amt.value = amt; U.deep.value = deep; pass(LAST, null); r.shadowMap.autoUpdate = auto; },
    dispose() { for (const q of [main, ao, g1, g2]) q.dispose(); dep.dispose(); for (const q of [AO, PICK, BLUR, LAST]) q.dispose(); quad.geometry.dispose(); } };
} };
}
