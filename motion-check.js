// 동작 자료를 좌표로 잰다. node check.js가 부른다. 잰 값만 보므로 통과해도 움직임을 눈으로 보는 검수는 따로 한다.
// LIMIT의 숫자는 모두 제안이다. 고치기 전과 고친 뒤의 동작을 갈라놓도록 2026-12-30에 정했고, 교본에 적힌 값이 아니다.
const LIMIT={
 gap:.32,      // 손이 바뀌는 연타: 앞 주먹 끝에서 다음 주먹 끝까지(초)
 gapSame:.4,   // 같은 손으로 이어 칠 때
 gapLow:.45,   // 어퍼, 왼 바디, 바디잽처럼 치기 전에 더 앉아야 할 때
 counter:.45,  // 방어가 끝난 때부터 반격 주먹 끝까지(초)
 overlap:0,    // 앞 주먹이 가드로 다 돌아오기 전에 다음 손이 떠나야 한다(장, 30장이 1초)
 swayHip:.75,  // 스웨이 때 골반 자리(왼발 0, 오른발 1)
 swayHeel:40,  // 스웨이 때 오른발 뒤꿈치 높이(mm)
 touch:15,     // 상대 글러브 겉면과 막는 팔뚝 겉면 사이(mm)
 fore:[.1,.7], // 상대 글러브가 닿는 팔뚝 자리(팔꿈치 0, 손목 1)
 flank:60,     // 안 막았으면 맞았을 자리가 몸통 가운데에서 막는 팔 쪽으로 떨어진 거리(mm)
 rib:60,       // 상대 바디훅이 배 마디보다 이만큼 넘게 높으면 몸통이 아니다(mm)
 blockHip:.55, // 블록하는 순간 막는 쪽 다리에 실린 정도
 fall:15,      // 몸 전체의 무게중심이 0.2초 안에 자유낙하보다 더 내려간 높이(mm). 넘으면 사람이 할 수 없게 뚝 떨어진다
 speed:.5      // 처음 재생 속도(실제 속도 1)
};
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),len=a=>Math.hypot(...a),mid=(a,b,u=.5)=>a.map((x,i)=>x+(b[i]-x)*u);
const onto=(p,a,b)=>{const d=sub(b,a),u=Math.max(0,Math.min(1,dot(sub(p,a),d)/dot(d,d)));return[len(sub(p,mid(a,b,u))),u]};
const HAND=n=>/거두|블록$|패리$/.test(n)?'':/오른 바디$|오른 턱 어퍼$|투$/.test(n)?'R':/잽$|잽 하나 더$|앞손 훅$|앞손 턱 어퍼$|왼 바디$/.test(n)?'L':'';
const GUARDS=/(슬립|위빙|더킹|패리|블록|스웨이)$/,STEP=/^(준비한 자리로: )?((뒤로|왼쪽|왼쪽으로|오른쪽으로) (빠지기|한 걸음)|첫 걸음|둘째 걸음)$|^다시 오른쪽으로$/;
// 주먹, 방어, 스텝이 아닌 칸. 여기에도 없는 이름은 검사를 빠져나가지 못하게 오류로 알린다
const FREE=/^(가드|준비한 자리로)|거두|따라오|낮아지기$|일어서기$|앉기$|싣기$|싣고 올라오기$|서기$|손부터$|손만 내리기$|바로 훅으로$/;
const FORE={L:11,R:22},GLOVE={L:12,R:23},LOW=/바디|어퍼/;

// 몸 마디마다 [번호, 몸무게에서 차지하는 몫, 무게중심 자리]. 흔히 쓰는 인체 무게 비율의 어림값이고 교본 값이 아니다
const MASS=[[1,.163,.5],[0,.05,.5],[2,.163,.5],[3,.112,.5],[4,.015,.5],[5,.069,.5],...[0,11].flatMap(o=>[[10+o,.027,.58],[11+o,.016,.46],[12+o,.006,.5],[15+o,.142,.41],[16+o,.043,.44],[17+o,.0096,.5],[18+o,.0041,.5]])],ALL=MASS.reduce((s,x)=>s+x[1],0);

// code는 moves.js, day.js, react.js를 이어 붙인 글
function motionErrors(code){
 const {MOVES,D,effects,jointAt,headAt,punchAt,GR}=new Function(code+';return{MOVES,D,effects,jointAt,headAt,punchAt,GR}')(),bad=[],note=[];
 for(const id in D){const F=MOVES[id],b=D[id].b,say=x=>bad.push(`${id} (${D[id].n}): ${x}`);if(!F){say('동작 자료가 없음');continue}
  const frames=[F[0]];for(let k=1;k<F.length;k++)frames.push(frames[k-1].map((v,j)=>v+F[k][j]));const M={frames};effects(M,D[id]);
  const J=(t,m,e)=>jointAt(M,t,m,e),two=(t,m)=>mid(J(t,m,0),J(t,m,1)),rel=(k,h)=>sub(two(k/30,GLOVE[h]),headAt(M,k/30)),g0={L:rel(0,'L'),R:rel(0,'R')},out=(k,h)=>len(sub(rel(k,h),g0[h]));
  const hip=t=>{const l=two(t,18),r=two(t,29),d=[r[0]-l[0],r[1]-l[1]],p=two(t,3);return((p[0]-l[0])*d[0]+(p[1]-l[1])*d[1])/dot(d,d)};
  for(const [,,n] of b)if(/슬립|위빙|더킹|패리|블록|스웨이/.test(n)&&!GUARDS.test(n))say(`방어 이름은 '${n.match(/슬립|위빙|더킹|패리|블록|스웨이/)[0]}'로 끝나야 검사가 읽음: '${n}'`);else if(!HAND(n)&&!GUARDS.test(n)&&!STEP.test(n)&&!FREE.test(n))say(`검사가 모르는 이름 '${n}'. 주먹은 HAND, 방어는 GUARDS, 나머지는 FREE에 있는 말로 쓸 것`);
  // 1. 연타: 사이에 방어나 스텝이 없는 두 주먹
  const P=[];b.forEach((x,at)=>{const h=HAND(x[2]);if(!h)return;const up=/어퍼/.test(x[2]),size=k=>up?-rel(k,h)[1]:out(k,h);let k=Math.round(x[0]*30),best=k;for(;k<=Math.min(frames.length-1,Math.round((x[1]+.1)*30));k++)if(size(k)>size(best))best=k;P.push({h,k:best,far:out(best,h),n:x[2],at})});
  for(let i=1;i<P.length;i++){const p=P[i-1],q=P[i];if(b.slice(p.at+1,q.at).some(x=>GUARDS.test(x[2])||STEP.test(x[2])))continue;
   const gap=(q.k-p.k)/30,max=LOW.test(q.n)&&q.n!=='오른 바디'?LIMIT.gapLow:p.h===q.h?LIMIT.gapSame:LIMIT.gap;let over=null;
   if(p.h!==q.h){let go=q.k;while(go>p.k&&out(go,q.h)>.25*q.far)go--;let low=p.far;const end=Math.min(q.k+4,p.k+14,frames.length-1);for(let k=p.k;k<=end;k++)low=Math.min(low,out(k,p.h));let back=p.k;while(back<end&&out(back,p.h)>low+.12*(p.far-low))back++;over=back-go}
   note.push([id,p.n,q.n,gap,over]);
   if(gap>max+.001)say(`연타가 끊김: ${p.n}에서 ${q.n}까지 ${gap.toFixed(2)}초(${max}초까지)`);
   else if(over!==null&&over<LIMIT.overlap)say(`연타가 끊김: ${p.n}이 가드로 다 돌아온 뒤에야 ${q.n}의 손이 떠남`)}
  // 2. 낮아질 때: 자유낙하보다 빨리 떨어지면 실제로 할 수 없는 동작
  const Z=frames.map((_,k)=>MASS.reduce((s,[m,w,u])=>s+w*(J(k/30,m,0)[2]*(1-u)+J(k/30,m,1)[2]*u),0)/ALL);let fall=0,from=0;
  for(let i=1;i<Z.length-1;i++){const v=Math.min(0,(Z[i+1]-Z[i-1])*15);for(let j=1;j<=6&&i+j<Z.length;j++){const t=j/30,x=Z[i]+v*t-4905*t*t-Z[i+j];if(x>fall){fall=x;from=i/30}}}
  note.push([id,'낙하',+fall.toFixed(1),+from.toFixed(2)]);if(fall>LIMIT.fall)say(`몸이 뚝 떨어짐: ${from.toFixed(2)}초부터 자유낙하보다 ${Math.round(fall)}mm 더 내려감(${LIMIT.fall}mm까지)`);
  for(const g of M.fx.guard){const at=b.findIndex(x=>x[0]===g.a),name=b[at][2],t=g.t;
   // 3. 스웨이: 체중이 뒷발로
   if(g.kind==='sway'){const h=hip(t),z=Math.min(J(t,28,0)[2],J(t,29,0)[2]);note.push([id,name,'골반',h,z]);if(h<LIMIT.swayHip)say(`스웨이 때 골반이 뒷발로 덜 감: ${h.toFixed(2)}(${LIMIT.swayHip} 이상)`);if(z>LIMIT.swayHeel)say(`스웨이 때 오른발 뒤꿈치가 떠 있음: ${Math.round(z)}mm(${LIMIT.swayHeel}mm까지)`)}
   // 4. 블록: 어떤 펀치를 어느 팔로, 어디서
   if(g.kind==='block'){const m=name.match(/^(왼|오른) (바디훅|바디 스트레이트|바디 어퍼)[을를] (왼|오른) 팔꿈치 블록$/);
    if(!m)say(`'${name}'에 상대의 어떤 펀치인지 없음. '왼 바디훅을 오른 팔꿈치 블록'처럼 쓸 것(머리 블록은 react.js에 상대 주먹 길부터 만들 것)`);else{if(m[1]===m[3])say(`'${name}': 상대 ${m[1]}손은 내 ${m[1]==='왼'?'오른':'왼'} 팔꿈치로 막음`);if(m[2]!=='바디훅')say(`'${name}': 화면의 상대 주먹은 옆에서 오는 바디훅뿐임. react.js에 ${m[2]} 길을 먼저 만들 것`)}
    const s=/왼 팔꿈치/.test(name)?-1:1,arm=s>0?'R':'L',p=punchAt(g,t),q=punchAt(g,t-.03);
    if(!p||!q)say('블록하는 순간에 상대 주먹이 안 보임');else{const [far,u]=onto(p.p,J(t,FORE[arm],0),J(t,FORE[arm],1)),room=far-GR-38,d=sub(p.p,q.p),way=d.map(x=>x/len(d)),side=sub(J(t,2,1),J(t,2,0));side[2]=0;const w=side.map(x=>x/len(side)),c=two(t,0);let hit=null;
     for(let z=0;z<500&&hit===null;z+=2){const x=p.p.map((v,j)=>v+way[j]*z);if([[0,105],[1,62],[2,95]].some(([m,r])=>onto(x,J(t,m,0),J(t,m,1))[0]<r+GR))hit=s*dot(sub(x,c),w)}
     const top=Math.max(J(t,0,0)[2],J(t,0,1)[2])+LIMIT.rib;if(p.p[2]>top)say(`상대 바디훅이 몸통보다 높음: ${Math.round(p.p[2])}mm(${Math.round(top)}mm까지)`);
     const h=hip(t),on=s>0?h:1-h;note.push([id,name,'블록',+u.toFixed(2),Math.round(room),hit&&Math.round(hit),+on.toFixed(2)]);
     if(Math.abs(room)>LIMIT.touch)say(`상대 주먹이 막는 팔뚝에 안 닿음: ${Math.round(room)}mm 차이`);
     if(u<LIMIT.fore[0]||u>LIMIT.fore[1])say(`상대 주먹이 팔뚝이 아니라 ${u<.5?'팔꿈치 끝':'손목'}에 닿음: ${u.toFixed(2)}(${LIMIT.fore.join('~')})`);
     if(hit===null||hit<LIMIT.flank)say(`상대 주먹이 막는 쪽 옆구리로 오지 않음: ${hit===null?'몸을 비껴감':`몸통 가운데에서 ${Math.round(hit)}mm`}`);
     if(on<LIMIT.blockHip)say(`블록하는 순간 막는 쪽 다리에 체중이 덜 실림: ${on.toFixed(2)}(${LIMIT.blockHip} 이상)`)}}
   // 5. 반격: 방어에 바로 이어지고, 체중이 실린 다리와 같은 쪽 손으로. 잽은 어느 쪽에서든 낼 수 있어 뺀다. 같은 쪽 손만 받는 것은 제안이다(Boxing Canada Competition Introduction 56쪽은 스웨이 뒤 어떤 기본 펀치도 된다고 한다)
   const nx=P.find(x=>x.at>at&&!b.slice(at+1,x.at).some(y=>GUARDS.test(y[2])||STEP.test(y[2])));
   if(nx){const wait=nx.k/30-b[at][1];note.push([id,name,nx.n,'기다림',wait]);if(wait>LIMIT.counter)say(`방어와 반격이 끊김: ${name}에서 ${nx.n}까지 ${wait.toFixed(2)}초(${LIMIT.counter}초까지)`)}
   if(nx&&g.kind!=='parry'&&!/잽/.test(nx.n)){const h=hip(b[nx.at][0]);note.push([id,name,nx.n,h]);if((h>.5?'R':'L')!==nx.h)say(`${name} 뒤 체중은 ${h>.5?'오른':'왼'} 다리에 있는데 ${nx.n}을 침`)}}}
 return{bad,note}}
module.exports={motionErrors,LIMIT};
