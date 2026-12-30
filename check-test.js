// 검사가 옛 오류를 정말 잡는지 시험한다: node check-test.js (git 기록이 모두 있어야 한다)
const {execSync}=require('child_process'),fs=require('fs'),{motionErrors}=require('./motion-check.js'),{screenErrors}=require('./screen-check.js');
const now=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),old=c=>f=>execSync(`git show ${c}:${f}`,{cwd:__dirname,maxBuffer:1e9}).toString();
const motion=(g,fix=s=>s)=>motionErrors(fix(['moves.js','day.js','react.js'].map(g).join('\n'))).bad;
const plan=P=>new Function(['common.js','day.js','planner.js'].map(now).join('\n')+`\n${P};return planErrors(PLAN)`)();
let fail=0;const test=(name,bad,want)=>{const lost=want.filter(w=>!bad.some(x=>w.test(x))),ok=want.length?!lost.length:!bad.length;if(!ok)fail++;console.log((ok?'맞음 ':'틀림 ')+name+` (걸린 것 ${bad.length}개)`+(ok?'':'\n  못 잡음: '+lost.join(', ')+'\n  걸린 것: '+bad.join('\n  ')))};
const swap=(a,b)=>s=>{if(!s.includes(a))throw Error('시험할 글이 없음: '+a);return s.replace(a,b)};
// 고치기 전 607820a: 끊긴 연타, 팔꿈치 끝에 닿는 블록, 뒤꿈치가 뜬 스웨이
const was=motion(old('607820a'));
test('끊긴 연타: 원투',was,[/onetwo_right.*끊김: 전진 잽에서 투/]);
test('끊긴 연타: 투 다음 훅, 바디 다음 훅, 어퍼 다음 훅',was,[/weave_hook.*투에서 앞손 훅/,/body_hook_cross.*오른 바디에서 앞손 훅/,/upper_block.*오른 턱 어퍼에서 앞손 훅/]);
test('상대 주먹과 막는 자리가 다른 블록',was,[/upper_block.*팔꿈치 끝에 닿음/,/body_block.*팔꿈치 끝에 닿음/]);
test('뒤꿈치가 뜨고 체중이 안 간 스웨이',was,[/sway_jab.*골반이 뒷발로 덜 감/,/sway_jab.*뒤꿈치가 떠/,/sway_cross.*뒤꿈치가 떠/]);
// 40889f8: 상대 펀치를 안 밝히고 가운데서 막은 뒤 앞손 어퍼
test('상대 펀치를 구별하지 않은 블록',motion(old('40889f8')),[/upper_block.*어떤 펀치인지 없음/,/upper_block.*체중이 덜 실림/]);
// ce61e23: 오늘 계획에 없어 남아 있던 연타
const left=motion(old('ce61e23')),names=['onetwo_slip','double_jab','jab_hook','hook_weave','parry_jab','body_hook','cross_body','upper_hook','upper_cross','sway_step','bodyjab_cross','jab_bodyjab'];
test('남아 있던 끊긴 연타 12개',left,names.map(n=>RegExp(n+'.*끊김')));
// 5861ad7: 투를 친 뒤 몸이 자유낙하보다 빨리 떨어지던 원투 뒤 왼 바디
test('뚝 떨어지는 왼 바디',motion(old('5861ad7')),[/cross_body.*뚝 떨어짐/]);
// 지금 동작을 일부러 틀리게
const B='왼 바디훅을 오른 팔꿈치 블록';
test('같은 쪽 팔로 막는다고 쓴 블록',motion(now,swap(B,'오른 바디훅을 오른 팔꿈치 블록')),[/내 왼 팔꿈치로 막음/]);
test('바디 스트레이트라고 쓰고 훅을 그린 블록',motion(now,swap(B,'왼 바디 스트레이트를 오른 팔꿈치 블록')),[/바디훅뿐임/]);
test('상대 주먹이 배 앞을 스치는 블록',motion(now,swap('g.path=[[p[0]+330,p[1]-560,p[2]-40],p,null];g.bend=[p[0]-d[0]*330,p[1]-d[1]*330,p[2]-20]','g.path=[[p[0]+600,p[1],p[2]],p,null];g.bend=[p[0]+300,p[1]-120,p[2]]')),[/upper_block.*(옆구리로 오지 않음)/]);
test('모르는 주먹 이름',motion(now,swap("'왼 바디','왼발 뒤꿈치","'왼손 바디','왼발 뒤꿈치")),[/검사가 모르는 이름 '왼손 바디'/]);
test('이름을 바꿔 빠져나가는 블록과 투',motion(now,s=>swap(B,'오른 팔꿈치로 막기')(s).replace("=>[a,b,'투',","=>[a,b,'크로스',")),[/모르는 이름 '오른 팔꿈치로 막기'/,/모르는 이름 '크로스'/]);
test('방어 이름 뒤에 스텝을 붙인 칸',motion(now,s=>swap("[a,b,'왼쪽으로 위빙'","[a,b,'위빙하며 왼쪽으로 빠지기'")(s).replace("[a,b,'스웨이'","[a,b,'스웨이로 빠지기'")),[/'위빙'로 끝나야/,/'스웨이'로 끝나야/]);
test('방어를 다른 말로 부르고 스텝을 붙인 칸',motion(now,s=>swap("[a,b,'왼쪽으로 위빙'","[a,b,'왼쪽으로 덕킹하며 빠지기'")(s).replace("[a,b,'스웨이'","[a,b,'레이백으로 빠지기'")),[/모르는 이름 '왼쪽으로 덕킹하며 빠지기'/,/모르는 이름 '레이백으로 빠지기'/]);
// 자세 하나를 오래 붙들어 끊긴 동작을 만든다: 0.75초 뒤의 자세와 시각을 0.6초 미룬다
const hold=(id,at,by)=>s=>s+`\n{const k=${at}*30|0,z=Array(186).fill(0);MOVES.${id}.splice(k,0,...Array(${by}*30|0).fill(z));for(const b of D.${id}.b)for(const j of [0,1])if(b[0]>=${at})b[j]=+b[j]+${by}}`;
test('슬립하고 멈췄다가 치는 투',motion(now,hold('slip_cross_right',.76,.6)),[/slip_cross_right.*방어와 반격이 끊김/]);
test('스웨이하고 멈췄다가 치는 잽',motion(now,hold('sway_jab',.8,.6)),[/sway_jab.*방어와 반격이 끊김/]);
test('원투 사이에 멈춤',motion(now,hold('onetwo_right',.32,.2)),[/onetwo_right.*연타가 끊김/]);
test('머리 높이로 온 바디훅',motion(now,swap('p[1]-d[1]*330,p[2]-20];g.stay','p[1]-d[1]*330,p[2]-20];g.path[1][2]+=250;g.stay')),[/upper_block.*몸통보다 높음/]);
// 동작 배우기 화면. 7b49846: 칸을 누르면 다음 칸 이름이 뜨고 ‹ 로 되돌아가지 못하던 화면
const page=(g,fix=s=>s)=>screenErrors(f=>f==='index.html'?fix(g(f)):g(f)).bad;
test('누른 칸과 다른 이름이 뜨는 화면',page(old('7b49846')),[/onetwo_right.*누르면 '오른발 따라오기' 칸인데 이름이 '투'/,/강조된 칸이 '투'/,/‹ 로 넘기면/,/weave_hook.*설명이 다른 칸의 것/]);
test('재생하거나 막대를 밀어도 고른 이름에 멈춘 화면',page(now,swap('hold=on;pin=-1;','hold=on;')),[/재생 .*인데 이름이/,/막대를 .*인데 이름이/]);
test('재생할 때 이름이 늦게 바뀌는 화면',page(now,swap('ft>=b[0]-.001','ft>=b[0]+.07')),[/재생 .*인데 이름이/]);
test('이름만 바뀌고 강조가 안 옮겨 가는 화면',page(now,swap("classList.toggle('on',m===k))}\nfunction toBeat","classList.toggle('on',m===0))}\nfunction toBeat")),[/강조된 칸이 '가드'/]);
// 계획
const P=(shadow,bag)=>`const PLAN={date:'2026-12-30',focus:[],notes:[],rope:[],shadow:${JSON.stringify(shadow)},bag:${JSON.stringify(bag||[])}}`;
test('위빙이나 블록으로 끝나는 라운드',plan(P([['jab_hook','hook_weave','hook_angle'],['body_hook','body_hook','body_hook_cross']])),[/hook_weave는 '왼쪽으로 위빙'에서 끝나/,/body_hook는 '왼쪽으로 위빙'에서 끝나/]);
// 8a26801: 12월 30일에 처음 만든 계획. body_block은 이제 없는 동작이다
test('12월 30일 첫 계획',plan(old('8a26801')('plan.js')),[/hook_weave는/,/body_hook는/,/없는 동작 body_block/]);
test('변형이 없는 라운드',plan(P([['slip_cross_right','slip_cross_right','slip_cross_right']])),[/변형이 하나는/]);
test('똑같은 섀도우 라운드',plan(P([['jab_hook','weave_hook','hook_angle'],['jab_hook','weave_hook','hook_angle']])),[/2라운드가 1라운드와 똑같아/]);
// 지금 판은 통과해야 한다
test('지금 동작은 통과',motion(now),[]);test('지금 화면은 통과',page(now),[]);test('지금 계획은 통과',plan(now('plan.js')),[]);
if(fail){console.log(fail+'개 틀림');process.exit(1)}console.log('모두 맞음');
