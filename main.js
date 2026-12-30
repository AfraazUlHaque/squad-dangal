// Squad Dangal: screens, controls, sound, computer play and the online room.
{
const $=q=>document.getElementById(q),show=(id,on)=>{$(id).hidden=!on},by=id=>ROSTER.find(r=>r.id===id);
let mode='solo',screen='load',G=null,AI=null,last=0,acc=0,seenEv=0,paused=false,pick=[1,5],who=0,cup=0,hype=0,menuT=0,overT=0,annT=0,spcT=0,aiT=0,typed=null;

/* ---------- sound ---------- */
let AC=null,master,noiseB,crowdG,snd=true;
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=snd?.8:0;master.connect(AC.destination);noiseB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const n=AC.createBufferSource();n.buffer=noiseB;n.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.6;crowdG=AC.createGain();crowdG.gain.value=.02;n.connect(f).connect(crowdG).connect(master);n.start()}catch(e){AC=null}}
const tone=(f0,f1,d,type='sine',v=.4,at=0)=>{if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(master);o.start(t);o.stop(t+d)};
const noise=(f,d,v=.4,q=1,at=0)=>{if(!AC)return;const t=AC.currentTime+at,n=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseB;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(b).connect(g).connect(master);n.start(t,Math.random());n.stop(t+d)};
const SFX={hit(){noise(1500,.09,.7);tone(190,70,.12,'square',.2)},big(){noise(700,.2,1);tone(150,36,.3,'sine',.9)},block(){tone(700,300,.08,'triangle',.3);noise(3000,.05,.3)},whoosh(){noise(1100,.12,.16,2)},jump(){tone(240,520,.14,'sine',.16)},land(){tone(95,32,.28,'sine',1);noise(260,.2,.6)},slam(){tone(80,22,.7,'sine',1);noise(180,.5,1)},grab(){tone(300,140,.12,'sawtooth',.14)},throw(){noise(800,.3,.3,1.5)},rope(){tone(130,260,.25,'triangle',.4)},splat(){noise(900,.14,.5);tone(420,110,.16,'sine',.25)},
special(){[330,440,660,880].forEach((f,i)=>tone(f,f*1.02,.3,'sawtooth',.13,i*.06));noise(400,.8,.35)},bell(){for(const a of[0,.22])[880,1320,2210].forEach(f=>tone(f,f*.995,.9,'sine',.17,a))},count(){tone(110,50,.25,'sine',1);noise(400,.12,.7)},kickout(){tone(300,900,.25,'square',.16)},ko(){tone(420,60,.8,'sawtooth',.2)},over(){for(const a of[0,.22,.44])[880,1320,2210].forEach(f=>tone(f,f,.9,'sine',.17,a));[523,659,784,1046].forEach((f,i)=>tone(f,f,.5,'square',.1,.7+i*.14))},answer(){tone(880,880,.1,'sine',.2);tone(1175,1175,.16,'sine',.2,.1)},ui(){tone(520,760,.07,'triangle',.2)}};
const play=k=>SFX[k]&&SFX[k]();
$('snd').onclick=()=>{snd=!snd;audio();if(AC)master.gain.value=snd?.8:0;$('snd').textContent=snd?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',snd)};
document.addEventListener('pointerdown',audio,{capture:true});

/* ---------- controls ---------- */
const held=[{},{}],tap=[{},{}],cnt={u:0,p:0,k:0,g:0,s:0,any:0};
const A=r=>`<svg viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M4 21 12 3l8 18-8-4z"/></svg>`;
const K={l:['Left',A(-90)],r:['Right',A(90)],u:['Jump',A(0)],dn:['Block','Roko'],p:['Punch','Mukka'],k:['Kick','Laat'],g:['Grab','Pakad'],s:['Special','Special']};
const key=(k,p,st='')=>`<div class="k" role="button" aria-label="${K[k][0]}" data-k="${k}" data-p="${p}" style="${st}">${K[k][1]}</div>`;
function controls(){const c=$('ctl');c.className=mode==='duo'?'duo':'';
 c.innerHTML=mode==='duo'?[0,1].map(p=>`<div class="two">${['l','u','r','p','dn','g','s','k'].map(k=>key(k,p)).join('')}</div>`).join(''):`<div class="pad mv">${key('dn',0)+key('u',0)+'<span></span>'+key('l',0)+'<span></span>'+key('r',0)}</div><div class="pad at">${key('s',0)+key('g',0)+key('p',0)+key('k',0)}</div>`}
const ptr=new Map();
function press(el,on){if(!el)return;const k=el.dataset.k,p=+el.dataset.p;el.classList.toggle('on',on);down(p,k,on)}
function down(p,k,on){if(on&&!held[p][k]){tap[p][k]=1;tap[p].any=(tap[p].any||0)+1;if(k in cnt)cnt[k]++;cnt.any++}held[p][k]=on}
const at=e=>{const el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest('.k')};
$('ctl').addEventListener('pointerdown',e=>{e.preventDefault();const el=e.target.closest('.k');try{e.target.releasePointerCapture(e.pointerId)}catch(_){}ptr.set(e.pointerId,el);press(el,true)});
addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId),n=at(e);if(n===o)return;const mv=x=>x&&['l','r','u','dn'].includes(x.dataset.k);if(o&&!mv(o))return;if(n&&!mv(n))return;press(o,false);ptr.set(e.pointerId,n);press(n,true)});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(ptr.has(e.pointerId)){press(ptr.get(e.pointerId),false);ptr.delete(e.pointerId)}});
document.addEventListener('contextmenu',e=>e.preventDefault());
const KB={a:[0,'l'],d:[0,'r'],w:[0,'u'],s:[0,'dn'],f:[0,'p'],g:[0,'k'],h:[0,'g'],t:[0,'s'],arrowleft:[1,'l'],arrowright:[1,'r'],arrowup:[1,'u'],arrowdown:[1,'dn'],j:[1,'p'],k:[1,'k'],l:[1,'g'],i:[1,'s']};
for(const[t,on]of[['keydown',true],['keyup',false]])addEventListener(t,e=>{if(screen!=='fight'||e.repeat)return;const q=KB[e.key.toLowerCase()];if(!q)return;e.preventDefault();audio();down(mode==='duo'?q[0]:0,q[1],on)});
function clearIn(){for(const p of[0,1]){held[p]={};tap[p]={}}ptr.clear();document.querySelectorAll('.k.on').forEach(e=>e.classList.remove('on'))}
function input(p){const h=held[p],t=tap[p],I={l:h.l,r:h.r,dn:h.dn,u:t.u,p:t.p,k:t.k,g:t.g,s:t.s,any:t.any||0};tap[p]={};return I}

/* ---------- screens ---------- */
function go(s){screen=s;for(const x of['load','menu','pick','lobby','fight','res','pz'])show(x,x===s||(s==='res'&&x==='fight'));show('ctl',s==='fight');$('app').classList.toggle('f',s==='fight');show('tag',s==='pick');show('snd',s!=='fight'&&s!=='res');paused=false;resize()}
function resize(){const r=$('stage').getBoundingClientRect();if(r.width&&r.height)VIEW.size(r.width,r.height)}
addEventListener('resize',resize);
function menu(){netLeave();G=null;cup=0;go('menu');VIEW.screen(' ','');menuT=0}
function grid(){$('grid').innerHTML=ROSTER.map(c=>`<button class="fc" data-id="${c.id}" aria-label="${c.name}"><img alt="" src="${HEADS[c.id].src}"></button>`).join('');
 $('grid').onclick=e=>{const b=e.target.closest('.fc');if(!b)return;if(mode==='net'&&NET.rdy===NET.round)return;pick[who]=+b.dataset.id;play('ui');paint()}}
function paint(){const c=by(pick[who]);$('pName').textContent=c.name;$('pMove').textContent='Special: '+c.move+(c.say?'  “'+c.say+'”':'');document.querySelectorAll('.fc').forEach(b=>{const on=+b.dataset.id===c.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 VIEW.screen(c.name.toUpperCase(),c.move.toUpperCase());
 $('tag').textContent=mode==='duo'?'Player '+(who+1)+' chuno':mode==='net'?(NET.rdy===NET.round?'Dost ka intezaar…':'Apna pehelwan chuno'):mode==='cup'?'Cup ke liye pehelwan chuno':who?'Kis se ladoge?':'Apna pehelwan chuno';
 $('pGo').textContent=who&&mode==='solo'?'Lado!':'Yeh lunga';$('pGo').disabled=mode==='net'&&NET.rdy===NET.round}
function toPick(m){mode=m;who=0;go('pick');paint()}
$('bSolo').onclick=()=>{play('ui');toPick('solo')};$('bDuo').onclick=()=>{play('ui');toPick('duo')};$('bCup').onclick=()=>{play('ui');cup=0;toPick('cup')};
$('pBack').onclick=()=>{if(who&&mode!=='net'){who=0;paint()}else menu()};
const other=(not)=>{const l=ROSTER.filter(r=>!not.includes(r.id));return l[Math.floor(Math.random()*l.length)].id};
let beaten=[];
$('pGo').onclick=()=>{play('ui');if(mode==='net'){NET.rdy=NET.round;tell({pick:pick[0],rdy:NET.rdy});paint();return}
 if(mode==='cup'){beaten=[pick[0]];pick[1]=other(beaten);start();return}
 if(!who){who=1;if(pick[1]===pick[0])pick[1]=other([pick[0]]);paint();return}start()};
function start(){const a=pick[0],b=pick[1];G=newGame(a,b);AI=mode==='solo'?makeAI(1.5):mode==='cup'?makeAI(cup*1.15+.3):null;begin()}
function begin(){VIEW.reset();seenEv=0;overT=0;hype=0;clearIn();for(const i of[0,1]){$('h'+i).querySelector('b').textContent=by(G.f[i].ch).name;$('h'+i).className='pl'+(i?' b2':'')}
 show('spc',0);show('say',0);show('ai',0);show('pinb',0);controls();go('fight');show('pause',mode!=='net');VIEW.screen(by(G.f[0].ch).name.toUpperCase(),'VS '+by(G.f[1].ch).name.toUpperCase());ann(mode==='cup'?['Fight 1','Fight 2','Fight 3','FINAL'][cup]:by(G.f[0].ch).name,1.2);setTimeout(()=>{if(G&&G.phase==='intro')ann(mode==='cup'?by(G.f[1].ch).name:'vs '+by(G.f[1].ch).name,1.1)},1250)}
function ann(t,s=1){const a=$('ann');a.textContent=t;a.classList.remove('go');void a.offsetWidth;a.classList.add('go');annT=s}
$('pause').onclick=()=>{paused=true;show('pz',1);clearIn()};$('zGo').onclick=()=>{paused=false;show('pz',0)};$('zMenu').onclick=menu;
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearIn();if(screen==='fight'&&mode!=='net'&&G.phase!=='over'){paused=true;show('pz',1)}if(AC)AC.suspend()}else if(AC)AC.resume()});
$('rMenu').onclick=menu;
$('rAgain').onclick=()=>{play('ui');if(mode==='net'){go('pick');paint();return}if(mode==='cup'){if(G.win===0){if(++cup>3){menu();return}pick[1]=other(beaten)}start();return}start()};
function result(){const w=by(G.f[G.win].ch).name,h=$('res').querySelector('h2'),p=$('res').querySelector('p');go('res');
 const me=mode==='net'?(NET.role==='h'?0:1):0;h.textContent=w+' jeet gaya!';p.textContent=mode==='duo'?'Player '+(G.win+1)+' ka dangal.':G.win===me?'Kya patka hai, wah!':'Agli baar pakka. Badla lo!';$('rAgain').textContent='Phir se';
 if(mode==='cup'){if(G.win===0){beaten.push(pick[1]);if(cup===3){h.textContent=w+' Dangal Champion!';p.textContent='Chaaron ko patak diya. Belt tumhari.';$('rAgain').textContent='Khatam'}else{p.textContent=(3-cup)+' fight baaki.';$('rAgain').textContent='Agli fight'}}else $('rAgain').textContent='Dobara try'}}

/* ---------- events and HUD ---------- */
function events(list){for(const e of list){if(!(e[0]>seenEv))continue;seenEv=e[0];const[,k,x,,v]=e;VIEW.onEvent(e);play(k);
 if(k==='big'||k==='hit'){hype=Math.min(1,hype+(k==='big'?.4:.12));if(k==='big'&&navigator.vibrate)try{navigator.vibrate(25)}catch(_){}}
 if(k==='bell')ann('Lado!',.8);if(k==='ko'){ann('Pin karo!',1);hype=1}if(k==='count'){ann(String(v),.8);hype=1}if(k==='over'){ann('Khatam!',1.4);hype=1}
 if(k==='special'&&G.f[v]){const c=by(G.f[v].ch);hype=1;show('spc',1);$('spc').children[0].textContent=c.move;$('spc').children[1].textContent=c.name;show('say',!!c.say);$('say').textContent=c.say;$('say').style.left=(G.f[v].d>0?66:34)+'%';VIEW.screen(c.name.toUpperCase(),c.move.toUpperCase()+'!');spcT=1.25}
 if(k==='prompt'){show('ai',1);typed={t:String(v).slice(0,80),n:0};$('ai').children[0].textContent='';$('ai').children[1].textContent='Claude khul gaya…';aiT=6}
 if(k==='answer'){typed=null;$('ai').children[1].textContent=String(v).slice(0,90);aiT=2.6}}}
let hc=[{},{}];
function hud(dt){G.f.forEach((f,i)=>{const h=$('h'+i),c=hc[i],hp=Math.max(0,f.hp/100).toFixed(3),sp=(f.sp/100).toFixed(2);if(c.hp!==hp){c.hp=hp;h.querySelectorAll('.bar>*').forEach(b=>b.style.transform=`scaleX(${hp})`);h.classList.toggle('low',hp<.3)}if(c.sp!==sp||c.g!==G){c.g=G;c.sp=sp;h.querySelector('.sp i').style.transform=`scaleX(${sp})`;h.classList.toggle('full',f.sp>=100);h.classList.toggle('low',hp<.3)}});
 document.querySelectorAll('.k[data-k=s]').forEach(b=>{const i=mode==='net'?(NET.role==='h'?0:1):+b.dataset.p;b.classList.toggle('rdy',G.f[i].sp>=100)});
 if(annT>0&&(annT-=dt)<=0)$('ann').textContent='';if(spcT>0&&(spcT-=dt)<=0){show('spc',0);show('say',0)}if(aiT>0&&(aiT-=dt)<=0)show('ai',0);
 if(typed){typed.n+=dt*26;$('ai').children[0].textContent=typed.t.slice(0,typed.n)}
 const me=mode==='net'?(NET.role==='h'?0:1):0,v=G.f.findIndex(f=>f.st==='pinned'),ko=G.f.findIndex(f=>f.st==='ko');let msg='',u=0;
 if(G.phase==='fight'){if(v>=0){const mine=mode==='duo'||v===me;msg=mine?(mode==='duo'?'Player '+(v+1)+', ':'')+'dabao dabao dabao!':'Pakad ke rakho!';u=Math.min(1,G.f[v].mash/(G.f[v].ex||9))}else if(ko>=0){msg=mode!=='duo'&&ko===me?'Uth ja bhai!':'Paas jao, Pakad dabao'}}
 show('pinb',!!msg);if(msg){$('pinb').children[0].textContent=msg;$('pinb').children[1].hidden=v<0;$('pinb').querySelector('i').style.transform=`scaleX(${u})`}
 hype*=Math.exp(-dt*.7);if(AC&&crowdG)crowdG.gain.value=.018+hype*.14}

/* ---------- online: host phone runs the fight, both draw it ---------- */
const tell=o=>{const r=NET.r;if(r)r.presence(o).catch(()=>{})};
const NET={room:null,r:null,role:'',peer:'',round:1,rdy:0,gid:0,sendT:0,lost:0,base:null,tried:false};
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d;
async function lobby(){go('lobby');show('wa',0);show('copy',0);show('l1',1);$('l2').hidden=true;$('l3').hidden=true;$('netMsg').textContent='Connect ho raha hai…';
 try{NET.room=SQROOM}catch(e){NET.room=null}
 if(screen!=='lobby')return;if(!NET.room){$('netMsg').textContent='Online connect nahi ho paya. Internet check karo.';return}
 show('l1',0);$('l2').hidden=false;$('l2').style.display='grid'}
$('bNet').onclick=()=>{play('ui');lobby()};$('lBack').onclick=menu;
async function joinRoom(role,code){$('bHost').disabled=$('bJoin').disabled=true;show('l1',1);$('netMsg').textContent='Connect ho raha hai…';try{const r=await NET.room.join('dangal-'+code);if(screen!=='lobby'){r.leave();return}
 Object.assign(NET,{r,role,peer:'',round:1,rdy:0,gid:0,lost:0,base:null});mode='net';await r.presence({role,pick:pick[0],rdy:0});$('l2').style.display='none';show('l1',0);$('l3').hidden=false;$('myCode').textContent=code;const link=location.href.split('#')[0]+'#room-'+code;for(const x of['wa','copy'])show(x,role==='h');$('wa').href='https://wa.me/?text='+encodeURIComponent('Aaja dangal mein! Seedha is link se room mein aa ja (code '+code+'): '+link);$('copy').textContent='Link copy karo';$('copy').onclick=()=>navigator.clipboard.writeText(link).then(()=>$('copy').textContent='Copy ho gaya',()=>$('copy').textContent=link);
 if(role==='g')setTimeout(()=>{if(NET.r===r&&!NET.peer&&screen==='lobby')$('waitMsg').textContent='Room '+code+' mein koi nahi mila. Dost se bolo game khula rakhe, ya code check karo.'},12000);
 $('waitMsg').textContent=role==='h'?'Yeh code dost ko bhejo. Uske aate hi shuru.':'Room dhoondh rahe hain…'}
 catch(e){show('l1',1);$('netMsg').textContent='Room nahi khula. Internet check karke phir try karo.'}finally{$('bHost').disabled=$('bJoin').disabled=false}}
$('bHost').onclick=()=>joinRoom('h',String(1000+Math.floor(Math.random()*9000)));
$('bJoin').onclick=()=>{const c=$('code').value.replace(/\D/g,'');if(c.length!==4){show('l1',1);$('netMsg').textContent='4 number ka code daalo.';return}joinRoom('g',c)};
function netLeave(){if(NET.r){NET.r.leave().catch(()=>{});NET.r=null}NET.peer=''}
const pk=n=>+n.toFixed(3);
const pack=()=>({id:NET.gid,ph:G.phase,pt:pk(G.pt),z:pk(Math.max(0,G.freeze)),c:G.count,w:G.win,f:G.f.map(f=>[pk(f.x),pk(f.y),f.d,f.st,pk(f.t),pk(f.hp),pk(f.sp),f.sc,f.mash,f.ex,pk(f.inv)]),p:G.pr.slice(0,14).map(p=>[p.id,p.k,pk(p.x),pk(p.y),pk(p.vx),pk(p.vy)]),e:G.ev});
function netTick(dt){if(!NET.r)return;const want=NET.role==='h'?'g':'h',ps=NET.r.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.role===want);let o=ps.find(p=>p.peer===NET.peer)||(screen==='lobby'?ps[0]:null);
 if(o&&!NET.peer){NET.peer=o.peer;play('kickout');who=0;go('pick');paint()}
 if(!NET.peer)return;
 if(!o){NET.lost+=dt;if(NET.lost>5){NET.lost=0;netLeave();G=null;lobby().then(()=>{if(screen==='lobby'){show('l1',1);$('netMsg').textContent='Dost ka connection chala gaya. Naya room banao.'}})}return}NET.lost=0;const q=o.presence;
 if(NET.role==='h'){
  if(NET.rdy===NET.round&&q.rdy===NET.round&&by(q.pick)){NET.gid=NET.round++;pick[1]=q.pick;G=newGame(pick[0],pick[1]);AI=null;NET.base=Array.isArray(q.i)?q.i.slice():null;tell({g:{id:NET.gid,a:pick[0],b:pick[1]},s:pack()});begin()}
  NET.sendT-=dt;if(G&&NET.sendT<=0&&(screen==='fight'||screen==='res')){NET.sendT=.032;tell({s:pack()})}
 }else{
  const g=q.g;if(g&&g.id>NET.gid&&by(g.a)&&by(g.b)){NET.gid=g.id;NET.round=g.id+1;G=newGame(g.a,g.b);begin()}
  NET.sendT-=dt;if(NET.sendT<=0&&screen==='fight'){NET.sendT=.032;const h=held[0];tell({i:[(h.l?1:0)|(h.r?2:0)|(h.dn?4:0),cnt.u,cnt.p,cnt.k,cnt.g,cnt.s,cnt.any]})}
  const s=q.s;if(G&&s&&s.id===NET.gid&&Array.isArray(s.f)&&s!==NET.lastS){NET.lastS=s;G.phase=['intro','fight','over'].includes(s.ph)?s.ph:'fight';G.pt=num(s.pt,0,1e4);G.freeze=num(s.z,0,2);G.count=num(s.c,0,3);G.win=num(s.w,-1,1,-1);
   s.f.slice(0,2).forEach((a,i)=>{const f=G.f[i];f.tx=num(a[0],-5,5);f.ty=num(a[1],0,9);f.d=a[2]<0?-1:1;const st=String(a[3]);if(st!==f.st||Math.abs(num(a[4],0,1e4)-f.t)>.12)f.t=num(a[4],0,1e4);f.st=st;f.hp=num(a[5],0,100);f.sp=num(a[6],0,100);f.sc=num(a[7],.3,1,1);f.mash=num(a[8],0,999);f.ex=num(a[9],-9,99);f.inv=num(a[10],0,9)});
   G.pr=(Array.isArray(s.p)?s.p:[]).slice(0,14).map(p=>({id:p[0],k:String(p[1]),x:num(p[2],-9,9),y:num(p[3],-2,20),vx:num(p[4],-20,20),vy:num(p[5],-30,30)}));
   if(Array.isArray(s.e))events(s.e.filter(e=>Array.isArray(e)&&typeof e[0]==='number'))}
  if(G)for(const f of G.f){if(f.tx===undefined)continue;const k=1-Math.exp(-dt*28);f.x+=(f.tx-f.x)*k;f.y+=(f.ty-f.y)*k;if(G.freeze<=0)f.t+=dt}
  if(G)for(const p of G.pr){p.x+=p.vx*dt;p.y+=p.vy*dt}
 }}
function guestInput(){const p=NET.r&&NET.r.peers().find(p=>p.peer===NET.peer),i=p&&p.presence.i,I={any:0};if(!Array.isArray(i))return I;const b=NET.base||(NET.base=i.slice()),h=num(i[0],0,7)|0;I.l=h&1;I.r=h&2;I.dn=h&4;['u','p','k','g','s'].forEach((k,n)=>{if(i[n+1]>b[n+1])I[k]=1});I.any=Math.min(3,Math.max(0,num(i[6],0,1e9)-num(b[6],0,1e9)));NET.base=i.slice();return I}

/* ---------- loop ---------- */
const still=(ch,x,d,st)=>({ch,x,y:0,d,st,t:1,sc:1,sp:0,inv:0,mash:0});
let show2=[1,5];
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;tick(dt)}
function tick(dt){
 if(mode==='net')netTick(dt);
 if((screen==='fight'||screen==='res')&&G){
  const local=mode!=='net'||NET.role==='h';
  if(local&&!paused){acc+=dt;while(acc>=1/60){acc-=1/60;const a=input(0),b=mode==='duo'?input(1):mode==='net'?guestInput():AI(G,1,1/60);step(G,1/60,[a,b])}events(G.ev)}
  hud(dt);VIEW.draw({f:G.f,pr:G.pr,freeze:G.freeze,phase:G.phase,pt:G.pt,win:G.win,hype},paused?0:dt);
  if(G.phase==='over'&&screen==='fight'&&(overT+=dt)>2.6)result();
 }else if(screen==='pick'){const c=pick[who];const r=$('stage').getBoundingClientRect(),pt=$('pick').getBoundingClientRect();VIEW.draw({f:[still(c,0,1,'idle')],pr:[],freeze:0,menu:'solo',menuY:r.width<700?.4:.45,hype:.2},dt)}
 else if(screen!=='load'){menuT-=dt;if(menuT<=0){menuT=3.2;const a=other([]);show2=[a,other([a])]}VIEW.draw({f:[still(show2[0],-.75,1,menuT>1.6?'idle':'win'),still(show2[1],.75,-1,menuT>1.6?'win':'block')],pr:[],freeze:0,menu:'duo',menuY:.35,hype:.3},dt)}}
(async()=>{try{await Promise.race([document.fonts.load('40px "Lilita One"'),new Promise(r=>setTimeout(r,2500))]);await VIEW.init($('cv'));grid();menu();requestAnimationFrame(frame);const m=/^#room-(\d{4})$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname);await lobby();joinRoom('g',m[1])}}catch(e){console.error(e);$('load').querySelector('p').textContent='3D chalu nahi hua. Browser update karke ya page reload karke dekho.'}})();
}
