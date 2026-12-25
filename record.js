// 운동 기록을 개인 서버로 보낸다. 서버가 노션과 비공개 저장소에 적고 코치 의견을 돌려준다.
// 이 파일은 누구나 볼 수 있다. 비밀번호나 열쇠를 쓰지 않는다. 적은 내용과 의견은 이 기기에만 보관한다.
const RECORD_API=location.hostname==='127.0.0.1'?'http://127.0.0.1:8787':'';
const Rec=(()=>{
const KEY='record-log',DEVICE='record-device',get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const E=(t,c,x,on)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(on)e.onclick=on;return e};
document.head.append(E('style','',`.rec{padding-top:26px}.rec h3{margin:22px 0 8px;font-size:18px}.rec label{display:block;margin:16px 0 0;font-weight:600}.rec label small{color:var(--soft);font-weight:400;font-size:14px}
.rec textarea,.rec input,.rec select{display:block;width:100%;margin-top:6px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-weight:400}.rec textarea{min-height:88px;resize:vertical}.rec select{min-height:50px}
.rec .ten{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.rec .ten button{min-height:46px;border:0;border-radius:10px;background:var(--fill);color:var(--ink);font:inherit}.rec .ten button[aria-pressed=true]{background:var(--ink);color:#fff;font-weight:600}
.rec .seg{margin:0}.rec .act{margin-top:20px}.rec .act:disabled{opacity:.45}.rec .say{margin-top:12px;color:var(--soft)}.rec .say.bad{color:#c93a1a}.rec ul{list-style:none;margin:14px 0 0;padding:0}.rec li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)}.rec li span{color:var(--soft)}.rec li.ok span{color:var(--blue)}
.coach h4{margin:16px 0 2px;font-size:16px}.coach p{margin:0}.coach .small{margin-top:14px;color:var(--soft)}.rec .link{border:0;background:none;color:var(--blue);font:inherit;padding:12px 0;min-height:44px}`));

// ---------- 기기에 보관하는 기록. state: draft 적는 중, queued 보낼 것, sent 서버가 받음, done 끝
let log=get(KEY,[]);if(!Array.isArray(log))log=[];
const keep=()=>{// 다른 탭이 바꾼 것과 합친다. 아직 못 보낸 것은 지우지 않는다
 const mine=new Set(log.map(e=>e.id)),all=[...log,...get(KEY,[]).filter(e=>!mine.has(e.id))].sort((a,b)=>b.at-a.at);let n=0;log=all.filter(e=>['queued','sent'].includes(e.state)||n++<8);return put(KEY,log)};
const entry=(id,sport)=>{let e=log.find(e=>e.id===id);if(!e){e={id,sport,at:Date.now(),state:'draft',effort:null,feel:'',pain:'',next:''};log.unshift(e)}return e};
const boxes=new Set(),paint=id=>{for(const b of boxes)if(b.id===id)b.draw()};

async function call(method,path,body){const device=get(DEVICE,'');let r;
 try{r=await fetch(RECORD_API+path,{method,headers:{'content-type':'application/json',...(device&&path!=='/login'&&{authorization:'Bearer '+device})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(25000)})}catch{return{status:0,say:'인터넷이 안 되거나 서버가 답하지 않아.'}}
 const j=await r.json().catch(()=>({}));if(r.status===401&&j.login)localStorage.removeItem(DEVICE);return{...j,status:r.status}}

const busy=new Set();
async function send(e){if(busy.has(e.id)||!RECORD_API)return;busy.add(e.id);
 try{e.say='';if(!get(DEVICE,'')){e.need=true;return}
  if(e.state==='queued'){const r=await call('POST','/sessions',e.body);
   if(r.status===401){e.need=true;return}
   if(r.status===0||r.status>=500||r.status===429&&!r.job){e.say=`${r.say||'서버가 답하지 않아.'} 이 폰에 보관했고 페이지를 다시 열면 보낼게.`;return}
   if(!r.job){e.state='draft';e.say=r.say||'저장하지 못했어.';return}
   e.state='sent';e.job=r.job}
  for(let k=0;k<100&&e.state==='sent';k++){keep();paint(e.id);
   if(e.job.feedback)e.coach=e.job.feedback;if(e.job.noted||e.job.failed&&!waiting(e.job)){e.state='done';break}
   await new Promise(ok=>setTimeout(ok,k<20?1500:5000));const r=await call('GET','/sessions/'+e.id);if(r.job)e.job=r.job;else if(r.status===401){e.need=true;return}else if(r.status===404){e.state='queued';return}}
 }finally{busy.delete(e.id);keep();paint(e.id)}}
const waiting=j=>['github','notion','coach'].some(k=>j[k]==='wait');
const flush=()=>{for(const e of log)if(['queued','sent'].includes(e.state))send(e)};
addEventListener('online',flush);document.addEventListener('visibilitychange',()=>{if(!document.hidden)flush()});

function coachView(c){const d=E('div','coach');for(const [n,t] of c.parts)d.append(E('h4','',n),E('p','',t));if(c.loads?.length){d.append(E('h4','','다음 무게와 횟수'));for(const l of c.loads)d.append(E('p','',`${l.name}: ${l.next}. ${l.why}.`))}d.append(E('p','small','무게는 정해 둔 규칙으로 계산했고, 나머지는 Claude가 기록만 보고 쓴 의견이야.'));return d}

// 저장 상자. build()는 보낼 내용을 돌려준다. 보낸 뒤에 내용이 바뀌었는지도 이것으로 본다
function box(root,sport,seen=()=>{}){const b={id:null,draw(){}};boxes.add(b);let build,changed;
 b.open=(id,make,label,ready=()=>true)=>{b.id=id;build=make;const e=entry(id,sport);root.replaceChildren();root.hidden=!RECORD_API;if(!RECORD_API)return;
  const form=E('div'),ten=E('div','ten'),say=E('p','say'),state=E('div'),go=E('button','act','',()=>{e.body=structuredClone({id,sport,effort:e.effort,feel:e.feel,pain:e.pain,next:e.next,...build()});e.state='queued';e.at=Date.now();e.need=false;if(!keep())e.say='이 폰에 보관할 자리가 없어. 화면을 닫지 마.';b.draw();send(e)});
  form.append(E('h3','','얼마나 힘들었어? (10이 가장 힘듦)'),ten);for(let n=1;n<=10;n++){const x=E('button','',n,()=>{e.effort=e.effort===n?null:n;keep();press()});ten.append(x)}
  const press=()=>[...ten.children].forEach((x,k)=>x.setAttribute('aria-pressed',e.effort===k+1));press();
  for(const [k,n,tag,max] of [['feel','느낌','textarea',600],['pain','아픈 곳','input',300],['next','다음에 하고 싶은 것','input',400]]){const l=E('label','',n+' '),i=E(tag);l.append(E('small','','안 적어도 돼'),i);i.maxLength=max;i.value=e[k];i.oninput=()=>{e[k]=i.value;keep()};form.append(l)}
  go.setAttribute('aria-describedby','rec-say');say.id='rec-say';say.setAttribute('role','status');root.append(form,go,say,state);
  b.draw=()=>{const draft=e.state==='draft';form.hidden=!draft;go.hidden=!draft;go.textContent=label();go.disabled=!ready();say.textContent=e.say||'';say.className='say'+(draft&&e.say?' bad':'');state.replaceChildren();seen(draft);if(draft)return;
   if(e.need){state.append(login(()=>{e.need=false;b.draw();flush()}));return}
   const j=e.job||{},mark=(n,v)=>{const li=E('li',v==='done'?'ok':'',n);li.append(E('span','',{done:'저장했어',fail:'못 했어',wait:'하는 중'}[v]||'기다리는 중'));return li},u=E('ul');u.append(mark('저장소',j.github),mark('노션',j.notion),mark('코치 의견',j.coach==='done'?'done':j.coach));state.append(u);
   if(j.trouble&&!j.noted)state.append(E('p','say'+(j.failed?' bad':''),j.failed?`끝내지 못한 것이 있어(${j.trouble}). 다시 보내거나 위의 글을 복사해 듀엣에 붙여.`:`조금 늦어지고 있어(${j.trouble}). 알아서 다시 해 볼게.`));
   if(j.failed&&e.state==='done')state.append(E('button','act','다시 보내기',()=>{e.state='queued';b.draw();send(e)}));
   if(e.state==='queued'&&!busy.has(e.id))state.append(E('button','act','지금 다시 보내기',()=>send(e)));
   if(e.coach)state.append(coachView(e.coach));
   const now=JSON.stringify(build()),was=JSON.stringify(Object.fromEntries(Object.entries(e.body||{}).filter(([k])=>!['id','sport','effort','feel','pain','next'].includes(k))));if(e.body&&now!==was)state.append(E('p','say bad','저장한 뒤에 바뀐 것이 있어. 바뀐 내용은 저절로 고쳐지지 않으니 듀엣에 말해 줘.'));
   state.append(E('button','link','다른 기기 모두 끊기',async ev=>{const x=ev.target,r=await call('POST','/only-me',{});x.textContent=r.status===200?'이 기기만 남겼어':r.say||'지금은 안 돼'}))};
  b.draw()};
 return b}
function login(ok){const f=E('form'),u=E('input'),i=E('input'),l=E('label','','비밀번호'),s=E('p','say','이 기기에서는 한 번만 적으면 돼.'),go=E('button','act','등록하고 저장');u.hidden=true;u.autocomplete='username';u.value='운동 기록';i.type='password';i.autocomplete='current-password';i.required=true;l.append(i);s.setAttribute('role','status');f.append(u,l,go,s);
 f.onsubmit=async ev=>{ev.preventDefault();go.disabled=true;s.className='say';s.textContent='확인하는 중';const r=await call('POST','/login',{password:i.value});go.disabled=false;if(r.token){i.value='';if(!put(DEVICE,r.token)){s.textContent='이 브라우저에는 저장할 수 없어. 비공개 창이면 일반 창에서 열어 줘.';return}ok()}else{s.className='say bad';s.textContent=r.say||'지금은 안 돼. 조금 뒤 다시 해 줘.'}};return f}
// 개요에 지난 코치 의견을 접어서 보여 준다
function last(root,sport){const e=log.find(e=>e.sport===sport&&e.coach);root.replaceChildren();root.hidden=!e;if(!e)return;const d=E('details');d.append(E('summary','',`${+e.body.date.slice(5,7)}월 ${+e.body.date.slice(8)}일 코치 의견`),coachView(e.coach));root.append(d)}
if(RECORD_API)setTimeout(flush,0);
return{box,last,on:!!RECORD_API,state:id=>log.find(e=>e.id===id)?.state||'draft'}})();
