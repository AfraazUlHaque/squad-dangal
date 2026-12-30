// Squad Dangal: roster and fight rules. No drawing here, so the host phone can run it and send results to the other phone.
const ROSTER=[
{id:1,name:'Dangling Daud',move:'Dangling Swing',say:'Oouch!',sp:'swing',top:'#28407f',pat:'denim',inner:'#7d2036',long:1,leg:'#4b4d55',shoe:'#7c8064',scarf:'bw'},
{id:2,name:'Freaky Faizan',move:'Freaky Squat Kick',say:'Egh!',sp:'squat',top:'#a81c35',leg:'#a39a8c',shoe:'#333333'},
{id:3,name:'Arey Abuzar',move:'Arey Arey Combo',say:'',sp:'flurry',top:'#4c6aa0',leg:'#23262e',shoe:'#eeeeee'},
{id:4,name:'Hottie Hisham',move:'Heatwave',say:'',sp:'fire',top:'#94614f',long:1,leg:'#39435a',shoe:'#eeeeee'},
{id:5,name:'Alpha Afraj',move:'Alpha Slam',say:'',sp:'slam',top:'#2a2d36',pat:'quilt',long:1,leg:'#1d1e25',shoe:'#e8e8e8'},
{id:6,name:'Saxy Shahan',move:'Claude Prompt',say:'',sp:'claude',top:'#2b2c33',pat:'btn',leg:'#6d7686',shoe:'#f2f2f2'},
{id:7,name:'FaiFarhaan',move:'Full Signal',say:'',sp:'wifi',top:'#cfcad6',pat:'motif',long:1,kurta:1,leg:'#f1ece0',shoe:'#7a4a28'},
{id:8,name:'Savy Sameer',move:'Red Card',say:'',sp:'card',skin:'#c08a66',top:'#f1f1ef',pat:'vline',leg:'#2d3340',shoe:'#e4e4e4'},
{id:9,name:'Faizu',move:'Sonic Cheekh',say:'',sp:'scream',skin:'#a46a45',top:'#f0a9a6',pat:'check',leg:'#d9d6d2',shoe:'#4a4c52'},
{id:11,name:'Sweetie Shadaan',move:'Laddu Barsaat',say:'',sp:'laddu',top:'#f3efe4',pat:'lan',long:1,hood:1,leg:'#34405c',shoe:'#ffffff'},
{id:12,name:'Andu Adnan',move:'Anda Attack',say:'',sp:'egg',top:'#24262b',leg:'#8a8d94',shoe:'#ffffff'},
{id:13,name:'Assy Ayaaz',move:'Hip Attack',say:'',sp:'hip',skin:'#a66c49',top:'#20222a',leg:'#1c2233',shorts:1,shoe:'#5b6070',scarf:'long'},
{id:14,name:'Aabi',move:'Aab ka Toofan',say:'',sp:'water',top:'#cfc8dc',pat:'btn',long:1,leg:'#2a2b33',shoe:'#4a2c1c'},
{id:15,name:'Shorty Shams',move:'Short Circuit',say:'',sp:'low',top:'#4d533c',pat:'zip',long:1,leg:'#3a3f4c',shoe:'#8b6b45',scarf:'olive',bag:1}];

const EDGE=4,GRAV=18;
// s,e = active window; end = total time; r = reach
const ATK={
punch:{s:.08,e:.17,end:.27,r:1.05,dmg:5,kb:1.2,snd:'DHAP!'},
punch2:{s:.08,e:.17,end:.28,r:1.1,dmg:5,kb:1.2,snd:'PHAAD!'},
upper:{s:.12,e:.24,end:.46,r:1.15,dmg:9,kb:3,launch:4.4,snd:'DHISHOOM!'},
kick:{s:.15,e:.27,end:.46,r:1.35,dmg:8,kb:3.6,snd:'THAD!'},
jkick:{s:.04,e:9,end:9,r:1.15,dmg:10,kb:4,launch:3.6,snd:'DHADAAM!'}};
const FREE={idle:1,walk:1,block:1};
const LINES=['isko abhi ke abhi gira do','ek zordaar move likho, bug free','mujhe jitao, step by step','opponent.exe ko band karo'];

function newFighter(ch,x,d){return{ch,x,y:0,vx:0,vy:0,d,st:'idle',t:0,hp:100,sp:0,sc:1,scT:0,hit:0,combo:0,comboT:0,inv:0,kos:0,mash:0,ex:0,n:0}}
function newGame(a,b){return{f:[newFighter(a,-1.7,1),newFighter(b,1.7,-1)],pr:[],ev:[],eid:0,time:0,freeze:0,phase:'intro',pt:0,count:0,win:-1}}
const spOf=f=>ROSTER.find(r=>r.id===f.ch).sp;
function ev(G,k,x=0,y=0,v=''){G.ev.push([++G.eid,k,+x.toFixed(2),+y.toFixed(2),v]);if(G.ev.length>14)G.ev.shift()}
function set(f,st){f.st=st;f.t=0;f.hit=0}

function damage(G,i,dmg,o={}){ // fighter i takes damage
 const f=G.f[i],a=G.f[1-i];
 if(f.inv>0||['down','getup','ko','lifted','pinned','win','pin'].includes(f.st)||(f.st==='sp'&&f.t<(spOf(f)==='claude'?1.75:.55))&&!o.force)return false;
 const from=o.from??a.x,facing=(from-f.x)*f.d>=0;
 if(f.st==='block'&&facing&&!o.noblock){f.hp=Math.max(1,f.hp-dmg*.15);f.vx=-f.d*2;f.sp=Math.min(100,f.sp+dmg*.6);a.sp=Math.min(100,a.sp+dmg*.4);ev(G,'block',f.x+f.d*.4,1.2);return true}
 if(f.sc<1)dmg*=1.35;
 f.hp-=dmg;f.sp=Math.min(100,f.sp+dmg*1.1);if(!o.special)a.sp=Math.min(100,a.sp+dmg*1.7);
 const dir=Math.sign(f.x-from)||a.d;f.d=-dir;
 ev(G,dmg>7?'big':'hit',f.x-dir*.2,f.y+1.25,o.snd||'');
 if(dmg>7&&G.freeze<=0)G.freeze=.07;
 if(f.hp<=0){f.hp=0;set(f,'air');f.vx=dir*3.5;f.vy=5}
 else if(o.launch||f.y>.05){set(f,'air');f.vx=dir*(o.kb||2);f.vy=o.launch||3}
 else{set(f,o.stun?'stun':'hit');f.ex=o.stun||.3;f.vx=dir*(o.kb||1)}
 return true}

function shoot(G,i,k,o){const f=G.f[i];G.pr.push(Object.assign({k,o:i,x:f.x+f.d*.6,y:1.2,vx:f.d*6,vy:0,g:0,r:.55,dmg:8,life:2,id:++G.eid,opt:{}},o))}

function special(G,i,dt){
 const f=G.f[i],o=G.f[1-i],k=spOf(f),t=f.t,near=(r,h=1.4)=>Math.abs(o.x-f.x)<r&&Math.abs(o.y-f.y)<h,end=()=>{f.y=Math.max(0,f.y);set(f,f.y>0?'jump':'idle');f.inv=.15};
 const once=(r,dmg,opt)=>{if(!f.hit&&near(r)&&damage(G,1-i,dmg,Object.assign({special:1,noblock:1},opt)))f.hit=1};
 const at=(ts,fn)=>{if(f.n<ts.length&&t>=ts[f.n]){f.n++;fn(f.n)}};
 switch(k){
 case'swing':if(t>.25&&t<1.15){const u=(t-.25)/.9;f.x+=f.d*6.5*dt;f.y=1.5-1.3*Math.sin(u*Math.PI);once(1.15,25,{launch:5.5,kb:5,snd:'JHOOOL!'})}else if(t<=.25)f.y=t/.25*1.5;else end();break;
 case'squat':if(t>.6&&t<1.05){f.x+=f.d*8*dt;f.y=.45*Math.sin((t-.6)/.45*Math.PI);once(1.45,27,{launch:5,kb:6,snd:'PHATAAK!'})}else if(t>=1.05){f.y=0;if(t>1.3)end()}break;
 case'flurry':if(t<1.5){if(Math.abs(o.x-f.x)>.8)f.x+=f.d*4.5*dt;at([.12,.34,.56,.78,1,1.25],n=>{if(near(1.35))damage(G,1-i,n<6?3:7,{special:1,noblock:1,stun:.5,kb:n<6?.2:5,launch:n<6?0:5,snd:n%2?'AREY!':'AREY AREY!'})})}else end();break;
 case'hip':if(t>.25&&t<.85){f.x+=f.d*7*dt;f.y=.7*Math.sin((t-.25)/.6*Math.PI);once(1.05,24,{launch:4.5,kb:6.5,snd:'DHAAM!'})}else if(t>=.85){f.y=0;end()}break;
 case'low':f.sc=t<1.1?.42:1;f.scT=0;if(t>.2&&t<1.1){f.x+=f.d*8.5*dt;once(.8,24,{launch:7,kb:1.5,snd:'ZZZAP!'});if(Math.abs(f.x)>=EDGE-.05)f.d*=-1}else if(t>=1.1){f.sc=1;end()}break;
 case'slam':if(t<.75){f.y=4.2*Math.sin(t/.75*Math.PI/2);f.x+=(o.x-f.x)*Math.min(1,dt*7)}else if(t<.98)f.y=4.2*(1-(t-.75)/.23);else if(!f.hit){f.hit=1;f.y=0;ev(G,'slam',f.x,.1);if(near(1.8,.9))damage(G,1-i,27,{special:1,noblock:1,launch:5,kb:4,snd:'BHOOKAMP!'})}else if(t>1.35)end();break;
 case'fire':at([.3],()=>shoot(G,i,'fire',{y:.7,vx:f.d*5.5,r:.75,dmg:24,opt:{launch:4.5,kb:4,snd:'GARAM!'}}));if(t>.85)end();break;
 case'water':at([.3],()=>shoot(G,i,'water',{y:.8,vx:f.d*5,r:.9,dmg:24,opt:{launch:4,kb:6,snd:'CHHAPAAK!'}}));if(t>.85)end();break;
 case'wifi':at([.2,.45,.7],n=>shoot(G,i,'wifi',{vx:f.d*7,r:.6,dmg:8,opt:n<3?{stun:.7,kb:.5,snd:'PING!'}:{launch:4,kb:4,snd:'999+ PING!'}}));if(t>1)end();break;
 case'scream':at([.15,.35,.55,.75],n=>shoot(G,i,'scream',{y:1.5,vx:f.d*8,r:.65,dmg:6,opt:n<4?{stun:.6,kb:.8,snd:'AAAA!'}:{launch:4,kb:5,snd:'AAAAAAA!'}}));if(t>1.05)end();break;
 case'card':at([.4],()=>shoot(G,i,'card',{vx:f.d*10,r:.45,dmg:14,opt:{stun:2.2,kb:1,snd:'RED CARD!'}}));if(t>.75)end();break;
 case'laddu':at([.15,.35,.55,.75],n=>{const v=Math.max(1.5,Math.min(6,Math.abs(o.x-f.x)*1.15))+(n-2.5)*.4;shoot(G,i,'laddu',{y:1.6,vx:f.d*v,vy:6,g:14,r:.6,dmg:7.5,opt:n<4?{stun:.6,kb:.4,snd:'MEETHA!'}:{launch:4,kb:3,snd:'LADDU!'}})});if(t>1.05)end();break;
 case'egg':at([.12,.27,.42,.57,.72,.87],n=>shoot(G,i,'egg',{y:1.5,vx:f.d*9,vy:.6,g:2.5,r:.45,dmg:4.4,opt:n<6?{stun:.4,kb:.4,snd:'PHACHAK!'}:{launch:4,kb:4,snd:'ANDA!'}}));if(t>1.1)end();break;
 case'claude':
  at([.05,1.7],n=>{if(n===1){f.ex=Math.floor(Math.random()*4);ev(G,'prompt',f.x,2.4,LINES[f.ex]);return}
   const r=Math.random();
   if(r<.3){ev(G,'answer',f.x,2.4,'Done! 12 chappal deploy kar di.');for(let q=0;q<12;q++)G.pr.push({k:'chappal',o:i,x:o.x+(Math.random()-.5)*1.6,y:4.5+q*.55,vx:0,vy:-3,g:9,r:.55,dmg:2.7,life:3,id:++G.eid,opt:{stun:.35,kb:.1,snd:'CHATAAK!'}})}
   else if(r<.58){ev(G,'answer',f.x,2.4,'Yeh lo, ek production-ready duck.');G.pr.push({k:'duck',o:i,x:o.x,y:6.5,vx:0,vy:-1,g:12,r:1.15,dmg:27,life:3,id:++G.eid,opt:{launch:3.5,kb:2,snd:'QUACK!'}})}
   else if(r<.78){ev(G,'answer',f.x,2.4,'Opponent ko dance mode mein daal diya.');if(damage(G,1-i,8,{special:1,noblock:1,snd:'NAACH!'})&&o.hp>0&&o.st!=='air'){set(o,'dance');o.ex=3}}
   else if(r<.93){ev(G,'answer',f.x,2.4,'File compress ho gayi: 50% size.');if(damage(G,1-i,10,{special:1,noblock:1,snd:'CHHOTU!'})){o.sc=.5;o.scT=6}}
   else{ev(G,'answer',f.x,2.4,'Limit khatam! 5 ghante baad aana.');set(f,'stun');f.ex=1.2;f.sp=45}});
  if(f.st==='sp'&&t>2.1)end();break;}
}

function stepFighter(G,i,I,dt){
 const f=G.f[i],o=G.f[1-i];f.t+=dt;f.inv=Math.max(0,f.inv-dt);f.comboT-=dt;
 if(f.scT>0)f.scT-=dt;else if(f.st!=='sp')f.sc=1;
 const face=()=>{if(Math.abs(o.x-f.x)>.1)f.d=Math.sign(o.x-f.x)};
 const act=()=>{
  if(I.s&&f.sp>=100){face();set(f,'sp');f.sp=0;f.n=0;f.vx=0;G.freeze=.95;ev(G,'special',f.x,1.4,i);return 1}
  if(I.g){face();if(o.st==='ko'&&Math.abs(o.x-f.x)<1.5&&f.y===0){set(f,'pin');set(o,'pinned');o.mash=0;f.x=o.x;f.vx=o.vx=0;G.count=0;ev(G,'pin',f.x,.5);return 1}set(f,'grab');f.vx=0;ev(G,'whoosh');return 1}
  if(I.p){face();const c=f.comboT>0?f.combo:0;set(f,['punch','punch2','upper'][c]);f.combo=(c+1)%3;f.comboT=.6;f.vx=f.d*1.6;ev(G,'whoosh');return 1}
  if(I.k){face();set(f,'kick');f.vx=f.d*1;ev(G,'whoosh');return 1}};
 if(f.st==='lifted'&&o.st!=='lift'){set(f,'air');f.ex=0;f.vy=1}
 if(f.st==='pinned'&&o.st!=='pin')set(f,'getup');
 switch(f.st){
 case'idle':case'walk':case'block':
  face();if(act())break;
  if(I.dn){if(f.st!=='block')set(f,'block');f.vx*=.7;break}
  if(I.u){set(f,'jump');f.vy=6.6;f.vx=((I.r?1:0)-(I.l?1:0))*2.8;f.y=.01;ev(G,'jump',f.x,0);break}
  {const m=(I.r?1:0)-(I.l?1:0);f.vx=m*(m===f.d?2.9:2.3);const s=m?'walk':'idle';if(f.st!==s)set(f,s)}break;
 case'jump':if((I.k||I.p)&&f.y>.15){set(f,'jkick');f.vx=f.d*3.8}break;
 case'punch':case'punch2':case'upper':case'kick':case'jkick':{const A=ATK[f.st];f.vx*=f.st==='jkick'?1:.9;
  if(!f.hit&&f.t>A.s&&f.t<A.e&&(o.x-f.x)*f.d>-.2&&Math.abs(o.x-f.x)<A.r&&Math.abs(o.y-f.y)<1.25){if(damage(G,1-i,A.dmg*(.9+Math.random()*.2),A))f.hit=1}
  if(f.t>A.end)set(f,'idle');else if(f.hit&&f.t>A.e&&I.p&&f.st!=='jkick')act();break}
 case'grab':if(!f.hit&&f.t>.13&&f.t<.26&&Math.abs(o.x-f.x)<1.05&&o.y<.3&&o.inv<=0&&(FREE[o.st]||['hit','stun','dance','grab','punch','kick','punch2'].includes(o.st))){f.hit=1;
   if(o.st==='grab'&&o.t<.26){set(f,'hit');set(o,'hit');f.ex=o.ex=.3;f.vx=-f.d*3;o.vx=f.d*3;ev(G,'block',(f.x+o.x)/2,1.3)}
   else{set(f,'lift');set(o,'lifted');f.ex=0;ev(G,'grab',f.x,1.2)}}
  else if(f.t>.46)set(f,'idle');break;
 case'lift':{const u=Math.min(1,f.t/.32),z=u*u*(3-2*u);o.x=f.x+f.d*.7*(1-z);o.y=1.95*z*f.sc;f.vx=o.vx=0;if(I.l)f.ex=-1;if(I.r)f.ex=1;
  if(f.t>.75){if(f.ex)f.d=f.ex;set(f,'throw');set(o,'air');o.x=f.x+f.d*.4;o.vx=f.d*5;o.vy=2.2;o.d=-f.d;o.ex=14;ev(G,'throw',f.x,2)}break}
 case'throw':if(f.t>.35)set(f,'idle');break;
 case'hit':case'stun':f.vx*=.88;if(f.t>f.ex)set(f,'idle');break;
 case'dance':f.vx=0;if(f.t>f.ex)set(f,'idle');break;
 case'down':f.vx*=.85;if(f.t>.75)set(f,'getup');break;
 case'getup':if(f.t>.35){set(f,'idle');f.inv=.45}break;
 case'ko':f.vx*=.85;if(f.t>5){f.hp=22;set(f,'getup');f.inv=1}break;
 case'pinned':if(I.any)f.mash+=I.any;break;
 case'pin':{f.x=o.x;const c=Math.floor(f.t/.95);if(c>G.count&&c<=3){G.count=c;ev(G,'count',f.x,1.8,c)}
  const need=[0,9,16,28][Math.min(3,o.kos)];o.ex=need;
  if(G.count>=3){G.win=i;G.phase='over';G.pt=0;set(f,'win');set(o,'ko');ev(G,'over',f.x,1,i)}
  else if(o.mash>=need){G.count=0;set(f,'air');f.vx=-f.d*3;f.vy=3.6;f.ex=0;o.hp=28;set(o,'getup');o.inv=1;o.sp=Math.min(100,o.sp+30);ev(G,'kickout',o.x,1.2)}break}
 case'sp':special(G,i,dt);break;}
 // movement
 if(!['lifted','lift','sp','pin','pinned'].includes(f.st)){
  if(f.y>0||f.vy>0){f.vy-=GRAV*dt;f.y+=f.vy*dt;if(f.y<=0){f.y=0;f.vy=0;
   if(f.st==='air'){if(f.ex>=10){f.hp=Math.max(0,f.hp-f.ex);o.sp=Math.min(100,o.sp+18);ev(G,'big',f.x,.4,'PATAK DIYA!')}f.ex=0;ev(G,'land',f.x,0);if(f.hp<=0){f.hp=0;set(f,'ko');f.kos++;ev(G,'ko',f.x,.6,i)}else set(f,'down')}
   else if(f.st==='jump'||f.st==='jkick'){set(f,'idle');ev(G,'step',f.x,0)}}}
  f.x+=f.vx*dt}
 if(Math.abs(f.x)>EDGE){f.x=Math.sign(f.x)*EDGE;if(f.st==='air'||(f.st==='hit'&&Math.abs(f.vx)>2)){f.vx*=-.7;ev(G,'rope',f.x,1.2)}else f.vx=0}
}
function step(G,dt,In){
 G.time+=dt;
 if(G.phase==='intro'){G.pt+=dt;if(G.pt>2.6){G.phase='fight';ev(G,'bell')}return}
 if(G.phase==='over'){G.pt+=dt;for(const f of G.f)f.t+=dt;return}
 if(G.freeze>0){G.freeze-=dt;return}
 stepFighter(G,0,In[0],dt);if(G.phase==='fight'&&G.freeze<=0)stepFighter(G,1,In[1],dt);
 const[a,b]=G.f,solid=f=>FREE[f.st]||['punch','punch2','upper','kick','grab','hit','stun','dance'].includes(f.st);
 if(solid(a)&&solid(b)&&a.y<1&&b.y<1){const dx=b.x-a.x,m=.72-Math.abs(dx);if(m>0){const s=(Math.sign(dx)||1)*m/2;a.x-=s;b.x+=s}}
 for(const f of G.f)f.x=Math.max(-EDGE,Math.min(EDGE,f.x));
 for(const p of G.pr){p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;const o=G.f[1-p.o];
  if(Math.abs(o.x-p.x)<p.r&&Math.abs(o.y+1*o.sc-p.y)<p.r+.75*o.sc&&damage(G,1-p.o,p.dmg,Object.assign({special:1,from:p.x-p.vx},p.opt))){p.life=-1;ev(G,'splat',p.x,p.y,p.k)}
  else if(p.y<.12){if(p.life>0)ev(G,'splat',p.x,.12,p.k);p.life=-1}if(Math.abs(p.x)>7)p.life=-1}
 G.pr=G.pr.filter(p=>p.life>0)
}
// Computer opponent. lv 0..4
function makeAI(lv){let wait=0,mode='',mt=0,mash=0,rate=2.6+lv*.8;
 return(G,i,dt)=>{const I={any:0},f=G.f[i],o=G.f[1-i];if(G.phase!=='fight')return I;
  if(f.st==='pinned'){mash+=dt*rate*(.7+Math.random()*.6);if(mash>1){mash--;I.any=1}return I}
  const dx=o.x-f.x,ad=Math.abs(dx),to=dx>0?'r':'l',aw=dx>0?'l':'r';wait-=dt;mt-=dt;
  if(f.st==='lift'){if(Math.random()<.02)I[aw]=1;return I}
  if(o.st==='ko'){if(ad>1.1)I[to]=1;else if(wait<0){I.g=1;wait=.5}return I}
  const threat=(ATK[o.st]&&o.t<.12&&ad<1.6)||G.pr.some(p=>p.o!==i&&Math.abs(p.x-f.x)<1.8);
  if(threat&&mode!=='block'&&Math.random()<.02+lv*.035){mode='block';mt=.35}
  if(mode==='block'&&mt>0){I.dn=1;return I}
  if(wait<0){wait=.42-lv*.06+Math.random()*(.5-lv*.07);const r=Math.random();
   if(f.sp>=100&&r<.55&&!['down','getup'].includes(o.st)){I.s=1;return I}
   if(ad<1.15){if(r<.45){mode='combo';mt=.7}else if(r<.62)I.k=1;else if(r<.8+lv*.02)I.g=1;else{mode='back';mt=.4}}
   else if(ad<2.2){if(r<.2)I.k=1;else if(r<.36){I.u=1;I[to]=1;mode='jk';mt=.5}else{mode='go';mt=.5}}
   else{mode=r<.85?'go':'idle';mt=.6}}
  if(mt>0){if(mode==='go'&&ad>.85)I[to]=1;if(mode==='back')I[aw]=1;if(mode==='combo'&&ad<1.3&&Math.random()<.3)I.p=1;if(mode==='jk'&&f.y>.5)I.k=1}
  return I}}
