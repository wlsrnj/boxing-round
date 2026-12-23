// 올리기 전에 검사한다. 복싱: node check.js [다른 계획 파일] / 헬스: node check.js gym [다른 계획 파일]
const fs=require('fs'),gym=process.argv[2]==='gym',f=process.argv[gym?3:2]||(gym?'gym-plan.js':'plan.js'),read=x=>fs.readFileSync(x,'utf8');
const base=(gym?['common.js','figure.js','lifts.js','gym-planner.js']:['common.js','day.js','planner.js']).map(x=>{let s=read(__dirname+'/'+x);if(x==='figure.js')s=s.slice(s.indexOf('const mix='),s.indexOf('let move='));return s}).join('\n');
const e=new Function(base+'\n'+read(f)+`\nconst P=${gym?'GYM':'PLAN'},e=${gym?'gymErrors':'planErrors'}(P),t=planToday();if(P.date!==t)e.push(\`오늘은 \${t}인데 계획 날짜는 \${P.date}\`);return e`)();
if(e.length){console.log('올리면 안 돼.\n- '+e.join('\n- '));process.exit(1)}console.log('통과. 올려도 돼.');
