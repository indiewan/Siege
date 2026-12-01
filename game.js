/* Names in Stone: Siege — 2.5D. Build the village by day, hold it by night. */
{
const T=window.THREE;const $=id=>document.getElementById(id);
if(!T){$('load').textContent='The 3D library could not load. Check your connection and reload.';throw new Error('no three');}
const MOB={on:typeof matchMedia!=='undefined'&&(matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches)),jx:0,jy:0,guard:false,box:false};
const HPX=2.2,CROWD=0.42,VILN=30,WORKX=2.2,W=640,H=440,CELL=4,GWc=W/CELL,GHc=H/CELL,PX=0.3,SQ={x:320,y:220,r:16},DAY_LEN=240;
const R=(a,b)=>a+Math.random()*(b-a),L=(a,b,k)=>a+(b-a)*k,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),pk=a=>a[Math.floor(Math.random()*a.length)],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const VNAMES=['Hana','Goro','Mitsu','Taro','Jun','Ume','Kenta','Chiyo','Yohei','Asa','Kichi','Sota','Mine','Heiji','Koto','Ichiro','Fuku','Rokuro','Tama','Hachi','Nobu','Kame','Yasu','Genta','Ine','Matsu','Tora','Sen','Ushi','Kura','Kiyo','Sanji','Gonta','Shiro','Daisuke','Bunzo','Toku','Jiro','Saburo','Yuki','Mako','Tokichi','Haru','Gensuke','Ochi','Isamu','Masu','Tatsu','Ryo','Mori','Shige','Fumi','Sada','Zenta','Aki','Hisa','Wasuke','Teru','Kozo','Yoshi','Maki','Senta','Riku','Nao','Emi','Oto','Kaji','Suzu','Tetsuo','Hide','Ayu','Kou','Sachi','Ren','Kano','Mutsu','Gin','Shin','Iwa','Tsuru','Yae','Oki','Kuma','Hama','Sugi','Tomi'];
const KIDN=['Kenji','Momo','Sora','Hina','Taichi','Kai','Nana','Mio','Ryu','Hiro','Yui','Koa'];
const QK=Object.keys(QUIRKS);
/* ---------- the land ---------- */
let seed=17;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const ROADS=[{k:'W',x:-10,y:220,n:'west'},{k:'E',x:W+10,y:220,n:'east'},{k:'N',x:320,y:-10,n:'north'}];
const onRoad=(x,y,w=13)=>(Math.abs(y-220)<w)||(x>320-w&&x<320+w&&y<220);
const FIELDS=[{x:172,y:110,w:56,h:40},{x:182,y:280,w:58,h:42},{x:396,y:280,w:60,h:42}],GROVE={x:446,y:132,r:26},TRAIN={x:372,y:206};
const HOUSES=[],TREES=[],STALKS=[];
{const spots=[[0.55,50],[1.2,58],[1.95,58],[2.6,50],[3.7,52],[4.15,60],[5.25,60],[5.75,52]];
 for(const [a,r] of spots){const x=SQ.x+Math.cos(a)*r,y=SQ.y+Math.sin(a)*r*0.8;if(onRoad(x,y,16))continue;HOUSES.push({x:x-10,y:y-8,w:20,h:16});}
 for(let i=0;i<900&&TREES.length<420;i++){const x=rnd()*W,y=rnd()*H,dx=(x-SQ.x)/215,dy=(y-SQ.y)/160;if(dx*dx+dy*dy<1)continue;if(onRoad(x,y,16))continue;TREES.push({x,y,r:4+rnd()*5});}
 for(let i=0;i<14;i++){const x=SQ.x+R(-150,150),y=SQ.y+R(-110,110),dx=(x-SQ.x)/200,dy=(y-SQ.y)/150;if(dx*dx+dy*dy<0.55||onRoad(x,y,18)||FIELDS.some(f=>x>f.x-6&&x<f.x+f.w+6&&y>f.y-6&&y<f.y+f.h+6)||Math.hypot(x-GROVE.x,y-GROVE.y)<GROVE.r+6)continue;TREES.push({x,y,r:4+rnd()*3});}
 for(let i=0;i<160;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*GROVE.r;STALKS.push({x:GROVE.x+Math.cos(a)*r,y:GROVE.y+Math.sin(a)*r*0.8,h:9+rnd()*7});}}
const inHouse=(x,y,m=0)=>HOUSES.some(h=>x>h.x-m&&x<h.x+h.w+m&&y>h.y-m&&y<h.y+h.h+m);
const inTree=(x,y)=>TREES.some(t=>Math.hypot(t.x-x,t.y-y)<t.r);
const STATIC=new Uint8Array(GWc*GHc);for(let y=0;y<GHc;y++)for(let x=0;x<GWc;x++){const px=x*CELL+2,py=y*CELL+2;if(inHouse(px,py)||inTree(px,py))STATIC[y*GWc+x]=1;}
const FLOWB=new Uint8Array(GWc*GHc);for(let y=0;y<GHc;y++)for(let x=0;x<GWc;x++){const px=x*CELL+2,py=y*CELL+2;if(STATIC[y*GWc+x]||inHouse(px,py,2.6)||TREES.some(t=>Math.hypot(t.x-px,t.y-py)<t.r+2.6))FLOWB[y*GWc+x]=1;}
/* ---------- state ---------- */
const KINDS={palisade:{n:'Palisade',cost:3,work:10,hp:70,seg:6,line:true,d:'A tall stake wall. Bandits must break through it, and nobody fights across it.'},
 gate:{n:'Gate',cost:10,work:30,hp:110,seg:14,line:true,fixed:true,d:'Your people walk through it. Bandits have to break it down. Click on a palisade to set a gate into it, lined up and flush.'},
 barricade:{n:'Barricade',cost:2,work:5,hp:30,seg:6,line:true,d:'Low and cheap. Slows them down, and spears reach over it.'},
 spikes:{n:'Spikes',cost:6,work:8,r:8,d:'A bed of sharpened bamboo. Slows and cuts whoever walks through.'},
 pit:{n:'Pit',cost:0,work:22,r:5,d:'Dug, covered and hidden. The first three bandits to step on it fall in.'},
 tower:{n:'Watchtower',cost:16,work:45,r:6,d:'Two archers stand on top and shoot over the walls.'},
 shrine:{n:'Shrine',cost:20,work:50,r:7,d:'Morning prayers: morale +5 every day.'},
 dojo:{n:'Dojo',cost:20,work:50,r:9,d:'Villagers who train here learn twice as fast.'},
 walkway:{n:'Walkway',cost:3,work:8,seg:6,line:true,d:'Planks and ladders behind a palisade: drag it along one. People up there fight over the wall and push off bandit ladders.'},
 tate:{n:'Standing shields',cost:2,work:4,hp:22,seg:5,line:true,d:'Wooden boards propped up in a row, as armies did in this period. Bandit arrows thud into them, your bows shoot over them, and spears reach across.'},
 latrine:{n:'Latrine',cost:6,work:14,r:4,d:'Everybody needs one, and one is enough for about forty people. Without one they use the bushes, and everyone sees.'},
 smithy:{n:'Smithy',cost:25,work:60,r:9,d:'Smiths forge better weapons, armour and bows for the whole village.'},
 pyre:{n:'Funeral pyre',cost:8,work:16,r:6,d:'Where the dead are burned. Bodies left lying around start to rot, and rot brings fever.'},
 store:{n:'Storehouse',cost:16,work:35,r:7,d:'A raised rice store with thick plaster walls. Farmers bring in 25% more rice, and burning houses no longer take rice with them. If the storehouse itself burns, a third of the rice goes with it.'},
 well:{n:'Well',cost:8,work:16,r:4,d:'Water for bucket lines when fire arrows land. Build one near the walls and the buckets have less far to run.'},
 infirmary:{n:'Infirmary',cost:18,work:40,r:8,d:'Fewer of the downed end up badly wounded, and the wounded heal twice as fast.'}};
const has=k=>S.some(s=>s.k===k&&done(s));
let FORGE={weap:0,arm:0,bow:0,fireb:0,cur:null,pts:0};
const RECIPES=[{id:'weap1',k:'weap',l:1,n:'Sharpened steel',cost:20,need:90,d:'Every defender hits 15% harder. Spears get longer steel heads.'},
 {id:'weap2',k:'weap',l:2,n:'Tamahagane blades',cost:35,need:150,req:'weap1',d:'Another 15% harder. Villagers carry curved naginata.'},
 {id:'arm1',k:'arm',l:1,n:'Padded jackets',cost:20,need:90,d:'Defenders take 15% less damage. Everyone gets a quilted jacket.'},
 {id:'arm2',k:'arm',l:2,n:'Lacquered armour and helmets',cost:40,need:160,req:'arm1',d:'Another 15% less damage. Iron helmets and lacquered plates.'},
 {id:'bow1',k:'bow',l:1,n:'Heavy crossbows',cost:20,need:100,d:'Bolts hit 50% harder and fly further. Bows on the towers get them too.'},
 {id:'fireb',k:'fireb',l:1,n:'Fire bolts',cost:25,need:100,d:'Bolts wrapped in burning pitch. Whoever they hit keeps burning, and battering rams catch fire.'}];
const recDone=r=>FORGE[r.k]>=r.l,recOpen=r=>!recDone(r)&&(!r.req||recDone(RECIPES.find(o=>o.id===r.req)))&&FORGE[r.k]===r.l-1,curRec=()=>RECIPES.find(r=>r.id===FORGE.cur),forgeNeed=()=>(curRec()||{need:1}).need;
let people=[],U=[],S=[],fallen=[],squads=[],sel=null,ctl=null,phase='day',dayNo=1,clock=0,rice=140,bamboo=70,morale=60,jobs={farm:10,bamboo:12,build:20,train:8},
 tool=null,paused=false,speed=1,log=[],scout=null,q=[],tNight=0,flow=null,flowDirty=true,wallsDirty=true,groundDirty=true,uid=1,parts=[],bolts=[],decals=[],corpses=[],shake=0,atlas=null,bakeRows=null,BV={},endT=0;
/* ---------- people ---------- */
function newVillage(){people=[];fallen=[];S=[];corpses=[];decals=[];dayNo=1;rice=90;bamboo=120;morale=60;jobs={farm:4,bamboo:6,build:10,cook:1,train:3,smith:0};FORGE={weap:0,arm:0,bow:0,fireb:0,cur:null,pts:0};log=[];ARR={};newWarlord(null);
 const war=(name,C)=>mkPerson({name,kind:'war',C});war('Tetsu',TETSU);war('Bunta',BUNTA);
 const names=VNAMES.filter(n=>!['Tetsu','Bunta','Akane','Ren'].includes(n)).sort(()=>Math.random()-0.5);for(let i=0;i<VILN;i++)mkPerson({name:names[i],kind:'vil',quirk:pk(QK),lv:Math.random()<0.15?2:1});
 for(let i=0;i<6;i++)mkPerson({name:KIDN[i],kind:'kid'});
 makeBonds();kidAges();initSquads();PET=[];for(const w of warriors())w.pers=PERSN(w);rebake();startDay(true);}
function mkPerson(o){const p=Object.assign({id:uid++,team:0,lv:1,xp:0,kills:0,wounded:0,nights:0,x:SQ.x+R(-30,30),y:SQ.y+R(-24,24),vx:0,vy:0,face:R(0,6),swing:0,flash:0,ph:R(0,6),st:'ok',morale:70},o);
 const big=o.C&&o.C.big;p.r=p.kind==='war'?(big?3.6:3.1):p.kind==='kid'?2:2.6;p.mass=p.kind==='war'?(big?4:2.5):p.kind==='kid'?0.6:1;p.sc=p.kind==='war'?(big?1.12:1.06):p.kind==='kid'?0.82:1;
 setStats(p);p.hp=p.max;people.push(p);return p;}
function setStats(p){const lv=p.lv;if(p.kind==='war'){p.max=70+lv*6+(hasP(p,'tough')?8:0);p.atk=6+lv*0.5;p.reach=5.5;p.speed=20;}else if(p.kind==='kid'){p.max=8;p.atk=0;p.reach=0;p.speed=15;}
 else{p.max=18+lv*2.5+(p.quirk==='strong'?5:0)+(hasP(p,'tough')?8:0);p.atk=2+lv*0.35+(p.quirk==='strong'?0.4:0);p.reach=6;p.speed=16;}}
function rigOf(p){if(p.rig&&p.kind==='war'&&!p.rig.C.warrior)p.rig=null;if(!p.rig&&p.promoted){p.rig=mkVillager(p.name,p.quirk||'stubborn',160);warriorize(p.rig);}if(!p.rig){p.rig=p.kind==='war'?mkUnit(p.C,{name:p.name,x:160}):p.kind==='kid'?mkChild(p.name,160):mkVillager(p.name,p.quirk,160);}return p.rig;}
// each person's sprites are baked once and kept; only people whose tool, clothes or rank changed are redrawn
const ROWCACHE=new Map();let BANROWS=null;
function rebake(){TECH.weap=FORGE.weap;TECH.arm=FORGE.arm;TECH.xbow=FORGE.bow>0;const tk=''+FORGE.weap+FORGE.arm+FORGE.bow;const FH=BAKE.FH,FW=BAKE.FW,ws=WEAR?(WEAR.winter?'w':'')+(WEAR.rain?'r':''):'';const rows=[];
 people.forEach(p=>{const r=rigOf(p);r._bakeTool=p.kind==='war'?undefined:p.kind==='kid'?null:(p.bow?'crossbow':'spear');const sig=[r._bakeTool,ws,p.kind,p.promoted?1:0,tk].join('|');let c=ROWCACHE.get(p.id);
  if(!c||c.sig!==sig){c={sig,cv:bakeAtlas([r])};ROWCACHE.set(p.id,c);}p.row=rows.length;rows.push(c.cv);});
 if(!BANROWS||BANROWS.ws!==ws){BANROWS={ws,list:[]};for(const ty of ['n','n','n','n','n','big','big','archer','boss']){try{const b=mkUnit(ty==='boss'?warlordC():banditC(ty),{side:'ban',x:160,name:'b'});if(ty==='boss')bossPal(b);BANROWS.list.push({ty,cv:bakeAtlas([b])});}catch(e){console.error(e);}}}
 BV={};for(const b of BANROWS.list){(BV[b.ty]=BV[b.ty]||[]).push(rows.length);rows.push(b.cv);}
 const cv=document.createElement('canvas');cv.width=FW*BAKE.NF;cv.height=FH*rows.length;const x=cv.getContext('2d');rows.forEach((r,i)=>x.drawImage(r,0,i*FH));
 PORT=new Map();atlas=cv;bakeRows=rows.length;if(spriteMat){spriteMat.uniforms.map.value.image=atlas;spriteMat.uniforms.map.value.needsUpdate=true;spriteMat.uniforms.cell.value.set(1/BAKE.NF,1/bakeRows);}groundDirty=true;}
const living=()=>people.filter(p=>p.st!=='dead');
const adults=()=>people.filter(p=>p.kind==='vil'&&p.st!=='dead');
/* ---------- structures ---------- */
function segD(px,py,a){const dx=a.x2-a.x1,dy=a.y2-a.y1,Ln=dx*dx+dy*dy||1;let t=((px-a.x1)*dx+(py-a.y1)*dy)/Ln;t=cl(t,0,1);const qx=a.x1+dx*t,qy=a.y1+dy*t;return [Math.hypot(px-qx,py-qy),qx,qy];}
const isLine=s=>KINDS[s.k].line,up=u=>u.st==='ok'||u.st==='rout',done=s=>s.prog>=1;
function place(k,x1,y1,x2,y2){const K=KINDS[k];let made=0;
 if(k==='walkway'){const dl={x1,y1,x2,y2};for(const o of S){if(o.k!=='palisade'||S.some(w=>w.k==='walkway'&&w.on===o.id))continue;const mx=(o.x1+o.x2)/2,my=(o.y1+o.y2)/2;if(segD(mx,my,dl)[0]>6)continue;if(bamboo<K.cost){say('Not enough bamboo.','d');break;}bamboo-=K.cost;S.push({id:uid++,k:'walkway',on:o.id,x1:o.x1,y1:o.y1,x2:o.x2,y2:o.y2,prog:0,hp:1,max:1});made++;}if(!made)say('Drag the walkway along a palisade.','d');}
 else if(K.line){if(k==='gate'){const g=gateFit(x1,y1);if(g){setGateIn(g);return;}}({x1,y1,x2,y2}=lineFit(k,x1,y1,x2,y2));let Ln=Math.hypot(x2-x1,y2-y1);if(K.fixed){const ang=Ln>2?Math.atan2(y2-y1,x2-x1):Math.PI/2;x2=x1+Math.cos(ang)*K.seg;y2=y1+Math.sin(ang)*K.seg;Ln=K.seg;}if(Ln<3)return;
  const n=Math.max(1,Math.round(Ln/K.seg));for(let i=0;i<n;i++){if(bamboo<K.cost){say('Not enough bamboo.','d');break;}const a=i/n,b=(i+1)/n,s={id:uid++,k,x1:L(x1,x2,a),y1:L(y1,y2,a),x2:L(x1,x2,b),y2:L(y1,y2,b),prog:0,hp:K.hp,max:K.hp};
   const mx=(s.x1+s.x2)/2,my=(s.y1+s.y2)/2;if(inHouse(mx,my,1)||Math.hypot(mx-SQ.x,my-SQ.y)<SQ.r+3||mx<4||my<4||mx>W-4||my>H-4)continue;
   if(k==='gate'){S=S.filter(o=>!(isLine(o)&&o.k!=='gate'&&segD(mx,my,o)[0]<5&&(refund(o),true)));}
   bamboo-=K.cost;S.push(s);made++;}}
 else{if(bamboo<K.cost){say('Not enough bamboo.','d');return;}if(inHouse(x1,y1,K.r)||Math.hypot(x1-SQ.x,y1-SQ.y)<SQ.r+K.r||S.some(o=>!isLine(o)&&Math.hypot(o.x-x1,o.y-y1)<o.r+K.r-2))return;
  bamboo-=K.cost;S.push({id:uid++,k,x:x1,y:y1,r:K.r,prog:0,hp:k==='pit'?3:1,max:1});made++;}
 if(made){wallsDirty=true;flowDirty=true;groundDirty=true;}updUI();}
function refund(s){bamboo+=Math.round(KINDS[s.k].cost*(1-s.prog));}
function eraseAt(x,y){let best=null,bd=5;for(const s of S){const d=isLine(s)?segD(x,y,s)[0]:Math.hypot(s.x-x,s.y-y)-s.r+2;if(d<bd){bd=d;best=s;}}if(!best)return;refund(best);S.splice(S.indexOf(best),1);S=S.filter(w=>!(w.k==='walkway'&&w.on===best.id&&(refund(w),true)));wallsDirty=flowDirty=groundDirty=true;updUI();}
const blocks=s=>isLine(s)&&s.k!=='walkway'&&done(s)&&s.hp>0;
/* ---------- flow field for bandits (to the square) ---------- */
function buildFlow(){try{navBuild();}catch(e){console.error(e);}const cost=new Float32Array(GWc*GHc);for(const s of S)if(blocks(s)){const x0=Math.floor((Math.min(s.x1,s.x2)-5)/CELL),x1=Math.ceil((Math.max(s.x1,s.x2)+5)/CELL),y0=Math.floor((Math.min(s.y1,s.y2)-5)/CELL),y1=Math.ceil((Math.max(s.y1,s.y2)+5)/CELL);
  const c=4+s.hp/5;for(let y=Math.max(0,y0);y<=Math.min(GHc-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(GWc-1,x1);x++)if(segD(x*CELL+2,y*CELL+2,s)[0]<3.4)cost[y*GWc+x]=Math.max(cost[y*GWc+x],c);}
 for(const l of LADS){const cx=Math.floor(l.x/CELL),cy=Math.floor(l.y/CELL);for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)if(x>=0&&y>=0&&x<GWc&&y<GHc&&cost[y*GWc+x])cost[y*GWc+x]=2;}
 const d=new Float64Array(GWc*GHc).fill(1e9),hp=[];const push=(i,v)=>{hp.push([v,i]);let k=hp.length-1;while(k>0){const p=(k-1)>>1;if(hp[p][0]<=hp[k][0])break;[hp[p],hp[k]]=[hp[k],hp[p]];k=p;}};
 const pop=()=>{const t=hp[0],l=hp.pop();if(hp.length){hp[0]=l;let k=0;for(;;){const a=2*k+1,b=a+1;let m=k;if(a<hp.length&&hp[a][0]<hp[m][0])m=a;if(b<hp.length&&hp[b][0]<hp[m][0])m=b;if(m===k)break;[hp[m],hp[k]]=[hp[k],hp[m]];k=m;}}return t;};
 for(let y=0;y<GHc;y++)for(let x=0;x<GWc;x++)if(Math.hypot(x*CELL+2-SQ.x,y*CELL+2-SQ.y)<SQ.r){d[y*GWc+x]=0;push(y*GWc+x,0);}
 const N=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]];
 while(hp.length){const [v,i]=pop();if(v>d[i])continue;const x=i%GWc,y=(i/GWc)|0;for(const [dx,dy,c] of N){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GWc||ny>=GHc)continue;const j=ny*GWc+nx;if(FLOWB[j])continue;const nv=v+c*(cost[j]?cost[j]:1);if(nv<d[j]){d[j]=nv;push(j,nv);}}}
 flow={d,cost};flowDirty=false;buildWalks();}
function flowDir(x,y){const cx=cl(Math.floor(x/CELL),0,GWc-1),cy=cl(Math.floor(y/CELL),0,GHc-1);let best=flow.d[cy*GWc+cx],bx=0,by=0;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GWc||ny>=GHc)continue;const v=flow.d[ny*GWc+nx];if(v<best){best=v;bx=dx;by=dy;}}
 if(!bx&&!by||best>=1e9){let bv=1e9,tx=0,ty=0;for(let r=1;r<=8&&bv>=1e9;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GWc||ny>=GHc)continue;const v=flow.d[ny*GWc+nx];if(v<bv){bv=v;tx=dx;ty=dy;}}if(bv<1e9){bx=tx;by=ty;}else{bx=SQ.x-x;by=SQ.y-y;}}const l=Math.hypot(bx,by)||1;return [bx/l,by/l];}
/* ---------- spatial hash ---------- */
const HC=8,hash=new Map();function rehash(){hash.clear();for(const u of U){if(!up(u)||u.tower)continue;const k=((u.x/HC)|0)+','+((u.y/HC)|0);let a=hash.get(k);if(!a)hash.set(k,a=[]);a.push(u);}}
function near(x,y,r,fn){const x0=((x-r)/HC)|0,x1=((x+r)/HC)|0,y0=((y-r)/HC)|0,y1=((y+r)/HC)|0;for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const a=hash.get(gx+','+gy);if(a)for(const u of a)fn(u);}}
/* ---------- day ---------- */
function startDay(first){phase='day';clock=0;tool=null;sel=null;ctl=null;U=living().filter(p=>p.kind!=='kid'||true);bolts=[];q=[];
 for(const p of people){p.st=p.st==='dead'?'dead':'ok';p.tower=null;if(p.st!=='dead'){p.hp=p.wounded?Math.min(p.hp,p.max*0.3):p.max;}}
 if(!first){const eat=Math.ceil(living().length*0.5*SEA().eat);if(rice>=eat){rice-=eat;}else{rice=0;morale=Math.max(0,morale-15);say('There was not enough rice. People went hungry. Morale −15.','d');}
  houseRepairs();arrivals();storyDay();popDay();pestilence();for(const w of warriors())w.pers=PERSN(w);driftJobs();for(const p of adults()){if(p.job&&p.job!=='idle'&&p.job===p.lastJob&&p.dayOff!==dayNo-1)p.sameDays=(p.sameDays||1)+1;else p.sameDays=1;p.lastJob=p.job;if(hasM(p,'kind')){morale=Math.min(100,morale+1);}if(hasM(p,'bitter')){morale=Math.max(0,morale-1);}if(p.job==='train')hist(p).trainDays++;p.nursing=null;}
  if(S.some(s=>s.k==='shrine'&&done(s))){morale=Math.min(100,morale+5);say('Morning prayers at the shrine. Morale +5.','g');}}
 {const si=seasonIdx(dayNo);RAIN=dayNo>1&&Math.random()<SEASONS[si].rainP;if(dayNo>1&&seasonIdx(dayNo-1)!==si){setTimeout(()=>{banner(SEASONS[si].n+' arrives');showModal(SEASONS[si].n,`<p>${SEASONS[si].d}</p>`,[{l:'OK'}]);},400);}if(si===3&&!first)for(const p of people)addStress(p,3);if(RAIN)say('Rain today. Mud everywhere: building goes slower, and people put on straw capes.');applySeason();const nw=si===3||RAIN?{winter:si===3,rain:RAIN}:null;if(JSON.stringify(nw)!==JSON.stringify(WEAR)){WEAR=nw;if(atlas)rebake();}}
 const n=dayNo,total=Math.round((n<=4?36+n*20+n*n:132+11*(n-4))*SEA().night*(n===FINAL?0.85:1)*CROWD),dirs=ROADS.map(r=>r.k).sort(()=>Math.random()-0.5),heavy=dirs[0],second=n>=2?dirs[1]:null;
 scout={total,split:second?{[heavy]:Math.round(total*0.62),[second]:total-Math.round(total*0.62)}:{[heavy]:total},brutes:Math.min(5,1+Math.floor(n*0.7)),archers:n>=2?Math.min(7,n+1):0,ladders:n>=2?Math.min(6,1+n):0,revealed:false};planRaid(n);wlProbe();
 if(first&&dayNo===1&&!people.some(p=>p.job&&p.job!=='idle'))assignJobs();for(const p of people){if(p.kind==='war'){p.job='guard';}else if(p.kind==='kid')p.job='idle';else if(!p.job)p.job='idle';}syncJobs();if(first&&dayNo===1)say('Bandits burned the next valley. Your village has a day to get ready. Build walls, then hold them through the night.','g');
 say(`Scouts report about ${total} bandits tonight, mostly from the ${ROADS.find(r=>r.k===heavy).n}${second?` and some from the ${ROADS.find(r=>r.k===second).n}`:''}.`);
 setTimeout(showPerks,300);for(const p of people){p.mood=(p.mood||0)*0.7;if(p.griefs)p.griefs=p.griefs.filter(g=>dayNo-g.night<3);}genPetitions(dayNo===1?'first':'day');save();updUI();}
function syncJobs(){for(const k of Object.keys(JOBD))jobs[k]=adults().filter(p=>!p.wounded&&p.job===k).length;}
function assignJobs(){setTimeout(()=>{for(const p of adults())p.jobDays=1+Math.floor(Math.random()*3);},0);const av=adults().filter(p=>!p.wounded);for(const p of av)p.job='idle';let i=0;const order=['build','bamboo','farm','cook','train','smith','cleanup'];
 const pool=av.slice().sort((a,b)=>a.id-b.id);for(const k of order){let n=Math.min(jobs[k],pool.length-i);for(let j=0;j<n;j++)pool[i++].job=k;}
 for(const p of people)if(p.kind!=='vil'||p.wounded)p.job=p.kind==='war'?'guard':'idle';}
const totalJobs=()=>jobs.farm+jobs.bamboo+jobs.build+jobs.train+(has('smithy')?jobs.smith||0:0);
/* ---------- the dead: cleanup, the pyre, pestilence ---------- */
const pyre=()=>{let b=null;for(const s of S)if(s.k==='pyre'&&done(s)){b=b||s;}return b;};
function cleanupSpot(p){const P=pyre();if(p.carry){if(!P)return {x:SQ.x-20+(p.id%5)*3,y:SQ.y-24,wait:true};return {x:P.x+Math.cos(p.id)*(P.r+1.5),y:P.y+Math.sin(p.id)*(P.r+1.5),drop:P};}
 let c=p.claim&&corpses.includes(p.claim)&&!p.claim.carried?p.claim:null;if(!c){let bd=1e9;for(const b of corpses){if(b.carried||(b.claimBy&&b.claimBy!==p&&b.claimBy.claim===b&&b.claimBy.st!=='dead'))continue;const d=Math.hypot(b.x-p.x,b.y-p.y)+(b.team===0?-30:0);if(d<bd){bd=d;c=b;}}if(c){p.claim=c;c.claimBy=p;}}
 if(!c)return {x:SQ.x+((p.id*7)%30)-15,y:SQ.y+((p.id*11)%24)-12,none:true};return {x:c.x,y:c.y,body:c};}
function pickUp(p,b){b.carried=true;p.carry=b;p.claim=null;groundDirty=true;if(b.team===0&&b!==p){bark(p,pk([`Come on, ${b.name}. Let's get you home.`,`Easy now, ${b.name}.`,'Gently...']));}else if(Math.random()<0.15)chat(p,pk(['Ugh.','He stinks already.','Heavy brute.','Don\'t look at its face.']));}
function burn(p,P){const b=p.carry;hist(p).carried++;if(b.team===0&&b.name)note(p,`Carried ${b.name} to the pyre.`);p.carry=null;const i=corpses.indexOf(b);if(i>=0)corpses.splice(i,1);P.fire=Math.min(40,(P.fire||0)+8);P.burned=(P.burned||0)+1;
 if(b.team===0&&b.name){b.burned=true;say(`${b.name} is laid on the pyre.`,'g');for(const o of people)if(o.st!=='dead'&&o.rel&&o.rel[b.name]&&o.rel[b.name]!=='rival'){o.mood=(o.mood||0)+6;}const m=people.find(o=>o.st!=='dead'&&o.rel&&o.rel[b.name]&&o.rel[b.name]!=='rival');if(m)bark(m,pk([`Goodbye, ${b.name}.`,`Rest now, ${b.name}.`,`${b.name}...`]),3.5);}}
function pestilence(){{const out=corpses.filter(b=>b.team===1&&!b.carried&&!b.claimBy&&tallBetween(b,SQ));if(out.length){corpses=corpses.filter(b=>!out.includes(b));groundDirty=true;say(`Crows and wolves see to the ${out.length} bandit${out.length===1?'':'s'} left outside the walls. Only the dead inside need carrying to the pyre.`);}}for(const b of corpses)b.age=(b.age||0)+1;const rot=corpses.filter(b=>!b.carried&&b.age>=2).length,fresh=corpses.filter(b=>!b.carried&&b.age===1).length;
 for(const p of people)if(p.sick&&p.st!=='dead'){if(Math.random()<(has('infirmary')?0.05:0.14)*(p.nursed?0.5:1)){p.st='dead';p.cause={night:dayNo,where:'of the fever'};fallen.push(p);p.age=0;corpses.push(p);grieve(p);say(`${p.name} died of the fever.`,'d');}else if(!p.wounded)p.sick=false;}
 if(rot){const n=Math.min(12,Math.floor(rot/5+Math.random()*rot/5));const pool=people.filter(p=>p.st!=='dead'&&!p.sick&&p.kind!=='war').sort(()=>Math.random()-0.5);
  for(let i=0;i<n&&i<pool.length;i++){const p=pool[i];p.sick=true;p.wounded=Math.max(p.wounded||0,2);p.job=p.job;}morale=Math.max(0,morale-Math.min(15,rot/3));
  say(`Flies swarm over ${rot} rotting bodies.${n?` ${n} ${n===1?'person has':'people have'} the fever.`:''} Get them to the pyre.`,'d');}
 else if(fresh>8)say(`${fresh} bodies still lie where they fell. Tomorrow they will start to rot.`,'d');}
function workSpot(p){if(p.job==='cook'&&p.dayOff!==dayNo)return {x:FIRE.x-5+(p.id%3)*5,y:FIRE.y-5};if(p.dayOff===dayNo){if(p.nursing&&p.nursing.st!=='dead')return {x:p.nursing.x+2,y:p.nursing.y+1};return {x:SQ.x-30+(p.id%7)*4,y:SQ.y-28};}if(p.job==='cleanup')return cleanupSpot(p);if(p.job==='farm'){const f=FIELDS[p.id%FIELDS.length];return {x:f.x+((p.id*7)%f.w),y:f.y+((p.id*13)%f.h)};}
 if(p.job==='bamboo'){const a=p.id*2.4,r=8+(p.id*5)%22;return {x:GROVE.x+Math.cos(a)*r,y:GROVE.y+Math.sin(a)*r*0.8};}
 if(p.job==='smith'){const sm=S.find(s=>s.k==='smithy'&&done(s));if(sm)return {x:sm.x+((p.id*7)%10)-5,y:sm.y+11};}
 if(p.job==='train'){const dj=S.find(s=>s.k==='dojo'&&done(s));const c=dj||TRAIN;return {x:c.x+((p.id*7)%24)-12,y:c.y+((p.id*5)%18)-9};}
 if(p.job==='build'){const t=buildTarget(p);if(t)return t;return {x:SQ.x+((p.id*7)%30)-15,y:SQ.y+((p.id*11)%24)-12};}
 if(p.standAt)return p.standAt;
 if(p.job==='guard')return {x:SQ.x+(p.C===BUNTA?10:-10)+(p.promoted?(p.id%5)*4-8:0),y:SQ.y-14};
 return {x:SQ.x+Math.cos(p.id)*(26+(p.id%5)*4),y:SQ.y+Math.sin(p.id)*(20+(p.id%4)*4)};}
function buildTarget(p){let s=p.site&&S.includes(p.site)&&(p.site.prog<1||p.site.hp<p.site.max)?p.site:null;
 if(!s){let best=null,bd=1e9;for(const o of S){const need=o.prog<1||(isLine(o)&&o.hp<o.max);if(!need)continue;const ox=isLine(o)?(o.x1+o.x2)/2:o.x,oy=isLine(o)?(o.y1+o.y2)/2:o.y;
  const crowd=people.filter(z=>z.site===o).length;const d=Math.hypot(ox-p.x,oy-p.y)+crowd*25+(o.prog<1?0:40);if(d<bd){bd=d;best=o;}}s=best;p.site=s;}
 if(!s)return null;if(isLine(s)){const t=((p.id*37)%10)/10;const x=L(s.x1,s.x2,t),y=L(s.y1,s.y2,t);const nx=-(s.y2-s.y1),ny=s.x2-s.x1,nl=Math.hypot(nx,ny)||1,side=Math.sign((SQ.x-x)*nx+(SQ.y-y)*ny)||1;return {x:x+nx/nl*3.5*side,y:y+ny/nl*3.5*side,s};}
 return {x:s.x+Math.cos(p.id)*(s.r+2),y:s.y+Math.sin(p.id)*(s.r+2),s};}
function dayStep(dt){if(CINE)return;navBudget=10;if(!NAVD)navBuild();dreadDay(dt);storyStep(dt);clock+=dt/DAY_LEN;let workAll=0;
 for(const p of people){if(p.st==='dead')continue;p.swing=Math.max(0,p.swing-dt);p.flash=Math.max(0,p.flash-dt);
  if(p.hidden){p.latT-=dt;if(p.latT<=0)leaveLatrine(p);continue;}
  p.bl=(p.bl??R(0,70))+dt*(0.35+(p.quirk==='glutton'?0.2:0))*(p.kind==='war'?0.6:1);if(p.bl>88&&!p.need&&!p.wounded&&!p.held){releaseAct(p);goLatrine(p);}needsStep(p,dt);
  const t=p.need?latSpot(p):p.held?{x:p.x,y:p.y,hold:true}:p.summon?{x:p.summon.x,y:p.summon.y,hold:Math.hypot(p.summon.x-p.x,p.summon.y-p.y)<1.5}:(p.persQ&&p.persQ.length)?persSpot(p):p.wounded?{x:SQ.x-40+(p.id%6)*5,y:SQ.y+30}:p.act?actSpot(p):workSpot(p);const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy),sp=(p.kind==='kid'?13:p.need&&p.bl>96?26:p.carry?15:p.summon||t.pers?21:18);
  if(t.hold||p.talking&&!p.act){p.vx*=0.7;p.vy*=0.7;}else if(p.need&&d<=2){atLatrine(p,t,dt);p.vx*=0.8;p.vy*=0.8;}else if(t.pers&&d<=4){p.vx*=0.7;p.vy*=0.7;persArrive(p,t.pers);}else if(p.act&&d<=2){p.vx*=0.7;p.vy*=0.7;runAct(p,dt);}else if(d>2){let mx=dx,my=dy,md=d;const nd=navDir(p,t.x,t.y,dt,true);if(nd){mx=nd[0];my=nd[1];md=Math.hypot(mx,my)||1;}p.vx=L(p.vx,mx/md*sp,Math.min(1,dt*4));p.vy=L(p.vy,my/md*sp,Math.min(1,dt*4));p.face=Math.atan2(p.vy,p.vx);}else{p.vx*=0.8;p.vy*=0.8;
   if(p.wounded||p.job==='idle'||p.job==='guard'||p.dayOff===dayNo){}
   else{p.work=(p.work||0)+dt;if(p.work>1.1){p.work=0;p.swing=0.45;}const sk=(p.kind==='war'?1.5:1)*(p.quirk==='strong'?1.25:1)*(hasM(p,'bitter')?0.8:1)*(needsOf(p).hunger>90?0.7:1);
    
    if(p.job==='cleanup'){if(t.body&&!t.body.carried)pickUp(p,t.body);else if(t.drop&&p.carry)burn(p,t.drop);else if(t.wait&&Math.random()<dt/8)chat(p,pk(['Where do we put them?','We need a pyre!','Somebody build a pyre!']),2.6,{gap:20});}
    else if(p.job==='farm'){rice+=dt*0.07*sk*SEA().farm*(has('store')?1.25:1);if(SEA().farm===0&&Math.random()<dt/90)chat(p,pk(['The ground is like iron.','Nothing grows in this.','My hoe just bounced.']));}else if(p.job==='bamboo')bamboo+=dt*0.055*WORKX*sk;
    else if(p.job==='smith'){const rc=curRec();if(rc){FORGE.pts+=dt*0.9*WORKX*sk;if(Math.random()<dt*2)parts.push({x:p.x+R(-2,2),y:p.y+R(-2,2),h:4,vx:R(-12,12),vy:R(-12,12),vh:R(10,24),life:0.35,c:pk([0xffc040,0xff8020])});if(FORGE.pts>=rc.need){FORGE.pts=0;FORGE[rc.k]=rc.l;FORGE.cur=null;say(`The smiths finish: ${rc.n}. ${rc.d}`,'g');[0,0.25,0.5].forEach(d=>setTimeout(()=>{SND.last.anvil=0;sfx.anvil(p);},d*1000));setTimeout(()=>sfx.levelUp(),800);bark(p,rc.k==='arm'?'Try it on. It fits!':rc.k==='bow'||rc.k==='fireb'?'Mind your fingers with these.':'Done! Feel the edge on that.');banner(rc.n);if(atlas&&rc.k!=='fireb')setTimeout(()=>rebake(),50);}}else if(Math.random()<dt/25)chat(p,pk(['Nothing to forge. Pick something in the Jobs menu.','The fire is hot and I have nothing to hammer.','Tell me what to make!']),2.4);}
    else if(p.job==='train'){const dj=S.some(s=>s.k==='dojo'&&done(s));gainXP(p,dt*(dj?1.2:0.6)*1.6*(p.kind!=='war'&&people.some(w=>w.kind==='war'&&w.job==='train'&&w.st!=='dead'&&!w.wounded)?1.6:1));}
    else if(p.job==='cook'){}
    else if(p.job==='build'&&t.s){hist(p).build+=dt;const fm=people.some(o=>o.foreman&&o.st!=='dead'&&o.job==='build'&&!o.wounded);const sk2=sk*(fm?1.15:1);const s=t.s,K=KINDS[s.k];if(s.prog<1){s.prog=Math.min(1,s.prog+dt*1.35*WORKX*sk2*(RAIN?0.75:1)/K.work);if(s.prog>=1){wallsDirty=flowDirty=groundDirty=true;if(!isLine(s)&&s.k!=='pit'&&s.k!=='spikes')say(`The ${K.n.toLowerCase()} is finished.`,'g');}else if(Math.random()<dt*2)wallsDirty=true;}
     else if(isLine(s)&&s.hp<s.max){s.hp=Math.min(s.max,s.hp+dt*1.6*sk);if(Math.random()<dt)wallsDirty=true;if(s.hp>=s.max)p.site=null;}workAll++;}}}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.ph+=Math.hypot(p.vx,p.vy)*dt*0.55;pushHouses(p);}
 for(const p of people)if(p.st!=='dead'&&p.wounded){p.healT=(p.healT||0)+dt;}
 convoStep(dt);if(clock>=1)toEvening();}
/* ---------- the latrine ---------- */
const JOBBARK={farm:['My back...','Grow, you little devils.','Who planted this row crooked?'],bamboo:['Timber!','Watch your feet!','This one fights back.'],build:['Hold it straight!','Who has the mallet?','Higher! No, lower.'],train:['Hah! Hah!','Again!','My arms...'],smith:['Hot! Hot!','Pass the tongs.']};
const QBARK=['Hurry UP in there!','What are you DOING in there?','I can\'t hold it...','Some of us have walls to build!','Did you fall in?'];
function latrineFor(p){let b=null,bd=1e9;for(const s of S)if(s.k==='latrine'&&done(s)){const d=Math.hypot(s.x-p.x,s.y-p.y)+(s.q?s.q.length*12:0);if(d<bd){bd=d;b=s;}}return b;}
function dropCarry(p){if(p.carry){p.carry.carried=false;p.carry.x=p.x;p.carry.y=p.y;p.carry=null;groundDirty=true;}}
function goLatrine(p){dropCarry(p);const L=latrineFor(p);p.need=true;p.woods=false;if(L&&(L.q?L.q.length:0)+(L.occ?1:0)>=3){p.lat=null;p.woods=true;let b=null,bd=1e9;for(const t of TREES){const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;b=t;}}const a=Math.atan2(b.y-SQ.y,b.x-SQ.x);p.bush={x:b.x+Math.cos(a)*((b.r||3)+2.5),y:b.y+Math.sin(a)*((b.r||3)+2.5)};return;}
 if(L){L.q=L.q||[];L.q.push(p);p.lat=L;}else{p.lat=null;let b=null,bd=1e9;for(const t of TREES){const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<bd){bd=d;b=t;}}p.bush={x:b.x+b.r+1.5,y:b.y};}}
function latSpot(p){const L=p.lat;if(p.woods&&p.bush)return p.bush;if(!L||!S.includes(L)){if(!p.bush)goLatrine(p);return p.bush||{x:p.x,y:p.y};}const i=L.q.indexOf(p),a=Math.atan2(SQ.y-L.y,SQ.x-L.x);return {x:L.x+Math.cos(a)*(5+i*3.2),y:L.y+Math.sin(a)*(5+i*3.2)};}
function atLatrine(p,t,dt){const L=p.lat;if(!L&&p.woods){p.woods=false;p.bush=null;p.hidden=true;p.latT=R(4,6);if(Math.random()<0.2)chat(p,pk(['The latrine queue is to the river and back. I\'m going to the trees.','Back in a bit.']));return;}if(!L){p.bushT=(p.bushT||0)+dt;p.face=Math.PI/2;if(p.bushT>3.5){p.bushT=0;p.bl=0;p.need=false;p.bush=null;p.mood=(p.mood||0)-2;const w=people.find(o=>o!==p&&o.st!=='dead'&&Math.hypot(o.x-p.x,o.y-p.y)<25);if(w)chat(w,pk(['Not in front of everyone!','We need a latrine!','My eyes!']));}return;}
 const i=L.q.indexOf(p);if(i===0&&!L.occ){L.occ=p;p.hidden=true;p.latT=R(2,4);L.q.shift();if(Math.random()<0.5)chat(p,'Occupied!');return;}
 if(L.q.length>3&&i===L.q.length-1&&Math.random()<dt*0.25)chat(p,pk(QBARK));
 const nb=L.q[i-1];if(nb&&p.rel&&p.rel[nb.name]==='rival'&&Math.random()<dt*0.15){chat(p,pk(['You again.','Don\'t look at me.','Of course it\'s you.']));p.mood=(p.mood||0)-1;}}
function leaveLatrine(p){const L=p.lat;p.hidden=false;p.need=false;p.bl=0;if(L){L.occ=null;p.x=L.x+Math.cos(Math.atan2(SQ.y-L.y,SQ.x-L.x))*5;p.y=L.y+Math.sin(Math.atan2(SQ.y-L.y,SQ.x-L.x))*5;if(Math.random()<0.25)chat(p,pk(['Ahh.','Don\'t go in there for a bit.','What? Some of us need time.']));}p.lat=null;}
function clearLatrines(){for(const p of people)dropCarry(p);for(const s of S)if(s.k==='latrine'){s.q=[];s.occ=null;}for(const p of people){if(p.hidden){p.hidden=false;p.late=R(4,9);}p.need=false;p.lat=null;p.bush=null;p.woods=false;}}
function pushHouses(u){for(const h of HOUSES){if(u.x>h.x-u.r&&u.x<h.x+h.w+u.r&&u.y>h.y-u.r&&u.y<h.y+h.h+u.r){const l=u.x-(h.x-u.r),r=h.x+h.w+u.r-u.x,t=u.y-(h.y-u.r),b=h.y+h.h+u.r-u.y,m=Math.min(l,r,t,b);if(m===l)u.x=h.x-u.r;else if(m===r)u.x=h.x+h.w+u.r;else if(m===t)u.y=h.y-u.r;else u.y=h.y+h.h+u.r;}}}
/* ---------- the people: bonds, squads, petitions ---------- */
const REL={spouse:{n:'married to',i:'⚭',v:2},sibling:{n:'sibling of',i:'≋',v:1},friend:{n:'friends with',i:'♥',v:1},rival:{n:'can\'t stand',i:'⚡',v:-2}};
function setRel(a,b,k,r){(a.rel=a.rel||{})[b.name]=k;(b.rel=b.rel||{})[a.name]=k;if(k==='friend'||k==='rival'){const w=r?'__'+r:k==='friend'?pk(FRIENDR):pk(RIVALR);(a.why=a.why||{})[b.name]=w;(b.why=b.why||{})[a.name]=r?w:k==='friend'?w:pk(RIVALR);}setAff(a,b,{spouse:70,sibling:40,friend:50,rival:-50}[k]);}
function makeBonds(){const ad=adults();for(const p of ad)p.rel={};const sh=a=>a.slice().sort(()=>Math.random()-0.5);
 const fem=sh(ad.filter(p=>FEM.has(p.name))),men=sh(ad.filter(p=>!FEM.has(p.name)));for(let i=0;i<Math.min(11,fem.length,men.length);i++)setRel(fem[i],men[i],'spouse');
 for(let i=0;i<7;i++){const [a,b]=sh(ad);if(!a.rel[b.name])setRel(a,b,'sibling');}
 for(const p of ad){const n=1+(Math.random()<0.5?1:0);for(let k=0;k<n;k++){const o=pk(ad);if(o!==p&&!p.rel[o.name])setRel(p,o,'friend');}}
 for(let i=0;i<24;i++){const a=pk(ad),b=pk(ad);if(a!==b&&!a.rel[b.name])setRel(a,b,'rival');}
 const parents=ad.filter(p=>Object.values(p.rel).includes('spouse'));for(const k of people.filter(p=>p.kind==='kid'))k.parent=pk(parents).name;}
let SQS=[],sqId=1,PET=[],bakeDirty=false;
const sqMembers=s=>people.filter(p=>p.sqId===s.id&&p.st!=='dead'&&p.kind==='vil');
const sqOf=p=>SQS.find(s=>s.id===p.sqId);
function sqName(s){const m=sqMembers(s);const lead=m.slice().sort((a,b)=>b.lv-a.lv||b.kills-a.kills||a.id-b.id)[0];return (lead?lead.name+"'s ":'An empty squad of ')+(s.bow?'bows':'spears');}
function newSquad(bow){const s={id:sqId++,bow,col:COLS[(sqId-2)%COLS.length]};SQS.push(s);return s;}
function initSquads(){SQS=[];sqId=1;const ad=adults().sort(()=>Math.random()-0.5);const nb=Math.round(ad.length*0.18);
 const bs=newSquad(true);const bows=ad.filter(p=>p.quirk==='sharp').concat(ad.filter(p=>p.quirk!=='sharp')).slice(0,nb);for(const p of bows)p.sqId=bs.id;
 const rest=ad.filter(p=>!bows.includes(p)),n=Math.max(1,Math.round(rest.length/7)),sp=[];for(let i=0;i<n;i++)sp.push(newSquad(false));rest.forEach((p,i)=>p.sqId=sp[i%n].id);}
function cohesion(s){const m=sqMembers(s);let v=0;for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++){const k=m[i].rel&&m[i].rel[m[j].name];if(k)v+=REL[k].v;}return v;}
const cohText=v=>v>=6?'Tight-knit':v>=2?'Getting along':v>=-1?'Mostly strangers':v>=-4?'Bickering':'At each other\'s throats';
function bondsIn(p,s){const out=[];if(!s)return out;for(const o of sqMembers(s))if(o!==p&&p.rel&&p.rel[o.name])out.push({o,k:p.rel[o.name]});return out;}
function bondScore(p,s){return bondsIn(p,s).reduce((a,b)=>a+REL[b.k].v,0);}
function moveTo(p,s){if(!s||p.sqId===s.id)return;const was=sqOf(p);p.sqId=s.id;bakeDirty=true;if(was&&!sqMembers(was).length)SQS=SQS.filter(x=>x!==was);}
function bestSquad(p,bow){let best=null,bv=-1e9;for(const s of SQS){if(s.id===p.sqId||(bow!=null&&s.bow!==bow))continue;const v=bondScore(p,s)*3-Math.max(0,sqMembers(s).length-13);if(v>bv){bv=v;best=s;}}return best||newSquad(bow!=null?bow:!!(sqOf(p)||{}).bow);}
const moodText=m=>m>=12?'cheerful':m>=4?'in good spirits':m>-4?'steady':m>-12?'unhappy':'miserable';
const he=p=>FEM.has(p.name)?'she':'he',his=p=>FEM.has(p.name)?'her':'his',him=p=>FEM.has(p.name)?'her':'him',spouseWord=p=>FEM.has(p.name)?'wife':'husband';
function warName(){const w=people.filter(p=>p.kind==='war'&&p.st!=='dead');return w.length?pk(w).name:'the headman';}
const Cap=t=>t[0].toUpperCase()+t.slice(1);
function note(p,t){if(!p)return;p.story=(p.story||[]).concat(t).slice(-6);}
const hist=p=>p.hist||(p.hist={kills:0,pushes:0,carried:0,build:0,trainDays:0,fevers:0});
const relWord=(p,o,k)=>k==='spouse'?spouseWord(o):k==='sibling'?(FEM.has(o.name)?'sister':'brother'):k==='friend'?'friend':'rival';
const CRAFT=['a carpenter in the river town','a temple builder, for one summer, before the argument','the man who fixed every roof in the valley','apprenticed to a fence-maker, which she insists is a real trade'];
const OFFER=['The crows were flying backwards this morning.','My grandmother\'s comb broke in the night. That is never good.','I dreamt of a white fox. You know what that means.','The well water tastes of iron. The spirit is angry.'];
const LISTEN=['They used to whistle when they worked. I keep waiting to hear it.','We were going to plant plums together in the spring.','I still set out two bowls. Every morning.','Nobody else laughed at my jokes.'];
/* Each request comes from what is actually happening to that person. Occasional: one or two a day at most. */
const PETS=[
 {k:'ration',w:3,when:'day',cond:p=>rice<living().length*1.6&&['build','farm','bamboo'].includes(p.job),make:p=>({text:`"The ${JOBD[p.job][0].toLowerCase()} crew are working on half a bowl. We can't swing a mallet on half a bowl."`,note:`Rice is short: ${Math.floor(rice)} left for ${living().length} mouths.`,opts:[
  {l:'Give the workers extra rice',fn:()=>{rice=Math.max(0,rice-12);for(const o of adults())if(o.job===p.job)o.mood=(o.mood||0)+5;note(p,`Spoke up for the ${JOBD[p.job][0].toLowerCase()} crew and got them extra rice.`);say(`The ${JOBD[p.job][0].toLowerCase()} crew eat well today.`,'g');}},
  {l:'"Everyone is hungry."',fn:()=>{p.mood=(p.mood||0)-4;}}]})},
 {k:'dayoff',w:3,when:'day',cond:p=>p.job&&p.job!=='idle'&&(p.sameDays||0)>=3,make:p=>({text:`"${p.sameDays} days on ${JOBD[p.job][0].toLowerCase()} without a break. My hands have stopped feeling like hands."`,note:`${p.name} asks for today off.`,opts:[
  {l:'Take today off',fn:()=>{p.dayOff=dayNo;p.sameDays=0;p.mood=(p.mood||0)+8;note(p,`Was given a day off on day ${dayNo}.`);}},
  {l:'"Tomorrow, I promise."',fn:()=>{p.mood=(p.mood||0)-4;p.promised=dayNo+1;}}]})},
 {k:'teach',w:2,when:'day',cond:p=>p.lv<3&&['hothead','strong','stubborn','lucky'].includes(p.quirk),make:(p,to)=>({text:`"Teach me properly. Not the stick-waving. The way you hold the sword. One hour."`,note:`${p.name} wants ${to} to train them.`,opts:[
  {l:`${to} trains ${him(p)}`,fn:()=>{gainXP(p,40);p.mood=(p.mood||0)+5;note(p,`Had a lesson from ${to}.`);say(`${to} spends an hour with ${p.name} behind the houses. Lots of shouting.`,'g');}},
  {l:'"No time."',fn:()=>{p.mood=(p.mood||0)-3;}}]})},
 {k:'child',w:2,when:'day',cond:p=>people.some(c=>c.kind==='kid'&&c.parent===p.name&&c.st!=='dead'),make:p=>{const c=people.find(c=>c.kind==='kid'&&c.parent===p.name);return {text:`"${c.name} keeps sneaking off to watch the walls go up. Yesterday ${he(c)} was halfway up a ladder."`,note:`${p.name} is worried about ${his(p)} child.`,opts:[
  {l:`Let ${c.name} carry water for the builders`,fn:()=>{c.mood=(c.mood||0)+8;p.mood=(p.mood||0)+2;note(c,'Was given a real job: carrying water.');say(`${c.name} carries water for the builders, very seriously.`,'g');}},
  {l:`Tell ${c.name} to stay home`,fn:()=>{p.mood=(p.mood||0)+4;c.mood=(c.mood||0)-5;}}]};}},
 {k:'burial',w:5,when:'day',cond:p=>corpses.some(b=>b.team===0&&b.name&&p.rel&&p.rel[b.name]&&p.rel[b.name]!=='rival'&&!b.carried),make:p=>{const b=corpses.find(b=>b.team===0&&b.name&&p.rel&&p.rel[b.name]&&p.rel[b.name]!=='rival'&&!b.carried);return {text:`"${b.name} is still lying out there. Please. Before it gets dark."`,note:`${b.name} was ${his(p)} ${relWord(p,b,p.rel[b.name])}.`,opts:[
  {l:`Send ${p.name} and two others now`,fn:()=>{const crew=[p].concat(adults().filter(o=>o!==p&&!o.wounded&&(o.job==='idle'||o.job==='farm')).slice(0,2));for(const o of crew){o.job='cleanup';o.claim=b;b.claimBy=o;o.standAt=null;}p.mood=(p.mood||0)+4;syncJobs();}},
  {l:'"When there is time."',fn:()=>{p.mood=(p.mood||0)-8;note(p,`Asked for ${b.name} to be burned, and was told to wait.`);}}]};}},
 {k:'marry',w:2,when:'day',cond:p=>!Object.values(p.rel||{}).includes('spouse')&&Object.entries(p.rel||{}).some(([n,k])=>{const o=byName(n);return k==='friend'&&o&&o.st!=='dead'&&o.kind==='vil'&&!Object.values(o.rel||{}).includes('spouse')&&FEM.has(n)!==FEM.has(p.name);}),make:(p,to)=>{const o=byName(Object.entries(p.rel).find(([n,k])=>{const o=byName(n);return k==='friend'&&o&&o.st!=='dead'&&o.kind==='vil'&&!Object.values(o.rel||{}).includes('spouse')&&FEM.has(n)!==FEM.has(p.name);})[0]);
  return {text:`"I want to ask ${o.name} to marry me. Before... well. Before. I want your blessing first."`,note:`${p.name} and ${o.name} have been friends for years.`,opts:[
  {l:'Give your blessing',fn:()=>{setRel(p,o,'spouse');p.mood=(p.mood||0)+12;o.mood=(o.mood||0)+12;morale=Math.min(100,morale+3);note(p,`Married ${o.name} on day ${dayNo}.`);note(o,`Married ${p.name} on day ${dayNo}.`);say(`${p.name} and ${o.name} are married in the square, with ${to} standing in for a priest. Morale +3.`,'g');banner('A wedding');bark(o,'Yes! Obviously yes.',3.5);}},
  {l:'"After the bandits."',fn:()=>{p.mood=(p.mood||0)-3;}}]};}},
 {k:'offering',w:2,when:'day',cond:p=>personaOf(p).traits.includes('superstitious')||p.quirk==='lucky',make:p=>({text:`"${pk(OFFER)} An offering of rice at the shrine stone would put it right."`,note:`${p.name} is sure something is wrong.`,opts:[
  {l:'Make an offering (8 rice)',fn:()=>{rice=Math.max(0,rice-8);morale=Math.min(100,morale+3);p.mood=(p.mood||0)+5;say(`Rice is left at the stone. People seem calmer. Morale +3.`,'g');}},
  {l:'"Spirits don\'t eat rice."',fn:()=>{p.mood=(p.mood||0)-5;}}]})},
 {k:'foreman',w:2,when:'day',cond:p=>!people.some(o=>o.foreman&&o.st!=='dead')&&(p.quirk==='strong'||p.quirk==='stubborn')&&p.lv>=2&&S.some(s=>s.prog<1),make:p=>({text:`"I was ${pk(CRAFT)}. Your builders are putting stakes in like they're planting rice. Let me run it."`,note:`${p.name} wants to lead the builders.`,opts:[
  {l:`Make ${p.name} the foreman`,fn:()=>{p.foreman=true;p.job='build';p.standAt=null;syncJobs();p.mood=(p.mood||0)+6;note(p,`Made foreman of the builders on day ${dayNo}.`);say(`${p.name} takes charge of the building. Builders work faster while ${he(p)} is with them.`,'g');}},
  {l:'"The builders are fine."',fn:()=>{p.mood=(p.mood||0)-3;}}]})},
 {k:'nurse',w:4,when:'day',cond:p=>!p.wounded&&Object.entries(p.rel||{}).some(([n,k])=>{const o=byName(n);return k!=='rival'&&o&&o.st!=='dead'&&o.wounded;}),make:p=>{const o=byName(Object.entries(p.rel).find(([n,k])=>{const o=byName(n);return k!=='rival'&&o&&o.st!=='dead'&&o.wounded;})[0]);
  return {text:`"Let me sit with ${o.name} today. ${o.sick?'The fever is bad.':'Nobody is changing the bandages properly.'}"`,note:`${o.name} is ${his(p)} ${relWord(p,o,p.rel[o.name])}.`,opts:[
  {l:`${p.name} nurses ${o.name}`,fn:()=>{p.nursedCount=(p.nursedCount||0)+1;p.dayOff=dayNo;p.nursing=o;o.nursed=true;p.mood=(p.mood||0)+5;o.mood=(o.mood||0)+6;note(p,`Nursed ${o.name} on day ${dayNo}.`);}},
  {l:'"We need you working."',fn:()=>{p.mood=(p.mood||0)-6;}}]};}},
 {k:'promote',w:3,when:'day',cond:p=>canPromote(p),make:(p,to)=>({text:`"I've watched ${to} for ${dayNo} days. I can do that. Give me a real sword."`,note:`${p.name} is level ${p.lv}.`,opts:[
  {l:'Promote to warrior',fn:()=>promote(p)},{l:'"Not yet."',fn:()=>{p.mood=(p.mood||0)-3;}}]})},
 {k:'latrine',w:2,when:'day',cond:p=>dayNo>=2&&(!has('latrine')||S.some(s=>s.k==='latrine'&&s.q&&s.q.length>5)),make:p=>({text:has('latrine')?'"I am speaking for half the village. One latrine. Eighty people. Do the sums."':'"People are using the bushes by the grove. Everyone can see. EVERYONE."',note:'Building another latrine would fix it.',opts:[
  {l:'"We will build one."',fn:()=>{tool='latrine';p.mood=(p.mood||0)+3;say('Pick a spot for the latrine.');}},{l:'"Hold it."',fn:()=>{morale=Math.max(0,morale-1);p.mood=(p.mood||0)-3;}}]})},
 {k:'gift',w:1,when:'any',cond:p=>(p.mood||0)>6,make:(p,to)=>({text:`"I made you something. It's a charm. For luck. You don't have to wear it."`,note:`${p.name} carved it last night.`,opts:[
  {l:'Wear it',fn:()=>{p.mood=(p.mood||0)+6;morale=Math.min(100,morale+1);note(p,`Gave ${to} a charm, and ${to} wears it.`);}},{l:'Politely decline',fn:()=>{p.mood=(p.mood||0)-5;}}]})},
 {k:'listen',w:3,when:'any',cond:p=>(p.griefs||[]).length>0,make:p=>{const g=p.griefs[p.griefs.length-1];return {text:`"${pk(LISTEN)}"`,note:`${p.name} is mourning ${g.n}. ${Cap(he(p))} just wants someone to listen.`,opts:[
  {l:'Listen',fn:()=>{p.mood=(p.mood||0)+7;note(p,`Talked about ${g.n} for a while.`);}},{l:'"Not now."',fn:()=>{p.mood=(p.mood||0)-4;}}]};}},
 {k:'fear',w:3,when:'evening',cond:p=>p.kind==='vil'&&!p.wounded&&(p.quirk==='coward'||(p.mood||0)<-8),make:p=>({text:`"Could I stay with the children tonight? Someone should. Someone who... isn't very good with a spear."`,note:`${p.name} is shaking.`,opts:[
  {l:'Stay with the children',fn:()=>{p.sitOut=dayNo;p.mood=(p.mood||0)+6;note(p,`Stayed with the children on night ${dayNo}.`);}},
  {l:'"We need every spear."',fn:()=>{p.mood=(p.mood||0)-6;}},
  ...(sqOf(p)&&!sqOf(p).bow?[{l:'Give them a bow at the back',fn:()=>{moveTo(p,bestSquad(p,true));p.mood=(p.mood||0)+3;}}]:[])]})},
 {k:'rival',w:1,when:'any',cond:p=>Object.entries(p.rel||{}).some(([n,k])=>k==='rival'&&byName(n)&&byName(n).st!=='dead'&&byName(n).sqId===p.sqId&&p.sqId),make:p=>{const o=byName(Object.entries(p.rel).find(([n,k])=>k==='rival'&&byName(n)&&byName(n).st!=='dead'&&byName(n).sqId===p.sqId)[0]);
  return {text:`"Put me anywhere you like. Just not next to ${o.name}."`,note:`${p.name} says ${o.name} ${(p.why&&p.why[o.name]||'knows what they did').replace(/^__/,'and '+p.name+' ')}.`,opts:[
  {l:`Move ${p.name}`,fn:()=>{const s=bestSquad(p,sqOf(p).bow);moveTo(p,s);note(p,`Asked to be moved away from ${o.name}.`);}},
  {l:'"Sort it out yourselves."',fn:()=>{if(Math.random()<0.35){delete p.rel[o.name];delete o.rel[p.name];say(`${p.name} and ${o.name} had it out behind the latrine. It is over, more or less.`,'g');note(p,`Settled things with ${o.name}.`);}else{p.mood=(p.mood||0)-6;}}}]};}},
 {k:'together',w:2,when:'evening',cond:p=>Object.entries(p.rel||{}).some(([n,k])=>k==='spouse'&&byName(n)&&byName(n).st!=='dead'&&!byName(n).wounded&&byName(n).sqId!==p.sqId&&p.sqId),make:p=>{const o=byName(Object.entries(p.rel).find(([n,k])=>k==='spouse'&&byName(n)&&byName(n).st!=='dead'&&byName(n).sqId!==p.sqId)[0]);
  return {text:`"If ${o.name} is going to be out there tonight, I'm going to be next to ${him(o)}."`,note:`${p.name} is ${o.name}'s ${spouseWord(p)}. They are in different squads.`,opts:[
  {l:`Move ${p.name} to ${o.name}'s squad`,fn:()=>{moveTo(p,sqOf(o));p.mood=(p.mood||0)+8;}},{l:'"You are needed where you are."',fn:()=>{p.mood=(p.mood||0)-6;}}]};}},
];
const PETSEEN={};
function genPetitions(when){PET=PET.filter(x=>!x.done);if(PET.length>=3)return;
 const n=when==='first'?1:when==='evening'?(Math.random()<0.45?1:0):(Math.random()<0.65?1:0)+(Math.random()<0.25?1:0);
 for(let i=0;i<n&&PET.length<3;i++){const cands=[];for(const p of people){if(p.st==='dead'||p.kind!=='vil'||(p.lastPet&&dayNo-p.lastPet<3)||PET.some(x=>x.who===p))continue;
   for(const d of PETS){if(d.when!=='any'&&d.when!==(when==='first'?'day':when))continue;if(PETSEEN[d.k]&&dayNo-PETSEEN[d.k]<2&&d.k!=='burial')continue;let ok=false;try{ok=d.cond(p);}catch(e){}if(ok)cands.push({p,d});}}
  if(!cands.length)break;let tw=cands.reduce((a,c)=>a+c.d.w,0),r=Math.random()*tw,c=cands[0];for(const x of cands){r-=x.d.w;if(r<=0){c=x;break;}}
  const to=warName(),x=c.d.make(c.p,to);if(!x)continue;Object.assign(x,{who:c.p,to,k:c.d.k,id:uid++,day:dayNo});c.p.lastPet=dayNo;PETSEEN[c.d.k]=dayNo;PET.push(x);
  bark(c.p,pk([`I need a word with ${to}.`,`Has anyone seen ${to}?`,`${to}! A moment?`]),3.5);say(`${c.p.name} would like a word with ${to}.`);}
 updUI();}
function expirePetitions(){for(const x of PET)if(!x.done){x.who.mood=(x.who.mood||0)-3;note(x.who,`Waited all day to talk to ${x.to}. Nobody came.`);}if(PET.length)say(`${PET.length===1?PET[0].who.name+' gave':PET.length+' people gave'} up waiting for an answer.`,'d');PET=[];}
function openPetition(x){showModal(`${x.who.name} comes to ${x.to}`,`<div class="pc"><img class="por" src="${portrait(x.who)}" alt=""><div><p><i>${x.text}</i></p><p style="color:#6a5a4a">${x.note}</p></div></div>`,
 x.opts.map(o=>({l:o.l,fn:()=>{x.done=true;o.fn();afterSocial();}})).concat([{l:'Later'}]));}
function afterSocial(){PET=PET.filter(x=>!x.done);if(phase==='evening'){formEvening(false);}updUI();if(openCardFor)openCard(openCardFor);}
// grief and joy
function grieve(dead){for(const p of people){if(p===dead||p.st==='dead'||!p.rel)continue;const k=p.rel[dead.name];if(!k)continue;
  const hurt=k==='spouse'?25:k==='sibling'?18:k==='friend'?12:-4;p.mood=(p.mood||0)-hurt;if(k!=='rival'){addStress(p,hurt*1.2);if(phase==='night'&&up(p)&&Math.hypot(p.x-dead.x,p.y-dead.y)<40&&!hasM(p,'vengeful')){p.vengeFor=dead.name;addMark(p,'vengeful',`swore revenge for ${dead.name}`);}}if(phase==='night'&&up(p))p.morale-=hurt;(p.griefs=p.griefs||[]).push({n:dead.name,k,night:dayNo});if(k!=='rival')note(p,`Lost ${his(p)} ${relWord(p,dead,k)} ${dead.name} on night ${dayNo}.`);}}
/* ---------- promotion ---------- */
function warriorize(r){r.C=Object.assign({},r.C,{warrior:true,role:'the promoted',weapon:'katana',blade:12,bladeW:0.5,hp:(r.C.hp||5)+8,dmg:2.6,reach:13,cd:0.95,rally:1.1,ready:{hx:3.6,hy:4.8,b:-0.3},strike:WSTRIKE,run:68});r.tool=null;r.pal=buildPal(r.C.col);r.ropes=ropeSet(r.C);}
function canPromote(p){return p.kind==='vil'&&p.st!=='dead'&&!p.wounded&&p.lv>=3&&warriors().length<7;}
function promote(p){if(!canPromote(p))return;sfx.fanfare();const was=sqOf(p);p.kind='war';p.promoted=dayNo;p.sqId=null;warriorize(rigOf(p));p.r=3.1;p.mass=2.5;p.sc=1.06;setStats(p);p.hp=p.max;
 if(was&&!sqMembers(was).length)SQS=SQS.filter(x=>x!==was);for(const o of people)if(o.rel&&o.rel[p.name]&&o.rel[p.name]!=='rival')o.mood=(o.mood||0)+4;
 say(`${p.name} is given a sword. The village has a new warrior.`,'g');note(p,`Promoted to warrior on day ${dayNo}.`);banner(`${p.name} takes up the sword`);bark(p,'I won\'t let you down.',3);bakeDirty=true;if(phase==='evening'){formEvening(false);}rebake();bakeDirty=false;updUI();}
/* ---------- portraits and cards ---------- */
let PORT=new Map();
function personaOf(p){if(!p.persona){const r=rigOf(p);if(p.promoted)r.wasVillager=true;try{ensurePersona(r);}catch(e){r.bio=r.bio||'';r.traits=r.traits||[];r.quote=r.quote||'';r.good=r.good||'';}p.persona={bio:r.bio,traits:r.traits,quote:r.quote,good:r.good};}return p.persona;}
function portrait(p){const r=rigOf(p);r.dead=p.st==='dead';r.wounded=!!p.wounded;r.hp=p.hp;r.maxhp=p.max;r.side='def';try{return facePortrait(r);}catch(e){return '';}}
const moodPct=m=>cl(50+(m||0)*2.5,0,100);
function statusNow(p){if(p.st==='dead')return p.cause?`Fallen: night ${p.cause.night}, ${p.cause.where}.`:'Fallen.';if(p.sick)return 'Sick with fever, resting.';if(p.wounded)return 'Badly wounded, resting.';
 if(phase==='day'){if(p.hidden)return 'In the latrine.';if(p.need)return 'Queueing for the latrine.';if(p.carry)return `Carrying ${p.carry.name||'a dead bandit'} to the pyre.`;if(p.dayOff===dayNo)return p.nursing?`Sitting with ${p.nursing.name}.`:'Taking the day off.';if(p.kind==='kid')return 'Playing, mostly.';if(p.kind==='war')return p.job&&JOBD[p.job]?`Lending a hand: ${JOBD[p.job][1]}.`:'Keeping watch.';return p.job==='idle'?(p.standAt?'Waiting where you sent them.':'Resting in the square.'):JOBD[p.job]?`On ${JOBD[p.job][0].toLowerCase()}: ${JOBD[p.job][1]}.`:'';}
 if(p.sitOut===dayNo)return 'With the children tonight.';if(p.tower)return 'On a watchtower with a bow.';if(p.wall)return 'Up on the walkway.';return p.squad?`With ${p.squad.name}.`:'';}
let openCardFor=null;
// small summary in the side panel; the full card opens from it or by double-clicking someone
function openCard(p){openCardFor=p;const C=$('card');if(!p){C.hidden=true;$('left').hidden=$('jobs').hidden;return;}C.hidden=false;$('left').hidden=false;const P=personaOf(p),s=sqOf(p);
 C.innerHTML=`<button class="pb x" id="cardX" aria-label="Close">✕</button><div class="pc"><img class="por" src="${portrait(p)}" alt=""><div><b style="font-size:17px">${p.name}</b><br><span class="dim">${p.kind==='war'?(p.promoted?'warrior, once a villager':'warrior'):p.kind==='kid'?'child':QUIRKS[p.quirk]||'villager'}${p.kind!=='kid'?` · level ${p.lv}`:''}</span></div></div>
 <p class="quote2">"${P.quote}"</p><p class="dim" style="font-size:13px">${statusNow(p)}${p.kind==='vil'&&s?` In ${sqName(s)}.`:''} Feeling ${moodText(p.mood||0)}.${p.kind==='vil'&&!fearless(p)&&!p.wounded&&courageOf(p)<brk(p)+8?' <b style="color:#e8a060">Frightened about tonight: may run when the drums start.</b>':''}</p>
 <button class="pb go" id="cardFull" style="width:100%">Open ${p.name}'s card</button>`;
 $('cardX').onclick=()=>openCard(null);$('cardFull').onclick=()=>openFull(p);}
function openFull(p){openCardFor=p;const P=personaOf(p),s=sqOf(p),h=hist(p),war=p.kind==='war',kid=p.kind==='kid';
 const bonds=Object.entries(p.rel||{}).map(([n,k])=>({o:byName(n),k})).filter(b=>b.o).sort((a,b)=>REL[b.k].v-REL[a.k].v);
 const bline=b=>{const o=b.o,why=p.why&&p.why[o.name];return `<p class="bond ${b.k}">${REL[b.k].i} ${b.k==='spouse'?`${Cap(spouseWord(o))}`:b.k==='sibling'?Cap(relWord(p,o,'sibling')):b.k==='friend'?'Works best with':'Can\'t stand'} <a href="#" data-p="${o.id}">${o.name}</a>${why?(why.startsWith('__')?`, because they ${why.slice(2)}`:b.k==='rival'?`, because ${o.name} ${why}`:`, because they ${why}`):''}${o.st==='dead'?' <span class="dim">(fallen)</span>':o.sick?' <span class="dim">(sick)</span>':o.wounded?' <span class="dim">(wounded)</span>':''}.</p>`;};
 const rec=[];if(p.kills)rec.push(`${p.kills} bandit${p.kills>1?'s':''} felled`);if(p.nights)rec.push(`${p.nights} night${p.nights>1?'s':''} survived`);if(h.pushes)rec.push(`${h.pushes} ladder${h.pushes>1?'s':''} pushed off the wall`);if(h.carried)rec.push(`carried ${h.carried} of the dead to the pyre`);if(h.trainDays)rec.push(`${h.trainDays} day${h.trainDays>1?'s':''} of training`);if(h.build>60)rec.push(h.build>400?'a great deal of hammering':'some hammering');
 const kidsOf=people.filter(c=>c.kind==='kid'&&c.parent===p.name);
 const ties=s&&p.kind==='vil'?bondsIn(p,s):[];
 const body=`<div class="card"><div><div class="pframe${war?' hero':''}"><img src="${portrait(p)}" alt=""></div><div class="plate">${war?(p.promoted?'warrior, once a villager':'hired sword'):kid?'child':QUIRKS[p.quirk]||'villager'}${kid?'':` · level ${p.lv}`}</div>
  <div class="stat"><span>Health</span><div class="bar"><i style="width:${p.st==='dead'?0:Math.max(0,p.hp/p.max*100)}%;background:#5aa04a"></i></div>${kid?'':`<span>Level ${p.lv}</span><div class="bar"><i style="width:${Math.min(100,p.xp)}%;background:#e8c040"></i></div>`}<span>Mood</span><div class="bar"><i style="width:${moodPct(p.mood)}%;background:${(p.mood||0)<-4?'#c8402e':'#a070c0'}"></i></div>${war||kid?'':`<span>Stress</span><div class="bar"><i style="width:${p.stress||0}%;background:${(p.stress||0)>=55?'#c8402e':'#7a6a9a'}"></i></div>`}<span>Hunger</span><div class="bar"><i style="width:${Math.min(100,needsOf(p).hunger)}%;background:#c89040"></i></div></div></div>
  <div><p>${P.bio}</p><h3>Personality</h3><p>${(P.traits||[]).map(t=>`<span class="tag">${t}</span>`).join('')}</p><p class="quote">"${P.quote}"</p>
  ${p.foreman?'<p><span class="tag good">foreman</span> Builders work faster while '+he(p)+' is with them.</p>':''}${p.sick?'<p><span class="tag bad">fever</span> Can\'t work or fight. Might not recover.</p>':''}
  ${p.marks&&p.marks.length?`<h3>Marks</h3>${p.marks.map(m=>`<p><span class="tag ${MARKS[m].bad?'bad':'good'}">${m}</span> ${MARKS[m].d}${m==='vengeful'&&p.vengeFor?` (for ${p.vengeFor})`:''}</p>`).join('')}`:''}
  ${kid?'':`<h3>Level ${p.lv}</h3>${p.perks&&p.perks.length?p.perks.map(k=>`<p><span class="tag good">${PERKS2[k].n}</span> ${PERKS2[k].d}</p>`).join(''):'<p class="dim">No perks yet. Each level up lets you pick one.</p>'}`}
  ${war&&phase==='day'?`<p class="dim">Can talk ${p.pers||0} more villager${p.pers===1?'':'s'} round today.</p>`:''}${p.kind==='vil'&&p.job!=='idle'&&p.jobDays>0&&phase==='day'?`<p class="dim">Promised ${p.jobDays} more day${p.jobDays>1?'s':''} of ${JOBNM(p.job)}.</p>`:''}
  <h3>Good at</h3><p>${P.good}</p>
  ${kid?`<h3>Family</h3><p>Child of <a href="#" data-p="${(byName(p.parent)||{}).id}">${p.parent}</a>.</p>`:''}
  ${bonds.length?`<h3>People</h3>${bonds.map(bline).join('')}`:''}${kidsOf.length?`<p>Parent of ${kidsOf.map(c=>`<a href="#" data-p="${c.id}">${c.name}</a>`).join(', ')}.</p>`:''}
  ${s&&p.kind==='vil'?`<h3>Squad</h3><p>In <a href="#" data-sq="${s.id}">${sqName(s)}</a> (${s.bow?'bows':'spears'}), which is ${cohText(cohesion(s)).toLowerCase()}. ${ties.length?`Alongside ${ties.map(t=>`${t.o.name} ${REL[t.k].i}`).join(', ')}.`:'No friends or family in it.'}</p>`:''}
  ${(p.story||[]).length?`<h3>Lately</h3>${p.story.slice().reverse().map(t=>`<p>${t}</p>`).join('')}`:''}
  <h3>Record</h3><p>${rec.length?rec.join(' · '):'Nothing yet. Give it time.'}</p><p class="dim" style="font-size:13px">Now: ${statusNow(p)} Feeling ${moodText(p.mood||0)}.</p>
  ${p.kind==='vil'&&p.st!=='dead'?(canPromote(p)?`<p><button class="pb go" id="fProm">Promote to warrior</button></p>`:`<p class="dim" style="font-size:13px">${p.lv<3?`Can be promoted to warrior at level 3.`:warriors().length>=7?'The village has seven warriors already.':''}</p>`):''}</div></div>`;
 showModal(p.name,body,[{l:'Close'}]);const M=$('modal');M.classList.add('wide');
 M.querySelectorAll('[data-p]').forEach(a=>a.onclick=e=>{e.preventDefault();const o=people.find(x=>x.id===+a.dataset.p);if(o)openFull(o);});
 M.querySelectorAll('[data-sq]').forEach(a=>a.onclick=e=>{e.preventDefault();openSquads(+a.dataset.sq);});if($('fProm'))$('fProm').onclick=()=>{promote(p);openFull(p);};}
function openSquads(focus){const live=SQS.filter(s=>sqMembers(s).length);if(!live.length)return;const s=live.find(x=>x.id===focus)||live[0];
 const m=sqMembers(s).sort((a,b)=>b.lv-a.lv||a.name.localeCompare(b.name)),coh=cohesion(s);
 const opts=p=>SQS.filter(o=>sqMembers(o).length).map(o=>`<option value="${o.id}" ${o.id===p.sqId?'selected':''}>${sqName(o)}</option>`).join('')+'<option value="new0">+ new spear squad</option><option value="new1">+ new bow squad</option>';
 const body=`<div class="tabs">${live.map(o=>`<button class="pb" data-tab="${o.id}" aria-pressed="${o===s}" style="border-left:5px solid ${o.col}">${sqName(o)} <small>${sqMembers(o).length}</small></button>`).join('')}</div>
 <p><b>${sqName(s)}</b> · ${m.length} people · ${cohText(coh)} <button class="pb" id="sqType">${s.bow?'Make them spears':'Give them bows'}</button></p>
 <p class="dim" style="margin-top:0">Friends and family in the same squad hold together. People who can't stand each other lose heart faster.</p>
 <div class="mlist">${m.map(p=>{const bi=bondsIn(p,s);return `<div class="mrow"><img class="por sm" src="${portrait(p)}" alt=""><div><a href="#" data-p="${p.id}"><b>${p.name}</b></a> <small>lv ${p.lv} · ${QUIRKS[p.quirk]||'villager'}${p.wounded?' · wounded':''}</small><br><small>${bi.length?bi.map(b=>`<span class="bond ${b.k}">${REL[b.k].i} ${b.o.name}</span>`).join(' '):'<span class="dim">no ties here</span>'}</small></div><select data-mv="${p.id}" aria-label="Move ${p.name}">${opts(p)}</select></div>`;}).join('')}</div>`;
 showModal('Squads',body,[{l:'Done'}]);const M=$('modal');M.classList.add('wide');
 M.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>openSquads(+b.dataset.tab));
 M.querySelector('#sqType').onclick=()=>{s.bow=!s.bow;bakeDirty=true;openSquads(s.id);};
 M.querySelectorAll('[data-p]').forEach(a=>a.onclick=e=>{e.preventDefault();openCard(people.find(x=>x.id===+a.dataset.p));});
 M.querySelectorAll('[data-mv]').forEach(sl=>sl.onchange=()=>{const p=people.find(x=>x.id===+sl.dataset.mv);const v=sl.value;const t=v.startsWith('new')?newSquad(v==='new1'):SQS.find(o=>o.id===+v);moveTo(p,t);openSquads(s.id);});}

/* ---------- daily life: meals, the campfire, rest (from the 2D game) ---------- */
const FIRE=(()=>{for(const [dx,dy] of [[26,22],[-26,22],[30,-6],[-30,-6],[0,32],[34,14]]){const x=SQ.x+dx,y=SQ.y+dy;if(!inHouse(x,y,9)&&!onRoad(x,y,8))return {x,y};}return {x:SQ.x+26,y:SQ.y+22};})();
const SEATS=[...Array(9)].map((_,i)=>{const a=i/9*Math.PI*2;return {x:FIRE.x+Math.cos(a)*7,y:FIRE.y+Math.sin(a)*6,by:null};});
const needsOf=p=>p.N||(p.N={hunger:R(10,55),social:R(10,60)});
const cooking=()=>people.some(p=>p.job==='cook'&&p.st!=='dead'&&!p.wounded&&p.dayOff!==dayNo&&Math.hypot(p.x-FIRE.x,p.y-FIRE.y)<14);
function addStress(p,n){if(!p||p.st==='dead'||p.kind==='kid')return;const k=n>0&&(hasM(p,'brave')||hasM(p,'steady')||hasM(p,'unbreakable')||hasP(p,'nerve'))?0.5:1;p.stress=cl((p.stress||0)+n*k,0,100);}
function freeSeat(p){let b=null,bd=1e9;for(const s of SEATS)if(!s.by||s.by===p||s.by.st==='dead'||!s.by.act||s.by.act.seat!==s){const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<bd){bd=d;b=s;}}return b;}
function releaseAct(p){const a=p.act;if(a&&a.seat&&a.seat.by===p)a.seat.by=null;p.act=null;}
function chooseFree(p){const N=needsOf(p);if(p.kind==='kid')return Math.random()<0.65?'play':'wander';
 if(N.social>55||(p.stress||0)>40)return 'fire';const r=Math.random();if(has('shrine')&&r<0.18)return 'pray';return r<0.45?'fire':r<0.65?'nap':'wander';}
function startAct(p,type){const a={type,t:0,st:'go'};p.act=a;
 if(type==='eat'||type==='fire'){const s=freeSeat(p);if(s){s.by=p;a.seat=s;}else if(type==='eat'){a.x=FIRE.x+R(-14,14);a.y=FIRE.y+R(9,14);}else{a.type='wander';}}
 if(type==='nap'){const h=pk(HOUSES);a.x=h.x+h.w/2+R(-6,6);a.y=h.y+h.h+3;a.dur=R(9,15);}
 if(a.type==='wander'){a.x=SQ.x+R(-60,60);a.y=SQ.y+R(-45,45);a.dur=R(3,7);}
 if(type==='play'){a.dur=R(8,14);a.ph=Math.random()*6;}
 if(type==='pray'){const s=S.find(o=>o.k==='shrine'&&done(o));a.x=s.x+R(-4,4);a.y=s.y+5;a.dur=R(6,10);}
 if(type==='fire')a.dur=R(12,20);if(type==='eat')a.dur=R(5,8);}
function actSpot(p){const a=p.act;if(a.seat)return {x:a.seat.x,y:a.seat.y};if(a.type==='play'){const T=performance.now()/1000;return {x:FIRE.x+Math.sin(T*0.9+a.ph)*30,y:FIRE.y+Math.cos(T*0.7+a.ph)*18};}return {x:a.x,y:a.y};}
function runAct(p,dt){const a=p.act,N=needsOf(p);if(a.st==='go'){a.st='at';
  if(a.type==='eat'){a.hot=cooking();if(rice>=0.15){rice-=0.15;a.food=true;if(a.hot&&Math.random()<0.25)chat(p,pk(HOTFOOD));}else{a.food=false;chat(p,pk(['There is no rice.','An empty bowl. Again.']),2.6,{gap:15});}}}
 a.t+=dt;if(a.seat)p.face=Math.atan2(FIRE.y-p.y,FIRE.x-p.x);
 if(a.type==='eat'){p.sitting=!!a.seat;if(Math.random()<dt*0.8)p.swing=0.2;if(a.t>a.dur){if(a.food){N.hunger=0;if(a.hot){morale=Math.min(100,morale+0.15);addStress(p,-3);p.mood=(p.mood||0)+0.5;}else if(Math.random()<0.3)chat(p,pk(COLDFOOD));}else{N.hunger=Math.max(0,N.hunger-25);p.mood=(p.mood||0)-2;}releaseAct(p);}}
 else if(a.type==='fire'){p.sitting=true;N.social=Math.max(0,N.social-dt*5);addStress(p,-dt*0.25);if(a.t>a.dur&&!p.talking)releaseAct(p);}
 else if(a.type==='nap'){p.lying=true;addStress(p,-dt*0.3);if(a.t>a.dur){if(Math.random()<0.4)chat(p,pk(WAKE));releaseAct(p);}}
 else if(a.type==='pray'){addStress(p,-dt*0.7);if(a.t>a.dur)releaseAct(p);}
 else if(a.t>(a.dur||5))releaseAct(p);}
function needsStep(p,dt){const N=needsOf(p),k=p.kind==='war'?0.6:p.kind==='kid'?0.8:1;N.hunger+=dt*0.62*k*(p.quirk==='glutton'?1.5:1);N.social+=dt*0.55*(p.quirk==='sings'?1.3:1);
 p.sitting=false;p.lying=false;if(p.act||p.need||p.held||p.hidden||p.carry||p.wounded||(p.persQ&&p.persQ.length))return;
 if(N.hunger>72){startAct(p,'eat');return;}
 const free=p.kind==='kid'||p.job==='idle'&&!p.standAt||p.dayOff===dayNo&&!p.nursing;if(free&&Math.random()<dt*0.5)startAct(p,chooseFree(p));}
/* ---------- conversations ---------- */
const getAff=(a,b)=>(a.aff&&a.aff[b.name])||0;
function setAff(a,b,v){v=cl(v,-100,100);(a.aff=a.aff||{})[b.name]=v;(b.aff=b.aff||{})[a.name]=v;}
let CONV=[],talkT=0;
const talkable=p=>p.st!=='dead'&&!p.held&&!p.summon&&!p.hidden&&!p.need&&!p.talking&&!p.wounded&&p.kind!=='kid'&&(p.talkCd||0)<=0&&!(p.persQ&&p.persQ.length);
function runConvo(a,b,lines,onDone,gap=2.3,cls){a.talking=b.talking=true;CONV.push({a,b,lines,i:-1,t:gap,gap,onDone,cls});}
function tryTalk(){if(CHATSET.mode!=='full'||CONV.length>=2||nowS()-smallT<60)return;const P=people.filter(p=>talkable(p)&&posOf(p).vol>0.42);if(P.length<2)return;const a=pk(P);
 const b=P.filter(q=>q!==a&&Math.hypot(q.x-a.x,q.y-a.y)<(a.act&&a.act.type==='fire'?16:9)&&Math.hypot(q.vx,q.vy)<3&&Math.hypot(a.vx,a.vy)<3).sort(()=>Math.random()-0.5)[0];if(!b)return;
 let sc,tone,first=a,second=b,delta;const rk=a.rel&&a.rel[b.name];
 if(rk==='spouse'&&Math.random()<0.7){sc=pk(COUPLETALK);tone='warm';delta=4;}
 else if(rk==='sibling'&&Math.random()<0.5){sc=pk(TWINTALK);tone='sour';delta=R(-4,3);}
 else if((HTALK[a.name]||HTALK[b.name])&&Math.random()<0.35){if(!HTALK[a.name]){first=b;second=a;}sc=HTALK[first.name];tone='warm';delta=5;}
 else if(WL&&WL.heard&&Math.random()<0.12){sc=wlGossip();tone='warm';delta=3;}
 else if(a.act&&b.act&&a.act.type==='fire'&&b.act.type==='fire'&&Math.random()<0.75){sc=pk(FIRETALK);tone='warm';delta=R(5,9);}
 else{const af=getAff(a,b);let pw=cl(0.5+af/150,0.15,0.85);for(const u of [a,b]){if(u.quirk==='hothead'||hasM(u,'bitter'))pw-=0.12;if(hasM(u,'kind')||u.quirk==='sings')pw+=0.08;}tone=Math.random()<pw?'warm':'sour';sc=pk(TALK[tone]);delta=(tone==='warm'?1:-1)*R(7,14);}
 {const k0=sc.l[0]&&sc.l[0][1];if(chatSaid.has('cv:'+k0))return;chatSaid.set('cv:'+k0,dayNo);smallT=nowS();}
 runConvo(first,second,sc.l,done=>{first.talkCd=R(20,40);second.talkCd=R(20,40);if(!done)return;for(const u of [first,second])needsOf(u).social=Math.max(0,needsOf(u).social-30);
  const before=getAff(first,second),af=before+delta;setAff(first,second,af);const k=first.rel&&first.rel[second.name];
  for(const [u,o] of [[first,second],[second,first]])note(u,`${tone==='warm'?'Got on well with':'Argued with'} ${o.name}: they ${sc.r}.`);
  if(k==='spouse'||k==='sibling')return;
  if(af>=45&&k!=='friend'){setRel(first,second,'friend',sc.r);say(`${first.name} and ${second.name} are friends now. They ${sc.r}.`,'g');}
  else if(af<=-45&&k!=='rival'){setRel(first,second,'rival',sc.r);say(`${first.name} and ${second.name} can no longer stand each other. They ${sc.r}.`,'d');}
  else if(k==='friend'&&af<10&&before>=10){delete first.rel[second.name];delete second.rel[first.name];say(`${first.name} and ${second.name} have fallen out.`);}});}
function convoStep(dt){talkT-=dt;if(talkT<=0&&phase==='day'){talkT=R(1.5,3);tryTalk();}
 for(let i=CONV.length-1;i>=0;i--){const c=CONV[i];
  if(phase!=='day'||c.a.st==='dead'||c.b.st==='dead'||c.a.hidden||c.b.hidden||Math.hypot(c.a.x-c.b.x,c.a.y-c.b.y)>24){CONV.splice(i,1);c.a.talking=c.b.talking=false;c.onDone&&c.onDone(false);continue;}
  c.a.face=Math.atan2(c.b.y-c.a.y,c.b.x-c.a.x);c.b.face=Math.atan2(c.a.y-c.b.y,c.a.x-c.b.x);c.t+=dt;
  if(c.t>=c.gap){c.t=0;c.i++;if(c.i>=c.lines.length){CONV.splice(i,1);c.a.talking=c.b.talking=false;c.onDone&&c.onDone(true);continue;}const [w,txt]=c.lines[c.i];if(txt)bark(w?c.b:c.a,txt,c.gap+0.3,c.cls);}}}
function endAllTalk(){for(const c of CONV){c.a.talking=c.b.talking=false;c.onDone&&c.onDone(false);}CONV=[];for(const p of people){releaseAct(p);p.held=false;p.summon=null;p.talking=false;if(p.persQ&&p.persQ.length){p.pers=(p.pers||0)+p.persQ.reduce((a,g)=>a+g.vs.length,0);p.persQ=[];}}for(const s of SEATS)s.by=null;}
/* ---------- persuasion: villagers are not soldiers (from the 2D game) ---------- */
const PERSN=p=>({Tetsu:12,Bunta:10,Akane:8,Ren:10})[p.name]||6;
const JOBNM=k=>({farm:'farming',bamboo:'cutting bamboo',build:'building',train:'training',smith:'the forge',cleanup:'clearing the dead',cook:'the cooking'})[k]||k;
function persChance(w,v,key){let p=0.55;const why=[];const af=getAff(w,v),N=needsOf(v);
 p+=cl(af/200,-0.25,0.25);if(af>=30)why.push(`likes ${w.name}`);if(af<=-30)why.push(`dislikes ${w.name}`);
 if(v.quirk==='stubborn'){p-=0.25;why.push('stubborn');}if(N.hunger>70){p-=0.2;why.push('hungry');}if((v.stress||0)>=55){p-=0.15;why.push('stressed');}
 if(hasM(v,'bitter')){p-=0.2;why.push('bitter');}if(hasM(v,'kind'))p+=0.1;if((v.mood||0)<-6){p-=0.12;why.push('unhappy with you');}if((v.mood||0)>8)p+=0.08;
 if(v.jobDays>0&&v.job!=='idle'){p-=0.15;why.push(`promised ${v.jobDays} more day${v.jobDays>1?'s':''} on ${JOBNM(v.job)}`);}
 p+={build:0,farm:0.05,bamboo:0.05,train:0,smith:0.05,cleanup:-0.1,cook:0.1}[key]||0;
 if(personaOf(v).good&&((key==='build'&&/build/.test(personaOf(v).good))||(key==='farm'&&/farm/.test(personaOf(v).good)))){p+=0.15;why.push(`good at ${JOBNM(key)}`);}
 if(w.name==='Tetsu')p+=0.1;if(w.name==='Akane'&&['sharp','stubborn','coward'].includes(v.quirk)){p+=0.15;why.push(v.quirk==='coward'?'too scared of her to say no':'respects her');}if(w.name==='Ren'){if(['hothead','sings','twin'].includes(v.quirk)){p+=0.2;why.push('likes Ren');}else if(v.quirk==='stubborn'){p-=0.1;why.push('does not take orders from a boy');}}if(w.name==='Bunta'&&['hothead','strong','glutton'].includes(v.quirk)){p+=0.2;why.push('gets on with loud people');}
 if(v.refusedBy===w.name)p-=0.1;return {p:cl(p,0.1,0.95),why};}
function cluster(list){const groups=[];for(const v of list){const g=groups.find(g=>Math.hypot(g.x-v.x,g.y-v.y)<18&&g.vs.length<8);if(g){g.vs.push(v);g.x=(g.x*(g.vs.length-1)+v.x)/g.vs.length;g.y=(g.y*(g.vs.length-1)+v.y)/g.vs.length;}else groups.push({vs:[v],x:v.x,y:v.y});}return groups;}
function setJob(v,key,site){dropCarry(v);releaseAct(v);v.job=key;v.standAt=null;v.site=site||null;v.jobDays=3;syncJobs();}
const WJOB={farm:['Mud. Wonderful.','My ancestors are watching. Do not tell them.','I was promised bandits, not mud.'],bamboo:['Cutting things. This I can do.','Stand back. Further.','The bamboo never fights back. Shame.'],build:['Hold the post still. No. Still.','A wall is a sword that stays put.','Walls. Good. Walls do not run away.'],cleanup:['I made most of this mess. Fair enough.','Somebody has to.','Gently. They were someone once.'],cook:['Nobody complain.','Finally, a job I understand.','It is rice. How hard can it be?'],smith:['I know how a blade should feel.','Hotter. No, hotter.','Let me show you an edge.'],train:['Line up. Spears up. No, the pointy end.','Again. And again.','You will hate me, and then you will live.']};
const WSAY={Tetsu:{farm:'A sword is also a hoe, if you hold it badly enough.'},Bunta:{farm:'I was promised fighting, not mud.',cook:'Finally! A real job!',build:'I am the wall. But fine, I will build one too.'},Akane:{train:'Watch my hands, not my face.'},Ren:{farm:'I will need a nap after this.',bamboo:'Swish. Swish. Swish. Yes, this is fine.'}};
function warJob(w,key,site){dropCarry(w);releaseAct(w);w.job=key;w.site=site||null;w.standAt=null;const l=(WSAY[w.name]&&WSAY[w.name][key])||pk(WJOB[key]||['Fine.']);bark(w,l,2.8);}
function requestJob(list,key,site){{const W=list.filter(w=>w.kind==='war'&&!w.wounded&&w.job!==key);for(const w of W)warJob(w,key,site);if(W.length)say(`${W.map(w=>w.name).join(' and ')} ${W.length===1?'goes':'go'} ${({farm:'to the rice fields',bamboo:'to cut bamboo',build:'to build',train:'to drill the villagers',smith:'to the forge',cleanup:'to gather the dead',cook:'to cook'})[key]||JOBNM(key)}. Warriors do not need persuading.`);}const vs=list.filter(v=>v.kind==='vil'&&!v.wounded&&v.job!==key);if(!vs.length)return;
 const ws=warriors().filter(w=>!w.wounded),job=JOBNM(key),avg=w=>vs.reduce((s,v)=>s+persChance(w,v,key).p,0)/vs.length;
 const mood=v=>{const c=persChance(ws[0]||{name:'',aff:{}},v,key);return c.why.length?c.why.join(', '):'no strong feelings';};
 const body=`<p>Villagers are not soldiers. Someone has to talk ${vs.length===1?vs[0].name:'them'} into <b>${job}</b>. If they agree, they stick at it for three days.</p>
  ${vs.slice(0,8).map(v=>`<p class="dim" style="margin:2px 0">${v.name}: ${mood(v)}${v.job!=='idle'?` · now on ${JOBNM(v.job)}`:''}</p>`).join('')}${vs.length>8?`<p class="dim">…and ${vs.length-8} more.</p>`:''}
  <p class="dim" style="margin-top:8px">${vs.length>1?'They gather round a warrior, who talks to them all at once. Friends follow friends, and once a few say yes (or no) the rest tend to go the same way.':'A warrior walks over and asks.'} Each can talk a limited number of people round each day. A decree always works, but people hate it.</p>`;
 const btns=ws.map(w=>({l:`${w.name}: ${Math.round(avg(w)*100)}% · ${w.pers||0} left`,fn:()=>{const take=vs.slice(0,w.pers||0);if(!take.length){say(`${w.name} has no patience left today.`,'d');return;}w.pers-=take.length;
   (w.persQ=w.persQ||[]).push({vs:take,key,site,gather:take.length>1});say(take.length<vs.length?`${w.name} only has the patience for ${take.length} of them today.`:take.length>1?`${w.name} calls the ${take.length} of them over for a word.`:`${w.name} goes to have a word.`);updUI();}}));
 btns.push({l:'Decree (always works, −4 morale, they resent it)',fn:()=>{for(const v of vs){setJob(v,key,site);addStress(v,12);v.mood=(v.mood||0)-3;note(v,`Was ordered onto ${job} by decree.`);}bark(vs[0],pk(['...Fine.','By order. Wonderful.','I will remember this.']));morale=Math.max(0,morale-4);say(`The headman decrees it. ${vs.length>1?vs.length+' people grumble and go':vs[0].name+' grumbles and goes'}.`,'d');updUI();}});
 btns.push({l:'Cancel'});showModal('Who will ask?',body,btns);}
function persSpot(w){const g=w.persQ[0];if(g.gather)return gatherSpot(w,g);const live=g.vs.filter(v=>v.st!=='dead'&&!v.wounded);if(!live.length){w.persQ.shift();return {x:w.x,y:w.y};}const c={x:live.reduce((a,v)=>a+v.x,0)/live.length,y:live.reduce((a,v)=>a+v.y,0)/live.length};return {x:c.x-4,y:c.y+3,pers:g};}
function gatherSpot(w,g){const live=g.vs.filter(v=>v.st!=='dead'&&!v.wounded);if(!live.length){w.persQ.shift();return {x:w.x,y:w.y};}
 if(!g.at){let x=w.x,y=w.y;if(inHouse(x,y,8)){x=SQ.x+R(-10,10);y=SQ.y+R(-6,6);}g.at={x,y};g.t0=clock;const cx=live.reduce((a,v)=>a+v.x,0)/live.length,cy=live.reduce((a,v)=>a+v.y,0)/live.length,base=Math.atan2(cy-y,cx-x);
  live.forEach((v,i)=>{const row=Math.floor(i/7),inRow=Math.min(7,live.length-row*7),k=i%7,a=base+(inRow>1?(k/(inRow-1)-0.5)*2.2:0),r=6+row*4.5;v.summon={x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*0.9,g};releaseAct(v);dropCarry(v);
   for(const c of CONV)if(c.a===v||c.b===v){c.a.talking=c.b.talking=false;c.dead=true;c.onDone&&c.onDone(false);}});CONV=CONV.filter(c=>!c.dead);
  bark(w,pk(['Everyone, over here!','Gather round, all of you.','A word. All of you.','Come here, I won\'t bite.']),2.2);}
 return {x:g.at.x,y:g.at.y,pers:g};}
function gatherTalk(w,g){if(g.started)return;const live=g.vs.filter(v=>v.st!=='dead'&&!v.wounded&&!v.hidden);const here=live.filter(v=>v.summon&&Math.hypot(v.x-v.summon.x,v.y-v.summon.y)<3);
 if(here.length<live.length&&(clock-g.t0)*DAY_LEN<18)return;g.started=true;const absent=live.filter(v=>!here.includes(v));
 for(const v of here){v.held=true;v.face=Math.atan2(w.y-v.y,w.x-v.x);}w.face=Math.atan2(here.reduce((a,v)=>a+v.y,0)/(here.length||1)-w.y,here.reduce((a,v)=>a+v.x,0)/(here.length||1)-w.x);
 const pitch=pk(PITCH[w.name]||PITCH._).replace('{job}',JOBNM(g.key));const order=here.slice().sort(()=>Math.random()-0.5),said=[];
 const res=order.map(v=>{const ch=persChance(w,v,g.key);let p=ch.p,why=null;const close=said.filter(o=>v.rel&&v.rel[o.v.name]&&v.rel[o.v.name]!=='rival'),riv=said.filter(o=>v.rel&&v.rel[o.v.name]==='rival');
   const fy=close.filter(o=>o.ok),fn=close.filter(o=>!o.ok);p+=0.14*fy.length-0.14*fn.length;for(const o of riv)p+=o.ok?-0.1:0.06;
   if(said.length>=2){const yr=said.filter(o=>o.ok).length/said.length;p+=(yr-0.5)*0.3;}
   const ok=Math.random()<cl(p,0.05,0.97);let reply;
   if(ok&&fy.length&&Math.random()<0.7)reply=pk([`If ${fy[0].v.name} is in, so am I.`,`${fy[0].v.name} said yes, so... yes.`,`I'm not leaving ${fy[0].v.name} to do it alone.`]);
   else if(!ok&&fn.length&&Math.random()<0.7)reply=pk([`I'm with ${fn[0].v.name}. No.`,`What ${fn[0].v.name} said.`,`If ${fn[0].v.name} won't, I won't.`]);
   else if(!ok&&riv.some(o=>o.ok)&&Math.random()<0.7){const r=riv.find(o=>o.ok);reply=pk([`Not if ${r.v.name} is doing it.`,`Work next to ${r.v.name}? No.`]);}
   else if(ok&&said.length>=3&&said.filter(o=>o.ok).length/said.length>0.6&&Math.random()<0.4)reply=pk(['Well, everyone else is.','Fine, fine. Count me in.','Alright, alright.']);
   else if(!ok&&said.length>=3&&said.filter(o=>o.ok).length/said.length<0.4&&Math.random()<0.4)reply=pk(['Nobody else wants to. Why should I?','No. Same as them.']);
   else{const r=!ok?((v.mood||0)<-6?'bitter':needsOf(v).hunger>70?'hungry':(v.stress||0)>=55?'stressed':v.quirk==='stubborn'?'stubborn':hasM(v,'bitter')?'bitter':'_'):null;reply=ok?pk(YES):pk(NO[r]||NO._);}
   const o={v,ok,reply};said.push(o);return o;});
 bark(w,pitch,2.8);res.forEach((r,i)=>setTimeout(()=>{if(phase==='day'){bark(r.v,r.reply,2.4);if(r.ok)r.v.jump=0.3;}},1400+i*450));
 setTimeout(()=>{w.persQ.shift();let yes=0;for(const r of res){r.v.held=false;r.v.summon=null;if(r.ok){setJob(r.v,g.key,g.site);r.v.refusedBy=null;setAff(w,r.v,getAff(w,r.v)+4);yes++;note(r.v,`Agreed to ${JOBNM(g.key)} when ${w.name} spoke to a group of ${res.length}.`);}else{setAff(w,r.v,getAff(w,r.v)-4);r.v.refusedBy=w.name;note(r.v,`Turned ${w.name} down about ${JOBNM(g.key)}, in front of everyone.`);}}
  for(const v of absent){v.summon=null;v.refusedBy=w.name;note(v,`Never turned up when ${w.name} called people over.`);}
  const lead=res.find(r=>r.reply.includes(' is in')||r.reply.includes('said yes')),hold=res.find(r=>r.reply.startsWith("I'm with")||r.reply.startsWith('What ')||r.reply.startsWith('If ')&&!r.ok);
  say(`${w.name} talked ${yes} of ${res.length+absent.length} into ${JOBNM(g.key)}.${absent.length?` ${absent.length} never turned up.`:''}${hold?` ${hold.v.name} followed a friend's no.`:lead?` ${lead.v.name} followed a friend in.`:''}`,yes>res.length/2?'g':'d');syncJobs();ddKey='';updUI();},1400+res.length*450+1400);}
function persArrive(w,g){if(g.gather)return gatherTalk(w,g);if(g.started)return;const live=g.vs.filter(v=>v.st!=='dead'&&!v.wounded&&!v.hidden);if(live.some(v=>Math.hypot(v.x-w.x,v.y-w.y)>14))return;g.started=true;
 for(const v of live){v.held=true;releaseAct(v);}const pitch=pk(PITCH[w.name]||PITCH._).replace('{job}',JOBNM(g.key));
 const res=live.map(v=>{const ch=persChance(w,v,g.key),ok=Math.random()<ch.p;const r=!ok?((v.mood||0)<-6?'bitter':needsOf(v).hunger>70?'hungry':(v.stress||0)>=55?'stressed':v.quirk==='stubborn'?'stubborn':hasM(v,'bitter')?'bitter':'_'):null;return {v,ok,reply:ok?pk(YES):pk(NO[r]||NO._)};});
 bark(w,pitch,2.6);let t=0;res.forEach((r,i)=>setTimeout(()=>{if(phase==='day')bark(r.v,r.reply,2.6);},1600+i*450));
 setTimeout(()=>{w.persQ.shift();let yes=0;for(const r of res){r.v.held=false;if(r.ok){setJob(r.v,g.key,g.site);r.v.refusedBy=null;setAff(w,r.v,getAff(w,r.v)+4);yes++;note(r.v,`Agreed to ${JOBNM(g.key)} when ${w.name} asked.`);}else{setAff(w,r.v,getAff(w,r.v)-4);r.v.refusedBy=w.name;note(r.v,`Turned ${w.name} down about ${JOBNM(g.key)}.`);}}
  say(res.length===1?(yes?`${res[0].v.name} agreed to ${JOBNM(g.key)}. Nicely done, ${w.name}.`:`${res[0].v.name} turned ${w.name} down.`):`${w.name} talked ${yes} of ${res.length} into ${JOBNM(g.key)}.`,yes?'g':'d');updUI();},1600+res.length*450+1800);}
function driftJobs(){const quit=[];for(const p of adults()){if(p.wounded||p.job==='idle'||p.job==='guard')continue;p.jobDays=Math.max(0,(p.jobDays||0)-1);if(p.jobDays>0)continue;
  const pq=0.3+((p.mood||0)<-4?0.25:0)+((p.stress||0)>55?0.2:0)-(personaOf(p).good&&/build|farm/.test(personaOf(p).good)?0.1:0);if(Math.random()<pq){quit.push(p);p.job='idle';p.site=null;note(p,`Stopped ${JOBNM(p.lastJob||'')} after nobody asked again.`);}else p.jobDays=1;}
 if(quit.length)say(`${quit.slice(0,3).map(p=>p.name).join(', ')}${quit.length>3?` and ${quit.length-3} others`:''} ${quit.length===1?'has':'have'} had enough of their work and ${quit.length===1?'is':'are'} resting. Send a warrior to talk them round.`,'d');syncJobs();}
/* ---------- marks and perks (from the 2D game) ---------- */
const PERKS2={tough:{n:'Iron Skin',d:'+5 max health.'},heavy:{n:'Heavy Hand',d:'Hits 30% harder.'},quick:{n:'Quick Blade',d:'Strikes 25% faster.'},eagle:{n:'Eagle Eye',d:'Arrows hit twice as hard.'},
 nerve:{n:'Iron Nerve',d:'Never runs. Stress builds at half speed.'},inspire:{n:'Inspiring',d:'Friends fighting close by hit 15% harder.'},sweep:{n:'Sweeping Cut',d:'Every cut can catch a second bandit.'},
 second:{n:'Second Wind',d:'Once a night, gets back up when cut down.'},light:{n:'Light Feet',d:'Dodges one blow in six.'}};
const hasP=(p,k)=>!!(p.perks&&p.perks.includes(k)),hasM=(p,m)=>!!(p.marks&&p.marks.includes(m));
function addMark(p,m,why){if(!p||p.st==='dead'||hasM(p,m))return;(p.marks=p.marks||[]).push(m);note(p,`Became ${m}: ${why}.`);say(`${p.name} is now ${m}: ${why}.`,MARKS[m].bad?'d':'g');}
let pendingPerks=[];
function levelUp(p){sfx.levelUp(p);p.lv++;setStats(p);p.hp=p.max;chat(p,pk(['I feel stronger!','Did you see that?','My arms hurt. In a good way.']),2.4,{gap:30});say(`${p.name} reached level ${p.lv}. Pick something ${he(p)} has learned.`,'g');if(!pendingPerks.includes(p))pendingPerks.push(p);if(phase==='day'&&!modalOn())setTimeout(showPerks,0);}
function gainXP(p,n){p.xp+=n;while(p.xp>=100){p.xp-=100;levelUp(p);}}
function showPerks(){while(pendingPerks.length&&!modalOn()){const p=pendingPerks.shift();if(p.st==='dead')continue;const pool=Object.keys(PERKS2).filter(k=>!hasP(p,k)&&!(k==='eagle'&&p.kind==='war'));const opts=[];while(opts.length<3&&pool.length)opts.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);if(!opts.length)continue;
  showModal(`${p.name} is now level ${p.lv}`,`<div class="pc"><img class="por" src="${portrait(p)}" alt=""><div><p>Every level brings more health and harder blows. ${p.name} has also learned one thing. Pick it:</p>${p.perks&&p.perks.length?`<p class="dim">Already knows: ${p.perks.map(k=>PERKS2[k].n).join(', ')}.</p>`:''}</div></div>`,
   opts.map(k=>({l:`${PERKS2[k].n}: ${PERKS2[k].d}`,fn:()=>{(p.perks=p.perks||[]).push(k);setStats(p);p.hp=p.max;note(p,`Learned ${PERKS2[k].n}.`);setTimeout(showPerks,50);}})));return;}}
function dawnMarks(){for(const p of people){if(p.st==='dead'||p.kind==='kid')continue;
  if(U.includes(p)){addStress(p,6);if((p.nightKills||0)>=(p.kind==='war'?8:4))addMark(p,'brave',`felled ${p.nightKills} bandits in one night`);if((p.nightPushes||0)>=2)addMark(p,'steady',`pushed ${p.nightPushes} ladders off the wall`);if((p.nightSteadies||0)>=1&&Math.random()<0.6)addMark(p,'steady',`held a frightened friend in place when the panic hit`);p.nightSteadies=0;p.panicked=false;
   if(p.st==='ok'&&(p.stress||0)>=70&&!p.routed)addMark(p,'unbreakable','held the line through the worst of it');}
  if((hist(p).carried||0)>=12||(p.nursedCount||0)>=2)addMark(p,'kind',p.nursedCount>=2?'nursed the sick and wounded':'carried so many of the dead to the fire');
  if((p.stress||0)>=55){const opts=['haunted','jumpy','bitter'].filter(m=>!hasM(p,m));if(opts.length){const m=pk(opts);addMark(p,m,{haunted:'the night was too much',jumpy:'every shadow is a bandit now',bitter:'they blame you for all of it'}[m]);}}
  p.stress=Math.max(0,(p.stress||0)-15);p.nightPushes=0;p.routed=false;p.second=false;}}

/* ---------- evening: squads ---------- */
const COLS=['#e8b84a','#6ebefa','#be8cf0','#8ad08a','#f08ca0','#f0a050','#70d8c8','#d8d070'];
function toEvening(){endAllTalk();for(const p of people)if(p.hidden)leaveLatrine(p);for(const p of people){p.windup=false;}phase='evening';tool=null;sel=null;formEvening(true);rebake();bakeDirty=false;genPetitions('evening');
 say('Evening. The children hide in the houses. Pick a squad from Squads at the top, or drag to select people, then right-drag to draw a battle line. Begin the night when you are ready.','g');banner('Evening');updUI();}
function formEvening(auto){SQS=SQS.filter(s=>sqMembers(s).length);for(const p of adults())if(!sqOf(p))p.sqId=(SQS.find(s=>!s.bow)||newSquad(false)).id;
 squads=SQS.filter(s=>sqMembers(s).some(p=>!p.wounded));squads.forEach((s,i)=>{s.i=i;s.name=sqName(s);s.members=sqMembers(s).filter(p=>!p.wounded&&p.sitOut!==dayNo);});
 for(const p of adults()){const q=sqOf(p);p.bow=!!(q&&q.bow);p.squad=q&&squads.includes(q)?q:null;p.tower=null;if(auto)p.detached=false;}
 const bowsAll=squads.filter(q=>q.bow).flatMap(q=>q.members),towers=S.filter(t=>t.k==='tower'&&done(t));let bi=0;for(const t of towers)for(let k=0;k<2;k++){const p=bowsAll[bi++];if(!p)break;p.tower=t;p.x=t.x+(k?2:-2);p.y=t.y;}
 const dirs=Object.keys(scout.split),dirPt=k=>{const r=ROADS.find(o=>o.k===k);return Math.atan2(r.y-SQ.y,r.x-SQ.x);};
 const gates=S.filter(g=>g.k==='gate'&&done(g)&&g.hp>0),angOf=g=>Math.atan2((g.y1+g.y2)/2-SQ.y,(g.x1+g.x2)/2-SQ.x),adiff=(x,y)=>Math.abs(Math.atan2(Math.sin(x-y),Math.cos(x-y)));
 const spears=squads.filter(q=>!q.bow),bowsq=squads.filter(q=>q.bow);
 buildWalks();const wangle=w=>Math.atan2((w.s.y1+w.s.y2)/2-SQ.y,(w.s.x1+w.s.x2)/2-SQ.x);
 spears.forEach((q,i)=>{if(!auto&&q.x1!=null){formSquad(q);return;}const a=dirPt(dirs[i%dirs.length]);
  if(WALKS.length){const k=Math.floor(i/dirs.length),ta=a+(k%2?1:-1)*Math.ceil(k/2)*0.42;const w=WALKS.slice().sort((w1,w2)=>adiff(wangle(w1),ta)-adiff(wangle(w2),ta))[0];if(adiff(wangle(w),ta)<0.5){const sx=(w.s.x1+w.s.x2)/2+w.nx*3,sy=(w.s.y1+w.s.y2)/2+w.ny*3,tl=Math.hypot(w.s.x2-w.s.x1,w.s.y2-w.s.y1)||1,tx=(w.s.x2-w.s.x1)/tl,ty=(w.s.y2-w.s.y1)/tl,hl=Math.min(30,q.members.length*2.8);q.x1=sx-tx*hl;q.y1=sy-ty*hl;q.x2=sx+tx*hl;q.y2=sy+ty*hl;formSquad(q);return;}}let cx=SQ.x+Math.cos(a)*58,cy=SQ.y+Math.sin(a)*49,tx=-Math.sin(a),ty=Math.cos(a);const k=Math.floor(i/dirs.length),off=(k%2?1:-1)*Math.ceil(k/2)*26;
  if(gates.length){const gt=gates.slice().sort((g1,g2)=>adiff(angOf(g1),a)-adiff(angOf(g2),a))[0];const gx=(gt.x1+gt.x2)/2,gy=(gt.y1+gt.y2)/2,gl=Math.hypot(gt.x2-gt.x1,gt.y2-gt.y1)||1;tx=(gt.x2-gt.x1)/gl;ty=(gt.y2-gt.y1)/gl;let nx=-ty,ny=tx;if(nx*(SQ.x-gx)+ny*(SQ.y-gy)<0){nx=-nx;ny=-ny;}cx=gx+nx*8;cy=gy+ny*8;}
  cx+=tx*off;cy+=ty*off;q.x1=cx-tx*16;q.y1=cy-ty*16;q.x2=cx+tx*16;q.y2=cy+ty*16;formSquad(q);});
 bowsq.forEach((q,i)=>{if(!auto&&q.x1!=null){formSquad(q);return;}const a=dirPt(dirs[i%dirs.length])+(i>=dirs.length?0.5:0),cx=SQ.x+Math.cos(a)*34,cy=SQ.y+Math.sin(a)*28,tx=-Math.sin(a),ty=Math.cos(a);q.x1=cx-tx*20;q.y1=cy-ty*20;q.x2=cx+tx*20;q.y2=cy+ty*20;formSquad(q);});
 if(auto)for(const p of people)if(p.kind==='war'){const a=dirPt(dirs[p.C===BUNTA?0:dirs.length>1?1:0]);p.goal={x:SQ.x+Math.cos(a)*48,y:SQ.y+Math.sin(a)*40};}}
function formSquad(sq,x1,y1,x2,y2){if(x1!=null){sq.x1=x1;sq.y1=y1;sq.x2=x2;sq.y2=y2;}const al=sq.members.filter(u=>up(u)&&!u.tower&&!u.detached);if(!al.length)return;
 const Ln=Math.hypot(sq.x2-sq.x1,sq.y2-sq.y1),ux=(sq.x2-sq.x1)/(Ln||1),uy=(sq.y2-sq.y1)/(Ln||1);let nx=-uy,ny=ux;const mx=(sq.x1+sq.x2)/2,my=(sq.y1+sq.y2)/2;if(nx*(mx-SQ.x)+ny*(my-SQ.y)<0){nx=-nx;ny=-ny;}
 sq.nx=nx;sq.ny=ny;const tight=sq.wall&&!sq.bow,gap=tight?3.8:5.5,per=tight?Math.max(1,Math.ceil(al.length/3)):Math.max(1,Math.min(al.length,Math.floor(Ln/5.5)+1)),span=tight?(per-1)*gap:Ln;const slots=al.map((_,i)=>{const rk=Math.floor(i/per),c=i%per,cnt=Math.min(per,al.length-rk*per),off=per>1?(c-(cnt-1)/2)*(span/(per-1||1)):0;return snapSlot({x:mx+ux*off-nx*rk*(tight?3.6:5.5),y:my+uy*off-ny*rk*(tight?3.6:5.5)});});
 const pool=al.slice();for(const s of slots){let bi=0,bd=1e9;pool.forEach((u,i)=>{const d=Math.hypot(u.x-s.x,u.y-s.y);if(d<bd){bd=d;bi=i;}});pool.splice(bi,1)[0].slot=s;}}
/* ---------- night ---------- */
function startNight(){for(const p of people){p.windup=false;p.stuck=0;if(p.hidden)p.hidden=false;}setTimeout(()=>{if(SND.ctx){sfx.gong();setTimeout(()=>sfx.taikoRoll(),900);}},200);expirePetitions();phase='night';tNight=0;endT=0;LADS=[];clearLatrines();buildFlow();bolts=[];parts=[];corpses=corpses.slice(-900);
 U=people.filter(p=>p.st!=='dead'&&p.kind!=='kid'&&!p.wounded&&p.sitOut!==dayNo);for(const p of U){p.st='ok';const sq=p.kind==='vil'?sqOf(p):null,bs=sq?bondsIn(p,sq):[];p.morale=cl(morale*0.5+35+(p.kind==='war'?100:0)+(p.mood||0)-(p.stress||0)*0.2+bs.reduce((v,b)=>v+(b.k==='rival'?-6:4),0)+R(-8,8),15,100);p.cd=R(0,1);p.nightKills=0;p.spCd=0;p.flash=0;p.stuck=0;if(p.late){p.stuck=p.late;p.late=0;bark(p,'WAIT! Wait for me!',3.5);say(`${p.name} was in the latrine when the drums started.`);}}dreadCheck();
 q=[];WAVES=[];const n=dayNo;{let off=3;for(const [k,c] of Object.entries(scout.split)){const road=ROADS.find(r=>r.k===k);const nW=c>=18?2:1;let t=off,left=c;for(let w=0;w<nW;w++){const m=w===nW-1?left:Math.round(c*0.55);left-=m;const W={id:WAVES.length,road,n:m,k:0,go:false,t0:t};WAVES.push(W);for(let j=0;j<m;j++)q.push({t:t+j*0.4,road,type:'n',wave:W});t+=m*0.4+50+R(0,15);}off+=R(8,18);}}
 q.sort((a,b)=>a.t-b.t);const pickIdx=k=>Math.floor(q.length*(0.3+Math.random()*0.6));for(let i=0;i<scout.brutes;i++)q[pickIdx()].type='big';for(let i=0;i<scout.archers;i++){const e=q[pickIdx()];if(e.type==='n')e.type='archer';}for(let i=0;i<scout.ladders;i++){const e=q[Math.floor(q.length*Math.random()*0.6)];if(e.type==='n')e.type='ladder';}
 FIRES=[];raidSaid={};bucketT=0;SPQ=[];GHOSTS=[];raidQueue();for(const W of WAVES)W.n=q.filter(e=>e.wave===W).length;wlSpawnQueue();nightBreach=false;nightCmdsReset();for(const k of people)if(k.kind==='kid'&&k.st!=='dead'){k.team=2;k.st='ok';k.bucket=null;k.arrow=null;k.kidHome=null;k.speed=k.speed||16;k.vx=k.vy=0;k.hidden=false;U.push(k);}{const rn=U.find(u=>u.name==='Ren');if(rn)setTimeout(()=>{bark(rn,'*bows deeply to the bandits*',2.6);},2500);const ak=U.find(u=>u.name==='Akane');if(ak&&Math.random()<0.4)setTimeout(()=>bark(ak,'...',1.5),3200);}say('Night falls. Drums in the trees.','d');banner(`Night ${dayNo}${capsOf().length?' · '+capsOf().map(c=>c.n).join(' and '):''}`);updUI();}
function spawn(e){const big=e.type==='big',r=e.road,side=r.k==='N';const x=side?r.x+R(-10,10):r.x+(r.k==='W'?-R(0,12):R(0,12)),y=side?r.y-R(0,12):r.y+R(-10,10);const rows=BV[e.type==='ladder'?'n':e.type]||BV.n;
 U.push({id:uid++,team:1,x,y,vx:0,vy:0,r:big?3.6:2.6,mass:big?3.5:1,hp:((big?30:8)+(dayNo-1)*(big?3:1))*HPX,atk:big?4.6:2.2,reach:big?5:4,cd:R(0,1),morale:big?95:R(60,85),st:'ok',face:0,swing:0,flash:0,speed:big?13:16,ph:R(0,6),sc:big?1.12:1,row:pk(rows),brute:big,range:e.type==='archer'?42:0,kind:e.type,ladder:e.type==='ladder'});raidSpawn(U[U.length-1],e);if(e.wave){const u=U[U.length-1];u.wave=e.wave;u.wslot=e.wave.k++;u.hp0=u.hp;}}
const massOf=u=>u.mass*(u.team===0&&u.slot&&!u.tgt&&Math.hypot(u.vx,u.vy)<3&&u.st==='ok'?2.2:1)*(u.st==='rout'?0.5:1);
const xing=(a,b,s)=>{if(Math.max(a.x,b.x)<Math.min(s.x1,s.x2)||Math.min(a.x,b.x)>Math.max(s.x1,s.x2)||Math.max(a.y,b.y)<Math.min(s.y1,s.y2)||Math.min(a.y,b.y)>Math.max(s.y1,s.y2))return false;const d1x=b.x-a.x,d1y=b.y-a.y,d2x=s.x2-s.x1,d2y=s.y2-s.y1,den=d1x*d2y-d1y*d2x;if(Math.abs(den)<1e-6)return false;const t=((s.x1-a.x)*d2y-(s.y1-a.y)*d2x)/den,v=((s.x1-a.x)*d1y-(s.y1-a.y)*d1x)/den;return t>0&&t<1&&v>=0&&v<=1;};
const tallBetween=(a,b)=>S.some(s=>blocks(s)&&s.k!=='barricade'&&s.k!=='tate'&&xing(a,b,s));
function nightStep(dt){navBudget=14;if(!NAVN)navBuild();tNight+=dt;if(flowDirty)buildFlow();while(q.length&&q[0].t<=tNight)spawn(q.shift());wavesStep(dt);
 for(const u of U){if(u.burnT>0&&up(u)){u.burnT-=dt;u.hp-=dt*(u.ram?3.2:1.4*(u.team===1?HPX:1.6));if(Math.random()<dt*(u.ram?30:14))parts.push({x:u.x+R(-u.r,u.r),y:u.y+R(-u.r,u.r),h:R(2,u.ram?7:5),vx:R(-3,3),vy:R(-3,3),vh:R(8,16),life:R(0.3,0.6),c:pk([0xff9030,0xffc040,0xff5020]),g:-1});if(u.team===1&&!u.ram)u.morale-=dt*3;if(u.ram&&!raidSaid['rb'+u.id]){raidSaid['rb'+u.id]=1;say('Fire bolts! The ram is burning.','g');}if(u.hp<=0)fall(u,u.burnBy||null);}if(u.spCd)u.spCd=Math.max(0,u.spCd-dt);if(u.quiver>0)u.quiver-=dt;u.flash=Math.max(0,(u.flash||0)-dt);u.wall=u.team===0&&up(u)&&!u.tower?onWall(u):null;}rehash();ladderStep(dt);
 for(const u of U){if(!up(u))continue;u.cd-=dt;u.swing=Math.max(0,u.swing-dt);u.flash=Math.max(0,u.flash-dt);u.tgt=null;u.wallT=null;if(u.stuck>0){u.stuck-=dt;u.vx=u.vy=0;continue;}let gx=0,gy=0,sp=u.speed;
  if(u.tower){let best=null,bd=70;for(const e of U)if(e.team===1&&up(e)){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}if(best){u.face=Math.atan2(best.y-u.y,best.x-u.x);if(u.cd<=0){u.cd=R(1.6,2.4);u.swing=0.3;shoot(u,best);}}continue;}
  if(u===ctl){const guardNow=!!(keys.g||mouse.guard||MOB.guard);if(guardNow&&!u.guard)u.guardT=0;u.guard=guardNow;if(u.guard)u.guardT=(u.guardT||0)+dt;const fwx=-Math.sin(cam.yaw),fwz=-Math.cos(cam.yaw);let ix=0,iy=0;if(keys.w){ix+=fwx;iy+=fwz;}if(keys.s){ix-=fwx;iy-=fwz;}if(keys.a){ix+=fwz;iy-=fwx;}if(keys.d){ix-=fwz;iy+=fwx;}if(MOB.jx||MOB.jy){ix+=-fwx*MOB.jy-fwz*MOB.jx;iy+=-fwz*MOB.jy+fwx*MOB.jx;}
   gx=ix;gy=iy;sp=(ix||iy)?u.speed*(u.guard?0.5:1.25):0;if(sp)u.face=Math.atan2(iy,ix);if(u.strikeQ&&u.cd<=0){u.strikeQ=false;u.cd=0.32;u.swing=0.4;let best=null,bd=u.reach+6;near(u.x,u.y,bd,e=>{if(e.team===1&&up(e)){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}});if(best){u.face=Math.atan2(best.y-u.y,best.x-u.x);strike(u,best,u.riposte?3.2:1.6);u.riposte=0;}}}
  else if(u.st==='rout'){if(u.team){const r=nearRoad(u);gx=r.x-u.x;gy=r.y-u.y;}else{gx=SQ.x-u.x;gy=SQ.y-u.y;}sp*=1.25;u.morale+=dt*(u.team?0:5);if(!u.team&&(u.morale>45&&Math.hypot(u.x-SQ.x,u.y-SQ.y)<26||u.morale>70)){u.st='ok';say(`${u.name} steadies and goes back to the line.`,'g');}}
  else if(u.team===2){const g=kidNight(u,dt);gx=g[0];gy=g[1];sp=g[2];}
  else if(u.team===0&&u.bucket&&(u._rm=bucketStep(u,dt))){gx=u._rm[0];gy=u._rm[1];sp=u._rm[2];}
  else if(u.team===0){const war=u.kind==='war';regroupStep(u);let best=null,bd=war?30:u.bow?48+8*FORGE.bow+(u.wall?14:0):13;near(u.x,u.y,bd,e=>{if(e.team===1&&up(e)&&(u.bow||!tallBetween(u,e)||(u.wall&&Math.hypot(e.x-u.x,e.y-u.y)<u.reach+u.r+e.r+4))){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}});let sqResp=false;if(u.sallyT>0){u.sallyT-=dt;if(!best&&u.sallyAt){let bd3=55;near(u.sallyAt.x,u.sallyAt.y,55,e=>{if(e.team===1&&up(e)){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd3){bd3=d;best=e;}}});if(best){bd=bd3;sqResp=true;}}}
   if(!best&&!u.bow&&!u.wall&&u!==ctl){if(sqT!==tNight){sqT=tNight;SQI=U.filter(e=>e.team===1&&up(e)&&!e.ram&&Math.hypot(e.x-SQ.x,e.y-SQ.y)<SQ.r+24);SQR={};}if(SQI.length){let bd2=140;for(const e of SQI){if((SQR[e.id]||0)>=2)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd2){bd2=d;best=e;}}if(best){SQR[best.id]=(SQR[best.id]||0)+1;bd=bd2;sqResp=true;if(!u.sqSaid&&Math.random()<0.15){u.sqSaid=1;bark(u,pk(['They\'re in the square!','To the square!','Behind us!']),1.6);}}}}
   const home=war?u.goal:u.slot,leash=war?28:inWall(u)?3:9;
   if(u.bow){if(best){u.tgt=best;u.face=Math.atan2(best.y-u.y,best.x-u.x);}if(home){gx=home.x-u.x;gy=home.y-u.y;if(Math.hypot(gx,gy)<1.2)sp=0;}else sp=0;}
   else if(best&&(sqResp||!home||Math.hypot(best.x-home.x,best.y-home.y)<leash+bd)){u.tgt=best;gx=best.x-u.x;gy=best.y-u.y;if(bd<u.reach+u.r+best.r||(u.wall&&tallBetween(u,best)))sp=0;}else if(home){gx=home.x-u.x;gy=home.y-u.y;if(Math.hypot(gx,gy)<1.2)sp=0;}}
  else if(u.wave&&!u.wave.go&&(u._rm=musterStep(u,dt))){gx=u._rm[0];gy=u._rm[1];sp=u._rm[2];}
  else if((u._rm=raidMove(u,dt))){gx=u._rm[0];gy=u._rm[1];sp=u._rm[2];}
  else{let best=null,bd=u.range||20;if(u.inSq>2){bd=1e9;for(const e of U)if(e.team===0&&up(e)&&!e.tower){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}}
   else near(u.x,u.y,bd,e=>{if(e.team===0&&up(e)&&(u.range||!tallBetween(u,e)||(e.wall&&Math.hypot(e.x-u.x,e.y-u.y)<u.reach+u.r+e.r+3))){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}});
   if(best&&!(u.range&&bd>u.range)&&!(u.ladder&&best.wall)){u.tgt=best;gx=best.x-u.x;gy=best.y-u.y;if(bd<(u.range?u.range*0.85:u.reach+u.r+best.r)||(best.wall&&tallBetween(u,best)))sp=0;}
   else{let [fx,fy]=flowDir(u.x,u.y);if(LADS.length){let bl=null,bld=12;for(const l of LADS){const d=Math.hypot(l.x-u.x,l.y-u.y);if(d<bld&&(l.x-u.x)*l.nx+(l.y-u.y)*l.ny>-1){bld=d;bl=l;}}if(bl){const tx=bl.x+bl.nx*5-u.x,ty=bl.y+bl.ny*5-u.y,tl=Math.hypot(tx,ty)||1;fx=tx/tl;fy=ty/tl;}}
    if(!u.sp0||Math.hypot(u.x-u.sp0.x,u.y-u.sp0.y)>2||u.wallT)u.sp0={x:u.x,y:u.y,t:tNight};else if(tNight-u.sp0.t>5){u.sp0.t=tNight;let bw=null,bwd=12;for(const s2 of S)if(blocks(s2)){const d=segD(u.x,u.y,s2)[0];if(d<bwd){bwd=d;bw=s2;}}if(bw&&!u.ladder){u.wallT=bw;}else{const a=Math.random()*6.28;u.vx+=Math.cos(a)*10;u.vy+=Math.sin(a)*10;}}
    gx=fx;gy=fy;const cx=cl(Math.floor((u.x+fx*CELL)/CELL),0,GWc-1),cy=cl(Math.floor((u.y+fy*CELL)/CELL),0,GHc-1);
    if(flow.cost[cy*GWc+cx]>2.5){let bw=null,bwd=9;for(const s of S)if(blocks(s)){const d=segD(u.x,u.y,s)[0];if(d<bwd){bwd=d;bw=s;}}if(bw&&u.ladder&&bw.k==='palisade'){u.wallT=null;if(bwd<u.r+3.5){sp=0;u.plant=(u.plant||0)+dt;u.face=Math.atan2(segD(u.x,u.y,bw)[2]-u.y,segD(u.x,u.y,bw)[1]-u.x);if(u.plant>1.6){plantLadder(u,bw);}}}else if(bw){u.wallT=bw;if(bwd<u.r+3)sp=0;}}}
   if(Math.hypot(u.x-SQ.x,u.y-SQ.y)<SQ.r)u.inSq=(u.inSq||0)+dt;}
  if(u.team===0&&u!==ctl&&sp>0&&!u.tower&&!u.wall&&(gx||gy)&&!(u.tgt&&Math.hypot(gx,gy)<14)){const nd=navDir(u,u.x+gx,u.y+gy,dt,false);if(nd){gx=nd[0];gy=nd[1];}}
  const gl=Math.hypot(gx,gy)||1,acc=u===ctl?10:u.st==='rout'?6:4;u.vx+=(gx/gl*sp-u.vx)*Math.min(1,acc*dt);u.vy+=(gy/gl*sp-u.vy)*Math.min(1,acc*dt);
  if(u!==ctl){if(u.tgt)u.face=Math.atan2(u.tgt.y-u.y,u.tgt.x-u.x);else if(u.wallT){const k=segD(u.x,u.y,u.wallT);u.face=Math.atan2(k[2]-u.y,k[1]-u.x);}else if(Math.hypot(u.vx,u.vy)>2)u.face=Math.atan2(u.vy,u.vx);}
  if(u.cd<=0&&u.st==='ok'&&u!==ctl){const d=u.tgt?Math.hypot(u.tgt.x-u.x,u.tgt.y-u.y):1e9;
   const wf=(u.wall||u.tgt&&u.tgt.wall)?3.5:0;if(u.tgt&&d<u.reach+u.r+u.tgt.r+wf+(inWall(u)?2.2:0)){u.cd=R(0.8,1.3)*(u.kind==='war'?0.7:1)*(hasP(u,'quick')?0.75:1);u.swing=0.45;strike(u,u.tgt);}
   else if(u.tgt&&(u.range||u.bow)&&d<(u.range||48+8*FORGE.bow+(u.wall?14:0))){u.cd=R(1.8,2.6)*((u.quiver||0)>0?0.75:1);u.swing=0.3;shoot(u,u.tgt);}
   else if(u.wallT){const k=segD(u.x,u.y,u.wallT);if(k[0]<u.r+4&&!(u.ram&&!u.crewN)){u.cd=u.ram?2.3:R(0.9,1.3);u.swing=0.45;if(u.ram)sfx.ram(u);else if(u.wallT.k==='gate')sfx.gateHit(u,u.brute?1:0.6);else sfx.wood(u,u.brute?1:0.6);u.wallT.hp-=u.ram?14+dayNo:u.brute?4:1.3;if(u.ram){shake=Math.max(shake,0.5);if(!raidSaid['ram'+u.id]){raidSaid['ram'+u.id]=1;say('BOOM. The ram hits the '+(u.wallT.k==='gate'?'gate':'wall')+'.','d');}}u.wallT.hitT=0.15;wallsDirty=true;if(Math.random()<0.5)parts.push({x:k[1],y:k[2],h:4,vx:R(-20,20),vy:R(-20,20),vh:R(10,30),life:0.6,c:0x8a6a44});if(u.wallT.hp<=0)breach(u.wallT);}}}}
 for(const u of U){if(!up(u)||u.tower)continue;let mul=1;if(u.team===1)for(const s of S){if(!done(s)||isLine(s))continue;const d=Math.hypot(u.x-s.x,u.y-s.y);
   if(s.k==='spikes'&&d<s.r){mul=0.45;if(Math.random()<dt*1.5){u.hp-=(u.rider?4:1.2)*HPX;sfx.spike(u);u.flash=0.08;if(u.hp<=0)fall(u,null);}}
   else if(s.k==='pit'&&s.hp>0&&d<s.r){s.hp--;u.stuck=3;u.hp-=(u.rider?30:9)*HPX;sfx.thud(u);sfx.grunt(u);if(u.rider)sfx.neigh(u);if(u.rider)say('A horse goes down in a pit.','g');u.flash=0.2;u.pitY=-3;groundDirty=true;if(u.hp<=0)fall(u,null);if(s.hp<=0)say('A pit is full of bandits.','g');}}
  u.climbing=0;if(u.team===1)for(const l of LADS){const dd=Math.hypot(u.x-l.x,u.y-l.y);if(dd<6){mul*=0.35;u.climbing=Math.max(u.climbing,1-dd/6);}}
  u.x+=u.vx*dt*mul;u.y+=u.vy*dt*mul;u.ph+=Math.hypot(u.vx,u.vy)*dt*0.55;}
 rehash();
 for(let it=0;it<2;it++)for(const u of U){if(!up(u)||u.tower)continue;near(u.x,u.y,u.r+4,o=>{if(o.id<=u.id||!up(o))return;const dx=o.x-u.x,dy=o.y-u.y,d=Math.hypot(dx,dy)||0.01,mn=u.r+o.r;if(d>=mn)return;
   const ov=mn-d,nx=dx/d,ny=dy/d,mu=massOf(u),mo=massOf(o),tot=mu+mo;u.x-=nx*ov*mo/tot;u.y-=ny*ov*mo/tot;o.x+=nx*ov*mu/tot;o.y+=ny*ov*mu/tot;});}
 for(const u of U){if(!up(u)||u.tower)continue;for(const s of S)if(blocks(s)&&!(u.team===0&&s.k==='gate')&&!(u.team===1&&LADS.some(l=>Math.hypot(u.x-l.x,u.y-l.y)<u.r+3.2&&segD(l.x,l.y,s)[0]<1.5))){const [d,qx,qy]=segD(u.x,u.y,s),mn=u.r+(s.k==='barricade'?1.5:2);if(d<mn){const nx=(u.x-qx)/(d||0.01),ny=(u.y-qy)/(d||0.01);u.x=qx+nx*mn;u.y=qy+ny*mn;}}
  for(const t of TREES){const dx=u.x-t.x,dy=u.y-t.y,d=Math.hypot(dx,dy);if(d<t.r+u.r){u.x=t.x+dx/(d||0.01)*(t.r+u.r);u.y=t.y+dy/(d||0.01)*(t.r+u.r);}}pushHouses(u);
  u.x=cl(u.x,-30,W+30);u.y=cl(u.y,-30,H+30);if(u.team===1&&u.st==='rout'&&(u.x<-20||u.x>W+20||u.y<-20)){u.st='dead';u.gone=true;}}
 for(const u of U){if(u.st!=='ok'||u.team!==0||u.kind==='war'||u===ctl||u.tower)continue;let fr=0,en=0,bond=0;near(u.x,u.y,14,o=>{if(!up(o))return;if(o.team===u.team){fr+=o.st==='rout'?-1:1;const k=u.rel&&u.rel[o.name];if(k)bond+=k==='rival'?-0.9:0.6;}else en++;});
  const hero=U.some(h=>h.kind==='war'&&up(h)&&Math.hypot(h.x-u.x,h.y-u.y)<30);u.morale=Math.min(100,u.morale+dt*((en>fr+1?-(en-fr)*1.6:0)+(hero?3:0)+(en===0?1.5:0)+(en?bond:0)));
  if(hasM(u,'haunted')&&en&&!u.stuck&&Math.random()<dt*0.04){u.stuck=1.5;bark(u,'...');}
  if(u.morale<(hasM(u,'jumpy')?35:18)&&!hasP(u,'nerve')&&!hasM(u,'unbreakable')){u.st='rout';u.routed=true;addStress(u,15);say(`${u.name} breaks and runs!`,'d');bark(u,pk(['I\'m sorry!','I can\'t!','Run!']));near(u.x,u.y,16,o=>{if(o.team===0&&o.st==='ok'&&o.kind!=='war')o.morale-=8;});}}
 for(const u of U){if(u.st!=='ok'||u.team!==1)continue;if(u.boss){wlBossStep(u,dt);continue;}if(u.ram){if(!u.crewN){u.idleT+=dt;if(u.idleT>7){u.st='dead';u.gone=true;say('The ram lies abandoned in the mud.','g');}}else u.idleT=0;continue;}let fr=0,en=0;near(u.x,u.y,14,o=>{if(!up(o))return;if(o.team===u.team)fr++;else en+=o.kind==='war'?4:1;});if(en>fr+2)u.morale-=dt*(en-fr)*1.5;if(u.morale<12&&(!u.brute||tNight>240&&!q.length))u.st='rout';}
 if(!q.length&&tNight>210){for(const u of U)if(u.team===1&&u.st==='ok'){u.morale-=dt*1.5;if(u.ram&&tNight>240){u.st='dead';u.gone=true;}}if(!raidSaid.late){raidSaid.late=1;say('The sky is greying. The bandits are losing heart.','g');}}
 rallyStep(dt);tpStep(dt);fireStep(dt);for(const s of S)s.hitT=Math.max(0,(s.hitT||0)-dt);
 for(const b of bolts){b.t+=dt;if(b.t>=b.T&&!b.done){b.done=true;if(b.fire){if(Math.random()<(RAIN?0.3:0.75))ignite(b.fire,0.25);continue;}const e=b.tgt;if(b.by.team===1&&S.some(s=>s.k==='tate'&&done(s)&&s.hp>0&&xing({x:b.x,y:b.y},{x:b.tx,y:b.ty},s))&&Math.random()<0.85){sfx.wood({x:b.tx,y:b.ty},0.7);parts.push({x:b.tx,y:b.ty,h:4,vx:R(-6,6),vy:R(-6,6),vh:R(4,10),life:0.4,c:0xc8b088});continue;}if(up(e)&&Math.hypot(e.x-b.tx,e.y-b.ty)<8&&Math.random()<(b.dmg?0.95:0.45)){e.hp-=(b.dmg?b.dmg*(e.team===1?HPX*0.8:1.5):(b.by.team===0?3.6*(1+0.5*FORGE.bow):2.6*(1-0.15*FORGE.arm)))*(b.by.team===0&&hasP(b.by,'eagle')?2:1);e.flash=0.1;blood(e,0);sfx.thunk(e);if(b.fb&&e.team===1){e.burnT=Math.max(e.burnT||0,e.ram?9:4);e.burnBy=b.by;}if(e.hp<=0)fall(e,b.by);}}}bolts=bolts.filter(b=>!b.done);
 if(!q.length){const left=U.filter(u=>u.team===1&&u.st==='ok');if(left.length&&left.length<=3){for(const u of left)u.st='rout';say('The last of them lose their nerve and run.','g');}}
 const inSq=U.filter(u=>u.team===1&&u.st==='ok'&&u.inSq>2).length,def=U.filter(u=>u.team===0&&up(u));
 if(!endT){if(inSq>=12||!def.length){endT=2.5;phase='lost';banner('The bandits hold the square');}else if(!q.length&&!U.some(u=>u.team===1&&u.st==='ok')){endT=2.5;phase='won';banner('Dawn. The village holds.');}}}
/* ---------- raiders: captains, fire arrows, bucket lines, rams, riders ---------- */
const CAPTAINS=[
 {k:'kuma',n:'Oni-Kuma',style:'rams',tag:'rams and brutes',d:'A huge man who likes to knock on the front door. He brings battering rams, and more brutes than usual.',tip:'A ram is only as strong as the men pushing it. Kill the crew and it stops dead. Pits, spikes and barricades in front of the gates slow them down.'},
 {k:'kagero',n:'Kagerō',style:'fire',tag:'fire arrows',d:'He would rather burn a village than fight for it. His archers shoot fire onto roofs and walls.',tip:'Your people will run buckets from the well to put fires out, but every bucket carrier is one less spear. Rain puts fires out on its own.'},
 {k:'hayate',n:'Hayate',style:'riders',tag:'riders',d:'A horse thief with a band of riders. They circle the village shooting, then charge.',tip:'Horses hate spikes and pits. A spear wall stops a charge dead and hurts the rider.'},
 {k:'mukade',n:'Mukade',style:'ladders',tag:'ladders',d:'They call him the Centipede. His men bring ladders and come over the walls everywhere at once.',tip:'Walkways behind the palisade put people where they can push ladders off.'}];
let lastCap=null,capSeen={},FIRES=[],ORB=130,WELL=null,raidSaid={};
function planRaid(n){const caps=[];if(n===FINAL)caps.push(...CAPTAINS);else if(n>=2){const pool=CAPTAINS.filter(c=>c.k!==lastCap);caps.push(pk(pool));if(n>=5&&n%2===1){const p2=CAPTAINS.filter(c=>!caps.includes(c));caps.push(pk(p2));}lastCap=caps[0].k;if(n===7&&WL&&!WL.dead&&!caps.some(c=>c.k===WL.cap))caps.push(CAPTAINS.find(c=>c.k===WL.cap));}
 const has=s=>caps.some(c=>c.style===s);scout.caps=caps.map(c=>c.k);
 const soft=n<=2;scout.fire=has('fire')?(soft?3:Math.min(7,2+n)):n>=6?Math.min(6,Math.floor(n/2)):0;scout.rams=has('rams')?(soft?1:Math.min(3,1+Math.floor(n/4))):n>=7?1:0;scout.riders=has('riders')?(soft?3:Math.min(6,2+Math.ceil(n/2))):n>=6?Math.min(5,Math.floor(n/2)):0;
 if(has('ladders'))scout.ladders=soft?scout.ladders+2:Math.min(10,scout.ladders*2+1);if(has('rams')&&!soft)scout.brutes=Math.min(7,Math.round(scout.brutes*1.4));
 for(const c of caps){say(`Scouts report that ${c.n} rides with them tonight: ${c.tag}.`,'d');if(!capSeen[c.k]){capSeen[c.k]=1;setTimeout(()=>showModal(c.n,`<p>${c.d}</p><p class="ddinfo">${c.tip}</p>`,[{l:'We will be ready'}]),900);}}}
const capsOf=()=>(scout&&scout.caps||[]).map(k=>CAPTAINS.find(c=>c.k===k)).filter(Boolean);
function raidQueue(){const n=dayNo,road=k=>ROADS.find(r=>r.k===k),dirs=Object.keys(scout.split);
 const ns=()=>q.filter(e=>e.type==='n');
 for(let i=0;i<(scout.fire||0);i++){const c=ns();if(!c.length)break;pk(c).type='fire';}
 for(let i=0;i<(scout.rams||0);i++){const c=ns();for(let j=0;j<4&&c.length;j++)q.splice(q.indexOf(c.splice(Math.floor(Math.random()*c.length),1)[0]),1);q.push({t:10+i*24,road:road(dirs[0]),type:'ram'});}
 if(scout.riders){const c=ns(),r=road(pk(dirs));const t0=R(6,12);for(let i=0;i<scout.riders;i++){const e=c.length?c.splice(Math.floor(Math.random()*c.length),1)[0]:null;if(e)q.splice(q.indexOf(e),1);q.push({t:t0+i*0.35,road:r,type:'rider'});}}
 q.sort((a,b)=>a.t-b.t);
 let far=0;for(const s of S)if((s.k==='palisade'||s.k==='gate')&&done(s)&&s.hp>0)for(const [x,y] of [[s.x1,s.y1],[s.x2,s.y2]])far=Math.max(far,Math.hypot(x-SQ.x,(y-SQ.y)/0.8));ORB=cl(far?far+24:120,90,188);}
function raidSpawn(u,e){
 if(e.type==='boss')wlBoss(u);
 else if(e.type==='fire'){u.fire=true;u.ammo=5;u.range=0;u.row=pk(BV.archer||BV.n);}
 else if(e.type==='rider'){Object.assign(u,{rider:true,hp:(13+Math.round(dayNo*0.6))*HPX,atk:3,speed:30,r:3.2,mass:2.6,range:40,circ:R(16,24),odir:Math.random()<0.5?1:-1,hcol:pk([0x6a4428,0x3a2a1e,0x8a6a48,0xb8a890,0x4a3424])});}
 else if(e.type==='ram'){Object.assign(u,{ram:true,noSprite:true,hp:80+dayNo*10,atk:0,speed:9,r:5,mass:9,brute:true,morale:999,reach:0,crewN:4,idleT:0});
  for(let k=0;k<4;k++){spawn({road:e.road,type:'n'});const c=U[U.length-1];c.crew=u;c.cslot=k;c.x=u.x+R(-4,4);c.y=u.y+R(-4,4);}say('A battering ram is coming up the road!','d');}}
/* per-unit night behaviour for the new raider kinds; returns [gx,gy,sp] or null to fall through */
function raidMove(u,dt){
 if(u.ram){const crew=U.filter(c=>c.crew===u&&c.st==='ok');u.crewN=crew.length;const [fx,fy]=flowDir(u.x,u.y);let sp=u.speed*Math.min(1,u.crewN/3);
  const cx=cl(Math.floor((u.x+fx*CELL*1.5)/CELL),0,GWc-1),cy=cl(Math.floor((u.y+fy*CELL*1.5)/CELL),0,GHc-1);
  if(flow.cost[cy*GWc+cx]>2.5){let bw=null,bwd=12;for(const s of S)if(blocks(s)){const d=segD(u.x,u.y,s)[0];if(d<bwd){bwd=d;bw=s;}}if(bw){u.wallT=bw;if(bwd<u.r+3.5)sp=0;}}
  if(Math.hypot(fx,fy)>0.1)u.face=Math.atan2(fy,fx);if(!u.lp||Math.hypot(u.x-u.lp.x,u.y-u.lp.y)>3||u.wallT&&segD(u.x,u.y,u.wallT)[0]<u.r+4.5)u.lp={x:u.x,y:u.y,t:tNight};else if(tNight-u.lp.t>15){u.st='dead';u.gone=true;for(const c of crew)c.crew=null;say('The ram is wedged fast. Its crew give up on it and draw their swords.','g');}return [fx,fy,sp];}
 if(u.crew&&u.crew.st==='ok'&&u.st==='ok'){let foe=null;near(u.x,u.y,8,e=>{if(e.team===0&&up(e)&&!tallBetween(u,e))foe=e;});
  if(!foe){const r=u.crew,a=r.face+(u.cslot<2?1.9:-1.9)+(u.cslot%2?0.5:-0.5),tx=r.x+Math.cos(a)*6.5,ty=r.y+Math.sin(a)*6.5;u.face=r.face;return [tx-u.x,ty-u.y,Math.hypot(tx-u.x,ty-u.y)<1?0:u.speed*1.2];}}
 if(u.rider&&u.circ>0){u.circ-=dt;const a=Math.atan2((u.y-SQ.y)/0.8,u.x-SQ.x)+u.odir*0.4,tx=SQ.x+Math.cos(a)*ORB,ty=SQ.y+Math.sin(a)*ORB*0.8;
  let best=null,bd=u.range;near(u.x,u.y,bd,e=>{if(e.team===0&&up(e)&&!e.tower){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;best=e;}}});u.tgt=best;
  if(u.circ<=0){u.range=0;u.charge=true;if(!raidSaid.charge){raidSaid.charge=1;say('The riders wheel round and charge!','d');banner('Riders charging');}}
  return [tx-u.x,ty-u.y,u.speed];}
 if(u.fire&&u.ammo>0&&u.st==='ok'){let foe=false;near(u.x,u.y,9,e=>{if(e.team===0&&up(e))foe=true;});if(foe)return null;const t=fireTarget(u);if(!t)return null;
  u.face=Math.atan2(t.y-u.y,t.x-u.x);if(u.cd<=0){u.cd=R(2.8,3.8);u.swing=0.3;u.ammo--;bolts.push({x:u.x,y:u.y,h0:6,tx:t.x+R(-2,2),ty:t.y+R(-2,2),t:0,T:Math.max(0.4,Math.hypot(t.x-u.x,t.y-u.y)/70),by:u,fire:t});}return [0,0,0];}
 return null;}
/* ---------- fire ---------- */
const BURNS=['tower','shrine','dojo','latrine','smithy','infirmary','store'];
function flammables(){const L=[];for(const h of HOUSES)if(!h.burnt)L.push({o:h,kind:'h',x:h.x+h.w/2,y:h.y+h.h/2,roof:1});
 for(const s of S){if(!done(s))continue;if(isLine(s)){if(s.hp>0&&s.k!=='walkway')L.push({o:s,kind:'s',x:(s.x1+s.x2)/2,y:(s.y1+s.y2)/2});}else if(BURNS.includes(s.k))L.push({o:s,kind:'b',x:s.x,y:s.y,roof:1});}return L;}
function fireTarget(u){const L=flammables().filter(f=>Math.hypot(f.x-u.x,f.y-u.y)<56&&!FIRES.some(g=>g.o===f.o&&g.b>0.9));if(!L.length)return null;
 const roofs=L.filter(f=>f.roof);const pool=roofs.length&&Math.random()<0.65?roofs:L;if(!u.ftg||!pool.includes(u.ftg))u.ftg=pool.sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[Math.floor(Math.random()*Math.min(3,pool.length))];
 return u.ftg&&pool.some(f=>f.o===u.ftg.o)?pool.find(f=>f.o===u.ftg.o):pool[0];}
function ignite(t,amt){if(t.kind==='h'&&t.o.burnt)return;let f=FIRES.find(g=>g.o===t.o);if(!f){f={o:t.o,kind:t.kind,x:t.x,y:t.y,b:0,crew:0,id:uid++};FIRES.push(f);
  const w=U.find(o=>o.team===0&&up(o)&&Math.hypot(o.x-t.x,o.y-t.y)<60);if(w)bark(w,pk(['FIRE!','The roof is burning!','Water! Bring water!','Fire on the '+(t.kind==='s'?'wall':'roof')+'!']),2.5);
  if(!raidSaid.fire){raidSaid.fire=1;say('Fire arrows! Something is burning.','d');}}
 if(f.b===0)sfx.fireStart(f);f.b=Math.min(1.6,f.b+amt);}
function fireStep(dt){const si=seasonIdx(dayNo),grow=RAIN?-0.09:si===3?0.04:si===1?0.075:0.06;
 for(const f of FIRES){f.b+=dt*grow*(f.b<1.4?1:0);if(f.b<=0){f.out=true;continue;}
  if(f.kind==='s'){f.o.hp-=dt*f.b*1.6;f.o.charT=1;f.wd=(f.wd||0)-dt;if(f.wd<=0){f.wd=0.6;wallsDirty=true;}if(f.o.hp<=0){breach(f.o);say('Fire has burned through the palisade!','d');f.out=true;}}
  else{f.o.burn=(f.o.burn||0)+dt*f.b*(f.kind==='h'?1.7:1.3);if(f.o.burn>=60){f.out=true;burnDown(f);}}
  if(f.b>0.85&&Math.random()<dt*0.07){const nb=flammables().filter(g=>g.o!==f.o&&Math.hypot(g.x-f.x,g.y-f.y)<(f.kind==='s'?9:22)&&!FIRES.some(h=>h.o===g.o));if(nb.length)ignite(pk(nb),0.12);}}
 FIRES=FIRES.filter(f=>!f.out);
 // bucket lines
 bucketT-=dt;if(bucketT<=0&&FIRES.length&&WELL){bucketT=1;let total=U.filter(u=>u.bucket).length;
  for(const f of FIRES.slice().sort((a,b)=>b.b-a.b)){f.crew=U.filter(u=>u.bucket===f).length;const want=f.b>0.7?4:f.kind==='s'?2:3;
   while(f.crew<want&&total<14){let best=null,bd=1e9;for(const u of U){if(!((u.team===0&&u.kind==='vil')||u.team===2)||u.st!=='ok'||u.bucket||u.tower||u.bow||u===ctl||u.stuck>0)continue;let foe=false;near(u.x,u.y,22,e=>{if(e.team===1&&up(e))foe=true;});if(foe)continue;const d=Math.hypot(u.x-f.x,u.y-f.y)*(u.team===2?0.45:1);if(d<bd){bd=d;best=u;}}
    if(!best)break;best.bucket=f;best.water=false;best.fill=0;f.crew++;total++;if(Math.random()<0.5)bark(best,pk(['I\'ll get water!','Buckets!','Form a line!','To the well!']),2);}}}}
let bucketT=0;
function apOf(f){if(f.kind==='s'){const s=f.o;let nx=-(s.y2-s.y1),ny=s.x2-s.x1;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx*(SQ.x-f.x)+ny*(SQ.y-f.y)<0){nx=-nx;ny=-ny;}return {x:f.x+nx*5,y:f.y+ny*5,r:4};}
 if(f.kind==='h')return {x:f.x,y:f.y,r:Math.max(f.o.w,f.o.h)/2+5};return {x:f.x,y:f.y,r:f.o.r+5};}
function bucketStep(u,dt){const f=u.bucket;if(!FIRES.includes(f)){u.bucket=null;u.water=false;return null;}let foe=null;near(u.x,u.y,6,e=>{if(e.team===1&&up(e))foe=e;});if(foe){u.bucket=null;return null;}
 if(!u.water){const wl=wellFor(u,f),gx=wl.x-u.x,gy=wl.y-u.y;if(Math.hypot(gx,gy)<(wl.r?wl.r+3.5:4.5)){u.fill+=dt;if(u.fill>0.7){u.water=true;u.fill=0;}return [gx,gy,0];}return [gx,gy,u.speed*1.2];}
 const a=apOf(f),gx=a.x-u.x,gy=a.y-u.y;if(Math.hypot(gx,gy)<a.r){f.b-=RAIN?0.6:0.45;u.water=false;sfx.hiss(f);u.face=Math.atan2(f.y-u.y,f.x-u.x);u.swing=0.3;hist(u).buckets=(hist(u).buckets||0)+1;
  for(let i=0;i<10;i++)parts.push({x:L(u.x,f.x,0.6)+R(-2,2),y:L(u.y,f.y,0.6)+R(-2,2),h:R(4,9),vx:R(-8,8),vy:R(-8,8),vh:R(5,15),life:0.5,c:pk([0xa0c8e8,0xd8e8f0,0x6890b0])});
  for(let i=0;i<4;i++)parts.push({x:f.x+R(-3,3),y:f.y+R(-3,3),h:8,vx:R(-2,2),vy:R(-2,2),vh:R(6,12),life:R(1,1.6),c:0xc8c8c8,g:-1});
  if(f.b<=0){f.out=true;FIRES=FIRES.filter(g=>g!==f);bark(u,pk(['It\'s out!','Got it!','Out. It\'s out.']),2);u.bucket=null;}return [0,0,0];}
 return [gx,gy,u.speed*1.05];}
function burnDown(f){sfx.crash(f);if(f.kind==='h'){f.o.burnt=true;morale=Math.max(0,morale-4);if(has('store'))say('A house has burned down. The rice was safe in the storehouse.','d');else{rice=Math.max(0,rice-8);say('A house has burned down. The family\'s rice went with it.','d');}}
 else{const s=f.o;if(s.k==='store'){const lost=Math.round(rice/3);rice-=lost;say(`The storehouse has burned down, and ${lost} rice with it.`,'d');}else say(`The ${KINDS[s.k].n.toLowerCase()} has burned down.`,'d');S=S.filter(o=>o!==s);for(const u of U)if(u.tower===s){u.tower=null;u.x=s.x+R(-6,6);u.y=s.y+8;}wallsDirty=flowDirty=groundDirty=true;}
 for(let i=0;i<30;i++)parts.push({x:f.x+R(-6,6),y:f.y+R(-6,6),h:R(2,10),vx:R(-14,14),vy:R(-14,14),vh:R(10,30),life:R(0.6,1.4),c:pk([0xff9030,0x504840,0x2a2420])});shake=Math.max(shake,0.6);}
function endRaid(){if(FIRES.length)say('The last fires are beaten out at first light.');FIRES=[];raidSaid={};for(const p of people){p.bucket=null;p.water=false;}}
function houseRepairs(){for(const h of HOUSES)if(h.burnt){if(bamboo>=6){bamboo-=6;h.burnt=false;h.burn=0;say('A burned house is rebuilt (6 bamboo).','g');}else{morale=Math.max(0,morale-2);say('A family is sleeping in the ashes of their house. Morale −2. (Rebuilding needs 6 bamboo.)','d');}}}
{for(const [dx,dy] of [[-30,-20],[24,-26],[-34,14],[36,-10],[-14,-34],[12,34]]){const x=SQ.x+dx,y=SQ.y+dy;if(!inHouse(x,y,7)&&!onRoad(x,y,8)&&Math.hypot(x-FIRE.x,y-FIRE.y)>14){WELL={x,y};break;}}if(!WELL)WELL={x:SQ.x-30,y:SQ.y-20};}
/* ---------- special moves: wind-up, slow motion, hit-stop ---------- */
let simK=1,SPQ=[],slowT=0,hitStop=0,camPunch={k:0,tk:0,x:0,z:0},GHOSTS=[];
function simScale(rdt){if(hitStop>0){hitStop-=rdt;return 0.02;}if(slowT>0){slowT-=rdt;return 0.28;}return 1;}
function spTick(rdt){camPunch.k=L(camPunch.k,camPunch.tk,Math.min(1,rdt*7));
 for(const s of SPQ){s.t-=rdt;const h=s.h;if(s.stage===0){h.stuck=Math.max(h.stuck||0,0.2);h.flash=0.12+Math.abs(Math.sin(performance.now()/60))*0.15;
   if(Math.random()<rdt*60){const a=R(0,6.28),r=R(8,14);parts.push({x:h.x+Math.cos(a)*r,y:h.y+Math.sin(a)*r,h:R(1,8),vx:-Math.cos(a)*r*2.2,vy:-Math.sin(a)*r*2.2,vh:R(-2,6),life:0.4,c:s.k==='Bunta'?pk([0xf0c050,0xc8a060]):s.k==='Akane'?pk([0xc0c8e8,0x8890c0]):s.k==='Ren'?pk([0x6aa8d8,0xd8402e,0xffffff]):pk([0xffffff,0xc8d8ff]),g:-1});}
   if(s.t<=0){s.stage=1;s.t=0.5;h.stuck=0;h.flash=0;h.windup=false;specialFire(h,s.k);hitStop=0.11;slowT=0.32;}}
  else if(s.t<=0){s.done=true;camPunch.tk=0;}
  if(s.later)for(const l of s.later.slice()){l.t-=rdt;if(l.t<=0){s.later.splice(s.later.indexOf(l),1);l.fn();}}}
 SPQ=SPQ.filter(s=>!s.done||(s.later&&s.later.length));TID.glint=null;for(const s of SPQ)if(s.stage===0&&s.t<0.24&&!s.perfect)TID.glint={h:s.h};for(const g of GHOSTS)g.life-=rdt;GHOSTS=GHOSTS.filter(g=>g.life>0);}
function spBanner(h,k){let el=$('spname');if(!el){el=document.createElement('div');el.id='spname';el.style.cssText='position:absolute;left:0;right:0;top:34%;text-align:center;pointer-events:none;font:700 46px/1.1 "Shippori Mincho",serif;color:#f4e0a8;letter-spacing:.08em;text-shadow:0 0 18px #000,0 0 4px #000,0 3px 0 #6a3a10;opacity:0;transition:opacity .25s,transform .6s;z-index:6';$('stage').appendChild(el);}
 el.innerHTML=`<div style="font-size:18px;letter-spacing:.3em;color:#e8c878">${h.name.toUpperCase()}</div>${SPEC[h.name].n}`;el.style.opacity=1;el.style.transform='scale(1.08)';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.opacity=0;el.style.transform='scale(1)';},1100);}
function special(h){if(h&&h.windup){specTry(h);return;}if(!h||phase!=='night'||!up(h)||h.spCd>0)return;if(!ARR.tipGlint){ARR.tipGlint=1;say('Tip: press F again when the glint appears over his head for a perfect hit.');}const k=SPEC0[h.name]?h.name:'Tetsu';h.spCd=SPEC[h.name].cd;h.swing=0;h.blockT=0;h.windup=true;
 SPQ.push({h,k,t:0.75,stage:0,later:[]});sfx.windup(h,k);slowT=Math.max(slowT,0.55);camPunch.tk=1;camPunch.x=h.x;camPunch.z=h.y;spBanner(h,k);bark(h,k==='Bunta'?pk(['HNNNGH...','Stand back!','Ground, wake up!']):k==='Akane'?'...':k==='Ren'?pk(['Watch this!','Here I go!','For the songs!']):pk(['...','Breathe.','One.']),1.4);}
function specialFire(h,k){const sq=SPQ.find(s=>s.h===h&&s.stage===1)||{later:[]},P=sq.perfect?1:0;if(P){banner('Perfect!');shake=Math.max(shake,1);}h.swing=0.45;if(k==='Bunta'){sfx.crash(h);sfx.thud(h,1);}else if(k==='Tetsu'){sfx.slash(h,true);sfx.whoosh(h);}else if(k==='Ren')[0,0.17,0.34].forEach(d=>setTimeout(()=>{SND.last.whoosh=0;sfx.whoosh(h);SND.last.slash=0;sfx.slash(h);},d*1000));
 if(k==='Akane'){const tg=U.filter(e=>e.team===1&&up(e)&&Math.hypot(e.x-h.x,e.y-h.y)<78).sort((a,b)=>(a.ram?1:0)-(b.ram?1:0)||dist(a,h)-dist(b,h)).slice(0,9+5*P);
  if(!tg.length){say('Akane draws, finds nothing worth the arrow, and puts it back.');return;}h.face=Math.atan2(tg[0].y-h.y,tg[0].x-h.x);
  tg.forEach((e,i)=>sq.later.push({t:i*0.07,fn:()=>{if(!up(e))return;h.swing=0.2;h.face=Math.atan2(e.y-h.y,e.x-h.x);SND.last.bow=0;sfx.bow(h);bolts.push({x:h.x,y:h.y,h0:7,tx:e.x,ty:e.y,t:0,T:Math.max(0.12,dist(e,h)/170),tgt:e,by:h,dmg:(e.ram?10:8)+5*P});
   for(let j=0;j<3;j++)parts.push({x:h.x,y:h.y,h:6,vx:Math.cos(h.face)*R(20,40)+R(-6,6),vy:Math.sin(h.face)*R(20,40)+R(-6,6),vh:R(0,6),life:0.25,c:0xd8e0f8,g:-1});}}));
  shake=0.6;sq.later.push({t:tg.length*0.07+0.3,fn:()=>{const k2=tg.filter(e=>!up(e)).length;say(k2?`Akane looses ${tg.length} arrows without a word. ${k2===1?'One of them does':k2+' of them do'} not get up.`:`Akane looses ${tg.length} arrows without a word.`,'g');}});return;}
 if(k==='Ren'){let tgt=U.filter(e=>e.team===1&&up(e)&&!e.ram).sort((a,b)=>dist(a,h)-dist(b,h))[0];const hit0=new Set();
  for(let sp=0;sp<3;sp++)sq.later.push({t:sp*0.17,fn:()=>{if(tgt&&up(tgt)&&dist(tgt,h)>6){const a=Math.atan2(tgt.y-h.y,tgt.x-h.x),nx=h.x+Math.cos(a)*5,ny=h.y+Math.sin(a)*5;if(!inHouse(nx,ny,2)&&!S.some(o=>blocks(o)&&segD(nx,ny,o)[0]<3)){h.x=nx;h.y=ny;}}
   for(let i=0;i<6;i++){const a=i/6*6.28+sp;GHOSTS.push({x:h.x+Math.cos(a)*3,y:h.y+Math.sin(a)*2,face:a,row:h.row,sc:h.sc,life:0.25,max:0.3});}h.face+=Math.PI;h.swing=0.3;
   near(h.x,h.y,16+5*P,e=>{if(e.team===1&&up(e)){const a=Math.atan2(e.y-h.y,e.x-h.x);e.hp-=e.ram?3+3*P:(5+3*P)*HPX;e.flash=0.2;hit0.add(e);if(!e.ram){e.vx+=Math.cos(a)*45/massOf(e);e.vy+=Math.sin(a)*45/massOf(e);}blood(e,a);if(e.hp<=0)fall(e,h);}});
   FX.ring(h.x,h.y,16);shake=Math.max(shake,0.5);for(let i=0;i<16;i++){const a=R(0,6.28);parts.push({x:h.x+Math.cos(a)*6,y:h.y+Math.sin(a)*6,h:R(1,4),vx:-Math.sin(a)*40,vy:Math.cos(a)*40,vh:R(2,8),life:0.35,c:pk([0xc8b088,0xdfe6ee]),g:1});}}});
  sq.later.push({t:0.7,fn:()=>{say(hit0.size?`Ren spins through ${hit0.size} of them, and only slightly falls over at the end.`:'Ren spins very impressively at nobody.','g');if(Math.random()<0.5)bark(h,pk(['Did you see that?!','Again! No, wait, dizzy.','Put that in the song!']),2);}});return;}

 if(k==='Bunta'){shake=2.4;near(h.x,h.y,34+12*P,e=>{if(e.team===1&&up(e)){const a=Math.atan2(e.y-h.y,e.x-h.x),d=Math.hypot(e.x-h.x,e.y-h.y);const m=e.ram?0.1:1;e.vx+=Math.cos(a)*(140-d*2.8)/massOf(e)*m;e.vy+=Math.sin(a)*(140-d*2.8)/massOf(e)*m;e.air=e.ram?0:0.6;e.hp-=e.ram?12+5*P:(6+5*P)*HPX;e.flash=0.25;e.morale-=24;if(e.rider){e.stuck=1.2;e.circ=0;}if(e.hp<=0)fall(e,h);}});
  for(let i=0;i<90;i++){const a=R(0,6.28),v=R(40,110);parts.push({x:h.x+Math.cos(a)*5,y:h.y+Math.sin(a)*5,h:1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:R(8,40),life:R(0.7,1.2),c:pk([0xc8b088,0xa89068,0xd8c8a0]),g:2});}
  for(let i=0;i<18;i++){const a=R(0,6.28);parts.push({x:h.x,y:h.y,h:2,vx:Math.cos(a)*R(20,50),vy:Math.sin(a)*R(20,50),vh:R(40,70),life:1.1,c:pk([0x6a5a48,0x4a4038])});}
  for(let j=0;j<7;j++){const a=j/7*6.28+R(-0.3,0.3),len=R(10,20);for(let s=2;s<len;s+=0.7)decals.push({x:h.x+Math.cos(a+Math.sin(s)*0.08)*s,y:h.y+Math.sin(a+Math.sin(s)*0.08)*s,s:0.6,c:'#3a2e22'});}groundDirty=true;
  FX.ring(h.x,h.y,30);sq.later.push({t:0.14,fn:()=>FX.ring(h.x,h.y,46)});say('Bunta stamps. The ground jumps and bandits go flying.','g');}
 else{const tg=U.filter(e=>e.team===1&&e.st==='ok'&&!e.ram).sort((a,b)=>dist(a,h)-dist(b,h))[0];const a=h===ctl?h.face:tg?Math.atan2(tg.y-h.y,tg.x-h.x):h.face,x0=h.x,y0=h.y,x1=h.x+Math.cos(a)*(44+12*P),y1=h.y+Math.sin(a)*(44+12*P);h.face=a;
  const vic=[];for(const e of U)if(e.team===1&&up(e)&&segD(e.x,e.y,{x1:x0,y1:y0,x2:x1,y2:y1})[0]<5.5){vic.push(e);e.stuck=0.6;}
  for(let dd=44+12*P;dd>=8;dd-=4){const xx=x0+Math.cos(a)*dd,yy=y0+Math.sin(a)*dd;if(!inHouse(xx,yy,2)&&!inTree(xx,yy)&&!S.some(s=>blocks(s)&&s.k!=='barricade'&&xing({x:x0,y:y0},{x:xx,y:yy},s))){h.x=xx;h.y=yy;break;}}if(h.goal)h.goal={x:h.x,y:h.y};
  for(let i=0;i<7;i++){const t=i/7;GHOSTS.push({x:L(x0,h.x,t),y:L(y0,h.y,t),face:a,row:h.row,sc:h.sc,life:0.18+t*0.4,max:0.58});}
  const ox=-Math.sin(a)*0.8,oy=Math.cos(a)*0.8;FX.slash(x0,y0,h.x,h.y);FX.slash(x0+ox,y0+oy,h.x+ox,h.y+oy);FX.slash(x0-ox,y0-oy,h.x-ox,h.y-oy);shake=0.9;
  sq.later.push({t:0.3,fn:()=>{for(const e of vic){if(!up(e))continue;e.hp-=e.ram?20+10*P:(15+10*P)*HPX;e.flash=0.3;blood(e,a);blood(e,a+0.4);if(e.hp<=0)fall(e,h);}shake=Math.max(shake,1);if(vic.length)say(`One cut. ${h.name} is already behind them when ${vic.length>1?'they fall':'he falls'}.`,'g');else say(`${h.name} cuts through empty air.`);}});}}
let raidM=null;
function raidFx(dt,now){const cr=spriteMat.uniforms.camRight.value;
 if(!raidM){raidM={horses:{},rams:{},lights:[],char:new T.MeshLambertMaterial({color:0x2c2420,flatShading:true})};
  const g=mkWell();g.position.set(WELL.x,0,WELL.y);scene.add(g);
  for(let i=0;i<4;i++){const l=new T.PointLight(0xff8030,0,70,1.6);l.position.y=10;scene.add(l);raidM.lights.push(l);}
  const fg=new T.BufferGeometry();raidM.fp=new Float32Array(1600*3);raidM.fc=new Float32Array(1600*3);fg.setAttribute('position',new T.BufferAttribute(raidM.fp,3));fg.setAttribute('color',new T.BufferAttribute(raidM.fc,3));raidM.fg=fg;
  const fm=new T.Points(fg,new T.PointsMaterial({size:2.6,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));fm.frustumCulled=false;scene.add(fm);raidM.flames=[];}
 // houses: charred roofs
 for(const h of HOUSES)if(h.roof){const want=h.burnt?raidM.char:TM.thatch;if(h.roof.material!==want){h.roof.material=want;if(h.body)h.body.material=h.burnt?raidM.char:TM.plaster;}}
 // flames
 const FL=raidM.flames;for(const f of FIRES){const ht=f.kind==='h'?11:f.kind==='b'?9:6,sp=f.kind==='s'?3:f.kind==='h'?7:5;
  for(let i=0;i<Math.ceil(dt*(20+f.b*70));i++)FL.push({x:f.x+R(-sp,sp),y:f.y+R(-sp*0.8,sp*0.8),h:ht+R(-1,2),vh:R(6,14)*(0.6+f.b),life:R(0.3,0.7),max:0.7});
  if(Math.random()<dt*(4+f.b*8))parts.push({x:f.x+R(-2,2),y:f.y+R(-2,2),h:ht+3,vx:R(-3,3)+2,vy:R(-3,3),vh:R(8,14),life:R(1.6,2.6),c:pk([0x3a3430,0x4a4440,0x2a2624]),g:-1});}
 let n=0;for(const p of FL){p.life-=dt;p.h+=p.vh*dt;p.x+=R(-4,4)*dt;if(n<1600&&p.life>0){raidM.fp.set([p.x,p.h,p.y],n*3);const k=p.life/p.max;tmpC.setRGB(1,0.35+k*0.5,0.1*k);raidM.fc.set([tmpC.r*k,tmpC.g*k,tmpC.b*k],n*3);n++;}}
 raidM.flames=FL.filter(p=>p.life>0);raidM.fg.setDrawRange(0,n);raidM.fg.attributes.position.needsUpdate=raidM.fg.attributes.color.needsUpdate=true;
 const big=FIRES.slice().sort((a,b)=>b.b-a.b);raidM.lights.forEach((l,i)=>{const f=big[i];if(f){l.position.set(f.x,10,f.y);l.intensity=(1.2+f.b*1.4)*(0.85+Math.sin(now/53+i*2)*0.1+Math.sin(now/31+i)*0.06);}else l.intensity=0;});
 // horses and rams
 const alive=new Set();for(const u of (CINE?U.concat(CINE.actors):U)){if(u.rider&&up(u)){alive.add('h'+u.id);let m=raidM.horses[u.id];if(!m){m=mkHorse(u.hcol);if(u.boss)m.scale.setScalar(1.3);raidM.horses[u.id]=m;scene.add(m);}
   const v=Math.hypot(u.vx,u.vy),a=v>1?Math.atan2(u.vy,u.vx):u.face;m.position.set(u.x,0,u.y);m.rotation.y=-a;const ph=now/1000*(4+v*0.35)+u.id;m.userData.legs.forEach((lg,i)=>{lg.rotation.z=v>2?Math.sin(ph+(i%2?Math.PI:0)+(i>1?0.6:0))*0.7:0;});m.userData.body.position.y=4.4+(v>2?Math.abs(Math.sin(ph))*0.5:0);}
  if(u.ram&&up(u)){alive.add('r'+u.id);let m=raidM.rams[u.id];if(!m){m=mkRam();raidM.rams[u.id]=m;scene.add(m);}m.position.set(u.x,0,u.y);m.rotation.y=-u.face;m.userData.log.position.x=u.swing>0?Math.sin((1-u.swing/0.45)*Math.PI)*2.2:0;m.userData.mark=u.flash>0;}}
 for(const k in raidM.horses)if(!alive.has('h'+k)){const m=raidM.horses[k];scene.remove(m);delete raidM.horses[k];for(let i=0;i<8;i++)parts.push({x:m.position.x,y:m.position.z,h:2,vx:R(-15,15),vy:R(-15,15),vh:R(5,15),life:0.6,c:0xa89070});}
 for(const k in raidM.rams)if(!alive.has('r'+k)){const m=raidM.rams[k];scene.remove(m);delete raidM.rams[k];for(let i=0;i<20;i++)parts.push({x:m.position.x+R(-5,5),y:m.position.z+R(-3,3),h:R(1,5),vx:R(-20,20),vy:R(-20,20),vh:R(10,30),life:1,c:pk([0x6a4a2a,0x8a6a44])});}}
function mkWell(){const g=new T.Group(),st=TM.stone||new T.MeshLambertMaterial({color:0x8a8478});const ring=new T.Mesh(new T.CylinderGeometry(3,3.4,2.6,10),st);ring.position.y=1.3;g.add(ring);
 const wat=new T.Mesh(new T.CircleGeometry(2.4,10).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x2a4050}));wat.position.y=2.62;g.add(wat);
 for(const s of [-1,1]){const p=new T.Mesh(new T.BoxGeometry(0.5,6,0.5),TM.plank);p.position.set(s*2.8,3,0);g.add(p);}
 const rf=new T.Mesh(new T.ConeGeometry(4.4,2.4,4),TM.thatch);rf.rotation.y=Math.PI/4;rf.position.y=7;g.add(rf);const bk=new T.Mesh(new T.CylinderGeometry(0.7,0.6,1,6),TM.plank);bk.position.set(1.6,3.6,0);g.add(bk);return g;}
function wellFor(u,f){let best=WELL,bd=Math.hypot(u.x-WELL.x,u.y-WELL.y)+Math.hypot(WELL.x-f.x,WELL.y-f.y);for(const s of S)if(s.k==='well'&&done(s)){const d=Math.hypot(u.x-s.x,u.y-s.y)+Math.hypot(s.x-f.x,s.y-f.y);if(d<bd){bd=d;best=s;}}return best;}
function mkHorse(col){const g=new T.Group(),m=new T.MeshLambertMaterial({color:col,flatShading:true}),dk=new T.MeshLambertMaterial({color:0x1e1610,flatShading:true});
 const body=new T.Group();g.add(body);body.position.y=4.4;const torso=new T.Mesh(new T.BoxGeometry(7,2.8,2.4),m);body.add(torso);
 const neck=new T.Mesh(new T.BoxGeometry(1.6,3.4,1.4),m);neck.position.set(3.6,1.6,0);neck.rotation.z=-0.55;body.add(neck);const head=new T.Mesh(new T.BoxGeometry(2.6,1.2,1.2),m);head.position.set(4.9,2.9,0);head.rotation.z=-0.35;body.add(head);
 const mane=new T.Mesh(new T.BoxGeometry(0.5,3,0.6),dk);mane.position.set(3.2,2.2,0);mane.rotation.z=-0.55;body.add(mane);const tail=new T.Mesh(new T.BoxGeometry(0.6,2.8,0.6),dk);tail.position.set(-3.8,-0.4,0);tail.rotation.z=0.4;body.add(tail);
 const saddle=new T.Mesh(new T.BoxGeometry(2.2,0.5,2.6),new T.MeshLambertMaterial({color:0x7a2a1e}));saddle.position.set(-0.3,1.5,0);body.add(saddle);
 const legs=[];for(const [x,z] of [[2.6,0.8],[2.6,-0.8],[-2.6,0.8],[-2.6,-0.8]]){const piv=new T.Group();piv.position.set(x,3.2,z);const lg=new T.Mesh(new T.BoxGeometry(0.7,3.4,0.7),m);lg.position.y=-1.7;piv.add(lg);g.add(piv);legs.push(piv);}
 g.userData={legs,body};return g;}
function mkRam(){const g=new T.Group(),wood=TM.plank,roof=TM.thatch;const log=new T.Mesh(new T.CylinderGeometry(1,1.2,13,8),TM.bark||wood);log.rotation.z=Math.PI/2;log.position.y=2.6;const lg=new T.Group();lg.add(log);
 const cap=new T.Mesh(new T.CylinderGeometry(1.35,1.35,1.2,8),new T.MeshLambertMaterial({color:0x3a3a40,flatShading:true}));cap.rotation.z=Math.PI/2;cap.position.set(6.6,2.6,0);lg.add(cap);g.add(lg);
 for(const s of [-1,1]){const p=new T.Mesh(new T.BoxGeometry(10,0.4,4.6),roof);p.position.set(-0.5,6.2,s*1.9);p.rotation.x=s*0.62;g.add(p);for(const x of [-4.5,3.5]){const post=new T.Mesh(new T.BoxGeometry(0.5,6,0.5),wood);post.position.set(x,3,s*3);g.add(post);}}
 for(const x of [-3.5,2.5])for(const s of [-1,1]){const w=new T.Mesh(new T.CylinderGeometry(1.1,1.1,0.5,8),wood);w.rotation.x=Math.PI/2;w.position.set(x,1.1,s*3.3);g.add(w);}
 g.userData={log:lg};return g;}
/* ---------- dread: fear at nightfall, steadying, rallying ---------- */
const brk=p=>hasM(p,'jumpy')?35:18,fearless=p=>p.kind!=='vil'||hasP(p,'nerve')||hasM(p,'unbreakable');
function courageOf(p){const sq=sqOf(p),bs=sq?bondsIn(p,sq):[];return cl(morale*0.5+35+(p.mood||0)-(p.stress||0)*0.2+bs.reduce((v,b)=>v+(b.k==='rival'?-6:4),0),15,100);}
function dreadList(){return adults().filter(p=>p.kind==='vil'&&!p.wounded&&p.sitOut!==dayNo&&!fearless(p)&&courageOf(p)<brk(p)+8);}
let dreadT=0,dreadN=0,dreadDayN=0;
function dreadDay(dt){dreadT-=dt;if(dreadT>0)return;dreadT=6;const L=dreadList();dreadN=L.length;if(L.length>=3&&dreadDayN!==dayNo){dreadDayN=dayNo;say(`${L.length} people are frightened about tonight and may run when the drums start. Hover the warning at the top to see what helps.`,'d');}if(L.length&&Math.random()<0.5){const p=pk(L);if(!p.talking&&!p.hidden)chat(p,pk(['I keep hearing drums.','I won\'t sleep tonight.','What if they come over the wall?','My hands keep shaking.','I can\'t do another night.','Did you hear something?']),2.6);}}
function dreadCheck(){const pan=U.filter(p=>!fearless(p)&&p.morale<brk(p));if(!pan.length)return;const ran=[],held=[];
 for(const p of pan){const sq=sqOf(p),anchor=U.find(o=>o!==p&&o.kind==='vil'&&!pan.includes(o)&&o.morale>=brk(o)+10&&p.rel&&['spouse','sibling','friend'].includes(p.rel[o.name])&&(sq&&sqOf(o)===sq||Math.hypot(o.x-p.x,o.y-p.y)<30));
  if(anchor&&Math.random()<(p.rel[anchor.name]==='friend'?0.55:0.75)){p.morale=brk(p)+12;held.push([p,anchor]);anchor.nightSteadies=(anchor.nightSteadies||0)+1;}else ran.push(p);}
 for(const p of ran){p.st='rout';p.routed=true;p.panicked=true;addStress(p,8);p.morale=Math.min(p.morale,10);}
 const nm=L=>L.length<=3?L.map(p=>p.name).join(L.length===2?' and ':', '):`${L.slice(0,3).map(p=>p.name).join(', ')} and ${L.length-3} more`;
 setTimeout(()=>{for(const p of ran.slice(0,6))bark(p,pk(['I can\'t! I can\'t!','No, no, no...','They\'re coming!','Run!','I\'m sorry!']),2.4);
  held.slice(0,4).forEach(([p,a],i)=>setTimeout(()=>{bark(a,pk([`${p.name}! Stay with me.`,`Hold my arm, ${p.name}.`,`Look at me, ${p.name}. We stay.`]),2.4);setTimeout(()=>bark(p,pk(['...alright. Alright.','Don\'t let go.','I\'m here. I\'m here.']),2.2),900);},400+i*500));},600);
 if(ran.length)setTimeout(()=>{SND.ctx&&sfx.taikoRoll();},900);if(ran.length)setTimeout(()=>banner(ran.length>=6?'Panic as the drums start!':'Some lose their nerve'),1400);
 if(ran.length)say(`As the drums start, ${nm(ran)} ${ran.length===1?'panics and runs':'panic and run'}. The warriors can rally them (R when you control one).`,'d');
 for(const [p,a] of held.slice(0,3))say(`${a.name} keeps ${p.name} from running.`,'g');if(held.length>3)say(`${held.length-3} more are held steady by friends and family.`,'g');}
const RALLY={Akane:['...','Back.','*She points at the wall. They go.*'],Ren:['Come on! We are going to be legends!','If I can do it, you can do it!','Do not make me look bad!'],Bunta:['BACK TO THE WALL! NOW!','Where do you think you\'re going?! TURN AROUND!','You run, I\'ll carry you back!'],Tetsu:['Breathe. Then turn around.','Stop. Look at me. Back to your place.','Fear is fine. Running is not.'],_:['With me! Back to your places!','We hold together or not at all!','Turn around! They need you!']};
function rally(w,manual){if(!up(w)||w.st!=='ok'||(w.rallyCd||0)>0)return false;const R2=manual?30:22,near2=U.filter(o=>o.team===0&&o.st==='rout'&&o.kind==='vil'&&Math.hypot(o.x-w.x,o.y-w.y)<R2);if(!near2.length||(!manual&&near2.length<2&&!near2.some(o=>o.panicked)))return false;
 w.rallyCd=manual?7:9;bark(w,pk(RALLY[w.name]||RALLY._),2.4);sfx.shout(w,voicePitch(w));sfx.drum(w);let back=0;for(const o of near2){o.morale+=22+cl(getAff(w,o)/10,-6,8)+(w.name==='Bunta'&&['hothead','strong'].includes(o.quirk)?8:0);if(o.morale>34){o.st='ok';back++;o.panicked=false;note(o,`Ran when the panic hit, and ${w.name} shouted them back.`);if(Math.random()<0.4)bark(o,pk(['Yes... yes!','Sorry! Going!','Alright!']),1.6);}}
 for(let i=0;i<14;i++){const a=i/14*6.28;parts.push({x:w.x+Math.cos(a)*3,y:w.y+Math.sin(a)*3,h:6,vx:Math.cos(a)*26,vy:Math.sin(a)*26,vh:0,life:0.5,c:0xf0d890,g:-1});}
 if(back)say(`${w.name} rallies ${back===1?near2[0].name:back+' of them'} back to the line.`,'g');w.rallies=(w.rallies||0)+back;return true;}
function rallyStep(dt){for(const w of U){if(w.kind!=='war'||!up(w))continue;w.rallyCd=Math.max(0,(w.rallyCd||0)-dt);if(w!==ctl)rally(w,false);}}
/* ---------- Akane and Ren: arrivals ---------- */
let ARR={};
const WARC=n=>({Tetsu:TETSU,Bunta:BUNTA,Akane:AKANE,Ren:REN})[n];
function joinWarrior(name){if(people.some(p=>p.name===name&&p.kind==='war'))return null;const clash=people.find(p=>p.name===name);if(clash){const nn=VNAMES.find(n=>!people.some(o=>o.name===n)&&!fallen.some(o=>o.name===n)&&!['Tetsu','Bunta','Akane','Ren'].includes(n))||name+'-ko';for(const o of people)if(o.rel&&o.rel[name]){o.rel[nn]=o.rel[name];delete o.rel[name];if(o.why&&o.why[name]){o.why[nn]=o.why[name];delete o.why[name];}if(o.aff&&o.aff[name]!=null){o.aff[nn]=o.aff[name];delete o.aff[name];}}clash.name=nn;}const r=ROADS.find(r=>r.k==='W')||ROADS[0];const p=mkPerson({name,kind:'war',C:WARC(name),x:r.x!=null?L(r.x,SQ.x,0.7):SQ.x-60,y:r.y!=null?L(r.y,SQ.y,0.7):SQ.y});p.pers=PERSN(p);setStats&&setStats(p);bakeDirty=true;rebake();updUI();return p;}
function arrivals(){if(!ARR.akane&&dayNo>=3&&ARR.lastWon){ARR.akane=1;setTimeout(()=>{const pv=mkVillager('Akane','stubborn',160);
  showModal('A stranger at the well',`<div class="pc"><div><p>When the village wakes, there is a woman sitting on the edge of the well with a long sword across her knees. Nobody saw her arrive.</p><p>Hisa brings her tea. She drinks it. Tetsu asks where she came from. She points at the treeline, where she watched last night's fight.</p><p><i>"You held."</i></p><p class="ddinfo">That is all she says. It seems to mean she is staying.</p></div></div>`,[{l:'Welcome her',fn:()=>{const p=joinWarrior('Akane');if(p){say('Akane joins the village. Her special is Arrow storm.','g');bark(p,'...',2);}}}]);},1400);}
 if(!ARR.ren&&dayNo>=5&&ARR.lastWon&&ARR.akane){setTimeout(()=>renCard(),1600);}}
function renCard(){if(ARR.ren)return;const tries=ARR.renAsk||0;
 showModal(tries?'Ren is back':'A hungry swordsman',`<p>${tries?'The young swordsman from yesterday is back on the west road. He looks thinner. He bows to the gate anyway.':'A young man with a headband and a very clean sword walks up the west road, stops at the gate and bows deeply to it.'}</p><p><i>"I am Ren! I have come to become a great swordsman by defending your village! Also, is there any rice? I have not eaten in two days."</i></p><p>Bunta laughs so hard he has to sit down. Tetsu says nothing, which from Tetsu is a kind of yes.</p><p class="ddinfo">Feeding him costs 10 rice. ${rice<10?'You do not have 10 rice right now.':''}</p>`,
 [{l:rice>=10?'Feed him (10 rice)':'Not enough rice',fn:()=>{if(rice<10){ARR.renAsk=tries+1;say('There is not enough rice to feed Ren. He says he will come back tomorrow.','d');return;}rice-=10;ARR.ren=1;const p=joinWarrior('Ren');if(p){say('Ren eats three bowls, bows to the cook, and joins the village. His special is Whirlwind.','g');bark(p,'I will not let you down!',2.6);}}},
  {l:'Send him away',fn:()=>{ARR.renAsk=tries+1;say(tries?'Ren trudges off again. You suspect he will be back.':'Ren bows, says he understands, and says he will come back tomorrow.');}}]);}
/* ---------- story: the warlord (from the 2D game) ---------- */
const FINAL=15,isBossN=n=>n===7||n===FINAL;
const WLN=['Gōzan','Kurogane','Oniwaka','Daidōji','Akamatsu','Raijū','Hagane','Benkichi','Moromasa','Tadamune'];
const WLE=['the Bottomless','Butcher of Three Valleys','the Iron Belly','the Unwashed','the Very Tall','Kicker of Dogs','Lord of Ten Thousand Chickens','the Unpleasant'];
const WLREL=['brother','cousin','mother','old sword teacher','much angrier twin'];
const INSULTS=[{say:'Your horse is clearly the brains of this outfit.',back:'MY HORSE IS AN IDIOT! ...AND SO ARE YOU!'},{say:'We have seen scarier radishes.',back:'RADISH?! I WILL MAKE PICKLES OF YOU ALL!'},{say:'Go home. Your mother is calling you in for dinner.',back:'LEAVE MY MOTHER OUT OF THIS!'},{say:'Nice helmet. Did you lose a bet?',back:'THIS HELMET WAS MY FATHER\'S!'},{say:'Come closer. We can\'t smell you properly from here.',back:'I BATHED THIS YEAR!'},{say:'Is that your face, or did your horse sit on you?',back:'MY FACE IS FAMOUS IN FOUR PROVINCES!'},{say:'We would surrender, but we are too busy laughing.',back:'STOP LAUGHING! STOP IT AT ONCE!'}];
const WLTALK=[{r:'gossiped about {W}',l:[[0,'I heard {W} eats babies.'],[1,'Babies?'],[0,'With rice. That\'s why he wants ours.']]},{r:'gossiped about {W}',l:[[0,'They say {W} has never lost a fight.'],[1,'He\'s never been IN one. He sends his men.'],[0,'...That\'s quite clever, actually.']]},{r:'gossiped about {W}',l:[[0,'{W} once killed a bear with his face.'],[1,'With his FACE?'],[0,'Have you seen his face?']]},{r:'made plans about {W}',l:[[0,'If {W} comes, I\'m hiding in the latrine.'],[1,'Everyone is hiding in the latrine.'],[0,'That explains the queue.']]},{r:'gossiped about {W}',l:[[0,'My cousin says {W} has a pet tiger.'],[1,'Your cousin said the moon was a rice cake.'],[0,'It might be!']]},{r:'gossiped about {W}',l:[[0,'{W} gets taller every time someone tells the story.'],[1,'Last week he was normal sized.'],[0,'Now he\'s nine feet tall.']]},{r:'worried about {W}',l:[[0,'Do you think {W} will really come himself?'],[1,'On the seventh night. Everyone says so.'],[0,'I\'m going to need a bigger latrine.']]}];
const WLTALK_I=[{r:'laughed about the insult',l:[[0,'Did you hear what we told {W}? "{I}"'],[1,'Hahaha! We did not!'],[0,'We did! Even his horse laughed!']]},{r:'worried about the insult',l:[[0,'Maybe we shouldn\'t have said "{I}" to {W}.'],[1,'Too late now.'],[0,'He looked VERY upset.']]}];
const WLTALK_S=[{r:'grumbled about the surrender',l:[[0,'We gave {W} everything and they STILL came.'],[1,'He did say they would.'],[0,'I thought he was joking!']]}];
const BOSSB=['I AM {W}! KNEEL!','MY HORSE HAS KILLED BETTER MEN THAN YOU!','IS THIS YOUR BEST? PATHETIC!','I WILL WEAR YOUR HEADMAN AS A HAT!','BRING ME THEIR RICE! AND THEIR PICKLES!','WHO DARES?!'];
let WL=null;
function newWarlord(prev){const nm=pk(WLN.filter(n=>!prev||n!==prev.name));WL={name:nm,epi:pk(WLE.filter(e=>!prev||e!==prev.epi)),insult:null,surrendered:false,dead:false,rel:prev?pk(WLREL):null,prev:prev?prev.name:null,slain:prev?(prev.slain||[]).concat(prev.dead?[prev.name]:[]):[],heard:prev?prev.heard:false,cap:pk(CAPTAINS).k};}
const wlFill=t=>t.replace(/\{W\}/g,WL?WL.name:'the warlord').replace(/\{I\}/g,WL&&WL.insult?WL.insult.say:'');
const wlScript=sc=>({r:wlFill(sc.r||''),l:sc.l.map(([w,t])=>[w,wlFill(t)])});
function wlGossip(){const pool=WL.insult?WLTALK.concat(WLTALK_I):WL.surrendered?WLTALK.concat(WLTALK_S):WLTALK;return wlScript(pk(pool));}
const nextBoss=()=>dayNo<=7?7:FINAL;
function wlBar(){if(!WL||!WL.heard)return '';const k=nextBoss()-dayNo;return ` · <b title="${WL.name} ${WL.epi}">${WL.dead?'':''}${k===0?`${WL.name} comes tonight`:`${WL.name} comes in ${k} night${k>1?'s':''}`}</b>${dayNo===FINAL?' · <b style="color:#e86050">the last siege</b>':''}`;}
/* the herald: day 2 */
function herald(){WL.heard=true;const T=people.find(p=>p.name==='Tetsu'&&p.st!=='dead')||warriors()[0];
 showModal(`${WL.name} ${WL.epi}`,`<p>A warlord on a black horse rides up to the west gate, with twenty men behind him, and shouts.</p><p class="quote"><i>"HALT, PEASANTS! I am ${WL.name}, ${WL.epi}! Your rice is MY rice. Your bamboo is MY bamboo. Your chickens... are ALSO my chickens! Give me everything and perhaps I only burn HALF your village."</i></p><p class="dim">If you give in, you start the day with nothing. His men will still come tonight, though fewer of them. If you refuse, he will be furious, and the village will cheer.</p>`,
 [{l:'Defy him',fn:()=>setTimeout(()=>{const opts=INSULTS.slice().sort(()=>Math.random()-0.5).slice(0,3);showModal('Choose your words',`<p>${T?T.name:'Tetsu'} clears his throat. What should he shout over the gate?</p>`,opts.map(o=>({l:`"${o.say}"`,fn:()=>{WL.insult=o;morale=Math.min(100,morale+10);
   setTimeout(()=>showModal(`${WL.name} is not amused`,`<p><b>${T?T.name:'Tetsu'}:</b> "${o.say}"</p><p>...</p><p><b>${WL.name}:</b> <i>"WHAT?! ${o.back} TONIGHT MY MEN WILL BURN THIS DUNG HEAP TO THE GROUND! AND ON THE SEVENTH NIGHT, I COME FOR YOU MYSELF!"</i></p><p class="ddinfo">The villagers cheer from behind the gate. Morale +10.</p>`,[{l:'Let him come'}]),250);}})));},250)},
  {l:'Give him everything',fn:()=>{WL.surrendered=true;rice=0;bamboo=0;morale=Math.max(0,morale-10);for(const k in scout.split)scout.split[k]=Math.ceil(scout.split[k]*0.75);scout.total=Object.values(scout.split).reduce((a,b)=>a+b,0);
   setTimeout(()=>showModal('The carts roll out',`<p><b>${WL.name}:</b> <i>"HA! Sensible peasants! My men will still come tonight, of course. For the exercise! And on the seventh night, I come myself. For dessert!"</i></p><p class="ddinfo">You have nothing left. Get people farming and cutting bamboo, fast. Morale −10.</p>`,[{l:'...'}]),250);}}]);}
/* scouts probe the weakest side */
function wlProbe(){if(dayNo<3)return;const dirs=Object.keys(scout.split);const w={};for(const r of ROADS){const a=Math.atan2(r.y-SQ.y,r.x-SQ.x);let hp=0;for(const s of S)if(isLine(s)&&blocks(s)&&done(s)){const mx=(s.x1+s.x2)/2,my=(s.y1+s.y2)/2;let d=Math.atan2(my-SQ.y,mx-SQ.x)-a;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<0.55)hp+=s.hp;}w[r.k]=hp;}
 const weakest=Object.keys(w).sort((a,b)=>w[a]-w[b])[0];if(!weakest||dirs[0]===weakest||Math.random()<0.3)return;const tot=scout.total,second=dirs.find(d=>d!==weakest)||dirs[0];scout.split={[weakest]:Math.round(tot*0.65)};if(second!==weakest)scout.split[second]=tot-scout.split[weakest];scout.probe=weakest;
 const rn=ROADS.find(r=>r.k===weakest).n;say(`Lookouts saw ${WL?WL.name+'\'s':'bandit'} scouts creeping along the ${rn} side last night. The main attack will come from the ${rn}.`,'d');}
/* dawn notes */
function wlNote(fell,breached){if(!WL||!WL.heard||WL.dead&&!WL.rel)return '';const k=nextBoss()-dayNo;const L=[];
 if(fell.length>=4)L.push(`Only ${fell.length} dead? My men are getting lazy.`);else if(!fell.length)L.push('Lucky. Luck runs out.','Not one dead? Then you will not mind if I send more.');else L.push(`${fell.length===1?'One':fell.length} of yours for every ten of mine. I have more than ten.`);
 if(breached)L.push('Your fence has a hole in it. I noticed.');if(WL.insult)L.push(`I have not forgotten what you said about ${pk(['my horse','my face','my mother','my helmet','my smell'])}.`);if(k>0&&k<=3)L.push(`${k} more night${k>1?'s':''}. Then I come myself.`);
 return `<p class="ddinfo">An arrow thuds into the gatepost with a note tied to it: <i>"${pk(L)}" ${WL.name}</i></p>`;}
/* chapters */
function chapter(){const alive=people.filter(p=>p.st!=='dead'),war=warriors().filter(p=>p.st!=='dead'),top=alive.filter(p=>p.kind==='vil').sort((a,b)=>(b.kills||0)-(a.kills||0))[0],fn=fallen.length;
 const T={6:['Chapter II · Summer',`Summer comes in hot and green. ${fn?`There are ${fn} names on the stone already.`:'The stone is still blank, which nobody quite believes.'} ${top&&top.kills?`${top.name} has felled more bandits than anyone in the village, and will not talk about it.`:''} The children have started playing "bandits and samurai". Nobody wants to be the bandits.`],
  11:['Chapter III · Autumn',`The rice is nearly ready to harvest, and so is ${WL.name}. Harvest is what he wants: if he takes it, the village starves through winter. ${war.length>2?`${war.map(w=>w.name).join(', ')} sit up late by the fire, saying very little.`:'The warriors sit up late by the fire.'} Somebody has started carving a second stone, in case the first runs out of room.`],
  [FINAL]:['Chapter IV · The last night before the snows',`${WL.name} has called in every band in the hills. Every captain you have faced is with him tonight: Oni-Kuma's rams, Kagerō's fire, Hayate's riders, Mukade's ladders. After tonight the passes close with snow, and whoever holds this valley holds it until spring.<br><br>${alive.length} people are left to hold it. ${fn} are on the stone.`]}[dayNo];
 if(!T)return;setTimeout(()=>showModal(T[0],`<p>${T[1]}</p>`,[{l:dayNo===FINAL?'Then we hold':'Continue'}]),1900);}
/* boss */
function wlSpawnQueue(){if(!isBossN(dayNo)||!WL||WL.dead)return;const road=ROADS.find(r=>r.k===Object.keys(scout.split)[0]);q.push({t:dayNo===FINAL?40:28,road,type:'boss'});q.sort((a,b)=>a.t-b.t);}
function wlBoss(u){Object.assign(u,{boss:true,rider:true,circ:0,charge:true,hp:(120+12*dayNo)*1.6,atk:6,r:4.4,mass:7,brute:true,morale:999,speed:24,range:0,reach:6,sc:1.4,hcol:0x1a1418,cryT:4,name:WL.name});u.max=u.hp;if(BV.boss)u.row=BV.boss[0];
 banner(`${WL.name} has come!`);sfx.gong();setTimeout(()=>sfx.neigh(u),600);say(`${WL.name} ${WL.epi} rides out of the trees at the head of his men.`,'d');setTimeout(()=>bark(u,WL.insult?WL.insult.back:pk(['I AM '+WL.name.toUpperCase()+'! I HAVE COME FOR MY RICE!','DID YOU MISS ME?!','KNEEL, PEASANTS!']),3),400);
 const d=U.find(o=>o.team===0&&up(o)&&o.kind==='vil');if(d)setTimeout(()=>bark(d,pk([`IT'S ${WL.name.toUpperCase()}!`,`${WL.name} is HERE! Hold the line!`,'Oh no. He IS nine feet tall.']),2.6),2400);}
function wlBossStep(u,dt){u.cryT-=dt;if(u.cryT<=0){u.cryT=R(10,15);bark(u,wlFill(pk(BOSSB)),2.6);shake=Math.max(shake,0.3);for(const o of U)if(o.team===0&&o.st==='ok'&&o.kind==='vil'&&Math.hypot(o.x-u.x,o.y-u.y)<45&&!fearless(o))o.morale-=12;}
 if(u.rider&&u.hp<u.max*0.5){sfx.neigh(u);u.rider=false;u.speed=18;u.atk*=1.3;u.angry=true;bark(u,pk(['YOU HURT MY HORSE! NOW I AM ANGRY!','FINE! I WILL DO IT MYSELF!','RUN, HORSE! SAVE YOURSELF!']),2.6);say(`${WL.name}'s horse bolts. He fights on foot now, and he is furious.`,'g');shake=0.6;}}
function wlBossDown(u,by){WL.dead=true;ARR.wlk={n:WL.name,by:by&&by.name,day:dayNo};sfx.gong();setTimeout(()=>sfx.fanfare(),1200);banner(`${WL.name} is dead!`);shake=1;say(`${WL.name} ${WL.epi} is dead${by&&by.name?`, cut down by ${by.name}`:''}. His men drop everything and run.`,'g');if(by&&by.name){note(by,`Killed the warlord ${WL.name} on night ${dayNo}.`);if(by.kind==='vil')addMark&&addMark(by,'brave',`killed the warlord ${WL.name}`);}
 bark(u,pk(['This... was not... the plan...','Tell my horse... I loved him...','Defeated... by FARMERS?!']),3);for(const b of U)if(b.team===1&&b!==u&&b.st==='ok')b.st='rout';q=[];morale=Math.min(100,morale+25);rice+=25;bamboo+=20;setTimeout(()=>say('You take his war chest: 25 rice and 20 bamboo.','g'),600);WL.killer=by&&by.name;}
function wlDawn(){if(!WL||!WL.dead||dayNo>=FINAL)return;const prev=WL;newWarlord(prev);WL.heard=true;
 setTimeout(()=>showModal(`${WL.name} ${WL.epi}`,`<p>Before the bodies are cold, a rider brings word from the hills. ${prev.name} had a ${WL.rel}: ${WL.name} ${WL.epi}, who has sworn to finish what ${prev.name} started.</p><p class="quote"><i>"You killed ${prev.name}. I am going to take this valley apart one fence post at a time. I will come on the last night before the snows."</i></p>`,[{l:'Of course he will'}]),1500);}
/* epitaphs and the memorial */
function epitaphOf(f){const L=[],k=f.kills||0,c=f.cause||{};const MK={haunted:'Saw too much on the walls. Then saw one more thing.',jumpy:'Jumped at every shadow. One of the shadows jumped back.',bitter:'Complained about everything. Has, at last, stopped.',brave:'Was very brave. It turns out that is not the same as invincible.',steady:'Steady hands, steady nerves.',unbreakable:'Could not be broken. Could, unfortunately, be stabbed.',kind:'Nursed half the village back to health. Nobody was quick enough to return the favour.'};
 for(const m of f.marks||[]){const key=m.k||m;if(MK[key])L.push(MK[key]);}if(f.quirk==='glutton')L.push('Was always first to the rice pot. Is now first here.');if(f.quirk==='coward')L.push('Was frightened every single night, and came anyway.');if(f.quirk==='sings')L.push('Sang when scared. Sang a great deal.');if(f.quirk==='stubborn')L.push('Refused to leave the wall. Kept refusing.');if(f.quirk==='lucky')L.push('Was lucky right up until the end.');
 if(k>=8)L.push(`Took ${k} of them along.`);else if(k>=3)L.push(`Felled ${k} bandits. Would want you to know.`);if(/fever/.test(c.where||''))L.push('Survived the bandits. Not the fever.');if(f.kind==='war')L.push(pk(['Came to save a village that was not theirs.','Was paid in rice. Was worth more.']));
 const sp=f.rel&&Object.keys(f.rel).find(n=>f.rel[n]==='spouse');if(sp)L.push(`${sp} still sets out two bowls.`);if(!L.length)L.push(pk(['Held the line.','Was there when it mattered.','Did their share, and then some.','Is missed.']));return pk(L);}
function memorial(won){MEMO=true;if(won)sfx.gong();const by={};for(const f of fallen){const n=f.cause&&f.cause.night||0;(by[n]=by[n]||[]).push(f);}const alive=people.filter(p=>p.st!=='dead'&&p.kind!=='kid').length,kids=people.filter(p=>p.st!=='dead'&&p.kind==='kid').length;
 const nights=Object.keys(by).sort((a,b)=>a-b).map(n=>`<div style="margin:8px 0 2px;color:#a89070;font-size:12px;letter-spacing:.15em">NIGHT ${n}</div>${by[n].map(f=>`<div style="margin:2px 0"><b>${f.name}</b> <span class="dim" style="font-size:12px">${f.cause.where||''}</span><br><i style="font-size:12.5px;color:#8a7a68">${epitaphOf(f)}</i></div>`).join('')}`).join('');
 const wfate=['Tetsu','Bunta','Akane','Ren'].map(n=>{const p=people.find(o=>o.name===n&&o.kind==='war');if(!p)return null;return p.st==='dead'?`${n} is on the stone.`:{Tetsu:'Tetsu sharpens his sword one more time and walks off down the east road without saying goodbye. He leaves his good bowl behind, on purpose.',Bunta:'Bunta stays for the harvest festival, wins the eating contest, loses the wrestling, and leaves complaining about both.',Akane:'Akane is gone one morning. There is a neat row of arrows left by the well, one for each name on the stone.',Ren:'Ren asks if he can stay and teach the children the sword. Nobody says no. He bows to everyone.'}[n];}).filter(Boolean);
 const slain=(WL&&(WL.slain||[]).concat(WL.dead?[WL.name]:[]))||[];
 showModal(won?'Names in Stone':'The village has fallen',`<p>${won?`The snow comes that night, thick and quiet, and closes the passes. ${WL&&WL.dead?`${WL.name} is dead.`:`${WL?WL.name:'The warlord'} goes back into the hills with what is left of his men, and does not come down again.`} The village has held.`:`The bandits took the square on night ${dayNo}. ${people.filter(p=>p.st!=='dead').length} people fled into the hills.`}</p>
  ${(ARR.tps||[]).length?'<p>'+ARR.tps.map(t=>`Night ${t.n}: they broke in on the ${t.where||'wall'} side, and we threw them back.`).join('<br>')+'</p>':''}<p>${alive} villagers ${won?'see the spring':'escaped'}${kids?`, and ${kids} children`:''}.${slain.length?` Warlords killed: ${slain.join(', ')}.`:''}</p>${won?`<p>${wfate.join(' ')}</p>`:''}
  <div style="border:1px solid #6a5a48;background:#2a2622;padding:10px 14px;margin-top:10px;max-height:46vh;overflow:auto;border-radius:3px"><div style="text-align:center;font:600 18px 'Shippori Mincho',serif;letter-spacing:.2em;color:#d8c8a8">${fallen.length} NAMES IN STONE</div>${nights||'<p style="text-align:center">The stone is blank.</p>'}</div>`,
  [{l:'Begin a new village',fn:()=>{try{localStorage.removeItem('nis_save')}catch(e){};newVillage();}},{l:'Close'}]);}
function warlordC(){const C=banditC('n');Object.assign(C,{boss:true,type:'warlord',big:true,leg:13,torso:10.5,wid:1.4,head:1.1,arm:4.8,weapon:'sword',blade:19,bladeW:0.9,bareArms:false,openChest:false,hair:'none',col:Object.assign({},C.col,{top:'#8a1e18',topD:'#5e1410',bot:'#2a2228',botD:'#1c161a',sash:'#d0a040',sashD:'#a07a28',accent:'#d0a040',collar:'#3a1010',blade:'#e8eef4',hilt:'#2a1a1a',guard:'#d0a040',foot:'#2a2228',footD:'#1c161a'})});C.ropes=[];return C;}
function bossPal(u){if(!u.pal)return;u.pal[34]=[34,30,38];u.pal[35]=[20,18,24];u.pal[36]=[10,8,12];u.pal[37]=[160,30,30];}
let nightBreach=false,MQ=[],sqT=-1,SQI=[],SQR={};
function storyDay(){if(!WL)newWarlord(null);if(dayNo===2&&!WL.heard)setTimeout(heraldCine,1600);if(dayNo===7&&!WL.dead&&WL.heard)setTimeout(()=>showModal('The seventh night',`<p>${WL.name} said he would come himself tonight, and nobody in the village doubts it. ${WL.insult?`Several people have stopped finding "${WL.insult.say}" quite so funny.`:''}</p><p class="ddinfo">He rides a big black horse. Spikes, pits and a spear wall will stop a horse; once he is down to half strength the horse bolts and he fights on foot, angrier. Kill him and his men run.</p>`,[{l:'Let him come'}]),1900);chapter();}
/* ---------- sound: all synthesised, no files (engine from the 2D game, positioned for 3D) ---------- */
const SNDSET=(()=>{try{return Object.assign({sound:true,music:true},JSON.parse(localStorage.getItem('nis_snd')||'{}'));}catch(e){return {sound:true,music:true};}})();
const SND={ctx:null,out:null,fx:null,mus:null,amb:null,noise:null,last:{},musT:0,rainG:null,windG:null};
function audioInit(){if(SND.ctx){if(SND.ctx.state==='suspended')SND.ctx.resume();return;}
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=new A();SND.ctx=c;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(c.destination);
  SND.out=c.createGain();SND.out.connect(comp);SND.fx=c.createGain();SND.fx.connect(SND.out);SND.mus=c.createGain();SND.mus.connect(SND.out);SND.amb=c.createGain();SND.amb.connect(SND.out);
  const len=c.sampleRate;const b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;SND.noise=b;
  const ir=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);for(let ch=0;ch<2;ch++){const e=ir.getChannelData(ch);for(let i=0;i<e.length;i++)e[i]=(Math.random()*2-1)*Math.pow(1-i/e.length,3);}
  SND.rev=c.createConvolver();SND.rev.buffer=ir;SND.revG=c.createGain();SND.revG.gain.value=0.35;SND.rev.connect(SND.revG);SND.revG.connect(SND.out);
  // looping beds: rain and wind
  const bed=(type,f,q)=>{const s=c.createBufferSource();s.buffer=SND.noise;s.loop=true;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=c.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(SND.amb);s.start();return {g,fl};};
  SND.rainB=bed('lowpass',900,0.3);SND.windB=bed('bandpass',380,0.8);SND.fireB=bed('bandpass',2800,0.6);
  audioVol();setInterval(musicTick,120);}catch(e){SND.ctx=null;}}
function audioVol(){if(!SND.ctx)return;SND.fx.gain.value=SNDSET.sound?0.9:0;SND.amb.gain.value=SNDSET.sound?1:0;SND.mus.gain.value=SNDSET.music?0.3:0;SND.revG.gain.value=SNDSET.sound||SNDSET.music?0.35:0;}
function sndToggle(){if(SNDSET.sound&&SNDSET.music)SNDSET.music=false;else if(SNDSET.sound)SNDSET.sound=false;else{SNDSET.sound=SNDSET.music=true;}try{localStorage.setItem('nis_snd',JSON.stringify(SNDSET));}catch(e){}audioInit();audioVol();sndBtn();}
function sndBtn(){let b=$('sndBtn');if(!b){const top=$('top');if(!top)return;b=document.createElement('button');b.id='sndBtn';b.className='pb';b.style.cssText='margin-left:6px;padding:2px 8px;font-size:13px';b.onclick=e=>{e.stopPropagation();sndToggle();};top.appendChild(b);}
 b.textContent=SNDSET.sound&&SNDSET.music?'♪ Sound + music':SNDSET.sound?'♪ Sound only':'♪ Muted';b.title='Click to cycle: sound and music, sound only, muted. (M key)';}
addEventListener('pointerdown',audioInit);addEventListener('keydown',e=>{audioInit();if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))sndToggle();});
addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('.pb,.jb,button'))sfx.click();},true);
function okSnd(key,gap){const c=SND.ctx;if(!c||!SNDSET.sound)return false;const t=c.currentTime;if(SND.last[key]&&t-SND.last[key]<gap)return false;SND.last[key]=t;return true;}
function posOf(p){if(!p||p.x==null||typeof cam==='undefined')return {pan:0,vol:1};const dx=p.x-cam.tx,dz=p.y-cam.tz,cr=spriteMat.uniforms.camRight.value,D=cam.dist||200;
 const pan=cl((dx*cr.x+dz*cr.z)/(D*0.7),-0.85,0.85),dist=Math.hypot(dx,dz);return {pan,vol:Math.max(0.06,1-Math.max(0,dist-D*0.35)/(D*1.3))*cl(260/D,0.55,1.25)};}
function chain(vol,pan,dest,wet){const c=SND.ctx,g=c.createGain();g.gain.value=0;let n=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan||0;g.connect(p);n=p;}n.connect(dest||SND.fx);if(wet){const w=c.createGain();w.gain.value=wet;n.connect(w);w.connect(SND.rev);}return g;}
function env(g,t,a,peak,dec){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(Math.max(0.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);}
function tone(o){const c=SND.ctx;if(!c)return;const t=c.currentTime+(o.delay||0),P=posOf(o.x);if(P.vol<0.07&&o.x)return;const g=chain(0,P.pan,o.dest,o.wet);
 const os=c.createOscillator();os.type=o.type||'sine';os.frequency.setValueAtTime(o.f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(o.f2,t+(o.slide||o.dur));if(o.det)os.detune.value=o.det;
 let src=os;if(o.lp){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);src=f;}src.connect(g);env(g,t,o.a||0.005,(o.vol||0.3)*P.vol,o.dur);os.start(t);os.stop(t+(o.a||0.005)+o.dur+0.05);}
function noise(o){const c=SND.ctx;if(!c)return;const t=c.currentTime+(o.delay||0),P=posOf(o.x);if(P.vol<0.07&&o.x)return;const g=chain(0,P.pan,o.dest,o.wet);
 const src=c.createBufferSource();src.buffer=SND.noise;src.loop=true;const f=c.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.dur);f.Q.value=o.q||1;
 src.connect(f);f.connect(g);env(g,t,o.a||0.003,(o.vol||0.3)*P.vol,o.dur);src.start(t,Math.random()*0.5);src.stop(t+(o.a||0.003)+o.dur+0.05);}
const sfx={
 slash(x,big){if(!okSnd('slash',0.035))return;noise({x,f:3200,f2:700,q:1.2,dur:0.09,vol:0.22});tone({x,type:'triangle',f:big?1500:2300+Math.random()*900,f2:1200,dur:0.12,vol:0.07});tone({x,f:120,f2:60,dur:0.08,vol:0.25});},
 clang(x){if(!okSnd('clang',0.05))return;const f=2400+Math.random()*1200;tone({x,type:'square',f,dur:0.18,vol:0.05,lp:6000});tone({x,type:'sine',f:f*1.48,dur:0.25,vol:0.06});noise({x,f:5000,q:2,dur:0.04,vol:0.15});},
 whoosh(x){if(!okSnd('whoosh',0.08))return;noise({x,f:900,f2:2400,q:1.5,a:0.03,dur:0.12,vol:0.08});},
 thud(x,v=1){if(!okSnd('thud',0.06))return;tone({x,f:95,f2:45,dur:0.22,vol:0.45*v});noise({x,ft:'lowpass',f:500,dur:0.12,vol:0.3*v});},
 grunt(x,hi){if(!okSnd('grunt',0.12))return;const f=(hi?260:170)*(0.9+Math.random()*0.25);tone({x,type:'sawtooth',f,f2:f*0.65,dur:0.22,vol:0.12,lp:900,a:0.02});},
 death(x,def){if(!okSnd('death'+(def?'d':''),0.15))return;const f=(def?200:150)*(0.85+Math.random()*0.3);tone({x,type:'sawtooth',f:f*1.2,f2:f*0.5,dur:0.6,vol:0.13,lp:800,a:0.03,slide:0.55});sfx.thud(x,0.7);
  if(def&&okSnd('mourn',1.2)){tone({f:146.8,dur:2.6,vol:0.1,wet:0.6,delay:0.3});tone({f:220,dur:2.2,vol:0.05,wet:0.6,delay:0.3});}},
 twang(x){if(!okSnd('twang',0.05))return;tone({x,type:'triangle',f:190,f2:120,dur:0.16,vol:0.2});noise({x,f:2500,q:3,dur:0.03,vol:0.15});noise({x,f:800,f2:2000,q:1.5,a:0.02,dur:0.12,vol:0.05,delay:0.02});},
 bow(x){if(!okSnd('bow',0.06))return;tone({x,type:'triangle',f:330,f2:240,dur:0.1,vol:0.1});noise({x,f:1400,f2:3000,q:2,a:0.02,dur:0.18,vol:0.06});},
 thunk(x){if(!okSnd('thunk',0.05))return;tone({x,f:600,f2:300,dur:0.05,vol:0.12});noise({x,f:1800,q:2,dur:0.03,vol:0.1});},
 wood(x,v=1){if(!okSnd('wood',0.05))return;tone({x,type:'square',f:420+Math.random()*120,dur:0.05,vol:0.06*v,lp:1500});noise({x,f:900,q:3,dur:0.06,vol:0.18*v});},
 gateHit(x,v=1){if(!okSnd('gate',0.12))return;tone({x,f:70,f2:40,dur:0.35,vol:0.5*v});noise({x,ft:'lowpass',f:700,dur:0.25,vol:0.35*v});sfx.wood(x,0.8);},
 ram(x){tone({x,f:52,f2:30,dur:0.6,vol:0.7});noise({x,ft:'lowpass',f:500,dur:0.4,vol:0.5});for(let i=0;i<3;i++)tone({x,type:'square',f:180+Math.random()*200,dur:0.05,vol:0.05,delay:0.04+i*0.07,lp:1200});},
 crash(x){noise({x,ft:'lowpass',f:1400,f2:200,dur:1.2,vol:0.6});tone({x,f:55,f2:30,dur:0.9,vol:0.6});for(let i=0;i<5;i++)tone({x,type:'square',f:300+Math.random()*400,dur:0.05,vol:0.06,delay:0.05+i*0.09,lp:1500});},
 ladder(x){for(let i=0;i<2;i++)tone({x,type:'square',f:350,dur:0.04,vol:0.07,delay:i*0.12,lp:1400});},
 ladderFall(x){for(let i=0;i<4;i++)tone({x,type:'square',f:250+Math.random()*250,dur:0.05,vol:0.08,delay:0.1+i*0.07,lp:1400});sfx.thud(x,0.8);},
 drum(x){if(!okSnd('drum',0.2))return;tone({x,f:85,f2:48,dur:0.4,vol:0.55});noise({x,ft:'lowpass',f:300,dur:0.08,vol:0.3});},
 spike(x){if(!okSnd('spike',0.15))return;sfx.thunk(x);tone({x,type:'sawtooth',f:520,f2:300,dur:0.35,vol:0.1,lp:1600,a:0.01,delay:0.03});},
 fireStart(x){if(!okSnd('fst',0.3))return;noise({x,ft:'highpass',f:1500,a:0.15,dur:0.9,vol:0.22});tone({x,f:90,f2:60,dur:0.4,vol:0.15});},
 hiss(x){if(!okSnd('hiss',0.1))return;noise({x,ft:'highpass',f:3500,a:0.02,dur:0.7,vol:0.2});noise({x,f:600,f2:250,dur:0.25,vol:0.12});},
 crackle(x){if(!okSnd('crackle',0.03))return;noise({x,f:2500+Math.random()*3000,q:4,dur:0.012,vol:0.06+Math.random()*0.06});},
 levelUp(x){[0,2,4,7,9].forEach((n,i)=>tone({x,type:'triangle',f:587.33*Math.pow(2,[0,3,5,7,10][i]/12),dur:0.5,vol:0.1,delay:i*0.07,wet:0.4}));},
 gong(){tone({f:65,dur:5,vol:0.35,wet:0.8,a:0.01});tone({f:98.3,dur:4,vol:0.18,wet:0.8});tone({f:142,dur:3,vol:0.12,wet:0.8});tone({f:211,dur:2,vol:0.07,wet:0.8});noise({ft:'lowpass',f:400,dur:0.3,vol:0.3});},
 bell(){[0,0.4].forEach(dl=>{tone({f:523,dur:3.5,vol:0.13,wet:0.7,delay:dl});tone({f:1290,dur:2,vol:0.05,wet:0.7,delay:dl});tone({f:2093,dur:1.2,vol:0.03,wet:0.7,delay:dl});});},
 click(){if(!okSnd('click',0.04))return;tone({type:'square',f:1100,dur:0.025,vol:0.04,lp:3000});},
 block(x){if(!okSnd('block',0.05))return;tone({x,type:'sine',f:880,f2:700,dur:0.08,vol:0.14});noise({x,f:1500,q:4,dur:0.03,vol:0.08});},
 blip(x,pitch){if(!okSnd('blip',0.05))return;const n=3+Math.floor(Math.random()*3);for(let i=0;i<n;i++)tone({x,type:'square',f:pitch*(0.85+Math.random()*0.4),dur:0.04,vol:0.025,delay:i*0.07,lp:1800});},
 chop(x){if(!okSnd('chop',0.15))return;tone({x,type:'square',f:500+Math.random()*80,dur:0.04,vol:0.05,lp:1200});noise({x,f:1100,q:3,dur:0.05,vol:0.12});},
 dig(x){if(!okSnd('dig',0.15))return;noise({x,ft:'lowpass',f:700,dur:0.1,vol:0.16});},
 hammer(x){if(!okSnd('hammer',0.12))return;tone({x,type:'square',f:700+Math.random()*120,dur:0.03,vol:0.05,lp:2200});noise({x,f:1600,q:3,dur:0.03,vol:0.12});},
 anvil(x){if(!okSnd('anvil',0.25))return;const f=1800+Math.random()*300;tone({x,type:'sine',f,dur:0.5,vol:0.08});tone({x,type:'sine',f:f*2.76,dur:0.25,vol:0.03});noise({x,f:4000,q:3,dur:0.02,vol:0.1});},
 splash(x){if(!okSnd('splash',0.15))return;noise({x,f:1200,f2:400,q:0.8,dur:0.18,vol:0.12});},
 chirp(x){if(!okSnd('chirp',0.4))return;for(let i=0;i<3;i++)tone({x,f:R(3000,4200),f2:R(2400,3600),dur:0.06,vol:0.035,delay:i*0.09});},
 cricket(x){if(!okSnd('cricket',0.3))return;for(let i=0;i<4;i++)tone({x,f:4300,dur:0.03,vol:0.012,delay:i*0.045});},
 hoof(x){if(!okSnd('hoof'+(x&&x.id||''),0.09))return;tone({x,f:140,f2:70,dur:0.06,vol:0.12});noise({x,ft:'lowpass',f:600,dur:0.04,vol:0.08});},
 neigh(x){const t0=R(0,0.02);tone({x,type:'sawtooth',f:520,f2:900,dur:0.25,vol:0.08,lp:2200,a:0.03,delay:t0});tone({x,type:'sawtooth',f:900,f2:380,dur:0.7,vol:0.08,lp:2200,delay:t0+0.25,slide:0.7});},
 shout(x,f){if(!okSnd('shout',0.3))return;tone({x,type:'sawtooth',f:f||180,f2:(f||180)*1.3,dur:0.18,vol:0.12,lp:1400,a:0.02});tone({x,type:'sawtooth',f:(f||180)*1.3,f2:(f||180)*0.9,dur:0.4,vol:0.12,lp:1400,delay:0.18});},
 fanfare(){[0,4,7,12].forEach((n,i)=>tone({type:'triangle',f:392*Math.pow(2,n/12),dur:0.6,vol:0.1,delay:i*0.12,wet:0.4}));},
 taikoRoll(){for(let i=0;i<8;i++)tone({f:80,f2:45,dur:0.35,vol:0.2+i*0.04,delay:i*0.11});},
 windup(x,k){tone({x,type:'sawtooth',f:k==='Bunta'?60:k==='Akane'?300:k==='Ren'?220:120,f2:k==='Bunta'?40:k==='Akane'?600:k==='Ren'?500:240,dur:0.5,vol:0.08,lp:1200,a:0.3,wet:0.4});noise({x,f:400,f2:3000,q:1,a:0.4,dur:0.15,vol:0.08});},
};
const voicePitch=u=>!u?220:u.kind==='kid'?560:u.boss?110:u.brute||u.name==='Bunta'?150:u.name==='Akane'?300:u.name==='Ren'?260:u.team===1?170:200+((u.name||'').length*37)%130;
/* music: miyako-bushi phrases by day, taiko and drone at night, faster taiko when the warlord rides */
const SCALE=[0,1,5,7,8];
function pluck(f,vol,dl){tone({f,type:'triangle',dur:1.4,vol,delay:dl,dest:SND.mus,wet:0.5});tone({f:f*2,type:'sine',dur:0.4,vol:vol*0.3,delay:dl,dest:SND.mus});}
function flute(f,dur,vol,dl){const c=SND.ctx;if(!c)return;const t=c.currentTime+dl;const g=chain(0,0,SND.mus,0.7);const o=c.createOscillator();o.type='sine';o.frequency.value=f;
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=5;lg.gain.value=f*0.012;lfo.connect(lg);lg.connect(o.frequency);o.connect(g);
 const br=c.createBufferSource();br.buffer=SND.noise;br.loop=true;const bf=c.createBiquadFilter();bf.type='bandpass';bf.frequency.value=f*2;bf.Q.value=6;const bg=c.createGain();bg.gain.value=0.25;br.connect(bf);bf.connect(bg);bg.connect(g);
 g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.25);g.gain.setValueAtTime(vol,t+dur*0.7);g.gain.linearRampToValueAtTime(0.0001,t+dur);o.start(t);lfo.start(t);br.start(t);o.stop(t+dur+0.1);lfo.stop(t+dur+0.1);br.stop(t+dur+0.1);}
const nf=(deg,oct)=>146.83*Math.pow(2,(SCALE[((deg%5)+5)%5]+12*(oct+Math.floor(deg/5)))/12);
let musDeg=2,musMode='';
function musicTick(){const c=SND.ctx;if(!c||!SNDSET.music||document.hidden)return;
 const boss=phase==='night'&&U.some(u=>u.boss&&up(u)),mode=MEMO?'sad':phase==='night'?(boss||dayNo===FINAL?'stand':'night'):phase==='evening'?'eve':'day';
 if(mode!==musMode){musMode=mode;SND.musT=Math.min(SND.musT,0.4);}SND.musT-=0.12;if(SND.musT>0)return;const si=seasonIdx(dayNo);
 if(mode==='day'||mode==='eve'){if(Math.random()<(si===3?0.45:0.25)){SND.musT=R(1.5,3.5);return;}
  const n=1+Math.floor(Math.random()*(si===3?3:4));let dl=0;for(let i=0;i<n;i++){musDeg=cl(musDeg+pk([-2,-1,-1,1,1,2]),-2,9);pluck(nf(musDeg,si===3?0:1),0.11,dl);dl+=pk(si===3?[0.5,0.75,1]:[0.25,0.25,0.5,0.75]);}
  if(Math.random()<0.3)pluck(nf(0,0),0.09,0);SND.musT=dl+R(0.8,2.2);if((mode==='eve'||si===2)&&Math.random()<0.4)flute(nf(musDeg+2,1),1.6,0.06,0.3);}
 else if(mode==='night'||mode==='stand'){const fast=mode==='stand',beat=fast?0.3:0.45;
  for(let i=0;i<8;i++){const acc=i===0||i===3||i===6||(fast&&i===7);tone({f:acc?75:95,f2:42,dur:0.35,vol:acc?0.32:0.14,delay:i*beat,dest:SND.mus});}
  tone({f:73.4,type:'sawtooth',dur:8*beat,vol:0.03,lp:300,a:0.5,dest:SND.mus});if(fast)tone({f:110,type:'sawtooth',dur:8*beat,vol:0.02,lp:500,a:0.5,dest:SND.mus});
  if(Math.random()<0.6){let dl=beat*2;for(let i=0;i<3;i++){musDeg=cl(musDeg+pk([-1,1,2,-2]),0,7);pluck(nf(musDeg,1),0.1,dl);dl+=beat;}}SND.musT=8*beat;}
 else if(mode==='sad'){flute(nf(pk([0,2,3,4]),1),2.8,0.07,0);if(Math.random()<0.5)flute(nf(pk([1,2,4]),1),2.4,0.06,2.6);SND.musT=R(5,8);}}
let MEMO=false,ambT=0;setTimeout(sndBtn,0);
function ambientStep(dt){if(!SND.ctx)return;const c=SND.ctx,t=c.currentTime,si=seasonIdx(dayNo),ctr={x:cam.tx,y:cam.tz};
 const set=(B,v)=>B.g.gain.setTargetAtTime(SNDSET.sound?v:0,t,0.6);set(SND.rainB,RAIN?0.035:0);set(SND.windB,(si===3?0.07:0.025)*(phase==='night'?1.3:1));
 let fv=0;for(const f of FIRES){const P=posOf(f);fv+=f.b*P.vol*0.05;}set(SND.fireB,Math.min(0.12,fv));
 if(!SNDSET.sound)return;const fp=posOf(FIRE);if(fp.vol>0.2&&Math.random()<dt*(phase==='night'?6:4))sfx.crackle(FIRE);
 if(phase==='day'&&!RAIN&&si<3&&Math.random()<dt*0.35)sfx.chirp({x:ctr.x+R(-80,80),y:ctr.y+R(-60,60)});
 if((phase==='night'||phase==='evening')&&si<3&&Math.random()<dt*1.2)sfx.cricket({x:ctr.x+R(-80,80),y:ctr.y+R(-60,60)});
 if(RAIN&&SNDSET.sound){const n=Math.min(6,Math.floor(dt*28+Math.random()));for(let i=0;i<n;i++){const p={x:ctr.x+R(-90,90),y:ctr.y+R(-70,70)},f=R(1800,4200);tone({x:p,type:'sine',f,f2:f*0.55,dur:R(0.015,0.04),vol:R(0.01,0.035),delay:R(0,0.05)});}if(Math.random()<dt*1.2)noise({f:R(500,900),q:2,a:0.02,dur:0.18,vol:0.03});}
 for(const f of FIRES)if(Math.random()<dt*8*f.b)sfx.crackle(f);
 ambT-=dt;if(ambT<=0&&phase==='day'){ambT=0.22;const w=people.filter(p=>p.st!=='dead'&&p.job&&p.job!=='idle'&&!p.act&&!p.talking&&!p.held&&Math.hypot(p.vx||0,p.vy||0)<3&&posOf(p).vol>0.35);const p=w.length?pk(w):null;if(p){const j=p.job;if(j==='bamboo')sfx.chop(p);else if(j==='build'||j==='repair')sfx.hammer(p);else if(j==='farm'||j==='dig')sfx.dig(p);else if(j==='smith')sfx.anvil(p);else if(j==='cook'&&Math.random()<0.3)sfx.splash(p);}}
 if(phase==='night')for(const u of U)if(u.rider&&up(u)&&Math.hypot(u.vx,u.vy)>8&&Math.random()<dt*7)sfx.hoof(u);}
/* ---------- quick-select bar: warriors and squads ---------- */
let qsKey='',qsFace={},qsT=0;
function qsSquads(){return phase==='day'?SQS.filter(s=>sqMembers(s).some(p=>!p.wounded)).map(s=>({s,col:s.col,name:sqName(s),mem:sqMembers(s).filter(p=>!p.wounded),bow:s.bow})):squads.map(s=>({s,col:s.col,name:s.name,mem:(s.members||[]).filter(u=>u.st!=='dead'),bow:s.bow}));}
function qsSelected(x){if(!sel)return false;if(x.kind)return sel.hero===x||(sel.many&&sel.many.includes(x));if(sel.sq===x.s)return true;return !!(sel.many&&x.mem.length&&x.mem.every(m=>sel.many.includes(m)));}
function qsUpdate(rdt){qsT-=rdt||0;if(qsT>0)return;qsT=0.25;let Q=$('qs');if(!Q){Q=document.createElement('div');Q.id='qs';$('stage').appendChild(Q);
  const st=document.createElement('style');st.textContent=`#qs{position:absolute;left:50%;transform:translateX(-50%);top:6px;display:flex;gap:5px;flex-wrap:wrap;justify-content:center;max-width:max(380px,calc(100% - 640px));z-index:4}
  .qsb{display:flex;align-items:center;gap:5px;background:rgba(22,15,11,.86);border:1px solid #5a4632;border-radius:4px;color:#ecdfc6;padding:2px 7px 2px 2px;font:12px/1.15 inherit;cursor:pointer;min-height:30px}
  .qsb:hover{border-color:#a8865a}.qsb.on{border-color:#ecc450;box-shadow:0 0 0 1px #ecc450 inset}.qsb.ctl{border-color:#ff9a3c;box-shadow:0 0 0 2px #ff9a3c inset}
  .qsb .fc{width:26px;height:26px;overflow:hidden;border-radius:3px;background:#2a201a;flex:none}.qsb .fc img,.qsb .fc canvas{width:26px!important;height:26px!important;image-rendering:pixelated;display:block}
  .qsb .nm{display:flex;flex-direction:column;gap:2px;text-align:left}.qsb .hb{display:block;width:44px;height:3px;background:#120c0a}.qsb .hb i{display:block;height:100%;background:#7ec46a}
  .qsb .sw{width:9px;height:26px;border-radius:2px;flex:none}.qsb .sp{font-size:10px;color:#ecc450}.qsb.dn{opacity:.45}.qsb .k{font-size:10px;color:#a89070;margin-left:2px}`;document.head.appendChild(st);
  Q.addEventListener('click',qsClick);Q.addEventListener('dblclick',qsDbl);for(const ev of ['pointerdown','mousedown','mouseup','pointerup','wheel'])Q.addEventListener(ev,e=>e.stopPropagation());}
 const ws=warriors(),sq=qsSquads(),key=phase+'|'+ws.map(w=>w.id).join(',')+'|'+sq.map(x=>x.s.id+':'+x.mem.length).join(',');
 if(key!==qsKey){qsKey=key;if(phase==='day')qsFace={};
  Q.innerHTML=ws.map(w=>{if(!qsFace[w.id]){const f=portrait(w);qsFace[w.id]=/^data:/.test(f)?`<img src="${f}" alt="">`:f;}return `<button class="qsb" data-w="${w.id}" title="${w.name}: click to select${phase==='night'?', double-click to take his sword':', double-click for his card'}"><span class="fc">${qsFace[w.id]}</span><span class="nm"><b>${w.name}</b><span class="hb"><i></i></span><span class="sp"></span></span></button>`;}).join('')
   +sq.map((x,i)=>`<button class="qsb" data-s="${x.s.id}" title="${x.name}: click to select (Shift adds), double-click to look${i<9?`, or press ${i+1}`:''}"><span class="sw" style="background:${x.col}"></span><span class="nm"><b>${x.name.replace(/ squad$/,'')}</b><span class="dim c" style="font-size:11px"></span></span>${i<9?`<span class="k">${i+1}</span>`:''}</button>`).join('');}
 Q.style.display=modalOn()||phase==='lost'||CINE||TITLE?'none':'flex';
 for(const b of Q.querySelectorAll('[data-w]')){const w=people.find(p=>p.id===+b.dataset.w);if(!w)continue;const live=phase==='night'?up(w):!w.wounded;b.classList.toggle('dn',!live);b.classList.toggle('on',qsSelected(w));b.classList.toggle('ctl',ctl===w);
  b.querySelector('.hb i').style.width=Math.max(0,Math.min(100,w.hp/(w.max||1)*100))+'%';const sp=b.querySelector('.sp');sp.textContent=phase==='night'&&up(w)?(w.spCd>0?`${SPEC[w.name].n} ${Math.ceil(w.spCd)}s`:`${SPEC[w.name].n} ready`):w.wounded?'wounded':'';}
 for(const b of Q.querySelectorAll('[data-s]')){const x=sq.find(o=>o.s.id===+b.dataset.s);if(!x)continue;b.classList.toggle('on',qsSelected(x));const up2=phase==='night'?x.mem.filter(up).length:x.mem.length;b.querySelector('.c').textContent=`${up2} ${x.bow?'bows':'spears'}${phase==='night'&&x.mem.some(m=>m.st==='rout')?' · some running':''}`;}}
function qsLook(list){const L2=list.filter(u=>u.st!=='dead');if(!L2.length)return;cam.tx=L2.reduce((a,u)=>a+u.x,0)/L2.length;cam.tz=L2.reduce((a,u)=>a+u.y,0)/L2.length;}
function qsPick(sqx,add){const list=phase==='day'?sqx.mem:sqx.mem.filter(u=>u.st!=='dead');if(add&&sel){const cur=sel.many?sel.many:sel.hero?[sel.hero]:sel.sq?(sel.sq.members||[]).filter(u=>u.st!=='dead'):[];setSel(cur.concat(list));}
 else if(phase!=='day'&&squads.includes(sqx.s)){sel={sq:sqx.s};updUI();}else setSel(list);qsKey='';qsT=0;}
function qsClick(e){const b=e.target.closest('.qsb');if(!b)return;e.stopPropagation();if(b.dataset.w){const w=people.find(p=>p.id===+b.dataset.w);if(!w)return;if(e.shiftKey&&sel){const cur=sel.many?sel.many:sel.hero?[sel.hero]:[];setSel(cur.concat([w]));}else{setSel([w]);if(phase!=='day'||!openCardFor)qsLook([w]);if(phase==='day')openCard(w);}}
 else{const x=qsSquads().find(o=>o.s.id===+b.dataset.s);if(x)qsPick(x,e.shiftKey);}qsT=0;}
function qsDbl(e){const b=e.target.closest('.qsb');if(!b)return;e.stopPropagation();if(b.dataset.w){const w=people.find(p=>p.id===+b.dataset.w);if(!w)return;if(phase==='night'&&up(w)){if(ctl&&ctl!==w)release();if(!ctl){sel={hero:w};toggleCtl();}}else{qsLook([w]);openFull&&openFull(w);}}
 else{const x=qsSquads().find(o=>o.s.id===+b.dataset.s);if(x)qsLook(x.mem);}qsT=0;}
addEventListener('keydown',e=>{if(modalOn()||e.ctrlKey||e.metaKey||e.altKey)return;if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const d=+e.key;if(d>=1&&d<=9){const x=qsSquads()[d-1];if(x){qsPick(x,e.shiftKey);if(phase!=='day')qsLook(x.mem);}}});
/* ---------- wall snapping and gates set into walls ---------- */
const SNAPK=['palisade','barricade','gate','tate'];
function snapPt(x,y,skip){let best=null,bd=5;for(const o of S){if(!SNAPK.includes(o.k)||o===skip)continue;for(const [px,py] of [[o.x1,o.y1],[o.x2,o.y2]]){const d=Math.hypot(px-x,py-y);if(d<bd){bd=d;best=[px,py];}}}return best||[x,y];}
function gateFit(x,y){let best=null,bd=7;for(const o of S){if(!isLine(o)||!['palisade','barricade','tate'].includes(o.k))continue;const [d]=segD(x,y,o);if(d<bd){bd=d;best=o;}}if(!best)return null;
 let ux=best.x2-best.x1,uy=best.y2-best.y1;const l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;const t=(x-best.x1)*ux+(y-best.y1)*uy,cx=best.x1+ux*t,cy=best.y1+uy*t,h=KINDS.gate.seg/2;return {x1:cx-ux*h,y1:cy-uy*h,x2:cx+ux*h,y2:cy+uy*h,cx,cy,ux,uy,wall:best};}
function lineFit(k,x1,y1,x2,y2){const K=KINDS[k];if(!K||!K.line||k==='walkway')return {x1,y1,x2,y2};
 if(k==='gate'){const g=gateFit(x1,y1);if(g)return g;}[x1,y1]=snapPt(x1,y1);if(!K.fixed)[x2,y2]=snapPt(x2,y2);return {x1,y1,x2,y2};}
function setGateIn(g){const K=KINDS.gate;if(bamboo<K.cost){say('Not enough bamboo.','d');return false;}const h=K.seg/2,P=t=>[g.cx+g.ux*t,g.cy+g.uy*t],add=[];
 if(S.some(o=>o.k==='gate'&&segD(g.cx,g.cy,o)[0]<h)){say('There is already a gate there.','d');return false;}
 for(const o of S.slice()){if(!isLine(o)||o.k==='gate')continue;const off=p=>Math.abs((p[0]-g.cx)*-g.uy+(p[1]-g.cy)*g.ux);if(off([o.x1,o.y1])>2.5||off([o.x2,o.y2])>2.5)continue;
  const ta=(o.x1-g.cx)*g.ux+(o.y1-g.cy)*g.uy,tb=(o.x2-g.cx)*g.ux+(o.y2-g.cy)*g.uy,lo=Math.min(ta,tb),hi=Math.max(ta,tb);if(hi<=-h+0.3||lo>=h-0.3)continue;
  if(o.k==='walkway'||lo>=-h-0.3&&hi<=h+0.3){refund(o);S=S.filter(z=>z!==o);continue;}
  if(lo<-h&&hi>h){const c={...o,id:uid++};[o.x1,o.y1]=P(lo);[o.x2,o.y2]=P(-h);[c.x1,c.y1]=P(h);[c.x2,c.y2]=P(hi);add.push(c);}
  else if(lo<-h){[o.x1,o.y1]=P(lo);[o.x2,o.y2]=P(-h);}else{[o.x1,o.y1]=P(h);[o.x2,o.y2]=P(hi);}}
 S.push(...add);bamboo-=K.cost;S.push({id:uid++,k:'gate',x1:g.x1,y1:g.y1,x2:g.x2,y2:g.y2,prog:0,hp:K.hp,max:K.hp});wallsDirty=flowDirty=groundDirty=true;say('A gate is set into the wall.','g');updUI();return true;}
/* ---------- the village changes: children grow up, refugees arrive, couples marry ---------- */
const RVILL=['Kawabe','Hoshida','Ushigome','Tanimura','Kitano','Ōtsuki','Shimoda'];
const freshName=list=>{const used=new Set(people.map(p=>p.name).concat(fallen.map(f=>f.name)));const L=list.filter(n=>!used.has(n)&&!['Tetsu','Bunta','Akane','Ren'].includes(n));return L.length?pk(L):pk(list)+'-'+(2+Math.floor(Math.random()*8));};
function kidAges(){for(const k of people)if(k.kind==='kid'&&k.st!=='dead'&&k.age==null)k.age=2+Math.floor(Math.random()*11);}
function popDay(){kidAges();const grown=[];for(const k of people)if(k.kind==='kid'&&k.st!=='dead'){k.age--;if(k.age<=0)grown.push(k);}
 grown.forEach((k,i)=>setTimeout(()=>growUp(k),2200+i*300));
 if(dayNo>=3&&(dayNo%2===0||Math.random()<0.35))setTimeout(refugees,2600);
 if(dayNo>2&&Math.random()<0.45)setTimeout(proposal,3000);}
function growUp(k){if(k.kind!=='kid'||k.st==='dead')return;const par=people.find(p=>p.name===k.parent&&p.st!=='dead'),parDead=!par&&k.parent;
 k.kind='vil';k.quirk=pk(QK);k.lv=1;k.rig=null;k.age=null;setStats(k);k.hp=k.max;k.r=2.6;k.mass=1;k.sc=1;k.rel=k.rel||{};k.job='idle';
 for(const o of people)if(o!==k&&o.kind==='vil'&&o.st!=='dead'&&o.parent&&o.parent===k.parent&&!k.rel[o.name])setRel(k,o,'sibling');
 const pal=people.filter(o=>o!==k&&o.kind==='vil'&&o.st!=='dead'&&!k.rel[o.name]);if(pal.length)setRel(k,pk(pal),'friend');
 note(k,`Came of age on day ${dayNo}.`);if(par)note(par,`Watched ${k.name} come of age.`);bakeDirty=true;rebake();
 const W2=warriors().filter(w=>!w.wounded),wt=W2[0];
 const line=par?pk([`${par.name} is pretending very hard not to be proud.`,`${par.name} tried to argue, and lost.`,`${par.name} has already started worrying.`]):parDead?`${k.parent} would have been proud. Everyone says so, and ${k.name} pretends not to hear.`:'Half the village turns out to watch.';
 const pick2=(j,lbl)=>({l:lbl,fn:()=>{k.job=j;k.jobDays=2;syncJobs();say(`${k.name} starts ${JOBNM(j)}.`,'g');bark(k,pk(['I won\'t let you down!','Finally!','Watch me!']),2.4);ddKey='';updUI();}});
 showModal(`${k.name} has grown up`,`<div class="card"><div><div class="pframe"><img src="${portrait(k)}" alt=""></div></div><div><p>${k.name} is old enough to hold a spear now, and insists on it. ${line}</p><p class="dim">They are eager, so there is no persuading needed. What should their first job be?</p></div></div>`,
  [pick2('farm','Farming'),pick2('bamboo','Cutting bamboo'),pick2('build','Building'),pick2('train',wt?`Training with ${wt.name}`:'Training')]);}
function refugees(){if(phase!=='day')return;const n=1+Math.floor(Math.random()*3),kid=Math.random()<0.4,vill=pk(RVILL),qs=[];const names=[];for(let i=0;i<n;i++){names.push(freshName(VNAMES));qs.push(pk(QK));}const kn=kid?freshName(KIDN):null;
 showModal('Refugees at the gate',`<p>Survivors from ${vill}, burned out by ${WL&&WL.heard?WL.name+'\'s':'the same'} bandits, are standing at the west gate with what they could carry. They ask to stay: ${names.join(', ')}${kid?`, and a child, ${kn}`:''}.</p><p class="dim">More hands for work and the walls, but more mouths to feed. You have ${Math.floor(rice)} rice.</p>`,
  [{l:'Take them in',fn:()=>{const r=ROADS.find(r=>r.k==='W')||ROADS[0];const sx=L(r.x,SQ.x,0.15),sy=L(r.y,SQ.y,0.15),made=[];
    names.forEach((nm,i)=>{const p=mkPerson({name:nm,kind:'vil',quirk:qs[i],x:sx+R(-4,4),y:sy+R(-4,4)});p.rel={};p.job='idle';note(p,`Arrived from ${vill} on day ${dayNo}, with nothing.`);made.push(p);});
    if(made.length>=2&&Math.random()<0.5)setRel(made[0],made[1],'spouse');else if(made.length>=2)setRel(made[0],made[1],'sibling');
    if(kid){const c=mkPerson({name:kn,kind:'kid',x:sx,y:sy});c.parent=made[0].name;c.age=3+Math.floor(Math.random()*5);}
    const host=adults().filter(p=>!made.includes(p)&&p.st!=='dead');for(const p of made)if(host.length&&Math.random()<0.5)setRel(p,pk(host),'friend');
    morale=Math.min(100,morale+5);bakeDirty=true;rebake();say(`${names.join(', ')} ${names.length>1?'join':'joins'} the village${kid?`, with ${kn}`:''}. They are resting; give them jobs when you can.`,'g');setTimeout(()=>bark(made[0],pk(['Thank you. Thank you.','We can work. We\'ll work hard.','Is there... any rice?']),2.6),600);updUI();}},
   {l:'Turn them away',fn:()=>{morale=Math.max(0,morale-8);say('The refugees walk on. Nobody speaks for a while. Morale −8.','d');}}]);}
function proposal(){if(phase!=='day')return;const ad=adults().filter(p=>!p.wounded&&!Object.values(p.rel||{}).includes('spouse'));let best=null,ba=59;
 for(let i=0;i<ad.length;i++)for(let j=i+1;j<ad.length;j++){const a=ad[i],b=ad[j];if(a.rel&&a.rel[b.name]==='sibling')continue;const af=getAff(a,b);if(af>ba){ba=af;best=[a,b];}}
 if(!best)return;const [a,b]=best;const marry=()=>{ARR.wed={ab:[a.name,b.name],day:dayNo};setRel(a,b,'spouse');note(a,`Married ${b.name} on day ${dayNo}.`);note(b,`Married ${a.name} on day ${dayNo}.`);};
 showModal('A proposal',`<div class="card"><div><div class="pframe"><img src="${portrait(a)}" alt=""></div></div><div><p>${a.name} has gone very red and asked ${b.name} to marry them. ${b.name} said yes before ${a.name} had finished the sentence.</p><p class="dim">Couples steady each other when the panic hits, and fight harder in the same squad. But if one falls, the other will be wild with grief.</p></div></div>`,
  [{l:rice>=4?'Bless them with a feast (−4 rice, morale +8)':'A feast (not enough rice)',fn:()=>{if(rice<4){marry();return;}rice-=4;morale=Math.min(100,morale+8);marry();for(const p of adults())addStress(p,-6);say(`${a.name} and ${b.name} are married, and the whole village eats well for once.`,'g');}},
   {l:'A quick wedding at the shrine (free)',fn:()=>{marry();morale=Math.min(100,morale+3);say(`${a.name} and ${b.name} are married at the shrine.`,'g');}},
   {l:'"Not now, there\'s a war on."',fn:()=>{addStress(a,15);addStress(b,15);setAff(a,b,40);say(`${a.name} and ${b.name} are crushed. They will ask again.`,'d');}}]);}
/* ---------- talk: less of it, and about things that happened ---------- */
const CHATSET=(()=>{try{return Object.assign({mode:'full'},JSON.parse(localStorage.getItem('nis_chat')||'{}'));}catch(e){return {mode:'full'};}})();
let chatT=-99,chatSaid=new Map(),smallT=-99,storyT=-99,storyRun=null,storyN=0,storyDayN=-1;
const nowS=()=>performance.now()/1000;
function chat(p,t,dur,o={}){if(!p||!t||CHATSET.mode!=='full')return;const now=nowS(),gap=o.gap!=null?o.gap:(phase==='night'?1.8:18);if(now-chatT<gap)return;
 if(!o.anywhere&&posOf(p).vol<0.42)return;const last=chatSaid.get(t);if(last!=null&&dayNo-last<4)return;chatT=now;chatSaid.set(t,dayNo);bark(p,t,dur);}
function chatBtn(){let b=$('chatBtn');if(!b){const top=$('top');if(!top)return;b=document.createElement('button');b.id='chatBtn';b.className='pb';b.style.cssText='margin-left:6px;padding:2px 8px;font-size:13px';
  b.onclick=e=>{e.stopPropagation();CHATSET.mode={full:'story',story:'off',off:'full'}[CHATSET.mode];try{localStorage.setItem('nis_chat',JSON.stringify(CHATSET));}catch(e){}chatBtn();};top.appendChild(b);}
 b.textContent={full:'💬 Chatter: all',story:'💬 Chatter: stories only',off:'💬 Chatter: off'}[CHATSET.mode];b.title='Click to cycle. "Stories only" keeps conversations about things that happened, and drops small talk.';}
setTimeout(chatBtn,0);
const ST=()=>{ARR.st=ARR.st||{used:{},gag:0,gagDay:0,th:{}};return ARR.st;};
const okP=p=>p&&p.st!=='dead'&&!p.wounded&&p.kind!=='kid'&&!p.hidden&&!p.held&&!p.summon&&!(p.persQ&&p.persQ.length)&&!p.talking&&!p.need&&!p.carry;
const byName=n=>people.find(p=>p.name===n);
const relTo=(p,k)=>Object.keys(p.rel||{}).map(byName).filter(o=>o&&o.st!=='dead'&&p.rel[o.name]===k);
function partnerOf(p,not){const pref=['spouse','sibling','friend'];for(const k of pref){const L=relTo(p,k).filter(o=>okP(o)&&o!==not);if(L.length)return pk(L);}const L=adults().filter(o=>o!==p&&o!==not&&okP(o)&&Math.hypot(o.x-p.x,o.y-p.y)<90);return L.length?pk(L):null;}
const isF=p=>FEM.has(p.name);const they=p=>isF(p)?'she':'he',them=p=>isF(p)?'her':'him',their=p=>isF(p)?'her':'his';
/* topical: things that actually happened */
function topical(){const L=[],S2=ST(),ln=ARR.ln&&ARR.ln.day===dayNo-1?ARR.ln:null,add=(key,a,b,lines,log,w=3,after)=>{if(S2.used[key]||!okP(a)||!b||!okP(b))return;L.push({key,a,b,lines,log,w,after});};
 if(ln)for(const d of ln.fell)for(const p of adults()){const k=p.rel&&p.rel[d];if(!k||k==='rival')continue;const b=partnerOf(p);if(!b)continue;
  if(k==='spouse')add('grief:'+p.name,p,b,[[0,'I set out two bowls this morning.'],[1,'...Do you want me to sit with you?'],[0,'Just until the rice goes cold.']],`${p.name} cannot stop setting the table for ${d}.`,9);
  else if(k==='sibling')add('grief:'+p.name+d,p,b,[[0,`${d} used to steal my sandals. Every single morning.`],[1,'Did you ever get them back?'],[0,'I\'m wearing them.']],`${p.name} is wearing ${d}'s sandals.`,8);
  else add('grief:'+p.name+d,p,b,[[1,'You\'re quiet today.'],[0,`${d} owed me three coppers.`],[1,'...'],[0,`I'd have let ${d} keep them. I never said.`]],`${p.name} misses ${d}.`,6);}
 if(ln)for(const d of ln.fell){const kid=people.find(k=>k.st!=='dead'&&k.parent===d&&k.kind==='vil');if(kid){const b=partnerOf(kid);add('heir:'+kid.name,b,kid,[[0,`${kid.name}'s been carrying ${d}'s spear around all day.`],[1,'It\'s too long for me.'],[0,'I know.'],[1,'I\'ll grow.']],`${kid.name} has taken up ${d}'s spear.`,8);}}
 if(ln&&ln.top&&ln.top.k>=3){const a=byName(ln.top.n);if(a&&a.kind==='vil'){const b=partnerOf(a);add('top:'+dayNo,b,a,[[0,`They're saying you killed ${ln.top.k} last night.`],[1,'They\'re counting wrong.'],[0,'So it was fewer?'],[1,'I\'m not talking about it.']],`Everyone wants to hear about ${a.name}'s night. ${a.name} does not want to tell it.`,5);}}
 if(ln)for(const n of ln.ran.slice(0,2)){const a=byName(n);if(!a)continue;const b=partnerOf(a);if(b)add('ran:'+n+dayNo,b,a,[[0,'Everyone runs once.'],[1,'Did you?'],[0,'Twice. The second time I ran the wrong way and ended up in the middle of the fighting.'],[1,'What happened?'],[0,'They gave me a mark for bravery. I never corrected them.']],`${b.name} told ${a.name} a story about running. It may even be true.`,5);}
 if(ARR.wed&&dayNo-ARR.wed.day<=1){const [x,y]=ARR.wed.ab,c=adults().filter(p=>okP(p)&&p.name!==x&&p.name!==y);if(c.length>1){const a=pk(c),b=partnerOf(a);add('wed:'+x,a,b,[[0,`${x} and ${y}. Married.`],[1,'About time.'],[0,'They held hands in the latrine queue yesterday.'],[1,'That\'s love, that is.']],`The village approves of ${x} and ${y}.`,4);}}
 for(const p of adults()){const st=(p.story||[]).join(' ');const m=st.match(/Arrived from (\S+) on day (\d+)/);if(m&&dayNo-+m[2]<=2){const b=adults().find(o=>okP(o)&&o!==p&&!/Arrived from/.test((o.story||[]).join(' ')));if(b)add('new:'+p.name,b,p,[[0,`Where are you from?`],[1,`${m[1].replace(/,$/,'')}. It was smaller than here. It had a wall too.`],[0,'...'],[1,'Worse than yours. Yours is better. Keep it that way.']],`${p.name} has been telling people about ${m[1].replace(/,$/,'')}.`,4);}
  if(/Came of age on day (\d+)/.test(st)&&dayNo-+RegExp.$1<=2){const b=partnerOf(p);if(b)add('grown:'+p.name,p,b,[[0,'They gave me a spear!'],[1,'Don\'t point it at me.'],[0,'Which end is the dangerous end?'],[1,'...We\'ll start there.']],`${p.name} is learning which end of a spear is which.`,4);}}
 const ak=byName('Akane');if(ak&&ak.kind==='war'&&!S2.used.akane){const c=adults().filter(okP);if(c.length>1){const a=pk(c),b=partnerOf(a);add('akane',a,b,[[0,'Has she said anything yet? The new one.'],[1,'She said "no" to Bunta.'],[0,'What did he ask?'],[1,'Nothing. She just said it. He seemed to understand.']],'Nobody has had a conversation with Akane yet. Bunta claims he has.',4);}}
 const rn=byName('Ren');if(rn&&rn.kind==='war'){const c=adults().filter(okP);if(c.length>1){const a=pk(c),b=partnerOf(a);add('ren',a,b,[[0,'Ren bowed to the latrine this morning.'],[1,'He bows to everything.'],[0,'The door fell off.'],[1,'...Out of respect?']],'Ren continues to bow to everything in the village.',3);}}
 if(ARR.wlk&&dayNo-ARR.wlk.day<=1){const c=adults().filter(okP);if(c.length>1){const a=pk(c),b=partnerOf(a);add('wlk:'+ARR.wlk.n,a,b,[[0,`Did you see ${ARR.wlk.by||'them'} bring down ${ARR.wlk.n}?`],[1,'I saw his horse leave without him.'],[0,'Clever horse.'],[1,'Cleverest one of the lot of them.']],`The village is still talking about ${ARR.wlk.n}'s horse.`,5);}}
 if(FORGE.arm>=2&&!S2.used.helm){const c=adults().filter(okP);if(c.length>1){const a=pk(c),b=partnerOf(a);add('helm',a,b,[[0,'Does this helmet make my head look big?'],[1,'Your head IS big.'],[0,'So it fits, then.']],'The new helmets are a success. Mostly.',3);}}
 if(rice<25&&!S2.used['hungry'+dayNo]){const c=adults().filter(okP);if(c.length>1){const a=pk(c),b=partnerOf(a);add('hungry'+dayNo,a,b,[[0,'I dreamed about rice last night.'],[1,'What kind?'],[0,'The kind you eat.'],[1,'...Oh, that kind.']],'The rice is running low and everyone has noticed.',4);}}
 return L;}
/* threads: stories between particular people that move on over several days */
function threadBeat(){const S2=ST(),T=S2.th,L=[],ln=ARR.ln&&ARR.ln.day===dayNo-1?ARR.ln:null;
 const live=n=>{const p=byName(n);return p&&p.st!=='dead'&&!p.wounded?p:null;};
 // feud between two rivals
 if(!T.feud){const ad=adults();for(const p of ad.sort(()=>Math.random()-0.5)){const r=relTo(p,'rival')[0];if(r&&r.kind==='vil'){T.feud={a:p.name,b:r.name,s:0,d:0};break;}}}
 if(T.feud&&!T.feud.done&&T.feud.d<dayNo){const a=live(T.feud.a),b=live(T.feud.b),f=T.feud;
  if(!a||!b){if(!(a||b))f.done=1;else{const s=a||b,g=partnerOf(s);if(g&&f.s>0)L.push({key:'feudend',a:s,b:g,lines:[[0,`${(a?f.b:f.a)} took my hammer.`],[1,'I know. I\'m sorry.'],[0,'I\'d give anything to have it taken again.']],log:`${s.name} misses their rival more than anyone expected.`,w:7,after:()=>{f.done=1;}});}}
  else{const B=[[[0,'You took my hammer.'],[1,'It was my hammer.'],[0,'It has my name scratched on the handle.'],[1,'I scratched it off.']],
   [[0,'Somebody put a frog in my rice.'],[1,'Did they.'],[0,'It was a nice frog. I\'ve kept it.'],[1,'...That is not what the frog was for.']],
   [[0,'You pulled me off the wall last night.'],[1,'You were in my way.'],[0,'...'],[1,'Keep the hammer.']]];
   if(f.s<2||(f.s===2&&ln))L.push({key:'feud'+f.s,a,b,lines:B[f.s],log:f.s===0?`${a.name} and ${b.name} are fighting over a hammer.`:f.s===1?`${a.name} has a frog. ${b.name} is not happy about the frog.`:`${a.name} and ${b.name} have made up. Nobody is sure who has the hammer.`,w:6,after:()=>{f.s++;f.d=dayNo;if(f.s>=3){setRel(a,b,'friend','fought over a hammer, then made up');f.done=1;}}});}}
 // the coward who keeps coming back
 if(!T.cow){const c=adults().filter(p=>p.quirk==='coward');if(c.length)T.cow={a:pk(c).name,s:0,d:0};}
 if(T.cow&&!T.cow.done&&T.cow.d<dayNo){const f=T.cow,a=live(f.a),b=a&&partnerOf(a);if(!byName(f.a)||byName(f.a).st==='dead')f.done=1;else if(a&&b){const B=[[[1,'Why do you shake like that?'],[0,'I\'m cold.'],[1,'It\'s summer.'],[0,'I\'m cold inside.']],
   [[0,'Don\'t tell anyone. I\'ve been practising with a spear at night.'],[1,'Is that what the noise was?'],[0,'What noise?'],[1,'The screaming.'],[0,'That was the spear\'s fault.']],
   [[1,'You didn\'t run last night.'],[0,'I wanted to. The whole time.'],[1,'That\'s the bit that counts.']]];
   const ok3=f.s<2||ln&&!ln.ran.includes(a.name)&&a.nights>0;if(ok3)L.push({key:'cow'+f.s,a,b,lines:B[f.s],log:f.s===0?`${a.name} says the shaking is the cold.`:f.s===1?`${a.name} has been practising with a spear at night. Loudly.`:`${a.name} did not run. ${they(a)[0].toUpperCase()+they(a).slice(1)} wanted to.`,w:5,after:()=>{f.s++;f.d=dayNo;if(f.s>=3){addStress(a,-20);addMark(a,'steady','stayed on the wall while shaking the whole night');f.done=1;}}});}}
 // two people falling for each other
 if(!T.court){const ad=adults().filter(p=>!relTo(p,'spouse').length);let best=null,bv=-1;for(let i=0;i<Math.min(ad.length,40);i++){const a=pk(ad),b=pk(ad);if(a===b||a.rel&&a.rel[b.name])continue;const v=getAff(a,b);if(v>bv){bv=v;best=[a,b];}}if(best)T.court={a:best[0].name,b:best[1].name,s:0,d:0};}
 if(T.court&&!T.court.done&&T.court.d<dayNo){const f=T.court,a=live(f.a),b=live(f.b);if(!byName(f.a)||!byName(f.b)||byName(f.a).st==='dead'||byName(f.b).st==='dead')f.done=1;else if(a&&b){const B=[[[0,'Your hair looks different.'],[1,'I washed it.'],[0,'Oh. It suits you. Being clean.']],
   [[1,'I saved you the crispy rice from the bottom of the pot.'],[0,'The best bit?'],[1,'Don\'t make it strange.']],
   [[0,'If we live through all this...'],[1,'Yes.'],[0,'I hadn\'t finished.'],[1,'I know. Yes.']]];
   L.push({key:'court'+f.s,a,b,lines:B[f.s],log:f.s===0?`${a.name} has noticed ${b.name}'s hair.`:f.s===1?`${b.name} saved ${a.name} the crispy rice. The whole village knows what that means.`:`${a.name} and ${b.name} are going to ask to marry.`,w:5,after:()=>{f.s++;f.d=dayNo;setAff(a,b,Math.max(getAff(a,b),[45,55,75][f.s-1]));if(f.s>=3){f.done=1;setTimeout(()=>proposalFor(a,b),2500);}}});}}
 // a widow, slowly coming back
 for(const p of adults()){const ws=Object.keys(p.rel||{}).find(n=>p.rel[n]==='spouse'&&fallen.some(f=>f.name===n));if(!ws)continue;const k='wid:'+p.name;T[k]=T[k]||{s:0,d:dayNo};const f=T[k];if(f.done||f.d>=dayNo||!okP(p))continue;const b=partnerOf(p);if(!b)continue;
  const B=[[[1,`${p.name} told the children a story today. The first one since ${ws}.`],[0,'...Was it a good one?'],[1,'It was about a fish. It went on a bit.']],[[0,`${ws} would have hated this rice.`],[1,'Too salty?'],[0,`Far too salty. ${ws} would have eaten three bowls and complained the whole time.`]]];
  if(f.s<2)L.push({key:k+f.s,a:f.s===0?b:p,b:f.s===0?p:b,lines:B[f.s],log:f.s===0?`${p.name} told the children a story about a fish.`:`${p.name} is talking about ${ws} again, and laughing.`,w:6,after:()=>{f.s++;f.d=dayNo;addStress(p,-12);if(f.s>=2)f.done=1;}});}
 return L;}
/* running joke: Bunta's snoring */
function gagBeat(){const S2=ST();if(S2.gagDay>=dayNo||S2.gag>=5)return null;const bu=byName('Bunta'),c=adults().filter(okP);if(c.length<2)return null;const a=pk(c),b=partnerOf(a);if(!b)return null;
 if(!bu||bu.st==='dead'){if(S2.gag>0&&S2.gag<5)return {key:'gagend',a,b,lines:[[0,'It\'s too quiet at night now.'],[1,'I know.'],[0,'I keep waking up because nothing is snoring.']],log:'The village misses Bunta\'s snoring. Nobody expected that.',w:7,after:()=>{S2.gag=5;}};return null;}
 const B=[[[0,'Did you sleep?'],[1,'Bunta snores.'],[0,'Like a landslide.'],[1,'Landslides stop eventually.']],
  [[0,'Hisa measured Bunta\'s snoring last night.'],[1,'Measured it with what?'],[0,'Ducks. It scares off eleven ducks.']],
  [[0,'There\'s going to be a vote about Bunta\'s snoring.'],[1,'What are the choices?'],[0,'Move Bunta, or move the village.'],[1,'I know which one\'s cheaper.']],
  [[0,'Little Momo slept through the whole raid.'],[1,'How?'],[0,'She said it was quieter than Bunta.']]];
 const i=S2.gag;if(i>=B.length)return null;const lines=B[i].map(([w,t])=>[w,t.replace('Little Momo',(people.find(k=>k.kind==='kid'&&k.st!=='dead')||{name:'Little Momo'}).name)]);
 return {key:'gag'+i,a,b,lines,log:['Complaints about Bunta\'s snoring have begun.','Bunta\'s snoring has now been measured in ducks.','A vote about Bunta\'s snoring is planned.','A child slept through a raid. Bunta\'s snoring is to blame.'][i],w:4,after:()=>{S2.gag++;S2.gagDay=dayNo;}};}
function proposalFor(a,b){if(phase!=='day'||!a||!b||a.st==='dead'||b.st==='dead')return;(a.aff=a.aff||{})[b.name]=Math.max(getAff(a,b),70);proposal();}
/* the director: one story conversation at a time, people walk over to talk */
function storyStep(dt){if(phase!=='day'){if(storyRun)storyAbort();return;}if(storyDayN!==dayNo){storyDayN=dayNo;storyN=0;}
 if(storyRun){const r=storyRun;r.t+=dt;if(!okStill(r.a)||!okStill(r.b)||r.t>25){storyAbort();return;}r.b.summon={x:r.a.x+Math.cos(r.ang)*3.2,y:r.a.y+Math.sin(r.ang)*3.2};
  if(Math.hypot(r.b.x-r.b.summon.x,r.b.y-r.b.summon.y)<1.6){r.b.summon=null;r.a.held=false;storyRun=null;const it=r.it;
   runConvo(r.a,r.b,it.lines,done=>{if(!done)return;ST().used[it.key]=1;setAff(r.a,r.b,getAff(r.a,r.b)+4);if(it.after)it.after();if(it.log)say(it.log,'s');},2.7,'story');}return;}
 if(CHATSET.mode==='off'||storyN>=8||nowS()-storyT<28)return;const items=topical().concat(threadBeat());const g=gagBeat();if(g)items.push(g);if(!items.length)return;
 const S2=ST();const cand=items.filter(it=>!S2.used[it.key]&&okP(it.a)&&okP(it.b));if(!cand.length)return;
 cand.sort((x,y)=>(y.w+(posOf(y.a).vol>0.4?3:0)+Math.random()*2)-(x.w+(posOf(x.a).vol>0.4?3:0)+Math.random()*2));const it=cand[0];
 storyT=nowS();storyN++;releaseAct(it.a);releaseAct(it.b);it.a.held=true;storyRun={it,a:it.a,b:it.b,t:0,ang:Math.atan2(it.b.y-it.a.y,it.b.x-it.a.x)};}
const okStill=p=>p&&p.st!=='dead'&&!p.hidden&&!(p.persQ&&p.persQ.length);
function storyAbort(){const r=storyRun;storyRun=null;if(!r)return;if(r.a)r.a.held=false;if(r.b)r.b.summon=null;}
/* ---------- pathfinding for your own people ---------- */
const NG=4,NW=W/NG,NH=H/NG;let NAVN=null,NAVD=null,navBudget=0;
function navBuild(){NAVN=new Uint8Array(NW*NH);NAVD=new Uint8Array(NW*NH);const mark=(G,cx,cy)=>{if(cx>=0&&cy>=0&&cx<NW&&cy<NH)G[cy*NW+cx]=1;};
 for(const h of HOUSES)for(let y=Math.floor((h.y-1.5)/NG);y<=Math.floor((h.y+h.h+1.5)/NG);y++)for(let x=Math.floor((h.x-1.5)/NG);x<=Math.floor((h.x+h.w+1.5)/NG);x++){mark(NAVN,x,y);mark(NAVD,x,y);}
 for(const t of TREES){const r=(t.r||3)+1;for(let y=Math.floor((t.y-r)/NG);y<=Math.floor((t.y+r)/NG);y++)for(let x=Math.floor((t.x-r)/NG);x<=Math.floor((t.x+r)/NG);x++)if(Math.hypot(x*NG+2-t.x,y*NG+2-t.y)<r+1){mark(NAVN,x,y);mark(NAVD,x,y);}}
 for(const s of S)if(blocks(s)&&s.k!=='gate'){const n=Math.ceil(Math.hypot(s.x2-s.x1,s.y2-s.y1)/1.5)+1;for(let i=0;i<=n;i++){const px=L(s.x1,s.x2,i/n),py=L(s.y1,s.y2,i/n);for(let y=Math.floor((py-2.4)/NG);y<=Math.floor((py+2.4)/NG);y++)for(let x=Math.floor((px-2.4)/NG);x<=Math.floor((px+2.4)/NG);x++)if(Math.hypot(x*NG+2-px,y*NG+2-py)<2.8)mark(NAVN,x,y);}}
 for(const s of S)if(s.k==='gate'&&done(s)&&s.hp>0){const n=6;for(let i=0;i<=n;i++){const px=L(s.x1,s.x2,i/n),py=L(s.y1,s.y2,i/n),cx=Math.floor(px/NG),cy=Math.floor(py/NG);if(cx>=0&&cy>=0&&cx<NW&&cy<NH)NAVN[cy*NW+cx]=0;}}}
const navG=()=>phase==='night'?NAVN:NAVD;
function navClear(G,x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/2);for(let i=1;i<n;i++){const x=L(x0,x1,i/n),y=L(y0,y1,i/n),cx=Math.floor(x/NG),cy=Math.floor(y/NG);if(cx<0||cy<0||cx>=NW||cy>=NH)return false;if(G[cy*NW+cx])return false;}return true;}
function aStar(G,sx,sy,tx,ty){const s0=cl(Math.floor(sy/NG),0,NH-1)*NW+cl(Math.floor(sx/NG),0,NW-1);let t0=cl(Math.floor(ty/NG),0,NH-1)*NW+cl(Math.floor(tx/NG),0,NW-1);
 if(G[t0]){let best=-1,bd=1e9;const tx0=t0%NW,ty0=(t0/NW)|0;for(let r=1;r<5&&best<0;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=tx0+dx,y=ty0+dy;if(x<0||y<0||x>=NW||y>=NH||G[y*NW+x])continue;const d=Math.hypot(dx,dy);if(d<bd){bd=d;best=y*NW+x;}}if(best<0)return null;t0=best;}
 const N=NW*NH,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N),heap=[],tX=t0%NW,tY=(t0/NW)|0;
 const h=i=>{const dx=Math.abs(i%NW-tX),dy=Math.abs(((i/NW)|0)-tY);return dx+dy-0.59*Math.min(dx,dy);};
 const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p;}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m;}}return top;};
 g[s0]=0;push(h(s0),s0);let it=0;
 while(heap.length&&it++<9000){const [,i]=pop();if(closed[i])continue;closed[i]=1;if(i===t0)break;const x=i%NW,y=(i/NW)|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=NW||ny>=NH)continue;const j=ny*NW+nx;if(G[j]&&j!==t0)continue;if(dx&&dy&&(G[y*NW+nx]||G[ny*NW+x]))continue;
   const c=g[i]+(dx&&dy?1.414:1);if(c<g[j]){g[j]=c;from[j]=i;push(c+h(j),j);}}}
 if(from[t0]<0&&t0!==s0)return null;const path=[];for(let i=t0;i!==s0&&i>=0;i=from[i])path.push({x:(i%NW)*NG+2,y:((i/NW)|0)*NG+2});path.reverse();return path;}
/* returns a steering vector, or null to go straight */
function navDir(u,tx,ty,dt,dayMode){const G=navG();if(!G)return null;const dist=Math.hypot(tx-u.x,ty-u.y);
 // progress watch
 const np=u.navP||(u.navP={x:u.x,y:u.y,t:0});np.t+=dt;if(np.t>0.8){const moved=Math.hypot(u.x-np.x,u.y-np.y);u.navStuck=moved<1.2&&dist>4?(u.navStuck||0)+1:0;np.x=u.x;np.y=u.y;np.t=0;}
 const goalMoved=!u.navGoal||Math.hypot(u.navGoal.x-tx,u.navGoal.y-ty)>5;
 if(!u.navPath||goalMoved){if(dist<8||(!u.navStuck&&(dayMode||navClear(G,u.x,u.y,tx,ty)))){u.navPath=null;return null;}
  if(navBudget<=0||(u.navFail||0)>nowS())return null;navBudget--;const p=aStar(G,u.x,u.y,tx,ty);u.navGoal={x:tx,y:ty};u.navPath=p&&p.length?p:null;if(!u.navPath){u.navStuck=0;u.navFail=nowS()+1.5;return null;}}
 else if(u.navStuck>=2){u.navStuck=0;if(navBudget>0){navBudget--;const p=aStar(G,u.x,u.y,tx,ty);u.navPath=p&&p.length?p:null;}}
 const P=u.navPath;if(!P)return null;while(P.length>1&&Math.hypot(P[0].x-u.x,P[0].y-u.y)<3)P.shift();
 for(let k=Math.min(P.length-1,6);k>0;k--)if(navClear(G,u.x,u.y,P[k].x,P[k].y)){P.splice(0,k);break;}
 if(P.length===1&&Math.hypot(P[0].x-u.x,P[0].y-u.y)<3){u.navPath=null;return null;}if(navClear(G,u.x,u.y,tx,ty)&&!u.navStuck){u.navPath=null;return null;}
 return [P[0].x-u.x,P[0].y-u.y];}
/* ---------- title screen ---------- */
let TITLE=false;
const FONT5={A:'01110100011000111111100011000110001',E:'11111100001000011110100001000011111',G:'01110100011000010111100011000101111',I:'01110001000010000100001000010001110',M:'10001110111010110101100011000110001',N:'10001110011010110011100011000110001',O:'01110100011000110001100011000101110',S:'01111100001000001110000010000111110',T:'11111001000010000100001000010000100'};
function carveCanvas(lines,sc){const cv=document.createElement('canvas'),w=Math.max(...lines.map(l=>l.t.length*6*l.s-l.s)),h=lines.reduce((a,l)=>a+8*l.s+l.gap,0);cv.width=w+12;cv.height=h+12;const g=cv.getContext('2d');let y=4;
 const rnd2=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v);};
 for(const l of lines){const lw=l.t.length*6*l.s-l.s;let x0=Math.round((cv.width-lw)/2);for(const ch of l.t){const gl=FONT5[ch];if(gl)for(let r=0;r<7;r++)for(let c=0;c<5;c++)if(gl[r*5+c]==='1'){const px=x0+c*l.s,py=y+r*l.s;
     g.fillStyle='rgba(0,0,0,.55)';g.fillRect(px+Math.ceil(l.s/3),py+Math.ceil(l.s/3),l.s,l.s);
     for(let yy=0;yy<l.s;yy++)for(let xx=0;xx<l.s;xx++){const n=rnd2(px+xx,py+yy),top=r===0||gl[(r-1)*5+c]!=='1',left=c===0||gl[r*5+c-1]!=='1';let v=l.red?[150+n*40,52+n*20,40+n*14]:[150+n*42,146+n*38,132+n*34];
      if(top&&yy===0||left&&xx===0)v=v.map(k=>k+40);if(n>0.93&&!l.red)v=[96,120,72];g.fillStyle=`rgb(${v.map(Math.round).join(',')})`;g.fillRect(px+xx,py+yy,1,1);}}
   x0+=6*l.s;}y+=8*l.s+l.gap;}return cv;}
function showTitle(fresh){TITLE=true;for(const b of BARKS)b.el.remove();BARKS=[];let el=$('titleScr');if(!el){el=document.createElement('div');el.id='titleScr';$('stage').appendChild(el);
  const st=document.createElement('style');st.textContent=`#titleScr{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6vh 0 5vh;background:radial-gradient(ellipse at 50% 40%,rgba(10,8,14,.15),rgba(6,5,8,.75) 75%);pointer-events:auto}
  #titleScr canvas{position:static!important;inset:auto!important;display:block;margin:0 auto;image-rendering:pixelated;max-width:86vw;height:auto!important;filter:drop-shadow(0 6px 10px #000)}#titleScr .tsub{color:#e8dcc0;font-style:italic;font-size:17px;margin:14px 0 0;text-shadow:2px 2px 0 #000;text-align:center}
  #titleScr .tbtns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}#titleScr .pb{font-size:17px;padding:7px 18px}#titleScr .tfoot{color:#a89a80;font-size:12px;margin-top:10px;text-align:center;text-shadow:1px 1px 0 #000}@media (max-height:520px){#titleScr{padding:3vh 0 3vh}#titleScr .tsub{font-size:13px;margin-top:6px}#titleScr .pb{font-size:14px;padding:5px 12px}#titleScr .tfoot{display:none}}`;document.head.appendChild(st);}
 let has=null;if(!fresh)try{has=JSON.parse(localStorage.getItem('nis_save')||'null');}catch(e){}
 el.innerHTML=`<div style="text-align:center"></div><div><div class="tbtns">${has&&has.v===1?`<button class="pb go" id="tCont">Continue · day ${has.dayNo}, ${has.people.filter(p=>p.st!=='dead').length} alive</button>`:''}<button class="pb${has&&has.v===1?'':' go'}" id="tNew">New village</button><button class="pb" id="tHow">How to play</button><button class="pb" id="tSet">Settings</button>${MOB.on?'<button class="pb" id="tFs">⛶ Full screen</button>':''}</div><p class="tfoot">Enter to start · M for sound</p></div>`;
 const cv=carveCanvas([{t:'NAMES',s:9,gap:10},{t:'IN STONE',s:9,gap:16},{t:'SIEGE',s:5,gap:0,red:1}]);cv.style.setProperty('width',Math.min(cv.width*1.35,innerWidth*0.86,innerHeight*0.46*cv.width/cv.height)+'px','important');cv.style.setProperty('cursor','default');el.firstChild.appendChild(cv);const sub=document.createElement('p');sub.className='tsub';sub.textContent='Build by day. Hold by night. A stone for the names.';el.firstChild.appendChild(sub);
 el.hidden=false;el.style.display='flex';for(const id of ['top','left','log','qs','help'])if($(id))$(id).style.visibility='hidden';
 if($('tFs'))$('tFs').onclick=()=>{audioInit();mobFull();};if($('tCont'))$('tCont').onclick=()=>{audioInit();leaveTitle();};
 $('tNew').onclick=()=>{audioInit();if(has&&has.v===1){showModalNow('Start again?',`<p>Your village on day ${has.dayNo} will be lost.</p>`,[{l:'Start a new village',fn:()=>{try{localStorage.removeItem('nis_save')}catch(e){}newVillage();introThenPlay();}},{l:'Keep it'}]);}else introThenPlay();};
 $('tHow').onclick=()=>showModalNow('How to play',HOWTO,[{l:'Close'}]);
 $('tSet').onclick=()=>{audioInit();showModalNow('Settings',`<p><button class="pb" id="setSnd">${SNDSET.sound&&SNDSET.music?'♪ Sound and music':SNDSET.sound?'♪ Sound only':'♪ Muted'}</button> <button class="pb" id="setChat">${{full:'💬 Chatter: all',story:'💬 Chatter: stories only',off:'💬 Chatter: off'}[CHATSET.mode]}</button></p>`,[{l:'Close'}]);setTimeout(()=>{const a=$('setSnd'),b=$('setChat');if(a)a.onclick=()=>{sndToggle();a.textContent=$('sndBtn').textContent;};if(b)b.onclick=()=>{$('chatBtn').click();b.textContent=$('chatBtn').textContent;};},50);};}
const HOWTO=`<p><b>By day</b>, put your people to work from the <b>Jobs</b> menu: farm rice, cut bamboo, build, train, and more. Moving people between jobs needs a warrior to talk them round. Draw palisades, gates, barricades, spikes and pits from the <b>Build</b> menu; gates can be set into a palisade. Whatever is finished by dusk is what you fight behind.</p>
 <p><b>By night</b>, your squads hold the walls. Click a squad (or press 1–9), then right-click to send it somewhere. If they break in, <b>B</b> falls everyone back to the square and <b>H</b> sends them back to the walls. <b>C</b> sallies out of the nearest gate and <b>V</b> fires every bow at once: press the key again as the ring closes. Children run water to fires and arrows to your archers. Double-click a warrior at the top to take his sword: WASD to move, click to strike, right mouse to guard, F for his special move, R to rally anyone running, T to let go.</p>
 <p><b>Camera</b>: WASD or drag to move, Q and E to turn, mouse wheel to zoom. Space pauses.</p><p>Every name that falls is carved on the stone.</p>`+(MOB.on?`<p><b>On a phone</b>: tap someone to pick them, then tap the ground to send them (press and hold to choose which way they face). Drag one finger to look around (two fingers while building), pinch to zoom, twist two fingers to turn. <b>Box select</b> picks a crowd. Press and hold a person to read about them. <b>Take sword</b> gives you a joystick and Strike, Guard and Special buttons.</p>`:'')+``;
function introThenPlay(){leaveTitle(true);showModalNow('Names in Stone: Siege',`<p>A village of thirty-odd people, two hired swords, and a forest full of bandits.</p><p>By day, put your people to work: cut bamboo, farm rice, train, and <b>build</b>. Draw palisades and gates, lay barricades, spikes and hidden pits, raise watchtowers. Whatever is finished by dusk is what you fight behind.</p><p>By night, set your squads' lines and hold the square. Take a warrior's sword with <b>T</b>. Every name that falls is carved on the stone.</p>`,[{l:'Begin',fn:()=>{}}]);$('modal').querySelector('.btns .pb').classList.add('go');}
function leaveTitle(keepQ){TITLE=false;const el=$('titleScr');if(el){el.hidden=true;el.style.display='none';}for(const id of ['top','left','log','qs','help'])if($(id))$(id).style.visibility='';cam.tx=SQ.x;cam.tz=SQ.y+20;cam.dist=260;cam.pitch=0.85;if(!keepQ)flushMQ();}
function flushMQ(){if(MQ.length&&!modalOn()&&!TITLE&&!CINE)showModal(...MQ.shift());}
function showModalNow(t,b,btns){const q=MQ;MQ=[];const was=TITLE;TITLE=false;showModal(t,b,btns);TITLE=was;MQ=q.concat(MQ);}
function titleCam(rdt){cam.yaw+=rdt*0.06;cam.tx=L(cam.tx,SQ.x,rdt);cam.tz=L(cam.tz,SQ.y,rdt);cam.dist=L(cam.dist,330,rdt);cam.pitch=L(cam.pitch,0.62,rdt);}
/* ---------- cinematics: the warlord rides in ---------- */
let CINE=null;
function cineUI(on){let el=$('cine');if(!el){el=document.createElement('div');el.id='cine';el.innerHTML=`<div class="cbar t"></div><div class="cbar b"></div><div class="csub"><div class="cwho"></div><div class="cline"></div><div class="copts"></div></div><button class="pb cskip">Skip ▸▸</button>`;$('stage').appendChild(el);
  const st=document.createElement('style');st.textContent=`#cine{position:absolute;inset:0;z-index:15;pointer-events:none}#cine .cbar{position:absolute;left:0;right:0;height:0;background:#000;transition:height .7s}#cine .cbar.t{top:0}#cine .cbar.b{bottom:0}#cine.on .cbar{height:12vh}
  #cine .csub{position:absolute;left:10%;right:10%;bottom:3.2vh;text-align:center;color:#f2e8d0;text-shadow:2px 2px 0 #000;pointer-events:auto}#cine .cwho{font-size:12px;letter-spacing:.25em;color:#e0b860;min-height:15px}#cine .cline{font:600 20px/1.3 'Shippori Mincho',serif;min-height:26px}
  #cine .copts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:6px}#cine .copts .pb{font-size:15px}#cine .copts .dim{width:100%;font-size:13px;color:#c8bca0;margin:2px 0}#cine .cskip{position:absolute;right:2%;bottom:2vh;pointer-events:auto;font-size:13px;opacity:.85}`;document.head.appendChild(st);
  el.querySelector('.cskip').onclick=e=>{e.stopPropagation();cineSkip();};el.querySelector('.csub').addEventListener('click',e=>{if(e.target.closest('.pb'))return;if(CINE&&CINE.wait==='line')CINE.lt=0;});}
 el.classList.toggle('on',on);el.style.display=on||el.classList.contains('on')?'':'none';if(on)el.style.display='';if(!on)setTimeout(()=>{if(!CINE)el.style.display='none';},800);if(!on){el.querySelector('.cline').textContent='';el.querySelector('.cwho').textContent='';el.querySelector('.copts').innerHTML='';}}
function cineSay(who,line,u){const el=$('cine');el.querySelector('.cwho').textContent=who?who.toUpperCase():'';el.querySelector('.cline').textContent=line;el.querySelector('.copts').innerHTML='';if(u)bark(u,line.length>46?line.slice(0,44)+'…':line,3.2);if(u&&SND.ctx)sfx.blip(u,voicePitch(u));}
function cineOpts(opts,note){const el=$('cine');el.querySelector('.copts').innerHTML=(note?`<p class="dim">${note}</p>`:'')+opts.map((o,i)=>`<button class="pb${i===0?' go':''}" data-i="${i}">${o.l}</button>`).join('');el.querySelectorAll('.copts .pb').forEach(b=>b.onclick=e=>{e.stopPropagation();const o=opts[+b.dataset.i];el.querySelector('.copts').innerHTML='';o.fn();});}
function mkActor(o){return Object.assign({id:uid++,x:0,y:0,vx:0,vy:0,face:0,ph:0,swing:0,flash:0,st:'ok',team:1,r:2.6,sc:1,row:pk(BV.n||[0]),speed:22,kind:'n'},o);}
function heraldCine(){if(modalOn()||TITLE){setTimeout(heraldCine,500);return;}if(CINE)return;WL.heard=true;
 const T0=people.find(p=>p.name==='Tetsu'&&p.st!=='dead'&&!p.wounded)||warriors().find(w=>!w.wounded)||warriors()[0];const r=ROADS.find(r=>r.k==='W')||ROADS[0];
 let ux=r.x-SQ.x,uy=r.y-SQ.y;const ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;let wallR=0;if(NAVN)for(let d=40;d<220;d+=3){const x=SQ.x+ux*d,y=SQ.y+uy*d,c=Math.floor(y/NG)*NW+Math.floor(x/NG);if(NAVN[c]&&S.some(s=>blocks(s)&&segD(x,y,s)[0]<5)){wallR=d;break;}}
 const gR=wallR?wallR+20:120,G={x:SQ.x+ux*gR,y:SQ.y+uy*gR},M={x:SQ.x+ux*(wallR?wallR-7:gR-16),y:SQ.y+uy*(wallR?wallR-7:gR-16)};
 const sx=L(r.x,SQ.x,0.04),sy=L(r.y,SQ.y,0.04),boss=mkActor({x:sx,y:sy,rider:true,boss:true,sc:1.4,r:4.4,hcol:0x1a1418,row:BV.boss?BV.boss[0]:pk(BV.n),speed:26,name:WL.name}),band=[];
 const px=-uy,py=ux;for(let i=0;i<14;i++){const row=Math.floor(i/4),col=i%4-1.5,bt={x:G.x+ux*(14+row*7)+px*col*7,y:G.y+uy*(14+row*7)+py*col*7};band.push(mkActor({x:sx+ux*(-10-row*6)+px*col*5+R(-2,2),y:sy+uy*(-10-row*6)+py*col*5+R(-2,2),row:pk(i%5===4?(BV.big||BV.n):i%4===3?(BV.archer||BV.n):BV.n),sc:i%5===4?1.15:1,goal:bt,speed:24+R(-2,2)}));}
 boss.goal={x:G.x,y:G.y};for(const p of people){p.vx=p.vy=0;}
 CINE={t:0,actors:[boss,...band],boss,band,war:T0,M,G,ux,uy,cam0:{tx:cam.tx,tz:cam.tz,dist:cam.dist,pitch:cam.pitch,yaw:cam.yaw},stage:'ride',wait:null,lt:0,lines:[],decided:false,yaw:Math.atan2(px,py)+0.5};
 if(T0)T0.held=true;cineUI(true);sfx.taikoRoll();setTimeout(()=>sfx.gong(),400);updUI();}
function cineQueue(lines,then){CINE.lines=lines.slice();CINE.then=then;CINE.wait='line';CINE.lt=0;}
function cineStep(rdt){if(!CINE)return;const C=CINE;C.t+=rdt;
 for(const a of C.actors){if(!a.goal)continue;const dx=a.goal.x-a.x,dy=a.goal.y-a.y,d=Math.hypot(dx,dy);if(d>1.2){const sp=a.speed;a.vx=L(a.vx,dx/d*sp,Math.min(1,rdt*3));a.vy=L(a.vy,dy/d*sp,Math.min(1,rdt*3));a.face=Math.atan2(a.vy,a.vx);}else{a.vx*=0.8;a.vy*=0.8;if(C.stage!=='leave')a.face=Math.atan2(C.M.y-a.y,C.M.x-a.x);}a.x+=a.vx*rdt;a.y+=a.vy*rdt;a.ph+=Math.hypot(a.vx,a.vy)*rdt*0.55;a.swing=Math.max(0,a.swing-rdt);if(a.rider&&Math.hypot(a.vx,a.vy)>8&&Math.random()<rdt*7)sfx.hoof(a);}
 const w=C.war;if(w&&C.stage!=='leave'){const dx=C.M.x-w.x,dy=C.M.y-w.y,d=Math.hypot(dx,dy);if(d>1.2){w.vx=dx/d*Math.min(34,d*3);w.vy=dy/d*Math.min(34,d*3);w.face=Math.atan2(dy,dx);w.x+=w.vx*rdt;w.y+=w.vy*rdt;w.ph+=Math.hypot(w.vx,w.vy)*rdt*0.55;}else{w.vx=w.vy=0;w.face=Math.atan2(C.boss.y-w.y,C.boss.x-w.x);}if(C.t>9&&d>1.2){w.x=C.M.x;w.y=C.M.y;}}
 // camera
 const B=C.boss,fx=C.stage==='ride'?L(B.x,C.G.x,0.35):(B.x+(w?w.x:B.x))/2,fz=C.stage==='ride'?L(B.y,C.G.y,0.35):(B.y+(w?w.y:B.y))/2,dist=C.stage==='ride'?150:C.stage==='leave'?170:88;
 cam.tx=L(cam.tx,fx,Math.min(1,rdt*1.6));cam.tz=L(cam.tz,fz,Math.min(1,rdt*1.6));cam.dist=L(cam.dist,dist,Math.min(1,rdt*1.2));cam.pitch=L(cam.pitch,C.stage==='talk'?0.42:0.55,Math.min(1,rdt*1.2));let dy2=C.yaw-cam.yaw;dy2=Math.atan2(Math.sin(dy2),Math.cos(dy2));cam.yaw+=dy2*Math.min(1,rdt*0.8);
 if(C.stage==='ride'&&Math.hypot(B.x-C.G.x,B.y-C.G.y)<2.5){C.stage='talk';sfx.neigh(B);setTimeout(()=>{if(CINE===C)heraldTalk();},700);}
 if(C.wait==='line'){C.lt-=rdt;if(C.lt<=0){const l=C.lines.shift();if(l){cineSay(l[0],l[1],l[2]);C.lt=Math.max(2.1,l[1].length*0.05);if(l[3])l[3]();}else{C.wait=null;const f=C.then;C.then=null;f&&f();}}}
 if(C.stage==='leave'&&C.t>C.endAt)cineEnd();}
function heraldTalk(){const C=CINE,B=C.boss,T=C.war,TN=T?T.name:'Tetsu',W=WL.name;
 cineQueue([[W,'HALT, PEASANTS!',B,()=>{B.swing=0.45;}],[W,`I am ${W}, ${WL.epi}!`,B],[W,'Your rice is MY rice. Your bamboo is MY bamboo. Your chickens...',B],[W,'...are ALSO my chickens!',B],[TN,TN==='Tetsu'?'We are a little short on chickens.':TN==='Bunta'?'We ate the chickens.':'...',T],[W,'GIVE ME EVERYTHING, and perhaps I only burn HALF your village.',B]],heraldChoice);}
function heraldChoice(){const C=CINE;C.wait='choice';cineSay('','What do you tell him?');cineOpts([{l:'Defy him',fn:()=>heraldInsult()},{l:'Give him everything',fn:()=>heraldGive()}],'Give in, and you lose all your rice and bamboo, but fewer bandits come tonight. Refuse, and the village will cheer.');}
function heraldInsult(){const C=CINE,T=C.war,TN=T?T.name:'Tetsu',B=C.boss,W=WL.name;const opts=INSULTS.slice().sort(()=>Math.random()-0.5).slice(0,3);cineSay('',`What should ${TN} shout?`);
 cineOpts(opts.map(o=>({l:`"${o.say}"`,fn:()=>{WL.insult=o;morale=Math.min(100,morale+10);C.decided=true;const laugh=C.band[3];
   cineQueue([[TN,o.say,T],['','The bandits snigger. One of them falls off a fence.',laugh,()=>{if(laugh)laugh.swing=0.45;}],[W,`WHAT?! ${o.back}`,B,()=>{B.swing=0.45;sfx.shout(B,110);}],[W,'TONIGHT MY MEN WILL BURN THIS DUNG HEAP TO THE GROUND!',B],[W,'AND ON THE SEVENTH NIGHT, I COME FOR YOU MYSELF!',B]],()=>{say('The villagers cheer from behind the gate. Morale +10.','g');heraldLeave();});}})));}
function heraldGive(){const C=CINE,B=C.boss,W=WL.name;WL.surrendered=true;rice=0;bamboo=0;morale=Math.max(0,morale-10);for(const k in scout.split)scout.split[k]=Math.ceil(scout.split[k]*0.75);scout.total=Object.values(scout.split).reduce((a,b)=>a+b,0);C.decided=true;
 cineQueue([[W,'HA! Sensible peasants!',B,()=>{B.swing=0.45;}],[W,'My men will still come tonight, of course. For the exercise!',B],[W,'And on the seventh night, I come myself. For dessert!',B]],()=>{say('You have nothing left. Get people farming and cutting bamboo, fast. Morale −10.','d');heraldLeave();});}
function heraldLeave(){const C=CINE;if(!C)return;C.stage='leave';C.wait=null;cineSay('','');const r=ROADS.find(r=>r.k==='W')||ROADS[0];C.actors.forEach((a,i)=>{a.goal={x:L(r.x,SQ.x,0.02)+R(-6,6),y:L(r.y,SQ.y,0.02)+R(-6,6)};a.speed*=1.1;});sfx.neigh(C.boss);C.endAt=C.t+3.2;}
function cineSkip(){const C=CINE;if(!C)return;if(!C.decided){C.lines=[];C.then=null;C.wait=null;C.boss.x=C.G.x;C.boss.y=C.G.y;for(const a of C.band){a.x=a.goal.x;a.y=a.goal.y;}if(C.war){C.war.x=C.M.x;C.war.y=C.M.y;}C.stage='talk';heraldChoice();}else cineEnd();}
function cineEnd(){const C=CINE;if(!C)return;if(!C.decided){WL.insult=WL.insult||null;}if(C.war)C.war.held=false;cam.tx=C.cam0.tx;cam.tz=C.cam0.tz;cam.dist=C.cam0.dist;cam.pitch=C.cam0.pitch;CINE=null;cineUI(false);BARKS=BARKS.filter(b=>{if(C.actors.includes(b.p)){b.el.remove();return false;}return true;});updUI();setTimeout(flushMQ,300);}
addEventListener('keydown',e=>{if(CINE&&e.key==='Escape'){e.preventDefault();cineSkip();}else if(TITLE&&e.key==='Enter'&&!modalOn()){const b=$('tCont')||$('tNew');if(b)b.click();}});
/* ---------- turning the tide: fall back, sally forth, volley, timed specials, the turning point, children at night ---------- */
const sv3=new T.Vector3();function toScreen(x,y,h=6){sv3.set(x,h,y).project(camera);const r=$('stage').getBoundingClientRect();return [(sv3.x+1)/2*r.width,(1-sv3.y)/2*r.height,sv3.z<1];}
let FB=false,TID={cdS:0,cdV:0,ring:null,glint:null,tp:null};
function nightCmdsReset(){FB=false;TID.cdS=0;TID.cdV=0;TID.ring=null;TID.tp={max:0,clear:0,done:false,where:null,fb:false};}
/* fall back to the square, and back to the walls */
function fallBack(){if(phase!=='night')return;const D=U.filter(u=>u.team===0&&up(u)&&!u.tower&&u!==ctl);if(!D.length)return;FB=true;if(TID.tp)TID.tp.fb=true;
 const sp=D.filter(u=>!u.bow).sort((a,b)=>Math.atan2(a.y-SQ.y,a.x-SQ.x)-Math.atan2(b.y-SQ.y,b.x-SQ.x)),bw=D.filter(u=>u.bow);
 sp.forEach((u,i)=>{const a=Math.atan2(u.y-SQ.y,u.x-SQ.x)+R(-0.05,0.05),r=SQ.r+10+(i%3)*4.5;if(!u.fb){u.slot0=u.slot;u.goal0=u.goal;}u.fb=true;u.regrouped=false;const p={x:SQ.x+Math.cos(a)*r,y:SQ.y+Math.sin(a)*r*0.9};if(u.kind==='war')u.goal=p;else u.slot=p;u.detached=false;});
 bw.forEach((u,i)=>{const a=i/Math.max(1,bw.length)*6.283,r=SQ.r-4+(i%2)*3;if(!u.fb){u.slot0=u.slot;u.goal0=u.goal;}u.fb=true;u.regrouped=false;u.slot={x:SQ.x+Math.cos(a)*r,y:SQ.y+Math.sin(a)*r*0.9};});
 banner('Fall back to the square!');say('Everyone falls back to the square. Let them come through the gap, and hold.','d');sfx.drum();sfx.shout(D.find(u=>u.kind==='war')||D[0],170);const w=D.find(u=>u.kind==='war');if(w)bark(w,pk(['FALL BACK! To the square!','Back! Back to the square!','Leave the wall! Form on me!']),2.4);}
function holdWalls(){if(phase!=='night'||!FB)return;FB=false;for(const u of U)if(u.fb){if(u.slot0)u.slot=u.slot0;if(u.goal0)u.goal=u.goal0;u.fb=false;}banner('Back to the walls!');say('Everyone heads back to their posts.','g');sfx.drum();}
function regroupStep(u){if(!u.fb||u.regrouped)return;const h=u.kind==='war'?u.goal:u.slot;if(h&&Math.hypot(u.x-h.x,u.y-h.y)<5){u.regrouped=true;u.morale+=12;if(Math.random()<0.08)bark(u,pk(['Hold here!','Shoulder to shoulder!','Let them come.','We hold HERE.']),1.8);}}
/* the timing ring, from the 2D game: press as the ring closes */
function ringStart(kind,x,y,fn){TID.ring={kind,x,y,t:0,dur:1.15,fn};let el=$('tring');if(!el){el=document.createElement('div');el.id='tring';el.innerHTML='<div class="tr-in"></div><div class="tr-out"></div><div class="tr-k"></div>';$('stage').appendChild(el);
  const st=document.createElement('style');st.textContent=`#tring{position:absolute;width:0;height:0;z-index:7;pointer-events:none}#tring .tr-in,#tring .tr-out{position:absolute;left:0;top:0;border-radius:50%;transform:translate(-50%,-50%)}#tring .tr-in{width:64px;height:64px;border:3px solid #fff8;box-shadow:0 0 0 2px #0006}
  #tring .tr-out{width:64px;height:64px;border:4px solid #ffd060;box-shadow:0 0 10px #ffb030}#tring .tr-k{position:absolute;transform:translate(-50%,40px);font:700 15px system-ui;color:#fff;text-shadow:1px 1px 0 #000;white-space:nowrap}
  #tring.red .tr-out{border-color:#ff6040;box-shadow:0 0 10px #ff3020}.tfx{position:absolute;transform:translate(-50%,-50%);font:800 22px system-ui;color:#ffe080;text-shadow:2px 2px 0 #000;pointer-events:none;z-index:8;transition:transform .8s,opacity .8s}`;document.head.appendChild(st);}
 el.className=kind==='volley'?'red':'';el.querySelector('.tr-k').textContent=kind==='volley'?'V on the ring!':'C on the ring!';el.style.display='';}
function ringPress(){const r=TID.ring;if(!r)return;const s=ringScale(r),e=Math.abs(s-1),q=e<0.12?1:e<0.3?0.6:0.25;ringDone(q);}
const ringScale=r=>3-2.6*Math.min(1,r.t/r.dur);
function ringDone(q){const r=TID.ring;TID.ring=null;const el=$('tring');if(el)el.style.display='none';if(!r)return;const [sx,sy]=toScreen(r.x,r.y);floatTxt(sx,sy,q>=1?'PERFECT!':q>=0.6?'Good':'Weak');if(q>=1){sfx.block();}r.fn(q);}
function floatTxt(x,y,t){const d=document.createElement('div');d.className='tfx';d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';$('stage').appendChild(d);requestAnimationFrame(()=>{d.style.transform='translate(-50%,-140%)';d.style.opacity='0';});setTimeout(()=>d.remove(),900);}
function tideStep(rdt){const r=TID.ring,el=$('tring');if(r&&el){r.t+=rdt;const [sx,sy,vis]=toScreen(r.x,r.y);el.style.left=sx+'px';el.style.top=sy+'px';el.style.display=vis?'':'none';el.querySelector('.tr-out').style.transform=`translate(-50%,-50%) scale(${ringScale(r)})`;if(r.t>r.dur+0.12)ringDone(0.25);}
 const g=TID.glint;let ge=$('glint');if(g){if(!ge){ge=document.createElement('div');ge.id='glint';ge.style.cssText='position:absolute;z-index:8;pointer-events:none;font:800 28px system-ui;color:#fff;text-shadow:0 0 8px #ffd060,0 0 2px #000;transform:translate(-50%,-50%)';ge.textContent='✦';$('stage').appendChild(ge);}
  const [sx,sy,vis]=toScreen(g.h.x,g.h.y,14);ge.style.left=sx+'px';ge.style.top=sy+'px';ge.style.display=vis?'':'none';ge.style.opacity=0.6+Math.sin(performance.now()/40)*0.4;}else if(ge)ge.style.display='none';
 TID.cdS=Math.max(0,TID.cdS-rdt*speed);TID.cdV=Math.max(0,TID.cdV-rdt*speed);cmdBar();}
/* sally forth */
function sallyGate(){let best=null,bd=1e9;for(const s of S)if(s.k==='gate'&&done(s)&&s.hp>0){const d=Math.hypot((s.x1+s.x2)/2-cam.tx,(s.y1+s.y2)/2-cam.tz);if(d<bd){bd=d;best=s;}}return best;}
function sallyForth(){if(phase!=='night'||TID.ring)return;if(TID.cdS>0){say(`Not yet: the last sally is still catching its breath (${Math.ceil(TID.cdS)}s).`);return;}const g=sallyGate();if(!g){say('There is no gate to sally from.','d');return;}
 const mx=(g.x1+g.x2)/2,my=(g.y1+g.y2)/2;let nx=-(g.y2-g.y1),ny=g.x2-g.x1;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx*(mx-SQ.x)+ny*(my-SQ.y)<0){nx=-nx;ny=-ny;}const ox=mx+nx*13,oy=my+ny*13;
 sfx.taikoRoll();ringStart('sally',ox,oy,q=>{TID.cdS=25;const F=U.filter(u=>u.team===0&&up(u)&&!u.bow&&!u.tower&&u!==ctl&&!u.routed&&Math.hypot(u.x-mx,u.y-my)<130).sort((a,b)=>Math.hypot(a.x-mx,a.y-my)-Math.hypot(b.x-mx,b.y-my)).slice(0,Math.max(8,U.filter(u=>u.team===0&&up(u)&&Math.hypot(u.x-mx,u.y-my)<60&&!u.bow).length));for(const u of F){u.sallyT=8;u.sallyAt={x:ox,y:oy};u.morale+=15;}
  const rad=20+16*q;near(ox,oy,rad,e=>{if(e.team===1&&up(e)){const a=Math.atan2(e.y-oy,e.x-ox);if(!e.ram){e.vx+=Math.cos(a)*(60+80*q)/massOf(e);e.vy+=Math.sin(a)*(60+80*q)/massOf(e);e.stuck=0.4+q;}e.hp-=(2+5*q)*HPX;e.morale-=20+30*q;e.flash=0.2;if(e.hp<=0)fall(e,F[0]);}});
  FX.ring(ox,oy,rad);shake=Math.max(shake,0.6+q);sfx.crash({x:ox,y:oy});sfx.shout(F.find(u=>u.kind==='war')||F[0],200);banner(q>=1?'SALLY FORTH!':'Sally forth!');
  const w=F.find(u=>u.kind==='war')||F[0];if(w)bark(w,pk(['OUT! NOW! WITH ME!','CHARGE!','Open the gate! GO!']),2);say(`${F.length} fighters charge out of the gate${q>=1?' and slam into the bandits like a wave':''}.`,'g');});}
/* volley */
function volleyMark(){const B=U.filter(u=>u.team===1&&up(u)&&!u.ram),bows=U.filter(u=>u.team===0&&up(u)&&u.bow);if(!B.length||!bows.length)return null;let best=null,bv=0;
 for(const b of B){const inR=bows.filter(w=>Math.hypot(w.x-b.x,w.y-b.y)<48+8*FORGE.bow+(w.wall?14:0)+(w.tower?22:0)+10).length;if(!inR)continue;let n=0;for(const o of B)if(Math.hypot(o.x-b.x,o.y-b.y)<15)n++;const v=n*Math.min(inR,6);if(v>bv){bv=v;best=b;}}return best&&{x:best.x,y:best.y};}
function volley(){if(phase!=='night'||TID.ring)return;if(TID.cdV>0){say(`The bows are still reloading (${Math.ceil(TID.cdV)}s).`);return;}const m=volleyMark();if(!m){say('No bandits within reach of your bows.');return;}
 ringStart('volley',m.x,m.y,q=>{TID.cdV=10;const bows=U.filter(u=>u.team===0&&up(u)&&u.bow);let shots=0;const n=1+Math.round(q*2);
  for(const w of bows){const rng=48+8*FORGE.bow+(w.wall?14:0)+(w.tower?22:0)+10;if(Math.hypot(w.x-m.x,w.y-m.y)>rng)continue;const T2=U.filter(e=>e.team===1&&up(e)&&Math.hypot(e.x-m.x,e.y-m.y)<16);if(!T2.length)continue;
   for(let i=0;i<n;i++){const e=pk(T2);shots++;setTimeout(()=>{w.swing=0.3;SND.last.twang=0;sfx.twang(w);bolts.push({x:w.x,y:w.y,h0:w.tower?14:6,tx:e.x,ty:e.y,t:0,T:Math.max(0.2,Math.hypot(e.x-w.x,e.y-w.y)/120),tgt:e,by:w,dmg:(3+3*q)*(1+0.5*FORGE.bow),fb:FORGE.fireb>0});},i*140+Math.random()*90);}}
  banner(q>=1?'VOLLEY!':'Volley!');say(`${shots} bolts darken the sky over the bandits.`,'g');});}
/* timed specials: a glint in the last moment of the wind-up */
function specTry(h){const s=SPQ.find(o=>o.h===h&&o.stage===0);if(!s)return false;if(s.t<0.24&&!s.perfect){s.perfect=true;const [sx,sy]=toScreen(h.x,h.y,12);floatTxt(sx,sy,'PERFECT!');sfx.block(h);}return true;}
/* the turning point: they broke in, and you threw them out */
function tpStep(dt){const T2=TID.tp;if(!T2||T2.done||phase!=='night')return;T2.acc=(T2.acc||0)+dt;if(T2.acc<0.4)return;const step=T2.acc;T2.acc=0;
 const ringR=(ORB||120)-28,ins=U.filter(u=>u.team===1&&u.st==='ok'&&!u.ram&&Math.hypot(u.x-SQ.x,(u.y-SQ.y)/0.8)<ringR);
 if(ins.length>=6){if(ins.length>T2.max){T2.max=ins.length;const mx=ins.reduce((a,u)=>a+u.x,0)/ins.length,my=ins.reduce((a,u)=>a+u.y,0)/ins.length,a=Math.atan2(my-SQ.y,mx-SQ.x);let rn=null,rd=9;for(const r of ROADS){let d=Math.atan2(r.y-SQ.y,r.x-SQ.x)-a;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));if(d<rd){rd=d;rn=r.n;}}T2.where=rn;}T2.clear=0;return;}
 if(T2.max>=6&&ins.length===0){T2.clear+=step;if(T2.clear>=2.4){T2.done=true;turningPoint();}}else T2.clear=0;}
function turningPoint(){const T2=TID.tp;slowT=Math.max(slowT,0.9);shake=Math.max(shake,0.5);banner('The line holds!');sfx.gong();setTimeout(()=>sfx.fanfare(),500);
 for(const u of U){if(u.team===1&&u.st==='ok'&&!u.boss){u.morale-=30;}if(u.team===0&&up(u))u.morale+=20;}morale=Math.min(100,morale+6);
 const w=U.find(u=>u.kind==='war'&&up(u))||U.find(u=>u.team===0&&up(u));if(w)bark(w,pk(['They\'re running! Hold! HOLD!','That\'s it! They\'ve had enough!','The village holds!']),2.6);
 say(`They broke in on the ${T2.where||'wall'} side${T2.fb?', we fell back,':''} and we threw them out. The line holds. Morale +6.`,'g');(ARR.tps=ARR.tps||[]).push({n:dayNo,where:T2.where,fb:T2.fb});}
/* children at night: buckets first, arrows to the archers, and out of the way of bandits */
function kidNight(u,dt){let foe=null,fd=16;near(u.x,u.y,16,e=>{if(e.team===1&&up(e)){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<fd){fd=d;foe=e;}}});
 if(foe){u.bucket=null;u.arrow=null;if(Math.random()<dt*0.3)bark(u,pk(['Mama!','RUN!','Bandits!']),1.4);const a=Math.atan2(u.y-foe.y,u.x-foe.x);return [Math.cos(a)*10+(SQ.x-u.x)*0.05,Math.sin(a)*10+(SQ.y-u.y)*0.05,u.speed*1.3];}
 if(u.bucket){const g=bucketStep(u,dt);if(g)return g;}
 if(!u.arrow&&Math.random()<dt*0.25){const bows=U.filter(w=>w.team===0&&up(w)&&w.bow&&!w.tower&&(w.quiver||0)<2&&!U.some(k=>k.arrow&&k.arrow.to===w));if(bows.length)u.arrow={to:pk(bows),got:false};}
 if(u.arrow){const A=u.arrow,w=A.to;A.t=(A.t||0)+dt;if(!up(w)||A.t>30){u.arrow=null;}else{const t=A.got?w:SQ,gx=t.x-u.x,gy=t.y-u.y,d=Math.hypot(gx,gy);if(!A.got&&d<SQ.r){A.got=true;}else if(A.got&&d<(w.wall?10:5)){w.quiver=12;u.arrow=null;if(Math.random()<0.3)bark(u,pk(['Arrows!','More arrows!','Here!']),1.4);if(Math.random()<0.25)bark(w,pk(['Good lad.','Thank you! Now go!','Keep them coming!']),1.6);}return [gx,gy,u.speed*1.2];}}
 const h=u.kidHome||(u.kidHome={x:SQ.x+R(-SQ.r,SQ.r)*0.7,y:SQ.y+R(-SQ.r,SQ.r)*0.7});const gx=h.x-u.x,gy=h.y-u.y;return [gx,gy,Math.hypot(gx,gy)<2?0:u.speed];}
function cmdBar(){let el=$('cmds');if(phase!=='night'||TITLE||CINE||modalOn()){if(el)el.style.display='none';return;}if(!el){el=document.createElement('div');el.id='cmds';$('stage').appendChild(el);
  const st=document.createElement('style');st.textContent=`#cmds{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:6px;z-index:5}#cmds .pb{font-size:13px;padding:5px 10px;position:relative}#cmds .pb[disabled]{opacity:.55}#cmds .pb b{color:#ffd060;margin-right:4px}`;document.head.appendChild(st);
  el.innerHTML=`<button class="pb" data-c="b"><b>B</b>Fall back</button><button class="pb" data-c="h"><b>H</b>Hold the walls</button><button class="pb" data-c="c"><b>C</b>Sally forth</button><button class="pb" data-c="v"><b>V</b>Volley</button>`;
  el.addEventListener('pointerdown',e=>e.stopPropagation());el.addEventListener('mousedown',e=>e.stopPropagation());el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;e.stopPropagation();const c=b.dataset.c;if(c==='b')fallBack();else if(c==='h')holdWalls();else if(c==='c'){if(TID.ring&&TID.ring.kind==='sally')ringPress();else sallyForth();}else if(c==='v'){if(TID.ring&&TID.ring.kind==='volley')ringPress();else volley();}});}
 el.style.display='flex';const bs=el.querySelectorAll('[data-c]');bs[0].style.display=FB?'none':'';bs[1].style.display=FB?'':'none';bs[2].innerHTML=`<b>C</b>Sally forth${TID.cdS>0?` (${Math.ceil(TID.cdS)})`:''}`;bs[3].innerHTML=`<b>V</b>Volley${TID.cdV>0?` (${Math.ceil(TID.cdV)})`:''}`;}
addEventListener('keydown',e=>{if(modalOn()||TITLE||CINE||phase!=='night'||e.ctrlKey||e.metaKey)return;if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(k==='b')fallBack();else if(k==='h')holdWalls();else if(k==='c'){if(TID.ring&&TID.ring.kind==='sally')ringPress();else sallyForth();}else if(k==='v'){if(TID.ring&&TID.ring.kind==='volley')ringPress();else volley();}});

/* ---------- bands: bandits gather on the road out of bowshot, then charge together ---------- */
let WAVES=[];
function musterPt(W){const r=W.road,D=Math.min((typeof ORB==='number'?ORB:120)+72+8*FORGE.bow,r.k==='N'?185:205);return r.k==='W'?{x:SQ.x-D,y:SQ.y,bx:-1,by:0}:r.k==='E'?{x:SQ.x+D,y:SQ.y,bx:1,by:0}:{x:SQ.x,y:SQ.y-D*0.8,bx:0,by:-1};}
function musterSpot(u){const W=u.wave;if(!W.m)W.m=musterPt(W);const m=W.m,i=u.wslot,row=Math.floor(i/5),col=i%5;const lx=-m.by,ly=m.bx;return {x:m.x+m.bx*row*5+lx*(col-2)*4.6,y:m.y+m.by*row*5+ly*(col-2)*4.6};}
function musterStep(u,dt){const W=u.wave;let foe=false;near(u.x,u.y,18,e=>{if(e.team===0&&up(e))foe=true;});if(u.hp<(u.hp0||u.hp)*0.75){(W.hurt=W.hurt||new Set()).add(u.id);}if(foe||(W.hurt&&W.hurt.size>=3)){if(window.__dbgW){let f=null;near(u.x,u.y,18,e=>{if(e.team===0&&up(e))f=e;});console.log('WAVEGO',foe,f&&(f.name+' '+f.kind+' '+Math.round(f.x)+','+Math.round(f.y)),W.hurt&&W.hurt.size,Math.round(u.x),Math.round(u.y));}waveGo(W,'hit');return null;}
 const t=musterSpot(u),gx=t.x-u.x,gy=t.y-u.y,d=Math.hypot(gx,gy);
 if(d<2.2){u.mustered=true;u.face=Math.atan2(SQ.y-u.y,SQ.x-u.x);if(Math.random()<dt*0.04)bark(u,pk(['Come out, farmers!','We can wait all night!','Hungry yet?','Your walls look tasty.','Run now and we only take the rice!','*bangs sword on shield*','We see you!']),2);return [0,0,0];}
 return [gx,gy,d<14?u.speed*0.8:u.speed];}
function waveGo(W,why){if(W.go)return;W.go=true;W.why=why;const M=U.filter(u=>u.wave===W&&up(u));for(const u of M){u.morale=Math.min(100,u.morale+10);u.mustered=false;}
 const ld=M.find(u=>u.brute)||M[0];if(ld)bark(ld,pk(['NOW! Take everything!','Charge! Burn it all!','Kill them! Take the rice!','At them!']),2.4);
 if(SND.ctx){SND.last.taikoRoll=0;sfx.taikoRoll();}const big=M.length>=10;say(why==='hit'?`The ${W.road.n} band is stung into charging early, ${M.length} strong!`:`The ${W.road.n} band charges, ${M.length} strong!`,'d');if(big||!WAVES.some(o=>o!==W&&o.go))banner(`The ${W.road.n} band charges`);}
function wavesStep(dt){for(const W of WAVES){if(W.go)continue;const M=U.filter(u=>u.wave===W&&up(u));if(!W.seen&&M.some(u=>u.mustered)){W.seen=true;say(`Bandits are gathering on the ${W.road.n} road, just out of bowshot.`,'d');}
 const allIn=W.k>=W.n,ready=M.filter(u=>u.mustered).length;if(tNight>W.t0&&((allIn&&ready>=Math.ceil(M.length*0.8)&&M.length)||tNight-W.t0>W.n*0.4+32)){if(!W.hold){W.hold=tNight+6;const ld=M.find(u=>u.brute)||M[0];if(ld)bark(ld,pk(['Ready your blades!','On my word...','Look at them shaking!']),2.4);if(SND.ctx){SND.last.taikoRoll=0;sfx.taikoRoll();}}else if(tNight>=W.hold)waveGo(W,'ready');}}}
/* ---------- walkways and ladders ---------- */
let LADS=[],WALKS=[];
function buildWalks(){WALKS=[];for(const w of S){if(w.k!=='walkway'||!done(w))continue;const p=S.find(o=>o.id===w.on);if(!p||!done(p)||p.hp<=0)continue;let nx=-(p.y2-p.y1),ny=p.x2-p.x1;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const mx=(p.x1+p.x2)/2,my=(p.y1+p.y2)/2;if(nx*(SQ.x-mx)+ny*(SQ.y-my)<0){nx=-nx;ny=-ny;}WALKS.push({s:p,nx,ny});}}
function onWall(u){for(const w of WALKS){if(w.s.hp<=0)continue;const [d,qx,qy]=segD(u.x,u.y,w.s);if(d<5&&((u.x-qx)*w.nx+(u.y-qy)*w.ny)>0)return w;}return null;}
function plantLadder(u,s){sfx.ladder(u);const [d,qx,qy]=segD(u.x,u.y,s);let nx=-(s.y2-s.y1),ny=s.x2-s.x1;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(nx*(SQ.x-qx)+ny*(SQ.y-qy)<0){nx=-nx;ny=-ny;}
 LADS.push({id:uid++,x:qx,y:qy,s,nx,ny});u.ladder=false;u.plant=0;flowDirty=true;wallsDirty=true;say('A ladder goes up against the palisade!','d');}
function ladderStep(dt){for(const l of LADS.slice()){if(l.s.hp<=0||!S.includes(l.s)){LADS.splice(LADS.indexOf(l),1);wallsDirty=flowDirty=true;continue;}
  const pushers=U.filter(o=>o.team===0&&up(o)&&o.wall&&o.wall.s===l.s&&Math.hypot(o.x-l.x,o.y-l.y)<8);
  for(const o of pushers)if(Math.random()<dt*0.45){LADS.splice(LADS.indexOf(l),1);wallsDirty=flowDirty=true;bark(o,pk(['Push it OFF!','Over you go!','Not today!']));hist(o).pushes++;o.nightPushes=(o.nightPushes||0)+1;sfx.ladderFall(o);
   for(const e of U)if(e.team===1&&up(e)&&Math.hypot(e.x-l.x,e.y-l.y)<4.5){e.hp-=5*HPX;e.stuck=1.5;e.flash=0.15;e.x=l.x-l.nx*5;e.y=l.y-l.ny*5;if(e.hp<=0)fall(e,o);}say(`${o.name} pushes a ladder off the wall.`,'g');break;}}}
function nearRoad(u){let b=ROADS[0],bd=1e9;for(const r of ROADS){const d=Math.hypot(r.x-u.x,r.y-u.y);if(d<bd){bd=d;b=r;}}return b;}
function blood(b,ang){for(let i=0;i<4;i++)parts.push({x:b.x,y:b.y,h:5,vx:Math.cos(ang)*R(10,40)+R(-10,10),vy:Math.sin(ang)*R(10,40)+R(-10,10),vh:R(10,40),life:0.6,c:0xa01818});}
/* ---------- formations, cuts and parries ---------- */
const inWall=u=>!!(u&&u.team===0&&u.squad&&u.squad.wall&&!u.squad.bow&&!u.detached&&u.slot&&Math.hypot(u.x-u.slot.x,u.y-u.slot.y)<3.5&&u.st==='ok');
const CUTS={sword:['chop','cut','rise','thrust'],spear:['thrust','thrust','thrust','sweep'],brute:['hack','hack','cut'],bandit:['chop','cut','thrust']};
function strike(a,b,mul=1){const kind=a.kind==='war'?'sword':a.team===1?(a.brute?'brute':'bandit'):'spear',cut=pk(CUTS[kind]);a.cut=cut;
 const show=a.kind==='war'||a.brute||a===ctl||Math.random()<(a.team===0?0.25:0.12);if(show)arc(a,cut);
 if(cut==='chop'||cut==='hack')mul*=1.25;if(cut==='rise'&&a.kind==='war'){b.air=0.4;}
 hit(a,b,mul);
 if((cut==='cut'||cut==='sweep')&&a.st==='ok'){const o=U.find(e=>e!==b&&e.team!==a.team&&up(e)&&Math.hypot(e.x-a.x,e.y-a.y)<a.reach+a.r+e.r+1&&((e.x-a.x)*Math.cos(a.face)+(e.y-a.y)*Math.sin(a.face))>0);if(o)hit(a,o,mul*0.55);}}
function tryBlock(a,b){if(b.st!=='ok'||b.stuck>0)return false;const front=((a.x-b.x)*Math.cos(b.face)+(a.y-b.y)*Math.sin(b.face))>0;
 let p=b.kind==='war'?0.22+(b.lv>3?0.08:0):b.lv>=3?0.08:0.03;if(inWall(b)&&((a.x-b.x)*b.squad.nx+(a.y-b.y)*b.squad.ny)>0)p+=0.2;if(a.brute)p*=b.kind==='war'?0.7:0.4;if(!front)p*=0.3;
 let perfect=false;if(b===ctl&&b.guard&&front){p=a.brute?0.7:0.9;perfect=b.guardT<0.3;}
 if(Math.random()>=p)return false;
 b.blockT=0.3;if(perfect)sfx.block(b);a.cd+=perfect?1.2:0.25;const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;for(let i=0;i<(perfect?14:6);i++)parts.push({x:mx,y:my,h:6,vx:R(-25,25),vy:R(-25,25),vh:R(5,30),life:R(0.15,0.35),c:pk([0xfff0b0,0xffffff,0xffc040]),g:1});
 if(perfect){a.stuck=1.2;a.flash=0.15;b.riposte=1;bark(b,'Now!',1.2);}else if(Math.random()<0.08)chat(b,pk(['Clang!','Hah!','Not today.']),1.2);return true;}
const ARCN=160,arcPos=new Float32Array(ARCN*8*2*3),arcCol=new Float32Array(ARCN*8*2*3);let arcGeo=null,ARCS=[];
function initArcs(){arcGeo=new T.BufferGeometry();arcGeo.setAttribute('position',new T.BufferAttribute(arcPos,3));arcGeo.setAttribute('color',new T.BufferAttribute(arcCol,3));const m=new T.LineSegments(arcGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true}));m.frustumCulled=false;scene.add(m);}
function arc(a,cut){if(ARCS.length>=ARCN)ARCS.shift();const y0=a.wall&&phase!=='day'?6.3:0;ARCS.push({x:a.x,y:a.y,y0,f:a.face,cut,t:0,T:0.28,col:a.brute?[1,0.55,0.25]:a.team===1?[0.9,0.8,0.7]:[1,1,0.92],r:a.kind==='war'?6:a.brute?6.5:5});}
function arcStep(dt){if(!arcGeo)initArcs();let n=0;for(const A of ARCS){A.t+=dt;const k=Math.min(1,A.t/A.T),fade=1-k,fx=Math.cos(A.f),fz=Math.sin(A.f),sx=-fz,sz=fx,pts=[];
  for(let i=0;i<=8;i++){const u=i/8*Math.min(1,k*2.2);let x,y,z;
   if(A.cut==='chop'||A.cut==='hack'){const ang=Math.PI*0.95*(1-u)-0.2;x=fx*Math.cos(ang)*A.r;z=fz*Math.cos(ang)*A.r;y=3+Math.sin(ang)*A.r*1.3;}
   else if(A.cut==='rise'){const ang=-0.3+Math.PI*0.85*u;x=fx*Math.cos(ang)*A.r+sx*(u-0.5)*2;z=fz*Math.cos(ang)*A.r+sz*(u-0.5)*2;y=2+Math.sin(ang)*A.r*1.2;}
   else if(A.cut==='thrust'){x=fx*(2+u*A.r*1.2);z=fz*(2+u*A.r*1.2);y=6;}
   else{const ang=(u-0.5)*2.2;x=(fx*Math.cos(ang)+sx*Math.sin(ang))*A.r;z=(fz*Math.cos(ang)+sz*Math.sin(ang))*A.r;y=6-u*1.5;}
   pts.push([A.x+x,A.y0+y,A.y+z]);}
  for(let i=0;i<8&&n<ARCN*8;i++,n++){const o=n*6;arcPos.set([pts[i][0],pts[i][1],pts[i][2],pts[i+1][0],pts[i+1][1],pts[i+1][2]],o);const c=A.col,ff=fade*(0.4+0.6*i/8);arcCol.set([c[0]*ff,c[1]*ff,c[2]*ff,c[0]*ff,c[1]*ff,c[2]*ff],o);}}
 ARCS=ARCS.filter(A=>A.t<A.T);arcGeo.setDrawRange(0,n*2);arcGeo.attributes.position.needsUpdate=arcGeo.attributes.color.needsUpdate=true;}
function hit(a,b,mul=1){if(a.rider&&inWall(b)){a.hp-=10*HPX;a.stuck=1.2;a.flash=0.2;a.charge=false;if(Math.random()<0.4)bark(b,pk(['Hold!','Spears up!','Not through us!']),1.5);if(a.hp<=0)fall(a,b);return;}if(a.rider&&a.charge){a.charge=false;mul*=2.2;}if(b.team===0&&tryBlock(a,b)){sfx.clang(b);return;}if(Math.random()>(a.kind==='war'?0.85:0.6)*(mul>1?1.15:1)){b.flash=0.05;sfx.whoosh(b);return;}sfx.slash(b,a.brute||a.boss);if(Math.random()<0.25)sfx.grunt(b,b.team===0&&b.kind!=='war');if(b.team===0&&hasP(b,'light')&&Math.random()<1/6){b.flash=0.05;return;}let d=a.atk*R(0.7,1.3)*mul;if(a.team===0){d*=1+0.15*FORGE.weap;if(hasP(a,'heavy'))d*=1.3;if(hasM(a,'brave'))d*=1.2;if(hasM(a,'vengeful'))d*=1.35;if(U.some(f=>f!==a&&hasP(f,'inspire')&&f.team===0&&up(f)&&a.rel&&a.rel[f.name]&&a.rel[f.name]!=='rival'&&Math.hypot(f.x-a.x,f.y-a.y)<12))d*=1.15;if(hasP(a,'sweep')&&!a._sw){const o=U.find(e=>e!==b&&e.team===1&&up(e)&&Math.hypot(e.x-a.x,e.y-a.y)<a.reach+a.r+e.r);if(o){a._sw=1;hit(a,o,0.6);a._sw=0;}}}if(b.team===0)addStress(b,1.5);if(b.team===0)d*=1-0.15*FORGE.arm;if(b.team===0&&b.kind!=='war'&&b.slot&&b.st==='ok'&&!b.tgt)d*=0.7;if(b.team===0&&b.wall&&tallBetween(a,b))d*=0.45;if(inWall(a))d*=1.25;if(b.team===0&&inWall(b)){const fr=(a.x-b.x)*b.squad.nx+(a.y-b.y)*b.squad.ny>0;d*=fr?0.6:1.3;}
 if(b.team===0&&Math.random()<0.04)chat(b,pk(['Ow!','Gah!','That hurt!','Hold!']),1.4);if(a.team===0&&Math.random()<0.02)chat(a,pk(['Back, you dogs!','For the village!','Get OUT!']));
 b.hp-=d;b.flash=0.12;const ang=Math.atan2(b.y-a.y,b.x-a.x),kb=(a.brute?40:a.kind==='war'?30:14)/massOf(b);b.vx+=Math.cos(ang)*kb;b.vy+=Math.sin(ang)*kb;blood(b,ang);if(b.hp<=0)fall(b,a);}
function shoot(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y);if(a.team===0&&FORGE.bow)sfx.twang(a);else sfx.bow(a);bolts.push({fb:a.team===0&&FORGE.fireb>0,x:a.x,y:a.y,h0:a.tower?14:5,tx:b.x,ty:b.y,t:0,T:Math.max(0.15,d/120),tgt:b,by:a});}
function fall(u,by){if(!u.ram)sfx.death(u,u.team===0);if(by&&by.team===0){by.kills++;by.nightKills=(by.nightKills||0)+1;}
 if(u.team===1&&u.boss&&WL&&!WL.dead)wlBossDown(u,by);
 if(u.team===1&&u.ram){u.st='dead';u.gone=true;shake=Math.max(shake,0.6);say('The ram is smashed to kindling.','g');return;}
 if(u.team===1){u.st='dead';corpses.push(u);groundDirty=true;near(u.x,u.y,16,o=>{if(o.team===1&&o.st==='ok')o.morale-=4;});return;}
 if(hasP(u,'second')&&!u.second){u.second=true;u.hp=u.max*0.3;u.flash=0.2;bark(u,'Not yet!',2.5);say(`${u.name} gets back up!`,'g');return;}addStress(u,20);
 const kc=(u.kind==='war'?0.15:0.38)+Math.min(0.15,0.02*(dayNo-1));
 if(Math.random()<kc){u.st='dead';corpses.push(u);groundDirty=true;const where=Math.hypot(u.x-SQ.x,u.y-SQ.y)<30?'in the square':`on the ${pk(['','',''])}${dirName(u)} side`;u.cause={night:dayNo,where};fallen.push(u);grieve(u);{const fr=U.find(o=>o!==u&&up(o)&&o.rel&&o.rel[u.name]&&o.rel[u.name]!=='rival'&&Math.hypot(o.x-u.x,o.y-u.y)<40);if(fr)bark(fr,u.name.toUpperCase()+'!',3);}say(`${u.name} fell ${where}.`,'d');if(u.kind==='war')banner(`${u.name} has fallen`);}
 else{u.st='down';u.wounded=2;say(`${u.name} is down, badly hurt.`,'d');}
 if(u===ctl)release();near(u.x,u.y,18,o=>{if(o.team===0&&o.st==='ok'&&o.kind!=='war')o.morale-=6;});}
const dirName=u=>{const a=Math.atan2(u.y-SQ.y,u.x-SQ.x);return Math.abs(a)<0.8?'east':Math.abs(a)>2.3?'west':a<0?'north':'south';};
function breach(s){s.hp=0;sfx.crash({x:(s.x1+s.x2)/2,y:(s.y1+s.y2)/2});flowDirty=true;wallsDirty=true;shake=1;for(let i=0;i<14;i++)parts.push({x:L(s.x1,s.x2,Math.random()),y:L(s.y1,s.y2,Math.random()),h:4,vx:R(-40,40),vy:R(-40,40),vh:R(20,60),life:1,c:0x8a6a44});
 const k=KINDS[s.k].n.toLowerCase();if(!breach.t||tNight-breach.t>4){breach.t=tNight;say(`The ${k} is broken on the ${dirName({x:(s.x1+s.x2)/2,y:(s.y1+s.y2)/2})} side!`,'d');banner('Breach!');nightBreach=true;}}
const SPEC0={Bunta:{n:'Earthshaker',cd:12},Tetsu:{n:'One cut',cd:10},Akane:{n:'Arrow storm',cd:12},Ren:{n:'Whirlwind',cd:9}},SPEC=new Proxy(SPEC0,{get:(o,k)=>o[k]||{n:'One cut',cd:11}});
const warriors=()=>people.filter(p=>p.kind==='war'&&p.st!=='dead');
function dawn(won){for(const p of people){p.windup=false;p.fb=false;p.sallyT=0;if(p.kind==='kid'){p.team=0;p.bucket=null;p.arrow=null;}}if(TID.ring)ringDone(0);try{const tk=U.filter(u=>u.team===0&&u.kind==='vil').sort((a,b)=>(b.nightKills||0)-(a.nightKills||0))[0];ARR.ln={day:dayNo,fell:fallen.filter(f=>f.cause&&f.cause.night===dayNo).map(f=>f.name),ran:U.filter(u=>u.team===0&&u.routed&&u.st!=='dead').map(u=>u.name),top:tk?{n:tk.name,k:tk.nightKills||0}:null};}catch(e){}if(won)setTimeout(()=>sfx.bell(),300);endRaid();ARR.lastWon=!!won;U=U.filter(u=>u.team===0);ctl=null;
 const fell=fallen.filter(f=>f.cause&&f.cause.night===dayNo),down=people.filter(p=>p.st==='down');dawnMarks();
 for(const p of people)if(p.st!=='dead'){p.nights++;if(U.includes(p)&&p.nightKills)note(p,`Night ${dayNo}: felled ${p.nightKills} bandit${p.nightKills>1?'s':''}.`);if(p.st==='down')note(p,`Went down on night ${dayNo} and lived.`);if(p.kind==='vil'&&!p.wounded)gainXP(p,15+5*(p.nightKills||0));}
 const hurt=[];for(const p of down){p.st='ok';if(Math.random()<(has('infirmary')?0.25:0.45)){p.wounded=2;hurt.push(p);}else p.wounded=0;}
 if(!won){memorial(false);return;}setTimeout(()=>{wlDawn();if(dayNo===FINAL&&!ARR.ended){ARR.ended=1;memorial(true);}},60);
 morale=cl(morale+(fell.length?-fell.length*2:8),0,100);
 const top=U.filter(u=>u.nightKills).sort((a,b)=>b.nightKills-a.nightKills).slice(0,6);
 showModal(`Dawn · night ${dayNo} survived`,`${(()=>{const t=(ARR.tps||[]).find(o=>o.n===dayNo);return t?`<p class="ddinfo"><b>They broke in on the ${t.where||'wall'} side${t.fb?', we fell back to the square,':''} and we threw them out.</b></p>`:'';})()}${wlNote(fell,nightBreach)}${fell.length?`<p><b>Carved on the monument:</b></p><div class="names">${fell.map(f=>`<div>${f.name} <small>fell ${f.cause.where}</small></div>`).join('')}</div>`:'<p>Nobody died. The monument stays blank for another day.</p>'}
  ${hurt.length?`<p><b>Badly wounded:</b> ${hurt.map(p=>p.name).join(', ')}. They will rest for a day.</p>`:''}${down.length>hurt.length?`<p>${down.filter(p=>!hurt.includes(p)).map(p=>p.name).join(', ')} went down but will be back on their feet tonight.</p>`:''}${top.length?`<p><b>Most bandits felled:</b> ${top.map(u=>`${u.name} (${u.nightKills})`).join(', ')}.</p>`:''}
  ${(()=>{const L=[];for(const f of fell)for(const p of people){if(p.st==='dead'||!p.rel||!p.rel[f.name])continue;const k=p.rel[f.name];if(k==='spouse')L.push(`${p.name} has lost ${his(p)} ${spouseWord(f)}, ${f.name}.`);else if(k==='sibling')L.push(`${p.name} buried ${his(p)} sibling ${f.name}.`);else if(k==='friend'&&L.length<6)L.push(`${p.name} sits by ${f.name}'s name a long time.`);else if(k==='rival'&&Math.random()<0.5)L.push(`${p.name} never liked ${f.name}, but takes it hard all the same.`);}return L.length?`<p><b>The living:</b> ${L.slice(0,7).join(' ')}</p>`:'';})()}
  <p>Broken walls stay broken until builders repair them. Tomorrow night will bring more of them.</p>`,[{l:`Day ${dayNo+1}`,fn:()=>{dayNo++;for(const p of people)if(p.wounded){p.wounded=Math.max(0,p.wounded-(has('infirmary')?2:1)-(p.nursed?1:0));p.nursed=false;}startDay(false);}}]);}
/* ---------- save ---------- */
function save(){try{localStorage.setItem('nis_save',JSON.stringify({v:1,ARR,WL,raid:{burnt:HOUSES.map(h=>h.burnt?1:0),last:lastCap,seen:capSeen},dayNo,rice,bamboo,morale,jobs,FORGE,S:S.map(o=>Object.assign({},o,{q:undefined,occ:undefined,mesh:undefined,light:undefined})),bodies:corpses.filter(b=>b.team===1).map(b=>({x:b.x,y:b.y,row:b.row,face:b.face,sc:b.sc,age:b.age||0,team:1})),sqId,SQS:SQS.map(q=>({id:q.id,bow:q.bow,col:q.col,wall:q.wall})),people:people.map(p=>({name:p.name,kind:p.kind,quirk:p.quirk,lv:p.lv,xp:p.xp,kills:p.kills,wounded:p.wounded,st:p.st==='dead'?'dead':'ok',nights:p.nights,cause:p.cause,x:p.x,y:p.y,rel:p.rel,sqId:p.sqId,mood:p.mood,parent:p.parent,griefs:p.griefs,promoted:p.promoted,job:p.job,sick:p.sick,burned:p.burned,age:p.age,persona:p.persona,why:p.why,story:p.story,hist:p.hist,foreman:p.foreman,jobDays:p.jobDays,lastJob:p.lastJob,sameDays:p.sameDays,aff:p.aff,stress:p.stress,marks:p.marks,perks:p.perks,vengeFor:p.vengeFor}))}));}catch(e){console.error(e);}}
function load(){const D=JSON.parse(localStorage.getItem('nis_save'));ARR=D.ARR||{};WL=D.WL||null;if(!WL)newWarlord(null);if(D.raid){lastCap=D.raid.last||null;capSeen=D.raid.seen||{};(D.raid.burnt||[]).forEach((b,i)=>{if(HOUSES[i])HOUSES[i].burnt=!!b;});}dayNo=D.dayNo;rice=D.rice;bamboo=D.bamboo;morale=D.morale;jobs=Object.assign({smith:0},D.jobs);if(D.FORGE){FORGE=D.FORGE;if(FORGE.fireb===undefined)FORGE={weap:Math.min(2,FORGE.weap||0),arm:Math.min(2,FORGE.arm||0),bow:Math.min(1,FORGE.bow||0),fireb:0,cur:null,pts:0};}S=D.S;people=[];fallen=[];PET=[];SQS=(D.SQS||[]).map(q=>Object.assign({},q));sqId=D.sqId||SQS.length+1;
 for(const d of D.people){const p=mkPerson({name:d.name,kind:d.kind,quirk:d.quirk,lv:d.lv,promoted:d.promoted,C:d.kind==='war'&&!d.promoted?WARC(d.name):undefined,x:d.x,y:d.y});Object.assign(p,{xp:d.xp,kills:d.kills,wounded:d.wounded,st:d.st,nights:d.nights,cause:d.cause,rel:d.rel||{},sqId:d.sqId,mood:d.mood||0,parent:d.parent,griefs:d.griefs,job:d.job,sick:d.sick,burned:d.burned,age:d.age,persona:d.persona,why:d.why,story:d.story,hist:d.hist,foreman:d.foreman,jobDays:d.jobDays,lastJob:d.lastJob,sameDays:d.sameDays,aff:d.aff||{},stress:d.stress||0,marks:d.marks||[],perks:d.perks||[],vengeFor:d.vengeFor});setStats(p);setStats(p);p.hp=p.max;if(p.st==='dead')fallen.push(p);}
 corpses=(D.bodies||[]).map(b=>Object.assign({},b));for(const p of people)if(p.st==='dead'&&!p.burned){p.age=p.age||0;corpses.push(p);}decals=[];
 for(const w of warriors())w.pers=PERSN(w);rebake();wallsDirty=flowDirty=groundDirty=true;startDay(true);say(`Welcome back. Day ${dayNo}.`,'g');}
/* ---------- three.js ---------- */
const renderer=new T.WebGLRenderer({antialias:false});renderer.setPixelRatio(Math.min(MOB.on?1.5:2,devicePixelRatio));$('stage').prepend(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,1,2400);scene.fog=new T.Fog(0,320,1000);
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();sun.position.set(-200,300,120);scene.add(hemi,sun);
const torches=[];for(const p of [[FIRE.x,FIRE.y]]){const l=new T.PointLight(0xff9040,0,110,1.6);l.position.set(p[0],10,p[1]);scene.add(l);torches.push(l);}
const SKY={day:{bg:[0x9ab8d0],fog:0xa8c0d0,h:[0xdde8ff,0x4a5a30,0.95],s:[0xfff0d8,0.9],tint:[1,1,1],torch:0.3},dusk:{bg:[0x4a3048],fog:0x4a3448,h:[0x9a7aa8,0x2a2a20,0.75],s:[0xff9a5a,0.75],tint:[0.95,0.82,0.8],torch:1},night:{bg:[0x161428],fog:0x1c1830,h:[0x6a6a98,0x1a1a14,0.6],s:[0x98a8ff,0.4],tint:[0.78,0.78,0.95],torch:1.8}};
const cA=new T.Color(),cB=new T.Color();function mixSky(a,b,k){const A=SKY[a],B=SKY[b];scene.background=cA.set(A.bg[0]).lerp(cB.set(B.bg[0]),k).clone();scene.fog.color.copy(cA.set(A.fog).lerp(cB.set(B.fog),k));
 hemi.color.copy(cA.set(A.h[0]).lerp(cB.set(B.h[0]),k));hemi.groundColor.copy(cA.set(A.h[1]).lerp(cB.set(B.h[1]),k));hemi.intensity=L(A.h[2],B.h[2],k);sun.color.copy(cA.set(A.s[0]).lerp(cB.set(B.s[0]),k));sun.intensity=L(A.s[1],B.s[1],k);
 spriteMat.uniforms.tint.value.set(L(A.tint[0],B.tint[0],k),L(A.tint[1],B.tint[1],k),L(A.tint[2],B.tint[2],k));spriteMat.uniforms.fogC.value.copy(scene.fog.color);for(const t of torches)t.intensity=L(A.torch,B.torch,k);}
// ---------- pixel textures and seasons ----------
const SEASON_LEN=5,SEASONS=[
 {n:'Spring',farm:1.1,night:1,rainP:0.45,eat:1,d:'Blossom on the trees and rain in the air. On rainy days the ground turns to mud and building goes slower.'},
 {n:'Summer',farm:1,night:1,rainP:0.05,eat:1,d:'Long, hot days. The fields are green and the evenings are full of fireflies.'},
 {n:'Autumn',farm:1.6,night:1.15,rainP:0.15,eat:1,d:'Harvest time. Farming brings in far more rice. The bandits know it too, and come in greater numbers.'},
 {n:'Winter',farm:0,night:1.25,rainP:0,eat:1.4,d:'Snow. The fields freeze and nothing grows. People eat more to stay warm, and the bandits are desperate: bigger raids, colder nights.'}];
const seasonIdx=d=>Math.floor((d-1)/SEASON_LEN)%4,SEA=()=>SEASONS[seasonIdx(dayNo)];let RAIN=false,artSeason=-1;
let srs=7;const srnd=()=>{srs=(srs*16807)%2147483647;return srs/2147483647;};
function mkTex(w,h,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);return {c,g:c.getContext('2d'),t};}
const PT={plank:mkTex(16,16),thatch:mkTex(16,16,[3,2]),plaster:mkTex(16,16),bark:mkTex(8,16,[1,2]),leafA:mkTex(16,16,[2,1]),leafB:mkTex(16,16,[2,1]),stone:mkTex(16,16),bamboo:mkTex(8,16,[1,3]),door:mkTex(8,16),cloth:mkTex(8,8)};
const dots=(g,w,h,n,cols,sw=1,sh=1)=>{for(let i=0;i<n;i++){g.fillStyle=cols[(srnd()*cols.length)|0];g.fillRect((srnd()*w)|0,(srnd()*h)|0,sw,sh);}};
function paintTextures(si){srs=7;const snow=si===3,P=PT;
 {const {g}=P.plank,C=['#8a6a44','#7a5a38','#9a7a4e','#86643e'];for(let x=0;x<16;x+=4){g.fillStyle=C[(x/4)%4];g.fillRect(x,0,4,16);g.fillStyle='#5a3e26';g.fillRect(x,0,1,16);for(let y=0;y<16;y++)if(srnd()<0.1){g.fillStyle='#6a4a2e';g.fillRect(x+1+((srnd()*2)|0),y,1,1);}}g.fillStyle='#4a3020';g.fillRect(2,5,1,1);g.fillRect(10,11,1,1);if(snow){g.fillStyle='#e8eef4';g.fillRect(0,0,16,2);dots(g,16,3,8,['#ffffff','#d8e0e8']);}}
 {const {g}=P.thatch;g.fillStyle=snow?'#dfe6ee':'#a88a4a';g.fillRect(0,0,16,16);for(let y=0;y<16;y+=3)for(let x=0;x<16;x++){g.fillStyle=snow?(srnd()<0.7?'#f4f8fc':'#b8c0c8'):srnd()<0.5?'#c0a058':'#8a6e38';if(srnd()<0.7)g.fillRect(x,y+((srnd()*2)|0),1,2);}g.fillStyle=snow?'#a8b0b8':'#6a5228';for(let y=2;y<16;y+=3)g.fillRect(0,y,16,1);if(si===0)dots(g,16,16,3,['#7a9a4a']);}
 {const {g}=P.plaster;g.fillStyle='#d8c8a8';g.fillRect(0,0,16,16);dots(g,16,16,22,['#cbb994','#e4d6b8'],2,1);g.fillStyle='#4a3020';g.fillRect(0,0,16,2);g.fillRect(0,0,2,16);g.fillRect(0,9,16,1);g.fillStyle='#2a1e16';g.fillRect(9,3,5,4);g.fillStyle='#c8b080';g.fillRect(11,3,1,4);g.fillRect(9,5,5,1);}
 {const {g}=P.bark;g.fillStyle='#5a3e28';g.fillRect(0,0,8,16);dots(g,8,16,30,['#4a3020','#6a4a32']);g.fillStyle='#3a2416';g.fillRect(2,0,1,16);g.fillRect(5,0,1,16);if(snow)dots(g,8,16,6,['#e8eef4']);}
 {const {g}=P.leafA;g.fillStyle=snow?'#2a3e26':'#2a4424';g.fillRect(0,0,16,16);dots(g,16,16,70,['#335230','#22381e','#3e5e34'],2,1);if(snow){dots(g,16,16,40,['#f0f4f8','#dde4ec'],2,1);}}
 {const {g}=P.leafB;const pal=[['#3e6a30','#56843c','#2e5224','#ffc0d8','#f8e0ec','#ffffff'],['#3a6a2a','#4e8436','#2a5220','#5e9440'],['#c8601e','#e08a2a','#a83a1a','#f0b040','#8a3a18'],['#6a5a4a','#4a3e32','#f0f4f8','#ffffff','#dde4ec']][si];
  g.fillStyle=pal[0];g.fillRect(0,0,16,16);dots(g,16,16,70,pal.slice(0,si===0?3:pal.length),2,1+((srnd()*2)|0));if(si===0)dots(g,16,16,26,pal.slice(3),1,1);}
 {const {g}=P.stone;g.fillStyle='#8a8a84';g.fillRect(0,0,16,16);dots(g,16,16,30,['#7a7a74','#9a9a92','#6e6e68'],2,1);g.fillStyle='#5a5a56';g.fillRect(0,7,16,1);g.fillRect(7,0,1,7);g.fillRect(3,8,1,8);if(si===0||si===1)dots(g,16,16,5,['#5a7a3a']);if(snow){g.fillStyle='#eef2f6';g.fillRect(0,0,16,2);}}
 {const {g}=P.bamboo;g.fillStyle=snow?'#8a9a6a':'#7aa04a';g.fillRect(0,0,8,16);g.fillStyle=snow?'#a8b888':'#94bc5a';g.fillRect(1,0,2,16);g.fillStyle='#4a6a2a';g.fillRect(0,5,8,1);g.fillRect(0,12,8,1);if(si===2)dots(g,8,16,4,['#c0a040']);}
 {const {g}=P.door;g.fillStyle='#4a3020';g.fillRect(0,0,8,16);g.fillStyle='#5a3e26';g.fillRect(1,1,6,14);g.fillStyle='#3a2416';g.fillRect(4,1,1,14);g.fillStyle='#c8a050';g.fillRect(5,8,1,1);}
 {const {g}=P.cloth;g.fillStyle='#e8d8c0';g.fillRect(0,0,8,8);g.fillStyle='#4a6a9a';g.fillRect(0,2,8,1);g.fillRect(0,5,8,1);}
 for(const k in PT)PT[k].t.needsUpdate=true;}
const TM={};for(const k of ['plank','thatch','plaster','bark','leafA','leafB','stone','bamboo','door','cloth'])TM[k]=new T.MeshLambertMaterial({map:PT[k].t});
const texFor=c=>({0x6a4a2e:'plank',0x8a6a44:'plank',0x4a3020:'plank',0x9a7a52:'plank',0x7a5a38:'plank',0xa88a4a:'thatch',0x5a4a3a:'thatch',0x3a3430:'thatch',0xb8a888:'plaster',0xe8e0d0:'plaster',0xd8d0b8:'plaster',0x8a8a84:'stone',0x6a5a4a:'stone',0x5a5a56:'stone',0x2a2a2e:'stone',0x5a3e28:'bark'})[c];
// ground: one pixel per pace, coloured by the season
const GK=2,gcv=document.createElement('canvas');gcv.width=W*GK;gcv.height=H*GK;const g=gcv.getContext('2d');g.imageSmoothingEnabled=false;
const base=document.createElement('canvas');base.width=W;base.height=H;
function paintGround(si){const b=base.getContext('2d'),id=b.createImageData(W,H),d=id.data;let rs2=11;const r2=()=>{rs2=(rs2*16807)%2147483647;return rs2/2147483647;};
 const GR=[[76,108,52],[72,104,46],[96,104,50],[214,222,230]][si],GV=[[8,10,5],[6,9,4],[9,8,5],[12,12,10]][si];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,n=Math.sin(x*0.13+y*0.07)+Math.sin(x*0.031-y*0.05)*2+r2()*0.9;let r=GR[0]+n*GV[0],gg=GR[1]+n*GV[1],bb=GR[2]+n*GV[2];
  const sp=r2();if(si===0&&sp<0.005){[r,gg,bb]=sp<0.0025?[240,200,220]:[250,244,220];}else if(si===1&&sp<0.006){[r,gg,bb]=[220,200,80];}else if(si===2&&sp<0.03){[r,gg,bb]=sp<0.015?[200,100,40]:[220,150,50];}else if(si===3&&sp<0.02){[r,gg,bb]=[180,190,200];}
  const f=FIELDS.find(f=>x>f.x&&x<f.x+f.w&&y>f.y&&y<f.y+f.h);if(f){const row=((y-f.y)>>2)%2,ed=x===f.x+1||y===f.y+1||x===f.x+f.w-1||y===f.y+f.h-1;
   if(ed){r=110;gg=92;bb=60;}else if(si===0){r=row?96:70;gg=row?140:120;bb=row?90:130;}else if(si===1){r=row?82:66;gg=row?140:112;bb=row?50:44;}else if(si===2){r=row?214:180;gg=row?176:140;bb=row?70:50;}else{r=row?200:170;gg=row?204:160;bb=row?210:140;}}
  if(Math.hypot(x-GROVE.x,(y-GROVE.y)/0.8)<GROVE.r+4&&si!==3){r=58+n*3;gg=82+n*4;bb=42;}
  if(onRoad(x+Math.sin(y*0.05)*3,y+Math.sin(x*0.04)*3,6)){const s=si===3&&r2()<0.5;r=s?220:140+n*5;gg=s?224:118+n*4;bb=s?230:84+n*3;}if(Math.hypot(x-SQ.x,y-SQ.y)<SQ.r+6){r=150+n*4;gg=130+n*4;bb=94+n*3;if(((x+y)&7)===0){r-=18;gg-=18;bb-=14;}}
  if(Math.hypot(x-FIRE.x,y-FIRE.y)<9){r=104+n*4;gg=86+n*3;bb=62;}d[i]=r;d[i+1]=gg;d[i+2]=bb;d[i+3]=255;}b.putImageData(id,0,0);}
const gtex=new T.CanvasTexture(gcv);gtex.magFilter=T.NearestFilter;gtex.anisotropy=8;
const outerG=new T.MeshLambertMaterial({color:0x2e4a26});{const gr=new T.Mesh(new T.PlaneGeometry(W+900,H+900),outerG);gr.rotation.x=-Math.PI/2;gr.position.set(W/2,-0.06,H/2);scene.add(gr);
 const f=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshLambertMaterial({map:gtex}));f.rotation.x=-Math.PI/2;f.position.set(W/2,0,H/2);scene.add(f);}
function drawGround(){g.drawImage(base,0,0,gcv.width,gcv.height);const k=GK;g.strokeStyle='#e8b84a55';g.lineWidth=2;g.beginPath();g.arc(SQ.x*k,SQ.y*k,SQ.r*k,0,7);g.stroke();
 for(const s of S){if(s.k==='pit'){g.fillStyle=done(s)?(s.hp>0?'#2a1c1088':'#3a1010'):'#5a4a3044';g.beginPath();g.arc(s.x*k,s.y*k,s.r*k,0,7);g.fill();}if(s.k==='spikes'){g.fillStyle='#3a2a1a55';g.beginPath();g.arc(s.x*k,s.y*k,s.r*k,0,7);g.fill();}}
 for(const d of decals){g.fillStyle=d.c;g.fillRect(d.x*k,d.y*k,d.s*k,d.s*k);}
 for(const u of corpses){if(u.carried)continue;g.save();g.translate(u.x*k,u.y*k);if(Math.cos(u.face)<0)g.scale(-1,1);const s=k*PX*u.sc;g.drawImage(atlas,13*BAKE.FW,u.row*BAKE.FH,BAKE.FW,BAKE.FH,-BAKE.FW*s/2,-(BAKE.FH-6)*s,BAKE.FW*s,BAKE.FH*s);g.restore();}
 gtex.needsUpdate=true;groundDirty=false;}
function applySeason(force){const si=seasonIdx(dayNo);if(si===artSeason&&!force)return;artSeason=si;paintTextures(si);paintGround(si);groundDirty=true;outerG.color.set([0x3a5a2c,0x34522a,0x5a5a30,0xc8d0d8][si]);
 for(const h of HAYS)h.visible=si===2;for(const c of CLOTHES)c.visible=si!==3;}
// trees, bamboo, houses, props
const tmpO=new T.Object3D(),tmpC=new T.Color();const HAYS=[],CLOTHES=[],LANTERNS=[],SMOKERS=[];
{const trunk=new T.InstancedMesh(new T.CylinderGeometry(0.2,0.26,1,6),TM.bark,TREES.length),cones=[0,1,2].map(i=>new T.InstancedMesh(new T.ConeGeometry(1,1,7),TREES.length?(i%2?TM.leafB:TM.leafA):TM.leafA,TREES.length));
 // about half the trees are broadleaf (blossom, autumn colour, bare in winter); the rest are pines
 const pine=TREES.map((t,j)=>((j*7919)%10)<5),A=[0,1,2].map(i=>new T.InstancedMesh(new T.ConeGeometry(1,1,7),TM.leafB,TREES.length));
 let na=0,np=0;TREES.forEach((t,j)=>{const h=t.r*3.2;tmpO.rotation.set(0,j,0);tmpO.position.set(t.x,h*0.22,t.y);tmpO.scale.set(t.r,h*0.45,t.r);tmpO.updateMatrix();trunk.setMatrixAt(j,tmpO.matrix);
  for(let i=0;i<3;i++){tmpO.position.set(t.x,h*(0.42+i*0.2),t.y);tmpO.scale.set(t.r*(1.1-i*0.25)*(pine[j]?1:1.15),h*0.45*(pine[j]?1:0.8),t.r*(1.1-i*0.25)*(pine[j]?1:1.15));tmpO.updateMatrix();if(pine[j])cones[i].setMatrixAt(np,tmpO.matrix);else A[i].setMatrixAt(na,tmpO.matrix);}if(pine[j])np++;else na++;});
 cones.forEach(c=>{c.material=TM.leafA;c.count=np;});A.forEach(c=>c.count=na);scene.add(trunk,...cones,...A);
 const st=new T.InstancedMesh(new T.CylinderGeometry(0.35,0.4,1,5),TM.bamboo,STALKS.length);STALKS.forEach((s,j)=>{tmpO.rotation.set(R(-0.08,0.08),0,R(-0.08,0.08));tmpO.position.set(s.x,s.h/2,s.y);tmpO.scale.set(1,s.h,1);tmpO.updateMatrix();st.setMatrixAt(j,tmpO.matrix);});scene.add(st);
 const lanM=()=>new T.MeshBasicMaterial({color:0x6a3a2a});
 HOUSES.forEach((h,i)=>{const body=new T.Mesh(new T.BoxGeometry(h.w,8,h.h),TM.plaster);body.position.set(h.x+h.w/2,4,h.y+h.h/2);scene.add(body);const dg=Math.hypot(h.w,h.h);const roof=new T.Mesh(new T.ConeGeometry(dg/2*1.08,9,4),TM.thatch);roof.rotation.y=Math.PI/4;roof.scale.set(h.w/dg*1.42,1,h.h/dg*1.42);roof.position.set(h.x+h.w/2,12.5,h.y+h.h/2);scene.add(roof);h.roof=roof;h.body=body;
  const door=new T.Mesh(new T.BoxGeometry(3,5,0.4),TM.door);door.position.set(h.x+h.w/2,2.5,h.y+h.h+0.2);scene.add(door);
  const eave=new T.Mesh(new T.BoxGeometry(h.w+2,0.5,1.6),TM.plank);eave.position.set(h.x+h.w/2,8.2,h.y+h.h+0.6);scene.add(eave);
  if(i%2===0){const lm=lanM();const lan=new T.Mesh(new T.BoxGeometry(1.1,1.6,1.1),lm);lan.position.set(h.x+h.w/2+2.6,6.6,h.y+h.h+1.2);scene.add(lan);LANTERNS.push(lm);}
  if(i%3===0)SMOKERS.push({x:h.x+h.w*0.3,y:h.y+h.h*0.4,t:R(0,3)});});
 // stone lanterns round the square, rocks, a scarecrow and a fence for each field, haystacks for autumn, a washing line
 for(const a of [0.8,2.4,3.9,5.5]){const x=SQ.x+Math.cos(a)*(SQ.r+5),y=SQ.y+Math.sin(a)*(SQ.r+5);if(inHouse(x,y,2))continue;const b=new T.Mesh(new T.BoxGeometry(1.6,3,1.6),TM.stone);b.position.set(x,1.5,y);const lm=lanM();const l=new T.Mesh(new T.BoxGeometry(1.4,1.2,1.4),lm);l.position.set(x,3.6,y);const c=new T.Mesh(new T.ConeGeometry(1.6,1.2,4),TM.stone);c.rotation.y=Math.PI/4;c.position.set(x,4.8,y);scene.add(b,l,c);LANTERNS.push(lm);}
 let rr=5;const rnd2=()=>{rr=(rr*16807)%2147483647;return rr/2147483647;};const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),TM.stone,40);let nr=0;
 for(let i=0;i<120&&nr<40;i++){const x=rnd2()*W,y=rnd2()*H;if(onRoad(x,y,8)||inHouse(x,y,3)||FIELDS.some(f=>x>f.x-3&&x<f.x+f.w+3&&y>f.y-3&&y<f.y+f.h+3)||Math.hypot(x-SQ.x,y-SQ.y)<30)continue;const s=0.6+rnd2()*1.6;tmpO.position.set(x,s*0.4,y);tmpO.rotation.set(rnd2()*3,rnd2()*3,0);tmpO.scale.set(s*1.3,s*0.8,s);tmpO.updateMatrix();rocks.setMatrixAt(nr++,tmpO.matrix);}rocks.count=nr;scene.add(rocks);
 const posts=new T.InstancedMesh(new T.BoxGeometry(0.4,2.2,0.4),TM.plank,400);let npo=0;const railG=[];
 for(const f of FIELDS){const pts=[[f.x,f.y],[f.x+f.w,f.y],[f.x+f.w,f.y+f.h],[f.x,f.y+f.h],[f.x,f.y]];for(let k=0;k<4;k++){const [x1,y1]=pts[k],[x2,y2]=pts[k+1],Ln=Math.hypot(x2-x1,y2-y1),n=Math.round(Ln/5);
   for(let i=0;i<n;i++){const t=i/n,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;if(onRoad(x,y,7))continue;tmpO.position.set(x,1.1,y);tmpO.rotation.set(0,0,0);tmpO.scale.set(1,1,1);tmpO.updateMatrix();if(npo<400)posts.setMatrixAt(npo++,tmpO.matrix);}
   const rl=new T.Mesh(new T.BoxGeometry(Ln,0.25,0.25),TM.plank);rl.position.set((x1+x2)/2,1.6,(y1+y2)/2);rl.rotation.y=-Math.atan2(y2-y1,x2-x1);scene.add(rl);}
  const sx=f.x+f.w*0.6,sy=f.y+f.h*0.4,pole=new T.Mesh(new T.BoxGeometry(0.4,6,0.4),TM.plank);pole.position.set(sx,3,sy);const arm=new T.Mesh(new T.BoxGeometry(4,0.4,0.4),TM.plank);arm.position.set(sx,4.4,sy);
  const coat=new T.Mesh(new T.BoxGeometry(2.2,2.4,0.9),TM.cloth);coat.position.set(sx,3.8,sy);const hat=new T.Mesh(new T.ConeGeometry(1.8,1,8),TM.thatch);hat.position.set(sx,6.4,sy);scene.add(pole,arm,coat,hat);
  for(let k=0;k<2;k++){const hy=new T.Mesh(new T.ConeGeometry(2.2,3.2,7),TM.thatch);hy.position.set(f.x+4+k*7,1.6,f.y+f.h+4);scene.add(hy);HAYS.push(hy);}}
 posts.count=npo;scene.add(posts);
 {const h1=HOUSES[0],h2=HOUSES[1];if(h1&&h2){const a={x:h1.x+h1.w,y:h1.y+h1.h+3},b={x:h2.x,y:h2.y+h2.h+3},Ln=Math.hypot(b.x-a.x,b.y-a.y);if(Ln<60){const line=new T.Mesh(new T.BoxGeometry(Ln,0.12,0.12),new T.MeshBasicMaterial({color:0x3a2a20}));line.position.set((a.x+b.x)/2,6,(a.y+b.y)/2);line.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);scene.add(line);CLOTHES.push(line);
  for(let i=1;i<5;i++){const t=i/5,cm=new T.MeshLambertMaterial({color:[0xe8d8c0,0x8aa8d0,0xd8a0a0,0xe8e0a0][i%4],side:T.DoubleSide});const cl=new T.Mesh(new T.PlaneGeometry(1.8,2.2),cm);cl.position.set(a.x+(b.x-a.x)*t,4.9,a.y+(b.y-a.y)*t);cl.rotation.y=-Math.atan2(b.y-a.y,b.x-a.x);scene.add(cl);CLOTHES.push(cl);}}}}
 for(let i=0;i<5;i++){const lg=new T.Mesh(new T.CylinderGeometry(0.35,0.35,4,5),TM.bark);lg.rotation.z=Math.PI/2;lg.rotation.y=i/5*Math.PI;lg.position.set(FIRE.x,0.4,FIRE.y);scene.add(lg);}
 for(const st of SEATS){const lg=new T.Mesh(new T.CylinderGeometry(0.7,0.7,2.4,6),TM.bark);lg.rotation.z=Math.PI/2;lg.rotation.y=Math.atan2(st.y-FIRE.y,st.x-FIRE.x);lg.position.set(st.x+(st.x-FIRE.x)*0.15,0.5,st.y+(st.y-FIRE.y)*0.15);scene.add(lg);}
 const mon=new T.Mesh(new T.BoxGeometry(3,9,1.4),TM.stone);mon.position.set(SQ.x,4.5,SQ.y);scene.add(mon);}
// weather and the little things in the air
const WXN=700,wxGeo=new T.BufferGeometry(),wxPos=new Float32Array(WXN*3),wxCol=new Float32Array(WXN*3);wxGeo.setAttribute('position',new T.BufferAttribute(wxPos,3));wxGeo.setAttribute('color',new T.BufferAttribute(wxCol,3));
const wxPts=new T.Points(wxGeo,new T.PointsMaterial({size:0.9,vertexColors:true}));wxPts.frustumCulled=false;scene.add(wxPts);const WXP=[...Array(WXN)].map(()=>({x:R(-110,110),y:R(0,60),z:R(-80,80),s:Math.random()}));
function weatherStep(dt,now){const si=seasonIdx(dayNo),nightish=phase!=='day'||clock>0.85;let n=RAIN?WXN:si===3?420:si===0?90:si===2?110:nightish?60:0,k=0;const T2=now/1000;
 for(let i=0;i<WXN;i++){const w=WXP[i];if(i>=n){wxPos[i*3+1]=-50;continue;}
  if(RAIN){w.y-=dt*90;w.x-=dt*12;}else if(si===3){w.y-=dt*(6+w.s*6);w.x+=Math.sin(T2*1.3+w.s*9)*dt*4;}else if(si===1){w.x+=Math.sin(T2*0.8+w.s*20)*dt*3;w.z+=Math.cos(T2*0.7+w.s*13)*dt*3;w.y=2+w.s*6+Math.sin(T2+w.s*30)*1.5;}else{w.y-=dt*(4+w.s*4);w.x+=dt*(5+Math.sin(T2*2+w.s*7)*7);}
  if(w.y<0||w.x>110||w.x<-110){w.y=si===1?2:R(30,60);w.x=R(-110,110);w.z=R(-80,80);}
  wxPos[i*3]=cam.tx+w.x;wxPos[i*3+1]=w.y;wxPos[i*3+2]=cam.tz+w.z;const c=RAIN?[0.6,0.66,0.75]:si===3?[0.95,0.97,1]:si===0?(w.s<0.5?[1,0.78,0.86]:[1,0.95,0.97]):si===2?(w.s<0.5?[0.85,0.4,0.15]:[0.9,0.62,0.2]):[0.85,1,0.4];
  wxCol[i*3]=c[0];wxCol[i*3+1]=c[1];wxCol[i*3+2]=c[2];k++;}
 wxPts.material.size=RAIN?0.7:si===1?0.8:1.1;wxGeo.attributes.position.needsUpdate=wxGeo.attributes.color.needsUpdate=true;
 // chimney smoke in the morning and evening (and all day in winter); lanterns glow at night
 const smoky=si===3||clock<0.2||clock>0.75||phase!=='day';if(smoky)for(const s of SMOKERS){s.t-=dt;if(s.t<=0){s.t=R(0.25,0.6);parts.push({x:s.x+R(-0.5,0.5),y:s.y+R(-0.5,0.5),h:14,vx:R(-1,2),vy:R(-1,1),vh:R(5,8),life:R(1.6,2.6),c:0x9a9490,g:-0.2});}}
 const glow=phase==='day'?Math.max(0,(clock-0.8)/0.2):1;for(const m of LANTERNS)m.color.setRGB(0.42+0.58*glow,0.23+0.5*glow,0.16+0.12*glow);}
// structures: stakes (instanced), ghost stakes, spikes, buildings
const stakeGeo=new T.CylinderGeometry(0.55,0.65,1,5);stakeGeo.translate(0,0.5,0);
const stakes=new T.InstancedMesh(stakeGeo,new T.MeshLambertMaterial({map:PT.bark.t,color:0xffffff}),5000);stakes.frustumCulled=false;stakes.setColorAt(0,new T.Color(1,1,1));stakes.count=0;scene.add(stakes);
const ghosts=new T.InstancedMesh(stakeGeo,new T.MeshBasicMaterial({color:0xe8d8a8,transparent:true,opacity:0.28,depthWrite:false}),3000);ghosts.frustumCulled=false;ghosts.count=0;scene.add(ghosts);
const WHITE3=new T.Color(1,1,1);const boardGeo=new T.BoxGeometry(1,1,1);boardGeo.translate(0,0.5,0);const boards=new T.InstancedMesh(boardGeo,new T.MeshLambertMaterial({map:PT.plank.t,color:0xffffff}),600);boards.count=0;boards.frustumCulled=false;scene.add(boards);let bldMeshes=[];const planks=new T.InstancedMesh(new T.BoxGeometry(1,0.6,3),new T.MeshLambertMaterial({map:PT.plank.t,color:0xffffff}),1500);planks.setColorAt(0,new T.Color(1,1,1));planks.count=0;planks.frustumCulled=false;scene.add(planks);
const railGeo=new T.BoxGeometry(1,1,1);railGeo.translate(0,0.5,0);const rails=new T.InstancedMesh(railGeo,TM.plank,2800);rails.count=0;rails.frustumCulled=false;scene.add(rails);
function mkBuilding(s){const grp=new T.Group(),m=c=>texFor(c)?TM[texFor(c)]:new T.MeshLambertMaterial({color:c,flatShading:true});
 if(s.k==='tower'){for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3]]){const p=new T.Mesh(new T.BoxGeometry(0.9,14,0.9),m(0x6a4a2e));p.position.set(dx,7,dz);grp.add(p);}const pl=new T.Mesh(new T.BoxGeometry(8,1,8),m(0x8a6a44));pl.position.y=13;grp.add(pl);const rf=new T.Mesh(new T.ConeGeometry(6.4,4,4),m(0xa88a4a));rf.rotation.y=Math.PI/4;rf.position.y=19;grp.add(rf);}
 else if(s.k==='shrine'){for(const dx of [-4,4]){const p=new T.Mesh(new T.CylinderGeometry(0.6,0.6,9,6),m(0xc8402e));p.position.set(dx,4.5,0);grp.add(p);}for(const [y,w] of [[9,12],[7.5,10]]){const b=new T.Mesh(new T.BoxGeometry(w,0.9,1),m(y===9?0x2a1e16:0xc8402e));b.position.y=y;grp.add(b);}const st=new T.Mesh(new T.BoxGeometry(4,3,3),m(0x8a8a84));st.position.set(0,1.5,-4);grp.add(st);}
 else if(s.k==='latrine'){const b=new T.Mesh(new T.BoxGeometry(4,6.5,4),m(0x8a6a44));b.position.y=3.25;grp.add(b);const rf=new T.Mesh(new T.BoxGeometry(5,0.6,5),m(0x5a4a3a));rf.position.y=6.8;grp.add(rf);const a=Math.atan2(SQ.y-s.y,SQ.x-s.x),d=new T.Mesh(new T.BoxGeometry(0.3,4.5,2.2),m(0x4a3020));d.position.set(Math.cos(a)*2.05,2.3,Math.sin(a)*2.05);d.rotation.y=-a;grp.add(d);const moon=new T.Mesh(new T.CircleGeometry(0.35,8),new T.MeshBasicMaterial({color:0xf0e0a0}));moon.position.set(Math.cos(a)*2.25,4,Math.sin(a)*2.25);moon.rotation.y=Math.PI/2-a;grp.add(moon);}
 else if(s.k==='smithy'){const b=new T.Mesh(new T.BoxGeometry(14,6,10),m(0x6a5a4a));b.position.y=3;grp.add(b);const rf=new T.Mesh(new T.ConeGeometry(10,5,4),m(0x3a3430));rf.rotation.y=Math.PI/4;rf.scale.set(1,1,0.72);rf.position.y=8.5;grp.add(rf);const ch=new T.Mesh(new T.BoxGeometry(2.4,6,2.4),m(0x5a5a56));ch.position.set(4,11,0);grp.add(ch);const an=new T.Mesh(new T.BoxGeometry(2,1.6,1.2),m(0x2a2a2e));an.position.set(0,0.8,7);grp.add(an);const glow=new T.PointLight(0xff7030,1.2,30,1.6);glow.position.set(0,3,7);grp.add(glow);}
 else if(s.k==='infirmary'){const b=new T.Mesh(new T.BoxGeometry(14,6,10),m(0xe8e0d0));b.position.y=3;grp.add(b);const rf=new T.Mesh(new T.ConeGeometry(10,5,4),m(0x8a6a44));rf.rotation.y=Math.PI/4;rf.scale.set(1,1,0.72);rf.position.y=8.5;grp.add(rf);for(const dz of [-2,2]){const bed=new T.Mesh(new T.BoxGeometry(5,0.8,2),m(0xd8d0b8));bed.position.set(0,0.4,dz+8);grp.add(bed);}}
 else if(s.k==='well'){const w=mkWell();grp.add(w);}
 else if(s.k==='store'){for(const [dx,dz] of [[-5,-4],[5,-4],[-5,4],[5,4]]){const p=new T.Mesh(new T.BoxGeometry(1,3.2,1),m(0x5a3e28));p.position.set(dx,1.6,dz);grp.add(p);}const fl=new T.Mesh(new T.BoxGeometry(12,0.6,10),TM.plank);fl.position.y=3.3;grp.add(fl);const b=new T.Mesh(new T.BoxGeometry(11,6,9),TM.plaster);b.position.y=6.6;grp.add(b);const rf=new T.Mesh(new T.ConeGeometry(9.4,5,4),TM.thatch);rf.rotation.y=Math.PI/4;rf.scale.set(1,1,0.82);rf.position.y=12;grp.add(rf);const st=new T.Mesh(new T.BoxGeometry(2.2,0.4,4),TM.plank);st.position.set(0,1.7,6.6);st.rotation.x=-0.6;grp.add(st);const dr=new T.Mesh(new T.BoxGeometry(2.6,3.4,0.3),TM.door);dr.position.set(0,5.4,4.6);grp.add(dr);}
 else if(s.k==='pyre'){for(let i=0;i<4;i++){const lg=new T.Mesh(new T.CylinderGeometry(0.6,0.6,10,6),m(i%2?0x5a3e28:0x4a3020));lg.rotation.z=Math.PI/2;lg.rotation.y=i%2?Math.PI/2:0;lg.position.y=0.7+i*1.1;grp.add(lg);}const ash=new T.Mesh(new T.CircleGeometry(6,16),new T.MeshBasicMaterial({color:0x2a2420}));ash.rotation.x=-Math.PI/2;ash.position.y=0.05;grp.add(ash);const fl=new T.PointLight(0xff8030,0,40,1.6);fl.position.y=5;grp.add(fl);s.light=fl;}
 else{const b=new T.Mesh(new T.BoxGeometry(16,7,12),m(0xb8a888));b.position.y=3.5;grp.add(b);const rf=new T.Mesh(new T.ConeGeometry(11,6,4),m(0x5a4a3a));rf.rotation.y=Math.PI/4;rf.scale.set(1,1,0.75);rf.position.y=10;grp.add(rf);}
 grp.position.set(s.x,0,s.y);return grp;}
function buildWalls(){let n=0,ng=0,nb=0;const put=(x,y,h,lean,rot,col)=>{if(n>=5000)return;tmpO.position.set(x,0,y);tmpO.rotation.set(lean,rot,0,'YXZ');tmpO.scale.set(1,h,1);tmpO.updateMatrix();stakes.setMatrixAt(n,tmpO.matrix);tmpC.set(col).lerp(WHITE3,0.55);stakes.setColorAt(n,tmpC);n++;};
 const gput=(x,y,h,rot,sc=1)=>{if(ng>=3000)return;tmpO.position.set(x,0,y);tmpO.rotation.set(0,rot,0);tmpO.scale.set(sc,h,sc);tmpO.updateMatrix();ghosts.setMatrixAt(ng++,tmpO.matrix);};
 for(const s of S){if(s.k==='walkway')continue;if(isLine(s)){const Ln=Math.hypot(s.x2-s.x1,s.y2-s.y1),m=Math.max(2,Math.round(Ln/1.25)),rot=-Math.atan2(s.y2-s.y1,s.x2-s.x1),f=s.hp/s.max,H0=s.k==='palisade'?11:s.k==='gate'?10:6;
   for(let i=0;i<=m;i++){const t=i/m,x=L(s.x1,s.x2,t),y=L(s.y1,s.y2,t);
    if(s.prog<1){const built=t<=s.prog;if(built)put(x,y,H0*(i%2?0.92:1),0,rot,0xb89a6a);else gput(x,y,H0,rot);continue;}
    if(s.hp<=0){if(i%3===0)put(x+R(-1,1),y+R(-1,1),1.2,R(-1,1),rot,0x4a3a22);continue;}if(f<0.5&&(i*7)%5<(1-f)*3)continue;
    const hit=s.hitT>0;if(s.k==='tate'){if(i%2===0&&nb<600){tmpO.position.set(x,0,y);tmpO.rotation.set(-0.12,rot,0,'YXZ');tmpO.scale.set(2.3,5.2,0.35);tmpO.updateMatrix();boards.setMatrixAt(nb++,tmpO.matrix);}continue;}if(s.k==='palisade')put(x,y,H0*(i%3===1?0.92:1),0,rot,hit?0xffffff:f>0.5?0x8a6a44:0x6a5034);
    else if(s.k==='gate'){put(x,y,(i===0||i===m)?14:H0,0,rot,hit?0xffffff:(i===0||i===m)?0x4a3020:0xa07a4a);}
    else put(x,y,i%2?5.5:6.5,i%2?0.34:-0.3,rot,hit?0xffffff:s.charT?0x3a2c22:f>0.5?0x9a7448:0x7a5a38);}}
  else if(s.k==='spikes'){for(let i=0;i<18;i++){const a=i*2.4,rr=(i%4+1)/4.5*s.r;if(done(s))put(s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr,2.6,0.5,-a,0xc8b088);else gput(s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr,2.6,-a);}}
  else if(s.k!=='pit'&&!done(s)){for(let i=0;i<12;i++){const a=i/12*6.28;gput(s.x+Math.cos(a)*s.r,s.y+Math.sin(a)*s.r,8*Math.max(0.15,s.prog),0,1.4);}}}
 boards.count=nb;boards.instanceMatrix.needsUpdate=true;stakes.count=n;stakes.instanceMatrix.needsUpdate=true;if(stakes.instanceColor)stakes.instanceColor.needsUpdate=true;ghosts.count=ng;ghosts.instanceMatrix.needsUpdate=true;
 for(const b of bldMeshes)scene.remove(b);bldMeshes=S.filter(s=>['tower','shrine','dojo','latrine','smithy','infirmary','pyre','well','store'].includes(s.k)&&done(s)).map(s=>{const m=mkBuilding(s);s.mesh=m;scene.add(m);return m;});
 // walkways: planks on the inner side at head height, a ladder up every third segment; bandit ladders leaning on the outside
 let np=0,nr=0,ng2=0;const plank=(x,y,len,rot,col)=>{tmpO.position.set(x,6,y);tmpO.rotation.set(0,rot,0);tmpO.scale.set(len,1,1);tmpO.updateMatrix();planks.setMatrixAt(np,tmpO.matrix);tmpC.set(col);planks.setColorAt(np,tmpC);np++;};
 const rail=(x,y,h,rot,lean,w=0.3,d=0.3)=>{tmpO.position.set(x,0,y);tmpO.rotation.set(lean,rot,0,'YXZ');tmpO.scale.set(w,h,d);tmpO.updateMatrix();rails.setMatrixAt(nr++,tmpO.matrix);};
 const ladderAt=(x,y,rot,lean,h)=>{const ox=Math.cos(rot),oz=-Math.sin(rot);rail(x+ox*0.8,y+oz*0.8,h,rot,lean);rail(x-ox*0.8,y-oz*0.8,h,rot,lean);for(let k=1;k<5;k++){const t=k/5*h;tmpO.position.set(0,0,0);rail(x,y,0.25,rot,0,1.9,0.25);const last=nr-1;tmpO.position.set(x-Math.sin(lean)*0*1,t,y);tmpO.rotation.set(lean,rot,0,'YXZ');tmpO.scale.set(1.9,0.25,0.25);tmpO.updateMatrix();
   const m=tmpO.matrix.clone();const off=new T.Vector3(0,t,0).applyEuler(new T.Euler(lean,rot,0,'YXZ'));m.setPosition(x+off.x,off.y,y+off.z);rails.setMatrixAt(last,m);}};
 let wi=0;for(const w of S){if(w.k!=='walkway')continue;const p=S.find(o=>o.id===w.on);if(!p)continue;let nx=-(p.y2-p.y1),ny=p.x2-p.x1;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const mx=(p.x1+p.x2)/2,my=(p.y1+p.y2)/2;if(nx*(SQ.x-mx)+ny*(SQ.y-my)<0){nx=-nx;ny=-ny;}
  const rot=-Math.atan2(p.y2-p.y1,p.x2-p.x1);if(np<1500)plank(mx+nx*2,my+ny*2,l*(done(w)?1:Math.max(0.1,w.prog)),rot,done(w)?(p.hp>0?0x9a7a52:0x4a3a22):0xd8c8a0);
  if(done(w)&&p.hp>0&&nr<2800){for(const [cx,cy] of [[p.x1,p.y1]])rail(cx+nx*3.4,cy+ny*3.4,6,rot,0,0.6,0.6);if(wi%3===0)ladderAt(mx+nx*5.2,my+ny*5.2,Math.atan2(-nx,-ny),0.42,6.6);}wi++;}
 for(const L of LADS)if(nr<2800)ladderAt(L.x-L.nx*3.6,L.y-L.ny*3.6,Math.atan2(L.nx,L.ny),0.3,12.5);
 planks.count=np;planks.instanceMatrix.needsUpdate=true;if(planks.instanceColor)planks.instanceColor.needsUpdate=true;rails.count=nr;rails.instanceMatrix.needsUpdate=true;
 wallsDirty=false;}
// people: instanced billboards
const MAXU=900,qg=new T.InstancedBufferGeometry();qg.setAttribute('position',new T.Float32BufferAttribute([-0.5,0,0,0.5,0,0,0.5,1,0,-0.5,1,0],3));qg.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));qg.setIndex([0,1,2,0,2,3]);
const aOff=new T.InstancedBufferAttribute(new Float32Array(MAXU*3),3),aCell=new T.InstancedBufferAttribute(new Float32Array(MAXU*2),2),aMisc=new T.InstancedBufferAttribute(new Float32Array(MAXU*4),4);qg.setAttribute('aOff',aOff);qg.setAttribute('aCell',aCell);qg.setAttribute('aMisc',aMisc);
const atlasTex=new T.Texture();atlasTex.magFilter=T.NearestFilter;atlasTex.minFilter=T.NearestFilter;atlasTex.generateMipmaps=false;
var spriteMat=new T.ShaderMaterial({uniforms:{map:{value:atlasTex},camRight:{value:new T.Vector3(1,0,0)},cell:{value:new T.Vector2(1/14,1)},size:{value:new T.Vector2(BAKE.FW*PX,BAKE.FH*PX)},tint:{value:new T.Vector3(1,1,1)},fogC:{value:new T.Color()},fogR:{value:new T.Vector2(320,1000)}},
 vertexShader:`attribute vec3 aOff;attribute vec2 aCell;attribute vec4 aMisc;uniform vec3 camRight;uniform vec2 cell;uniform vec2 size;varying vec2 vUv;varying vec4 vMisc;varying float vDist;
 void main(){float sc=aMisc.z;vec3 p=aOff+camRight*(position.x*size.x*sc)+vec3(0.,1.,0.)*((position.y*size.y-size.y*6./54.)*sc);float u=aMisc.x>0.?uv.x:1.-uv.x;
 vUv=vec2((aCell.x+u)*cell.x,1.-(aCell.y+1.-uv.y)*cell.y);vMisc=aMisc;vec4 mv=viewMatrix*vec4(p,1.);vDist=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform sampler2D map;uniform vec3 tint;uniform vec3 fogC;uniform vec2 fogR;varying vec2 vUv;varying vec4 vMisc;varying float vDist;
 void main(){vec4 c=texture2D(map,vUv);if(c.a<0.5)discard;vec3 col=c.rgb*tint;col=mix(col,vec3(1.),vMisc.y);if(vMisc.w>0.5)col=mix(col,vec3(1.,0.95,0.8),0.3);col=mix(col,fogC,clamp((vDist-fogR.x)/(fogR.y-fogR.x),0.,1.));gl_FragColor=vec4(col,1.);}`});
const sprites=new T.Mesh(qg,spriteMat);sprites.frustumCulled=false;scene.add(sprites);
const shGeo=new T.CircleGeometry(1,10);shGeo.rotateX(-Math.PI/2);const shadows=new T.InstancedMesh(shGeo,new T.MeshBasicMaterial({color:0,transparent:true,opacity:0.3,depthWrite:false}),MAXU);shadows.frustumCulled=false;scene.add(shadows);
const rgGeo=new T.RingGeometry(0.85,1.15,16);rgGeo.rotateX(-Math.PI/2);const selRings=new T.InstancedMesh(rgGeo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.85,depthWrite:false}),MAXU);selRings.frustumCulled=false;scene.add(selRings);
const markers={},markGeo=new T.OctahedronGeometry(1.1,0);function markerFor(h){if(!markers[h.id]){const m=new T.Mesh(markGeo,new T.MeshBasicMaterial({color:0xecc450}));scene.add(m);markers[h.id]=m;}return markers[h.id];}
const MAXP=3000,pGeo=new T.BufferGeometry(),pPos=new Float32Array(MAXP*3),pCol=new Float32Array(MAXP*3);pGeo.setAttribute('position',new T.BufferAttribute(pPos,3));pGeo.setAttribute('color',new T.BufferAttribute(pCol,3));
const pts=new T.Points(pGeo,new T.PointsMaterial({size:0.9,vertexColors:true}));pts.frustumCulled=false;scene.add(pts);
const boltGeo=new T.BufferGeometry();boltGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(600*6),3));const boltMesh=new T.LineSegments(boltGeo,new T.LineBasicMaterial({color:0xe8d8a8}));boltMesh.frustumCulled=false;scene.add(boltMesh);
const lineGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),orderLine=new T.Line(lineGeo,new T.LineBasicMaterial({color:0xe8b84a}));orderLine.visible=false;scene.add(orderLine);
const cursor=new T.Mesh(new T.RingGeometry(0.9,1,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xe8b848,transparent:true,opacity:0.8,depthWrite:false}));cursor.visible=false;scene.add(cursor);
let fx=[];const FX={slash(x0,y0,x1,y1){const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(x0,5,y0),new T.Vector3(x1,5,y1)]);const l=new T.Line(geo,new T.LineBasicMaterial({color:0xffffff,transparent:true}));scene.add(l);fx.push({o:l,life:0.6,max:0.6});},
 ring(x,y,Rr=30){const m=new T.Mesh(new T.RingGeometry(0.9,1,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xf0d8a0,transparent:true,depthWrite:false}));m.position.set(x,0.3,y);scene.add(m);fx.push({o:m,life:0.6,max:0.6,grow:Rr});}};
/* ---------- camera ---------- */
const cam={tx:320,tz:226,yaw:-0.35,pitch:0.78,dist:185};
function placeCam(dt){if(ctl){cam.tx=L(cam.tx,ctl.x,Math.min(1,dt*6));cam.tz=L(cam.tz,ctl.y,Math.min(1,dt*6));}const sh=shake;shake=Math.max(0,shake-dt*6);
 cam.pitch=cl(cam.pitch,0.3,1.25);cam.dist=cl(cam.dist,22,520);cam.tx=cl(cam.tx,-40,W+40);cam.tz=cl(cam.tz,-40,H+40);const cp=Math.cos(cam.pitch);
 const pk2=typeof camPunch!=='undefined'?camPunch.k:0,D=cam.dist*(1-0.32*pk2),TX=L(cam.tx,pk2?camPunch.x:cam.tx,pk2*0.7),TZ=L(cam.tz,pk2?camPunch.z:cam.tz,pk2*0.7);camera.position.set(TX+Math.sin(cam.yaw)*cp*D+R(-sh,sh),Math.sin(cam.pitch)*D,TZ+Math.cos(cam.yaw)*cp*D+R(-sh,sh));camera.lookAt(TX,0,TZ);
 const r=new T.Vector3();camera.getWorldDirection(r);r.cross(new T.Vector3(0,1,0)).normalize();spriteMat.uniforms.camRight.value.copy(r);}
/* ---------- per-frame scene sync ---------- */
let groundT=0;
function sync(dt){if(wallsDirty)buildWalls();groundT-=dt||0.016;if(groundDirty&&groundT<=0){drawGround();groundT=0.25;}
 const cr=spriteMat.uniforms.camRight.value,now=performance.now();let n=0,ns=0;const cf=new T.Vector3();camera.getWorldDirection(cf);{const l=Math.hypot(cf.x,cf.z)||1;cf.x/=l;cf.z/=l;}
 const list=phase==='day'?people.filter(p=>p.st!=='dead'):phase==='evening'?people.filter(p=>p.st!=='dead'&&p.kind!=='kid'):U;
 const list2=CINE?list.concat(CINE.actors):list;
 for(const u of list2){if(n>=MAXU)break;if(u.st==='dead'||u.gone||u.hidden||u.noSprite)continue;const down=u.st==='down'||(phase==='day'&&u.wounded&&Math.hypot(u.vx,u.vy)<1),moving=Math.hypot(u.vx,u.vy)>2.5,f=Math.cos(u.face)*cr.x+Math.sin(u.face)*cr.z;let fr;
  const fd=Math.cos(u.face)*cf.x+Math.sin(u.face)*cf.z,view=down?0:fd>0.55?22:fd<-0.55?14:0;
  if(u.blockT>0){u.blockT-=dt;}
  if(down)fr=13;else if(u.blockT>0&&!(u.swing>0))fr=view?view+5:8;else if(view){fr=u.swing>0?view+5+Math.min(2,Math.floor((1-u.swing/0.45)*3)):moving?view+1+(Math.floor(u.ph*0.67)%4+4)%4:view;}else if(u.swing>0)fr=8+Math.min(4,Math.floor((1-u.swing/0.45)*5));else if(moving)fr=2+(Math.floor(u.ph)%6+6)%6;else fr=Math.floor(now/700+u.id)%2;
  if(u.windup)fr=view?view+5:8;else if(u.rider&&!down&&!(u.swing>0))fr=view?view:Math.floor(now/700+u.id)%2;
  let y=0;if(u.rider&&!down)y=u.boss?6:4.6;if(u.air>0){y+=Math.sin(u.air/0.5*Math.PI)*6;u.air-=dt;}if(u.tower)y=13.5;else if(u.wall&&phase!=='day')y=6.3;if(u.stuck>0&&u.team===1&&!u.climbing)y=-2.5;if(u.climbing)y=Math.max(y,u.climbing*7);const isSel=(sel&&((sel.sq&&u.squad===sel.sq)||sel.hero===u||(sel.many&&sel.many.includes(u))))||u===ctl;
  aOff.setXYZ(n,u.x,y,u.y);aCell.setXY(n,fr,u.row);aMisc.setXYZW(n,view?1:f>=0?1:-1,u.st==='down'?0:u.flash>0?Math.min(0.35,u.flash*3):(u.st==='rout'&&(now/120|0)%2?0.25:0),u.sc,isSel?1:0);
  tmpO.position.set(u.x,(u.tower?13.6:u.wall&&phase!=='day'?6.4:0.05),u.y);tmpO.rotation.set(0,0,0);tmpO.scale.set(u.r*1.1,1,u.r*0.8);tmpO.updateMatrix();shadows.setMatrixAt(n,tmpO.matrix);
  if(isSel){tmpO.position.set(u.x,0.12+(u.tower?13.6:0),u.y);tmpO.scale.set(u.r*1.3,1,u.r*1.3);tmpO.updateMatrix();selRings.setMatrixAt(ns++,tmpO.matrix);}n++;}
 for(const g of GHOSTS){if(n>=MAXU)break;const f=Math.cos(g.face)*cr.x+Math.sin(g.face)*cr.z;aOff.setXYZ(n,g.x,0,g.y);aCell.setXY(n,10,g.row);aMisc.setXYZW(n,f>=0?1:-1,0.35+0.6*(1-g.life/g.max),g.sc||1,0);tmpO.position.set(g.x,-50,g.y);tmpO.updateMatrix();shadows.setMatrixAt(n,tmpO.matrix);n++;}
 if(phase==='day')for(const p of people){if(!p.carry||p.st==='dead'||p.hidden||n>=MAXU)continue;const b=p.carry;aOff.setXYZ(n,p.x+Math.cos(p.face)*0.5,3.2,p.y+Math.sin(p.face)*0.5);aCell.setXY(n,13,b.row);aMisc.setXYZW(n,1,0,(b.sc||1)*0.85,0);n++;}
 for(const st of S)if(st.k==='pyre'&&st.fire>0){st.fire-=dt;if(Math.random()<dt*25)parts.push({x:st.x+R(-3,3),y:st.y+R(-3,3),h:2,vx:R(-3,3),vy:R(-3,3),vh:R(18,34),life:R(0.6,1.2),c:pk([0xff9030,0xffc040,0xff5020,0x504840]),g:1});}
 qg.instanceCount=n;aOff.needsUpdate=aCell.needsUpdate=aMisc.needsUpdate=true;shadows.count=n;shadows.instanceMatrix.needsUpdate=true;selRings.count=ns;selRings.instanceMatrix.needsUpdate=true;selRings.material.color.set(sel&&sel.sq?sel.sq.col:'#ffffff');
 for(const h of people.filter(p=>p.kind==='war'))markerFor(h);for(const k in markers){const h=people.find(p=>p.id===+k);const m=markers[k];m.visible=!!h&&h.st!=='dead'&&h.st!=='down'&&!(phase==='day'&&h.wounded);if(h){m.position.set(h.x,19*h.sc+Math.sin(now/300)*0.6,h.y);m.rotation.y+=dt*2;m.material.color.set(h===ctl?0xff6040:0xecc450);}}
 const bp=boltGeo.attributes.position.array;let nb=0;for(const b of bolts){const k=Math.min(1,b.t/b.T),x=L(b.x,b.tx,k),yy=L(b.h0,4,k)+Math.sin(k*Math.PI)*6,dl=Math.hypot(b.tx-b.x,b.ty-b.y)||1,dx=(b.tx-b.x)/dl,dy=(b.ty-b.y)/dl,z=L(b.y,b.ty,k);if((b.fire||b.fb)&&Math.random()<0.7)parts.push({x,y:z,h:yy,vx:0,vy:0,vh:2,life:0.35,c:pk([0xff9030,0xffd060]),g:-1});if(nb<600){bp.set([x,yy,z,x-dx*2.5,yy,z-dy*2.5],nb*6);nb++;}}
 boltGeo.setDrawRange(0,nb*2);boltGeo.attributes.position.needsUpdate=true;
 arcStep(dt);raidFx(dt,now);
 let p=0;for(const qq of parts){qq.life-=dt;qq.vh-=(qq.g<0?0:qq.g?20:90)*dt;qq.x+=qq.vx*dt;qq.y+=qq.vy*dt;qq.h=Math.max(0,qq.h+qq.vh*dt);qq.vx*=0.95;qq.vy*=0.95;
  if(qq.h===0&&qq.c===0xa01818&&!qq.st){qq.st=1;decals.push({x:qq.x,y:qq.y,s:0.7,c:'#5a1010'});if(decals.length>5000)decals.shift();if(Math.random()<0.1)groundDirty=true;}
  if(p<MAXP){pPos[p*3]=qq.x;pPos[p*3+1]=qq.h+0.3;pPos[p*3+2]=qq.y;tmpC.set(qq.c);pCol[p*3]=tmpC.r;pCol[p*3+1]=tmpC.g;pCol[p*3+2]=tmpC.b;p++;}}
 parts=parts.filter(qq=>qq.life>0);pGeo.setDrawRange(0,p);pGeo.attributes.position.needsUpdate=pGeo.attributes.color.needsUpdate=true;
 for(const f of fx){f.life-=dt;f.o.material.opacity=Math.max(0,f.life/f.max);if(f.grow){const s=1+(1-f.life/f.max)*f.grow;f.o.scale.set(s,1,s);}if(f.life<=0){scene.remove(f.o);f.o.geometry.dispose();f.o.material.dispose();}}fx=fx.filter(f=>f.life>0);
 // sky
 if(RAIN||seasonIdx(dayNo)===3){}
 if(phase==='day'){if(clock<0.8)mixSky('day','day',0);else mixSky('day','dusk',(clock-0.8)/0.2);}else if(phase==='evening')mixSky('dusk','night',0.5);else mixSky('night','night',0);}
/* ---------- input ---------- */
const RC=new T.Raycaster(),PLN=new T.Plane(new T.Vector3(0,1,0),0),MV=new T.Vector2();let mouse={down:false,rdown:false,mid:false,sx:0,sy:0,wx:0,wy:0,cx:null,cy:null},keys={};
function pickG(e){if(window.__pickOv)return window.__pickOv(e);const r=renderer.domElement.getBoundingClientRect();MV.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);RC.setFromCamera(MV,camera);const p=new T.Vector3();return RC.ray.intersectPlane(PLN,p)?[p.x,p.z]:null;}
const cvs=renderer.domElement;cvs.addEventListener('contextmenu',e=>e.preventDefault());
function mDown(e){if(modalOn())return;if(e.button===1){mouse.mid=true;mouse.mx=e.clientX;mouse.my=e.clientY;e.preventDefault();return;}const p=pickG(e);if(!p)return;[mouse.sx,mouse.sy]=p;[mouse.wx,mouse.wy]=p;
 if(e.button===2){if(tool){tool=null;updUI();return;}if(ctl){mouse.guard=true;return;}mouse.rdown=true;return;}
 if(ctl){ctl.strikeQ=true;return;}mouse.down=true;mouse.bx=e.clientX;mouse.by=e.clientY;mouse.boxing=false;mouse.shift=e.shiftKey;
 if(tool&&phase==='day'){const K=KINDS[tool];if(tool==='erase')eraseAt(p[0],p[1]);else if(!K.line)place(tool,p[0],p[1]);return;}}
cvs.addEventListener('mousedown',mDown);
function mMove(e){mouse.cx=e.clientX;mouse.cy=e.clientY;if(mouse.mid){cam.yaw-=(e.clientX-mouse.mx)*0.006;cam.pitch+=(e.clientY-mouse.my)*0.004;mouse.mx=e.clientX;mouse.my=e.clientY;return;}const p=pickG(e);if(p)[mouse.wx,mouse.wy]=p;
 if(mouse.down&&!tool&&!ctl){if(!mouse.boxing&&Math.hypot(e.clientX-mouse.bx,e.clientY-mouse.by)>6)mouse.boxing=true;if(mouse.boxing){const r=$('stage').getBoundingClientRect(),b=$('box');b.style.display='block';b.style.left=(Math.min(mouse.bx,e.clientX)-r.left)+'px';b.style.top=(Math.min(mouse.by,e.clientY)-r.top)+'px';b.style.width=Math.abs(e.clientX-mouse.bx)+'px';b.style.height=Math.abs(e.clientY-mouse.by)+'px';}}}
addEventListener('mousemove',mMove);
function mUp(e){if(e.button===2)mouse.guard=false;if(e.button===1){mouse.mid=false;return;}if(e.button===2&&mouse.rdown){mouse.rdown=false;orderLine.visible=false;orderAt(mouse.sx,mouse.sy,mouse.wx,mouse.wy);return;}
 if(mouse.down&&tool&&phase==='day'&&KINDS[tool]&&KINDS[tool].line)place(tool,mouse.sx,mouse.sy,mouse.wx,mouse.wy);
 else if(mouse.down&&!tool&&!ctl&&!modalOn()){if(mouse.boxing)boxSelect(mouse.bx,mouse.by,e.clientX,e.clientY,e.shiftKey||mouse.shift);else selectAt(mouse.sx,mouse.sy,e.shiftKey||mouse.shift);}
 $('box').style.display='none';mouse.boxing=false;mouse.down=false;}
addEventListener('mouseup',mUp);
cvs.addEventListener('dblclick',e=>{if(modalOn())return;const q=pickG(e);if(!q)return;let b=null,bd=5;for(const o of people)if(o.st!=='dead'&&!o.hidden&&(phase==='day'||o.kind!=='kid')){const d=Math.hypot(o.x-q[0],o.y-q[1]);if(d<bd){bd=d;b=o;}}if(b)openFull(b);});
cvs.addEventListener('wheel',e=>{e.preventDefault();cam.dist*=e.deltaY<0?0.88:1.14;},{passive:false});
/* ---------- phones: touch gestures and on-screen controls ---------- */
const TCH={m:null,id:null,x0:0,y0:0,lx:0,ly:0,lp:null,two:null,last:null};
const tEv=(t,b=0)=>({clientX:t.clientX,clientY:t.clientY,button:b,shiftKey:false,preventDefault(){}});
function personAt(q){if(!q)return null;let b=null,bd=6.5;const L=phase==='day'?people.filter(p=>p.st!=='dead'&&!p.hidden&&p.kind!=='kid'):selectable();for(const o of L){const d=Math.hypot(o.x-q[0],o.y-q[1]);if(d<bd){bd=d;b=o;}}return b;}
function tCancel(){clearTimeout(TCH.lp);if(TCH.m==='order'){mouse.rdown=false;orderLine.visible=false;}if(TCH.m==='box'||TCH.m==='tool'){mouse.down=false;mouse.boxing=false;$('box').style.display='none';}TCH.m=null;}
function twoOf(e){const a=e.touches[0],b=e.touches[1];return {d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1,ang:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX),mx:(a.clientX+b.clientX)/2,my:(a.clientY+b.clientY)/2};}
function panBy(dx,dy){const h=cvs.getBoundingClientRect().height||400,k=cam.dist*0.8/h,fwx=-Math.sin(cam.yaw),fwz=-Math.cos(cam.yaw),kv=k/Math.max(0.5,Math.sin(cam.pitch));cam.tx+=fwz*dx*k+fwx*dy*kv;cam.tz+=-fwx*dx*k+fwz*dy*kv;}
cvs.addEventListener('touchstart',e=>{e.preventDefault();audioInit();if(!MOB.on){MOB.on=true;mobHud();}if(ddOpen)closeDD();if(modalOn()||TITLE||CINE){TCH.m=null;return;}
 if(e.touches.length>=2){tCancel();TCH.two=twoOf(e);TCH.m='two';return;}
 const t=e.changedTouches[0];TCH.id=t.identifier;TCH.x0=TCH.lx=t.clientX;TCH.y0=TCH.ly=t.clientY;
 if(ctl){ctl.strikeQ=true;TCH.m='strike';return;}
 if(tool&&phase==='day'){TCH.m='tool';mDown(tEv(t));return;}
 if(MOB.box){TCH.m='box';mDown(tEv(t));return;}
 TCH.m='pend';TCH.lp=setTimeout(()=>{if(TCH.m!=='pend')return;const P={clientX:TCH.lx,clientY:TCH.ly},who=personAt(pickG(P));
  if(who){TCH.m=null;openFull(who);}else if(selList().length){TCH.m='order';mDown({...tEv(P),clientX:TCH.x0,clientY:TCH.y0,button:2});if(navigator.vibrate)try{navigator.vibrate(12);}catch(_){}}},430);},{passive:false});
cvs.addEventListener('touchmove',e=>{e.preventDefault();
 if(TCH.m==='two'&&e.touches.length>=2){const n=twoOf(e),o=TCH.two;cam.dist*=o.d/n.d;let da=n.ang-o.ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;cam.yaw+=da;panBy(n.mx-o.mx,n.my-o.my);TCH.two=n;return;}
 const t=[...e.changedTouches].find(o=>o.identifier===TCH.id);if(!t)return;
 if(TCH.m==='pend'&&Math.hypot(t.clientX-TCH.x0,t.clientY-TCH.y0)>10){clearTimeout(TCH.lp);TCH.m='pan';}
 if(TCH.m==='pan')panBy(t.clientX-TCH.lx,t.clientY-TCH.ly);
 else if(TCH.m==='tool'||TCH.m==='box'||TCH.m==='order')mMove(tEv(t));
 TCH.lx=t.clientX;TCH.ly=t.clientY;},{passive:false});
cvs.addEventListener('touchend',e=>{e.preventDefault();
 if(TCH.m==='two'){if(!e.touches.length)TCH.m=null;else TCH.m='done';return;}
 if(TCH.m==='done'){if(!e.touches.length)TCH.m=null;return;}
 const t=[...e.changedTouches].find(o=>o.identifier===TCH.id);if(!t)return;clearTimeout(TCH.lp);const P=tEv(t);
 if(TCH.m==='tool'||TCH.m==='box'){mMove(P);mUp(P);if(TCH.m==='box'){MOB.box=false;mobHud();}}
 else if(TCH.m==='order'){mMove(P);mUp({...P,button:2});}
 else if(TCH.m==='pend'){const q=pickG(P),who=personAt(q),now=performance.now();
  if(who&&TCH.last&&TCH.last.who===who&&now-TCH.last.t<330)openFull(who);
  else if(who||!selList().length){mDown(P);mUp(P);}
  else{mDown({...P,button:2});mUp({...P,button:2});}
  TCH.last={t:now,who};}
 TCH.m=null;},{passive:false});
cvs.addEventListener('touchcancel',()=>tCancel());
function mobFull(){const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;let p=null;try{p=rq&&rq.call(el);}catch(_){}
 const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(_){}};
 const no=()=>{const ios=/iP(hone|od|ad)/.test(navigator.userAgent);const m=ios?'iPhone browsers will not let a page go full screen. In Safari, tap aA in the address bar, then Hide Toolbar.':'This page is not allowed to go full screen here. If the bottom buttons are hidden, tap ↕ at the top left to lift them.';if(TITLE||modalOn())showModalNow('Full screen',`<p>${m}</p>`,[{l:'OK'}]);else say(m);};
 if(p&&p.then)p.then(lock).catch(no);else if(!rq)no();}
let mobT=0;
function liftGuess(){if(document.fullscreenElement||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches)return 0;const sh=Math.min(screen.width||9999,screen.height||9999);return innerHeight>sh-40?Math.min(110,Math.max(0,Math.round(innerHeight-(sh-64)))):0;}
function setLift(v,save){MOB.lift=v;document.body.style.setProperty('--lift',v+'px');if(save)try{localStorage.setItem('nis_lift',String(v));}catch(_){}}
addEventListener('fullscreenchange',()=>{let v=null;try{v=localStorage.getItem('nis_lift');}catch(_){}if(document.fullscreenElement||v===null)setLift(document.fullscreenElement?0:(v!==null?+v:liftGuess()));});
function mobTop(){if($('mtop'))return;const t=document.createElement('span');t.id='mtop';t.innerHTML=`<button class="pb" id="mFs" title="Full screen">⛶</button><button class="pb" id="mLift" title="Lift the bottom buttons">↕</button>`;$('top').prepend(t);
 t.addEventListener('pointerdown',e=>e.stopPropagation());$('mFs').onclick=()=>mobFull();
 $('mLift').onclick=()=>{const steps=[0,30,60,90,120];const i=(steps.indexOf(MOB.lift)+1)%steps.length;setLift(steps[i],true);say(steps[i]?`Bottom buttons lifted by ${steps[i]}. Tap ↕ again if they are still hidden.`:'Bottom buttons back at the bottom edge.');};
 let v=null;try{v=localStorage.getItem('nis_lift');}catch(_){}setLift(v!==null?+v:liftGuess());}
function mobHud(dt){if(!MOB.on)return;document.body.classList.add('mob');mobTop();let h=$('mhud');
 if(!h){h=document.createElement('div');h.id='mhud';h.innerHTML=`<div id="mjoy"><i></i></div><div id="mact"><button class="pb big" data-m="strike">Strike</button><button class="pb" data-m="guard">Guard</button><button class="pb" data-m="sp">Special</button><button class="pb" data-m="rally">Rally</button><button class="pb" data-m="let">Let go</button></div><div id="mtools"><button class="pb" data-m="box">Box select</button><button class="pb" data-m="clr">Clear</button><button class="pb" data-m="take">Take sword</button><button class="pb" data-m="sp2">Special</button><button class="pb" data-m="fs" title="Full screen">⛶</button></div>`;
  $('stage').appendChild(h);
  for(const ev of ['mousedown','click','touchstart','wheel'])h.addEventListener(ev,e=>e.stopPropagation());
  h.addEventListener('pointerdown',e=>{e.stopPropagation();const b=e.target.closest('[data-m]');if(!b)return;e.preventDefault();audioInit();const m=b.dataset.m;
   if(m==='strike'){if(ctl)ctl.strikeQ=true;}else if(m==='guard'){MOB.guard=true;b.setAttribute('aria-pressed','true');}
   else if(m==='sp'||m==='sp2')special(ctl||(sel&&sel.hero)||U.find(u=>u.kind==='war'&&up(u)));
   else if(m==='rally'){if(ctl&&!rally(ctl,true))say(ctl.rallyCd>0?`${ctl.name} is still catching his breath.`:'Nobody near enough is running.');}
   else if(m==='let'){if(ctl)release();updUI();}else if(m==='take'){toggleCtl();}
   else if(m==='box'){MOB.box=!MOB.box;if(MOB.box)say('Drag across the map to pick everyone inside the box.');}
   else if(m==='clr'){tool=null;setSel([]);MOB.box=false;updUI();}else if(m==='fs')mobFull();mobT=0;mobHud(0);});
  const up2=()=>{MOB.guard=false;const g=h.querySelector('[data-m=guard]');if(g)g.setAttribute('aria-pressed','false');};h.addEventListener('pointerup',up2);h.addEventListener('pointercancel',up2);h.addEventListener('pointerleave',e=>{if(e.target.closest&&e.target.closest('[data-m=guard]'))up2();});
  const J=h.querySelector('#mjoy'),K=J.querySelector('i');let jid=null;
  const jset=e=>{const r=J.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R0=r.width*0.42;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy);if(l>R0){dx*=R0/l;dy*=R0/l;}MOB.jx=dx/R0;MOB.jy=dy/R0;K.style.transform=`translate(${dx}px,${dy}px)`;};
  J.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();jid=e.pointerId;try{J.setPointerCapture(jid);}catch(_){}jset(e);});
  J.addEventListener('pointermove',e=>{if(e.pointerId===jid)jset(e);});
  const jend=e=>{if(e.pointerId!==jid)return;jid=null;MOB.jx=MOB.jy=0;K.style.transform='';};J.addEventListener('pointerup',jend);J.addEventListener('pointercancel',jend);}
 mobT-=dt||0;if(mobT>0)return;mobT=0.2;
 const play=!TITLE&&!CINE&&!modalOn(),night=play&&phase==='night',c=!!(ctl&&night);
 h.style.display=play?'':'none';document.body.classList.toggle('ctl',c);$('mjoy').style.display=c?'':'none';$('mact').style.display=c?'':'none';$('mtools').style.display=c?'none':'';
 const q=s=>h.querySelector(`[data-m=${s}]`);q('box').setAttribute('aria-pressed',MOB.box?'true':'false');q('clr').style.display=(selList().length||tool||MOB.box)?'':'none';
 const war=U.some(u=>u.kind==='war'&&up(u));q('take').style.display=night&&war?'':'none';q('sp2').style.display=night&&war?'':'none';
 const fsOK=!!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)&&!document.fullscreenElement;q('fs').style.display='none';
 if(c){const w=ctl;q('sp').disabled=!!(w.spCd>0);q('sp').textContent=w.spCd>0?`Special (${Math.ceil(w.spCd)})`:'Special';}}

addEventListener('keydown',e=>{if(modalOn())return;const k=e.key.toLowerCase();keys[k]=true;if(k==='t'&&phase==='night')toggleCtl();else if(k==='r'&&ctl&&phase==='night'){if(!rally(ctl,true))say(ctl.rallyCd>0?`${ctl.name} is still catching his breath.`:'Nobody near enough is running.');}else if(k==='f')special(ctl||(sel&&sel.hero)||U.find(u=>u.kind==='war'&&up(u)));
 else if(k===' '){if(ctl)ctl.strikeQ=true;else paused=!paused;e.preventDefault();updUI();}else if(k==='escape'){if(ctl)release();else{tool=null;sel=null;}updUI();}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});addEventListener('blur',()=>{keys={};});
const selectable=()=>phase==='day'?people.filter(p=>p.st!=='dead'&&p.kind!=='kid'&&!p.hidden):phase==='evening'?people.filter(p=>p.st!=='dead'&&p.kind!=='kid'&&!p.wounded):U.filter(u=>u.team===0&&up(u));
const selList=()=>!sel?[]:sel.many?sel.many.filter(p=>p.st!=='dead'):sel.hero?[sel.hero]:sel.sq?sel.sq.members.filter(up):[];
function setSel(list){list=[...new Set(list)];sel=!list.length?null:list.length===1&&list[0].kind==='war'?{hero:list[0]}:{many:list};updUI();}
function selectAt(x,y,shift){let b=null,bd=5;for(const p of (phase==='day'?people.filter(p=>p.st!=='dead'&&!p.hidden):selectable())){const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=p;}}
 if(b)openCard(b);if(!b||b.kind==='kid'){if(!shift)setSel([]);return;}
 if(shift){const cur=selList();setSel(cur.includes(b)?cur.filter(o=>o!==b):cur.concat([b]));}else setSel([b]);}
function boxSelect(x0,y0,x1,y1,shift){const r=$('stage').getBoundingClientRect(),xa=Math.min(x0,x1)-r.left,xb=Math.max(x0,x1)-r.left,ya=Math.min(y0,y1)-r.top,yb=Math.max(y0,y1)-r.top,got=[];
 for(const p of selectable()){BV3.set(p.x,(p.wall&&phase!=='day'?6.3:0)+6*(p.sc||1),p.y).project(camera);const sx=(BV3.x+1)/2*r.width,sy=(1-BV3.y)/2*r.height;if(BV3.z<1&&sx>=xa&&sx<=xb&&sy>=ya&&sy<=yb)got.push(p);}
 setSel(shift?selList().concat(got):got);if(got.length>1)say(`${selList().length} people selected. Right-click to send them somewhere${phase==='day'?': a field, the grove, a building site, the smithy, the dojo':''}.`);}
function snapSlot(pt){for(const w of WALKS){if(w.s.hp<=0)continue;const [d,qx,qy]=segD(pt.x,pt.y,w.s);if(d<7)return {x:qx+w.nx*3,y:qy+w.ny*3};}return pt;}
function formList(list,x1,y1,x2,y2){const n=list.length;if(!n)return;let slots=[];const Ln=Math.hypot(x2-x1,y2-y1);
 if(Ln>8){const per=Math.max(1,Math.min(n,Math.floor(Ln/4.5)+1)),ux=(x2-x1)/Ln,uy=(y2-y1)/Ln;let nx=-uy,ny=ux;const mx=(x1+x2)/2,my=(y1+y2)/2;if(nx*(mx-SQ.x)+ny*(my-SQ.y)<0){nx=-nx;ny=-ny;}
  for(let i=0;i<n;i++){const rk=Math.floor(i/per),c=i%per,cnt=Math.min(per,n-rk*per),off=per>1?(c-(cnt-1)/2)*(Ln/(per-1||1)):0;slots.push({x:mx+ux*off-nx*rk*5,y:my+uy*off-ny*rk*5});}}
 else{const cols=Math.ceil(Math.sqrt(n));for(let i=0;i<n;i++)slots.push({x:x2+((i%cols)-(cols-1)/2)*5,y:y2+(Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2)*5});}
 slots=slots.map(snapSlot);const pool=list.slice();for(const sl of slots){let bi=0,bd=1e9;pool.forEach((u,i)=>{const d=Math.hypot(u.x-sl.x,u.y-sl.y);if(d<bd){bd=d;bi=i;}});const u=pool.splice(bi,1)[0];u.tower=null;if(u.kind==='war')u.goal=sl;else{u.slot=sl;u.detached=true;}if(u.st==='rout'&&u.morale>30)u.st='ok';}}
function manWalls(list){buildWalks();if(!WALKS.length){say('There are no finished walkways yet. Build a palisade, then drag a walkway along it.','d');return;}
 const c={x:list.reduce((a,p)=>a+p.x,0)/list.length,y:list.reduce((a,p)=>a+p.y,0)/list.length};const ws=WALKS.filter(w=>w.s.hp>0).sort((a,b)=>Math.hypot((a.s.x1+a.s.x2)/2-c.x,(a.s.y1+a.s.y2)/2-c.y)-Math.hypot((b.s.x1+b.s.x2)/2-c.x,(b.s.y1+b.s.y2)/2-c.y));
 const spots=[];for(const w of ws){for(const t of [0.25,0.75])spots.push({x:L(w.s.x1,w.s.x2,t)+w.nx*3,y:L(w.s.y1,w.s.y2,t)+w.ny*3});if(spots.length>=list.length)break;}
 const pool=list.slice();for(const sl of spots){if(!pool.length)break;let bi=0,bd=1e9;pool.forEach((u,i)=>{const d=Math.hypot(u.x-sl.x,u.y-sl.y);if(d<bd){bd=d;bi=i;}});const u=pool.splice(bi,1)[0];u.tower=null;if(u.kind==='war')u.goal=sl;else{u.slot=sl;u.detached=true;}}
 bark(list[0],pk(['Up the ladders!','To the walls!','Up we go.']));say(`${list.length} up on the walkway.`);}
function rejoin(list){const sqs=new Set();for(const u of list){u.detached=false;if(u.squad)sqs.add(u.squad);}for(const q of sqs)formSquad(q);}
function dayOrder(list,x,y){const f=FIELDS.find(f=>x>f.x-3&&x<f.x+f.w+3&&y>f.y-3&&y<f.y+f.h+3);let job=null,site=null,what='';
 if(f){job='farm';what='to the rice fields';}else if(Math.hypot(x-GROVE.x,(y-GROVE.y)/0.8)<GROVE.r+5){job='bamboo';what='to cut bamboo';}
 else{let bs=null,bd=7;for(const o of S){const d=isLine(o)?segD(x,y,o)[0]:Math.hypot(o.x-x,o.y-y)-o.r;if(d<bd){bd=d;bs=o;}}
  if(bs&&(bs.prog<1||(isLine(bs)&&bs.k!=='walkway'&&bs.hp<bs.max))){job='build';site=bs;what=`to build the ${KINDS[bs.k].n.toLowerCase()}`;}
  else if(bs&&bs.k==='smithy'&&done(bs)){job='smith';what='to the forge';}else if(bs&&bs.k==='dojo'&&done(bs)||Math.hypot(x-TRAIN.x,y-TRAIN.y)<16){job='train';what='to train';}
  else if(Math.hypot(x-FIRE.x,y-FIRE.y)<12){job='cook';what='to cook';}
  else if(bs&&bs.k==='pyre'||corpses.some(b=>!b.carried&&Math.hypot(b.x-x,b.y-y)<5)){job='cleanup';what='to gather the dead';}
  else if(bs&&bs.k==='latrine'&&done(bs)){for(const p of list)if(!p.need&&!p.hidden){goLatrine(p);}say('Off they go to the latrine.');return;}}
 if(job){const vs=list.filter(p=>(p.kind==='vil'||p.kind==='war')&&!p.wounded);const same=vs.filter(p=>p.job===job);for(const p of same)p.site=site;requestJob(vs,job,site);return;}for(const p of list)if(p.kind==='war'){releaseAct(p);p.job=null;p.site=null;p.standAt={x:x+R(-4,4),y:y+R(-4,4)};}
 let n=0;for(const p of list){if(p.kind!=='vil'||p.wounded)continue;n++;releaseAct(p);p.job='idle';p.standAt={x:x+R(-5,5),y:y+R(-5,5)};}
 syncJobs();const sp=list.find(p=>!p.wounded);if(sp)bark(sp,pk(['On my way.','Right away.','If I must.','Leave it to me.']));say(job?`${n} sent ${what}.`:`${n} told to wait there.`);updUI();}
function orderAt(x1,y1,x2,y2){if(!sel)return;const list=selList();if(phase==='day'){dayOrder(list,x2,y2);return;}
 if(sel.sq){const sq=sel.sq,Ln=Math.hypot(x2-x1,y2-y1);for(const u of sq.members)u.detached=false;
  if(Ln>8)formSquad(sq,x1,y1,x2,y2);else{const cx=(sq.x1+sq.x2)/2,cy=(sq.y1+sq.y2)/2;formSquad(sq,sq.x1-cx+x2,sq.y1-cy+y2,sq.x2-cx+x2,sq.y2-cy+y2);}for(const u of sq.members)if(u.st==='rout'&&u.morale>30)u.st='ok';return;}
 formList(list,x1,y1,x2,y2);}
function toggleCtl(){if(ctl){release();return;}const h=(sel&&sel.hero&&up(sel.hero))?sel.hero:U.find(u=>u.name==='Tetsu'&&up(u))||U.find(u=>u.kind==='war'&&up(u));if(!h)return;ctl=h;sel={hero:h};cam.dist=Math.min(cam.dist,80);say(`You take ${h.name}'s sword.`,'g');updUI();}
function release(){if(!ctl)return;if(up(ctl))ctl.goal={x:ctl.x,y:ctl.y};ctl=null;updUI();}
/* ---------- barks: speech over people's heads ---------- */
let BARKS=[];const BV3=new T.Vector3();
function bark(p,t,dur=2.6,cls){if(!p||!t||p.st==='dead'||TITLE)return;if(SND.ctx&&!/^\.+$|^\*/.test(t))sfx.blip(p,voicePitch(p)*(/[!?]$/.test(t)?1.2:1));BARKS=BARKS.filter(b=>{if(b.p===p){b.el.remove();return false;}return true;});if(BARKS.length>9)BARKS.shift().el.remove();
 const el=document.createElement('div');el.className='bk'+(cls?' '+cls:'');el.textContent=t;$('stage').appendChild(el);BARKS.push({p,el,t:dur});}
function barkStep(dt){const r=$('stage').getBoundingClientRect();BARKS=BARKS.filter(b=>{b.t-=dt;const p=b.p;if(b.t<=0){b.el.remove();return false;}const P=p.hidden&&p.lat?{x:p.lat.x,y:p.lat.y,sc:1.3}:p;
  const y=(!p.hidden&&p.wall&&phase!=='day'?6.3:p.tower?13.5:0)+17*(P.sc||1);BV3.set(P.x,y,P.y).project(camera);const vis=BV3.z<1&&Math.abs(BV3.x)<1.05&&Math.abs(BV3.y)<1.05&&(phase==='day'||p.kind!=='kid');
  b.el.style.display=vis?'block':'none';if(vis){b.el.style.left=((BV3.x+1)/2*r.width)+'px';b.el.style.top=((1-BV3.y)/2*r.height)+'px';b.el.style.opacity=Math.min(1,b.t*2);}return true;});}
/* ---------- UI ---------- */
function say(t,c){(window.__logall=window.__logall||[]).push((c||'')+':'+t);if(window.__logall.length>400)window.__logall.shift();log.unshift({t,c});log=log.slice(0,6);$('log').innerHTML=log.map(l=>`<p class="${l.c||''}">${l.t}</p>`).join('');}
let banT=0;function banner(t){const b=$('banner');b.textContent=t;b.style.opacity=1;banT=2.4;}
function showModal(title,body,btns){if(modalOn()||TITLE||CINE){MQ.push([title,body,btns]);return;}const M=$('modal');M.className='';M.innerHTML=`<h2>${title}</h2>${body}<div class="btns">${btns.map((b,i)=>`<button class="pb${i?'':' go'}" data-i="${i}">${b.l}</button>`).join('')}</div>`;$('modalWrap').classList.add('show');
 M.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{$('modalWrap').classList.remove('show');const f=btns[+x.dataset.i].fn;if(f)f();if(!modalOn())onModalClose();updUI();if(MQ.length)setTimeout(flushMQ,400);});}
function onModalClose(){if(bakeDirty){if(phase==='evening'){formEvening(false);rebake();}bakeDirty=phase!=='evening'&&bakeDirty;}if(openCardFor)openCard(openCardFor);}
const modalOn=()=>$('modalWrap').classList.contains('show');
const JOBD={cook:['Cook','cooks at the fire: hot meals lift spirits and ease stress'],cleanup:['Clean up','carries the dead to the funeral pyre'],smith:['Smith','forges better gear at the smithy'],build:['Build','builds and repairs what you place'],bamboo:['Bamboo','cuts bamboo in the grove'],farm:['Farm','grows rice: everyone eats each morning'],train:['Train','gets better at fighting']};
let uiKey='',ddOpen=null,ddKey='',JP={};
const BUILDGROUPS=[['Walls',['palisade','walkway','gate','barricade','tate']],['Traps',['spikes','pit']],['Buildings',['tower','latrine','well','store','pyre','smithy','infirmary','shrine','dojo']]];
function ddContent(which){const ad=adults(),avail=ad.filter(p=>!p.wounded).length,wd=ad.length-avail,free=ad.filter(p=>!p.wounded&&p.job==='idle').length;
 if(which==='build')return BUILDGROUPS.map(([g,ks])=>`<h4>${g}</h4><div class="bgrid">${ks.map(k=>{const K=KINDS[k];return `<button class="pb bt" data-t="${k}" data-info="${K.d}" aria-pressed="${tool===k}" ${bamboo<K.cost?'disabled':''}><b>${K.n}</b><small>${K.cost?K.cost+' bamboo':'free'}${K.line?` / ${K.seg} paces`:''}</small></button>`;}).join('')}</div>`).join('')+`<div class="bgrid one"><button class="pb" data-t="erase" aria-pressed="${tool==='erase'}" data-info="Click anything you placed to take it away. Unbuilt parts are refunded.">Remove something</button></div><p class="ddinfo" id="ddInfo">Point at something to read what it does.</p>`;
 if(which==='jobs')return `<h4>Jobs · ${avail} able${wd?` · ${wd} wounded or sick`:''}</h4>${Object.keys(JOBD).filter(k=>k!=='smith'||has('smithy')).map(k=>`<div class="job"><span>${JOBD[k][0]}</span><button class="pb" data-j="${k}" data-d="-1" aria-label="Fewer on ${JOBD[k][0]}">−</button><span class="n">${JP[k]!=null&&JP[k]!==jobs[k]?`${jobs[k]}<b style="color:${JP[k]>jobs[k]?'#e8c060':'#d08070'}">→${JP[k]}</b>`:jobs[k]}</span><button class="pb" data-j="${k}" data-d="1" aria-label="More on ${JOBD[k][0]}">+</button>${JP[k]!=null&&JP[k]!==jobs[k]?`<button class="pb go" data-jok="${k}" title="${JP[k]>jobs[k]?'Send a warrior to ask':'Take them off'}" aria-label="Confirm">✓</button><button class="pb" data-jx="${k}" aria-label="Cancel">✕</button>`:''}<span class="d">${JOBD[k][1]}</span></div>`).join('')}
  <p class="dim" style="margin:6px 0 0;font-size:13px">${free>0?`${free} resting.`:'Everyone has a job.'} Set the numbers with + and − (Shift for 5), then tick ✓. Extra people come from those resting first, then from the busiest jobs, and a warrior has to talk them round.</p>
  ${has('smithy')?`<div class="forge"><b>Smithy</b> <span class="dim">· ${jobs.smith||0} smith${jobs.smith===1?'':'s'} · one thing at a time</span>${curRec()?`<p style="margin:4px 0 2px">Forging <b>${curRec().n}</b></p><div class="xp"><i style="width:${FORGE.pts/forgeNeed()*100}%"></i></div><button class="pb" data-rcx="1" style="font-size:12px">Stop (half the bamboo back)</button>`:`<p class="dim" style="margin:4px 0">${jobs.smith?'The smiths are waiting. Choose something:':'Give someone the Smith job, then choose something:'}</p>`}
  ${RECIPES.map(r=>{const st=recDone(r)?'done':FORGE.cur===r.id?'cur':recOpen(r)?'open':'locked';return `<button class="pb rec ${st}" data-rec="${r.id}" ${st!=='open'||curRec()?'disabled':''} title="${r.d}" style="display:block;width:100%;text-align:left;margin:3px 0;opacity:${st==='locked'?0.45:1}">${st==='done'?'✓ ':''}<b>${r.n}</b>${st==='open'?` · ${r.cost} bamboo`:st==='locked'?` · needs ${RECIPES.find(o=>o.id===r.req).n}`:''}<br><span class="dim" style="font-size:12px">${r.d}</span></button>`;}).join('')}</div>`:''}`;
 if(which==='squads')return `<h4>Squads</h4><div class="bgrid one">${squads.length?squads.map(s=>`<button class="pb" data-q="${s.i}" aria-pressed="${!!(sel&&sel.sq===s)}" style="border-left:5px solid ${s.col}">${s.name} <small>${s.members.filter(up).length}${s.bow?' bows':' spears'}</small></button>`).join(''):SQS.filter(s=>sqMembers(s).length).map(s=>`<button class="pb" data-sqc="${s.id}" style="border-left:5px solid ${s.col}">${sqName(s)} <small>${sqMembers(s).length}</small></button>`).join('')}</div>
  <h4>Warriors</h4><div class="bgrid one">${warriors().map(h=>`<button class="pb" data-h="${h.id}" aria-pressed="${!!(sel&&sel.hero===h)}" ${phase!=='day'&&(!up(h)||h.wounded)?'disabled':''}>${h.name}${phase==='day'?` <small>can talk ${h.pers||0} round today</small>`:''}</button>`).join('')}</div>
  <div class="bgrid one"><button class="pb" id="ddCards">Squad cards: who is in each, and who gets on</button></div>`;
 if(which==='req')return `<h4>Want a word</h4>${PET.length?PET.map(x=>`<button class="pb pet" data-pet="${x.id}"><img class="por xs" src="${portrait(x.who)}" alt="">${x.who.name}&nbsp;<small>to ${x.to}</small></button>`).join(''):'<p class="dim">Nobody, for now.</p>'}`;
 return '';}
function bindDD(D){D.querySelectorAll('[data-info]').forEach(b=>{const f=()=>{const i=D.querySelector('#ddInfo');if(i)i.textContent=b.dataset.info;};b.onmouseenter=f;b.onfocus=f;});D.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tool=tool===b.dataset.t?null:b.dataset.t;closeDD();updUI();});
 D.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>{const r=RECIPES.find(o=>o.id===b.dataset.rec);if(!r||!recOpen(r)||curRec())return;if(bamboo<r.cost){say(`${r.n} needs ${r.cost} bamboo.`,'d');return;}bamboo-=r.cost;FORGE.cur=r.id;FORGE.pts=0;say(`The smiths start on ${r.n.toLowerCase()}.`);ddKey='';updUI();});
 D.querySelectorAll('[data-rcx]').forEach(b=>b.onclick=()=>{const r=curRec();if(r){bamboo+=Math.floor(r.cost/2);FORGE.cur=null;FORGE.pts=0;}ddKey='';updUI();});
 D.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{const x=PET.find(o=>o.id===+b.dataset.pet);closeDD();if(x)openPetition(x);});
 D.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{sel={sq:squads[+b.dataset.q]};closeDD();updUI();});
 D.querySelectorAll('[data-sqc]').forEach(b=>b.onclick=()=>{closeDD();openSquads(+b.dataset.sqc);});
 D.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{const h=people.find(p=>p.id===+b.dataset.h);closeDD();if(phase==='day')openCard(h);else{sel={hero:h};}updUI();});
 if(D.querySelector('#ddCards'))D.querySelector('#ddCards').onclick=()=>{closeDD();openSquads(sel&&sel.sq?sel.sq.id:null);};
 D.querySelectorAll('[data-j]').forEach(b=>b.onclick=e=>{const k=b.dataset.j,d=+b.dataset.d*(e.shiftKey?5:1);const able=adults().filter(p=>!p.wounded&&p.kind==='vil');JP[k]=cl((JP[k]??jobs[k])+d,0,able.length);if(JP[k]===jobs[k])delete JP[k];ddKey='';updUI();});
 D.querySelectorAll('[data-jx]').forEach(b=>b.onclick=()=>{delete JP[b.dataset.jx];ddKey='';updUI();});
 D.querySelectorAll('[data-jok]').forEach(b=>b.onclick=()=>{const k=b.dataset.jok,want=JP[k];delete JP[k];if(want==null)return;const able=adults().filter(p=>!p.wounded&&p.kind==='vil'),d=want-jobs[k];
  if(d<0){for(let i=0;i<-d;i++){const p=able.filter(p=>p.job===k).pop();if(!p)break;p.job='idle';p.site=null;}syncJobs();say(`${-d} taken off ${JOBNM(k)}. They go and rest.`);ddKey='';updUI();return;}
  const byD=(a,b)=>Math.hypot(a.x-SQ.x,a.y-SQ.y)-Math.hypot(b.x-SQ.x,b.y-SQ.y);let pick=able.filter(p=>p.job==='idle').sort(byD).slice(0,d);
  if(pick.length<d){const cnt={};for(const p of able)if(p.job!=='idle'&&p.job!==k)cnt[p.job]=(cnt[p.job]||0)+1;while(pick.length<d){const j=Object.keys(cnt).filter(j=>cnt[j]>0).sort((a,b)=>cnt[b]-cnt[a])[0];if(!j)break;const c=able.filter(p=>p.job===j&&!pick.includes(p)).sort(byD)[0];if(!c){cnt[j]=0;continue;}pick.push(c);cnt[j]--;}}
  if(!pick.length){say('There is nobody left to ask.','d');return;}closeDD();requestJob(pick,k);});}
function openDD(which,btn){if(ddOpen===which){closeDD();return;}ddOpen=which;ddKey='';const D=$('dd'),r=btn.getBoundingClientRect(),sr=$('stage').getBoundingClientRect();D.hidden=false;D.style.left=Math.max(6,Math.min(r.left-sr.left,sr.width-D.offsetWidth-6))+'px';updUI();}
function closeDD(){ddOpen=null;$('dd').hidden=true;updUI();}
addEventListener('mousedown',e=>{if(ddOpen&&!e.target.closest('#dd')&&!e.target.closest('#menus'))closeDD();},true);
function updUI(){if(phase==='day')syncJobs();const pop=living().length;$('tDay').textContent=(phase==='day'?`Day ${dayNo}`:phase==='evening'?`Evening ${dayNo}`:`Night ${dayNo}`)+` · ${SEA().n}${RAIN?', rain':''}`;
 $('tClock').textContent=phase==='day'?(clock<0.33?'Morning':clock<0.66?'Midday':clock<0.85?'Afternoon':'Dusk'):phase==='evening'?'Evening':'Night';
 const bl=phase==='night'||phase==='won'||phase==='lost'?U.filter(u=>u.team===1&&u.st==='ok').length+q.length:0;
 $('tBar').style.width=(phase==='day'?clock*100:phase==='evening'?100:Math.max(0,100-bl/Math.max(1,scout.total)*100))+'%';
 $('tRice').textContent=Math.floor(rice);$('tBam').textContent=Math.floor(bamboo);$('tPop').textContent=pop;$('tMor').textContent=Math.round(morale);
 $('tScout').innerHTML=phase==='day'||phase==='evening'?`Tonight: <b>~${scout.total}</b> from the ${Object.keys(scout.split).map(k=>ROADS.find(r=>r.k===k).n).join(' and ')}${capsOf().map(c=>` · <b title="${c.d.replace(/"/g,'')}">${c.n}</b> (${c.tag})`).join('')}${wlBar()}${dreadN>=3?` · <b style="color:#e8a060" title="These people may run when the drums start. Feed them, give them the day off, put them with friends, or build a shrine. Village morale matters most.">${dreadN} frightened</b>`:''}`:`Bandits left <b>${bl}</b>`;
 $('bPause').textContent=paused?'Resume':'Pause';$('bSpeed').textContent=speed+'x';
 // the menus along the top
 const mk=phase+'|'+tool+'|'+PET.length+'|'+ddOpen+'|'+(ctl?ctl.id:'')+'|'+warriors().filter(h=>U.includes(h)).map(h=>Math.ceil(h.spCd||0)+h.st).join(',');
 if(uiKey!==mk){uiKey=mk;const M=$('menus'),dd=(id,l)=>`<button class="pb menu" data-dd="${id}" aria-expanded="${ddOpen===id}">${l} ▾</button>`;
  M.innerHTML=(phase==='day'?dd('build',tool?(tool==='erase'?'Removing':`Build: ${KINDS[tool].n}`):'Build')+(tool?`<button class="pb" id="mStop" aria-label="Stop building">✕</button>`:'')+dd('jobs','Jobs')+dd('squads','Squads'):dd('squads','Squads'))
   +(phase!=='night'&&phase!=='won'&&phase!=='lost'?dd('req',`Requests${PET.length?` <span class="badge">${PET.length}</span>`:''}`):'')
   +(phase==='day'?`<button class="pb go" id="mAct">End the day</button>`:phase==='evening'?`<button class="pb go" id="mAct">Begin the night</button>`:
     `<button class="pb" id="mCtl" aria-pressed="${!!ctl}">${ctl?`Release ${ctl.name} (T)`:'Take a sword (T)'}</button>`+warriors().filter(h=>U.includes(h)).map(h=>`<button class="pb" data-sp="${h.id}" ${up(h)&&!(h.spCd>0)?'':'disabled'}>${SPEC[h.name].n} <small>${warriors().indexOf(h)+1}${h.spCd>0?` · ${Math.ceil(h.spCd)}`:''}</small></button>`).join(''));
  M.querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>openDD(b.dataset.dd,b));if($('mStop'))$('mStop').onclick=()=>{tool=null;updUI();};
  if($('mAct'))$('mAct').onclick=()=>{closeDD();if(phase==='day')toEvening();else if(phase==='evening')startNight();};if($('mCtl'))$('mCtl').onclick=()=>toggleCtl();
  M.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>special(people.find(p=>p.id===+b.dataset.sp)));}
 if(ddOpen){const k=ddOpen+'|'+tool+'|'+Math.floor(bamboo)+'|'+JSON.stringify(jobs)+'|'+FORGE.cur+[FORGE.weap,FORGE.arm,FORGE.bow,FORGE.fireb]+Math.floor(FORGE.pts/5)+'|'+PET.map(x=>x.id).join(',')+'|'+(sel?(sel.sq?'q'+sel.sq.i:sel.hero?'h'+sel.hero.id:'m'):'')+'|'+squads.map(s=>s.members.filter(up).length).join(',')+warriors().map(w=>w.pers).join(',');
  if(k!==ddKey){ddKey=k;const D=$('dd');D.innerHTML=ddContent(ddOpen);bindDD(D);}}
 // the side panel only appears when someone is selected or a card is open
 const sl=selList();const sk='s|'+phase+'|'+(sel&&sel.sq?sel.sq.id+(sel.sq.wall?'W':''):'')+'|'+sl.map(p=>p.id+(p.detached?'d':'')).join('.');
 if($('jobs')._k!==sk){$('jobs')._k=sk;const J=$('jobs');
  J.innerHTML=sl.length?`<h3>${sl.length===1?sl[0].name:sl.length+' selected'} <button class="pb x" id="selX" aria-label="Clear selection">✕</button></h3>${phase==='day'?`<p class="dim" style="margin:0 0 4px;font-size:13px">Ask them to take a job, or right-click a place to send them.</p><div class="jb">${Object.keys(JOBD).filter(k=>k!=='smith'||has('smithy')).map(k=>`<button class="pb" data-sj="${k}">${JOBD[k][0]}</button>`).join('')}<button class="pb" data-sj="idle">Rest</button></div>`:`<p class="dim" style="margin:0 0 4px;font-size:13px">Right-click to place them, right-drag to draw their line.</p><div class="jb">${sel&&sel.sq&&!sel.sq.bow?`<button class="pb" id="sWall" aria-pressed="${!!sel.sq.wall}">Spear wall</button>`:''}<button class="pb" id="sManW">Man the walls</button>${sl.some(p=>p.detached)?'<button class="pb" id="sRejoin">Back to their squads</button>':''}${phase==='evening'&&sl.every(p=>p.kind==='vil')?`<select id="sMove" aria-label="Move into squad"><option value="">Move into squad…</option>${SQS.filter(o=>sqMembers(o).length).map(o=>`<option value="${o.id}">${sqName(o)}</option>`).join('')}<option value="new0">+ new spear squad</option><option value="new1">+ new bow squad</option></select>`:''}</div>`}`:'';
  J.hidden=!sl.length;if($('selX'))$('selX').onclick=()=>{sel=null;updUI();};
  J.querySelectorAll('[data-sj]').forEach(b=>b.onclick=()=>{const k=b.dataset.sj;if(k!=='idle'){requestJob(selList(),k);return;}let n=0;for(const p of selList()){if(p.kind==='war'){dropCarry(p);releaseAct(p);p.job=null;p.site=null;p.standAt=null;n++;continue;}if(p.kind!=='vil'||p.wounded)continue;dropCarry(p);releaseAct(p);p.job='idle';p.standAt=null;p.site=null;n++;}syncJobs();say(`${n} told to rest.`);updUI();});
  if($('sManW'))$('sManW').onclick=()=>{manWalls(selList());updUI();};if($('sWall'))$('sWall').onclick=()=>{const q=sel.sq;q.wall=!q.wall;for(const u of q.members)u.detached=false;formSquad(q);say(q.wall?`${q.name} close up into a spear wall: deadly to the front, weak at the sides.`:`${q.name} open their ranks.`,'g');if(q.wall)bark(q.members[0],'Spears! Close up!');updUI();};if($('sRejoin'))$('sRejoin').onclick=()=>{rejoin(selList());$('jobs')._k='';updUI();};
  if($('sMove'))$('sMove').onchange=()=>{const v=$('sMove').value;if(!v)return;const t=v.startsWith('new')?newSquad(v==='new1'):SQS.find(o=>o.id===+v);for(const p of selList())moveTo(p,t);formEvening(false);rebake();bakeDirty=false;updUI();};}
 $('left').hidden=$('jobs').hidden&&$('card').hidden;
 $('help').innerHTML=ctl?`<b>${ctl.name}</b>: WASD to move, Space or click to strike, hold right mouse or G to guard (guard just as a blow lands to parry and open them up), F for ${SPEC[ctl.name].n}, R to rally anyone running nearby. T lets go.`:
  phase==='day'?(tool==='erase'?'Click anything you placed to remove it. Unbuilt parts are refunded.':tool?`<b>${KINDS[tool].n}</b>: ${KINDS[tool].line?'drag on the ground to draw it':'click to place it'}. Right-click or ✕ to stop.`:(sel?'Right-click to send them: a field, the grove, a building site, the smithy, the dojo, the fire to cook, or anywhere to wait.':'<b>Drag</b> to select people. <b>Double-click</b> someone for their card. Build, Jobs and Squads are along the top.')):
  (sel?'<b>Right-click</b> to place them, <b>right-drag</b> to draw their line. Lines along a walkway put people up on the wall.':'<b>Drag</b> to select people, or pick a squad from Squads at the top.')+(phase==='evening'?'':' T takes a warrior\'s sword. Space pauses.');}
$('bPause').onclick=()=>{paused=!paused;updUI();};$('bSpeed').onclick=()=>{speed=speed===1?2:speed===2?4:1;updUI();};
$('bStone').onclick=()=>showModal('The monument',fallen.length?`<p>${fallen.length} name${fallen.length>1?'s':''} carved so far.</p><div class="names">${fallen.map(f=>`<div>${f.name} <small>night ${f.cause.night}, ${f.cause.where}</small></div>`).join('')}</div>`:'<p>The stone is still blank.</p>',[{l:'Close'}]);
/* ---------- loop ---------- */
function resize(){const r=$('stage').getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/Math.max(1,r.height);camera.updateProjectionMatrix();}addEventListener('resize',resize);
let last=performance.now(),uiT=0;
function frame(now){requestAnimationFrame(frame);const rdt=Math.min(0.05,(now-last)/1000);last=now;
 try{if(!ctl){const sp=cam.dist*0.9*rdt,fwx=-Math.sin(cam.yaw),fwz=-Math.cos(cam.yaw);if(keys.w){cam.tx+=fwx*sp;cam.tz+=fwz*sp;}if(keys.s){cam.tx-=fwx*sp;cam.tz-=fwz*sp;}if(keys.a){cam.tx+=fwz*sp;cam.tz-=fwx*sp;}if(keys.d){cam.tx-=fwz*sp;cam.tz+=fwx*sp;}}
  if(keys.q)cam.yaw+=rdt*1.4;if(keys.e)cam.yaw-=rdt*1.4;
  const live=!paused&&!modalOn()&&!TITLE;if(live){const dt=rdt*speed*(phase==='night'?(simK=simScale(rdt)):(simK=1)),n=speed>1?speed:1;for(let i=0;i<n*2;i++){const h=dt/(n*2);if(phase==='day')dayStep(h);else if(phase==='evening')eveStep(h);else if(phase==='night'||phase==='won'||phase==='lost')nightStep(h);}}
  if(endT>0&&live){endT-=rdt;if(endT<=0){const won=phase==='won';phase='dawnwait';dawn(won);}}
  if(live)spTick(rdt);if(live)ambientStep(rdt);qsUpdate(rdt);mobHud(rdt);if(TITLE)titleCam(rdt);cineStep(rdt);tideStep(rdt);sync(live?rdt*speed*simK:0);placeCam(rdt);
  if(mouse.rdown&&sel&&phase!=='day'){lineGeo.setFromPoints([new T.Vector3(mouse.sx,0.4,mouse.sy),new T.Vector3(mouse.wx,0.4,mouse.wy)]);orderLine.material.color.set(sel.sq?sel.sq.col:'#ffffff');orderLine.visible=true;}
  else if(tool&&KINDS[tool]&&KINDS[tool].line&&tool!=='walkway'&&(mouse.down||tool==='gate')){let x1=mouse.down?mouse.sx:mouse.wx,y1=mouse.down?mouse.sy:mouse.wy,x2=mouse.wx,y2=mouse.wy;let gf=tool==='gate'?gateFit(x1,y1):null;if(!gf&&KINDS[tool].fixed){const a=mouse.down&&Math.hypot(x2-x1,y2-y1)>2?Math.atan2(y2-y1,x2-x1):Math.PI/2;x2=x1+Math.cos(a)*14;y2=y1+Math.sin(a)*14;}const f=gf||lineFit(tool,x1,y1,x2,y2);lineGeo.setFromPoints([new T.Vector3(f.x1,gf?7:0.6,f.y1),new T.Vector3(f.x2,gf?7:0.6,f.y2)]);orderLine.material.color.set(gf?'#8ee08a':'#e8d8a8');orderLine.visible=true;}
  else orderLine.visible=false;
  cursor.visible=!!tool&&phase==='day'&&!(KINDS[tool]&&KINDS[tool].line);if(cursor.visible){const rr=tool==='erase'?3:KINDS[tool].r;cursor.position.set(mouse.wx,0.3,mouse.wy);cursor.scale.set(rr,1,rr);}
  if(Math.random()<0.016*8)parts.push({x:FIRE.x+R(-1,1),y:FIRE.y+R(-1,1),h:1,vx:R(-1,1),vy:R(-1,1),vh:R(10,18),life:R(0.4,0.8),c:pk([0xff9030,0xffc040,0xff6020]),g:1});
  for(const st of S)if(st.k==='pyre'&&st.light)st.light.intensity=st.fire>0?1.6+Math.sin(now/70)*0.4:0;
  for(const st of S)if(st.k==='latrine'&&st.mesh){st.mesh.rotation.z=st.occ?Math.sin(now/45)*0.05:0;st.mesh.rotation.x=st.occ?Math.cos(now/60)*0.03:0;}
  weatherStep(live?rdt*speed:0,now);if(RAIN&&phase==='day'){hemi.intensity*=0.75;sun.intensity*=0.5;scene.background.lerp(new T.Color(0x7a8490),0.6);}else if(seasonIdx(dayNo)===3&&phase==='day'){scene.background.lerp(new T.Color(0xc8d4e0),0.5);}
  renderer.render(scene,camera);barkStep(rdt);
  let hov=null,hd=4;const list=phase==='day'?people:U;for(const u of list)if(u.st!=='dead'&&!u.gone){const d=Math.hypot(u.x-mouse.wx,u.y-mouse.wy);if(d<hd){hd=d;hov=u;}}
  if(hov&&mouse.cx!=null&&!mouse.mid&&!modalOn()){const r=$('stage').getBoundingClientRect(),t=$('tip');t.style.display='block';t.style.left=(mouse.cx-r.left+14)+'px';t.style.top=(mouse.cy-r.top+14)+'px';
   t.textContent=hov.team===0?`${hov.name}${hov.kind==='war'?' (warrior)':hov.kind==='kid'?' (child)':` · lv ${hov.lv}${hov.quirk?' · '+QUIRKS[hov.quirk]:''}`}${phase==='day'?(hov.wounded?' · wounded':hov.job&&hov.job!=='idle'?' · '+(JOBD[hov.job]?JOBD[hov.job][0]:hov.job):''):hov.st==='down'?' · DOWN':hov.st==='rout'?' · RUNNING':` · ${Math.max(0,Math.round(hov.hp))} hp`}${hov.kills?` · ${hov.kills} kills`:''}`:`${hov.ram?`Battering ram · ${hov.crewN} pushing · ${Math.round(hov.hp)} hp`:hov.rider?'Rider':hov.fire?'Fire archer':hov.brute?'Brute':hov.kind==='archer'?'Bandit archer':'Bandit'}${hov.st==='rout'?' · fleeing':''}`;}else $('tip').style.display='none';
  if(banT>0){banT-=rdt;if(banT<=0)$('banner').style.opacity=0;}uiT-=rdt;if(uiT<=0){uiT=0.25;updUI();}
 }catch(err){console.error(err);if(!frame.err){frame.err=1;say('Something went wrong: '+err.message+'. Please tell Claude.','d');}}}
function eveStep(dt){U=people.filter(p=>p.st!=='dead'&&p.kind!=='kid'&&!p.wounded&&p.sitOut!==dayNo);for(const u of U){const t=u.tower?{x:u.x,y:u.y}:u.kind==='war'?u.goal:u.slot;if(!t)continue;const dx=t.x-u.x,dy=t.y-u.y,d=Math.hypot(dx,dy);
  if(d>1.2){u.vx=L(u.vx,dx/d*18,Math.min(1,dt*4));u.vy=L(u.vy,dy/d*18,Math.min(1,dt*4));u.face=Math.atan2(u.vy,u.vx);}else{u.vx*=0.8;u.vy*=0.8;const out=Math.atan2(u.y-SQ.y,u.x-SQ.x);u.face=out;}u.x+=u.vx*dt;u.y+=u.vy*dt;u.ph+=Math.hypot(u.vx,u.vy)*dt*0.55;pushHouses(u);}}
// start
resize();
const go=()=>{$('load').remove();let has=null;try{has=JSON.parse(localStorage.getItem('nis_save')||'null');}catch(e){}
 const begin=()=>{atlasTex.image=atlas;atlasTex.needsUpdate=true;spriteMat.uniforms.cell.value.set(1/BAKE.NF,1/bakeRows);updUI();requestAnimationFrame(frame);};
 TITLE=true;const fresh=!(has&&has.v===1);if(!fresh){try{load();}catch(e){console.error(e);newVillage();}}else newVillage();begin();showTitle(fresh);};
setTimeout(go,30);
window.__wc=warlordC;window.__bp=bossPal;window.__nis={addBamboo:n=>{bamboo+=n;},get cam(){return {...cam}},get WAVES(){return WAVES},get tNight(){return tNight},MAP:{FIELDS,GROVE,TREES,ROADS},fallBack,holdWalls,sallyForth,volley,ringPress,ringDone,get TID(){return TID},turningPoint,heraldCine,cineSkip,get CINE(){return CINE},get TITLE(){return TITLE},navDir,navClear,aStar,navBuild,get NAVN(){return NAVN},get navBudget(){return navBudget},get LOGALL(){return window.__logall||[]},topical,threadBeat,gagBeat,storyStep,get CHATSET(){return CHATSET},growUp,refugees,proposal,popDay,gateFit,setGateIn,lineFit,qsUpdate,SND,SNDSET,sfx,sndToggle,startDay,get WL(){return WL},herald,memorial,storyDay,get MQ(){return MQ},arrivals,renCard,joinWarrior,get ARR(){return ARR},setDay:n=>{dayNo=n;},dreadList,courageOf,rally,setMorale:v=>{morale=v;},get dreadN(){return dreadN},special,spTick,ignite,flammables,get FIRES(){return FIRES},get scout(){return scout},get GHN(){return GHOSTS.length},get SLOW(){return slowT},get CAM(){return camPunch.k},WELL,HOUSES,get FXN(){return fx.length},get PARTS(){return parts.length},get ARCS(){return ARCS},rebakeT:w=>{WEAR=w;const t=performance.now();rebake();return Math.round(performance.now()-t)+'ms rows '+bakeRows+' atlas '+atlas.width+'x'+atlas.height;},seasonShot:si=>{paintTextures(si);paintGround(si);const c=document.createElement('canvas');c.width=W;c.height=H+90;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(base,0,0);let i=0;for(const k in PT){x.drawImage(PT[k].c,4+i*44,H+6,PT[k].c.width*2.5,PT[k].c.height*2.5);i++;}return c.toDataURL();},requestJob,gainXP,get CONV(){return CONV},openFull,get PET(){return PET},pestilence,get corpses(){return corpses},setSel,orderAt,manWalls,selList,updUI,promote,get LADS(){return LADS},get WALKS(){return WALKS},get FORGE(){return FORGE},get BARKS(){return BARKS},get state(){return {phase,dayNo,rice,bamboo,people,U,S,squads,q,scout,fallen,jobs,corpses};},place,toEvening,startNight,nightStep,dayStep,dawn,setPhase:p=>phase=p};
}
