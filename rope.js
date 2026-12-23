// 줄넘기 인형: 발이 내리는 순서와 자리를 정해 두고 그 사이를 이어 그린다. 잰 동작이 아니라 설명용 그림이다.
// 앞이 -y, 오른쪽이 +x, 위가 +z(mm). 줄 한 바퀴에 한 번 뛴다. u=0 발이 바닥을 가장 깊게 누른 때, u=.5 줄이 발밑을 지나는 때
const RP=PARTS.map(([k,r],m)=>[k,{12:44,23:44,13:15,24:15,14:36,25:36,0:100,2:88}[m]||r]);
const RY=170,GAP=72,FREE={z:120,a:42};
const foot=(x,y=0,z=24,a=13)=>({x,y,z,a});
// 한 번 내릴 때마다: s 디딘 발(L, R, B), c 몸 가운데 [옆, 앞], l r 두 발 앞꿈치 자리
const near2=(s,x=0,f=0)=>({s,c:[x,f],l:s==='R'?foot(x-GAP,f,FREE.z,FREE.a):foot(x-GAP,f),r:s==='L'?foot(x+GAP,f,FREE.z,FREE.a):foot(x+GAP,f)});
const twice=(s,k)=>{const o=near2(s),q=s==='L'?'r':'l',x=s==='L'?GAP:-GAP;o[q]=k?foot(x,190,95,4):foot(x,-190,215,62);return o};
const knee=s=>{const o=near2(s),q=s==='L'?'r':'l',x=s==='L'?GAP:-GAP;o[q]=foot(x,215,410,14);return o};
const sideways=()=>{const o=[],X=110,put=(s,l,r)=>o.push({s,c:[X+(s==='B'?(l+r)/2:(l+r)/2*.55+(s==='L'?l+GAP:r-GAP)*.45),0],l:foot(X+l,0,s==='R'?FREE.z:24,s==='R'?FREE.a:13),r:foot(X+r,0,s==='L'?FREE.z:24,s==='L'?FREE.a:13)});
 put('L',-232,72);put('R',-232,-88);put('L',-392,-88);put('R',-392,-248);put('B',-392,-248);put('R',-392,-88);put('L',-232,-88);put('R',-232,72);put('L',-72,72);put('B',-72,72);return o};
const HOPS={
 both:{T:.4,k:[near2('B'),near2('B')]},
 swap:{T:.4,k:[near2('L'),near2('R')]},
 twice:{T:.4,k:[twice('L',0),twice('L',1),twice('R',0),twice('R',1)]},
 ahead:{T:.4,k:[1,2,3,4,3,2,1,0].map((n,i)=>near2(i%2?'R':'L',0,n*125-250))},
 side:{T:.4,k:sideways()},
 knees:{T:1/3,k:[knee('L'),knee('R')]}};
const mix=(a,b,u)=>a+(b-a)*u,smooth=u=>u*u*(3-2*u);
const reach=(A,B,a,b,pole)=>{// 두 마디 팔다리: 끝과 끝이 정해졌을 때 가운데 관절
 let v=B.map((x,j)=>x-A[j]),d=Math.hypot(...v);const D=Math.min(d,(a+b)*.998);v=v.map(x=>x/d);const c=(a*a+D*D-b*b)/(2*D),h=Math.sqrt(Math.max(0,a*a-c*c)),q=pole.reduce((s,x,j)=>s+x*v[j],0),n=pole.map((x,j)=>x-q*v[j]),m=Math.hypot(...n);
 return A.map((x,j)=>x+v[j]*c+n[j]/m*h)};
function hopFrame(H,t){const n=H.k.length,x=t/H.T,i=Math.floor(x+1e-9)%n,u=x-Math.floor(x+1e-9),at=j=>H.k[(j%n+n)%n],K=at(i),N=at(i+1),c=.24,s=Math.max(0,Math.min(1,(u-c)/(1-2*c))),e=smooth(s);
 const v=u<c?u/c:u>1-c?(1-u)/c:0,Z=990+(u<c||u>1-c?-26*Math.cos(Math.PI/2*v):21*4*s*(1-s));
 const cat=j=>{const [a,b,d,f]=[at(i-1),K,N,at(i+2)].map(q=>q.c[j]+(j?0:q.s==='L'?-30:q.s==='R'?30:0));return .5*(2*b+(d-a)*u+(2*a-5*b+4*d-f)*u*u+(3*b-a-3*d+f)*u*u*u)};
 const X=cat(0),Y=RY-cat(1),P=[],cap=(m,a,b)=>{P[m]=[...a,...b].map(Math.round)},up=(x,z,y=0)=>[X+x,Y-z*.05+y,Z+z];
 cap(0,up(-54,390),up(54,390));cap(1,up(-100,522),up(100,522));cap(2,up(-46,262),up(46,262));cap(3,up(-54,38),up(54,38));cap(4,up(0,600),up(0,735,-14));cap(5,up(0,765,-14),up(0,704,-24));cap(6,up(0,704,-104),up(0,692,-122));cap(7,up(-32,730,-98),up(-32,730,-98));cap(8,up(32,730,-98),up(32,730,-98));
 const w=2*Math.PI*u;[['l',-1,9],['r',1,20]].forEach(([k,g,o])=>{
  const S=up(g*190,512),E=[X+g*345-g*10*Math.cos(w),Y-105-24*Math.sin(w),Z+62+24*Math.cos(w)],M=reach(S,E,318,315,[g*.35,1,-.2]),d=E.map((x,j)=>(x-M[j])/315);
  cap(o,up(0,520),S);cap(o+1,S,M);cap(o+2,M,E);cap(o+3,E,E.map((x,j)=>x+d[j]*45));cap(o+4,E,E.map((x,j)=>x+d[j]*30));cap(o+5,E.map((x,j)=>x-d[j]*75),E.map((x,j)=>x-d[j]*30));
  const a=K[k],b=N[k],low=a.z<30||b.z<30,A=mix(a.a,b.a,e)+(low?16*Math.sin(Math.PI*s):0),r=A/57.3,co=Math.cos(r),si=Math.sin(r),B=[mix(a.x,b.x,e),RY-mix(a.y,b.y,e),mix(a.z,b.z,e)+(low?46*Math.sin(Math.PI*s):0)];
  const F=(back,h)=>[B[0]-g*back*.1,B[1]+back*co-h*si,B[2]+back*si+h*co],an=F(92,66),he=F(183,3),air=Math.min(1,(B[2]-24)/40),toe=[B[0]+g*6,B[1]-60*Math.cos(r*air),B[2]-60*Math.sin(r*air)*.6],hip=up(g*88,0),kn=reach(hip,an,446,441,[g*.12,-1,0]);
  cap(o+6,hip,kn);cap(o+7,kn,an);cap(o+8,an,he);cap(o+9,he,B);cap(o+10,B,toe)});
 return P.flat()}
const hops={};
function hopping(id){if(!hops[id]){const H=HOPS[id],n=Math.round(H.k.length*H.T*30);hops[id]={frames:Array.from({length:n},(_,j)=>hopFrame(H,j/30)),fx:{T:n/30,hits:[],guard:[]},parts:RP,rope:H}}return hops[id]}
// 줄: 두 손을 지나는 큰 고리. 머리 위에서 앞으로 내려와 발밑을 지나 뒤로 올라간다
function ropeAt(M,t,L,R){const w=2*Math.PI*((t/M.rope.T)%1),d=[0,-Math.sin(w),Math.cos(w)],r=(L[2]+R[2])/2-8,o=[];for(let i=0;i<=26;i++){const a=Math.PI*i/26,x=(1-Math.cos(a))/2,h=Math.pow(Math.max(0,Math.sin(a)),.8);o.push([mix(L[0],R[0],x),mix(L[1],R[1],x)+d[1]*r*h,mix(L[2],R[2],x)+d[2]*r*h])}return o}
// 발이 내리는 자리: 지금 디딘 발은 진하게
function paintSteps(cx,prj,M,t){const H=M.rope,n=H.k.length,now=Math.floor(t/H.T+.5)%n,seen=new Set();H.k.map((q,i)=>[q,i]).sort((a,b)=>(a[1]===now)-(b[1]===now)).forEach(([q,i])=>{for(const [s,c] of [['l','#0071e3'],['r','#1d1d1f']]){if(q.s!=='B'&&q.s!==s.toUpperCase())continue;const f=q[s],id=s+f.x+'/'+f.y;if(seen.has(id)&&i!==now)continue;seen.add(id);
 cx.globalAlpha=i===now?.7:.2;cx.fillStyle=c;cx.beginPath();for(let k=0;k<=20;k++){const a=k/20*2*Math.PI,p=prj(f.x+52*Math.sin(a),RY-f.y+45-125*Math.cos(a),0);k?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])}cx.fill()}});cx.globalAlpha=1;
 const a=H.k[now].c,b=H.k[(now+1)%n].c,d=[b[0]-a[0],b[1]-a[1]],m=Math.hypot(...d);if(m<20)return;const e=[d[0]/m,d[1]/m],[o]=[1,-1].map(k=>e[1]?[a[0]+k*300,a[1]]:[a[0]+e[0]*60,a[1]+k*330]).sort((p,q)=>prj(q[0],RY-q[1],0)[1]-prj(p[0],RY-p[1],0)[1]),q=(f,g)=>prj(o[0]+e[0]*f-e[1]*g,RY-o[1]-e[1]*f-e[0]*g,0);
 cx.fillStyle='#1d1d1f';cx.beginPath();[[-130,-22],[60,-22],[60,-75],[170,0],[60,75],[60,22],[-130,22]].forEach((p,i)=>{const z=q(...p);i?cx.lineTo(z[0],z[1]):cx.moveTo(z[0],z[1])});cx.fill()}
