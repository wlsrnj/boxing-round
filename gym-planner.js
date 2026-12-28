// gym-plan.js를 검사해 오늘의 헬스 목록을 만든다. 하나라도 어긋나면 기본 A를 보여 준다.
// 한 줄: [동작, 세트, 횟수(버티기는 초), 무게 kg(null이면 직접 고르기), 휴식 초, 남길 횟수]
const BASE={
 A:[['jump',3,3,null,60,''],['row',3,8,40,90,'2~3'],['chest',3,8,50,90,'2~3'],['press',2,8,180,150,'2~3'],['lycurl',2,10,52.5,75,'1~2'],['twist',2,8,15,60,'']],
 B:[['rdl',3,9,50,120,'2~3'],['split',3,8,10,90,'2~3'],['chest',2,9,50,90,'2~3'],['row',2,8,40,90,'2~3'],['pulldown',3,8,45,90,'2~3'],['bug',2,12,null,45,'']]};
// 대체 운동과 더 할 운동의 시작값. est는 비슷한 동작에서 추정한 값이라 화면에 ‘추정’이라고 적는다. 세트는 원래 운동을 따르고, A나 B에 있는 운동은 그 줄을 쓴다
const ALT={
 boxjump:{reps:3,kg:null,rest:60,left:'',est:1},cable:{reps:8,kg:40,rest:90,left:'2~3',est:1},dbpress:{reps:12,kg:16,rest:90,left:'2~3'},smith:{reps:8,kg:60,rest:150,left:'2~3'},
 backext:{reps:12,kg:10,rest:90,left:'2~3',est:1},pullup:{reps:8,kg:25,rest:90,left:'2~3',est:1},stepup:{reps:8,kg:2,rest:90,left:'2~3',est:1},
 band:{reps:8,kg:null,rest:60,left:'',est:1},turn:{reps:8,kg:5,rest:60,left:'',est:1},ball:{reps:8,kg:null,rest:60,left:''},carry:{reps:20,kg:16,rest:45,left:'',est:1},
 plank:{reps:30,kg:null,rest:45,left:''},calf:{reps:12,kg:null,rest:60,left:'1~2'},calf1:{reps:15,kg:null,rest:45,left:''}};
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
