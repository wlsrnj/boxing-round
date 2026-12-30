// 올리기 전에 검사한다. 복싱 계획: node check.js [다른 계획 파일] / 동작이나 화면을 고쳤을 때(날짜는 안 봄): node check.js motion / 헬스: node check.js gym [다른 계획 파일]
const fs=require('fs'),mode=['gym','motion'].includes(process.argv[2])?process.argv[2]:'',gym=mode==='gym',f=process.argv[mode?3:2]||(gym?'gym-plan.js':'plan.js'),read=x=>fs.readFileSync(x,'utf8'),own=x=>read(__dirname+'/'+x);
const base=(gym?['common.js','figure.js','lifts.js','gym-planner.js']:['common.js','day.js','planner.js']).map(x=>{let s=own(x);if(x==='figure.js')s=s.slice(s.indexOf('const mix='),s.indexOf('let move='));return s}).join('\n');
const {e,out}=new Function(base+'\n'+read(f)+(gym?`\nconst e=gymErrors(GYM),t=planToday();if(GYM.date!==t)e.push(\`오늘은 \${t}인데 계획 날짜는 \${GYM.date}\`);return{e,out:[]}`:`
const e=planErrors(PLAN),t=planToday(),out=[];if(${!mode}&&PLAN.date!==t)e.push(\`오늘은 \${t}인데 계획 날짜는 \${PLAN.date}\`);
for(const p of DAY)if(p.r&&p.k!=='rope')p.r.forEach((r,i)=>r.d.forEach(x=>hangs(x)&&e.push(\`기본 구성 \${p.n} \${i+1}라운드: \${x}는 '\${hangs(x)}'에서 끝나\`)));
if(!e.length){for(const [k,n] of [['rope','줄넘기'],['shadow','섀도우'],['bag','백']])PLAN[k].forEach((r,i)=>{out.push(n+' '+(i+1)+'라운드');r.forEach((x,j)=>{if(j&&r[j-1]===x)return;let z=j;while(r[z+1]===x)z++;const {n,f}=k==='rope'?HOP[x].p:D[x];out.push('  '+(z>j?(j+1)+'~'+(z+1):j+1)+'분째: '+n+(f&&!n.includes(f)?', '+f:''))})});
 const low=[...new Set([...PLAN.shadow,...PLAN.bag].flat())].filter(x=>D[x].b.some(b=>/^왼 바디$|바디잽$/.test(b[2])));out.push('왼손으로 몸통을 치는 동작: '+(low.map(x=>D[x].n).join(' / ')||'없음'))}
return{e,out}`))();
if(!gym){e.push(...require('./motion-check.js').motionErrors(['moves.js','day.js','react.js'].map(own).join('\n')).bad);
 const w=require('./screen-check.js').screenErrors(own).bad;e.push(...w.slice(0,8).map(x=>'동작 배우기 화면 '+x));if(w.length>8)e.push(`동작 배우기 화면에 같은 종류가 ${w.length-8}개 더 있음`);
 const v=own('index.html').match(/\ntempo\(([\d./]+)\)/),[a,b=1]=v?v[1].split('/').map(Number):[0],min=require('./motion-check.js').LIMIT.speed;if(a/b<min)e.push(`처음 재생 속도가 너무 느려: ${a/b}(실제 속도 1, ${min} 이상)`)}
if(e.length){console.log('올리면 안 돼.\n- '+e.join('\n- '));process.exit(1)}
if(out.length)console.log('보고에 그대로 옮길 1분 단위 동작\n'+out.join('\n')+'\n');console.log('통과. 올려도 돼.'+(gym?'':' 좌표로 잰 것만 봤으니, 동작을 고쳤으면 실제 속도로 움직이는 것도 따로 검수받아.'));
