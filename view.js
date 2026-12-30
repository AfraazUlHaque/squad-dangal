// Squad Dangal: 3D arena, fighters, effects. Reads game state only, never changes it.
const VIEW=(()=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),INK='#1b1420',rnd=(a,b)=>a+Math.random()*(b-a);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R,S,C,W=1,H=1,time=0,shake=0,camX=0,camD=9,camY=2,zoomT=0,zoomI=0,models={},heads={},crowd=[],fx=[],prs=new Map(),screenTex,screenG,screenC,spots=[],ropes=[],front=[],ropeKick=[0,0],ring;
const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const std=(color,o={})=>new T.MeshStandardMaterial(Object.assign({color,roughness:.62,metalness:.03},o));
const add=(p,g,m,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;p.add(o);return o};
const dark=(h,k)=>new T.Color(h).multiplyScalar(k);

function outfit(c){return canvasTex(256,256,(g,w,h)=>{g.fillStyle=c.top;g.fillRect(0,0,w,h);
 const L=(x1,y1,x2,y2,col,W)=>{g.strokeStyle=col;g.lineWidth=W;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 if(c.pat==='vline')for(let x=8;x<256;x+=32){L(x,0,x,256,'#777c86',14);L(x+10,0,x+10,256,'#16181d',5)}
 if(c.pat==='check'){for(let y=30;y<256;y+=74){L(0,y,256,y,'#b77f86',16);L(0,y+16,256,y+16,'#fff',5)}for(const x of[70,186])L(x,0,x,256,'#b77f86',14)}
 if(c.pat==='motif')for(let r=0,y=8;y<256;y+=22,r++)for(let x=(r%2)*13;x<260;x+=26){g.fillStyle=r%2?'#5b6699':'#96677a';g.beginPath();g.moveTo(x,y-10);g.quadraticCurveTo(x+10,y+3,x,y+9);g.quadraticCurveTo(x-10,y+3,x,y-10);g.fill()}
 if(c.pat==='quilt'){for(let y=14;y<256;y+=30){L(0,y,256,y+3,'#101218',6);L(0,y+7,256,y+10,'#454a58',3)}L(128,0,128,256,'#8b91a3',6)}
 if(c.pat==='denim'){g.fillStyle=c.inner;g.fillRect(92,0,72,256);L(88,0,88,256,'#bfe0ea',16);L(168,0,168,256,'#bfe0ea',16);for(const x of[24,190]){g.strokeStyle='#12204a';g.lineWidth=5;g.strokeRect(x,86,46,18);g.fillStyle='#eee';g.beginPath();g.arc(x+23,112,6,0,7);g.fill()}}
 if(c.pat==='btn'||c.kurta){L(128,0,128,c.kurta?120:256,'rgba(20,15,30,.4)',4);g.fillStyle=c.kurta?'#4a4560':'#fff';for(let y=30;y<(c.kurta?120:250);y+=34){g.beginPath();g.arc(128,y,6,0,7);g.fill()}}
 if(c.pat==='zip')L(128,0,128,256,'#d8d2b8',7);
 if(c.pat==='lan'){L(84,0,128,150,'#3c62b5',11);L(172,0,128,150,'#3c62b5',11);g.fillStyle='#f6cf4a';g.fillRect(98,146,60,72);g.fillStyle='#fff';g.fillRect(108,176,40,28)}
})}
function flatUV(g,r){const p=g.attributes.position,u=g.attributes.uv;g.computeBoundingBox();const b=g.boundingBox;for(let i=0;i<p.count;i++)u.setXY(i,.5-p.getZ(i)/(2*r),(p.getY(i)-b.min.y)/(b.max.y-b.min.y))}

function headGroup(id,layers=6,h=.8){
 const g=new T.Group(),k=heads[id],w=h*k.c.width/k.c.height,geo=new T.PlaneGeometry(w,h);geo.translate(0,h/2,0);
 for(let i=0;i<layers;i++){const front=i===layers-1;const m=new T.MeshBasicMaterial({map:front?k.tex:k.ink,transparent:true,alphaTest:.45,side:T.DoubleSide,toneMapped:false});const q=new T.Mesh(geo,m);q.position.z=(i-layers+1)*.022;q.renderOrder=i;if(front)q.castShadow=true;g.add(q)}
 return g}

function build(c){
 const root=new T.Group(),rig=new T.Group(),inner=new T.Group(),yaw=new T.Group();root.add(rig);rig.add(inner);inner.add(yaw);inner.position.y=-.95;
 const skin=std(c.skin||HEADS[c.id].skin),top=std(c.top),leg=std(c.leg),shoe=std(c.shoe,{roughness:.45}),shirt=std('#fff',{map:outfit(c)});
 const cap=(r,l)=>new T.CapsuleGeometry(r,l,6,14);
 const waist=new T.Group();waist.position.y=.78;yaw.add(waist);
 const tg=cap(.215,.27);flatUV(tg,.24);const torso=add(waist,tg,shirt,0,.3,0);torso.scale.set(.8,1,1.12);
 add(waist,cap(.185,.05),leg,0,.03,0).scale.set(.85,.8,1.08);
 const extra=[];
 if(c.kurta){const kg=new T.CylinderGeometry(.235,.33,.5,20,1,true);flatUV(kg,.3);const k=add(waist,kg,std('#fff',{map:shirt.map,side:T.DoubleSide}),0,-.12,0);k.scale.set(.85,1,1)}
 if(c.hood)add(waist,new T.TorusGeometry(.16,.07,10,20),top,-.03,.57,0).rotation.x=Math.PI/2;
 if(c.scarf){const bw=c.scarf==='bw',st=canvasTex(128,64,(g)=>{g.fillStyle=bw?'#f3f1ec':c.scarf==='olive'?'#97853d':'#4d5464';g.fillRect(0,0,128,64);if(bw){g.fillStyle='#17161a';for(let r=0;r<4;r++)for(let x=(r%2)*8;x<128;x+=16){g.beginPath();g.moveTo(x,r*16);g.lineTo(x+10,r*16+8);g.lineTo(x,r*16+16);g.fill()}}else{g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(let x=0;x<128;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,64);g.stroke()}}});st.wrapS=T.RepeatWrapping;st.repeat.x=3;
  const sm=std('#fff',{map:st});const t=add(waist,new T.TorusGeometry(.155,.075,10,24),sm,0,.55,0);t.rotation.x=Math.PI/2;
  for(const z of c.scarf==='long'?[-.12,.12]:[.09]){const s=add(waist,new T.BoxGeometry(.05,.42,.13),sm,.19,.34,z);extra.push(s)}}
 if(c.bag)add(waist,new T.BoxGeometry(.2,.42,.34,2,2,2),std('#3a3036'),-.26,.32,0);
 const limb=(p,m1,m2,r1,r2,l1,l2)=>{const a=new T.Group();p.add(a);add(a,cap(r1,l1-.03),m1,0,-l1/2,0);const b=new T.Group();b.position.y=-l1;a.add(b);add(b,cap(r2,l2-.05),m2,0,-l2/2,0);return[a,b]};
 const P={};
 for(const[n,z]of[['F',1],['B',-1]]){
  const[a,b]=limb(waist,top,c.long?top:skin,.085,.066,.28,.27);a.position.set(0,.47,.27*z);
  add(waist,new T.SphereGeometry(.1,14,10),top,0,.47,.25*z);add(b,new T.SphereGeometry(.095,16,12),skin,0,-.31,0);
  if(!c.long)add(a,new T.CylinderGeometry(.092,.115,.2,14),top,0,-.1,0);
  P['a'+n]=a;P['e'+n]=b;
  const[t,k]=limb(yaw,leg,c.shorts?skin:leg,.108,.085,.38,.34);t.position.set(0,.76,.12*z);if(c.shorts)add(t,new T.CylinderGeometry(.115,.135,.22,14),leg,0,-.27,0);
  const f=add(k,cap(.075,.14),shoe,.06,-.355,0);f.rotation.z=Math.PI/2;f.scale.set(.85,1,1.05);
  P['l'+n]=t;P['k'+n]=k}
 const neck=add(waist,new T.CylinderGeometry(.075,.085,.14,12),skin,0,.6,0);
 const head=new T.Group(),hg=headGroup(c.id);head.add(hg);inner.add(head);
 const lap=new T.Group();add(lap,new T.BoxGeometry(.42,.025,.32),std('#cfd3da',{metalness:.6,roughness:.3}));const sc=add(lap,new T.BoxGeometry(.42,.3,.02),std('#cfd3da',{metalness:.6,roughness:.3}),0,.15,-.17);sc.rotation.x=-.25;const gl=add(lap,new T.PlaneGeometry(.38,.25),new T.MeshBasicMaterial({color:'#f2d3bd'}),0,.155,-.15,0);gl.rotation.x=-.25;lap.visible=false;inner.add(lap);
 const aura=new T.Sprite(new T.SpriteMaterial({map:tex.glow,color:'#ffb42a',blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));aura.scale.set(3.2,3.6,1);aura.position.set(0,1.1,-.4);root.add(aura);
 S.add(root);root.visible=false;
 return{c,root,rig,inner,yaw,waist,P,head,hg,lap,aura,mats:[skin,top,leg,shirt,shoe],cur:Object.assign({},POSES.idle),face:1,flash:0}}

// aF/eF front upper/fore arm, aB/eB back, l/k thigh/shin (absolute angles, 0 down, + forward), n lean, r roll, h hip drop, c centre shift
const Z={aF:.8,eF:2.1,aB:.55,eB:1.95,lF:.38,kF:-.12,lB:-.32,kB:-.55,n:.08,r:0,h:.05,c:0};
const POSES={idle:Z,
punch:{...Z,aF:1.57,eF:1.57,aB:-.4,eB:1.6,n:.25,lF:.6,kF:0,lB:-.55,kB:-.6},
punch2:{...Z,aB:1.6,eB:1.55,aF:.1,eF:1.9,n:.32,lF:.65,kF:0,lB:-.6,kB:-.65},
upper:{...Z,aF:2.5,eF:2.9,aB:-.5,eB:1.2,n:-.18,h:-.04},wind:{...Z,aF:-.6,eF:1.1,n:-.12,h:.12},
kick:{...Z,lF:1.62,kF:1.55,n:-.35,aF:.3,eF:1.3,aB:-.7,eB:.6,lB:-.1,kB:-.2,h:0},
kwind:{...Z,lF:1.3,kF:-.3,n:-.1},
jkick:{...Z,lF:1.5,kF:1.5,lB:.9,kB:-.7,n:-.45,aF:.9,eF:1.6,aB:-1,eB:-.4,h:0},
jump:{...Z,lF:1,kF:-.5,lB:.4,kB:-1.1,aF:1.8,eF:2.4,aB:-.9,eB:-.3,h:0},
block:{...Z,aF:1.5,eF:2.85,aB:1.3,eB:2.75,n:.18,h:.14,lF:.6,kF:-.3,lB:-.4,kB:-.8},
grab:{...Z,aF:1.5,eF:1.7,aB:1.45,eB:1.65,n:.42,lF:.6,lB:-.6,kB:-.7},
lift:{...Z,aF:3,eF:3.1,aB:3.05,eB:3.2,n:-.05,h:.08,lF:.4,kF:-.15},
throw:{...Z,aF:1.9,eF:1.7,aB:1.8,eB:1.6,n:.5,lF:.7,lB:-.6,kB:-.7},
lifted:{...Z,r:1.57,aF:2.2,eF:1.6,aB:-2,eB:-1.4,lF:.7,kF:-.4,lB:-.2,kB:-.9,n:0,h:0,c:-.55},
hit:{...Z,n:-.45,aF:-.3,eF:.6,aB:-.9,eB:-.2,lF:.5,kF:.2,lB:-.1,kB:-.4},
air:{...Z,r:1.15,n:-.2,aF:1.9,eF:1.7,aB:-1.6,eB:-1.2,lF:.9,kF:.2,lB:.3,kB:-.3,h:0},
down:{...Z,r:1.55,n:0,aF:2.6,eF:2.4,aB:-.7,eB:-.4,lF:.25,kF:-.25,lB:-.05,kB:-.1,h:0,c:-.72},
getup:{...Z,h:.36,n:.7,aF:.3,eF:.2,aB:.2,eB:.4,lF:1.5,kF:-.2,lB:.2,kB:-1.4},
pin:{...Z,r:-1.25,n:.1,aF:2.4,eF:2.2,aB:1.8,eB:1.7,lF:.2,kF:-.2,lB:-.3,kB:-.6,h:0,c:-.36},
win:{...Z,aF:2.75,eF:3,aB:-2.75,eB:-3,n:-.1,h:0},
squat:{...Z,h:.42,n:.42,lF:1.75,kF:-.3,lB:1.6,kB:-.45,aF:1.3,eF:1.9,aB:1.2,eB:1.8},
swing:{...Z,aF:2.9,eF:3,aB:3,eB:3.1,lF:1.4,kF:1.4,lB:1.2,kB:1.3,n:-.35,h:0},
hip:{...Z,n:.95,aF:1.6,eF:1.9,aB:1.4,eB:1.6,lF:1,kF:.1,lB:.7,kB:-.4,h:.1},
cast:{...Z,aF:1.6,eF:1.6,aB:1.45,eB:1.5,n:.3,lF:.7,lB:-.6,kB:-.7},
power:{...Z,aF:-1.2,eF:-2.2,aB:1.2,eB:2.2,n:-.22,h:.1},
scream:{...Z,aF:-.7,eF:-.4,aB:-.9,eB:-.6,n:.5,lF:.6,lB:-.6,kB:-.7},
type:{...Z,aF:.5,eF:1.5,aB:.45,eB:1.45,n:.1,h:.06},
drop:{...Z,r:-1.35,n:0,aF:2.3,eF:2.2,aB:-2.3,eB:-2.2,lF:.3,kF:.2,lB:-.3,kB:-.2,h:0,c:-.5}};
function poseOf(f,m,freeze){const s=f.st,t=f.t,w=time;
 if(freeze>0&&s==='sp'&&t<.03)return POSES.power;
 const A=ATK[s];
 if(s==='walk'){const q=w*11,a=Math.sin(q),b=Math.sin(q+Math.PI);return{...Z,lF:.15+a*.65,kF:.05+a*.5-Math.max(0,Math.cos(q))*.7,lB:-.05+b*.65,kB:-.05+b*.5-Math.max(0,Math.cos(q+Math.PI))*.7,h:.03+Math.abs(a)*.03,n:.14}}
 if(s==='idle'){const q=Math.sin(w*5+(f.ch||0));return{...Z,h:.06+q*.03,aF:.8+q*.1,eF:2.1+q*.12,aB:.55-q*.08}}
 if(s==='upper'&&t<A.s)return POSES.wind;if(s==='kick'&&t<A.s-.03)return POSES.kwind;
 if((s==='punch'||s==='punch2'||s==='upper'||s==='kick')&&t>A.e+.05)return Z;
 if(s==='pinned'||s==='ko'){const q=s==='pinned'?Math.sin(w*30)*.12*Math.min(1,f.mash/5):Math.sin(w*2)*.03;return{...POSES.down,lF:.25+q,lB:-.05-q}}
 if(s==='stun')return{...POSES.hit,n:Math.sin(w*6)*.3,r:Math.sin(w*4)*.12};
 if(s==='dance'){const q=w*9;return{...Z,aF:2.6+Math.sin(q)*.5,eF:2.9+Math.cos(q)*.6,aB:-2.6+Math.sin(q)*.5,eB:-2.9+Math.cos(q)*.6,lF:.3+Math.sin(q)*.3,lB:-.3+Math.sin(q)*.3,kF:-.4,kB:-.7,h:.12+Math.abs(Math.sin(q))*.1,r:Math.sin(q/2)*.2}}
 if(s==='win'){const q=Math.sin(w*8);return{...POSES.win,h:-Math.max(0,q)*.12,aF:2.75+q*.2,aB:-2.75-q*.2}}
 if(s==='air'&&f.sc)return{...POSES.air,r:1.1+Math.min(1,t)*.4};
 if(s==='lifted')return{...POSES.lifted,lF:.7+Math.sin(w*20)*.4,lB:-.2-Math.sin(w*20)*.4,r:Math.min(1,t/.3)*1.57};
 if(s==='sp')switch(m.c.sp){case'swing':return POSES.swing;case'squat':return t<.6?{...POSES.squat,h:.42+Math.sin(w*40)*.02}:t<1.08?{...POSES.kick,n:-.6,lB:.5,kB:-.9}:Z;
  case'flurry':return[POSES.punch,POSES.punch2,POSES.upper][Math.floor(t/.12)%3];case'hip':return t<.25?POSES.squat:POSES.hip;case'low':return{...POSES.cast,n:.8};
  case'slam':return t<.75?POSES.jump:t<1?POSES.drop:POSES.getup;case'claude':return t<1.7?{...POSES.type,eF:1.5+Math.sin(w*40)*.15,eB:1.45+Math.cos(w*37)*.15}:POSES.win;
  case'scream':return POSES.scream;case'wifi':return{...POSES.win,n:0};case'laddu':case'egg':return Math.floor(t/.1)%2?POSES.throw:{...POSES.cast,aF:2.7,eF:3.1};default:return t<.3?POSES.wind:POSES.cast}
 return POSES[s]||Z}

function place(m,f,dt,freeze,i){
 const P=m.P,c=m.cur,to=poseOf(f,m,freeze),fast=ATK[f.st]||f.st==='grab'||f.st==='sp'?30:15,k=1-Math.exp(-dt*fast);
 for(const q in Z)c[q]+=(to[q]-c[q])*k;
 m.face+=((f.d>0?1:-1)-m.face)*(1-Math.exp(-dt*16));
 const d=f.d>0?1:-1,open=f.st==='win'||f.phase==='intro'?1.1:.5;
 m.yaw.rotation.y=Math.PI*(1-m.face)/2-open*m.face*(1);
 m.rig.scale.setScalar(f.sc||1);
 m.root.position.set(f.x,f.y,0);m.rig.position.y=(.95+c.c)*(f.sc||1);
 m.rig.rotation.z=c.r*d;
 const low=Math.max(-.1,c.h);m.yaw.position.y=-low;
 m.waist.rotation.z=-c.n;
 for(const n of['F','B']){P['a'+n].rotation.z=c['a'+n]+c.n;P['e'+n].rotation.z=c['e'+n]-c['a'+n];P['l'+n].rotation.z=c['l'+n];P['k'+n].rotation.z=c['k'+n]-c['l'+n]}
 const L=.56;m.head.position.set(Math.sin(c.n)*L*d*.9,.78-low+Math.cos(c.n)*L+.03,.1);
 m.head.rotation.z=-c.n*.55*d+(f.st==='hit'?Math.sin(time*50)*.12:0);m.hg.scale.x=d*Math.max(.25,Math.abs(m.face));
 const sc=m.c.sp==='scream'&&f.st==='sp'?1.35:1;m.hg.scale.y+=(sc-m.hg.scale.y)*.2;m.hg.scale.x*=m.hg.scale.y;
 m.lap.visible=f.st==='sp'&&m.c.sp==='claude'&&freeze<=0;m.lap.position.set(.36*d,1.02,.32);
 m.flash=Math.max(0,m.flash-dt*5);for(const q of m.mats)q.emissive.setRGB(m.flash,m.flash*.8,m.flash*.6);
 const blink=f.inv>0&&f.st!=='sp'&&Math.sin(time*40)>0;m.rig.visible=!blink;
 m.aura.material.opacity+=(((f.sp>=100||f.st==='sp')?.38+Math.sin(time*8)*.12:0)-m.aura.material.opacity)*.1;
}

const tex={};
function makeTex(){
 const rad=(st)=>canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);st.forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,128,128)});
 tex.glow=rad([[0,'rgba(255,255,255,1)'],[.3,'rgba(255,255,255,.45)'],[1,'rgba(255,255,255,0)']]);
 tex.puff=rad([[0,'rgba(255,255,255,.8)'],[.5,'rgba(255,255,255,.35)'],[1,'rgba(255,255,255,0)']]);
 tex.ring=rad([[0,'rgba(255,255,255,0)'],[.68,'rgba(255,255,255,0)'],[.84,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']]);
 tex.arc=canvasTex(128,128,g=>{g.strokeStyle='#fff';g.lineWidth=13;g.lineCap='round';for(const r of[22,46]){g.beginPath();g.arc(30,64,r,-.9,.9);g.stroke()}g.beginPath();g.arc(30,64,70,-.9,.9);g.stroke()});
 tex.star=canvasTex(128,128,g=>{g.translate(64,64);g.fillStyle='#fff';g.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10,r=i%2?26:62;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()});
}
const words={};
function word(t,col='#ffd22e'){const k=t+col;if(words[k])return words[k];const c=document.createElement('canvas').getContext('2d');c.font='72px "Lilita One",Impact,sans-serif';const w=Math.ceil(c.measureText(t).width)+60;
 const x=canvasTex(w,120,g=>{g.font=c.font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=20;g.strokeStyle=INK;g.strokeText(t,w/2,62);g.lineWidth=8;g.strokeStyle='#fff';g.strokeText(t,w/2,62);g.fillStyle=col;g.fillText(t,w/2,62)});return words[k]={x,r:w/120}}
function spawn(map,o){if(fx.length>150)return;const m=new T.Sprite(new T.SpriteMaterial({map,color:o.color||'#fff',transparent:true,depthWrite:false,depthTest:o.top?false:true,blending:o.add?T.AdditiveBlending:T.NormalBlending,rotation:o.rot||0,toneMapped:false}));m.position.set(o.x,o.y,o.z??.5);const s=o.s||.3,r=o.ratio||1;m.scale.set(s*r,s,1);if(o.top)m.renderOrder=50;S.add(m);fx.push(Object.assign({m,t:0,life:.5,vx:0,vy:0,g:0,grow:0,r},o,{s}))}
const pop=(t,x,y,col,s=.55)=>{const w=word(t,col),half=Math.max(.1,Math.tan(C.fov*Math.PI/360)*C.aspect*(camD-1)-s*w.r*.62);x=camX+Math.max(-half,Math.min(half,x-camX));spawn(w.x,{x,y,z:1,s,ratio:w.r,life:.75,vy:.7,rot:rnd(-.2,.2),top:1,punch:1})};
const burst=(x,y,n,col,sp=4,map=tex.star,o={})=>{for(let i=0;i<(calm?n/3:n);i++){const a=rnd(0,6.28);spawn(map,Object.assign({x,y,z:rnd(.1,.7),s:rnd(.08,.2),color:col,vx:Math.cos(a)*rnd(.3,1)*sp,vy:Math.sin(a)*rnd(.3,1)*sp+1,g:9,life:rnd(.3,.65)},o))}};
const COL={fire:'#ff7a1e',water:'#5cd0ff',wifi:'#58f2a5',scream:'#ff9ad0',card:'#ff2a3d',laddu:'#ffae2b',egg:'#ffd94a',chappal:'#ffcf9a',duck:'#ffe14a'};
function onEvent(e){const[,k,x,y,v]=e;
 if(k==='hit'||k==='big'){const b=k==='big';spawn(tex.star,{x,y,z:.7,s:b?1.3:.75,color:b?'#ffe14a':'#fff',life:.14,rot:rnd(0,3),add:1});burst(x,y,b?14:7,b?'#ffb02e':'#fff2c0',b?6:4);if(v)pop(v,x,y+.55,b?'#ff5a3c':'#ffd22e',b?.62:.42);shake=Math.max(shake,b?.16:.06)}
 if(k==='block'){spawn(tex.ring,{x,y,s:.6,color:'#8fe3ff',life:.2,grow:3,add:1})}
 if(k==='land'||k==='slam'){const b=k==='slam';shake=Math.max(shake,b?.4:.16);for(let i=0;i<(b?18:8);i++)spawn(tex.puff,{x:x+rnd(-.4,.4),y:.12,z:rnd(-.5,.8),s:rnd(.3,.6),vx:rnd(-1,1)*(b?5:2.2),vy:rnd(.2,1),grow:1.2,life:.6,color:'#d8fff6'});if(b){spawn(tex.ring,{x,y:.4,s:1,grow:9,life:.45,color:'#ffd22e',add:1});burst(x,.3,22,'#ffb02e',7)}}
 if(k==='rope')ropeKick[x>0?1:0]=1;
 if(k==='splat'){burst(x,y,v==='egg'||v==='water'||v==='fire'?14:7,COL[v]||'#fff',4,v==='card'?tex.star:tex.puff,{s:rnd(.14,.3)});}
 if(k==='special'){zoomT=.95;zoomI=v}
 if(k==='kickout'){pop('KICK OUT!',x,2.1,'#58f2a5',.7);burst(x,1,16,'#58f2a5',5)}
 if(k==='over'){for(let i=0;i<70;i++)spawn(tex.puff,{x:rnd(-4,4),y:rnd(3,7),z:rnd(-1,1.5),s:rnd(.08,.2),color:['#ffd22e','#ff4f5e','#58f2a5','#5cc8ff'][i%4],vy:-rnd(.5,1.5),vx:rnd(-.6,.6),life:rnd(2,4),g:.6})}
}
function prMesh(k){const g=new T.Group(),B=T.MeshBasicMaterial;
 const spr=(map,col,s,x=0,y=0,a=1)=>{const q=new T.Sprite(new T.SpriteMaterial({map,color:col,transparent:true,depthWrite:false,blending:a?T.AdditiveBlending:T.NormalBlending,toneMapped:false}));q.scale.set(s,s,1);q.position.set(x,y,.2);g.add(q);return q};
 if(k==='fire'){spr(tex.glow,'#ff4d10',2.4);spr(tex.glow,'#ffb02e',1.4,0,-.1);spr(tex.glow,'#fff3b0',.7,0,-.15)}
 else if(k==='water'){spr(tex.puff,'#2f9df0',2.3,0,0,0);spr(tex.puff,'#9be8ff',1.5,0,.2,0);spr(tex.glow,'#fff',.8,.2,.4)}
 else if(k==='wifi'){spr(tex.arc,'#58f2a5',1.3);spr(tex.glow,'#58f2a5',1.6)}
 else if(k==='scream'){spr(tex.ring,'#ffb3dc',1.5);spr(tex.ring,'#fff',.9)}
 else if(k==='card'){add(g,new T.BoxGeometry(.3,.42,.03),new B({color:'#ff1f35',toneMapped:false}));spr(tex.glow,'#ff1f35',1.2)}
 else if(k==='laddu'){add(g,new T.IcosahedronGeometry(.2,1),std('#f29a1f',{flatShading:true}));for(let i=0;i<6;i++)add(g,new T.SphereGeometry(.03,6,5),std('#3f8f3a'),Math.cos(i)*.17,Math.sin(i)*.17,.1)}
 else if(k==='egg')add(g,new T.SphereGeometry(.13,14,10),std('#fff6e6')).scale.set(1.3,1,1);
 else if(k==='chappal'){const s=add(g,new T.CapsuleGeometry(.1,.26,4,10),std('#3a6fe0'));s.scale.z=.35;const q=add(g,new T.TorusGeometry(.09,.02,6,12,Math.PI),std('#fff'),0,.05,.04);q.rotation.x=.6}
 else if(k==='duck'){const y=std('#ffd21f',{roughness:.25});add(g,new T.SphereGeometry(.75,22,16),y).scale.set(1.2,.85,1);add(g,new T.SphereGeometry(.48,20,14),y,.5,.75,0);add(g,new T.SphereGeometry(.2,12,8),std('#ff7a1e'),.98,.7,.05).scale.set(1.2,.45,1);for(const z of[.36,-.36])add(g,new T.SphereGeometry(.07,8,8),std('#111'),.72,.92,z);add(g,new T.ConeGeometry(.3,.5,10),y,-.95,.3,0).rotation.z=.9}
 S.add(g);return g}

function arena(){
 S.background=new T.Color('#1a0a2b');S.fog=new T.Fog('#2a0f3e',13,34);
 S.add(new T.HemisphereLight('#ffe9d6','#5a2a6e',1.25));
 const key=new T.SpotLight('#fff1d8',190,30,.62,.5,1.7);key.position.set(1.5,10,6.5);key.target.position.set(0,.5,0);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.radius=5;S.add(key,key.target);
 for(const[c,x]of[['#ff3f86',-6],['#22c9ff',6]]){const l=new T.DirectionalLight(c,2.6);l.position.set(x,3.5,-6);S.add(l)}
 ring=new T.Group();S.add(ring);
 const mat=canvasTex(1024,720,(g,w,h)=>{const q=g.createRadialGradient(w/2,h/2,60,w/2,h/2,620);q.addColorStop(0,'#1fbfb4');q.addColorStop(1,'#0c7f8b');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=9;g.strokeRect(34,34,w-68,h-68);g.beginPath();g.arc(w/2,h/2,215,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.09)';for(let i=0;i<16;i++){g.beginPath();g.moveTo(w/2,h/2);g.arc(w/2,h/2,210,i*.3927,i*.3927+.196);g.fill()}g.textAlign='center';g.fillStyle='#fff';g.font='112px "Lilita One",Impact,sans-serif';g.fillText('SQUAD',w/2,h/2-4);g.fillStyle='#ffd22e';g.fillText('DANGAL',w/2,h/2+100)});
 const fl=add(ring,new T.BoxGeometry(9.8,.24,6.6),[1,1,0,1,1,1].map((x,i)=>i===2?std('#fff',{map:mat,roughness:.8}):std('#c92a3e')),0,-.12,0,0);fl.receiveShadow=true;
 const ap=canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#c4203a';g.fillRect(0,0,w,h);g.fillStyle='#ffc61f';g.fillRect(0,0,w,12);g.font='76px "Lilita One",Impact,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('DHISHOOM   ★   PATAK   ★   DHADAAM',w/2,h/2+8)});
 add(ring,new T.PlaneGeometry(9.8,1.1),new T.MeshStandardMaterial({map:ap,roughness:.9}),0,-.78,3.31,0);
 const pm=std('#f2f2f5',{metalness:.5,roughness:.3});
 for(const x of[-4.7,4.7])for(const z of[-3.1,3.1]){add(ring,new T.CylinderGeometry(.09,.09,1.9,12),pm,x,.85,z);for(const y of[.55,1,1.45])add(ring,new T.SphereGeometry(.13,10,8),std(x<0?'#ff3f86':'#22b9ff'),x,y,z,0)}
 for(const y of[.55,1,1.45]){for(const z of[-3.1,3.1]){const m=std('#ffc61f',{transparent:z>0,opacity:z>0?.25:1,depthWrite:z<0});const r=add(ring,new T.CylinderGeometry(.032,.032,9.4,8),m,0,y,z,0);r.rotation.z=Math.PI/2;if(z>0)front.push(r)}
  for(const s of[0,1]){const x=s?4.7:-4.7,r=add(ring,new T.CylinderGeometry(.032,.032,6.2,8),std('#ffc61f'),x,y,0,0);r.rotation.x=Math.PI/2;ropes.push({r,s,x})}}
 const gr=add(S,new T.PlaneGeometry(60,40),std('#241038',{roughness:.5}),0,-1.35,-4,0);gr.rotation.x=-Math.PI/2;
 // big screen
 screenC=document.createElement('canvas');screenC.width=768;screenC.height=320;screenG=screenC.getContext('2d');screenTex=new T.CanvasTexture(screenC);screenTex.colorSpace=T.SRGBColorSpace;
 add(S,new T.BoxGeometry(9.2,4.1,.3),std('#120819'),0,6,-11.2,0);add(S,new T.PlaneGeometry(8.9,3.7),new T.MeshBasicMaterial({map:screenTex,toneMapped:false,fog:false}),0,6,-11.02,0);
 // truss and beams
 const tm=std('#8d86a3',{metalness:.7,roughness:.35});for(const y of[6.6,7.1])add(S,new T.CylinderGeometry(.05,.05,15,6),tm,0,y,-3.6,0).rotation.z=Math.PI/2;for(let i=-9;i<=9;i++)add(S,new T.CylinderGeometry(.03,.03,.75,5),tm,i*.8,6.85,-3.6,0).rotation.z=i%2?.7:-.7;
 const bg=new T.ConeGeometry(1.5,9,20,1,true);bg.translate(0,-4.5,0);const bt=canvasTex(4,128,g=>{const q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,4,128)});
 ['#ff3f86','#ffc61f','#58f2a5','#22b9ff','#c77bff','#ff7a1e'].forEach((c,i)=>{const b=new T.Mesh(bg,new T.MeshBasicMaterial({map:bt,color:c,transparent:true,opacity:.3,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));b.position.set(-6+i*2.4,6.5,-3.7);S.add(b);spots.push(b);const l=new T.Sprite(new T.SpriteMaterial({map:tex.glow,color:c,blending:T.AdditiveBlending,depthWrite:false,fog:false}));l.position.set(-6+i*2.4,6.5,-3.6);l.scale.set(1.3,1.3,1);S.add(l)});
 // crowd: the rest of the squad in the front row, silhouettes behind
 ROSTER.forEach((c,i)=>{const cm=std(dark(c.top,.42)),g=new T.Group(),b=add(g,new T.CapsuleGeometry(.24,.5,4,10),cm,0,-.35,0,0);const h=headGroup(c.id,2,.78);h.children.forEach(q=>q.material.color.setScalar(.72));h.position.set(0,.12,.12);g.add(h);const a=[-1,1].map(s=>{const q=add(g,new T.CapsuleGeometry(.06,.42,4,8),cm,s*.3,.1,.05,0);return q});g.position.set(0,0,-4.4);S.add(g);crowd.push({id:c.id,g,a,p:rnd(0,6)})});
 const N=230,im=new T.InstancedMesh(new T.SphereGeometry(.27,8,6),std('#4b2a66'),N),ib=new T.InstancedMesh(new T.CapsuleGeometry(.3,.5,3,6),std('#3a1f54'),N),M=new T.Matrix4(),K=new T.Color();for(let i=0;i<N;i++){const r=Math.floor(i/46),x=(i%46-22.5)*.62+(r%2)*.3+rnd(-.08,.08),y=.25+r*.62+rnd(-.08,.08),z=-5.7-r*.95;M.makeTranslation(x,y,z);im.setMatrixAt(i,M);M.makeTranslation(x,y-.62,z);ib.setMatrixAt(i,M);im.setColorAt(i,K.setHSL(.06,.25,rnd(.25,.42)));ib.setColorAt(i,K.setHSL(rnd(0,1),.45,rnd(.25,.45)))}S.add(im,ib);
 for(let i=0;i<26;i++){const l=new T.Sprite(new T.SpriteMaterial({map:tex.glow,color:'#fff',blending:T.AdditiveBlending,depthWrite:false}));l.position.set(rnd(-13,13),rnd(.8,3),rnd(-9.5,-6));l.scale.set(.35,.35,1);S.add(l);crowd.flash=(crowd.flash||[]).concat(l)}
}
let scr='';function screen(a,b,col='#ffd22e'){const k=a+b;if(k===scr)return;scr=k;const g=screenG,w=768,h=320;const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#ff2f6d');q.addColorStop(.5,'#7b1fa8');q.addColorStop(1,'#1b6fe0');g.fillStyle=q;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.16)';for(let y=0;y<h;y+=6)g.fillRect(0,y,w,2);g.textAlign='center';g.textBaseline='middle';const fit=(t,y,s,c)=>{do{g.font=s+'px "Lilita One",Impact,sans-serif';s-=4}while(g.measureText(t).width>w-50);g.lineWidth=12;g.lineJoin='round';g.strokeStyle='#1b0a2b';g.strokeText(t,w/2,y);g.fillStyle=c;g.fillText(t,w/2,y)};fit(a,b?120:160,110,'#fff');if(b)fit(b,232,84,col);screenTex.needsUpdate=true}

async function init(cv){
 R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
 S=new T.Scene();C=new T.PerspectiveCamera(40,1,.1,60);makeTex();
 await Promise.all(ROSTER.map(async c=>{const im=new Image();im.src=HEADS[c.id].src;await im.decode();const o=16,mk=()=>{const k=document.createElement('canvas');k.width=im.width+2*o;k.height=im.height+2*o;return k},a=mk(),g=a.getContext('2d');for(let q=0;q<6.28;q+=.2)g.drawImage(im,o+Math.cos(q)*11,o+Math.sin(q)*11);g.globalCompositeOperation='source-in';g.fillStyle=INK;g.fillRect(0,0,a.width,a.height);const b=mk(),h=b.getContext('2d');h.drawImage(a,0,0);h.drawImage(im,o,o);const tx=k=>{const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};heads[c.id]={c:b,tex:tx(b),ink:tx(a),im}}));
 arena();screen('SQUAD DANGAL','AAJA MAIDAN MEIN')}
const model=id=>models[id]||(models[id]=[]);
function getModel(id,slot){const k=id+'_'+slot;return models[k]||(models[k]=build(ROSTER.find(r=>r.id===id)))}
function size(w,h){W=w;H=h;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}

// st: {f:[..],pr:[..],freeze,phase,pt,menu}
function draw(st,dt){
 time+=dt;const slow=st.freeze>0?dt*.35:dt;
 for(const k in models)if(models[k].root)models[k].root.visible=false;
 st.f.forEach((f,i)=>{const m=getModel(f.ch,i);m.root.visible=true;f.phase=st.phase;place(m,f,dt,st.freeze,i)});
 const ids=st.f.map(f=>f.ch);let q=0;const cr=crowd.filter(c=>{c.g.visible=!ids.includes(c.id);return c.g.visible});cr.forEach((c,i)=>{const e=st.hype||0,b=Math.abs(Math.sin(time*(3+e*5)+c.p));c.g.position.set((i-(cr.length-1)/2)*.98,.3+b*(.08+e*.25),-4.5-(i%2)*.55);c.a[0].rotation.z=2.7-b*.5;c.a[1].rotation.z=-2.7+b*.5;c.a[0].position.y=c.a[1].position.y=.12+b*.1});
 if(!calm)crowd.flash.forEach(l=>{if(Math.random()<.02)l.material.opacity=1;l.material.opacity*=.86});
 spots.forEach((b,i)=>{b.rotation.z=Math.sin(time*.7+i*1.3)*.45;b.rotation.x=-.12+Math.sin(time*.5+i)*.25});
 ropes.forEach(r=>{ropeKick[r.s]*=.985;r.r.position.x=r.x+(r.s?1:-1)*Math.sin(time*40)*.12*ropeKick[r.s]});
 front.forEach(r=>r.visible=!st.menu&&zoomT<=0);
 // projectiles
 const seen=new Set();for(const p of st.pr){seen.add(p.id);let m=prs.get(p.id);if(!m){m=prMesh(p.k);prs.set(p.id,m)}m.position.set(p.x,p.y,.15);const d=p.vx<0?-1:1;if(p.k==='wifi'||p.k==='duck')m.scale.x=d;if(p.k==='wifi')m.children[0].material.rotation=d<0?Math.PI:0;if(p.k==='scream'){const s=1+Math.sin(time*30)*.15;m.scale.set(s*.6,s,1)}if(['card','laddu','egg','chappal'].includes(p.k))m.rotation.z-=dt*14*d;if((p.k==='fire'||p.k==='water')&&st.freeze<=0)for(let i=0;i<2;i++)spawn(tex.puff,{x:p.x+rnd(-.3,.3),y:p.y+rnd(-.6,.5),s:rnd(.25,.6),color:p.k==='fire'?['#ff5a1e','#ffc02e'][i]:['#5cd0ff','#fff'][i],add:p.k==='fire',vy:rnd(.5,2),vx:-p.vx*.1,life:.4})}
 for(const[k,m]of prs)if(!seen.has(k)){S.remove(m);prs.delete(k)}
 // trails
 st.f.forEach((f,i)=>{if(f.st!=='sp'||st.freeze>0)return;const k=ROSTER.find(r=>r.id===f.ch).sp;if(k==='low')spawn(tex.star,{x:f.x+rnd(-.3,.3),y:rnd(.1,.9),s:rnd(.15,.35),color:'#8ff4ff',add:1,life:.25});if((k==='hip'||k==='squat'||k==='swing')&&f.t>.25)spawn(tex.puff,{x:f.x-f.d*.4,y:f.y+rnd(.4,1.3),s:.4,color:'#ffd22e',add:1,life:.3});
  if(k==='swing'){vine.visible=true;const a=V(f.x*.3,7,0),b=V(f.x+f.d*.12,f.y+2.0,0),l=a.distanceTo(b);vine.position.copy(a).add(b).multiplyScalar(.5);vine.scale.y=l;vine.rotation.z=Math.atan2(a.x-b.x,a.y-b.y)*-1;vineOn=2}});
 if(vineOn>0){if(--vineOn===0)vine.visible=false}
 st.f.forEach(f=>{if((f.st==='stun'||f.st==='ko')&&Math.random()<.25){const a=time*6;spawn(tex.star,{x:f.x+(f.st==='ko'?-f.d*.8:0)+Math.cos(a)*.35,y:f.st==='ko'?.8:2.15,z:.4+Math.sin(a)*.2,s:.16,color:'#ffe14a',life:.35})}});
 for(const p of fx){p.t+=slow;p.vy-=p.g*slow;p.m.position.x+=p.vx*slow;p.m.position.y+=p.vy*slow;const u=p.t/p.life;let s=p.s+p.grow*p.t;if(p.punch)s*=u<.15?.5+u*5:1.25-Math.min(.25,(u-.15)*1.2);p.m.scale.set(s*p.r,s,1);p.m.material.opacity=u<.6?1:Math.max(0,1-(u-.6)/.4)}
 fx=fx.filter(p=>{if(p.t<p.life)return true;S.remove(p.m);p.m.material.dispose();return false});
 // camera
 const a=st.f[0],b=st.f[1]||a;let tx,ty=1.35,td,cy=2.1;const tan=Math.tan(C.fov*Math.PI/360)*C.aspect,fit=s=>s/tan;
 if(st.menu){tx=st.menu==='solo'?a.x:0;td=Math.max(fit(st.menu==='solo'?1.1:2.3),4.6);ty=st.menuY??1.15;cy=1.6}
 else{tx=(a.x+b.x)/2;const hi=Math.max(a.y,b.y);td=Math.max(5.2,Math.min(13,Math.max(fit(Math.abs(a.x-b.x)/2+.98),(3.1+hi*.8)/(2*Math.tan(C.fov*Math.PI/360)))));ty=1.2+hi*.3;
  if(st.phase==='intro'){const u=Math.min(1,st.pt/2.2);td+=5*(1-u)*(1-u);tx+=Math.sin((1-u)*2)*3;cy=2.1+(1-u)*2.5}
  if(st.phase==='over'&&st.win>=0){tx=st.f[st.win].x;td=Math.max(4.4,fit(1.35));ty=.55;}}
 zoomT=Math.max(0,zoomT-dt);if(zoomT>0&&!st.menu&&st.f[zoomI]){const f=st.f[zoomI];tx=f.x+f.d*.25;td=Math.max(3.3,fit(.85));ty=1.35;cy=1.3}
 const k=1-Math.exp(-dt*(zoomT>0?14:8));camX+=(tx-camX)*k;camD+=(td-camD)*k;camY+=(ty-camY)*k;C.userData.y=(C.userData.y??cy)+(cy-(C.userData.y??cy))*k;
 shake*=Math.exp(-dt*9);const j=calm?0:shake;C.position.set(camX*.96+rnd(-j,j),C.userData.y+rnd(-j,j),camD);C.lookAt(camX,camY,0);
 if(!vine.parent)S.add(vine);R.render(S,C)}
const vine=new T.Mesh(new T.CylinderGeometry(.035,.035,1,8),new T.MeshStandardMaterial({color:'#e8c58a',roughness:.9}));vine.visible=false;let vineOn=0;
return{init,draw,size,onEvent,screen,heads,flash:i=>{},hit:(f,slot)=>{const m=getModel(f.ch,slot);m.flash=1},project:(x,y)=>{const v=V(x,y,0).project(C);return[(v.x+1)/2*W,(1-v.y)/2*H]},reset:()=>{for(const m of prs.values())S.remove(m);prs.clear();zoomT=0}}
})();
