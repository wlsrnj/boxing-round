// gym-plan.js를 검사해 오늘의 헬스 목록을 만든다. 하나라도 어긋나면 기본 A를 보여 준다.
// 한 줄: [동작, 세트, 횟수(버티기는 초), 무게 kg(null이면 직접 고르기), 휴식 초, 남길 횟수]
const BASE={
 A:[['jump',4,3,null,60,''],['row',3,8,40,90,'2~3'],['chest',3,8,50,90,'2~3'],['press',2,10,180,150,'2~3'],['lycurl',2,10,52.5,75,'1~2'],['twist',2,8,15,60,'']],
 B:[['rdl',3,9,50,120,'3'],['split',3,8,10,90,'2~3'],['chest',2,9,50,90,'2~3'],['row',2,8,40,90,'2~3'],['pulldown',3,8,45,90,'2~3'],['bug',2,12,null,45,'']]};
// 대체 운동과 더 할 운동의 시작값. est는 비슷한 동작에서 추정한 값이라 화면에 ‘추정’이라고 적는다. 세트는 원래 운동을 따르고, A나 B에 있는 운동은 그 줄을 쓴다
const ALT={
 boxjump:{reps:3,kg:null,rest:60,left:'',est:1},cable:{reps:8,kg:40,rest:90,left:'2~3',est:1},dbpress:{reps:12,kg:16,rest:90,left:'2~3'},smith:{reps:8,kg:60,rest:150,left:'2~3'},
 backext:{reps:12,kg:null,rest:90,left:'2~3'},pullup:{reps:8,kg:25,rest:90,left:'2~3',est:1},stepup:{reps:8,kg:2,rest:90,left:'2~3',est:1},
 band:{reps:8,kg:null,rest:60,left:'',est:1},turn:{reps:8,kg:5,rest:60,left:'',est:1},ball:{reps:8,kg:null,rest:60,left:''},carry:{reps:20,kg:16,rest:45,left:'',est:1},
 plank:{reps:30,kg:null,rest:45,left:''},calf:{reps:12,kg:null,rest:60,left:'1~2'},calf1:{reps:15,kg:null,rest:45,left:''}};
// 운동마다 다른 기준. lo~hi는 횟수 범위, add는 한 번에 올리는 무게, up은 무게를 올릴 때 마지막 세트에 남아야 하는 횟수, more는 횟수를 늘릴 때 남아야 하는 횟수
// now:1은 그날 계획한 무게가 그날의 한계라는 뜻. 범위를 다 채우면 풀린다. cap은 정해 둔 한계(kg), till은 한계를 다시 정할 때. 둘 다 없으면 무게 한계가 없다
// say는 남은 횟수로 셈하지 않는 운동의 기준: [올리기, 한계, 내리기]
const RULE={
 row:{lo:8,hi:10,add:2.5,now:1},chest:{lo:8,hi:10,add:2.5},press:{lo:8,hi:10,add:10},lycurl:{lo:10,hi:12,add:2.5,up:1,more:2,now:1},pulldown:{lo:8,hi:10,add:2.5,now:1},
 rdl:{lo:8,hi:12,add:5,up:3,cap:60,till:'전신 B를 네 번 하고 나서'},split:{lo:8,hi:10,add:2},
 smith:{lo:8,hi:10,add:5},dbpress:{lo:8,hi:12,add:2,up:3,cap:18,till:'18kg으로 모든 세트를 12번씩 채우고 나서'},cable:{lo:8,hi:12,add:2.5},pullup:{lo:8,hi:12,add:-5},stepup:{lo:8,hi:10,add:2},
 backext:{lo:12,hi:15,add:5,cap:5,till:'5kg으로 모든 세트를 15번씩 채우고 나서'},calf:{lo:12,hi:15,add:5,up:1,more:2},
 jump:{lo:3,hi:3,say:['마지막 세트까지 높이가 그대로면 다음에 한 세트 늘려.','한 세트는 3번, 하루에 모두 15번(5세트)까지.','높이가 줄면 거기서 끝내고 다음에 한 세트 줄여.']},
 boxjump:{lo:3,hi:3,say:['모두 조용히 올라서면 다음에 5cm 높여.','45cm까지, 그래도 무릎보다 낮게. 하루에 모두 15번까지.','쿵 소리가 나거나 발끝만 걸치면 5cm 낮춰.']},
 twist:{lo:8,hi:8,cap:20,say:['두 세트 모두 8번을 같은 빠르기로 돌면 다음에 2.5kg 올려.','20kg까지. 20kg으로 두 세트를 같은 빠르기로 돌고 나서 다시 정해.','뒤로 갈수록 느려지면 2.5kg 내려.']},
 band:{lo:8,hi:8,say:['8번을 같은 빠르기로 돌면 기둥에서 반걸음 멀어져.','횟수는 8번까지. 쉬워도 횟수 말고 거리를 바꿔.','느려지면 기둥에 다가서거나 얇은 밴드로 바꿔.']},
 turn:{lo:8,hi:8,cap:6,say:['무게보다 빠르기를 먼저 올려. 8번이 모두 빠르고 딱 멈춰지면 6kg.','6kg까지. 더 무거워도 옆으로 버티는 자극은 별로 안 늘어.','느려지면 1kg 내려.']},
 ball:{lo:8,hi:8,cap:4,say:['8번을 모두 세게 던지면 1kg 올려.','4kg까지.','던지는 속도가 떨어지면 1kg 내려.']},
 bug:{lo:12,hi:15,say:['두 세트 모두 허리가 안 뜨면 다음에 한 번씩 늘려.','15번까지. 그다음에는 횟수 말고 뻗는 시간을 3초로 늘려.','허리가 뜨면 덜 뻗고 12번으로 돌아가.']},
 carry:{lo:20,hi:30,cap:24,say:['20초가 쉬우면 5초씩 늘리고, 두 세트 모두 30초면 2kg 올려 20초부터.','24kg까지. 24kg으로 30초를 버티고 나서 다시 정해.','몸이 기울거나 20초를 못 채우면 2kg 내려.']},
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
   else if(k==='reps'&&n>RULE[id].hi)e.push(`${id}: 횟수는 ${RULE[id].hi}까지`);else if(k==='kg'&&n>RULE[id].cap)e.push(`${id}: 무게는 ${RULE[id].cap}kg까지`);
   else if(k==='kg'?(!LIFTS[id].step||n*4%1):n%1)e.push(`${id}: ${k} 숫자가 이상해 ${n}`)}
  if(['kg','reps'].every(k=>Object.hasOwn(v,k))&&row[3]!=null&&v.kg>row[3]&&v.reps>row[2])e.push(id+': 무게와 횟수를 한꺼번에 올리지 마')}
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
// 이 운동의 지금 한계 [무게, 횟수]. 무게 한계가 없으면 null
const capOf=(id,kg)=>[RULE[id].now?kg:RULE[id].cap??null,RULE[id].hi];
// 끝낸 세트로 다음 무게와 횟수를 셈한다. 가장 무겁게 한 무게의 세트만 본다(보조는 가장 가볍게 한 보조)
function nextOf(it){const L=LIFTS[it.id],R=RULE[it.id],log=it.log;if(!R||R.say||!log.length)return null;
 const free=L.light==='맨몸부터',val=x=>x[0]??(free?0:null);if(L.step&&log.some(x=>val(x)==null))return{say:'무게를 적어 두면 다음 무게를 알려 줄게.'};if(it.rir==null)return{say:'남은 횟수를 고르면 다음 무게를 알려 줄게.'};
 const top=(L.assist?Math.min:Math.max)(...log.map(val)),mine=log.filter(x=>val(x)===top).map(x=>x[1]),all=mine.length>=it.sets,low=Math.min(...mine),last=mine.at(-1),up=R.up??2,more=R.more??3,add=R.add,r=it.rir;
 const out=(kg,reps,why)=>{kg=Math.round(kg*4)/4;return{kg:free&&kg<=0?null:Math.max(kg,Math.abs(add)),reps:Math.min(R.hi,Math.max(R.lo,reps)),why}};
 if(r===0||low<R.lo)return top===0?out(0,R.lo,'맨몸으로 횟수부터 채워'):out(top-add,R.lo,r===0?'하나도 안 남아서 한 단계 내려':'횟수 범위를 못 채워서 한 단계 내려');
 if(all&&low>=R.hi&&r>=up){const kg=L.assist?Math.max(5,top+add):top+add;if(R.cap!=null&&kg>R.cap)return out(top,R.hi,'지금 한계에 왔어. 결과를 붙이면 한계를 다시 정해');return out(kg,R.lo,'범위를 다 채워서 한 단계 올려')}
 if(!all)return out(top,last+r-more,mine.length<log.length?'이 무게로 모든 세트를 먼저 채워':'남은 세트까지 먼저 채워');
 if(low>=R.hi)return out(top,R.hi,'횟수는 채웠어. 여유가 더 생기면 올려');
 if(r>=more)return out(top,low+(r===4?2:1),'여유가 있어서 횟수를 늘려');
 return out(top,Math.max(low,it.reps),'여유가 생길 때까지 그대로')}
// 화면에 보여 줄 기준: [이름, 글]
function ruleText(id,kg){const L=LIFTS[id],R=RULE[id],n=x=>x+(L.hold?'초':'회'),range=['횟수',R.lo===R.hi?`한 세트 ${n(R.lo)}로 고정`:`${R.lo}~${n(R.hi)}`];if(R.say)return[range,['늘리기',R.say[0]],['지금 한계',R.say[1]],['줄이기',R.say[2]]];
 const by=Math.abs(R.add)+'kg',one=L.one?'한 손에 ':'',[c]=capOf(id,kg),u=R.up??2;
 return[range,['횟수 늘리기',`마지막에 ${R.more??3}번 이상 남으면 다음에 한 번씩.`],['무게 올리기',`모든 세트가 ${n(R.hi)}이고 마지막에 ${u}번 이상 남으면 다음에 ${L.assist?`보조를 ${by} 줄여`:`${one}${by} 올려`} ${R.lo}회부터.`],
  ['지금 한계',c==null||L.assist?`무게 한계는 없어. 횟수는 ${n(R.hi)}까지.`:`${one}${c}kg × ${n(R.hi)}. ${R.now?'위 기준을 채우면 풀려.':R.till+' 다시 정해.'}`],
  ['무게 내리기',`${R.lo}회를 못 채운 세트가 있거나 하나도 안 남으면 ${L.assist?`보조를 ${by} 늘려.`:`${one}${by} 내려.`}`]]}
