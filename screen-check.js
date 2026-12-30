// 동작 배우기 화면을 가짜 브라우저에서 실제 코드 그대로 돌려, 누른 칸과 화면의 이름, 강조, 발 설명, 시각이 맞는지 본다. check.js가 부른다.
// 그림은 그리지 않는다. 화면 크기와 실제 폰은 따로 열어 봐야 한다.
const FILES=['moves.js','day.js','common.js','planner.js','figure.js','react.js','rope.js'];
class Node{constructor(id=''){Object.assign(this,{id,children:[],textContent:'',className:'',value:'',dataset:{},hidden:false,clientWidth:0,clientHeight:0,offsetHeight:0,scrollHeight:0,style:{setProperty(){}}});const S=this.set=new Set();this.classList={toggle:(c,on)=>{on?S.add(c):S.delete(c)}}}
 get firstChild(){return this.children[0]}
 append(...x){this.children.push(...x)}prepend(...x){this.children.unshift(...x)}replaceChildren(...x){this.children=x}
 setAttribute(k,v){this[k]=v}removeAttribute(k){delete this[k]}querySelectorAll(){return[]}scrollIntoView(){}getContext(){}getBoundingClientRect(){return{top:0}}}

// read는 파일 이름을 받아 글을 돌려주는 함수. 계획 파일 없이 기본 구성으로 띄운 뒤 모든 동작을 차례로 넣어 본다
function screenErrors(read){
 const ids={},$=id=>ids[id]??=new Node(id),html=read('index.html'),main=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));let frame=null;
 const document={getElementById:$,createElement:()=>new Node(),createTextNode:t=>t,querySelectorAll:()=>[],addEventListener(){},body:new Node(),hidden:false},no=()=>{},win={};
 const page=new Function('document','window','navigator','localStorage','location','addEventListener','requestAnimationFrame','setTimeout','setInterval','scrollTo','innerHeight','innerWidth','scrollY','devicePixelRatio',
  FILES.map(read).join('\n')+'\n'+main+'\n;return{D,ROPE,guardNow,time:()=>ft,go,tempo,frames:()=>move.frames.length,fx:()=>move.fx,open(k,b,n){rd=k==="rope"?{k,p:[b],c:"rope"}:{k,d:[n],c:"step"};setSeg(0)}}')
  (document,win,{},{getItem:()=>null,setItem:no,removeItem:no},{},no,f=>{frame=f},no,no,no,800,400,0,1);
 page.go('learn');const bad=[],seen={};let count=0,now=0;const run=n=>{for(let i=0;i<n;i++)frame(now+=1000/60)};
 const all=[...Object.keys(page.D).flatMap(id=>[['shadow',page.D[id],id],['bag',page.D[id],id]]),...page.ROPE.flatMap(r=>r.p.map(p=>['rope',p,p.m]))];
 for(const [kind,d,id] of all){
  const B=d.b,say=x=>{const at=`${id} (${d.n}): ${x}`;if(!seen[at]){seen[at]=1;bad.push(at)}},lit=()=>$('beats').children.flatMap((li,j)=>li.firstChild.set.has('on')?[j]:[]).join();
  // 화면이 j번째 칸을 보여 주는가. picked면 눌러서 고른 때라 시각과 발 설명도 그 칸의 것이어야 한다
  const shows=(j,how,picked)=>{const b=B[j],x=page.guardNow(page.fx(),page.time()),foot=x&&(!picked||x.a===b[0])?x.say:b[3];
   if($('now').textContent!==b[2])say(`${how} '${b[2]}' 칸인데 이름이 '${$('now').textContent}'`);if(lit()!==String(j))say(`${how} '${b[2]}' 칸인데 강조된 칸이 ${lit()===''?'없음':lit().split(',').map(k=>`'${B[k][2]}'`).join(', ')}`);
   if(picked&&$('nowfoot').textContent!==foot)say(`${how} '${b[2]}' 칸인데 설명이 다른 칸의 것`);if(picked&&Math.abs(page.time()-b[1])>1e-9)say(`${how} '${b[2]}' 칸인데 그림이 ${page.time().toFixed(2)}초(${b[1]}초여야 함)`)};
  const byTime=t=>{let k=0;B.forEach((b,m)=>{if(t>=b[0]-.001)k=m});return k};
  page.open(kind,d,id);
  // 1. 칸을 하나씩 누르기. 누른 채로 몇 장이 지나도 그대로여야 한다
  B.forEach((b,j)=>{count++;$('beats').children[j].firstChild.onclick();shows(j,'누르면',true);run(5);shows(j,'누르고 잠시 뒤',true)});
  // 2. 앞뒤 단추로 한 바퀴씩
  $('beats').children[0].firstChild.onclick();for(let j=1;j<=B.length;j++){$('b1').onclick();shows(j%B.length,'› 로 넘기면',true)}for(let j=B.length-1;j>=0;j--){$('b0').onclick();shows(j,'‹ 로 넘기면',true)}
  // 3. 고른 뒤 막대를 밀면 그 시각의 칸으로 바뀌어야 한다
  B.forEach((b,j)=>{$('beats').children[j].firstChild.onclick();for(let k=0;k<page.frames();k+=7){$('time').value=k;$('time').oninput();shows(byTime(k/30),`막대를 ${(k/30).toFixed(2)}초로 밀면`)}});
  // 4. 고른 뒤 재생하면 거기서부터 두 바퀴. 이름은 칸이 시작하는 바로 그 장에 바뀌고, 모든 칸이 차례로 나와야 한다
  for(const r of [1,1/2]){page.tempo(r);B.forEach((b,j)=>{if(r!==1&&j)return;$('beats').children[j].firstChild.onclick();$('hold').onclick();let was=-1,turn=0,left=9000;const order=[];
    for(let t=page.time();turn<2;){if(!left--){say('재생이 처음으로 돌아오지 않음');break}run(1);const x=page.time(),k=byTime(x);if(x<t)turn++;t=x;shows(k,`재생 ${x.toFixed(2)}초에`);if(k!==was&&turn===1)order.push(k);was=k}
    if(order.join()!==B.map((_,k)=>k).join())say('재생할 때 나오지 않거나 차례가 바뀌는 칸이 있음: '+B.filter((_,k)=>!order.includes(k)).map(b=>`'${b[2]}'`).join(', '))})}
  if($('hold').textContent!=='멈춤')say('재생 중인데 단추 글이 \'멈춤\'이 아님')}
 return{bad,count,moves:all.length}}
module.exports={screenErrors};
