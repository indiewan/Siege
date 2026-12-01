/* rig kit: the side-scroller's procedural pixel rig, reused to bake 2.5D sprites */
const isKid=u=>!!u.C.child,isWar=u=>!!u.C.warrior;const moveOf=u=>u.move||{Tetsu:'cut',Bunta:'slam',Akane:'shot',Ren:'song'}[u.name]||null;function drawVeh(){}
let sel=[],phase='day',usedNames=new Set(),night=null,SET={},ctrl={unit:null},TECH={weap:0,arm:0,xbow:0,fireb:0};
const VW=320,VH=160,G=140,WALKH=34,GW=G-WALKH;let WW=660,SQ=330,MON=364,TRAIN_X=294,GROVE_X=424,HOUSES=[200,232,262,398,454],LAYOUT='valley';
const SIDE={L:{dir:1,outer:50,gate:90,oil:136,bar:165,field:16},R:{dir:-1,outer:610,gate:570,oil:524,bar:495,field:644}};
const RAMP={L:{x0:90,x1:114,ladder:114},R:{x0:546,x1:570,ladder:546}};
const DAY_LEN=140;
const UPG={gate:{cap:[60,90,120],cost:[[15,5],[25,10]]},bar:{cap:[40,60,80],cost:[[10,0],[20,5]]},spike:{max:[4,6,8],cost:[[8,0],[14,0]]},oil:{max:[2,3,4],cost:[[6,6],[10,10]]}};
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');cv.width=VW;cv.height=VH;
const img=ctx.createImageData(VW,VH),ID=img.data;
const buf=new Uint8Array(VW*VH),tmp=new Uint8Array(VW*VH),fxb=new Uint8Array(VW*VH);
let tgt=buf,OX=0,CX0=0,CX1=VW-1,CY0=0,CY1=VH-1;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const add=(p,x,y)=>[p[0]+x,p[1]+y],addv=(p,d,k)=>[p[0]+d[0]*k,p[1]+d[1]*k];
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];


/* ---------- pixel primitives ---------- */
function setp(x,y,c){x=Math.round(x-OX);y=Math.round(y);if(x<CX0||y<CY0||x>CX1||y>CY1)return;tgt[y*VW+x]=c;}
function disc(p,r,c){const cx=p[0],cy=p[1];if(r<0.75){setp(cx,cy,c);return;}const r2=r*r+0.15;
 for(let y=Math.floor(cy-r);y<=Math.ceil(cy+r);y++)for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){const dx=x-cx,dy=y-cy;if(dx*dx+dy*dy<=r2)setp(x,y,c);}}
function taper(p,q,r0,r1,c){const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*1.5)+1;for(let i=0;i<=n;i++){const t=i/n;disc([lerp(p[0],q[0],t),lerp(p[1],q[1],t)],lerp(r0,r1,t),c);}}
const line=(p,q,r,c)=>taper(p,q,r,r,c);
function poly(pts,c){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
 for(let y=Math.floor(y0);y<=Math.ceil(y1);y++)for(let x=Math.floor(x0);x<=Math.ceil(x1);x++){let ins=false;
  for(let i=0,j=pts.length-1;i<pts.length;j=i++){const xi=pts[i][0],yi=pts[i][1],xj=pts[j][0],yj=pts[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}
  if(ins)setp(x,y,c);}}


/* ---------- springs and ropes ---------- */
class Spr{constructor(){this.x=0;this.v=0;this.t=0}step(dt,k,d){this.v+=(k*(this.t-this.x)-d*this.v)*dt;this.x+=this.v*dt;}}
class Rope{
 constructor(n,len,g,stiff,r,c){Object.assign(this,{n,len,g,stiff,r,c});this.p=null;}
 step(ax,ay,rx,ry,dt,damp,sm){const l=Math.hypot(rx,ry)||1;rx/=l;ry/=l;
  if(!this.p){this.p=[];for(let i=0;i<this.n;i++){const x=ax+rx*this.len*i,y=ay+ry*this.len*i;this.p.push({x,y,px:x,py:y});}}
  const p=this.p;p[0].x=p[0].px=ax;p[0].y=p[0].py=ay;
  for(let i=1;i<this.n;i++){const q=p[i];if(Math.abs(q.y-ay)>20||Math.abs(q.x-ax)>20){q.x=q.px=ax+rx*this.len*i;q.y=q.py=ay+ry*this.len*i;}
   const vx=(q.x-q.px)*damp,vy=(q.y-q.py)*damp;q.px=q.x;q.py=q.y;q.x+=vx;q.y+=vy+this.g*dt*dt;
   const s=Math.min(0.9,this.stiff*sm);q.x+=(ax+rx*this.len*i-q.x)*s;q.y+=(ay+ry*this.len*i-q.y)*s;}
  for(let k=0;k<3;k++)for(let i=1;i<this.n;i++){const a=p[i-1],b=p[i];const dx=b.x-a.x,dy=b.y-a.y;const d=Math.hypot(dx,dy)||0.001;const df=(d-this.len)/d;
   if(i===1){b.x-=dx*df;b.y-=dy*df;}else{a.x+=dx*df*0.5;a.y+=dy*df*0.5;b.x-=dx*df*0.5;b.y-=dy*df*0.5;}}}
 draw(){const p=this.p;if(!p)return;for(let i=1;i<p.length;i++){const t=i/(p.length-1);line([p[i-1].x,p[i-1].y],[p[i].x,p[i].y],this.r*(1-t*0.4),this.c);}}
}
function ropeSet(C){
 const L=[],R=(n,len,g,st,r,c,at,ox,oy,dx,dy,layer)=>L.push({rope:new Rope(n,len,g,st,r,c),at,ox,oy,dx,dy,layer});
 if(!C.child)R(4,1.5,300,0.03,0.6,9,'sash',-2.8,0,-0.35,0.94,'back');
 if(C.hair==='topknot')R(3,1.3,60,0.3,1.0,4,'head',-1.2,-3.2,-0.6,-0.8,'front');
 if(C.hair==='wild'){R(3,1.2,30,0.25,0.9,4,'head',-0.5,-3.2,-0.2,-1,'front');R(3,1.2,30,0.25,0.9,4,'head',-2.2,-2.4,-0.9,-0.5,'front');R(3,1.1,30,0.25,0.9,4,'head',1.0,-3.0,0.4,-0.9,'front');}
 if(C.hair==='tufts'){R(2,1.2,30,0.3,0.8,4,'head',0.8,-3.1,0.6,-0.8,'front');R(2,1.2,30,0.3,0.8,4,'head',-0.8,-3.3,-0.3,-1,'front');}
 if(C.hair==='pony')R(7,1.4,220,0.03,0.9,4,'head',-1.6,-3.0,-1,-0.2,'back');
 if(C.band){R(5,1.4,120,0.03,0.5,15,'head',-3.2,-1.8,-0.95,0.3,'back');R(4,1.4,140,0.03,0.5,15,'head',-3.2,-1.6,-0.8,0.6,'back');}
 return L;
}


/* ---------- palettes and characters ---------- */
const ROLES={skin:2,skinD:3,hair:4,top:5,topD:6,bot:7,botD:8,sash:9,sashD:10,blade:11,hilt:13,guard:14,accent:15,foot:16,footD:17,collar:19};
const FXC={37:[255,176,200],38:[255,212,226],20:[255,246,200],21:[255,255,255],23:[150,210,255],24:[255,210,90],25:[176,150,110],26:[255,120,60],27:[255,232,160],28:[150,110,64],29:[120,200,90],30:[90,70,50],31:[255,160,40],32:[230,80,30],33:[240,230,200],34:[190,26,30],35:[130,14,20],36:[255,255,190]};
function buildPal(col){const p=[];p[1]=[26,18,32];p[12]=[150,150,156];p[28]=[150,110,64];p[30]=[110,80,50];p[33]=[240,230,200];p[34]=[118,78,46];p[35]=[84,54,32];p[36]=[40,30,26];p[37]=[170,60,40];p[38]=[210,190,150];p[39]=[58,58,70];p[40]=[150,154,168];p[41]=[120,40,34];p[42]=[62,74,112];p[43]=[220,180,70];p[44]=[150,56,44];p[45]=[80,94,138];p[46]=[200,200,200];p[47]=[255,255,255];for(const k in ROLES)p[ROLES[k]]=hex(col[k]);return p;}
const shade=(h,k)=>{const c=hex(h);return '#'+c.map(v=>Math.round(clamp(v*k,0,255)).toString(16).padStart(2,'0')).join('');};
const BASE={head:1,wid:1,arm:4.2,lean:0,crouch:0,blade:12,bladeW:0.5,speed:20,run:55,stride:3,lift:2,bob:1,swagger:0,ex:1.2,spr:0.4,bounce:0.3,react:1,breathRate:2,breathAmp:0.5,hair:'none',hp:5,dmg:1,reach:12,cd:1.1,weapon:'katana'};
const mkC=o=>Object.assign({},BASE,o);
const WSTRIKE={wind:0.09,cut:0.06,hold:0.03,rec:0.22,w:{hx:0.5,hy:-4,b:-1.8},c:{hx:6,hy:2,b:0.5},leanW:-0.05,leanC:0.15,crW:0.3,crC:1,lunge:14,shake:0.6};
const TETSU=mkC({warrior:true,role:'the veteran',leg:11.5,torso:9,lean:0.07,crouch:0.8,speed:20,run:72,stride:2.8,lift:1.5,bob:0.5,ex:0.8,spr:0.15,bounce:0.1,react:0.4,breathRate:1.4,breathAmp:0.6,hair:'topknot',
 beard:[[1.4,3.2],[2.0,3.1],[0.8,3.0],[2.7,1.7]],hp:16,dmg:3,reach:13,cd:0.9,rally:1.6,
 col:{skin:'#d9a679',skinD:'#b07d58',hair:'#bdb8b2',top:'#7a5a3e',topD:'#563e2a',bot:'#4a4a56',botD:'#33333d',sash:'#2f3a4a',sashD:'#222a36',blade:'#dfe6ee',hilt:'#3b2a2a',guard:'#c9a040',accent:'#c9a040',foot:'#e8e0d0',footD:'#b8b0a0',collar:'#3e2c1e'},
 ready:{hx:3.8,hy:4.6,b:-0.2},strike:WSTRIKE});
const BUNTA=mkC({warrior:true,role:'the braggart',leg:11,torso:9.5,head:1.05,wid:1.3,arm:4.4,lean:-0.07,blade:15,bladeW:0.8,bareArms:true,openChest:true,
 speed:20,run:66,stride:4.4,lift:2.4,bob:1.8,swagger:0.09,ex:1.8,spr:0.5,bounce:0.6,react:1.4,breathRate:2.6,breathAmp:0.7,hair:'wild',beard:[[2.4,2.4],[1.8,3.0],[1.2,3.2],[0.6,3.0],[2.9,1.6]],
 hp:20,dmg:4,reach:15,cd:1.4,cleave:true,rally:1.2,
 col:{skin:'#c98a5e',skinD:'#9e6440',hair:'#241c22',top:'#a83a2a',topD:'#7a2618',bot:'#6a5a3a',botD:'#4a3e28',sash:'#d8a838',sashD:'#a07a20',blade:'#e0e6ee',hilt:'#2a2020',guard:'#8a8a8a',accent:'#d8a838',foot:'#c98a5e',footD:'#9e6440',collar:'#7a2618'},
 ready:{hx:1.2,hy:-0.5,b:-2.5},strike:{wind:0.26,cut:0.09,hold:0.08,rec:0.34,w:{hx:-3.5,hy:-5.5,b:-3.3},c:{hx:6,hy:4.5,b:1.4},leanW:-0.3,leanC:0.45,crW:0,crC:2.5,lunge:30,shake:2,heavy:true}});
const AKANE=mkC({warrior:true,role:'the quiet master',leg:12.5,torso:9,head:0.95,wid:0.85,speed:24,run:78,stride:3.4,lift:1.0,bob:0.15,ex:0.9,spr:0.35,bounce:0,react:0.8,breathRate:1.2,breathAmp:0.2,hair:'pony',
 hp:14,dmg:3.5,reach:13,cd:0.7,dodge:0.35,rally:1,
 col:{skin:'#e6b892',skinD:'#bd8d68',hair:'#1c1620',top:'#2e2e40',topD:'#1e1e2c',bot:'#3a3448',botD:'#262234',sash:'#8a8a9a',sashD:'#5e5e6e',blade:'#f0f4fa',hilt:'#6a2a2a',guard:'#c0c0c8',accent:'#c0c0c8',foot:'#2a2a34',footD:'#1c1c24',collar:'#e8e4dc'},
 ready:{hx:3,hy:6,b:0.6},strike:{wind:0.04,cut:0.05,hold:0.12,rec:0.2,w:{hx:1.4,hy:7,b:2.2},c:{hx:7,hy:-2,b:-0.75},leanW:0.1,leanC:0.25,crW:1.2,crC:1.5,lunge:30,shake:0}});
const REN=mkC({warrior:true,role:'the young one',leg:10.5,torso:8,head:1.1,wid:0.95,arm:3.9,lean:0.03,blade:11,band:true,speed:26,run:80,stride:3.2,lift:3,bob:1.4,ex:1.6,spr:0.4,bounce:0.45,react:1.2,breathRate:3,hair:'tufts',
 hp:13,dmg:2.5,reach:12,cd:0.8,rally:1.4,
 col:{skin:'#f0c49a',skinD:'#c8966e',hair:'#3a2a24',top:'#6aa8d8',topD:'#4a7eb0',bot:'#e8e0cc',botD:'#b8ae98',sash:'#2a4a7a',sashD:'#1c3456',blade:'#dfe6ee',hilt:'#3b2a2a',guard:'#c9a040',accent:'#d8402e',foot:'#f4f0e6',footD:'#c4bca8',collar:'#f4f0e6'},
 ready:{hx:3.4,hy:5,b:-0.9},strike:{wind:0.16,cut:0.08,hold:0,rec:0.32,w:{hx:-1,hy:-6.5,b:-2.4},c:{hx:6.5,hy:3,b:1.1},leanW:-0.15,leanC:0.4,crW:0.3,crC:1.8,lunge:30,shake:1}});
function roninC(){const top=pick(['#3a4a5a','#5a3a3a','#4a4a3a','#3a3a4a']);return mkC({warrior:true,role:'the ronin',leg:11+Math.random(),torso:9,lean:0.04,crouch:0.4,speed:21,run:70,stride:3.2,lift:2,bob:0.9,ex:1.1,hair:pick(['topknot','wild']),
 hp:15,dmg:3,reach:13,cd:1,rally:1.1,beard:Math.random()<0.5?[[2.4,2.4],[1.8,3.0]]:null,
 col:{skin:pick(['#d9a679','#c99064','#e0b088']),skinD:'#a87648',hair:'#1e1a1c',top,topD:shade(top,0.7),bot:'#2e2e34',botD:'#202024',sash:'#7a6a5a',sashD:'#5a4a3e',blade:'#dfe6ee',hilt:'#2a2020',guard:'#9a8a5a',accent:'#9a8a5a',foot:'#d0c8b8',footD:'#a09888',collar:shade(top,0.6)},
 ready:{hx:3.6,hy:4.8,b:-0.4},strike:WSTRIKE});}
const SKINS=[['#e0b088','#b8865e'],['#d4a070','#a87648'],['#c99064','#9c6a40']];
const TOPS=['#8a6a4a','#6a7a5a','#7a5a6a','#5a6a7a','#9a7a4a','#6a5a3a','#7a6a5a','#5a5a6a'];
const QUIRKS={stubborn:'stubborn',lucky:'lucky',hothead:'hothead',sings:'sings when scared',twin:'twin',strong:'strong',sharp:'sharp-eyed',glutton:'glutton',coward:'coward'};
function villagerC(quirk,opts={}){
 const sk=opts.skin||pick(SKINS),top=opts.top||pick(TOPS),old=quirk==='stubborn';
 return mkC({leg:old?10.4:10.6+Math.random(),torso:8.2+Math.random()*0.8,wid:quirk==='strong'||quirk==='glutton'?1.15:0.9+Math.random()*0.15,arm:4,lean:old?0.14:0.03,crouch:old?1.2:0.4,blade:16,weapon:'spear',
  speed:old?16:21,run:old?45:55,stride:3,lift:old?1.2:2,bob:old?0.5:0.9,hair:opts.hair||pick(['topknot','tufts','none']),fem:!!opts.fem,band:quirk==='hothead',hat:quirk==='hothead'?null:opts.hat||null,scarfC:opts.hat==='scarf'?(hstr(opts.hairC||'x')%2?33:42):0,
  beard:old?[[1.4,3.2],[2.0,3.1],[0.8,3.0],[2.7,1.7]]:null,
  col:{skin:sk[0],skinD:sk[1],hair:old?'#c8c4be':(opts.hairC||'#2a2024'),top,topD:shade(top,0.72),bot:'#4a4a3a',botD:'#34342a',sash:'#7a6a4a',sashD:'#5a4a32',blade:'#cfd6de',hilt:'#8a7a3a',guard:'#8a7a3a',accent:'#c04030',foot:'#a08a6a',footD:'#7a6a50',collar:shade(top,0.6)},
  ready:{hx:4,hy:4.5,b:-0.15},strike:{wind:0.14,cut:0.07,hold:0.04,rec:0.2,w:{hx:0.5,hy:4.5,b:-0.1},c:{hx:8,hy:3.5,b:0.05},leanW:-0.08,leanC:0.2,crW:0.2,crC:0.8,lunge:8,shake:0},
  hp:6,dmg:1,reach:17,cd:1.1});
}
function childC(){const top=pick(TOPS),sk=pick(SKINS);return mkC({child:true,leg:7,torso:5.5,head:1.25,wid:0.8,arm:3,weapon:'none',hair:pick(['tufts','topknot']),speed:18,run:40,stride:2.4,lift:2,bob:1.2,hp:3,
 col:{skin:sk[0],skinD:sk[1],hair:'#2a2024',top,topD:shade(top,0.72),bot:'#5a5a4a',botD:'#44443a',sash:'#6a5a40',sashD:'#4a3e2c',blade:'#999',hilt:'#555',guard:'#555',accent:'#c04030',foot:'#a08a6a',footD:'#7a6a50',collar:shade(top,0.6)},
 ready:{hx:2.4,hy:3,b:0},strike:{wind:0.1,cut:0.05,hold:0,rec:0.14,w:{hx:1.5,hy:1,b:0},c:{hx:4,hy:2.5,b:0},leanW:-0.05,leanC:0.1,crW:0,crC:0.3,lunge:0,shake:0}});}
function banditC(type){
 if(type==='warlord')return warlordC();
 if(type==='ram'||type==='cart')return vehC(type);
 if(type==='archer'||type==='fire'||type==='horse'||type==='ninja'||type==='drum'){
  const C=banditC('n');C.type=type;
  if(type==='archer'||type==='fire'){C.weapon='bow';C.ranged=true;C.hp=4;C.dmg=0.6;C.reach=9;C.cd=type==='fire'?3.2:2.6;C.speed=15;C.blade=8;C.ready={hx:4,hy:2.5,b:-0.3};if(type==='fire'){C.col=Object.assign({},C.col,{sash:'#c84020',accent:'#e06020'});C.band=true;}}
  if(type==='horse'){C.mounted=true;C.weapon='sword';C.blade=12;C.hp=9;C.dmg=1.6;C.reach=13;C.speed=40;C.react=0.5;C.stride=5;C.cd=1.3;}
  if(type==='ninja'){C.weapon='sword';C.blade=8;C.hp=5;C.dmg=2;C.reach=10;C.speed=26;C.cd=0.8;C.dodge=0.3;C.hair='none';C.band=true;C.bareArms=false;C.openChest=false;
   C.col=Object.assign({},C.col,{top:'#22263a',topD:'#171a28',bot:'#22263a',botD:'#171a28',sash:'#3a3e58',sashD:'#2a2e44',hair:'#14141c',accent:'#14141c',foot:'#1c1c26',footD:'#121218',collar:'#14141c',blade:'#c0c8d0'});}
  if(type==='drum'){C.weapon='drum';C.hp=6;C.dmg=0.5;C.reach=8;C.speed=12;C.cd=0.45;C.ready={hx:3.5,hy:3,b:-0.6};C.strike={wind:0.08,cut:0.05,hold:0,rec:0.12,w:{hx:3,hy:0,b:-1.2},c:{hx:4,hy:4,b:0.4},leanW:0,leanC:0.1,crW:0,crC:0.4,lunge:0,shake:0};}
  return C;}
 const big=type==='big',sk=pick(SKINS),top=pick(['#5a4a3a','#4a3a3a','#3a3a32','#6a3a2a','#4a4a52']),club=big||Math.random()<0.5;
 return mkC({bandit:true,big,leg:big?12:10.5+Math.random()*1.5,torso:big?10:8.5,wid:big?1.35:0.95+Math.random()*0.15,arm:big?4.5:4.1,lean:0.1,crouch:0.6,
  blade:big?11:9+Math.random()*2,bladeW:club?(big?1.1:0.8):0.5,weapon:club?'club':'sword',bareArms:big||Math.random()<0.4,openChest:big,
  speed:big?13:16+Math.random()*4,run:40,stride:3.4,lift:2,bob:1.2,swagger:big?0.05:0.03,ex:1.4,spr:0.5,bounce:0.4,react:big?0.6:1.2,breathRate:2.5,breathAmp:0.6,
  hair:pick(['wild','topknot','none']),band:Math.random()<0.4,beard:Math.random()<0.5?[[2.4,2.4],[1.8,3.0],[1.2,3.2]]:null,
  col:{skin:sk[0],skinD:sk[1],hair:'#1e1a1c',top,topD:shade(top,0.7),bot:'#2e2a26',botD:'#222020',sash:'#5a3a2a',sashD:'#3e2a1e',blade:club?'#7a5a38':'#9a9a90',hilt:'#3a2a20',guard:'#5a5a50',accent:'#a02a22',foot:'#4a3a2a',footD:'#3a2a1e',collar:shade(top,0.6)},
  ready:club?{hx:2.5,hy:2,b:-1.6}:{hx:3.5,hy:4.5,b:-0.4},
  strike:{wind:0.2,cut:0.08,hold:0.05,rec:0.25,w:{hx:-1,hy:-6,b:-2.5},c:{hx:6,hy:3,b:1.0},leanW:-0.15,leanC:0.35,crW:0.2,crC:1.4,lunge:10,shake:big?1.2:0.4},
  hp:big?11:5,dmg:big?2:1,reach:big?13:11,cd:big?1.6:1.25});
}
const TOOLR={hx:3,hy:5,b:0.7},TOOLK={wind:0.22,cut:0.07,hold:0.05,rec:0.24,w:{hx:1,hy:-3.5,b:-2.0},c:{hx:5,hy:4.5,b:1.2},leanW:-0.1,leanC:0.3,crW:0.2,crC:1.2,lunge:0,shake:0};


/* ---------- rig ---------- */
const easeOut=t=>1-(1-t)*(1-t),easeIO=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
const mix=(a,b,k)=>({hx:lerp(a.hx,b.hx,k),hy:lerp(a.hy,b.hy,k),b:lerp(a.b,b.b,k)});
const times=K=>{const t1=K.wind,t2=t1+K.cut,t3=t2+K.hold;return [t1,t2,t3,t3+K.rec];};
function kOf(u){if(u.tool==='crossbow'||u.tool==='yumi'||u.C.weapon==='bow'){const a=u.aim||0.3;return {wind:0.35,cut:0.04,hold:0.1,rec:0.3,w:{hx:4.5,hy:2.5,b:a},c:{hx:3,hy:2.5,b:a-0.25},leanW:0,leanC:-0.1,crW:0.2,crC:0.3,lunge:0,shake:0};}return u.tool?TOOLK:u.C.strike;}
function readyOf(u){if(u.climb)return {hx:1,hy:-6,b:-1.2};if(u.rallyPose)return {hx:1,hy:-7.5,b:-1.57};if(u.tool==='crossbow'||u.tool==='yumi'||u.C.weapon==='bow')return {hx:4.5,hy:2.5,b:u.aim||(u.C.weapon==='bow'?-0.4:0.3)};return u.tool?TOOLR:u.C.ready;}
function attackPose(u){
 if(u.spP)return u.spP;
 const S=u.S,K=kOf(u),r=readyOf(u);
 if(S.atkT<0)return {...r,lean:0,crouch:0};
 const t=S.atkT,[t1,t2,t3]=times(K);let o,k;
 if(t<t1){k=easeOut(t/t1);o=mix(r,K.w,k);o.lean=lerp(0,K.leanW,k);o.crouch=lerp(0,K.crW,k);}
 else if(t<t2){k=(t-t1)/K.cut;o=mix(K.w,K.c,k);o.lean=lerp(K.leanW,K.leanC,k);o.crouch=lerp(K.crW,K.crC,k);}
 else if(t<t3){o={...K.c,lean:K.leanC,crouch:K.crC};}
 else{k=easeIO(Math.min(1,(t-t3)/K.rec));o=mix(K.c,r,k);o.lean=lerp(K.leanC,0,k);o.crouch=lerp(K.crC,0,k);}
 return o;
}
function ik(a,t,l1,l2,bend){let dx=t[0]-a[0],dy=t[1]-a[1];let d=Math.hypot(dx,dy);const m=l1+l2-0.05;if(d>m){dx*=m/d;dy*=m/d;d=m;}if(d<0.5)d=0.5;
 const ang=Math.atan2(dy,dx);const c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1);const ka=ang-bend*Math.acos(c);
 return {e:[a[0]+Math.cos(ka)*l1,a[1]+Math.sin(ka)*l1],h:[a[0]+dx,a[1]+dy]};}
const TWOHAND={katana:2.2,spear:4.5,hoe:3.5,crossbow:3};
function computeRig(u){
 const S=u.S,C=u.C,f=S.f,E=C.ex,w=S.walkAmt,ph=S.phase,fx=S.x,fy=S.gy+S.y,weapon=u.climb?'none':(u.tool||C.weapon);
 const breath=Math.sin(S.t*C.breathRate)*C.breathAmp*(1-w);
 const atk=attackPose(u),ek=Math.min(1.4,0.5+0.5*E),L2=C.leg/2;
 let hipX=fx,hipY=C.mounted&&!u.dead?fy-17.6-Math.abs(Math.sin(ph*1.6*2))*0.7*w+Math.sin(ph*1.6*2)*0.5:fy-C.leg*0.92+C.crouch;
 if(S.grounded&&!C.mounted){hipY+=-w*C.bob*(1-Math.abs(Math.sin(ph)))+w*C.bob*0.5;hipX+=f*0.5*w;}
 hipY+=atk.crouch;hipX+=f*atk.crouch*0.3;
 if(u.dead||u.down)hipY+=Math.min(1,S.deadT*4)*C.leg*0.6;
 const P=(u.pose&&!u.dead&&!u.down&&!u.climb&&S.grounded)?u.pose:null,SIT=P==='sit'||P==='sitEat'||P==='sitTalk';
 if(SIT){hipX=fx;hipY=fy-3.6*(C.child?0.8:1);}
 if(P==='lie'){hipX=fx;hipY=fy-2.2;}
 if(P==='jiggle'){hipX+=Math.sin(S.t*24)*0.8;hipY+=Math.abs(Math.sin(S.t*12))*0.7;}
 if(P==='cower'){hipX=fx-f*2+Math.sin(S.t*31)*0.25;hipY=fy-4.4+Math.abs(Math.sin(S.t*9))*0.35;}
 if(P==='pray'){hipX=fx-f*0.5;hipY=fy-4.8;}
 let a=S.lean.x+(C.lean+atk.lean)*f+C.swagger*Math.sin(ph)*w;
 if(SIT)a=f*(P==='sitTalk'?0.08+Math.sin(S.t*3)*0.08:0.16);if(P==='lie')a=-f*1.5;if(P==='stir')a=f*0.12;if(P==='cower')a=f*(1.5+Math.sin(S.t*9)*0.05);if(P==='pray')a=f*(0.15+Math.max(0,Math.sin(S.t*0.8))*0.5);if(P==='eat')a=f*0.06;
 const u2=[Math.sin(a),-Math.cos(a)];
 const ha=a+S.headLag.x+(P==='lie'?-f*0.1:0),hu=[Math.sin(ha),-Math.cos(ha)];
 const s=clamp(S.squash.x,-0.35,0.45),sy=1-s,sx=1+s*0.6;
 const T=p=>[fx+(p[0]-fx)*sx,fy+(p[1]-fy)*sy];
 const hipR=[hipX,hipY],chestR=addv(add(hipR,0,-breath*0.6),u2,C.torso),neckR=addv(chestR,u2,1.1),headR=addv(neckR,hu,3.1*C.head);
 const sFR=add(chestR,f*0.9*C.wid,0.9),sBR=add(chestR,-f*0.9*C.wid,0.9);
 const hw=(S.hitT>=0&&S.hitT<0.4)?(1-S.hitT/0.4)*C.react:0,push=S.push;
 let hFR=add(sFR,f*atk.hx,atk.hy+S.grip.x+(S.atkT<0?Math.sin(ph*2)*0.4*w:0));
 hFR=add(hFR,-push*2.2*hw,-3.5*hw);
 const b=atk.b-hw*0.9,d=[f*Math.cos(b),Math.sin(b)];
 const th=TWOHAND[weapon];
 let hBR=th?addv(hFR,d,-th):add(sBR,f*Math.sin(ph)*2.4*w*ek+f*0.4-push*2.5*hw,7.4-4*hw);
 if(u.climb)hBR=add(sBR,f*1.5,-4+Math.sin(ph)*2);
 if(u.carry)hBR=add(sBR,f*0.5,-2);
 if(P){const tt=S.t;
  if(P==='sit'){hFR=add(hipR,f*4.6,-1.6);hBR=add(hipR,f*3.2,-1);}
  else if(P==='sitTalk'){hFR=add(chestR,f*(3.6+Math.sin(tt*5)*1.4),1.5+Math.cos(tt*3.7)*2.2);hBR=add(hipR,f*3.2,-1);}
  else if(P==='sitEat'||P==='eat'){const bowl=SIT?add(hipR,f*4,-3.2):add(chestR,f*3.6,4.5),cyc=(tt*0.9)%1,up=cyc<0.35?Math.sin(cyc/0.35*Math.PI):0;
   hBR=bowl;hFR=[lerp(bowl[0]+f*0.5,headR[0]+f*2.2,up),lerp(bowl[1]-1.2,headR[1]+2,up)];}
  else if(P==='stir'){hFR=[FIRE_X-2.5+Math.cos(tt*4)*1.4,fy-12.5+Math.sin(tt*4)*0.7];hBR=add(sBR,f*1.2,5.5);}
  else if(P==='lie'){hFR=add(chestR,f*1.5,-1.2);hBR=add(hipR,f*0.5,-1.5);}
  else if(P==='jiggle'){hFR=add(hipR,f*1.8,0.6);hBR=add(hipR,f*1.2,0.4);}
  else if(P==='cower'){hFR=add(headR,f*0.6,-2.4);hBR=add(headR,-f*1.2,-2.2);}
  else if(P==='pray'){hFR=add(chestR,f*3,-1.5);hBR=add(chestR,f*2.6,-1.2);}}
 const hip=T(hipR),chest=T(chestR),neck=T(neckR),head=T(headR),sF=T(sFR),sB=T(sBR);
 const armF=ik(sF,T(hFR),C.arm,C.arm,-f),armB=ik(sB,T(hBR),C.arm,C.arm,-f);
 const knees=[],feet=[];
 for(let i=0;i<2;i++){let tx,ty;
  if(u.climb){tx=fx+f*1;ty=fy-Math.max(0,Math.sin(ph+i*Math.PI))*3;}
  else if(S.grounded){const p=ph+i*Math.PI,st=(i===0?1.7:-1.5)*C.wid*(1-w);tx=fx+f*(Math.sin(p)*S.strideNow*w*ek+st);ty=fy-Math.max(0,Math.cos(p))*C.lift*w*Math.min(1.5,E+0.2);}
  else{const tuck=clamp(-S.vy/110,0,1)*Math.min(1.5,E);tx=fx+f*(i===0?2.4:-1.6);ty=hipR[1]+C.leg*0.88-tuck*3.2-(i===0?0.8:0);}
  if(C.mounted&&!u.dead){tx=hipR[0]+f*(i?2:3.2);ty=hipR[1]+7.2;}
  if(SIT){tx=fx+f*(i?4.2:5.8)*(C.child?0.8:1);ty=fy;}
  if(P==='lie'){tx=fx+f*(i?8.4:9);ty=fy-(i?0.6:1.4);}
  if(P==='cower'||P==='pray'){tx=fx-f*(i?4.2:5.2);ty=fy;}
  if(P==='jiggle'){tx=fx+f*(i?-0.4:0.9)+Math.sin(S.t*24)*0.3;ty=fy-((Math.floor(S.t*7)%2)===i?1.2:0);}
  if(u.dead||u.down){tx=fx-f*(i?3:1)*Math.min(1,S.deadT*4)-u.fallDir*2;ty=fy;}
  tx=fx+(tx-fx)*sx;if((P==='cower'||P==='pray')&&!u.dead&&!u.down){const kb=P==='cower'?-1:0;knees.push([fx+f*(2.2-i*0.6+kb),fy-0.6]);feet.push([fx-f*(i?2.6:3.2)+f*kb,fy]);continue;}const L=ik(hip,[tx,ty],L2,L2,f);knees.push(L.e);feet.push(L.h);}
 const R={f,hip,chest,neck,head,sF,sB,eF:armF.e,hF:armF.h,eB:armB.e,hB:armB.h,knees,feet,u:u2,d,b,weapon,pose:P};
 const bl=u.tool?6:C.blade;R.bladeBase=addv(R.hF,d,bl*0.5);R.bladeTip=addv(R.hF,d,bl);
 return R;
}
function stepRopes(u,R,dt){
 const C=u.C,f=R.f,damp=lerp(0.86,0.985,C.spr),sm=lerp(1.7,0.45,C.spr),sa=addv(R.hip,R.u,1.4);
 for(const e of u.ropes){const base=e.at==='head'?R.head:sa,k=e.at==='head'?C.head:C.wid;e.rope.step(base[0]+f*e.ox*k,base[1]+e.oy*k,f*e.dx,e.dy,dt,damp,sm);}
}
function drawBody(u,R){
 const C=u.C,S=u.S,f=R.f,Hd=R.head,wd=C.wid,hs=C.head,armC=C.bareArms?2:5,armD=C.bareArms?3:6;
 for(const e of u.ropes)if(e.layer==='back')e.rope.draw();
 if(C.mounted&&!u.dead){const fy=S.gy+S.y,ph=S.phase*1.6,bx=S.x,by=fy-12+Math.sin(ph*2)*0.7,K=1.35;
  const legs=(set,c)=>{for(const [ox,o] of set){const kx=bx+f*ox*K,sw=Math.sin(ph+o)*S.walkAmt;line([kx,by+2],[kx+f*sw*4,by+7],1.2,c);line([kx+f*sw*4,by+7],[kx+f*sw*2,fy],0.9,c);setp(kx+f*sw*2,fy,36);}};
  legs([[-4.5,0],[4.5,Math.PI*0.5]],35);
  disc([bx-f*5*K,by],3.6,34);disc([bx,by+0.3],4,34);disc([bx+f*4.5*K,by-0.4],3.8,34);taper([bx+f*7.5,by-1.5],[bx+f*11,by-8],2.8,2,34);disc([bx+f*13,by-8.6],2.1,34);line([bx+f*13,by-8.6],[bx+f*15.2,by-7.2],1.4,34);
  setp(bx+f*12.6,by-9.6,36);setp(bx+f*12,by-11,35);line([bx+f*10.5,by-9.5],[bx+f*8,by-4],0.8,36);line([bx-f*9,by-1.5],[bx-f*12,by+4+Math.sin(ph)*1.2],0.9,36);
  legs([[-4.5,Math.PI],[4.5,Math.PI*1.5]],34);
  line([bx-f*2.5,by-4],[bx+f*2.5,by-4],1,37);}
 if(C.boss&&!u.dead){const b0=add(R.sB,-f*1.2,1),b1=add(R.sB,-f*2.2,-17);line(b0,b1,0.45,28);for(let k=0;k<7;k++){const p=[lerp(b0[0],b1[0],(k+10)/17),lerp(b0[1],b1[1],(k+10)/17)];line(p,add(p,-f*5,0.4),0.6,37);}setp(b1[0]-f*2.6,b1[1]+3.5,47);setp(b1[0]-f*2.6,b1[1]+4.5,47);}
 if(u.carry){const p0=add(R.sB,-f*7,-1),p1=add(R.sB,f*9,-5);line(p0,p1,0.5,28);line(add(p0,0,2),add(p1,0,2),0.5,28);for(let k=0;k<5;k++){const t=k/4;line([lerp(p0[0],p1[0],t),lerp(p0[1],p1[1],t)],[lerp(p0[0],p1[0],t),lerp(p0[1],p1[1],t)+2],0.5,30);}}
 line(R.sB,R.eB,1.3*wd,armD);line(R.eB,R.hB,1.0*wd,armD);disc(R.hB,1,3);
 for(const i of [1,0]){const c=i?8:7,k=R.knees[i],ft=R.feet[i];
  taper(R.hip,k,1.8*wd,1.6*wd,c);taper(k,add(ft,0,-1.2),1.5*wd,1.9*wd,c);line(ft,add(ft,f*2,0),0.5,i?17:16);}
 disc(R.hip,2.6*wd,7);
 const t0=addv(R.hip,R.u,1.6),AR=u.side==='def'&&!C.child&&!u.carver?TECH.arm:0;
 taper(t0,R.chest,2.3*wd,2.7*wd,6);taper(add(t0,f*0.7,0),add(R.chest,f*0.7,0),1.8*wd,2.1*wd,5);
 if(AR>=1){taper(add(t0,0,-0.2),R.chest,2.4*wd,2.8*wd,AR>=2?41:42);taper(add(t0,f*0.6,-0.2),add(R.chest,f*0.6,0),1.6*wd,2*wd,AR>=2?44:45);
  const m=addv(t0,R.u,(AR>=2?1.3:2));line(addv(m,[-R.u[1],R.u[0]],-2.2*wd),addv(m,[-R.u[1],R.u[0]],2.2*wd),0.4,AR>=2?43:46);
  if(AR>=2){const m2=addv(t0,R.u,3.2);line(addv(m2,[-R.u[1],R.u[0]],-2.4*wd),addv(m2,[-R.u[1],R.u[0]],2.4*wd),0.4,43);}}
 if(C.openChest)taper(add(R.chest,f*1.3*wd,0.8),add(t0,f*1.2*wd,-0.3),1.1,0.7,2);
 line(add(R.chest,f*1.6*wd,0.2),add(R.chest,f*0.3,3.4),0.5,19);
 if(!C.child){const oc=addv(R.hip,R.u,1.5),op=[-R.u[1],R.u[0]];line(addv(oc,op,-2.5*wd),addv(oc,op,2.5*wd),1.0,9);}
 disc(add(Hd,-f*0.5*hs,-0.5*hs),3.3*hs,4);disc(add(Hd,f*0.7*hs,0.5*hs),2.8*hs,3);disc(add(Hd,f*1.1*hs,0.4*hs),2.4*hs,2);
 if(C.band)line(add(Hd,-f*3.4*hs,-1.8*hs),add(Hd,f*2.9*hs,-1.8*hs),0.5,15);
 if(C.hair==='bun')disc(add(Hd,-f*2.3*hs,-2.6*hs),1.5*hs,4);
 if(C.hat==='scarf'){line(add(Hd,-f*3.4*hs,-1.9*hs),add(Hd,f*2.9*hs,-2.2*hs),0.9,C.scarfC||33);setp(Hd[0]-f*3.9*hs,Hd[1]-1.1*hs,C.scarfC||33);setp(Hd[0]-f*4.6*hs,Hd[1]-0.4*hs,C.scarfC||33);}
 setp(Hd[0]+f*2.1*hs,Hd[1]+0.1,(S.blinking||u.dead||u.down)?3:1);if(u.down||u.wounded)line(add(Hd,-f*3*hs,-1.2*hs),add(Hd,f*2.6*hs,-1.6*hs),0.6,33);setp(Hd[0]+f*2.1*hs,Hd[1]-0.9*hs,4);
 if(C.beard)for(const o of C.beard)setp(Hd[0]+f*o[0]*hs,Hd[1]+o[1]*hs,4);
 for(const e of u.ropes)if(e.layer==='front')e.rope.draw();
 if(C.hat==='kasa'&&AR<2){line(add(Hd,-f*5.4*hs,-2.0*hs),add(Hd,f*5.0*hs,-2.0*hs),0.6,38);line(add(Hd,-f*5.4*hs,-1.4*hs),add(Hd,f*5.0*hs,-1.4*hs),0.35,34);line(add(Hd,-f*3.4*hs,-3.0*hs),add(Hd,f*3.0*hs,-3.0*hs),0.6,38);line(add(Hd,-f*1.6*hs,-4.0*hs),add(Hd,f*1.2*hs,-4.0*hs),0.55,38);setp(Hd[0]-f*0.2*hs,Hd[1]-4.9*hs,34);}
 if(AR>=2){const hy=Hd[1]-1.6*hs;line(add(Hd,-f*3.9*hs,-0.9*hs),add(Hd,f*3.4*hs,-1.2*hs),0.6,39);
  line(add(Hd,-f*3.0*hs,-2.2*hs),add(Hd,f*2.6*hs,-2.4*hs),1.1,40);line(add(Hd,-f*1.9*hs,-3.5*hs),add(Hd,f*1.5*hs,-3.6*hs),0.9,40);setp(Hd[0]+f*0.6*hs,hy-1.9*hs,47);
  if(isWar(u)){line(add(Hd,f*1.2*hs,-3.6*hs),add(Hd,f*2.8*hs,-6.2*hs),0.4,43);line(add(Hd,f*0.2*hs,-3.6*hs),add(Hd,-f*0.6*hs,-6.4*hs),0.4,43);}
  line(add(Hd,-f*3.4*hs,-0.6*hs),add(Hd,-f*3.9*hs,2.2*hs),0.6,39);}
 if(C.boss){line(add(Hd,-f*4.4*hs,-0.8*hs),add(Hd,f*3.8*hs,-1.2*hs),0.7,39);line(add(Hd,-f*3.2*hs,-2.3*hs),add(Hd,f*2.8*hs,-2.5*hs),1.2,39);line(add(Hd,-f*2*hs,-3.6*hs),add(Hd,f*1.6*hs,-3.7*hs),1,40);
  for(const sgn of [-1,1]){let p=add(Hd,f*0.6*hs,-3.8*hs);for(let i=0;i<5;i++){const np=add(p,sgn*1.1,-0.9+i*0.12);line(p,np,0.45,43);p=np;}}line(add(Hd,-f*3.6*hs,-0.4*hs),add(Hd,-f*4.4*hs,2.4*hs),0.7,39);line(add(Hd,f*1.4*hs,1.6*hs),add(Hd,f*2.8*hs,1.8*hs),0.5,41);}
 const d=R.d,h=R.hF,pp=[-d[1],d[0]],wp=R.weapon,WT=u.side==='def'?TECH.weap:0;
 if(wp==='katana'||wp==='sword'){const g=addv(h,d,1.2);line(addv(h,d,-2.4),addv(h,d,0.6),0.5,13);line(addv(g,pp,-1.3),addv(g,pp,1.3),0.5,14);line(addv(h,d,1.8),addv(h,d,C.blade),C.bladeW,11);if(WT>=1)line(addv(h,d,C.blade*0.6),addv(h,d,C.blade),0.4,WT>=2?47:40);}
 else if(wp==='spear'){if(WT>=2){line(addv(h,d,-6),addv(h,d,C.blade-2),0.5,13);let p=addv(h,d,C.blade-3),ang=Math.atan2(d[1],d[0]);for(let i=0;i<4;i++){ang+=0.13*-f;const np=add(p,Math.cos(ang)*1.6,Math.sin(ang)*1.6);line(p,np,i<2?0.8:0.6,40);p=np;}}
  else{line(addv(h,d,-6),addv(h,d,C.blade-(WT?4:3)),0.5,13);line(addv(h,d,C.blade-(WT?4:3)),addv(h,d,C.blade+(WT?1:0)),WT?0.7:0.6,WT?40:11);}}
 else if(wp==='club'){taper(addv(h,d,-1.5),addv(h,d,C.blade),0.6,C.bladeW,11);disc(addv(h,d,C.blade),C.bladeW+0.3,11);}
 else if(wp==='hammer'){line(addv(h,d,-1),addv(h,d,5),0.5,28);const hd=addv(h,d,5);line(addv(hd,pp,-1.6),addv(hd,pp,1.6),0.8,12);}
 else if(wp==='hoe'){line(addv(h,d,-4),addv(h,d,7),0.5,28);const hd=addv(h,d,7);line(hd,addv(hd,pp,f>0?2.5:-2.5),0.7,12);}
 else if(wp==='sickle'){line(h,addv(h,d,2.5),0.5,28);let p=addv(h,d,2.5),ang=R.b;for(let i=0;i<4;i++){ang-=0.5;const np=addv(p,[f*Math.cos(ang),Math.sin(ang)],1.2);line(p,np,0.5,12);p=np;}}
 else if(wp==='bow'){let prev=null;for(let i=-4;i<=4;i++){const p=add(addv(h,pp,i*1.1),d[0]*(2-Math.abs(i)*0.4),d[1]*(2-Math.abs(i)*0.4));if(prev)line(prev,p,0.5,13);prev=p;}line(addv(h,pp,-4.4),addv(h,pp,4.4),0.4,33);if(C.type==='fire'&&S.atkT>=0)disc(addv(h,d,5),1,37);}
 else if(wp==='yumi'){let prev=null;for(let i=-7;i<=7;i++){const p=add(addv(h,pp,i*1.05),d[0]*(2.8-Math.abs(i)*0.34),d[1]*(2.8-Math.abs(i)*0.34));if(prev)line(prev,p,0.55,13);prev=p;}line(addv(h,pp,-7.35),addv(h,pp,7.35),0.35,33);}
 else if(wp==='drum'){const dc=add(addv(R.hip,R.u,4.5),f*3.2*wd,0);disc(dc,3.4,37);line(add(dc,0,-3.4),add(dc,0,3.4),0.5,38);line(addv(h,d,0),addv(h,d,4),0.5,28);line(R.hB,add(R.hB,f*2,-2),0.5,28);}
 else if(wp==='crossbow'){const XB=u.side==='def'&&TECH.xbow;line(addv(h,d,-3),addv(h,d,XB?6:5),0.6,28);const bw=addv(h,d,XB?5:4);line(addv(bw,pp,XB?-3.6:-2.8),addv(bw,pp,XB?3.6:2.8),XB?0.7:0.5,XB?39:13);line(addv(bw,pp,-2.8),addv(h,d,1),0.4,33);line(addv(bw,pp,2.8),addv(h,d,1),0.4,33);}
 else if(wp==='bucket'){const bk=add(h,0,2.5);line(add(bk,-1.4,-1),add(bk,1.4,-1),0.5,30);line(add(bk,-1.2,0),add(bk,1.2,0),0.6,28);line(add(bk,-1,1),add(bk,1,1),0.6,28);line(h,add(bk,0,-1),0.3,30);if(u.bucket)setp(bk[0],bk[1]-1,47);}
 else if(wp==='ladle'){const lt=add(h,f*2.2,5.5);line(h,lt,0.5,28);disc(lt,0.9,30);}
 if(u.side==='def'&&isWar(u)&&!u.dead&&!u.down&&(wp==='katana'||wp==='sword')&&moveOf(u)==='spin'){const hb=R.hB,eb=R.eB;let dv=[hb[0]-eb[0],hb[1]-eb[1]];const l=Math.hypot(dv[0],dv[1])||1;dv=[dv[0]/l,dv[1]/l];if(u.spP||S.atkT>=0||phase==='night'){const a=Math.atan2(dv[1],dv[0])+0.5*f,dv2=[Math.cos(a),Math.sin(a)];line(addv(hb,dv2,-1.6),addv(hb,dv2,0.4),0.5,13);line(addv(hb,dv2,1),addv(hb,dv2,C.blade*0.8),C.bladeW,11);}}
 if(u.side==='def'&&isWar(u)&&!u.dead&&wp!=='yumi'&&moveOf(u)==='shot'){const a=add(R.neck,-f*2.4,-4.5),b=add(R.hip,-f*2.8,3.5);let prev=a;for(let i=1;i<=6;i++){const t=i/6,q=add([lerp(a[0],b[0],t),lerp(a[1],b[1],t)],-f*Math.sin(t*Math.PI)*2.2,0);line(prev,q,0.5,13);prev=q;}line(a,b,0.3,33);}
 if(R.pose==='sitEat'||R.pose==='eat'){const bw=R.hB;line(add(bw,-1.6,0),add(bw,1.6,0),0.6,30);line(add(bw,-1.1,0.8),add(bw,1.1,0.8),0.5,30);line(add(bw,-1.1,-0.7),add(bw,1.1,-0.7),0.5,33);
  line(h,add(h,f*1.2,-2.4),0.4,28);}
 const ac=u.dead?armD:armC;
 line(R.sF,R.eF,1.6*wd,armD);line(R.sF,R.eF,0.9*wd,ac);line(R.eF,h,1.2*wd,ac);disc(h,1,2);
}


function hstr(s){let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function seeded(s){let h=hstr(s)||1;return ()=>{h^=h<<13;h>>>=0;h^=h>>>17;h^=h<<5;h>>>=0;return (h%100000)/100000;};}
const pickR=(r,a)=>a[Math.floor(r()*a.length)];
function mkUnit(C,o){
 const lane=Math.floor(Math.random()*4);
 const u=Object.assign({C,side:'def',lv:1,xp:0,kills:0,dead:false,gone:false,hidden:false,state:'ok',cd:0,tv:0,face:1,wantAtk:false,atkTarget:null,lvl:0,wall:null,climb:null,lane,
  rallyT:0,rallyCd:0,rallyPose:false,tired:false,slot:0,stress:0,marks:[],nightPushes:0,hist:{kills:0,nights:0,trainDays:0,builds:0,farm:0,gather:0,bolts:0,pushes:0},nightKills:0,wslot:0,task:null,order:{type:'hold',anchor:'S'},tool:null,smears:[],pal:buildPal(C.col),ropes:ropeSet(C)},o);
 u.maxhp=u.hp=o.hp||C.hp;
 u.S={x:o.x??SQ,gy:G-1+lane,y:0,vx:0,vy:0,f:o.f||1,grounded:true,phase:Math.random()*6,t:Math.random()*10,walkAmt:0,strideNow:C.stride,
  atkT:-1,hitT:-1,push:0,flash:0,blinkT:1+Math.random()*3,blinkLen:0.12,blinking:false,freeze:0,deadT:0,squash:new Spr(),lean:new Spr(),headLag:new Spr(),grip:new Spr(),rig:null};
 return u;
}
const FEM=new Set(['Momo','Hana','Mitsu','Ume','Tama','Chiyo','Ine','Koto','Asa','Mine','Kiyo','Sen','Kura','Fuku','Kame']);
const HAIRC=['#2a2024','#3a2a22','#1e181c','#4a3024','#2e2428'];
function mkVillager(name,quirk,x,opts={}){usedNames.add(name);const r=seeded('look|'+name),fem=FEM.has(name),o=Object.assign({},opts);o.fem=fem;
 if(!o.hair)o.hair=fem?(r()<0.8?'bun':'pony'):pickR(r,['topknot','tufts','none','topknot']);
 if(o.hat===undefined)o.hat=fem?(r()<0.35?'scarf':null):(r()<0.3?'kasa':r()<0.15?'scarf':null);
 if(!o.hairC)o.hairC=pickR(r,HAIRC);if(!o.top&&r()<0.5)o.top=pickR(r,['#9a5a3a','#4a6a8a','#7a7a4a','#8a4a5a','#4a7a6a','#a08050','#6a4a7a','#5a7a9a']);
 return mkUnit(villagerC(quirk,o),{name,quirk,tag:QUIRKS[quirk]||'villager',x,hp:5});}
function mkChild(name,x){usedNames.add(name);const C=childC();if(FEM.has(name)){C.fem=true;C.hair='bun';}return mkUnit(C,{name,x,age:0,tag:'child'});}
function compUnit(u,tint){
 if(u.C.veh){if(!u.gone)drawVeh(u);return;}
 const R=u.S.rig;if(!R||u.gone||u.hidden)return;
 const sx=Math.round(u.S.x-OX);if(sx<-34||sx>VW+34)return;
 CX0=Math.max(0,sx-32);CX1=Math.min(VW-1,sx+32);CY0=Math.max(0,Math.round(u.S.gy+u.S.y-56));CY1=Math.min(VH-1,Math.round(u.S.gy+u.S.y+6));
 for(let y=CY0;y<=CY1;y++){buf.fill(0,y*VW+CX0,y*VW+CX1+1);tmp.fill(0,y*VW+CX0,y*VW+CX1+1);}
 tgt=buf;if(DRAWVIEW&&!u.C.mounted&&!u.C.veh&&!u.dead)drawFB(u,R,DRAWVIEW);else{drawBody(u,R);if(WEAR&&!u.dead)drawWear(u,R,null);}
 for(let y=CY0;y<=CY1;y++)for(let x=CX0;x<=CX1;x++){const i=y*VW+x;if(buf[i])continue;if((x>CX0&&buf[i-1])||(x<CX1&&buf[i+1])||(y>CY0&&buf[i-VW])||(y<CY1&&buf[i+VW]))tmp[i]=1;}
 const pal=u.pal,fl=u.S.flash>0,isSel=sel.includes(u);
 for(let y=CY0;y<=CY1;y++)for(let x=CX0;x<=CX1;x++){const i=y*VW+x;let c=tmp[i]?1:buf[i];if(!c)continue;
  let col=fl&&c!==1?[255,255,255]:(c===1&&isSel?[240,200,90]:pal[c]);if(!col)col=[255,0,255];if(tint&&!fl&&!(c===1&&isSel))col=[col[0]*0.72,col[1]*0.78,col[2]*0.95];
  if(u.dead&&!fl)col=[col[0]*0.7,col[1]*0.7,col[2]*0.7];const j=i*4;ID[j]=col[0];ID[j+1]=col[1];ID[j+2]=col[2];}
 CX0=0;CX1=VW-1;CY0=0;CY1=VH-1;
 if(!u.dead&&!u.down&&u.hp<u.maxhp&&isNightP()&&!u.carver){const w=7,f=Math.round(w*Math.max(0,u.hp)/u.maxhp),y=Math.round(u.S.gy-36),x0=sx-3;for(let i=0;i<w;i++)put(x0+i,y,i<f?(u.side==='ban'?[220,70,60]:[110,200,110]):[30,24,34]);}
}
/* ---------- 2.5D: bake sprites from the real rig ----------
   Every person in the campaign is drawn by the same procedural rig as the side view.
   For the 2.5D night we photograph each of them into an atlas: 14 frames per row
   (2 idle, 6 walk, 5 attack, 1 dead), 40x54 each, feet at row 48. */

/* ---------- front and back views, and seasonal clothes ----------
   The rig is drawn side-on. For 2.5D we also draw each person facing the camera and facing away,
   using the same body sizes, colours, hair, hats and weapon, so they keep their look from every side. */
let DRAWVIEW=null,WEAR=null;
function drawWear(u,R,P){const C=u.C;if(!WEAR||C.boss||C.mounted)return;const vil=u.side==='def'&&!C.warrior,wd=C.wid||1,hs=C.head||1;
 if(!P){const f=R.f,Hd=R.head;
  if(vil&&(WEAR.winter||WEAR.rain))taper(add(R.chest,-f*1.2,-0.6),add(R.hip,-f*1.6,2.2),2.4*wd,3.6*wd,38);
  if(WEAR.winter)line(add(R.chest,-f*1.9*wd,-0.8),add(R.chest,f*1.9*wd,-0.4),0.9,33),setp(R.chest[0]-f*2.8*wd,R.chest[1]+0.8,33);
  if(vil&&WEAR.rain&&C.hat!=='kasa'){line(add(Hd,-f*5.4*hs,-2.0*hs),add(Hd,f*5.0*hs,-2.0*hs),0.6,38);line(add(Hd,-f*3.4*hs,-3.0*hs),add(Hd,f*3.0*hs,-3.0*hs),0.6,38);line(add(Hd,-f*1.6*hs,-4.0*hs),add(Hd,f*1.2*hs,-4.0*hs),0.55,38);}
  return;}
 const cx=P.cx,chY=P.chY,hipY=P.hipY,hdY=P.hdY;
 if(vil&&(WEAR.winter||WEAR.rain)){taper([cx,chY-0.4],[cx,hipY+2.4],3.2*wd,4.0*wd,38);for(let y=chY+1;y<hipY+2;y+=2)line([cx-3.4*wd,y],[cx+3.4*wd,y],0.3,34);}
 if(WEAR.winter)line([cx-2.4*wd,chY-0.6],[cx+2.4*wd,chY-0.6],0.9,33);
 if(vil&&WEAR.rain&&C.hat!=='kasa'){const Hd=[cx,hdY];line(add(Hd,-5.4*hs,-2.0*hs),add(Hd,5.4*hs,-2.0*hs),0.6,38);line(add(Hd,-3.4*hs,-3.0*hs),add(Hd,3.4*hs,-3.0*hs),0.6,38);line(add(Hd,-1.6*hs,-4.0*hs),add(Hd,1.6*hs,-4.0*hs),0.55,38);}}
function drawFB(u,R,P){const C=u.C,S=u.S,wd=C.wid||1,hs=C.head||1,cx=S.x,fy=S.gy+S.y,back=P.view==='back',hipY=R.hip[1],chY=R.chest[1],hdY=R.head[1];
 const armD=C.bareArms?3:6,w=P.ph!=null?Math.sin(P.ph):0,a=P.a!=null?P.a:-1,wp=R.weapon,bl=C.blade||10,AR=u.side==='def'&&!C.child?TECH.arm:0,WT=u.side==='def'?TECH.weap:0,XB=u.side==='def'&&TECH.xbow;
 const weapon=(hl,hr,behind)=>{if(behind!==back)return;
  if(wp==='katana'||wp==='sword'){let tip;if(a>=0&&a<0.45)tip=add(hr,0.6,-bl*0.95);else if(a>=0.45)tip=add(hr,-0.4,bl*0.5);else tip=add(hr,2.2,bl*0.75);line(hr,add(hr,(hr[0]-tip[0])*0.18,(hr[1]-tip[1])*0.18),0.5,13);line(hr,tip,C.bladeW||0.45,11);line(add(hr,-1.1,0),add(hr,1.1,0),0.45,14);}
  else if(wp==='spear'){const len=a>=0?bl*(a<0.5?1:0.45):bl;line(add(hr,0,6),add(hr,0,-len+3),0.5,13);if(WT>=2){line(add(hr,0,-len+3),add(hr,0.5,-len-0.5),0.85,40);line(add(hr,0.5,-len-0.5),add(hr,1.3,-len-2),0.6,40);}else line(add(hr,0,-len+3),add(hr,0,-len-(WT?1:0)),WT?0.75:0.65,WT?40:11);}
  else if(wp==='bow'||wp==='yumi'){const k=wp==='yumi'?7:4.5,b=add(hl,0,-1);let prev=null;for(let i=-k;i<=k;i++){const q=add(b,-Math.cos(i/k*1.3)*1.4,i*1.05);if(prev)line(prev,q,0.5,13);prev=q;}line(add(b,0,-k*1.05),add(b,0,k*1.05),0.3,33);}
  else if(wp==='crossbow'){line(add(hr,XB?-4:-3,0),add(hr,XB?4:3,0),XB?0.75:0.6,XB?39:13);line(add(hr,0,-1),add(hr,0,3),0.6,28);}
  else if(wp==='club'){taper(hr,add(hr,1.5,-bl*0.8),0.6,C.bladeW||1,11);}
  else if(wp&&wp!=='none'){line(hr,add(hr,0.8,5),0.5,28);setp(hr[0]+0.8,hr[1]+5.5,12);}};
 let hl,hr;if(a>=0){const up=a<0.45?a/0.45:Math.max(0,1-(a-0.45)/0.3);const hy=lerp(hipY+0.5,hdY-5,up);hl=[cx-1.1,hy+0.4];hr=[cx+1.1,hy];}
 else{hl=[cx-3.1*wd,hipY+0.8+w*1.3];hr=[cx+3.1*wd,hipY+0.8-w*1.3];}
 weapon(hl,hr,true);
 for(const i of [-1,1]){const lift=P.ph!=null?Math.max(0,Math.sin(P.ph+(i>0?0:Math.PI)))*2.2:0,hp=[cx+i*1.2*wd,hipY],kn=[cx+i*1.45*wd,(hipY+fy)/2-lift*0.6],ft=[cx+i*1.5*wd,fy-lift];
  taper(hp,kn,1.7*wd,1.5*wd,i>0?8:7);taper(kn,add(ft,0,-1.1),1.4*wd,1.7*wd,i>0?8:7);line(add(ft,-0.8,0),add(ft,0.8,0),0.5,i>0?17:16);}
 disc([cx,hipY],2.5*wd,7);taper([cx,hipY-1],[cx,chY],2.6*wd,3.0*wd,6);
 if(AR>=1){taper([cx,hipY-1.2],[cx,chY+0.2],2.7*wd,3.1*wd,AR>=2?41:42);for(const yy of (AR>=2?[hipY-2.4,(hipY+chY)/2,chY+1.4]:[(hipY+chY)/2-0.5,(hipY+chY)/2+1.5]))line([cx-2.7*wd,yy],[cx+2.7*wd,yy],0.4,AR>=2?43:46);if(AR>=2){disc([cx-3.1*wd,chY+0.7],1.5,41);disc([cx+3.1*wd,chY+0.7],1.5,41);}}
 if(!back&&!AR){taper([cx,hipY-1],[cx,chY+0.6],0.9*wd,1.2*wd,5);line([cx-1.7*wd,chY+0.2],[cx,chY+3.2],0.5,19);line([cx+1.7*wd,chY+0.2],[cx,chY+3.2],0.5,19);}
 else if(!back){line([cx-1.7*wd,chY+0.2],[cx,chY+2.6],0.5,AR>=2?43:5);line([cx+1.7*wd,chY+0.2],[cx,chY+2.6],0.5,AR>=2?43:5);if(AR>=2)line([cx,chY+2.6],[cx,hipY-1.5],0.4,43);}
 if(!C.child)line([cx-2.6*wd,hipY-1.6],[cx+2.6*wd,hipY-1.6],1.0,9);
 if(WEAR)drawWear(u,R,{cx,chY,hipY,hdY});
 const sh=chY+0.6;for(const [sg,h] of [[-1,hl],[1,hr]]){const sp=[cx+sg*2.6*wd,sh],el=[(sp[0]+h[0])/2+sg*0.7,(sp[1]+h[1])/2];line(sp,el,1.3*wd,armD);line(el,h,1.0*wd,armD);disc(h,1,back?armD:3);}
 const Hd=[cx,hdY];
 if(back){disc(Hd,3.3*hs,4);if(C.hair==='bun')disc(add(Hd,0,-2.9*hs),1.5*hs,4);if(C.band)line(add(Hd,-3.2*hs,-1.8*hs),add(Hd,3.2*hs,-1.8*hs),0.5,15);}
 else{disc(add(Hd,0,-0.5*hs),3.3*hs,4);disc(add(Hd,0,0.7*hs),2.6*hs,3);disc(add(Hd,0,1.1*hs),1.9*hs,2);
  setp(cx-1.2*hs,Hd[1]+0.5,1);setp(cx+1.2*hs,Hd[1]+0.5,1);setp(cx-1.2*hs,Hd[1]-0.5*hs,4);setp(cx+1.2*hs,Hd[1]-0.5*hs,4);
  if(C.beard)line(add(Hd,-1.6*hs,2.4*hs),add(Hd,1.6*hs,2.4*hs),0.7,4);if(C.hair==='bun')disc(add(Hd,0,-3.2*hs),1.3*hs,4);
  if(C.band)line(add(Hd,-3.2*hs,-1.8*hs),add(Hd,3.2*hs,-1.8*hs),0.5,15);if(u.wounded)line(add(Hd,-3*hs,-1.4*hs),add(Hd,3*hs,-1.4*hs),0.6,33);}
 if(C.boss){line(add(Hd,-2.2*hs,-3.4*hs),add(Hd,-4.6*hs,-6.6*hs),0.5,43);line(add(Hd,2.2*hs,-3.4*hs),add(Hd,4.6*hs,-6.6*hs),0.5,43);setp(cx,Hd[1]-3.9*hs,43);}
 if((AR>=2||C.boss)&&C.hat!=='kasa'){line(add(Hd,-3.6*hs,-0.9*hs),add(Hd,3.6*hs,-0.9*hs),0.7,39);line(add(Hd,-3*hs,-2.3*hs),add(Hd,3*hs,-2.3*hs),1.2,40);line(add(Hd,-1.8*hs,-3.5*hs),add(Hd,1.8*hs,-3.5*hs),0.9,40);for(const sg of [-1,1])line(add(Hd,sg*3.7*hs,-0.9*hs),add(Hd,sg*4.1*hs,1.6*hs),0.8,39);if(back)line(add(Hd,-3.4*hs,0.8*hs),add(Hd,3.4*hs,0.8*hs),1.0,39);else setp(cx,Hd[1]-2.6*hs,47);}
 if(C.hat==='scarf'){line(add(Hd,-3.3*hs,-2.0*hs),add(Hd,3.3*hs,-2.0*hs),0.9,C.scarfC||33);}
 if(C.hat==='kasa'){line(add(Hd,-5.4*hs,-2.0*hs),add(Hd,5.4*hs,-2.0*hs),0.6,38);line(add(Hd,-5.4*hs,-1.4*hs),add(Hd,5.4*hs,-1.4*hs),0.35,34);line(add(Hd,-3.4*hs,-3.0*hs),add(Hd,3.4*hs,-3.0*hs),0.6,38);line(add(Hd,-1.6*hs,-4.0*hs),add(Hd,1.6*hs,-4.0*hs),0.55,38);}
 weapon(hl,hr,false);}
const BAKE={FW:40,FH:54,NF:30};
function bakeAtlas(list){const {FW,FH,NF}=BAKE,AW=FW*NF,AH=FH*list.length;
 const cvA=document.createElement('canvas');cvA.width=AW;cvA.height=AH;const cx=cvA.getContext('2d'),out=cx.createImageData(AW,AH),O=out.data;
 const oldOX=OX,oldPhase=phase,oldSel=sel;OX=0;phase='day';sel=[];
 list.forEach((u,ci)=>{const S=u.S,keep={x:S.x,gy:S.gy,y:S.y,f:S.f,atkT:S.atkT,walkAmt:S.walkAmt,phase:S.phase,t:S.t,deadT:S.deadT,flash:S.flash,dead:u.dead,down:u.down,hidden:u.hidden,tool:u.tool,climb:u.climb,lvl:u.lvl};
  S.x=160;S.gy=G-1;S.y=0;S.f=1;S.grounded=true;S.atkT=-1;S.flash=0;u.hidden=false;u.down=false;u.climb=null;u.lvl=0;if(u._bakeTool!==undefined)u.tool=u._bakeTool;
  const shot=(fi,setup)=>{setup();let R=computeRig(u);for(let k=0;k<25;k++)stepRopes(u,R,1/60);S.rig=R;
   for(let i=0;i<ID.length;i+=4){ID[i]=1;ID[i+1]=254;ID[i+2]=3;ID[i+3]=255;}compUnit(u);
   const x0=160-FW/2,y0=Math.round(S.gy)-FH+6;
   for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const sx=x0+x,sy=y0+y;if(sx<0||sy<0||sx>=VW||sy>=VH)continue;const j=(sy*VW+sx)*4;if(ID[j]===1&&ID[j+1]===254&&ID[j+2]===3)continue;
    const o=((ci*FH+y)*AW+fi*FW+x)*4;O[o]=ID[j];O[o+1]=ID[j+1];O[o+2]=ID[j+2];O[o+3]=255;}};
  try{
   for(let k=0;k<2;k++)shot(k,()=>{S.walkAmt=0;S.t=k*1.4;S.atkT=-1;});
   for(let k=0;k<6;k++)shot(2+k,()=>{S.walkAmt=1;S.phase=k/6*Math.PI*2;S.t+=0.1;});
   const K=kOf(u),T=times(K),ats=[T[0]*0.9,T[0]+K.cut*0.5,T[1],T[2],T[2]+K.rec*0.5];
   ats.forEach((a,k)=>shot(8+k,()=>{S.walkAmt=0;S.atkT=a;}));
   shot(13,()=>{S.atkT=-1;u.dead=true;S.deadT=1;});u.dead=keep.dead;S.deadT=keep.deadT||0;
   for(const [vi,view] of [[14,'front'],[22,'back']]){const P={view};DRAWVIEW=P;
    shot(vi,()=>{S.walkAmt=0;S.atkT=-1;P.ph=null;P.a=-1;});
    for(let k=0;k<4;k++)shot(vi+1+k,()=>{S.walkAmt=0;S.atkT=-1;P.ph=k/4*Math.PI*2;P.a=-1;});
    [0.3,0.55,0.85].forEach((t,k)=>shot(vi+5+k,()=>{S.walkAmt=0;S.atkT=-1;P.ph=null;P.a=t;}));
    DRAWVIEW=null;}
  }catch(e){console.error('bake',u.name,e);}
  Object.assign(S,{x:keep.x,gy:keep.gy,y:keep.y,f:keep.f,atkT:keep.atkT,walkAmt:keep.walkAmt,phase:keep.phase,t:keep.t,deadT:keep.deadT,flash:keep.flash});
  u.dead=keep.dead;u.down=keep.down;u.hidden=keep.hidden;u.tool=keep.tool;u.climb=keep.climb;u.lvl=keep.lvl;try{S.rig=computeRig(u);}catch(e){}});
 OX=oldOX;phase=oldPhase;sel=oldSel;cx.putImageData(out,0,0);return cvA;}

/* ---------- detailed portraits ---------- */
const FCV=document.createElement('canvas');FCV.width=32;FCV.height=32;const FCX=FCV.getContext('2d');
function faceOf(u){if(u.fz)return u.fz;const C=u.C,r=seeded((u.quirk==='twin'?'twin':u.name)+'|'+(C.role||C.type||'')),kid=!!C.child;
 const old=u.quirk==='stubborn'||(C.col&&C.col.hair&&hex(C.col.hair)[0]>150);
 const f={shape:kid?'round':pickR(r,['round','long','square','oval']),eyes:kid?'big':pickR(r,['dot','narrow','wide','sleepy','dot']),brows:old?'bushy':pickR(r,['thick','thin','angry','worried','thin']),
  nose:kid?'small':pickR(r,['small','big','hook','small']),mouth:pickR(r,['flat','smile','frown','smile','grin']),mous:!kid&&!C.beard&&r()<0.22,scar:!kid&&r()<(C.warrior?0.45:0.1),
  mole:r()<0.18,freck:kid?r()<0.6:r()<0.08,wrinkles:old,patch:C.role==='the ronin'&&r()<0.3,blush:kid||r()<0.15,sx:r()<0.5?1:-1};
 const ov={Tetsu:{brows:'bushy',eyes:'narrow',scar:true,mouth:'flat',wrinkles:true,shape:'long',nose:'hook',mole:false},Bunta:{eyes:'wide',brows:'thick',mouth:'grin',shape:'square',nose:'big',scar:false,mole:false},
  Akane:{eyes:'narrow',brows:'thin',mouth:'flat',shape:'oval',scar:false,blush:false,mole:true,freck:false},Ren:{eyes:'big',brows:'worried',mouth:'smile',shape:'round',scar:false,freck:true,mole:false}}[u.name];
 if(ov&&C.warrior)Object.assign(f,ov);
 const q={hothead:{brows:'angry',mouth:'frown'},coward:{brows:'worried'},sings:{mouth:'smile'},glutton:{shape:'round',blush:true},sharp:{eyes:'narrow'},lucky:{mouth:'smile'},strong:{shape:'square'}}[u.quirk];if(q)Object.assign(f,q);
 if(C.fem){f.brows=pickR(r,['thin','worried','thin']);f.nose='small';f.mous=false;f.scar=false;f.lash=true;if(f.mouth==='grin'||f.mouth==='frown')f.mouth='smile';if(f.eyes==='narrow')f.eyes='dot';f.blush=f.blush||r()<0.4;}
 if(u.side==='ban'){f.brows='angry';f.mouth=r()<0.5?'grin':'frown';f.scar=r()<0.5;}
 return u.fz=f;}
function facePortrait(u){
 const p=u.pal,C=u.C,F=faceOf(u),AR=u.side==='def'&&!C.child?TECH.arm:0,dead=!!u.dead,hurt=!dead&&!!(u.down||u.wounded||u.hp<u.maxhp*0.35),pan=!dead&&!!(u.panicking||u.cower>0);
 const key=[AR,dead,hurt,pan,C.hat||''].join();if(u._pk===key&&u._pu)return u._pu;
 const D=new Uint8ClampedArray(32*32*4),own=new Uint8Array(32*32);
 const P=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>31||y>31||!c)return;const i=y*32+x,j=i*4;D[j]=c[0];D[j+1]=c[1];D[j+2]=c[2];D[j+3]=255;own[i]=1;};
 const ell=(cx,cy,rx,ry,c,cond)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1&&(!cond||cond(x,y)))P(x,y,c);}};
 const rect=(x0,y0,x1,y1,c)=>{for(let y=Math.round(y0);y<=Math.round(y1);y++)for(let x=Math.round(x0);x<=Math.round(x1);x++)P(x,y,c);};
 const ln=(x0,y0,x1,y1,c)=>{const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);};
 const dk=(c,k)=>c.map(v=>Math.round(v*k));
 const sk=p[2],skD=p[3],hr=p[4],top=p[5],topD=p[6],col=p[19],ac=p[15],ink=[34,24,32],white=[242,238,228],lip=dk(skD,0.75),grey=[214,210,204];
 const kid=!!C.child,cx=16,cy=kid?17:14.5,rx={round:7.2,long:6.2,square:7,oval:6.6}[F.shape]*(kid?1.04:1),ry={round:7.4,long:8.6,square:7.6,oval:8}[F.shape]*(kid?0.92:1);
 const ninja=C.type==='ninja',bald=C.hair==='none'&&!ninja&&!C.boss;
 // shoulders and clothes
 const sy=Math.round(cy+ry-1.5);
 for(let y=sy+1;y<32;y++){const w=Math.min(15.5,7.5+(y-sy)*1.8*(C.wid||1));for(let x=Math.round(cx-w);x<=Math.round(cx+w);x++)P(x,y,Math.abs(x-cx)>w-1.6?topD:top);}
 for(let y=sy+1;y<32;y++){const k=(y-sy)*0.75;for(let x=Math.round(cx-k);x<=Math.round(cx+k);x++)P(x,y,C.openChest?sk:dk(topD,0.85));P(cx-k-1,y,col);P(cx+k+1,y,col);P(cx-k-2,y,col);}
 if(AR>=1)for(const s of [-1,1]){for(let y=sy+2;y<32;y++)for(let x=0;x<5;x++)P(cx+s*(11+x-(y-sy)*0.2),y,(y-sy)%3===0?p[AR>=2?43:46]:p[AR>=2?41:42]);}
 if(C.sash&&!C.openChest)ln(cx-14,31,cx+14,31,p[9]);
 rect(cx-2.5,cy+ry-3,cx+2.5,sy+1,skD);
 // hair behind the head
 if(C.hair==='wild')ell(cx,cy-1,rx+2.6,ry+1.8,hr);
 if(C.hair==='pony'){ell(cx-F.sx*6.5,cy+3,2.6,7.5,hr);}
 if(C.hair==='bun'){ell(cx-F.sx*3.5,cy-ry-0.2,3.6,3.1,hr);ln(cx-F.sx*0.5,cy-ry-3,cx-F.sx*7.5,cy-ry+1.5,p[15]);P(cx-F.sx*7.8,cy-ry+1.8,p[43]);}
 if(C.fem&&C.hair!=='pony')for(const sd of [-1,1])ell(cx+sd*(rx-0.6),cy+0.5,1.8,5.2,hr);
 // ears and head
 ell(cx-rx+0.3,cy+1,1.7,2.3,skD);ell(cx+rx-0.3,cy+1,1.7,2.3,skD);
 ell(cx,cy,rx,ry,sk);if(F.shape==='square')rect(cx-rx+1.2,cy+1,cx+rx-1.2,cy+ry-1.6,sk);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1&&(x<cx-rx+1.6||y>cy+ry-1.4))P(x,y,skD);}
 // hair on top
 const cap=lim=>ell(cx,cy,rx+0.6,ry+0.6,hr,(x,y)=>y<=lim(x));
 const sides=yl=>{for(let y=Math.round(cy-ry+2);y<=yl;y++){P(cx-rx,y,hr);P(cx-rx+1,y,hr);P(cx+rx,y,hr);P(cx+rx-1,y,hr);}};
 if(C.hair==='topknot'){cap(x=>cy-ry+3.2);sides(cy-1);rect(cx-2,cy-ry-0.5,cx+2,cy-ry+1.5,dk(sk,0.96));rect(cx-1,cy-ry-3.5,cx+1,cy-ry-0.5,hr);ln(cx+1,cy-ry-3,cx+3,cy-ry-4.5,hr);P(cx,cy-ry-1,dk(hr,0.7));}
 else if(C.hair==='tufts'){cap(x=>cy-ry+3.6+Math.sin(x*1.9)*0.9);for(let x=cx-5;x<=cx+5;x+=2)ln(x,cy-ry+1,x+(x<cx?-1:1),cy-ry-1.6,hr);}
 else if(C.hair==='wild'){cap(x=>cy-ry+4.5+(x%3===0?1:0));sides(cy+1);for(let x=cx-7;x<=cx+7;x+=3)ln(x,cy-ry+1,x+(x<cx?-2:2),cy-ry-2.5,hr);}
 else if(C.hair==='pony'){cap(x=>cy-ry+4.4-(x>cx?1:0));sides(cy);for(const x of [cx-3,cx-1,cx+2])ln(x,cy-ry+3,x-0.5,cy-ry+5,hr);}
 else if(C.hair==='bun'){cap(x=>cy-ry+3.8);sides(cy+1);ln(cx+F.sx,cy-ry,cx+F.sx,cy-ry+3,dk(hr,1.5));}
 else if(bald){if(F.wrinkles){sides(cy-1);}else cap(x=>cy-ry+2.4);}
 // brows / eyes
 const eY=Math.round(cy+(kid?1.5:1)),eL=cx-3.4,eR=cx+3.4,bc=F.brows==='bushy'&&F.wrinkles?grey:hr;
 const brow=(x,s)=>{const y=eY-2.5;if(F.brows==='thick'){ln(x-1.5,y,x+1.5,y,bc);ln(x-1.5,y-1,x+1.5,y-1,bc);}
  else if(F.brows==='angry'){ln(x-1.6*s,y-1.4,x+1.4*s,y+0.4,bc);ln(x-1.6*s,y-0.6,x+0.6*s,y+0.6,bc);}
  else if(F.brows==='worried'){ln(x-1.6*s,y+0.4,x+1.4*s,y-1.2,bc);}
  else if(F.brows==='bushy'){ln(x-2,y,x+2,y,bc);ln(x-1.5,y-1,x+1.5,y-1,bc);P(x-2.4,y+1,bc);}
  else ln(x-1.5,y,x+1.5,y,bc);};
 brow(eL,1);brow(eR,-1);
 const eye=(x,side)=>{
  if(dead){ln(x-1,eY+0.6,x+1,eY+0.6,ink);return;}
  if(hurt&&side>0){ln(x-1,eY-0.6,x+1,eY,ink);ln(x-1,eY+0.6,x+1,eY,ink);return;}
  if(pan){rect(x-1,eY-1,x+1,eY+1,white);P(x,eY,ink);return;}
  if(F.eyes==='dot'){P(x,eY,ink);P(x,eY+1,ink);}
  else if(F.eyes==='narrow'){ln(x-1.2,eY,x+1.2,eY,ink);P(x,eY+1,dk(skD,0.85));}
  else if(F.eyes==='wide'){rect(x-1,eY-0.5,x+1,eY+0.5,white);P(x,eY,ink);P(x,eY-1,ink);}
  else if(F.eyes==='sleepy'){ln(x-1.2,eY,x+1.2,eY,ink);ln(x-1.2,eY-1,x+1.2,eY-1,skD);P(x,eY+1,ink);}
  else {rect(x-1,eY-1,x,eY+1,ink);P(x,eY-1,white);P(x+1,eY,ink);}
  if(F.lash&&!hurt){P(x+side*1.6,eY-1.2,ink);P(x+side*2.2,eY-1.8,ink);}};
 eye(eL,-1);eye(eR,1);
 if(F.patch&&!dead){rect(eR-1.5,eY-1.2,eR+1.5,eY+1.2,ink);ln(cx-rx,eY-3,cx+rx,eY-4,ink);}
 if(F.wrinkles){P(eL-2.4,eY+1,dk(skD,0.85));P(eR+2.4,eY+1,dk(skD,0.85));if(C.hair!=='topknot')ln(cx-2.5,cy-ry+4.6,cx+2.5,cy-ry+4.6,dk(skD,0.95));}
 // nose / mouth
 const nY=Math.round(cy+(kid?4:4.2));
 if(F.nose==='big'){rect(cx,nY-1,cx+1,nY,skD);P(cx-1,nY,skD);}else if(F.nose==='hook'){ln(cx+0.5,nY-2,cx+1.2,nY,skD);P(cx,nY,skD);}else P(cx+0.5,nY,skD);
 const mY=Math.round(cy+(kid?6.2:6.8)),m=dead?'flat':pan?'o':hurt?'grit':F.mouth;
 if(m==='flat')ln(cx-1.8,mY,cx+1.8,mY,lip);
 else if(m==='smile'){P(cx-2,mY-1,lip);ln(cx-1,mY,cx+1,mY,lip);P(cx+2,mY-1,lip);}
 else if(m==='frown'){P(cx-2,mY+1,lip);ln(cx-1,mY,cx+1,mY,lip);P(cx+2,mY+1,lip);}
 else if(m==='grin'){rect(cx-2,mY-0.4,cx+2,mY+0.6,white);ln(cx-2.6,mY-1,cx+2.6,mY-1,lip);P(cx+1,mY,ink);}
 else if(m==='grit'){rect(cx-2,mY,cx+2,mY,white);ln(cx-2,mY-1,cx+2,mY-1,lip);ln(cx-2,mY+1,cx+2,mY+1,lip);}
 else if(m==='o'){rect(cx-0.6,mY-0.6,cx+0.6,mY+0.6,ink);}
 // facial hair and marks
 if(C.beard){const bc2=F.wrinkles?grey:hr;ell(cx,cy+ry-1,rx-1.2,3.4,bc2,(x,y)=>y>=mY-0.5&&!(y===mY&&Math.abs(x-cx)<2.2));ell(cx,cy+ry+0.6,rx-2.8,2.2,bc2);ln(cx-3,mY-1,cx+3,mY-1,bc2);}
 else if(F.mous){ln(cx-3,mY-1,cx-0.5,mY-1.2,hr);ln(cx+0.5,mY-1.2,cx+3,mY-1,hr);P(cx-3.4,mY,hr);P(cx+3.4,mY,hr);}
 if(F.scar)ln(cx-5.4,eY-3.6,cx-2.2,eY+3.4,[176,96,84]);
 if(F.mole)P(cx+3.6*F.sx,mY-1.6,dk(skD,0.7));
 if(F.freck)for(const [a,b] of [[-4,2],[-3,3],[-5,3],[4,2],[3,3],[5,3]])P(cx+a,eY+b,dk(skD,0.95));
 if(F.blush&&!dead)for(const s of [-1,1]){P(cx+s*4.4,eY+2.2,[232,140,126]);P(cx+s*3.6,eY+2.2,[232,140,126]);}
 if(ninja){ell(cx,cy+ry-2,rx+0.6,ry*0.55,[44,40,54],(x,y)=>y>=nY-1.4);rect(cx-rx,cy-ry,cx+rx,eY-2.2,[44,40,54]);}
 // head gear
 if(C.band)ln(cx-rx-0.4,cy-ry+3.9,cx+rx+0.4,cy-ry+3.9,ac),ln(cx-rx-0.4,cy-ry+4.9,cx+rx+0.4,cy-ry+4.9,dk(ac,0.8)),ln(cx-rx,cy-ry+4.4,cx-rx-3,cy-ry+8,ac);
 if(u.wounded&&!dead){ln(cx-rx,cy-ry+3.2,cx+rx,cy-ry+5,white);ln(cx-rx,cy-ry+4.2,cx+rx,cy-ry+6,dk(white,0.88));P(cx+2,cy-ry+4.6,[190,40,40]);}
 if(AR>=2||C.boss){const ir=p[C.boss?39:39],hi=p[40],gd=p[43];ell(cx,cy-ry+4,rx+1.6,5.6,ir,(x,y)=>y<=cy-ry+4.2);ln(cx-rx-2,cy-ry+4.4,cx+rx+2,cy-ry+4.4,hi);rect(cx-rx-2.2,cy-ry+5,cx-rx-0.4,cy+1.5,ir);rect(cx+rx+0.4,cy-ry+5,cx+rx+2.2,cy+1.5,ir);
  ln(cx-3,cy-ry+0.2,cx+2,cy-ry-0.4,hi);if(isWar(u)||C.boss){ln(cx,cy-ry-0.6,cx-4.5,cy-ry-6,gd);ln(cx,cy-ry-0.6,cx+4.5,cy-ry-6,gd);P(cx,cy-ry-1,gd);}}
 else if(C.hat==='kasa'){const y0=cy-ry-3.5;for(let y=Math.round(y0);y<=Math.round(cy-ry+3.5);y++){const w=1.5+(y-y0)*2.1;for(let x=Math.round(cx-w);x<=Math.round(cx+w);x++)P(x,y,(x+y)%3===0?[168,138,84]:[208,182,118]);}ln(cx-15,cy-ry+3.5,cx+15,cy-ry+3.5,[140,110,64]);}
 else if(C.hat==='scarf'){const sc=p[C.scarfC||33];ell(cx,cy,rx+0.8,ry+0.8,sc,(x,y)=>y<=cy-ry+4.4);for(let y=cy-ry+2;y<cy-ry+4.4;y+=2)ln(cx-rx,y,cx+rx,y,dk(sc,0.86));ell(cx-F.sx*(rx+1),cy-ry+4,1.8,1.5,sc);ln(cx-F.sx*(rx+1.5),cy-ry+5,cx-F.sx*(rx+3),cy-ry+8,sc);}
 if(pan)for(const [a,b] of [[0,0],[0,1],[-1,1],[0,2]])P(cx+rx-1+a,cy-ry+4+b,[130,190,240]);
 // outline
 const O=new Uint8Array(own);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=y*32+x;if(own[i])continue;if((x>0&&own[i-1])||(x<31&&own[i+1])||(y>0&&own[i-32])||(y<31&&own[i+32])){const j=i*4;D[j]=ink[0];D[j+1]=ink[1];D[j+2]=ink[2];D[j+3]=255;O[i]=1;}}
 if(dead)for(let i=0;i<D.length;i+=4){const g=(D[i]*0.3+D[i+1]*0.5+D[i+2]*0.2);D[i]=g*0.95+12;D[i+1]=g*0.9+8;D[i+2]=g*0.8;}
 globalThis.__face=D;
 let url='';try{const id=FCX.createImageData(32,32);id.data.set(D);FCX.clearRect(0,0,32,32);FCX.putImageData(id,0,0);url=FCV.toDataURL?FCV.toDataURL():'';}catch(e){}
 u._pk=key;u._pu=url;return url;}

/* ---------- personas ---------- */
const OCC=['Has farmed the same terraced field for twenty years and still calls it "the new one".','Used to sell sandals in the market, until the market caught fire.','Ran the village noodle stall, which is why there is no longer a noodle stall.',
 'Was the ferryman, until the river moved.','Keeps bees. Badly.','Makes the best pickles in the valley and will tell you so before you ask.','Swept the temple steps for eleven years. The temple is gone. The steps are very clean.',
 'Raises ducks, names every one, and holds a small funeral for each.','Was apprenticed to a potter and still has the shape of a bowl in one hand.','Carves wooden charms against bad luck. Sells a lot of them, recently.'];
const QLINE={stubborn:'Has not changed their mind since two emperors ago, and sees no reason to start now.',lucky:'Has been struck by lightning twice and describes both as "refreshing".',hothead:'Once challenged a goose to a duel. The goose won, and the rematch is still being negotiated.',
 sings:'Sings when nervous, which is always, and badly, which is also always.',strong:'Can lift an ox. Has done so on request, and occasionally without one.',sharp:'Can spot a rice weevil at forty paces and a lie at fifty.',
 glutton:'Eats every meal as if it were the last, then asks about the next one.',coward:'Is afraid of the dark, the bandits, the ducks and, since last week, Bunta.',twin:'Has a twin brother and has never once agreed with him about anything, including which of them is older.',none:'Walked here from a burned village carrying a pot, a mat and a grudge.'};
const TRAITS=['patient','grumpy','cheerful','nosy','proud','superstitious','gentle','loud','sly','honest','dramatic','sleepy','fussy','brave-ish'];
const QQUOTE={stubborn:'No.',lucky:'What is the worst that could happen?',hothead:'Let me at them!',sings:'(hums nervously)',strong:'Want me to carry that? And you?',sharp:'Third bandit from the left. Got him.',glutton:'Is it dinner yet?',coward:'I will guard the back. The very back.',twin:'He is wrong, by the way.',none:'I have seen worse. Not much worse.'};
const HERO={Tetsu:{bio:'Has fought in more wars than he can remember, and remembers all of them at dinner. Took this job because the pay was rice and the rice was nearby. Moves like a man saving his knees for something important.',traits:['patient','grumpy','unflappable'],quote:'I am too old for this. Pass me the sword.',good:'holding a gate, steadying nervous villagers, telling them off'},
 Bunta:{bio:'Claims to have wrestled a bear, a wolf and, on one occasion, his own reflection. Has never lost a fight by his own count, and nobody is allowed to audit it. Eats for three and swings for four.',traits:['loud','proud','generous'],quote:'Did I ever tell you about the bear?',good:'big crowds of bandits, smashing ladders, morale (his own, mainly)'},
 Akane:{bio:'Arrived without a word and has used about nine since. Nobody knows where she learned the sword, and nobody has asked twice. Eats her rice one grain at a time, which unsettles Bunta.',traits:['silent','precise','unnerving'],quote:'...',good:'anything that needs doing quickly and quietly'},
 Ren:{bio:'Left home to become a great swordsman. So far he has become a hungry one. Bows to the bandits before every fight, which they find confusing and he finds important.',traits:['eager','reckless','sincere'],quote:'Watch this! No, wait, watch this!',good:'running to where the trouble is, often before it gets there'}};
const RONINBIO=['A masterless samurai with a chipped sword, an empty stomach and a story about why, which changes every time.','Served a lord who lost a war, a wager and, eventually, his castle. Now serves rice, on the whole.','Wanders from village to village fixing problems with a sword. Has not yet met a problem that needed a sword this badly.'];
const KIDBIO=['Follows the warriors everywhere and copies the way they walk.','Wants to be a samurai. Is currently a very small farmer with a stick.','Asks Tetsu how old he is every single morning.'];
function ensurePersona(u){
 if(u.bio)return;
 const H=HERO[u.name];
 if(H&&isWar(u)&&!u.wasVillager){u.bio=H.bio;u.traits=H.traits;u.quote=H.quote;u.good=H.good;return;}
 if(isKid(u)){u.bio=pick(KIDBIO);u.traits=[pick(TRAITS),'small'];u.quote=pick(['Can I hold the sword?','I am not scared. You are scared.','Is Bunta really that strong?']);u.good='farming and gathering, slowly, with commentary';return;}
 if(isWar(u)&&!u.wasVillager){u.bio=pick(RONINBIO);u.traits=[pick(TRAITS),pick(TRAITS),'hungry'];u.quote='Twelve rice is twelve rice.';u.good='holding a line and asking about payment';return;}
 const q=u.quirk||'none';u.bio=pick(OCC)+' '+(QLINE[q]||QLINE.none);
 const t=new Set([pick(TRAITS),pick(TRAITS)]);u.traits=[QUIRKS[q]||'refugee',...t];u.quote=QQUOTE[q]||QQUOTE.none;
 u.good={stubborn:'gates and barricades, refusing to move from them',lucky:'the walls, where luck is useful',hothead:'charging, regrettably',sings:'keeping spirits up',strong:'building, and carrying people who are not strong',sharp:'crossbows on the walls',glutton:'farming, for obvious reasons',coward:'scouting, quickly',twin:'arguing, and working right next to his brother'}[q]||'whatever needs doing';
}
const FRIENDR=['both think the headman snores','share a fondness for pickled radish','once got lost in the same rice field for a whole afternoon','agree that Bunta exaggerates','learned to fish together and still have not caught anything','both secretly hate the rain','share a lucky stone, a story about it, and a disagreement about the story'];
const RIVALR=['owes them three rice and a chicken','argued about which way the river flows, and is still arguing','stole their seat at the autumn festival','laughed at their singing, once, loudly','keeps "borrowing" their hoe','thinks their pickles are overrated'];


/* 2D village life content */
const LATOUT=['Do not go in there for a while.','I have seen things.','Lighter by a pound!','Someone should burn that.','Better. Much better.','The moon on the door is a lie. It is not peaceful in there.','I have made my peace.','Worth the wait.'];
const HOTFOOD=['Hot rice! Bless the cook.','Mm. Actually good today.','Who made this? Marry me.','Warm food. I could cry.'];
const COLDFOOD=['Cold rice again.','Who is supposed to be cooking?','This rice is older than me.','It is crunchy. Rice is not crunchy.'];
const WAKE=['*yawn*','Was I asleep?','I was resting my eyes.','Five more minutes.'];
const FIRETALK=[{r:'told stories by the fire',l:[[0,'Did I ever tell you about the fox that stole my sandal?'],[1,'Every night.'],[0,'It was a big fox.']]},
 {r:'traded ghost stories by the fire',l:[[0,'They say the ferryman\'s ghost walks the road at night.'],[1,'The ferryman is not dead.'],[0,'Then who have I been bowing to?']]},
 {r:'argued about rice by the fire',l:[[0,'The secret to rice is patience.'],[1,'The secret to rice is rice.'],[0,'...You are not wrong.']]},
 {r:'shared a quiet moment by the fire',l:[[0,'Nice fire.'],[1,'Nice fire.'],[0,'...'],[1,'Very nice fire.']]},
 {r:'told tall tales by the fire',l:[[0,'I once wrestled a bear.'],[1,'It was a dog.'],[0,'A big dog. With ambition.']]},
 {r:'sang badly by the fire',l:[[0,'♪ Oh the rice is high and the bandits low ♪'],[1,'Please stop.'],[0,'♪ ...and my friend says please stop ♪']]},
 {r:'planned the future by the fire',l:[[0,'When this is over I\'m opening a tea house.'],[1,'With what money?'],[0,'Bandit money. They owe us.']]}];
const PITCH={Tetsu:['The {job} needs steady hands. Yours.','I do not ask twice. I am asking once.','Do this, and tonight goes better for all of us.'],
 Bunta:['You! Yes, YOU! {job}! It will be FUN!','Do it or I carry you there. Your choice.','Help with {job} and I owe you a drink. Maybe two.'],
 Akane:['I watched you. You would be good at {job}.','Nobody else can do it properly. Only you.','It is safer than it looks. Mostly.'],
 Ren:['Friend! A tiny favour. {job}?','They say you are the best in the village at {job}.','Think of the songs they will sing about you.'],
 _:['Will you help with {job}?','We need someone on {job}. You?','The village needs you on {job}.']};
const YES=['Fine. But I want extra rice.','...Alright. For you.','Since you asked nicely.','Oh! Yes! I mean, sure.','If it makes you stop talking.','I was going to anyway.','Very well. Three days. No more.','Hm. Alright.'];
const NO={rival:['Not for YOU. Ask someone I like.','From you? Never.'],hungry:['Not on an empty stomach.','Feed me first.'],stressed:['I can\'t. My hands won\'t stop shaking.','Leave me be. Please.'],
 stubborn:['No. I am old. I have earned no.','I was digging ditches before you were born. No.'],bitter:['Why? So I die faster?','The last person who said that is under the monument.'],
 _:['Hmm. No.','I\'m busy.','I\'m busy sitting here.','Ask me tomorrow.','My back hurts. Probably.','Not today.','That sounds like work.']};
const TALK={warm:[
 {r:'both think Bunta snores like a landslide',l:[[0,'Did you sleep?'],[1,'Not a wink.'],[0,'Me neither. Bunta snores like a landslide.']]},
 {r:'joked about imaginary ducks',l:[[0,'If I fall tonight, look after my ducks.'],[1,'You do not have any ducks.'],[0,'Then it will be easy.']]},
 {r:'remember the harvest festival fondly',l:[[0,'Remember the harvest festival?'],[1,'You fell in the river.'],[0,'Best night of my life.']]},
 {r:'agreed the village is too big to defend',l:[[0,'We need a bigger gate.'],[1,'We need a smaller village.'],[0,'Ha! True.']]},
 {r:'shared a rice ball, eventually',l:[[0,'Want half my rice ball?'],[1,'Really?'],[0,'...Fine. A third.']]},
 {r:'both dread the headman\'s speeches',l:[[0,'The headman is giving another speech tonight.'],[1,'I will pretend to be wounded.'],[0,'Save me a spot.']]},
 {r:'got lost in the same rice field',l:[[0,'Which way is the well?'],[1,'Left. No. Up?'],[0,'We are hopeless.'],[1,'Hopeless together, though.']]},
 {r:'planned a very small rebellion',l:[[0,'When this is over, we open a noodle stall.'],[1,'The last one burned down.'],[0,'So the bar is low.']]},
 {r:'traded stories about Akane',l:[[0,'Akane looked at me today.'],[1,'And?'],[0,'I think I am fine. I think.']]}],
 sour:[
 {r:'argue about hammering technique',l:[[0,'You are hammering it wrong.'],[1,'There is a wrong way to hammer?'],[0,'Yours.']]},
 {r:'fell out over a borrowed hoe',l:[[0,'That is my hoe.'],[1,'It was by the well.'],[0,'I LEFT it by the well!']]},
 {r:'disagree about singing',l:[[0,'Your singing kept me up.'],[1,'That was art.'],[0,'That was a crime.']]},
 {r:'quarrelled over missing pickles',l:[[0,'Did you eat my pickles?'],[1,'Which pickles?'],[0,'Exactly.']]},
 {r:'both claimed the same sleeping mat',l:[[0,'You took my mat.'],[1,'It had no name on it.'],[0,'It had my SHAPE on it.']]},
 {r:'bicker about who is braver',l:[[0,'I will stand in front of you tonight.'],[1,'How kind.'],[0,'So they hit you second.']]},
 {r:'blame each other for the rice going missing',l:[[0,'Someone has been at the rice.'],[1,'Do not look at me.'],[0,'You have rice on your face.']]},
 {r:'cannot agree whose turn it is',l:[[0,'Your turn to carry the bamboo.'],[1,'I carried it yesterday.'],[0,'You carried ONE stick.']]}]};
const HTALK={Bunta:{r:'traded tall tales about a bear',l:[[0,'Did I ever tell you about the bear?'],[1,'Six times.'],[0,'Then this is seven.']]},Tetsu:{r:'swapped old war stories',l:[[0,'When I was your age...'],[1,'Was there rice back then?'],[0,'Barely. We ate rumours.']]},
 Akane:{r:'shared a comfortable silence',l:[[1,'Do you ever talk, Akane?'],[0,'...'],[1,'Fair enough.']]},Ren:{r:'had a lesson in showing off',l:[[0,'Watch this!'],[1,'Please do not.'],[0,'Too late!']]}};
const TWINTALK=[{r:'argued about who was born first',l:[[0,'I was born first.'],[1,'By a minute.'],[0,'A whole minute of wisdom.']]},{r:'argued about their mother',l:[[0,'Mother liked me best.'],[1,'She called you "the other one".'],[0,'Lovingly.']]}];
const EVETALK=[{r:'shared their nerves before the night',l:[[0,'If we live, I am marrying the ferryman.'],[1,'He is eighty.'],[0,'He is alive.']]},{r:'calmed each other before the night',l:[[0,'Do you hear drums?'],[1,'That is my heart.'],[0,'Mine too. Same beat.']]},{r:'made promises before the night',l:[[0,'Whatever happens, you owe me three rice.'],[1,'That is not how promises work.'],[0,'It is now.']]}];
const COUPLETALK=[{r:'fussed over each other',l:[[0,'Did you eat?'],[1,'Did YOU eat?'],[0,'...I asked first.']]},
 {r:'held hands while working',l:[[0,'Your hands are cold.'],[1,'Then hold them.'],[0,'...Fine. For warmth.']]},
 {r:'argued like an old couple',l:[[0,'You left your sandals in the doorway again.'],[1,'They live there now.'],[0,'They do NOT live there.']]},
 {r:'planned the future',l:[[0,'When this is over, a little house by the river.'],[1,'With a fence.'],[0,'A big fence. Bandit-proof.']]},
 {r:'were soppy at each other',l:[[0,'You\'re very brave, you know.'],[1,'Stop it.'],[0,'Very, very brave.'],[1,'...Go on then.']]}];
const MARKS={haunted:{bad:1,d:'sometimes freezes mid-fight, staring at nothing'},jumpy:{bad:1,d:'runs for it when morale gets low'},bitter:{bad:1,d:'drags morale down each morning and works slower'},
 brave:{d:'hits harder and shrugs off half the stress'},steady:{d:'never freezes and shrugs off half the stress'},vengeful:{d:'hits much harder and goes looking for trouble'},unbreakable:{d:'never runs, and shrugs off half the stress'},kind:{d:'lifts morale every morning'}};
