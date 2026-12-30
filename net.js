// Online rooms without any login. Phones find each other through public MQTT brokers, then
// talk directly over WebRTC. If a direct link is impossible (some mobile networks), the brokers relay.
const SQROOM=(()=>{
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'],BASE='squad-dangal-afz/v1/';
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}];
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(9)),b=>b.toString(36).padStart(2,'0')).join('');
async function join(name){
 const me=rid(),topic=BASE+name+'/',peers=new Map(),seenSig=new Set();let mine={},seq=0,dirty=true,lastSend=0,pc=null,dc=null,pcFor='',queue=[],closed=false,list=[];
 const clients=BROKERS.map(u=>mqtt.connect(u,{clientId:'sq_'+me+rid().slice(0,4),connectTimeout:9000,reconnectPeriod:2500,keepalive:25,clean:true}));
 const live=()=>clients.filter(c=>c.connected),cast=o=>{const s=JSON.stringify(o);for(const c of live())c.publish(topic+me,s,{qos:0})};
 const refresh=()=>{list=[{peer:me,sameTab:true,presence:mine},...[...peers].map(([peer,v])=>({peer,sameTab:false,presence:v.p}))]};
 const direct=()=>dc&&dc.readyState==='open';
 function got(id,m){if(typeof m.q!=='number'||!m.p||typeof m.p!=='object')return;const o=peers.get(id);if(o&&m.q<=o.q){o.t=Date.now();return}if(!o&&peers.size>5)return;peers.set(id,{p:m.p,q:m.q,t:Date.now()});refresh();if(!o){dirty=true;lastSend=0}
  if(mine.role==='h'&&m.p.role==='g'&&!pcFor)call(id)}
 function drop(){if(pc)try{pc.close()}catch(e){}pc=dc=null;pcFor='';queue=[]}
 const sig=(to,d)=>cast({to,d,n:rid()});
 function wire(ch){dc=ch;ch.onmessage=e=>{if(e.data.length<16000)try{got(pcFor,JSON.parse(e.data))}catch(_){}}}
 function peer(id){drop();pcFor=id;pc=new RTCPeerConnection({iceServers:ICE});const p=pc;p.onicecandidate=e=>{if(e.candidate)sig(id,{c:e.candidate.toJSON()})};p.ondatachannel=e=>wire(e.channel);p.onconnectionstatechange=()=>{if(p===pc&&p.connectionState==='failed'){dc=null}};return p}
 async function call(id){try{const p=peer(id);wire(p.createDataChannel('g',{ordered:false,maxRetransmits:0}));await p.setLocalDescription(await p.createOffer());sig(id,{s:p.localDescription.toJSON()})}catch(e){}}
 async function signal(id,d){try{
  if(d.s&&d.s.type==='offer'){if(mine.role!=='g')return;const p=peer(id);await p.setRemoteDescription(d.s);for(const c of queue.splice(0))await p.addIceCandidate(c);await p.setLocalDescription(await p.createAnswer());sig(id,{s:p.localDescription.toJSON()})}
  else if(d.s&&d.s.type==='answer'&&pc&&id===pcFor&&pc.signalingState==='have-local-offer'){await pc.setRemoteDescription(d.s);for(const c of queue.splice(0))await pc.addIceCandidate(c)}
  else if(d.c){if(pc&&pc.remoteDescription&&id===pcFor)await pc.addIceCandidate(d.c);else if(queue.length<40)queue.push(d.c)}}catch(e){}}
 for(const c of clients){c.on('connect',()=>{c.subscribe(topic+'+',{qos:0},()=>{dirty=true;lastSend=0})});c.on('error',()=>{});c.on('message',(t,b)=>{if(b.length>16000)return;const id=t.slice(topic.length);if(id===me)return;let m;try{m=JSON.parse(b.toString())}catch(e){return}
  if(!m||typeof m!=='object')return;if(m.bye){peers.delete(id);if(pcFor===id)drop();refresh()}else if(m.d){if(m.to!==me||seenSig.has(m.n))return;seenSig.add(m.n);signal(id,m.d)}else got(id,m)})}
 const pulse=setInterval(()=>{const n=Date.now(),d=direct(),gap=dirty?(d?30:65):1000;if(n-lastSend>=gap){lastSend=n;dirty=false;const o={q:++seq,p:mine};if(d)try{if(dc.bufferedAmount<30000)dc.send(JSON.stringify(o))}catch(e){}if(!d||seq%40===0)cast(o)}
  for(const[id,v]of peers)if(n-v.t>7000){peers.delete(id);if(pcFor===id)drop();refresh()}},15);
 refresh();
 const r={peers:()=>list,via:()=>direct()?'direct':'relay',async presence(p){if(closed)return;mine=Object.assign({},mine,p);dirty=true;refresh()},async leave(){if(closed)return;closed=true;cast({bye:1});clearInterval(pulse);drop();setTimeout(()=>clients.forEach(c=>c.end(true)),300)}};
 addEventListener('pagehide',()=>r.leave(),{once:true});
 await new Promise((ok,no)=>{const t0=Date.now(),t=setInterval(()=>{if(live().length){clearInterval(t);ok()}else if(Date.now()-t0>12000){clearInterval(t);r.leave();no(new Error('offline'))}},60)});
 return r}
return{join}})();
