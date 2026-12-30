// 백의 반응과 상대 주먹. 동작 자료에서 매번 계산하고, 따로 저장한 값은 없다.
// 백이 눌리는 깊이와 흔들리는 폭은 보기 좋게 정한 값이고 잰 값이 아니다.
const BAG={y:-678,r:211,lo:700,hi:2200,top:3000,at:1400},GL=[12,23],GR=72,EX=Math.exp;
const ease=u=>(u=Math.max(0,Math.min(1,u)),u*u*(3-2*u));
const pt=(f,m,e)=>[f[m*6+e*3],f[m*6+e*3+1],f[m*6+e*3+2]];
const lerp=(a,b,u)=>a.map((v,j)=>v+(b[j]-v)*u);
const frameAt=(M,t)=>{const n=M.frames.length,x=((t*30)%n+n)%n,k=Math.floor(x);return[M.frames[k],M.frames[(k+1)%n],x-k]};
const jointAt=(M,t,m,e)=>{const [a,b,u]=frameAt(M,t);return lerp(pt(a,m,e),pt(b,m,e),u)};
const headAt=(M,t)=>lerp(jointAt(M,t,5,0),jointAt(M,t,5,1),.5);

function effects(M,d){if(M.fx)return M.fx;const T=M.frames.length/30,hits=[],guard=[];
 // 맞는 순간: 글러브가 백에 가장 깊이 들어간 장면
 for(const m of GL){let run=null;M.frames.forEach((f,k)=>{const g=[0,1].map(e=>pt(f,m,e)).map(p=>[Math.hypot(p[0],p[1]-BAG.y)-BAG.r-GR,p]).sort((a,b)=>a[0]-b[0])[0];
   if(g[0]<70){if(!run||g[0]<run.gap)run={...run,gap:g[0],k,p:g[1],m}}else if(run){hits.push(run);run=null}});if(run)hits.push(run)}
 hits.sort((a,b)=>a.k-b.k);
 hits.forEach((h,j)=>{h.t=h.k/30;const name=d.b.filter(b=>/잽|투|훅|바디|어퍼/.test(b[2])&&!/거두|블록/.test(b[2])).sort((x,y)=>Math.abs(x[1]-h.t)-Math.abs(y[1]-h.t))[0][2],jab=/잽/.test(name);h.deep=h.gap>20?25:jab?42:66;h.push=h.gap>20?18:jab?50:110;
  const b=pt(M.frames[Math.max(0,h.k-2)],h.m,1),a=pt(M.frames[h.k],h.m,1),v=[a[0]-b[0],a[1]-b[1]],n=Math.hypot(...v)||1;h.dir=[v[0]/n,v[1]/n];
  let lo=-80,hi=95;for(let i=0;i<18;i++){const o=(lo+hi)/2;Math.hypot(h.p[0],h.p[1]-BAG.y+o)-BAG.r-GR>-h.deep?hi=o:lo=o}h.rest=(lo+hi)/2;
  h.ang=Math.atan2(h.p[1]-BAG.y+h.rest,h.p[0]);h.z=h.p[2]});
 // 방어: 가장 많이 비킨 순간과 상대 주먹이 지나는 길
 d.b.forEach((b,at)=>{const kind=/슬립$/.test(b[2])?'slip':/위빙$/.test(b[2])?'weave':/더킹$/.test(b[2])?'duck':/패리$/.test(b[2])?'parry':/블록$/.test(b[2])?'block':/스웨이$/.test(b[2])?'sway':'';if(!kind)return;
  const was=headAt(M,b[0]),tall=headAt(M,0)[2],g={kind,a:b[0],b:b[1],was,ball:[0,1].map(e=>jointAt(M,b[0],5,e)),side:0,down:0};let best=-1;
  for(let t=b[0];t<=b[1]+.25;t+=1/60){const h=headAt(M,t),dx=h[0]-was[0],dz=was[2]-h[2],dy=h[1]-was[1],s=kind==='slip'?dx:kind==='sway'?dy:kind==='weave'?dz-Math.abs(dx+60)*.6:dz;if(s>best){best=s;g.t=t}g.side=Math.max(g.side,Math.abs(dx));g.down=Math.max(g.down,tall-h[2])}
  if(kind==='parry'||kind==='block')g.t=b[1];const nx=d.b[at+1];g.end=Math.max(g.t+.12,Math.min(g.t+.3,nx?nx[0]+.05:9));const [x,y,z]=was,cm=v=>Math.round(v/10);
  if(kind==='slip'){g.path=[[x+40,y-820,z-10],[x,y-20,z],[x-22,y+130,z+4]];g.say=`상대 잽이 원래 머리 자리로 지나가. 머리는 오른쪽으로 ${cm(g.side)}cm`}
  if(kind==='sway'){g.path=[[x+40,y-820,z-10],[x,y-50,z-5]];g.say='상대 잽이 원래 머리 자리까지만 와. 윗몸은 그 뒤로 빠져 있어'}
  if(kind==='weave'||kind==='duck'){const s=kind==='weave'?-1:1;g.end=Math.min(g.end,g.t+.14);g.path=[[x+s*430,y-330,z+20],[x,y-60,z+45],[x-s*330,y-250,z+45]];g.arc=true;g.say=`상대 훅이 머리 위로 지나가. 머리는 가드보다 ${cm(g.down)}cm 아래`+(kind==='weave'?', 그대로 왼쪽으로':'')}
  if(kind==='parry'){const r=jointAt(M,b[1],23,1);g.path=[[x+130,y-820,z-40],[r[0]-95,r[1]-60,r[2]+15],[x-235,y-10,z-25]];g.say='상대 잽을 왼 어깨 바깥쪽으로 비켜'}
  if(kind==='block'){const e=lerp(jointAt(M,g.t,22,0),jointAt(M,g.t,22,1),.2),rib=lerp(jointAt(M,g.t,0,1),jointAt(M,g.t,2,1),.5),v=[rib[0]-e[0],rib[1]-e[1]],n=Math.hypot(...v),d=[v[0]/n,v[1]/n],p=[e[0]-d[0]*(GR+38),e[1]-d[1]*(GR+38),e[2]];g.path=[[p[0]+330,p[1]-560,p[2]-40],p,null];g.bend=[p[0]-d[0]*330,p[1]-d[1]*330,p[2]-20];g.stay=.07;g.say='상대 왼 바디훅이 네 오른쪽 옆구리로 와. 오른 팔꿈치로 받아'}
  g.show=kind==='weave'?Math.min(b[1]+.27,M.frames.length/30-.05):g.end;guard.push(g)});
 return M.fx={T,hits,guard}}

// 상대 주먹: 다가오고, 지나가고, 사라진다
function punchAt(g,t){const r=t-g.t;let s=r;if(g.stay&&s>0)s=Math.max(0,s-g.stay);const [a,b,c]=g.path;const L=g.end-g.t;if(s<-.26||r>L)return null;let p,fade=Math.min(1,(s+.26)/.06,(L-r)/.08);
 if(s<=0){const u=Math.pow(1+s/.26,1.5);p=g.bend?lerp(lerp(a,g.bend,u),lerp(g.bend,b,u),u):lerp(a,b,u);if(g.arc&&!g.bend)p[0]+=(a[0]-b[0])*.12*Math.sin(Math.PI*u)}else if(c){p=lerp(b,c,ease(s/.13))}else p=lerp(b,a,ease(s/.3)*.6);
 const from=g.bend?[p[0]+420,p[1]-420,p[2]+20]:g.arc?[a[0]*2-b[0],a[1]*1.4-b[1]*.4,a[2]-30]:[a[0],a[1]-200,a[2]-20],v=from.map((x,j)=>x-p[j]),n=Math.hypot(...v)||1;return{p,q:p.map((x,j)=>x+v[j]/n*300),fade,far:Math.max(0,Math.min(1,-s/.26))}}
const guardNow=(fx,t)=>fx.guard.find(g=>t>g.a-.04&&t<g.show);

// 백이 밀린 만큼(가로, 앞뒤)과 눌린 자리
function bagAt(fx,t){const H=fx.hits;if(!H.length)return{x:0,y:0,dents:[]};let i=-1;H.forEach((h,k)=>{if(t>=h.t)i=k});let x=0,y=H[0].rest;const dents=[];
 if(i>=0){const h=H[i],nx=H[i+1],end=nx?nx.t:fx.T,u=ease((t-h.t)/(end-h.t)),s=t-h.t,g=nx?s/.1*EX(1-s/.1):1.3*EX(-s/.5)*Math.sin(2*Math.PI*s/1.15);
  y=h.rest+((nx||H[0]).rest-h.rest)*u;const go=h.push*g*(1-u);x=h.dir[0]*go;y-=h.dir[1]*go;
  for(const k of H){const s=t-k.t;if(s>=0&&s<.5)dents.push([k.ang,k.z,k.deep*EX(-s/.1)])}}
 return{x,y,dents}}
const lean=z=>(BAG.top-z)/(BAG.top-BAG.at);
let made={};
function bagMesh(M,fx,t,rough){const n=rough?22:32,step=rough?75:50;if(made.fx===fx&&made.t===t&&made.n===n)return made;const s=bagAt(fx,t),dents=s.dents.slice();
 for(const m of GL)for(const e of [0,1]){const p=jointAt(M,t,m,e),k=lean(p[2]),X=p[0]-s.x*k,Y=p[1]-BAG.y+s.y*k,deep=BAG.r+GR-Math.hypot(X,Y);if(deep>0&&deep<150)dents.push([Math.atan2(Y,X),p[2],deep])}
 const rows=[];for(let z=BAG.lo;z<=BAG.hi;z+=step){const row=[],k=lean(z);for(let j=0;j<n;j++){const A=j/n*2*Math.PI;let r=BAG.r,cut=0,out=0;
   for(const [a,h,deep] of dents){const q=Math.hypot(Math.atan2(Math.sin(A-a),Math.cos(A-a))*BAG.r,z-h);cut=Math.max(cut,deep*EX(-q*q/13000));out=Math.max(out,deep*.16*EX(-((q-215)**2)/7000))}
   r+=out-cut;row.push([Math.cos(A)*r+s.x*k,BAG.y+Math.sin(A)*r-s.y*k,z])}rows.push(row)}
 return made={rows,s,fx,t,n}}
let sheet;
function paintBag(cx,prj,mesh,see){const cv=cx.canvas;sheet=sheet||document.createElement('canvas');if(sheet.width!==cv.width||sheet.height!==cv.height){sheet.width=cv.width;sheet.height=cv.height}
 const o=sheet.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,sheet.width,sheet.height);o.setTransform(cx.getTransform());o.lineJoin='round';o.lineWidth=1;
 const {rows,s}=mesh,P=rows.map(r=>r.map(p=>prj(...p))),n=mesh.n,top=prj(s.x*0,BAG.y,BAG.top);
 o.strokeStyle='#8e8e93';o.lineWidth=2;for(const j of [0,n>>2,n>>1,3*n>>2]){const p=P.at(-1)[j];o.beginPath();o.moveTo(p[0],p[1]);o.lineTo(top[0],top[1]);o.stroke()}
 const face=(q,c)=>{o.fillStyle=o.strokeStyle=c;o.lineWidth=.8;o.beginPath();q.forEach((p,k)=>k?o.lineTo(p[0],p[1]):o.moveTo(p[0],p[1]));o.closePath();o.fill();o.stroke()};
 const area=q=>{let a=0;q.forEach((p,k)=>{const r=q[(k+1)%q.length];a+=p[0]*r[1]-r[0]*p[1]});return a};
 for(const [k,c] of [[0,'#a98a72'],[P.length-1,'#d8c0ab']])face(P[k],c);
 const quads=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const q=[P[i][j],P[i][(j+1)%n],P[i+1][(j+1)%n],P[i+1][j]];if(area(q)>=0)continue;
  const a=rows[i][j],b=rows[i][(j+1)%n],c=rows[i+1][j],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...N)||1;
  const L=Math.max(0,(N[0]*-.45+N[1]*.35+N[2]*.82)/l),g=.74+.38*L,band=i===3||i===P.length-5;quads.push([(q[0][2]+q[2][2])/2,q,`rgb(${[205,170,142].map(x=>Math.round(Math.min(255,x*g*(band?.72:1))))})`])}
 quads.sort((a,b)=>a[0]-b[0]).forEach(([,q,c])=>face(q,c));
 o.strokeStyle='#00000026';o.lineWidth=1;for(let i=0;i<P.length;i+=3){o.beginPath();for(let j=0;j<n;j++){const p=P[i][j],q=P[i][(j+1)%n],r=P[Math.min(i+1,P.length-1)][j];if(area([p,q,r])<0){o.moveTo(p[0],p[1]);o.lineTo(q[0],q[1])}}o.stroke()}
 cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=see;cx.drawImage(sheet,0,0);cx.restore()}
// 맞는 순간의 짧은 선
function paintHit(cx,prj,fx,t,S){for(const h of fx.hits){const s=t-h.t;if(s<-.012||s>.13)continue;const c=prj(...h.p),u=(s+.012)/.142,a=(GR+18+70*u)*S,b=a+(h.push>90?62:34)*S*(1-u*.5);cx.globalAlpha=1-u;cx.strokeStyle='#ff5a36';cx.lineWidth=Math.max(2,13*S);
  for(let k=0;k<10;k++){const A=k/10*2*Math.PI+.3;cx.beginPath();cx.moveTo(c[0]+Math.cos(A)*a,c[1]+Math.sin(A)*a);cx.lineTo(c[0]+Math.cos(A)*b,c[1]+Math.sin(A)*b);cx.stroke()}cx.globalAlpha=1}}
// 원래 머리 자리와 머리가 간 방향
function paintGhost(cx,prj,M,g,t,S,small){const on=Math.max(0,Math.min(1,(t-g.a+.04)/.08,(g.show-t)/.08));if(g.kind==='parry'||g.kind==='block'||!on)return;const [a,b]=g.ball.map(p=>prj(...p)),r=90*S,A=Math.atan2(b[1]-a[1],b[0]-a[0]);
 cx.globalAlpha=on;cx.strokeStyle='#ff5a36';cx.lineWidth=small?1.5:2.5;cx.setLineDash(small?[3,3]:[7,5]);cx.beginPath();cx.arc(b[0],b[1],r,A-Math.PI/2,A+Math.PI/2);cx.arc(a[0],a[1],r,A+Math.PI/2,A+Math.PI*1.5);cx.closePath();cx.stroke();cx.setLineDash([]);
 const p=prj(...g.was),q=prj(...headAt(M,t)),n=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!small&&n>45*S){const w=7,to=g.kind==='weave'?t:Math.min(t,g.t),way=[];for(let i=0;i<=16;i++)way.push(prj(...headAt(M,g.a+(to-g.a)*i/16)));const z=way[16],k=way.findLast(m=>Math.hypot(z[0]-m[0],z[1]-m[1])>12)||p,ln=Math.hypot(z[0]-k[0],z[1]-k[1])||1,e=[(z[0]-k[0])/ln,(z[1]-k[1])/ln];q[0]=z[0];q[1]=z[1];for(const[co,x]of[['#fff',5],['#1d1d1f',0]]){cx.strokeStyle=cx.fillStyle=co;cx.lineWidth=3+x;cx.lineJoin='round';cx.beginPath();way.forEach((m,i)=>Math.hypot(m[0]-z[0],m[1]-z[1])>w&&(i?cx.lineTo(...m):cx.moveTo(...m)));cx.stroke();
  cx.beginPath();cx.moveTo(q[0],q[1]);cx.lineTo(q[0]-e[0]*w*1.5-e[1]*w*.8,q[1]-e[1]*w*1.5+e[0]*w*.8);cx.lineTo(q[0]-e[0]*w*1.5+e[1]*w*.8,q[1]-e[1]*w*1.5-e[0]*w*.8);if(x){cx.lineWidth=x;cx.closePath();cx.stroke()}cx.fill()}}cx.globalAlpha=1}
// 배우는 속도에서는 맞는 순간과 피한 순간을 잠깐 더 보여 준다
const pace=(fx,t,bag)=>{let k=1;for(const g of fx.guard)k=Math.min(k,1-.75*EX(-(((t-g.t)/.05)**2)));if(bag)for(const h of fx.hits)k=Math.min(k,1-.3*EX(-(((t-h.t-.01)/.028)**2)));return k};
