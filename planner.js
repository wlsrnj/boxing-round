// plan.js를 검사해 하루 구성(DAY)에 넣는다. 하나라도 어긋나면 DAY를 건드리지 않는다.
const HOP=Object.fromEntries(ROPE.flatMap(r=>r.p.map(p=>[p.m,{p,r}])));
const GROUP=Object.fromEntries([...SHADOW,...MORE].flatMap(r=>r.d.map(i=>[i,r])));
const PRIVATE=/@|https?:|www\.|\d\s?(kg|킬로|kcal)|심박|수술|병원|의사|진료|진단|부상|처방|통증|피로|컨디션|몸 ?상태|지난번|지난주|어제|그제|지쳤|아팠|아파서|다쳤|다쳐서|나았|회복|\d{4}/i;
function planErrors(P){const e=[],arr=x=>Array.isArray(x)?x:[];
 if(!P||typeof P!=='object')return['계획이 없어'];
 for(const k of Object.keys(P))if(!['date','focus','notes','rope','shadow','bag'].includes(k))e.push('모르는 항목: '+k);
 const d=new Date(P.date+'T00:00:00Z');if(!/^\d{4}-\d\d-\d\d$/.test(P.date)||isNaN(d)||d.toISOString().slice(0,10)!==P.date)e.push('날짜가 틀려: '+P.date);
 for(const k of ['rope','shadow','bag'])if(!Array.isArray(P[k]))e.push(k+' 목록이 없어');
 for(const [k,max] of [['focus',2],['notes',4]]){if(!Array.isArray(P[k])||P[k].length>max)e.push(`${k}는 ${max}개까지`);
  for(const s of arr(P[k]))if(typeof s!=='string'||!s.trim()||s.length>70)e.push(`${k} 문장은 70자까지: ${s}`);else if(PRIVATE.test(s))e.push('공개하면 안 되는 말: '+s);else if(/바디 ?어퍼/.test(s))e.push('쓰지 않는 말: '+s)}
 const n=k=>arr(P[k]).length;if(n('rope')>3||n('shadow')<1||n('shadow')>6||n('bag')>6||n('rope')+n('shadow')+n('bag')>12)e.push('라운드 수는 줄넘기 3, 섀도우 1~6, 백 6, 모두 12까지');
 for(const [k,ok] of [['rope',HOP],['shadow',GROUP],['bag',GROUP]])arr(P[k]).forEach((r,i)=>{const at=`${k} ${i+1}라운드`;
  if(!Array.isArray(r)||r.length!==3)return e.push(at+': 동작은 세 개');
  for(const x of r)if(!Object.hasOwn(ok,x))e.push(`${at}: 없는 동작 ${x}`);
  if(new Set(r).size<2||new Set(r).size<3&&r.filter(x=>x===r[0]).length<2)e.push(at+': 기본 동작만 두 번까지 넣을 수 있고 변형이 하나는 있어야 해')});
 const seen=new Set(arr(P.shadow).flat());for(const x of new Set(arr(P.bag).flat())){if(!seen.has(x))e.push('백에만 있는 동작: '+x);if(/^upper_/.test(x))e.push('백에서는 턱 어퍼를 치지 않아: '+x);if(/^sway_/.test(x))e.push('스웨이 동작은 섀도우에서만 해: '+x)}
 return e}
function segNames(ids){const v=[];return ids.map(x=>{if(x===ids[0])return'기본';if(!v.includes(x))v.push(x);return'변형 '+(v.indexOf(x)+1)})}
const planToday=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
function applyPlan(P){if(planErrors(P).length)return null;
 const put=(k,rounds)=>{const i=DAY.findIndex(p=>p.k===k);if(rounds.length){DAY[i].r=rounds;DAY[i].m=rounds.length*4}else DAY.splice(i,1)};
 put('rope',P.rope.map(r=>({n:HOP[r[0]].r.n,c:'rope',p:r.map(x=>HOP[x].p)})));
 for(const k of ['shadow','bag'])put(k,P[k].map(r=>({n:GROUP[r[0]].n,c:GROUP[r[0]].c,d:r})));
 if(!P.bag.length)DAY.splice(DAY.findIndex(p=>p.n==='전환'),1);
 return{...P,same:JSON.stringify(P.shadow)===JSON.stringify(P.bag)}}
