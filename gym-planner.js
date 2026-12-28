// gym-plan.js를 검사해 오늘의 헬스 목록을 만든다. 하나라도 어긋나면 기본 A를 보여 준다.
// 한 줄: [동작, 세트, 횟수(버티기는 초), 무게 kg(null이면 직접 고르기), 휴식 초, 남길 횟수]
const BASE={
 A:[['jump',4,3,null,60,''],['row',3,8,40,90,'2~3'],['chest',3,8,50,90,'2~3'],['press',2,10,180,150,'2~3'],['lycurl',2,12,47.5,75,'1~2'],['twist',2,8,15,60,'']],
 B:[['rdl',3,9,50,120,'3'],['split',3,8,10,90,'2~3'],['chest',2,9,50,90,'2~3'],['row',2,8,40,90,'2~3'],['pulldown',3,8,45,90,'2~3'],['bug',2,12,null,45,'']]};
// 대체 운동과 더 할 운동의 시작값. est는 비슷한 동작에서 추정한 값이라 화면에 ‘추정’이라고 적는다. 세트는 원래 운동을 따르고, A나 B에 있는 운동은 그 줄을 쓴다
const ALT={
 boxjump:{reps:3,kg:null,rest:60,left:'',est:1},cable:{reps:10,kg:40,rest:90,left:'2~3',est:1},dbpress:{reps:12,kg:16,rest:90,left:'2~3'},smith:{reps:8,kg:60,rest:150,left:'2~3'},
 backext:{reps:12,kg:null,rest:90,left:'2~3'},pullup:{reps:8,kg:25,rest:90,left:'2~3',est:1},stepup:{reps:8,kg:2,rest:90,left:'2~3',est:1},
 band:{reps:8,kg:null,rest:60,left:'',est:1},turn:{reps:8,kg:5,rest:60,left:'',est:1},ball:{reps:8,kg:null,rest:60,left:''},carry:{reps:20,kg:16,rest:45,left:'',est:1},
 plank:{reps:30,kg:null,rest:45,left:''},calf:{reps:12,kg:null,rest:60,left:'1~2'},calf1:{reps:15,kg:null,rest:45,left:''}};
// 운동마다 다른 기준. lo~hi는 횟수 범위, add는 한 번에 올리는 무게, up은 무게를 올릴 때 마지막 세트에 남아야 하는 횟수(기본 2), more는 횟수를 늘릴 때 남아야 하는 횟수(기본 3), back은 무게를 내린 뒤의 횟수(기본 lo). 칸 사이가 넓은 기구는 범위도 넓다
// now:1은 그날 계획한 무게를 넘기지 않는다는 뜻. 범위를 다 채우면 다음 무게로 넘어간다
// say는 남은 횟수로 셈하지 않는 운동의 기준: [늘리기, 지금 한계, 줄이기]. cap은 그 운동의 무게(없으면 세트 수) 한계
const RULE={
 row:{lo:8,hi:10,add:2.5,now:1},chest:{lo:8,hi:10,add:2.5},press:{lo:8,hi:10,add:10},lycurl:{lo:8,hi:15,add:7.5,back:12,up:1,more:2,now:1},pulldown:{lo:8,hi:12,add:2.5,now:1},
 rdl:{lo:8,hi:12,add:5,up:3,now:1},split:{lo:8,hi:10,add:2},
 smith:{lo:8,hi:10,add:5},dbpress:{lo:8,hi:12,add:2,up:3,now:1},cable:{lo:8,hi:12,add:2.5},pullup:{lo:8,hi:12,add:-5},stepup:{lo:8,hi:10,add:2},
 backext:{lo:12,hi:15,add:5,now:1},calf:{lo:12,hi:15,add:5,up:1,more:2},
 jump:{lo:3,hi:3,cap:5,say:['마지막 세트까지 높이가 그대로면 다음에 한 세트 늘려.','한 세트는 3번, 하루에 다섯 세트(15번)까지.','높이가 줄면 거기서 끝내고 다음에 한 세트 줄여.']},
 boxjump:{lo:3,hi:3,say:['모두 조용히 올라서면 다음에 5cm 높여.','45cm까지, 그래도 무릎보다 낮게. 하루에 모두 15번까지.','쿵 소리가 나거나 발끝만 걸치면 5cm 낮춰.']},
 twist:{lo:8,hi:8,cap:20,say:['두 세트 모두 8번을 같은 빠르기로 돌면 다음에 2.5kg 올려.','당분간 20kg까지. 20kg으로 두 세트를 같은 빠르기로 돌면 결과를 붙여 줘. 다시 정할게.','뒤로 갈수록 느려지면 2.5kg 내려.']},
 band:{lo:8,hi:8,say:['8번을 같은 빠르기로 돌면 기둥에서 반걸음 멀어져.','횟수는 8번까지. 쉬워도 횟수 말고 거리를 바꿔.','느려지면 기둥에 다가서거나 얇은 밴드로 바꿔.']},
 turn:{lo:8,hi:8,cap:6,say:['무게보다 빠르기를 먼저 올려. 8번이 모두 빠르고 딱 멈춰지면 6kg.','6kg까지. 무게보다 빠르기가 먼저야.','느려지면 1kg 내려.']},
 ball:{lo:8,hi:8,cap:4,say:['8번을 모두 세게 던지면 1kg 올려.','4kg까지.','던지는 속도가 떨어지면 1kg 내려.']},
 bug:{lo:12,hi:15,say:['두 세트 모두 허리가 안 뜨면 다음에 한 번씩 늘려.','15번까지. 그다음에는 횟수 말고 뻗는 시간을 3초로 늘려.','허리가 뜨면 덜 뻗고 12번으로 돌아가.']},
 carry:{lo:20,hi:30,cap:24,say:['20초가 쉬우면 5초씩 늘리고, 두 세트 모두 30초면 2kg 올려 20초부터.','당분간 24kg까지. 24kg으로 30초를 버티면 결과를 붙여 줘. 다시 정할게.','몸이 기울거나 20초를 못 채우면 2kg 내려.']},
 calf1:{lo:15,hi:20,say:['두 세트 모두 채우면 다음에 한두 번 늘려.','20번까지. 그다음에는 가벼운 덤벨을 들고 15번부터.','발목이 흔들리면 두 발로 바꿔.']},
 plank:{lo:30,hi:45,say:['-','-','-']}};
const SHORT={A:['row','chest','press'],B:['rdl','split','row']},UPPER={A:['row','chest','twist'],B:['chest','row','pulldown','bug']};
const CUT={full:'전체',short:'30분',upper:'상체만'},LIMIT={sets:[1,5],reps:[1,20],kg:[1,400],rest:[30,240]};
const READY=5,COOL=3;// 준비와 정리(분)
function gymErrors(P){const e=[],obj=x=>x&&typeof x==='object'&&!Array.isArray(x);if(!obj(P))return['계획이 없어'];
 for(const k of Object.keys(P))if(!['date','base','cut','focus','notes','set'].includes(k))e.push('모르는 항목: '+k);
 const d=new Date(P.date+'T00:00:00Z');if(!/^\d{4}-\d\d-\d\d$/.test(P.date)||isNaN(d)||d.toISOString().slice(0,10)!==P.date)e.push('날짜가 틀려: '+P.date);
 if(!Object.hasOwn(BASE,P.base))e.push('base는 A나 B: '+P.base);if(!Object.hasOwn(CUT,P.cut))e.push('cut은 full, short, upper: '+P.cut);
 for(const [k,max] of [['focus',2],['notes',3]]){if(!Array.isArray(P[k])||P[k].length>max){e.push(`${k}는 ${max}개까지`);continue}
  for(const s of P[k])if(typeof s!=='string'||!s.trim()||s.length>70)e.push(`${k} 문장은 70자까지: ${s}`);else if(PRIVATE.test(s))e.push('공개하면 안 되는 말: '+s)}
 if(!obj(P.set))e.push('set이 없어');else for(const id of Object.keys(P.set)){const row=Object.hasOwn(BASE,P.base)&&BASE[P.base].find(r=>r[0]===id),v=P.set[id];
  if(!row){e.push('오늘 구성에 없는 동작: '+id);continue}if(!obj(v)){e.push(id+': 바꿀 내용이 틀려');continue}
  for(const k of Object.keys(v)){const n=v[k];if(!Object.hasOwn(LIMIT,k)){e.push(`${id}: 모르는 항목 ${k}`);continue}
   const [lo,hi]=k==='reps'&&LIFTS[id].hold?[10,60]:LIMIT[k];if(typeof n!=='number'||!Number.isFinite(n)||n<lo||n>hi)e.push(`${id}: ${k}는 ${lo}~${hi}`);
   else if(k==='reps'&&(n>RULE[id].hi||n<RULE[id].lo))e.push(`${id}: 횟수는 ${RULE[id].lo}~${RULE[id].hi}`);else if(k==='kg'&&n>RULE[id].cap)e.push(`${id}: 무게는 ${RULE[id].cap}kg까지`);
   else if(k==='kg'?(!LIFTS[id].step||n*4%1):n%1)e.push(`${id}: ${k} 숫자가 이상해 ${n}`)}
  }
 return e}
// 바꾼 세트 수는 그 계획의 A나 B에만 쓴다.
// 화면에서 A/B와 전체/30분/상체만을 바꿀 수 있다. 바꾼 무게와 횟수는 같은 동작이면 따라간다
function gymDay(P,base,cut){const set=P?.set||{},ids=cut==='short'?SHORT[base]:cut==='upper'?UPPER[base]:null;
 return BASE[base].filter(r=>!ids||ids.includes(r[0])).map(([id,sets,reps,kg,rest,left])=>{const it={id,sets,reps,kg,rest,left,...(set[id]||{})};if(P&&base!==P.base)it.sets=sets;if(cut==='short')it.sets=Math.min(2,it.sets);return it})}
// 운동 하나의 시작값. base를 먼저 보고, 없으면 다른 쪽, 그다음 대체 운동 표
const startOf=(P,id,base='A')=>[base,base==='A'?'B':'A'].map(b=>gymDay(P,b,'full').find(it=>it.id===id)).find(Boolean)||{id,...ALT[id]};
const setTime=it=>{const L=LIFTS[it.id];return(L.hold?it.reps+4:it.reps*L.key.at(-1)[0])*(L.side?2:1)};
const itemTime=it=>(LIFTS[it.id].warm||0)*85+it.sets*setTime(it)+(it.sets-1)*it.rest+90;// 90초: 기구를 옮기고 맞추는 시간
const gymMinutes=list=>READY+COOL+Math.round(list.reduce((a,it)=>a+itemTime(it),0)/60);
// 오늘 넘기지 않을 [무게, 횟수]. 무게 한계가 없으면 null
const capOf=(id,kg)=>[RULE[id].now?kg??(LIFTS[id].light==='맨몸부터'?0:null):LIFTS[id].step?RULE[id].cap??null:null,RULE[id].hi];
// 끝낸 세트로 다음 무게와 횟수를 셈한다. 마지막 세트의 무게를 기준으로 하고, 무게가 다른 세트는 뺀다
function nextOf(it){const L=LIFTS[it.id],R=RULE[it.id],free=L.light==='맨몸부터';let log=it.log;if(!R||R.say||!log.length)return null;
 while(log.length>1&&log[0][0]==null&&log.at(-1)[0]!=null)log=log.slice(1);// 빈 봉이나 맨몸으로 한 준비세트
 const kgs=log.map(x=>x[0]??(free?0:null));if(L.step&&kgs.includes(null))return{say:'무게를 적어 두면 다음 무게를 알려 줄게.'};
 if(it.rir==null)return{say:it.log.length<it.sets?'세트를 다 하면 셈해 줄게. 다음에도 같은 무게로 해.':'마지막에 남은 횟수를 고르면 다음 무게를 알려 줄게.'};
 const kg=kgs.at(-1),mine=log.filter((x,k)=>kgs[k]===kg).map(x=>x[1]),n=mine.length,low=Math.min(...mine),r=it.rir,spare=mine.at(-1)+r-low,up=R.up??2,more=R.more??3;// spare: 가장 적게 한 세트보다 몇 번 더 할 수 있었나
 const out=(k,reps,why)=>({kg:free&&k<=0?null:Math.round(k*4)/4,reps:Math.min(R.hi,Math.max(R.lo,reps)),why});
 if(low<R.lo||!spare&&(low===R.lo||n<it.sets))return free&&!kg?out(0,R.lo,'횟수부터 채워'):out(L.assist?kg-R.add:Math.max(kg-R.add,free?0:L.step),R.back??R.lo,low<R.lo?'범위의 첫 횟수를 못 채워서 한 단계 내려':'하나도 안 남아서 한 단계 내려');
 if(!spare)return out(kg,low-2,'하나도 안 남아서 횟수를 줄여');
 if(low>=R.hi&&low+spare-R.hi>=up&&n>=Math.min(2,it.sets))return out(L.assist?Math.max(5,kg+R.add):kg+R.add,R.lo,'범위를 다 채워서 한 단계 올려');
 if(n<it.sets)return out(kg,mine.at(-1)+r-more,'이 무게로 모든 세트를 먼저 채워');
 if(low>=R.hi)return out(kg,R.hi,'횟수는 채웠어. 여유가 더 생기면 올려');
 if(spare>=more)return out(kg,low+(r>=4?2:1),'여유가 있어서 횟수를 늘려');
 return out(kg,low,'여유가 생길 때까지 그대로')}
// 화면에 보여 줄 기준
function ruleText(id,kg){const L=LIFTS[id],R=RULE[id],n=x=>x+(L.hold?'초':'회'),range=['횟수',R.lo===R.hi?`한 세트 ${n(R.lo)}로 고정`:`${R.lo}~${n(R.hi)}`];if(R.say)return[range,['늘리기',R.say[0]],['지금 한계',R.say[1]],['줄이기',R.say[2]]];
 const by=Math.abs(R.add)+'kg',one=L.one?'한 손에 ':'',[c]=capOf(id,kg);
 return[range,['횟수 늘리기',`마지막에 ${R.more??3}번 이상 남으면 다음에 한 번 늘려.`],['무게 올리기',`${n(R.hi)}를 다 채우고도 ${R.up??2}번 이상 남으면 다음에 ${L.assist?`보조를 ${by} 줄여`:`${one}${by} 올려`} ${n(R.lo)}부터 해.`],
  ['지금 한계',c==null?`무게 한계는 없어. 첫 세트에서 4번 넘게 남으면 그날 바로 ${L.assist?'보조를 줄여도':'올려도'} 돼.`:`오늘은 ${c?one+c+'kg':'맨몸'}까지. 가볍게 느껴져도 횟수부터 채워.`],
  ['무게 내리기',`${n(R.lo)}를 못 채우거나 ${n(R.lo)}에서 하나도 안 남으면 ${L.assist?`보조를 ${by} 늘려.`:`${one}${by} 내려${R.back?` ${n(R.back)}부터 해`:''}.`}`]]}
