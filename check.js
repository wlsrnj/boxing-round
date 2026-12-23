// 올리기 전에 plan.js를 검사한다. node check.js [다른 계획 파일]
const fs=require('fs'),f=process.argv[2]||'plan.js',read=x=>fs.readFileSync(x,'utf8');
const e=new Function(['day.js','planner.js'].map(x=>read(__dirname+'/'+x)).join('\n')+'\n'+read(f)+'\nconst e=planErrors(PLAN),t=planToday();if(PLAN.date!==t)e.push(`오늘은 ${t}인데 계획 날짜는 ${PLAN.date}`);return e')();
if(e.length){console.log('올리면 안 돼.\n- '+e.join('\n- '));process.exit(1)}console.log('통과. 올려도 돼.');
