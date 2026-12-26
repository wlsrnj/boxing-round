// 인형 그리기와 돌려 보기. 복싱(index.html)과 헬스(gym.html)가 같이 쓴다.
// 화면마다 view, beat(), #fig #side #time #angles #zooms #key가 있어야 한다. M.gear는 기구, M.focus는 크기별 [배율, x, y, z]
const $=i=>document.getElementById(i),el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const mix=(a,b,u)=>a+(b-a)*u,smooth=u=>u*u*(3-2*u);
const reach=(A,B,a,b,pole)=>{// 두 마디 팔다리: 끝과 끝이 정해졌을 때 가운데 관절
 let v=B.map((x,j)=>x-A[j]),d=Math.hypot(...v);const D=Math.min(d,(a+b)*.998);v=v.map(x=>x/d);const c=(a*a+D*D-b*b)/(2*D),h=Math.sqrt(Math.max(0,a*a-c*c)),q=pole.reduce((s,x,j)=>s+x*v[j],0),n=pole.map((x,j)=>x-q*v[j]),m=Math.hypot(...n);
 return A.map((x,j)=>x+v[j]*c+n[j]/m*h)};
let move=null,bag=false,rate=1/3;
const cv=$('fig'),COL={l:'#0071e3',L:'#0058b0',r:'#3a3a3c',R:'#1d1d1f',b:'#c7c7cc',p:'#aeaeb2',h:'#e3c4a8',e:'#1d1d1f',t:'#8e8e93',o:'#ffb09e',O:'#ff5a36',c:'#86868b',m:'#a1a6ae',s:'#d9dce1',k:'#8a9099',d:'#6e747d'};
const ANG={front:[0,.06],back:[Math.PI,.12],left:[-1.5708,.06],right:[1.5708,.06],top:[Math.PI,1.5],under:[0,-1.5],angle:[-.8,.16]};
const C0=[-60,170,860],ZOOM={body:[1,860],arms:[1.75,1330],feet:[1.5,300]};
let yaw=-.8,tilt=.16,toYaw=-.8,toTilt=.16,ft=0,hold=false,last=0,quad=false,zoom=1,toZoom=1,z=860,toZ=860,legs=false,part='body';
const mark=(id,key,val)=>{for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset[key]==val)};
const near=(a,b)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b));
function setZoom(k){part=k;const f=move?.focus;[toZoom,toZ]=f?[f[k][0],f[k][3]]:ZOOM[k];legs=k==='feet'&&!f;mark('zooms','z',k)}
function setAngle(k){quad=k==='quad';$('key').style.visibility=quad?'hidden':'';if(!quad){const [y,t]=ANG[k];toYaw=near(y,yaw);toTilt=t}mark('angles','a',k)}
const pel=(M,t)=>{const n=M.frames.length,f=M.frames[Math.floor(t*30)%n];return [(f[18]+f[21])/2,(f[19]+f[22])/2,(f[20]+f[23])/2]};
function draw(cv,yaw,tilt,ft,grid,C=[-60,180,860],fit=[1.75,2.02],box,legs,M=move){const cx=cv.getContext('2d'),W=cv.clientWidth,H=cv.clientHeight,[bx,by,w,h]=box||[0,0,W,H],d=Math.min(3,devicePixelRatio||1);if(!w)return;if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
 cx.setTransform(d,0,0,d,bx*d,by*d);cx.clearRect(0,0,w,h);cx.save();cx.beginPath();cx.rect(0,0,w,h);cx.clip();
 const F=M.frames,n=F.length,x=(ft*30)%n,a=F[Math.floor(x)],b=F[(Math.floor(x)+1)%n],u=x%1,S=Math.min(w/fit[0],h/fit[1])/1000,cy=Math.cos(yaw),sy=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt);
 // 앞이 -y, 오른쪽이 +x, 위가 +z(mm). yaw 0은 상대가 보는 방향
 const prj=(X,Y,Z)=>{X-=C[0];Y-=C[1];Z-=C[2];const r=-X*cy-Y*sy,f=-Y*cy+X*sy;return[w/2+r*S,h/2-(Z*ct-f*st)*S,f*ct+Z*st]};
 if(grid){cx.strokeStyle='#d2d2d7';cx.lineWidth=1;cx.beginPath();for(let g=-900;g<=900;g+=300){let p=prj(C[0]+g,C[1]-900,0),q=prj(C[0]+g,C[1]+900,0);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1]);p=prj(C[0]-900,C[1]+g,0);q=prj(C[0]+900,C[1]+g,0);cx.moveTo(p[0],p[1]);cx.lineTo(q[0],q[1])}cx.stroke()}
 if(M.air&&grid)paintFloor(cx,prj,M.air,ft%(n/30),S,Math.abs(st));
 const t=ft%(n/30),fx=M.fx,g=legs||!fx?null:guardNow(fx,t),hit=g&&punchAt(g,t),extra=[];
 if(hit){const p=prj(...hit.p),q=prj(...hit.q),near=1+1.1*hit.far*Math.max(0,1-Math.hypot(p[0]-q[0],p[1]-q[1])/(180*S));extra.push({k:'o',r:46*S*near,p,q,z:p[2]-20,a:hit.fade},{k:'O',r:GR*S*near,p,q:p,z:p[2]+GR,a:hit.fade})}
 if(M.rope&&grid){paintSteps(cx,prj,M,t);if(!legs){const e=j=>a[j]*(1-u)+b[j]*u,o=ropeAt(M,t,[e(75),e(76),e(77)],[e(141),e(142),e(143)]).map(p=>prj(...p));for(let i=1;i<o.length;i++)extra.push({k:'c',r:7*S,p:o[i-1],q:o[i],z:Math.max(o[i-1][2],o[i][2])})}}
 // 몸 앞을 가리는 기구는 옅게 그린다
 if(M.gear){const mid=prj(F[0][0],F[0][1],F[0][2])[2],see=(z,low)=>1-(1-low)*smooth(Math.max(0,Math.min(1,(z-mid-40)/200)));for(const g of M.gear(t)){if(g.box){const z=prj(...g.box[0])[2];extra.push({k:'X',p:g,z,a:see(z,.4)});continue}const p=prj(...g.p),q=prj(...g.q);extra.push({k:g.k,r:g.r*S,p,q,z:Math.max(p[2],q[2])+g.r,a:g.k==='m'?see((p[2]+q[2])/2,.3):1})}}
 if(bag&&grid&&!legs)extra.push({k:'B',z:prj(0,BAG.y,1300)[2]+GR});
 const seen=m=>!legs||(m=(m-9)%11,m>(Math.abs(tilt)>.9?6:5));
 const it=(M.parts||PARTS).map(([k,r],m)=>{if(legs&&m<9||!seen(m))return;const v=j=>a[m*6+j]*(1-u)+b[m*6+j]*u,p=prj(v(0),v(1),v(2)),q=prj(v(3),v(4),v(5));return{k,r:r*S,p,q,z:Math.max(p[2],q[2])+r}}).filter(Boolean).concat(extra).sort((m,o)=>m.z-o.z);
 cx.lineCap='round';for(const {k,r,p,q,a:fade} of it){if(k==='B'){const c=cy*ct;paintBag(cx,prj,bagMesh(M,fx,t,!!box),.9-.52*ease((c-.7)/.25));continue}cx.globalAlpha=fade??1;if(k==='X'){paintBox(cx,prj,p);continue}const line=(c,wd)=>{cx.strokeStyle=c;cx.lineWidth=wd;cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(q[0]+.01,q[1]);cx.stroke()};if(k!=='c')line('#f5f5f7',2*r+(grid?3:1.5));line(COL[k],2*r)}cx.globalAlpha=1;if(g)paintGhost(cx,prj,M,g,t,S,!grid);if(bag&&grid&&!legs)paintHit(cx,prj,fx,t,S);cx.restore()}

// 기구의 판과 패드: 보이는 세 면만 칠한다. box는 [가운데, 반쪽 벡터 셋]
const SHADE={s:['#dfe2e7','#ced2d9','#bfc4cc'],m:['#c3c8d0','#b3b9c2','#a3a9b3']};
function paintBox(cx,prj,{k,box:[c,...ax]}){const z0=prj(...c)[2],add=(...v)=>v.reduce((a,b)=>a.map((x,j)=>x+b[j])),by=(v,n)=>v.map(x=>x*n);cx.lineJoin='round';cx.lineWidth=1;cx.strokeStyle='#f5f5f7';
 ax.forEach((n,i)=>{const o=by(n,prj(...add(c,n))[2]>=z0?1:-1),[u,v]=ax.filter((_,j)=>j!==i);cx.fillStyle=SHADE[k][i];cx.beginPath();for(const [a,b] of [[1,1],[1,-1],[-1,-1],[-1,1]]){const p=prj(...add(c,o,by(u,a),by(v,b)));a+b===2?cx.moveTo(p[0],p[1]):cx.lineTo(p[0],p[1])}cx.closePath();cx.fill();cx.stroke()})}

// 뛰는 동작의 바닥: 높이 뜰수록 작고 옅어지는 그림자, 박차고 내릴 때 번지는 고리. air는 [뜨는 때, 내리는 때]
function paintFloor(cx,prj,[a,b],t,S,flat){const x=(t-a)/(b-a),up=x>0&&x<1?4*x*(1-x):0,p=prj(0,-20,0),oval=r=>{cx.beginPath();cx.ellipse(p[0],p[1],r*S,Math.max(2,r*S*flat),0,0,7)};
 cx.fillStyle=`rgba(29,29,31,${.26-.15*up})`;oval(340-130*up);cx.fill();for(const [s,k] of [[a,.7],[b,1]]){const u=(t-s)/.4;if(u>0&&u<1){cx.strokeStyle=`rgba(0,113,227,${.75*k*(1-u)})`;cx.lineWidth=5*(1-u)+1;oval(300+430*k*(1-(1-u)**2));cx.stroke()}}}

let eye=[...C0];
function middle(e){if(move.focus){const f=move.focus[part];eye=[eye[0]+(f[1]-eye[0])*e,eye[1]+(f[2]-eye[1])*e,z];return}
 const p=pel(move,ft),far=Math.max(0,Math.min(1,(zoom-1)/.4)),y0=bag?70:C0[1];const want=[C0[0]+(p[0]-C0[0])*far,y0+((legs?p[1]+60:p[1]-120)-y0)*far];eye=[eye[0]+(want[0]-eye[0])*e,eye[1]+(want[1]-eye[1])*e,move.rope&&zoom<1.3&&!legs?z+165:z]}
const QUAD=[['front','앞'],['left','왼쪽'],['back','뒤'],['top','위']];
function view3d(){const w=cv.clientWidth,h=cv.clientHeight,wide=bag?2.05:1.8,f=(move.fit||[move.rope?1.7:wide,move.rope?2.4:2.02]).map(v=>v/zoom);if(!quad)return draw(cv,yaw,tilt,ft,true,eye,f,0,legs);
 QUAD.forEach(([k,n],q)=>{const b=[q%2*w/2,(q>>1)*h/2,w/2,h/2];draw(cv,...ANG[k],ft,true,eye,f,b,legs);
  const cx=cv.getContext('2d');cx.fillStyle='#6e6e73';cx.font='14px -apple-system,sans-serif';cx.fillText(n,12,22);cx.strokeStyle='#d2d2d7';cx.lineWidth=1;cx.strokeRect(0,0,w/2,h/2)})}
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(move&&view!=='day'){const T=move.frames.length/30;if(!hold)ft=(ft+dt*rate*(rate<1&&move.fx?pace(move.fx,ft,bag):1))%T;const e=1-Math.exp(-dt*10);yaw+=(toYaw-yaw)*e;tilt+=(toTilt-tilt)*e;zoom+=(toZoom-zoom)*e;z+=(toZ-z)*e;middle(e);view3d();const c=Math.abs(tilt)>1?0:Math.cos(yaw),sd=c>.8?'앞모습, 좌우 반대':c<-.8?'뒷모습, 좌우 같음':'';if($('side').textContent!==sd)$('side').textContent=sd;beat();if(!hold)$('time').value=Math.round(ft*30)}requestAnimationFrame(loop)}
const fingers=new Map();let pinch=0;
cv.onpointerdown=e=>{fingers.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);pinch=0};
cv.onpointermove=e=>{const a=fingers.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);
 if(fingers.size>1){const [p,q]=[...fingers.values()],g=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pinch){toZoom=zoom=Math.min(4,Math.max(.8,zoom*g/pinch));mark('zooms','z','')}pinch=g;return}
 if(quad||Math.abs(dx)+Math.abs(dy)===0)return;toYaw=yaw=yaw+dx*.012;toTilt=tilt=Math.min(1.5,Math.max(-1.5,tilt+dy*.012));mark('angles','a','')};
cv.onpointerup=cv.onpointercancel=e=>{fingers.delete(e.pointerId);pinch=0};
cv.onwheel=e=>{e.preventDefault();toZoom=Math.min(4,Math.max(.8,toZoom*Math.exp(-e.deltaY*.0012)));mark('zooms','z','')};
