/* 렌더와 이벤트 */
/* ---------- 렌더 ---------- */
const view=document.getElementById('view'),tabs=document.getElementById('tabs');
/* 입력창 자동 확장: 내용 높이에 맞춤 (스크롤바 없음) */
const autosize=el=>{if(!el||el.tagName!=='TEXTAREA'||el.readOnly&&el.closest('#modal'))return;el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'};
const autosizeAll=root=>(root||document).querySelectorAll('textarea').forEach(autosize);
document.addEventListener('input',e=>{if(e.target.tagName==='TEXTAREA')autosize(e.target)});
window.addEventListener('resize',()=>autosizeAll());
/* 다듬기 제안: 과제 내용이 바뀌면 AI가 이 과제에 맞춰 다시 제안 (예시 모드는 규칙 기반) */
const tipSig=()=>A&&A.plan?JSON.stringify([A.plan.items.map(i=>[i.name,i.ai.level,(i.guide||[]).length]),A.plan.rubric.map(r=>[r.name,r.weight]),(A.refines||[]).length,(A.meta||{}).work]).length+':'+(A.refines||[]).length+':'+A.plan.rubric.map(r=>r.weight).join(','):'';
let tipQ=null;function queueTips(sig){if(!sample||tipQ===sig)return;tipQ=sig;const a=A;S.tipBusy=true;
  setTimeout(async()=>{let v=null;try{v=await ask('tips',pin(a,()=>P.tips()))}catch(e){}a.tips=((v&&v.tips)||[]).filter(x=>typeof x==='string'&&x.trim()).slice(0,5);a.tipsFor=sig;S.tipBusy=false;if(A===a&&S.pv==='make'&&S.ms===1)render()},0)}
/* 이전 화면: 화면이 바뀔 때마다 위치를 기록해 두고 '이전'에서 하나씩 되돌림 */
/* 근거로 이동할 때 천천히 내려가게 (기본 smooth는 너무 빠름) */
function slowScrollTo(y,ms){const y0=scrollY,d=Math.max(0,y)-y0,t0=performance.now();const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const step=t=>{const k=Math.min(1,(t-t0)/ms);scrollTo(0,y0+d*ease(k));if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
const NAV=[];let navBack=false;let AFTER_SELF=false,busyScrolled=null;
const navNow=()=>({h:location.hash||'#prof',cc:S.ccur,pv:S.pv,sv:S.sv,pc:S.pcur,sc:S.scur,ms:S.ms,evd:S.evd,pr:S.prof,me:S.me});
const navKey=n=>JSON.stringify(n);
function navRec(){const n=navNow(),k=navKey(n);if(navBack){navBack=false;return}if(NAV.length&&navKey(NAV[NAV.length-1])===k)return;NAV.push(n);if(NAV.length>40)NAV.shift()}
const canBack=()=>NAV.length>1;
function render(){
  const r=role(),f=sync();document.body.classList.toggle('student',r==='student');
  const cur=document.querySelector(`[data-role="${r}"][data-who="${r==='prof'?(S.prof||'A'):STUDENTS.indexOf(ME)}"]`);
  if(cur){document.getElementById('meName').textContent=cur.querySelector('b').textContent;document.getElementById('meSub').textContent=cur.querySelector('small').textContent.split(' · ')[0]}
  document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.mode===r));
  document.querySelectorAll('.me-menu [data-role]').forEach(x=>x.hidden=false);document.getElementById('meK').textContent='계정 전환';
  document.querySelectorAll('[data-role]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.role===r&&(r==='prof'?x.dataset.who===(S.prof||'A'):STUDENTS[+x.dataset.who]===ME)));
  let nav='',html='';
  if(r==='prof'){
    const pv=S.pv;
    nav=[['home','대시보드'],['integ','연동·확장']].map(([k,l])=>`<button role="tab" data-act="pv" data-v="${k}" aria-selected="${pv===k||(k==='home'&&pv==='course')}">${l}</button>`).join('');
    const atabs=A?`<div class="atabs" role="tablist">${[['make','과제 설계'],['eval','평가'],['report','결과지']].map(([k,l])=>`<button role="tab" data-act="pv" data-v="${k}" aria-selected="${pv===k}" ${k!=='make'&&!A.published?'disabled title="출제한 뒤 열립니다"':''}>${l}</button>`).join('')}</div>`:'';
    html=S.pv==='integ'?profIntegr():S.pv==='home'?profHome():S.pv==='course'?coursePage():S.pv==='courses'?courseList():!A?profPick(S.pv):crumb(f,'대시보드')+atabs+(typeof syncBanner==='function'?syncBanner(A):'')+(S.pv==='report'?profReport():S.pv==='eval'?profEval():profMake());
  }else{
    if(A&&!A.published)A=null;
    nav=`<button role="tab" data-act="sv" data-v="home" aria-selected="${S.sv==='home'}">대시보드</button>`;
    const atabsX=A?`<div class="atabs" role="tablist">${[['submit','제출'],['check','검수'],['result','결과']].map(([k,l])=>`<button role="tab" data-act="sv" data-v="${k}" aria-selected="${S.sv===k}" ${k==='result'&&!A.submitted?'disabled title="제출한 뒤 열립니다"':''}>${l}</button>`).join('')}</div>`:'';
    html=S.sv==='home'?stuHome():!A?stuPick(S.sv):crumb(f,'대시보드')+(A.submitted?stuResult():stuWrite()+(A.tests||S.busy==='self'?`<section id="checkres" style="margin-top:24px">${stuTest()}</section>`:''));
  }
  tabs.innerHTML=nav;tabs.style.display=nav?'':'none';view.innerHTML=html;save();navRec();{const rb=view.querySelector('.rubi-busy');if(rb&&S.busy&&busyScrolled!==S.busy){busyScrolled=S.busy;requestAnimationFrame(()=>{const t=view.querySelector('#prog')||rb;t.scrollIntoView({behavior:'smooth',block:'center'})})}else if(!S.busy)busyScrolled=null}
  if(AFTER_SELF&&!S.busy&&A&&A.tests){AFTER_SELF=false;setTimeout(()=>{const t=view.querySelector('#checkres');if(t)scrollTo({top:t.getBoundingClientRect().top+scrollY-76,behavior:'smooth'})},250)}requestAnimationFrame(()=>autosizeAll(view));
  view.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>autosizeAll(d)));
  const ob=document.getElementById('orig');if(ob&&ob.dataset.k){const sub=(ob.dataset.k==='me'?{doc:A.doc}:subs().find(x=>x.name===ob.dataset.k))||{};if(sub.doc)renderOriginal(sub.doc,ob)}
}
window.addEventListener('hashchange',render);
document.getElementById('reset').addEventListener('click',()=>openModal({title:'시연 데이터 초기화',ok:'초기화',danger:true,
  body:'<p>만든 과제, 제출물, 채점 결과를 모두 지우고 처음 시연 상태로 되돌립니다.</p>',
  onOk:()=>{for(const k of Object.keys(S))delete S[k];Object.assign(S,initial());for(const k of Object.keys(IMG))delete IMG[k];
    try{localStorage.removeItem(KEY)}catch(e){}finalizeSeed();render();toast('시연 데이터를 초기화했습니다.')}}));
const meBtn=document.getElementById('meBtn'),meMenu=document.getElementById('meMenu');
const setMenu=o=>{meMenu.hidden=!o;meBtn.setAttribute('aria-expanded',o)};
meBtn.addEventListener('click',e=>{e.stopPropagation();setMenu(meMenu.hidden)});
document.addEventListener('click',e=>{if(!meMenu.hidden&&!e.target.closest('.me'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!meMenu.hidden){setMenu(false);meBtn.focus()}});
document.querySelector('.brand').insertAdjacentHTML('afterbegin',rubi(46,'hi'));
document.querySelector('.rail .brand').title='대시보드로';document.querySelector('.rail .brand').setAttribute('role','link');document.querySelector('.rail .brand').addEventListener('click',()=>{if(role()==='prof')S.pv='home';else S.sv='home';S.evd=false;render();scrollTo(0,0)});
document.querySelectorAll('[data-mode]').forEach(x=>x.addEventListener('click',()=>{if(x.dataset.mode==='prof')S.pv='home';else S.sv='home';S.evd=false;location.hash=x.dataset.mode;render();scrollTo(0,0)}));
document.querySelectorAll('[data-role]').forEach(x=>x.addEventListener('click',()=>{setMenu(false);if(x.dataset.role==='prof'){S.prof=x.dataset.who;S.pv='home';S.evd=false}else{const n=STUDENTS[+x.dataset.who];if(S.me!==n){S.me=n;S.si=0}S.sv='home'}location.hash=x.dataset.role;render();scrollTo(0,0)}));
const err=m=>toast(m);
/* 다듬기 한 건 반영 (여러 건이면 차례대로) */
async function refineOnce(q){const v=sample?await askOr('refine',P.refine(q),false,null,()=>offlineRefine(q)):offlineRefine(q),np=v.plan||{};
  const p=A.plan;if(np.title)A.title=np.title;
  if(Array.isArray(np.items)&&np.items.length)p.items=np.items.map(i=>Object.assign({desc:'',format:'',kind:'글',limit:0},i,{guide:Array.isArray(i.guide)?i.guide:[]}));
  if(Array.isArray(np.rubric)&&np.rubric.length)p.rubric=np.rubric;if(np.policy)p.policy=Object.assign(p.policy,np.policy);if(np.brief)p.brief=np.brief;
  A.meta=A.meta||{};if(Array.isArray(np.goals)&&np.goals.length)A.meta.goals=np.goals;if(Array.isArray(np.tasks)&&np.tasks.length)A.meta.tasks=np.tasks;
  normPlan(p);syncBrief();A.elements=p.rubric.map(r=>r.name);const d=new Date();
  A.refines=(A.refines||[]).concat({q,changes:(v.changes||[]).length?v.changes:['요청대로 고침'],at:`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`});A.rq='';S.rqOpen=false}
/* 종합 검토: 누른 순서대로 하나씩 반영 (반영 중에도 더 누를 수 있음) */
async function tipLoop(){S.tipRun=true;S.busy='refine';render();let n=0;
  try{while(S.tipQ&&S.tipQ.length){const q=S.tipQ[0];S.applyQ=q;render();await refineOnce(q);S.tipQ.shift();S.tipDone.push(q);n++;save()}}
  catch(e){toast(e.message||'반영하지 못했습니다.');S.tipQ=[]}
  S.tipRun=false;S.busy='';S.applyQ=null;S.tipShown=null;S.tipDone=[];render();if(n)toast(`${n}개를 반영했습니다. 바뀐 점은 최근 반영에 있습니다.`)}
async function run(kind,fn){S.busy=kind;render();try{await fn();S.busy='';render();return true}catch(e){S.busy='';render();toast(e.message||'요청에 실패했습니다. 잠시 후 다시 시도해 주세요.');return false}}
const setPath=(o,p,v)=>{const ks=p.split('.');let x=o;ks.slice(0,-1).forEach(k=>{x[k]=x[k]||{};x=x[k]});x[ks.at(-1)]=v};
/* 배점 조정: k를 v로 바꾸고, 차이를 고정되지 않은 다른 요소에 비율대로 나눔 (5점 단위, 합계 100) */
/* 배점 슬라이더: 끌기 시작할 때의 배점을 기준으로 나머지를 비율대로 나눠 합계 100 유지 (1점 단위) */
let wBase=null;
function setW(k,v){const r=A.plan.rubric,n=r.length,base=wBase||r.map(x=>+x.weight||0);v=Math.max(1,Math.min(100-(n-1),Math.round(v)));
  const others=r.map((_,i)=>i).filter(i=>i!==k),left=100-v,tot=others.reduce((a,i)=>a+base[i],0)||others.length;
  const raw=others.map(i=>(base[i]||(tot===others.length?1:0))*left/tot),fl=raw.map(x=>Math.max(1,Math.floor(x)));
  let diff=left-fl.reduce((a,b)=>a+b,0);const ord=raw.map((x,j)=>[x-Math.floor(x),j]).sort((a,b)=>b[0]-a[0]);let t=0;
  while(diff!==0&&t<500){const j=ord[t%ord.length][1];if(diff>0){fl[j]++;diff--}else if(fl[j]>1){fl[j]--;diff++}t++}
  r[k].weight=v;others.forEach((i,j)=>r[i].weight=fl[j])}
const wUI=()=>{const r=A.plan.rubric,w=document.getElementById('wbarwrap');if(w)w.innerHTML=wbar(r);r.forEach((x,k)=>{const v=document.getElementById('wv'+k),s=document.querySelector(`[data-wr="${k}"]`);if(v)v.innerHTML=x.weight+'<small>점</small>';if(s){if(document.activeElement!==s)s.value=x.weight;s.style.background=wfill(x.weight,r.length,WCOL(k)).replace('background:','')}});const t=sumW(r),el=document.getElementById('sum');if(el){el.textContent=`합계 ${t}점`;el.className='wsum '+(t===100?'ok':'bad')}};
const sumUI=()=>{const sw=document.getElementById('stackwrap');if(sw)sw.innerHTML=stackBar(A.plan.rubric);const t=sumW(A.plan.rubric),el=document.getElementById('sum'),b=document.getElementById('sumbar');if(el){el.textContent=`${t} / 100`;el.style.color=t===100?'var(--teal)':'var(--red)'}if(b){b.style.width=Math.min(t,100)+'%';b.style.background=t===100?'var(--teal)':t>100?'var(--red)':'var(--amber)'}};
const briefUI=()=>{const el=document.getElementById('aibrief');if(el)el.textContent=aiBriefText()};
/* 대화 기록 파일: 이미지는 캡처로, 글·PDF·HTML은 읽어서 대화 기록에 붙임 */
async function addLogFiles(list){A.ailog=A.ailog||{log:'',link:'',shots:[]};const L=A.ailog;L.files=L.files||[];const imgs=list.filter(f=>/^image\//.test(f.type)),docs=list.filter(f=>!/^image\//.test(f.type));
  if(imgs.length)await addShots(imgs);
  for(const f of docs){try{let t='';if(/\.pdf$/i.test(f.name)){t=(await readDoc(f)).text}else{t=await f.text();if(/\.html?$/i.test(f.name)){const d=document.createElement('div');d.innerHTML=t.replace(/<(script|style)[\s\S]*?<\/\1>/gi,'');t=d.innerText}}
    t=t.trim();if(!t)continue;L.files.push({name:f.name,chars:t.length});L.log=(L.log?L.log+'\n\n':'')+`[${f.name}]\n`+t}catch(e){toast(`${f.name}을 읽지 못했습니다.`)}}
  spreadLog();A.tests=null;render();toast('대화 기록을 올렸습니다.')}
async function addShots(list){A.ailog=A.ailog||{log:'',link:'',shots:[]};const key='log:'+A.id+':'+ME;IMG[key]=IMG[key]||[];let n=0;
  for(const f of list){if(!/^image\//.test(f.type))continue;n++;A.ailog.shots.push(f.name);const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});IMG[key].push({name:f.name,url,blob:f})}
  spreadLog();A.tests=null;render();toast(`대화 캡처 ${n}장을 첨부했습니다.`)}
/* 보고서 파일을 읽어 목차별로 나눠 답안으로 씀 */
async function upDoc(file){S.busy='doc';render();
  try{const d=await readDoc(file);BLOBS[file.name]=file;const sp=splitDoc(d.text,A.plan.items),now=new Date();
    A.doc=Object.assign(d,{at:`${now.getMonth()+1}/${now.getDate()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`});
    let sp2=sp;if(sample&&sp.found.some(x=>!x)){try{const heads=headLines(d.text).slice(0,80),v=await ask('secmap',P.secmap(A.plan.items,heads));const h={};Object.entries((v&&v.map)||{}).forEach(([k,i])=>{if(!sp.found[+k]&&+i>=0&&heads.some(x=>x.i===+i))h[k]=+i});if(Object.keys(h).length){A.doc.hint=h;sp2=splitDoc(d.text,A.plan.items,h)}}catch(e){}}
    A.answers=sp2.parts;if(A.ailog&&String(A.ailog.log||'').trim())spreadLog();A.tests=null;S.busy='';render();
    const f=sp2.found.filter(Boolean).length;toast(f===A.plan.items.length?`목차 ${f}개를 모두 찾았습니다.`:`목차 ${A.plan.items.length}개 중 ${f}개를 찾았습니다. 못 찾은 장을 확인해 주세요.`)}
  catch(e){S.busy='';render();toast(e.message||'파일을 읽지 못했습니다.')}}
const logShots=()=>(IMG['log:'+A.id+':'+ME]||[]).map(x=>x.blob);
const pin=(a,fn)=>{const keep=A;A=a;try{return fn()}finally{A=keep}};
const resetWork=()=>Object.assign(A,{published:false,tests:null,submitted:false,grades:{},scores:{},done:{},sel:null,others:[]});
/* 시드에서 '채점 확정'으로 둔 제출물은 모든 스크립트가 로드된 뒤 예시 모드 채점으로 채움 */
function finalizeSeed(){const keep=A;for(const c of S.courses)for(const a of c.items){if(!a.pendingGrade||!a.pendingGrade.length){delete a.pendingGrade;continue}A=a;
  for(const n of a.pendingGrade){const sub=subs().find(x=>x.name===n);if(!sub)continue;const D=demoOf(),g=(n===ME&&D&&D.grade)?clone(D.grade):offlineGrade(sub,simOf(sub));
    a.grades[n]=g;a.scores[n]=g.items.map((i,k)=>Math.min(+i.score||0,(a.plan.rubric[k]||{}).weight??100));a.done[n]=true;a.fb=a.fb||{};a.fb[n]=g.overall}
  delete a.pendingGrade}A=keep}

async function pdfText(file){
  if(!window.pdfjsLib){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}
  const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;let out='';
  for(let i=1;i<=Math.min(pdf.numPages,40);i++){const c=await (await pdf.getPage(i)).getTextContent();out+=c.items.map(x=>x.str).join(' ')+'\n'}
  return out.trim();
}
async function addFiles(list){
  A.mats=A.mats||[];S.busy='file';render();const bad=[];
  for(const f of list){try{const text=/\.csv$/i.test(f.name)?await f.text():(await readDoc(f)).text;
    if(text.trim())A.mats.push({name:f.name,text:text.trim()});else bad.push(f.name)}catch(e){bad.push(`${f.name}(${e.message||'읽기 실패'})`)}}
  S.busy='';render();toast(bad.length?`${bad.join(', ')}`:`자료 ${list.length-bad.length}개를 추가했습니다.`);assist();
}
async function attach(k,list){const cur=attOf(k);const key=A.id+':'+k;IMG[key]=IMG[key]||[];
  for(const f of list){cur.push(f.name);if(/^image\//.test(f.type)){const url=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(f)});IMG[key].push({name:f.name,url,blob:f})}}
  A.tests=null;render();toast(`파일 ${list.length}개를 첨부했습니다.`)}
view.addEventListener('pointerdown',e=>{const h=e.target.closest('.whandle');if(!h)return;e.preventDefault();const bar=document.getElementById('wbar'),i=+h.dataset.h,r=A.plan.rubric;
  const before=r.slice(0,i).reduce((a,x)=>a+(+x.weight||0),0),pair=(+r[i].weight||0)+(+r[i+1].weight||0);document.body.classList.add('dragging');
  const move=ev=>{const b=bar.getBoundingClientRect(),pct=(ev.clientX-b.left)/b.width*sumW(r);let a=Math.round((pct-before)/5)*5;a=Math.max(5,Math.min(pair-5,a));if(a!==r[i].weight){r[i].weight=a;r[i+1].weight=pair-a;wUI()}};
  const up=()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up);document.body.classList.remove('dragging');save()};
  document.addEventListener('pointermove',move);document.addEventListener('pointerup',up)});
view.addEventListener('keydown',e=>{const h=e.target.closest('.whandle');if(!h||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const i=+h.dataset.h,r=A.plan.rubric,d=e.key==='ArrowRight'?5:-5;
  if(r[i].weight+d<5||r[i+1].weight-d<5)return;r[i].weight+=d;r[i+1].weight-=d;wUI();save();document.querySelector(`.whandle[data-h="${i}"]`)?.focus()});
view.addEventListener('dragover',e=>{const d=e.target.closest('.drop');if(d){e.preventDefault();d.classList.add('over')}});
view.addEventListener('dragleave',e=>{const d=e.target.closest('.drop');if(d)d.classList.remove('over')});
view.addEventListener('drop',e=>{const d=e.target.closest('.drop');if(!d)return;e.preventDefault();d.classList.remove('over');const fs=[...e.dataTransfer.files];if(!fs.length)return;if(d.id==='logdrop'){addLogFiles(fs);return}if(d.classList.contains('updrop')){if(!d.classList.contains('dis')&&role()==='student')upDoc(fs[0]);return}const af=d.querySelector('[data-af]');if(af)attach(+af.dataset.af,fs);else if(role()==='prof')addFiles(fs)});
/* 미리보기 직접 편집 저장 */
function saveEd(el){const path=el.dataset.ed,v=el.innerText.replace(/\u00a0/g,' ').trim(),p=A&&A.plan;if(!p)return;
  if(path==='title'){if(v)A.title=v}
  else if(path==='ov'){const b=p.brief||'',m=b.match(/\[과제 개요\]\n[\s\S]*?(\n\n\[|$)/);p.brief=m?b.replace(/(\[과제 개요\]\n)[\s\S]*?(\n\n\[|$)/,(x,h,t)=>h+v+t):`[과제 개요]\n${v}\n\n`+b}
  else if(path.startsWith('r:')){const [,k,f,j]=path.split(':'),r=p.rubric[+k];if(!r)return;
    if(f==='c'){r.checks=r.checks||[];if(v)r.checks[+j]=v;else{r.checks.splice(+j,1);render()}}else if(f==='name'){if(v)r.name=v}else r[f]=v}
  else{const [,k,f,j]=path.split(':'),it=p.items[+k];if(!it)return;
    if(f==='g'){if(v)it.guide[+j]=v;else{it.guide.splice(+j,1);render()}}
    else if(f==='name'){const old=it.name;if(v&&v!==old){it.name=v;p.rubric.forEach(r=>{if(Array.isArray(r.items))r.items=r.items.map(x=>x===old?v:x)});if(it.ai.ruleAuto)it.ai.rule=autoRule(it)}}
    else it[f]=v}
  syncBrief();save()}
view.addEventListener('focusout',e=>{const el=e.target.closest&&e.target.closest('[data-ed]');if(el)saveEd(el)});
view.addEventListener('keydown',e=>{const el=e.target.closest&&e.target.closest('[data-ed]');if(!el||e.key!=='Enter'||e.shiftKey||el.dataset.ed==='ov')return;e.preventDefault();
  const mc=el.dataset.ed.match(/^r:(\d+):c:(\d+)$/);if(mc){saveEd(el);const r=A.plan.rubric[+mc[1]],j=+mc[2]+1;r.checks.splice(j,0,'');render();setTimeout(()=>document.querySelector(`[data-ed="r:${mc[1]}:c:${j}"]`)?.focus(),0);return}
  const m=el.dataset.ed.match(/^it:(\d+):g:(\d+)$/);if(m){saveEd(el);const it=A.plan.items[+m[1]],j=+m[2]+1;it.guide.splice(j,0,'');render();setTimeout(()=>document.querySelector(`[data-ed="it:${m[1]}:g:${j}"]`)?.focus(),0)}else el.blur()});
view.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.kind!==undefined){const it=A.plan.items[+t.dataset.kind];it.kind=t.value;if(!['글','코드'].includes(it.kind))it.limit=0;syncBrief();save();return}
  if(t.dataset.wr!==undefined){wBase=null;syncBrief();save();return}
  if(t.dataset.pick){ACT.pickHead(t);render();return}
  if(t.id==='qx'){S.qx=t.checked;save();render();return}
  if(t.id==='srt'){S.srt=t.value;render();return}
  if(t.id==='evsel'){A.sel=t.value;render();return}
  if(t.dataset.ck!==undefined){const [k,j]=t.dataset.ck.split(':').map(Number),m=(A.cks=A.cks||{})[A.sel]=(A.cks[A.sel]||{});(m[k]=m[k]||[])[j]=t.checked;save();return}
  if(t.id==='docfile'&&t.files.length){upDoc(t.files[0]);return}
  if(t.id==='logshot'&&t.files.length){addLogFiles([...t.files]);return}
  if(t.id==='files'&&t.files.length){addFiles([...t.files]);return}
  if(t.dataset.af!==undefined&&t.files.length){attach(+t.dataset.af,[...t.files]);return}
  if(t.id==='addPreset'&&t.value!==''){A.plan.rubric.push(clone(presetList()[+t.value]));render();return}
  if(t.dataset.gc!==undefined){gc(+t.dataset.gc)[+t.dataset.i]=t.checked;save();render();return}
  if(t.dataset.dshot!==undefined&&t.files.length){addShots(+t.dataset.dshot,[...t.files]);return}
  if(t.dataset.pol!==undefined&&t.type!=='text'){A.plan.policy[t.dataset.pol]=t.type==='checkbox'?t.checked:t.value;syncBrief();save();render();return}
  if(t.tagName==='SELECT'&&t.dataset.bind){setPath(A,t.dataset.bind,t.value);save()}
});
const stamp=()=>{const d=new Date();S.savedAt=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;const el=document.getElementById('saved');if(el)el.textContent=`자동 저장됨 · ${S.savedAt}`};
/* 과제 요청 입력 도우미: 멈추면 이어 쓰기 예측, 짧으면 요청 예시 자동 표시 */
let assistT=null,assistN=0;
function assist(){clearTimeout(assistT);const n=++assistN;assistT=setTimeout(async()=>{if(!A||S.pv!=='make'||S.ms!==0)return;const t=A.req||'';
  let next='';try{next=sample&&t.trim().length>=4?((await askOr('complete',P.complete(t),false,null,()=>({next:offlineComplete(t)}))).next||''):offlineComplete(t)}catch(e){next=offlineComplete(t)}
  if(n!==assistN)return;A.ghost=next.trim()?((/^[,.\s]/.test(next)?'':' ')+next).replace(/\s+$/,''):'';const g=document.getElementById('ghost');if(g)g.innerHTML=A.ghost?`<span>${esc(A.ghost)}</span><kbd>Tab</kbd> 넣기`:'';
  if(t.trim().length<25&&((A.mats||[]).length||t.trim())&&!(A.sugs||[]).length&&!S.busy){const v=sample?await askOr('suggest',P.suggest(),false,null,offlineSuggest).catch(()=>offlineSuggest()):offlineSuggest();if(n!==assistN)return;A.sugs=(v.drafts||[]).slice(0,3);A.sugsOff=!!v.offline;
    const box=document.getElementById('reqbox'),pos=box?box.selectionStart:0;render();const nb=document.getElementById('reqbox');if(nb){nb.focus();nb.setSelectionRange(pos,pos)}}},700)}
view.addEventListener('keydown',e=>{if(e.target.id==='reqbox'&&e.key==='Tab'&&A&&A.ghost){e.preventDefault();A.req=(A.req||'')+A.ghost;e.target.value=A.req;A.ghost='';const g=document.getElementById('ghost');if(g)g.innerHTML='';save();assist()}});
view.addEventListener('paste',e=>{const ld=e.target.closest&&e.target.closest('#logdrop');if(ld){e.preventDefault();const cd=e.clipboardData,fs=[...(cd.files||[])];if(fs.length){addLogFiles(fs);return}const t=(cd.getData('text')||'').trim();if(!t)return;A.ailog=A.ailog||{log:'',link:'',shots:[]};if(/^https:\/\/\S+$/.test(t))A.ailog.link=t;else A.ailog.log=(A.ailog.log?A.ailog.log+'\n\n':'')+t;spreadLog();A.tests=null;render();toast(/^https:/.test(t)?'공유 링크를 넣었습니다.':'대화를 붙여 넣었습니다.');return}
  if(e.target.id!=='reqbox')return;const t=(e.clipboardData||window.clipboardData).getData('text');if(t&&t.length>400){e.preventDefault();A.mats=A.mats||[];A.mats.push({name:`붙여넣은 자료 ${A.mats.length+1}`,text:t.trim()});render();toast('긴 글은 자료로 첨부했습니다.');assist()}});
view.addEventListener('input',e=>{const t=e.target;if(!A)return;
  if(t.id==='reqbox'){A.ghost='';const g=document.getElementById('ghost');if(g)g.innerHTML='';assist()}
  if(t.dataset.bind&&t.tagName!=='SELECT')setPath(A,t.dataset.bind,t.value);
  if(t.dataset.pol!==undefined&&t.type==='text'){A.plan.policy[t.dataset.pol]=t.value;syncBrief();briefUI()}
  if(t.dataset.item!==undefined){const it=A.plan.items[+t.dataset.item];if(t.dataset.f==='rule'){it.ai.rule=t.value;it.ai.ruleAuto=false;syncBrief();briefUI()}else if(t.dataset.f==='limit')it.limit=Math.max(0,parseInt(t.value)||0);else it[t.dataset.f]=t.value}
  if(t.dataset.fb!==undefined){A.fb=A.fb||{};A.fb[t.dataset.fb]=t.value}
  if(t.dataset.goal!==undefined){goals(t.dataset.goal)[+t.dataset.i]=t.value}
  if(t.dataset.guide!==undefined)A.plan.items[+t.dataset.guide].guide=t.value.split('\n').map(x=>x.trim()).filter(Boolean);
  if(t.dataset.rn!==undefined)A.plan.rubric[+t.dataset.rn].name=t.value;
  if(t.dataset.rd!==undefined)A.plan.rubric[+t.dataset.rd][t.dataset.f]=t.value;
  if(t.dataset.w!==undefined){A.plan.rubric[+t.dataset.w].weight=Math.max(0,parseInt(t.value)||0);sumUI()}
  if(t.dataset.wr!==undefined){if(!wBase)wBase=A.plan.rubric.map(x=>+x.weight||0);setW(+t.dataset.wr,+t.value);wUI();return}
  if(t.dataset.lv!==undefined){const [k,j]=t.dataset.lv.split(':').map(Number),R=A.plan.rubric[k];R.lv=lvTexts(R).slice();R.lv[j]=t.value;R.high=R.lv[0];R.mid=R.lv[2];R.low=R.lv[3]}
  if(t.dataset.ckl!==undefined)A.plan.rubric[+t.dataset.ckl].checks=t.value.split('\n').map(x=>x.trim()).filter(Boolean);
  if(t.dataset.a!==undefined){A.answers[+t.dataset.a]=t.value;A.tests=null;stamp();const c=document.getElementById('cnt');if(c){const l=+c.dataset.lim||0;c.textContent=t.value.length.toLocaleString()+(l?` / ${l.toLocaleString()}`:'')+'자';c.classList.toggle('over',!!l&&t.value.length>l)}}
  if(t.dataset.alog!==undefined){A.ailog=A.ailog||{log:'',link:'',shots:[]};A.ailog[t.dataset.alog]=t.value;spreadLog();A.tests=null;stamp();const ds=document.getElementById('dstat');if(ds)ds.innerHTML=logHint(POL())}
  for(const [attr,f] of [['n','note'],['dlog','log'],['dlink','link']])if(t.dataset[attr]!==undefined){const k=+t.dataset[attr];A.decl[k]=Object.assign(normDecl(A.decl[k]),{[f]:t.value});A.tests=null;stamp();const ds=document.getElementById('dstat');if(ds)ds.innerHTML=declHint(A.plan.items[k],A.decl[k])}
  if(t.dataset.k!==undefined){const a=A.scores[A.sel]||[];a[+t.dataset.k]=t.value;A.scores[A.sel]=a;if(A.done)delete A.done[A.sel];const el=document.getElementById('total');if(el)el.textContent=a.reduce((x,y)=>x+(+y||0),0);const sb=document.getElementById('sbars');if(sb)sb.innerHTML=scoreBars(A.plan.rubric,a);
    const R=A.plan.rubric[+t.dataset.k],w=+(R&&R.weight)||100,L=lvOf(+t.value||0,w),sec=t.closest('.rgrade');if(sec){sec.querySelectorAll('.lvsel button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===L)));const T=lvTexts(R),d=sec.querySelector('.lvdesc');if(d&&T[L])d.textContent=T[L]}}
  save();
});
const ACT={
 home(){if(role()==='prof')S.pv='home';else S.sv='home'},
 back(){if(!canBack())return ACT.home();NAV.pop();const n=NAV[NAV.length-1];navBack=true;if(location.hash!==n.h)history.replaceState(null,'',n.h);Object.assign(S,{ccur:n.cc,pv:n.pv,sv:n.sv,pcur:n.pc,scur:n.sc,ms:n.ms,evd:n.evd,prof:n.pr,me:n.me});scrollTo(0,0)},
 pv(b){S.pv=b.dataset.v},sv(b){S.sv=b.dataset.v},ms(b){S.ms=Math.max(0,Math.min(2,+b.dataset.i));scrollTo(0,0)},
 newCourse(){const P_=PROFS[S.prof||'A']||{};openModal({title:'새 과목',ok:'만들기',body:`<label for="m-n">과목명</label><input class="t" id="m-n" placeholder="예: 네트워크 보안"><p class="note" style="margin:6px 0 0">학과(${esc(P_.dept||'')})와 학기(2026-2학기)는 자동으로 들어갑니다.</p>`,
   onOk:m=>{const n=val(m,'m-n').trim();if(!n){m.querySelector('#m-n').focus();return false}S.courses.push({id:nid(),prof:S.prof||'A',name:n,term:'2026-2학기',major:P_.dept||'',items:[]});render();toast('과목을 만들었습니다.')}})},
 editCourse(b){const c=course(b.dataset.c);openModal({title:'과목 이름 바꾸기',ok:'저장',body:`<label for="m-n">과목명</label><input class="t" id="m-n" value="${esc(c.name)}">`,
   onOk:m=>{c.name=val(m,'m-n')||c.name;render()}})},
 delCourse(b){const c=course(b.dataset.c);openModal({title:'과목 삭제',ok:'삭제',danger:true,body:`<p><b>${esc(c.name)}</b>과 과제 ${c.items.length}개, 제출물이 모두 삭제됩니다.</p>`,onOk:()=>{S.courses=S.courses.filter(x=>x!==c);render();toast('과목을 삭제했습니다.')}})},
 newAsg(b){const c=course(b.dataset.c);const a=mk('custom','');a.req='';if(c.major)a.major=c.major;c.items.push(a);S.pcur=a.id;S.pv='make';S.ms=0;render();setTimeout(()=>document.querySelector('[data-bind=req]')?.focus(),30);return false},
 openAsg(b){S.pcur=b.dataset.a;const a=findA(S.pcur).a;S.pv=a.published?'eval':'make';S.ms=a.plan?1:0;if(!a.plan&&!a.published)setTimeout(assist,0)},
 dupAsg(b){const f=findA(b.dataset.a);const a=Object.assign(clone(f.a),{id:nid(),title:(f.a.title||'새 과제')+' (복사본)'});Object.assign(a,{published:false,tests:null,submitted:false,grades:{},scores:{},done:{},sel:null,others:[]});f.c.items.push(a);toast('과제를 복제했습니다.')},
 delAsg(b){const f=findA(b.dataset.a);openModal({title:'과제 삭제',ok:'삭제',danger:true,body:`<p><b>${esc(f.a.title||'새 과제')}</b>과 제출물이 모두 삭제됩니다.</p>`,onOk:()=>{f.c.items=f.c.items.filter(x=>x!==f.a);if(S.pcur===f.a.id)S.pcur=null;if(S.scur===f.a.id)S.scur=null;render();toast('과제를 삭제했습니다.')}})},
 setDue(b){A.meta=A.meta||{};A.meta.due=b.dataset.v;S.calM=b.dataset.v.slice(0,7);syncBrief()},
 calMove(b){const cur=S.calM?new Date(S.calM+'-01'):(A.meta&&A.meta.due?new Date(A.meta.due):new Date());cur.setDate(1);cur.setMonth(cur.getMonth()+(+b.dataset.v));S.calM=`${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}`},
 work(b){A.meta=A.meta||{};A.meta.work=b.dataset.v},
 addGoal(b){goals(b.dataset.k).push(b.dataset.v||'');setTimeout(()=>{const l=[...document.querySelectorAll(`[data-goal="${b.dataset.k}"]`)].at(-1);if(l){l.focus();const p=l.value.indexOf('~');if(p>=0)l.setSelectionRange(p,p+1)}},0)},
 rmGoal(b){goals(b.dataset.k).splice(+b.dataset.i,1)},
 hint(b){A.extra=(A.extra&&A.extra.trim()?A.extra.trim()+'\n':'')+b.dataset.v},
 rmMat(b){A.mats.splice(+b.dataset.i,1)},
 plan(b0){const toIdeas=b0!==true&&(A.req||'').trim().length<25&&!Object.keys(DEMO).some(k=>(DEMO[k].req||'').trim()===(A.req||'').trim());
   if(A.plan&&!toIdeas&&b0!=='ok'&&b0!=='okIdea'){const ideas=b0===true;openModal({title:'과제를 새로 만들까요?',ok:'새로 만들기',body:`<p>다시 만들면 <b>검토·출제</b>에서 고친 내용이 모두 새 내용으로 바뀝니다.</p><ul class="note" style="margin:6px 0 0;padding-left:18px"><li>목차·작성 가이드, AI 규정, 평가 기준과 배점</li><li>다듬기 기록, 출제 정보와 안내문</li>${A.published?'<li style="color:var(--red)">이미 출제한 과제라 학생 제출물과 채점 결과도 초기화됩니다</li>':''}</ul>`,onOk:()=>{ACT.plan(ideas?'okIdea':'ok')}});return false}
   if(b0==='okIdea')b0=true;else if(b0==='ok')b0=undefined;
   S.pstep=0;clearInterval(window.__pg);window.__pg=setInterval(()=>{if(S.busy!=='plan'){clearInterval(window.__pg);return}S.pstep=Math.min(4,S.pstep+1);document.querySelectorAll('#prog li').forEach((li,i)=>{li.className=i<S.pstep?'done':i===S.pstep?'now':''})},900);
   if(!A.req.trim()&&!(A.mats||[]).length){toast('강의 자료를 올리거나 하고 싶은 것을 적어 주세요.');document.querySelector('[data-bind=req]')?.focus();return false}
   const dk0=Object.keys(DEMO).find(k=>(DEMO[k].req||'').trim()===A.req.trim());if(!dk0&&A.req.trim().length<25&&b0!==true){clearInterval(window.__pg);return ACT.ideas()}
   const dk=Object.keys(DEMO).find(k=>(DEMO[k].req||'').trim()===A.req.trim());const ok=!!dk;A.demo=dk||null;if(dk)A.type=DEMO[dk].type;
   run('plan',async()=>{const v=await askOr('plan',P.plan(),ok,null,offlinePlan);
     if(v.type&&TYPES[v.type])A.type=v.type;else if(!dk)A.type='custom';
     if(!A.title||!A.title.trim())A.title=v.title||'새 과제';
     v.elements=Array.isArray(v.elements)?v.elements:[];v.elements.forEach(x=>x.mode=x.status==='개방형'?'open':'spec');
     v.items=(v.items||[]).map(i=>Object.assign({desc:'',format:'',kind:'글',limit:0},i,{guide:Array.isArray(i.guide)?i.guide:[]}));
     v.rubric=v.rubric||[];A.plan=normPlan(v);{const c=courseOf(A),cp=c&&c.cplan;if(cp){const ids=(cp.outcomes||[]).map(o=>o.id),w=A.week&&(cp.weeks||[]).find(x=>x.w===A.week);A.plan.rubric.forEach(r=>{if(!ids.includes(r.clo))r.clo=guessClo(r.name+' '+(r.desc||''),w&&w.clo)});A.cver=cver(c);A.sver=sver(c)}}syncBrief();if(v.rubric.length)A.elements=v.rubric.map(r=>r.name);
     A.meta=A.meta||{};if(Array.isArray(v.goals)&&v.goals.length&&!goals('goals').some(x=>x.trim()))A.meta.goals=v.goals;if(Array.isArray(v.tasks)&&v.tasks.length&&!goals('tasks').some(x=>x.trim()))A.meta.tasks=v.tasks;
     resetWork();S.ms=1;S.mtab='pv';A.ideas=null;A.refines=[]}).then(r=>r&&!A.plan.offline&&toast(`${TYPES[A.type].label}로 분류해 과제를 만들었습니다. 내용을 검토해 주세요.`));return false},
 ideas(){if(!A.req.trim()&&!(A.mats||[]).length){toast('과목 자료를 올리거나 하고 싶은 것을 한 줄이라도 적어 주세요.');return false}
   run('ideas',async()=>{const v=sample?await askOr('ideas',P.ideas(),false,null,offlineIdeas):offlineIdeas();A.ideas=(v.ideas||[]).slice(0,3)});return false},
 pickIdea(b){const x=A.ideas[+b.dataset.i];A.req=`${x.title}\n${x.summary}\n제출물: ${x.deliverable}`;if(!A.title)A.title=x.title;return ACT.plan(true)},
 suggest(){run('suggest',async()=>{const v=sample?await askOr('suggest',P.suggest(),false,null,offlineSuggest):offlineSuggest();A.sugs=(v.drafts||[]).slice(0,3);A.sugsOff=!!v.offline});return false},
 useSug(b){const x=A.sugs[+b.dataset.i];A.req=x.text;A.sugs=null;A.ghost='';setTimeout(()=>document.querySelector('[data-bind=req]')?.focus(),0)},
 rqHint(b){return ACT.tipGo(b)},mtab(b){S.mtab=b.dataset.v},goTab(b){S.ms=1;S.mtab=b.dataset.v},
 refine(){const q=(A.rq||'').trim();if(!q){toast('다듬을 부분을 적어 주세요.');return false}
   run('refine',()=>refineOnce(q)).then(r=>{S.applyQ=null;if(r)toast('과제를 다듬었습니다. 바뀐 점은 다듬기 기록에 있습니다.')});return false},
 logReq(){const P_=A.plan.policy=A.plan.policy||defPolicy();P_.log=P_.log==='필수'?'선택':'필수';syncBrief();save();toast(P_.log==='필수'?'AI 대화 기록을 필수로 받습니다.':'AI를 쓴 경우에만 대화 기록을 받습니다.')},
 fixCheck(b){const i=+b.dataset.i,c=pubChecks()[i];if(!c||!c.fix)return false;S.fixI=i;
   run('fix',async()=>{for(const q of c.fix){if(q==='__brief'){syncBrief();continue}if(q==='__link'){A.plan.items.filter(i=>!linkedRubric(i).length).forEach(it=>{const R=A.plan.rubric;const best=R.reduce((b,r)=>{const sc=(r.checks||[]).length+(kwOf(r.name+' '+r.desc).size);return linkScore(it,r)>linkScore(it,b)?r:b},R[R.length-1]);best.items=(best.items||[]).concat(it.name)});continue}await refineOnce(q)}}).then(r=>{S.fixI=null;if(r)toast('고쳤습니다. 바뀐 내용은 과제 설계에서 볼 수 있습니다.')});return false},
 tipGo(b){const q=b.dataset.v;S.tipQ=S.tipQ||[];S.tipDone=S.tipDone||[];if(S.tipQ.includes(q)||S.tipDone.includes(q))return false;if(!S.tipShown)S.tipShown=b.dataset.list?JSON.parse(b.dataset.list):null;S.tipQ.push(q);if(!S.tipRun)tipLoop();else render();return false},
 example(b){const k=b.dataset.t;A.req=DEMO[k].req;A.mats=clone(DEMO[k].mats||[]);A.demo=k},
 emode(b){A.plan.elements[+b.dataset.i].mode=b.dataset.v},
 jump(b){setTimeout(()=>document.getElementById('item-'+b.dataset.i)?.scrollIntoView({behavior:'smooth',block:'center'}),0);return false},
 lv(b){const it=A.plan.items[+b.dataset.i],a=it.ai;a.level=b.dataset.v;a.acts=LEVEL_ACTS[a.level].slice();if(a.ruleAuto||!a.rule.trim()){a.rule=autoRule(it);a.ruleAuto=true}syncBrief()},
 actTog(b){const a=A.plan.items[+b.dataset.i].ai,id=b.dataset.v;a.acts=a.acts.includes(id)?a.acts.filter(x=>x!==id):ACTS.map(x=>x.id).filter(x=>x===id||a.acts.includes(x));
   if(!a.acts.length)a.level='금지';else if(a.level==='금지')a.level='조건부 허용';const it=A.plan.items[+b.dataset.i];if(a.ruleAuto||!a.rule.trim()){a.rule=autoRule(it);a.ruleAuto=true}syncBrief()},
 aiFit(){run('aifit',async()=>{const v=sample?await askOr('aifit',P.aifit(),false,null,offlineAIFit):offlineAIFit();const L=v.items||[];
   A.plan.items.forEach((it,k)=>{const x=L[k];if(!x)return;const toId=a=>{a=String(a||'').trim();if(ACT_BY[a])return a;const f=ACTS.find(z=>z.label===a||a.includes(z.label)||z.label.includes(a));return f&&f.id};let acts=[...new Set((x.acts||[]).map(toId).filter(Boolean))];
     const lv=LEVELS.find(l=>String(x.level||'').replace(/\s/g,'')===l.replace(/\s/g,''))||(acts.length?'조건부 허용':'금지');if(lv!=='금지'&&!acts.length)acts=LEVEL_ACTS[lv].slice();it.ai.level=lv;it.ai.acts=lv==='금지'?[]:acts;
     if(x.rule&&String(x.rule).trim()){it.ai.rule=String(x.rule);it.ai.ruleAuto=false}else{it.ai.rule=autoRule(it);it.ai.ruleAuto=true}it.ai.why=x.why?String(x.why):''});
   A.aiFitAt=Date.now();syncBrief();toast('장마다 AI 사용 범위를 맞췄습니다. 표에서 바로 고칠 수 있습니다.')});return false},
 aiAll(b){const l=b.dataset.v;A.plan.items.forEach(it=>{it.ai.level=l;it.ai.acts=LEVEL_ACTS[l].slice();if(it.ai.ruleAuto||!it.ai.rule.trim()){it.ai.rule=autoRule(it);it.ai.ruleAuto=true}});syncBrief()},
 aiPreset(b){const pr=POLICY_PRESETS.find(x=>x.id===b.dataset.v);A.plan.items.forEach(it=>{it.ai.level=pr.level;it.ai.acts=LEVEL_ACTS[pr.level].slice();if(it.ai.ruleAuto||!it.ai.rule.trim()){it.ai.rule=autoRule(it);it.ai.ruleAuto=true}});syncBrief();toast(`모든 항목을 "${pr.label}"으로 바꿨습니다. 직접 해야 하는 항목은 표에서 따로 막아 주세요.`)},
 pol(b){A.plan.policy[b.dataset.k]=b.dataset.v;syncBrief()},
 rmShot(b){const L=A.ailog,n=L.shots[+b.dataset.j],key='log:'+A.id+':'+ME;L.shots.splice(+b.dataset.j,1);if(IMG[key])IMG[key]=IMG[key].filter(x=>x.name!==n);spreadLog();A.tests=null},
 kind(b){const it=A.plan.items[+b.dataset.i];it.kind=b.dataset.v;if(!['글','코드'].includes(it.kind))it.limit=0},
 rmFile(b){const k=+b.dataset.i,j=+b.dataset.j,cur=attOf(k),n=cur[j];cur.splice(j,1);const key=A.id+':'+k;if(IMG[key])IMG[key]=IMG[key].filter(x=>x.name!==n);A.tests=null},
 preview(b){const k=+b.dataset.i,it=A.plan.items[k];openModal({title:'학생에게 보이는 양식',ok:'닫기',body:`<div class="pv"><b>${k+1}. ${esc(it.name)}</b><p class="note" style="margin:2px 0 8px">${esc(it.desc)} · ${esc(it.format)}</p>
   ${(it.guide||[]).length?`<ul class="guide">${it.guide.map(g=>`<li>${esc(g)}</li>`).join('')}</ul>`:''}${aiRuleBox(it)}</div>`,onOk:()=>{}});modal.querySelector('.mbox').classList.add('wide');const c=modal.querySelector('.mfoot .btn.ghost');if(c)c.remove();return false},
 addGuide(b){const it=A.plan.items[+b.dataset.i];it.guide=it.guide||[];it.guide.push('');const k=+b.dataset.i,j=it.guide.length-1;render();setTimeout(()=>{const el=document.querySelector(`[data-ed="it:${k}:g:${j}"]`);if(el)el.focus()},0);return false},
 addItem(){const it={name:'새 장',desc:'',format:'',kind:'글',guide:[],ai:normAI({level:'조건부 허용'})};it.ai.rule=autoRule(it);it.ai.ruleAuto=true;A.plan.items.push(it);syncBrief();const k=A.plan.items.length-1;setTimeout(()=>{const el=document.querySelector(`[data-ed="it:${k}:name"]`);if(el){el.focus();document.getSelection().selectAllChildren(el)}},0)},
 delItem(b){const it=A.plan.items[+b.dataset.i];openModal({title:'제출 항목 삭제',ok:'삭제',danger:true,body:`<p><b>${esc(it.name)}</b> 항목을 삭제할까요?</p>`,onOk:()=>{A.plan.items.splice(+b.dataset.i,1);render()}});return false},
 step(b){const r=A.plan.rubric[+b.dataset.i];r.weight=Math.max(0,(+r.weight||0)+(+b.dataset.d))},
 delR(b){const r=A.plan.rubric[+b.dataset.i];openModal({title:'평가 요소 삭제',ok:'삭제',danger:true,body:`<p><b>${esc(r.name)}</b>을 지우고 배점은 나머지에 비율대로 나눕니다.</p>`,onOk:()=>{const w=+r.weight||0;A.plan.rubric.splice(+b.dataset.i,1);const R=A.plan.rubric,t=sumW(R)||1;R.forEach(x=>x.weight=Math.round((+x.weight||0)*(t+w)/t));syncBrief();render()}});return false},
 addCk(b){const r=A.plan.rubric[+b.dataset.i];r.checks=r.checks||[];r.checks.push('');const k=+b.dataset.i,j=r.checks.length-1;render();setTimeout(()=>document.querySelector(`[data-ed="r:${k}:c:${j}"]`)?.focus(),0);return false},addR(){A.plan.rubric.push({name:'새 평가 요소',weight:10,high:'',mid:'',low:''})},
 evenW(){const r=A.plan.rubric,n=r.length;if(!n)return;const base=Math.floor(100/n/5)*5;r.forEach(x=>x.weight=base);let left=100-base*n,i=0;while(left>0){r[i%n].weight+=5;left-=5;i++}A.wlock={}},
 wlock(b){A.wlock=A.wlock||{};A.wlock[+b.dataset.i]=!A.wlock[+b.dataset.i]},
 fit(){const r=A.plan.rubric,t=sumW(r);if(t>0&&r.length){let acc=0;r.forEach((x,i)=>{if(i<r.length-1){x.weight=Math.round((+x.weight||0)*100/t/5)*5;acc+=x.weight}else x.weight=Math.max(0,100-acc)})}},
 publish(){if(A.published){openModal({title:'수정 반영',ok:'반영',body:`<p><b>${esc(A.title)}</b>에 고친 내용을 학생 화면에 반영합니다.</p><p class="note">이미 낸 제출물과 채점 결과는 그대로 둡니다. 평가 기준을 바꿨다면 채점 초안을 다시 만들어 주세요.</p>`,onOk:()=>{A.editedAt=Date.now();render();toast('수정 내용을 반영했습니다.')}});return false}
   const go=()=>{const D=demoOf(),demo=isDemoPlan();A.answers=demo?demoMe().answers.slice():A.plan.items.map(()=>'');A.decl=(demo?clone(demoMe().decl):A.plan.items.map(()=>({}))).map(normDecl);
     resetWork();A.others=demo?clone(D.others||[]):[];A.published=true;S.scur=A.id;S.si=0;S.sv='submit';render();toast('출제했습니다. 학생 화면에서 확인할 수 있습니다.')};
   openModal({title:A.published?'다시 출제':'과제 출제',ok:'출제',body:`<p><b>${esc(A.title)}</b>을 학생에게 공개합니다.</p>${A.published?'<p class="note" style="color:var(--red)">다시 출제하면 기존 제출물과 채점 결과가 초기화됩니다.</p>':''}<p class="note">제출 항목 ${A.plan.items.length}개 · 루브릭 ${A.plan.rubric.length}개 · 기한 ${esc((A.meta||{}).due||'미정')}</p>`,onOk:go});return false},
 flt(b){S.flt=b.dataset.v},srt(b){S.srt=b.dataset.v},
 etab(b){S.etab=b.dataset.v},
 openSub(b){S.pv='eval';S.etab=b.dataset.t||'sum';return ACT.pick(b)},
 vmode(b){S.vmode=b.dataset.v},
 editAsg(b){S.pcur=b.dataset.a;const a=findA(S.pcur).a;S.pv='make';S.ms=a.plan?1:0;S.mtab='pv';if(!a.plan)setTimeout(assist,0)},
 menu(b){S.menu=S.menu===b.dataset.v?null:b.dataset.v},
 setLv(b){const k=+b.dataset.k,w=+(A.plan.rubric[k]||{}).weight||100,sc=A.scores[A.sel]=A.scores[A.sel]||[];sc[k]=lvScore(+b.dataset.i,w);if(A.done)delete A.done[A.sel]},
 jumpMk(b){const el=document.getElementById(b.dataset.v);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}return false},
 jumpSec(b){const k=b.dataset.v;if(S.vmode==='orig'){S.vmode='';S.secOn=k;render();setTimeout(()=>ACT.jumpSec({dataset:{v:k}}),0);return false}S.secOn=S.secOn===k&&document.querySelector('.pp-sec.secon')?null:k;document.querySelectorAll('.pp-sec').forEach(x=>x.classList.toggle('secon',x.id==='sec'+S.secOn));document.querySelectorAll('.dg-h').forEach(x=>x.classList.toggle('on',x.dataset.v===S.secOn));const el=document.getElementById('sec'+k);if(el&&S.secOn)el.scrollIntoView({behavior:'smooth',block:'start'});return false}, itab(b){S.itab=b.dataset.v}, ttab(b){S.ttab=b.dataset.v},
 openSub(b){A.sel=b.dataset.n;S.pv='eval';S.evd=true},pick(b){A.sel=b.dataset.n;S.evd=true;setTimeout(()=>scrollTo(0,0),0)},evList(){S.evd=false},
 swapAsg(){if(role()==='prof')S.pcur=null;else S.scur=null},
 stuGo(b){S.scur=b.dataset.a;S.sv=b.dataset.v;S.si=0},
 logOpen(b){S.lopen=S.lopen===b.dataset.v?null:b.dataset.v},
 dlReport(){exportReport();return false},dlCsv(){exportCsv();return false},dlStu(b){exportStudent(b.dataset.n);return false},
 dlTmpl(){exportTemplate();return false},
 aiCrit(){run('crit',async()=>{const v=sample?await askOr('crit',P.crit(),false,null,offlineCrit):offlineCrit();const R=A.plan.rubric;
   const c={name:String(v.name||'새 평가 요소'),desc:String(v.desc||''),weight:Math.max(5,Math.min(30,Math.round((+v.weight||10)/5)*5)),checks:(v.checks||[]).map(String).slice(0,4),lv:Array.isArray(v.lv)&&v.lv.length===4?v.lv.map(String):[],items:(v.items||[]).map(String)};
   let need=c.weight;while(need>0){const big=R.filter(r=>r.weight>5).sort((a,b)=>b.weight-a.weight)[0];if(!big)break;big.weight-=5;need-=5}c.weight-=need;R.push(c);syncBrief();toast(`'${c.name}' 요소를 ${c.weight}점으로 추가했습니다.`)});return false},
 wstep(b){const r=A.plan.rubric,k=+b.dataset.i,d=+b.dataset.d,v=Math.max(5,Math.min(100-5*(r.length-1),r[k].weight+d));if(v===r[k].weight)return false;
   let need=v-r[k].weight;r[k].weight=v;while(need!==0){const o=r.filter((_,i)=>i!==k&&(need>0?r[i].weight>5:true)).sort((a,b)=>need>0?b.weight-a.weight:a.weight-b.weight)[0];if(!o)break;o.weight+=need>0?-5:5;need+=need>0?-5:5}syncBrief()},
 tipsOpen(){S.tipsOpen=!S.tipsOpen;if(!S.tipsOpen)S.rqOpen=false},
 rqOpen(){S.rqOpen=true;setTimeout(()=>document.getElementById('rq')?.focus(),0)},
 jumpEv(b){const el=document.getElementById('ev'+b.dataset.v);if(el){slowScrollTo(el.getBoundingClientRect().top+scrollY-innerHeight/2+el.offsetHeight/2,1200);el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}return false},
 ptab(b){S.ptab=b.dataset.v},
 pickHead(b){const k=+b.dataset.k,i=+b.value;A.doc.hint=Object.assign({},A.doc.hint||{});A.doc.hint.by=Object.assign({},A.doc.hint.by||{});if(i>=0){A.doc.hint[k]=i;A.doc.hint.by[k]='me'}else{delete A.doc.hint[k]}A.answers=splitDoc(A.doc.text,A.plan.items,A.doc.hint).parts;A.tests=null},
 crit(){openModal({title:'검사 기준',ok:'닫기',body:CRITERIA,onOk:()=>{}});modal.querySelector('.mbox').classList.add('wide');const c=modal.querySelector('.mfoot .btn.ghost');if(c)c.remove();return false},
 grade(){const sub=subs().find(x=>x.name===A.sel);if(!sub)return false;const ok=sub.main&&isDemoPlan()&&sameArr(sub.answers,demoMe().answers);
   const a=A;S.gradingFor=sub.name;S.gradingAsg=a.id;
   run('grade',async()=>{const g=await askOr('grade',P.grade(sub,simOf(sub)),ok,sub.main?A.plan.items.flatMap((_,k)=>imgsOf(k).map(x=>x.blob)).slice(0,6):[],()=>pin(a,()=>offlineGrade(sub,simOf(sub))));a.grades[sub.name]=g;a.scores[sub.name]=g.items.map((i,k)=>Math.min(+i.score||0,(a.plan.rubric[k]||{}).weight??100));if(a.done)delete a.done[sub.name];if(a.cks)delete a.cks[sub.name]})
     .then(r=>{S.gradingFor=null;S.gradingAsg=null;render();if(r)toast(`${sub.name} 채점 초안을 만들었습니다.`)});return false},
 regrade(){openModal({title:'다시 채점',ok:'다시 채점',body:`<p><b>${esc(A.sel)}</b>을 AI로 다시 채점합니다. 지금 점수와 체크한 항목은 새 초안으로 바뀝니다.</p>`,onOk:()=>{ACT.grade()}});return false},
 confirm(){A.done=A.done||{};A.fb=A.fb||{};if(A.fb[A.sel]==null&&A.grades[A.sel])A.fb[A.sel]=A.grades[A.sel].overall;A.done[A.sel]=true;toast(`${A.sel} 점수를 확정하고 학생에게 공개했습니다.`)},
 gradeAll(){const todo=subs().filter(s=>!A.grades[s.name]);if(!todo.length){toast('모든 제출물에 초안이 있습니다.');return false}S.allN=0;const a=A;S.gradingAsg=a.id;S.gradingFor='*';
   run('all',async()=>{for(const sub of todo){let g;try{if(!Array.isArray(sub.answers))sub.answers=[];const [ok,prompt]=pin(a,()=>[sub.main&&isDemoPlan()&&sameArr(sub.answers,demoMe().answers),P.grade(sub,simOf(sub))]);
     g=await askOr('grade',prompt,ok,[],()=>pin(a,()=>offlineGrade(sub,simOf(sub))));if(!g||!Array.isArray(g.items))throw new Error('grade shape')}catch(e){console.error('[rubrix grade]',sub.name,e&&e.stack||e);try{g=pin(a,()=>offlineGrade(sub,simOf(sub)))}catch(e2){console.error('[rubrix grade offline]',sub.name,e2&&e2.stack||e2);continue}}a.grades[sub.name]=g;a.scores[sub.name]=g.items.map((i,k)=>Math.min(+i.score||0,(a.plan.rubric[k]||{}).weight??100));S.allN++;save();if(A===a&&!document.querySelector('#modal.open'))render();const bt=document.querySelector('[data-act=gradeAll]');if(bt)bt.innerHTML=spin(`초안 생성 중 ${S.allN}/${todo.length}`)}}).then(r=>{S.gradingFor=null;S.gradingAsg=null;render();r&&toast(`${todo.length}건의 AI 채점 초안을 만들었습니다.`)});return false},
 csv(){const rs=A.plan.rubric,rows=[['학생',...rs.map(r=>`${r.name}(${r.weight})`),'총점','유사도(%)','AI 활용률(%)','AI 규정','상태']];
   subs().forEach(s=>{const sc=A.scores[s.name]||[],g=A.grades[s.name];rows.push([s.name,...rs.map((_,k)=>sc[k]??''),g?sc.reduce((a,b)=>a+(+b||0),0):'',simOf(s).rate,g&&g.aiRate?aiAll(g.aiRate,s):'',reviewStatus(reviewAll(s,g&&g.aiRate,g&&g.ai)),A.done&&A.done[s.name]?'확정':g?'초안':'평가 전'])});
   const txt=rows.map(r=>r.map(v=>/[",\n]/.test(String(v))?`"${String(v).replace(/"/g,'""')}"`:v).join(',')).join('\n');
   navigator.clipboard.writeText(txt).then(()=>toast('평가 결과를 CSV로 복사했습니다. 엑셀에 붙여 넣으세요.'),()=>openModal({title:'평가 결과 (CSV)',ok:'닫기',body:`<textarea style="min-height:200px;font-size:13px" readonly>${esc(txt)}</textarea>`,onOk:()=>{}}));return false},
 hf(b){S.hf=b.dataset.v},
 copyReport(){copyText(reportText(),'과제 결과지 요약을 복사했습니다.');return false},
 copyMine(){copyText(myResultText(),'개인 결과지를 복사했습니다.');return false},
 goEval(b){S.pcur=b.dataset.a;S.pv='eval';S.evd=false},
 goRep(b){S.pcur=b.dataset.a;S.pv='report'},
 openRes(b){S.scur=b.dataset.a;S.sv='result'},
 briefPop(){openModal({title:'공지 안내문',ok:'닫기',body:`<pre class="brief" style="max-height:65vh;overflow:auto;margin:0">${esc(A.plan.brief||'')}</pre><p class="note" style="margin:8px 0 0">과제 내용·AI 규정·평가 기준을 고치면 자동으로 다시 만들어집니다.</p>`});const c=modal.querySelector('.mfoot .btn.ghost');if(c)c.remove();modal.querySelector('.mbox').style.width='min(760px,calc(100% - 32px))';return false},
 brief(){openModal({title:'과제 안내',ok:'닫기',body:stuBrief().replace('<button class="btn" data-act="sv" data-v="write">작성 시작</button>','')});modal.querySelector('.mbox').classList.add('wide');modal.querySelector('.mbox').style.width='min(980px,calc(100% - 32px))';const c=modal.querySelector('.mfoot .btn.ghost');if(c)c.remove();return false},
 openStu(b){S.scur=b.dataset.a;S.sv='submit';S.si=0},
 si(b){S.si=Math.max(0,+b.dataset.i)},goItem(b){S.si=+b.dataset.i;S.sv='submit'},
 useAct(b){const k=+b.dataset.i,dl=A.plan.items.map((_,i)=>declOf(A,i)),d=dl[k],id=b.dataset.v;d.acts=(d.acts||[]).includes(id)?d.acts.filter(x=>x!==id):(d.acts||[]).concat(id);d.note=USE_OPTS.filter(([x])=>d.acts.includes(x)).map(([,l])=>l).join(', ');A.decl=dl;spreadLog();A.tests=null},
 rmLogFile(b){const L=A.ailog,f=L.files[+b.dataset.j];L.files.splice(+b.dataset.j,1);L.log=String(L.log||'').split('\n\n').filter(x=>!x.startsWith(`[${f.name}]`)).join('\n\n');spreadLog();A.tests=null},
 rmLogText(){A.ailog.log='';spreadLog();A.tests=null},rmLogLink(){A.ailog.link='';spreadLog();A.tests=null},
 used(b){if(b.dataset.v==='1'&&A.plan.items[+b.dataset.i].ai.level==='금지'){toast('AI 사용이 금지된 장입니다.');return false}const k=+b.dataset.i,dl=A.plan.items.map((_,i)=>declOf(A,i));dl[k].used=b.dataset.v==='1';A.decl=dl;spreadLog();A.tests=null},
 test(){AFTER_SELF=true;setTimeout(()=>document.getElementById('checkres')?.scrollIntoView({behavior:'smooth',block:'start'}),60);const T=demoMe(),me={name:ME,answers:A.answers,decl:A.decl};
   const ok=isDemoPlan()&&sameArr(A.answers,T.answers)&&JSON.stringify(A.decl.map(d=>!!(d&&d.used)))===JSON.stringify(T.decl.map(d=>!!(d&&d.used)));
   run('self',async()=>{const sim=simOf(me);const ai=await askOr('self',P.self(me,sim),ok,[...A.plan.items.flatMap((_,k)=>imgsOf(k).map(x=>x.blob)),...logShots()].slice(0,8),()=>offlineSelf(me,sim));A.tests={sim,ai};A.thist=A.thist||[];A.thist.push({n:A.thist.length+1,sim:sim.rate,ai:aiAll(ai.aiRate,A),ok:ai.checks.filter(c=>c.status==='충족').length,tot:ai.checks.length,viol:reviewAll(A,ai.aiRate,ai.ai).filter(a=>a.status==='위반').length})});return false},
 submit(){const t=A.tests,warn=[];if(t){if(A.plan.items.some((_,k)=>!hasAns(A,k)))warn.push('작성하지 않은 항목이 있습니다.');if(t.sim.rate>=10)warn.push(`유사도가 ${t.sim.rate}%입니다.`);const rv=reviewAll(A,t.ai.aiRate,t.ai.ai);if(rv.some(a=>a.status==='위반'))warn.push('AI 사용 규정 위반 항목이 있습니다.');else if(rv.some(a=>a.status==='확인 필요'))warn.push('AI 활용 기록에 확인이 필요한 항목이 있습니다.')}
   openModal({title:'최종 제출',ok:'제출',body:`${warn.length?`<div class="callout bad" style="margin-top:0"><b>확인이 필요합니다</b>${warn.map(w=>`<p>${esc(w)}</p>`).join('')}</div>`:'<p>검수에서 확인이 필요한 항목이 없습니다.</p>'}
    <label class="chk"><input type="checkbox" id="m-ag"> AI 활용 기록을 사실대로 적었음을 확인합니다. 마감 전, 점수 확정 전까지는 다시 제출할 수 있습니다.</label>`,
    onOk:m=>{if(!m.querySelector('#m-ag').checked){toast('확인란에 체크해 주세요.');return false}A.submitted=true;{const n=new Date();A.subAt=`${n.getMonth()+1}/${n.getDate()} ${String(n.getHours()).padStart(2,'0')}:${String(n.getMinutes()).padStart(2,'0')}`}A.subN=(A.subN||0)+1;A.sel=ME;render();scrollTo(0,0);toast(A.subN>1?`${A.subN}차 제출했습니다.`:'제출했습니다.')}});return false},
 resubmit(){openModal({title:'다시 제출하기',ok:'다시 제출하기',body:`<p>제출을 취소하고 보고서를 고쳐 다시 낼 수 있습니다. 마감 전, 교수님이 점수를 확정하기 전까지만 가능합니다.</p><p class="note">교수님이 만든 채점 초안은 지워지고, 새 제출물로 다시 평가됩니다.</p>`,onOk:()=>{A.subN=A.subN||1;A.submitted=false;A.tests=null;delete A.grades[ME];delete A.scores[ME];if(A.cks)delete A.cks[ME];render();scrollTo(0,0);toast('보고서를 고친 뒤 검수를 거쳐 다시 제출해 주세요.')}});return false}
};
document.addEventListener('click',e=>{if(e.target.closest('#modal'))return;const b=e.target.closest('[data-act]');
  if(S.menu&&!(b&&b.dataset.act==='menu')){S.menu=null;if(!b){render();return}}
  if(!b||b.disabled||!(b.dataset.act in ACT))return;sync();if(ACT[b.dataset.act](b)!==false)render()});
if(typeof COURSE_ACT!=='undefined')Object.assign(ACT,COURSE_ACT);
try{finalizeSeed();render()}catch(e){view.innerHTML=`<div class="empty">화면을 그리는 중 오류가 났습니다: ${esc(e.message)}<br><button class="btn" style="margin-top:12px" onclick="localStorage.removeItem('${KEY}');location.reload()">저장된 데이터 초기화</button></div>`}
(async()=>{try{downloadsNS=window.claude?await window.claude.use('downloads'):null}catch(e){downloadsNS=null}})();
(async()=>{try{sample=window.claude?await window.claude.use('sample'):null}catch(e){sample=null}
  modeEl.textContent=sample?'Claude 연결됨':'예시 결과 모드'})();
