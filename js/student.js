/* 학생 화면 */
/* ---------- 학생 ---------- */
function stuHome(){
  const all=S.courses.flatMap(c=>c.items.filter(a=>a.published).map(a=>({c,a}))),me=x=>(x.a.by||{})[ME]||{};
  const due=x=>x.a.meta&&x.a.meta.due?Date.parse(x.a.meta.due):Infinity,past=x=>due(x)+864e5<Date.now();
  const todo=all.filter(x=>!me(x).submitted).sort((p,q)=>due(p)-due(q)),done=all.filter(x=>me(x).submitted),res=done.filter(x=>x.a.done&&x.a.done[ME]);
  const now=new Date(),wd='일월화수목금토'[now.getDay()],courses=[...new Set(all.map(x=>x.c))];
  const stOf=x=>{const m=me(x);if(m.submitted)return x.a.done&&x.a.done[ME]?['ok',`결과 ${(x.a.scores[ME]||[]).reduce((p,q)=>p+(+q||0),0)}점`,'결과 보기','openRes']:['','평가 대기','제출물 보기','stuGo'];
    return m.doc?(m.tests?['mid','검수 완료 · 제출 전','제출하기','openStu']:['mid','보고서 올림 · 검수 전','검수하기','openStu']):['bad',past(x)?'미제출 · 마감 지남':'미제출','보고서 올리기','openStu']};
  const kp=(l,v,c,sub)=>`<div class="kp"><span>${l}</span><b style="color:${c||'inherit'}">${v}${sub?`<small>${sub}</small>`:''}</b></div>`;
  return `<div class="dash-h"><div><p class="note" style="margin:0">${now.getMonth()+1}월 ${now.getDate()}일 (${wd}) · 2026-2학기</p><h1>${esc(ME)} 님</h1></div></div>
  <div class="dashgrid"><section class="card todo todo2"><h2>할 일 <span class="cnt">${todo.length}</span></h2>${todo.length?`<ul>${todo.map(x=>{const [tone,txt,l]=stOf(x);return `<li><div class="tw"><small>${esc(x.c.name)}</small><b>${esc(x.a.title)}</b></div><div class="ttags">${me(x).doc?`<span class="tt ${tone}">${txt}</span>`:''}${x.a.meta&&x.a.meta.due?`<span class="tt ${past(x)||soon(x.a)?'bad':''}">${past(x)?'마감 지남 · ':'마감 '}${esc(x.a.meta.due.slice(5).replace('-','/'))}${past(x)?'':' '+dday(x.a.meta.due)}</span>`:''}</div><button class="btn ghost" data-act="openStu" data-a="${x.a.id}">${l}</button></li>`}).join('')}</ul>`:'<p class="note">낼 과제가 없습니다.</p>'}</section>
   <aside class="dside"><div class="kpgrid">${kp('제출할 과제',todo.length,todo.length?'var(--red)':'','개')}${kp('평가 대기',done.length-res.length,'','개')}${kp('결과 공개',res.length,'','개')}${kp('수강 과목',courses.length,'','개')}</div></aside></div>
  <h2 class="sec-t">내 과목</h2>
  <div class="cgrid">${courses.map(c=>`<section class="card ccard"><div class="chead"><div><b class="ctitle">${esc(c.name)}</b><p class="note" style="margin:0">${esc(c.major||'')} · ${esc((PROFS[c.prof||'A']||{}).name||'')} 교수 · 과제 ${all.filter(x=>x.c===c).length}개</p></div></div>
    ${all.filter(x=>x.c===c).map(x=>{const [tone,txt,l,act]=stOf(x);return `<div class="arow"><button class="arow-main" data-act="${act}" data-a="${x.a.id}" ${act==='stuGo'?'data-v="result"':''}><span class="arow-h"><b>${esc(x.a.title)}</b><span class="tt ${tone}">${txt}</span></span><span class="note">${x.a.meta&&x.a.meta.due?`마감 ${esc(x.a.meta.due.slice(5).replace('-','/'))} ${dday(x.a.meta.due)}`:'기한 없음'}${me(x).doc?` · ${esc(me(x).doc.name)}`:''}</span></button></div>`}).join('')}</section>`).join('')||empty('수강 중인 과목이 없습니다.')}</div>`;
}
function stuBrief(){
  const p=A.plan,M_=A.meta||{};
  return `<div class="grid"><div class="card"><h2>과제 안내</h2><dl class="kv"><dt>대상</dt><dd>${esc(M_.grade||'')} · ${esc(M_.work||'개인')} 과제</dd><dt>기한</dt><dd>${esc(M_.due||'미정')} ${M_.due?`<span class="note">${dday(M_.due)}</span>`:''}</dd><dt>학습 목표</dt><dd>${goalsHTML('goals')}</dd><dt>과제 목표</dt><dd>${goalsHTML('tasks')}</dd>${(A.mats||[]).length?`<dt>참고 자료</dt><dd>${A.mats.map(x=>esc(x.name)).join(', ')}</dd>`:''}</dl>
   <div class="brief" style="margin-top:12px;max-height:none">${esc(p.brief)}</div></div>
  <div><div class="card"><h2>제출 항목과 AI 사용 규정</h2><table><tbody>${p.items.map((it,k)=>`<tr><td><b>${k+1}. ${esc(it.name)}</b><br><span class="note">${esc(it.desc)} · ${esc(it.format)}</span><br><span class="note">${esc(ruleText(it))}</span></td><td style="text-align:right">${chip(it.ai.level)}</td></tr>`).join('')}</tbody></table><pre class="brief" style="margin-top:12px">${esc(aiBriefText().split('[AI 활용 기록 제출]')[1]?'[AI 활용 기록 제출]'+aiBriefText().split('[AI 활용 기록 제출]')[1]:'')}</pre></div>
  <div class="card" style="margin-top:16px"><h2>평가 기준</h2><table><tbody>${p.rubric.map(r=>`<tr><td>${esc(r.name)}<br><span class="note">상: ${esc(r.high)}</span></td><td class="num">${esc(r.weight)}점</td></tr>`).join('')}</tbody></table></div>
  <div class="row" style="justify-content:flex-end"><button class="btn" data-act="sv" data-v="write">작성 시작</button></div></div></div>`;
}
function stuWrite(){
  return `<div class="hrow"><div><h1 style="margin:0">${esc(A.title)}</h1><p class="note" style="margin:4px 0 0">${esc((A.meta||{}).grade||'')} · ${esc((A.meta||{}).work||'개인')} 과제 · 기한 ${esc((A.meta||{}).due||'미정')} ${(A.meta||{}).due?dday(A.meta.due):''}</p></div><button class="btn ghost" data-act="brief">과제 안내·평가 기준</button></div>${!A.submitted&&soon(A)?`<div class="callout bad" style="margin:0 0 16px"><b>마감이 ${dday(A.meta.due)}입니다</b><p>검수를 거쳐 기한 안에 제출해 주세요.</p></div>`:''}${A.submitted?`<div class="callout" style="margin:0 0 16px"><b>제출을 마쳤습니다</b><p>${A.done&&A.done[ME]?'평가 결과가 공개되었습니다. 결과 탭에서 확인하세요.':'교수님의 평가를 기다리는 중입니다.'}</p></div>`:''}`+stuWriteBody()}
/* 제출: 보고서 파일 1개 + AI 활용 기록. 본문은 파일에서 읽어 목차(제출 항목)별로 나눔 */
const docSplit=()=>A.doc?splitDoc(A.doc.text,A.plan.items,A.doc.hint):null;
const FZ={similar:'비슷한 제목으로 찾음',order:'순서로 찾음',ai:'AI가 내용으로 찾음',me:'직접 고름'};
function stuWriteBody(){
  const p=A.plan,P_=POL(),d=A.doc,sp=docSplit(),ro=A.submitted,found=sp?sp.found.filter(Boolean).length:0;
  return `<div class="subgrid"><aside class="card tmpl"><h2>보고서 양식</h2><p class="note" style="margin:0 0 10px">아래 순서로 장을 나눠 쓰면 됩니다. 장 제목은 자유롭게 써도 비슷한 제목과 내용으로 찾아 나눕니다.</p>
   <ol class="toc">${p.items.map((it,k)=>`<li><div class="toc-h"><b>${esc(it.name)}</b>${chip(it.ai.level)}</div><p class="note">${esc(it.desc)} · ${esc(it.format)}</p>
    ${(it.guide||[]).length?`<details><summary>작성 가이드 ${it.guide.length}</summary><ul class="guide">${it.guide.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></details>`:''}</li>`).join('')}</ol>
   <div class="filecard tmplfile"><span class="ftype ft-docx">DOCX</span><div><b>${esc(A.title)}_보고서양식.docx</b><p class="note" style="margin:2px 0 0">장 제목과 작성 안내가 들어 있습니다</p></div><button class="btn ghost" data-act="dlTmpl">내려받기</button></div></aside>
  <div class="subcol">
   <section class="card"><div class="hrow" style="margin-bottom:10px"><h2 style="margin:0">보고서 파일</h2>${d&&!ro?`<label class="btn ghost">파일 바꾸기<input type="file" id="docfile" accept=".docx,.pdf,.pptx,.txt,.md" hidden></label>`:''}</div>
    ${d?`<div class="filecard"><span class="ftype ft-${d.kind}">${d.kind.toUpperCase()}</span><div><b>${esc(d.name)}</b><p class="note" style="margin:2px 0 0">${fmtSize(d.size)} · ${d.pages}${d.kind==='pptx'?'장':'쪽'} · ${d.text.length.toLocaleString()}자${d.at?` · ${esc(d.at)} 올림`:''}</p></div><span class="fstat ${found===p.items.length?'ok':'mid'}">목차 ${found}/${p.items.length} 인식</span></div>
     <ol class="parts">${p.items.map((it,k)=>{const t=sp.parts[k]||'';return `<li class="${sp.found[k]?'':'miss'}"><div class="hrow" style="margin:0;align-items:center"><b>${k+1}. ${esc(it.name)}</b><span class="note">${sp.found[k]?`${sp.fuzzy[k]?`<span class="fz">${FZ[sp.fuzzy[k]]}</span> `:''}${t.length.toLocaleString()}자${it.limit&&t.length>it.limit?` <span style="color:var(--red)">(최대 ${it.limit.toLocaleString()}자 초과)</span>`:''}`:'<span style="color:var(--amber)">찾지 못함</span>'}</span></div>
      ${!ro&&(!sp.found[k]||sp.fuzzy[k])?`<label class="pickh"><span>이 장의 제목</span><select data-pick="1" data-k="${k}"><option value="-1">${sp.found[k]?'자동으로 찾은 제목 쓰기':'보고서에서 고르기'}</option>${headLines(d.text).map(h=>`<option value="${h.i}" ${(A.doc.hint||{})[k]===h.i?'selected':''}>${esc(h.t.slice(0,50))}</option>`).join('')}</select></label>`:''}
      ${t?`<details><summary>본문 미리보기</summary><div class="ck-text${it.kind==='코드'?' code':''}" style="margin-top:6px">${esc(t.slice(0,1200))}${t.length>1200?'…':''}</div></details>`:''}</li>`}).join('')}</ol>
     ${found<p.items.length?`<p class="dhint mid">${ico('warn')} 찾지 못한 장이 있습니다. 위에서 그 장에 해당하는 제목 줄을 골라 주세요.</p>`:''}`
    :`<label class="drop updrop${ro?' dis':''}">${ico('file')}<b>보고서 파일을 끌어다 놓거나 선택하세요</b><span class="note">DOCX, PDF, PPTX · 한글(HWP)은 PDF로 저장해 주세요</span>${S.busy==='doc'?`<span>${spin('문서 읽는 중')}</span>`:''}<input type="file" id="docfile" accept=".docx,.pdf,.pptx,.txt,.md" hidden ${ro?'disabled':''}></label>`}</section>
   <section class="card"><div class="hrow" style="margin:0 0 10px;align-items:center"><h2 style="margin:0">AI 활용 기록</h2>${P_.log==='필수'?'<span class="req">필수</span>':''}</div>${logBox(P_,ro)}</section>
   <div class="foot" style="margin-top:0"><span class="note" id="saved">${S.savedAt?`자동 저장됨 · ${S.savedAt}`:''}</span><button class="btn ${A.tests?'soft':''}" data-act="test" ${d&&!S.busy?'':'disabled'}>${S.busy==='self'?spin('검수 중'):A.tests?'다시 검수하기':'검수하기'}</button></div>
  </div></div>`}
/* 대화 기록: 모든 신고 장이 함께 씀 */
const USE_OPTS=[['concept','개념 질문'],['search','자료 조사'],['polish','문장 다듬기'],['translate','번역'],['idea','아이디어'],['draft','초안 받음']];
/* 대화 기록: 파일·이미지로 받음 (끌어다 놓기, 선택, 붙여넣기) */
function logBox(P_,ro){const L=A.ailog||{log:'',link:'',shots:[],files:[]},im=IMG['log:'+A.id+':'+ME]||[],files=L.files||[],lines=String(L.log||'').split('\n').filter(x=>x.trim()).length;
  const has=L.shots.length||files.length||lines||(L.link||'').trim();
  return `<div class="logwrap">
   ${ro||has?'':`<label class="logdrop drop" id="logdrop" tabindex="0" aria-label="대화 기록 올리기">${ico('file')}<div><b>대화 기록 올리기</b><span>캡처나 파일을 끌어다 놓거나 선택하세요</span></div><input type="file" id="logshot" accept="image/*,.txt,.md,.pdf,.html,.htm,.json" multiple hidden></label>`}
   ${has?`<div class="logitems">${L.shots.map((n,i)=>{const x=im.find(y=>y.name===n);return `<span class="litem">${x?`<img src="${x.url}" alt="">`:ico('file')}<small>${esc(n)}</small>${ro?'':`<button class="mini" data-act="rmShot" data-j="${i}" aria-label="삭제">×</button>`}</span>`}).join('')}
     ${files.map((f,i)=>`<span class="litem">${ico('file')}<small>${esc(f.name)} · ${f.chars.toLocaleString()}자</small>${ro?'':`<button class="mini" data-act="rmLogFile" data-j="${i}" aria-label="삭제">×</button>`}</span>`).join('')}
     ${lines&&!files.length?`<span class="litem">${ico('file')}<small>붙여 넣은 대화 ${lines}줄</small>${ro?'':`<button class="mini" data-act="rmLogText" aria-label="삭제">×</button>`}</span>`:''}
     ${(L.link||'').trim()?`<span class="litem">${ico('link')}<small>${esc(linkTool(L.link)||hostOf(L.link)||'공유 링크')}</small>${ro?'':`<button class="mini" data-act="rmLogLink" aria-label="삭제">×</button>`}</span>`:''}${ro?'':`<label class="btn text litem-add" tabindex="0">+ 파일 추가<input type="file" id="logshot" accept="image/*,.txt,.md,.pdf,.html,.htm,.json" multiple hidden></label>`}</div>`:''}
   <div id="dstat">${logHint(P_)}</div></div>`}
function logHint(P_){const L=A.ailog||{log:'',link:'',shots:[]};L.shots=L.shots||[];L.link=L.link||'';L.log=L.log||'';
  if(L.link.trim()&&!linkOk(L.link))return `<p class="dhint mid">${ico('warn')} 공유 링크는 https://로 시작해야 합니다.</p>`;
  return ''}
/* 공유 대화 기록을 사용한 장의 신고에 복사 (검토 엔진은 장별 신고를 봄) */
/* 대화 기록을 장별로 나눔: 학생이 물은 말의 낱말이 어느 장 본문에 나오는지 보고, 겹치는 장에만 붙임
   글이 없는 기록(캡처·링크만)은 어느 장인지 알 수 없어 금지가 아닌 장에 붙임 */
const logToks=t=>{const S_=new Set();(String(t||'').match(/[A-Za-z][A-Za-z0-9-]{1,}|[가-힣]{2,}/g)||[]).forEach(w=>{w=w.replace(/(은|는|이|가|을|를|의|에|에서|으로|로|와|과|도|만|이야|야|해|해줘|하는|한|할|이랑|랑)$/,'');if(w.length>=2&&!/^(그럼|그리고|정말|이거|그거|뭐야|무엇|어떻게|왜|각각|고마워|헷갈려|알려|해줘|필요|있어|없어|있나|하나|해요|나요)$/.test(w))S_.add(w.toLowerCase())});return S_};
function logSections(log){const qs=String(log||'').split('\n').filter(l=>/^\s*(나|학생|me|user|q|질문|you)\s*[:：]/i.test(l)).join(' ')||String(log||'');const qt=logToks(qs);
  const bodies=A.plan.items.map((it,k)=>logToks(String((A.answers||[])[k]||'')+' '+it.name)),df=w=>bodies.filter(b=>b.has(w)).length;
  const sc=bodies.map(b=>{let n=0;qt.forEach(w=>{if(b.has(w))n+=1/df(w)});return n});
  const mx=Math.max(0,...sc);if(!mx)return null;return sc.map(n=>n>0&&n>=mx*0.6)}
function spreadLog(){const L=A.ailog||{log:'',link:'',shots:[]},txt=String(L.log||'').trim(),has=!!(txt||String(L.link||'').trim()||(L.shots||[]).length);
  const pick=txt?logSections(txt):null;
  A.decl=A.plan.items.map((it,k)=>{const d=declOf(A,k);d.used=has&&(pick?pick[k]:it.ai.level!=='금지');if(d.used)Object.assign(d,{note:d.note||'대화 기록 첨부',log:L.log,link:L.link,shots:(L.shots||[]).slice()});else Object.assign(d,{note:'',log:'',link:'',shots:[]});return d})}
function stuResult(){
  if(!A.submitted)return empty('제출하면 평가 결과를 여기서 확인할 수 있습니다.');
  if(!(A.done&&A.done[ME]))return stuPending();
  const g=A.grades[ME],sc=A.scores[ME]||[],tot=sc.reduce((a,b)=>a+(+b||0),0);
  const sim=simOf({name:ME,answers:A.answers,decl:A.decl}),rv=reviewAll(A,g.aiRate,g.ai),ar=g.aiRate?aiAll(g.aiRate,A):null;
  return `<div class="hrow" style="align-items:center"><p class="note" style="margin:0">교수 확정 결과 · AI 활용률은 추정치</p><button class="btn ghost" data-act="copyMine">결과지 복사</button></div>
  <div class="kpis" style="margin-bottom:16px"><div><span>총점</span><b>${tot}<small> / ${sumW(A.plan.rubric)}</small></b></div><div><span>유사도</span><b>${sim.rate}%</b></div><div><span>AI 활용률 (추정)</span><b>${ar??'-'}${ar==null?'':'%'}</b></div><div><span>AI 규정</span><b class="kwt st-${reviewStatus(rv)==='위반'?'bad':reviewStatus(rv)==='확인 필요'?'mid':'ok'}">${esc(reviewStatus(rv))}</b></div></div>
  <div class="grid"><div class="card"><h2>평가 결과</h2><div class="resulthead">${ring(tot,sumW(A.plan.rubric)||100,tot>=80?'var(--teal)':tot>=60?'var(--amber)':'var(--red)','총점',`${tot}`)}${(()=>{const R=A.plan.rubric,os=subs().filter(o=>A.grades[o.name]&&o.name!==ME),avg=R.map((r,k)=>os.length?os.reduce((x,o)=>x+(+(A.scores[o.name]||[])[k]||0),0)/os.length/(+r.weight||1):0);return radar2(R.map(r=>r.name),[{vals:R.map((r,k)=>(+sc[k]||0)/(+r.weight||1)),color:'var(--ink)',label:'내 점수'},...(os.length?[{vals:avg,color:'#7a847e',label:'반 평균',dash:true}]:[])],320)})()}</div>
   <table><thead><tr><th>평가 요소</th><th class="num">점수</th></tr></thead><tbody>${A.plan.rubric.map((r,k)=>`<tr><td>${esc(r.name)}</td><td class="num">${esc(sc[k]??'-')} / ${r.weight}</td></tr>`).join('')}</tbody></table></div>
  ${evidenceView(g,'list')}</div>`+evidenceView(g,'paper');
}
function stuTest(){
  const p=A.plan,t=A.tests,sp=A.doc?splitDoc(A.doc.text,p.items):null,found=sp?sp.found.filter(Boolean).length:0,me={name:ME,answers:A.answers,decl:A.decl,att:A.att||{}};
  const top=`<div class="cta" style="margin-top:0"><div><b>검수 결과${t&&t.ai.offline?' <span class="chip c-open" style="font-size:11px;vertical-align:2px">예시 모드 추정</span>':''}</b><p class="note" style="margin:2px 0 0">교수님이 채점에 쓰는 것과 같은 기준으로 미리 확인합니다.</p></div>
   <div class="row" style="margin:0"><button class="btn text" data-act="crit">검사 기준</button><button class="btn soft" data-act="submit" ${!t||A.submitted?'disabled':''}>${A.submitted?'제출 완료':'최종 제출'}</button></div></div>`;
  if(!A.doc)return '';
  if(S.busy==='self')return top+`<div class="rubi-busy" style="margin:16px 0 50vh">${rubi(60,'think')}<span>보고서를 점검하는 중입니다</span></div>`;
  if(!t)return top+`<div style="margin-top:16px">${empty('점검을 실행하면 유사도, AI 활용률, AI 규정, 루브릭 수준이 표시됩니다. 점검을 거쳐야 제출할 수 있습니다.')}</div>`;
  const sim=simOf(me),rv=reviewAll(A,t.ai.aiRate,t.ai.ai),st=reviewStatus(rv),ar=aiAll(t.ai.aiRate,A)||0,tab=S.ttab||'sum';
  const over=p.items.map((it,k)=>({it,k,r:rv[k],rate:rateOf(t.ai.aiRate,it,k)||0})).filter(x=>x.r.status==='위반'||x.rate>=60);
  const tiles=`<div class="tiles4" style="margin:16px 0"><div><span>목차 인식</span><b>${found}<small> / ${p.items.length}</small></b><em>${A.doc.name}</em></div>
   <div><span>유사도</span><b style="color:${sim.rate>=30?'var(--red)':sim.rate>=10?'var(--amber)':'inherit'}">${sim.rate}%</b><em>${Object.entries(sim.by).filter(([,v])=>v).map(([k,v])=>`${SRC_LABEL[k]} ${v}%`).join(' · ')||'일치 없음'}</em></div>
   <div><span>AI 활용률 <small>추정</small></span><b style="color:${rateColor(ar)}">${ar}%</b><em>판정이 아닌 추정</em></div>
   <div><span>AI 규정</span><b class="kwt st-${st==='위반'?'bad':st==='확인 필요'?'mid':'ok'}">${esc(st)}</b><em>${over.length?`다시 볼 장 ${over.length}개`:'허용 범위 안'}</em></div></div>`;
  const tabs=[['sum','종합'],['doc','보고서 보기'],['ai','AI 사용'],...((A.thist||[]).length>1?[['hist','점검 이력']]:[])];
  let body='';
  if(tab==='sum')body=`${over.length?`<h3 class="h3">성장 피드백 <span class="note" style="font-weight:400">허용 범위를 넘었거나 AI 활용이 많아 보이는 장</span></h3>
    <div class="grow">${over.map(x=>{const R=p.rubric.find(r=>(r.items||[]).includes(x.it.name))||p.rubric[x.k]||{};return `<article class="growc"><div class="hrow" style="margin:0 0 6px"><b>${x.k+1}. ${esc(x.it.name)}</b><span>${chip(x.r.status)} <span class="note">AI ${x.rate}%</span></span></div>
      ${x.r.issues.length?`<p class="note" style="margin:0 0 8px">${esc(x.r.issues.join(' '))}</p>`:''}
      <p class="gp"><b>직접 작성해야 하는 이유</b>${esc((R.desc||R.high||'이 장은 평가에서 직접 수행한 생각을 보는 부분입니다').replace(/[.。]?$/,'.'))}${(A.meta&&(A.meta.goals||[])[0])?` 이 과제의 학습 목표("${esc(A.meta.goals[0])}")와 바로 이어집니다.`:''}</p>
      <p class="gp"><b>보완 방법</b></p><ol class="steps2">${(x.it.guide||[]).map(g=>`<li>${esc(g)}</li>`).join('')}<li>고친 뒤 AI가 쓴 문장이 남아 있는지 비교할 것</li></ol>
      <p class="gp"><b>허용된 AI 사용</b>${x.it.ai.acts.length?x.it.ai.acts.map(id=>actChip(id,'ok')).join(''):'이 장은 AI 없이 써야 합니다.'}</p></article>`}).join('')}</div>`:`<div class="callout"><b>허용 범위 안에서 AI를 썼습니다</b><p>모든 장이 규정에 맞습니다. 아래 루브릭 점검으로 내용을 보완해 보세요.</p></div>`}
    <div class="grid" style="margin-top:16px"><div><h3 class="h3">과제 자가 점검</h3>${t.ai.rubric.map(r=>`<div class="rself">${chip(r.level)}<div><b>${esc(r.name)}</b><p class="note" style="margin:2px 0 0">${esc(r.improve)}</p></div></div>`).join('')}<p class="note">${esc(t.ai.summary)}</p></div>
     <div><h3 class="h3">보고서 영역별 점검</h3>${p.items.map((it,k)=>{const c=t.ai.checks.find(x=>x.item===it.name)||t.ai.checks[k]||{};return `<div class="rself">${c.status?chip(c.status):''}<div><b>${k+1}. ${esc(it.name)}</b><p class="note" style="margin:2px 0 0">${esc(c.note||'')}</p></div></div>`}).join('')}</div></div>`;
  else if(tab==='doc')body=docViewer(Object.assign(me,{doc:A.doc}),t.ai.aiRate,t.ai.digest);
  else if(tab==='ai')body=reviewTable(A,t.ai.aiRate,t.ai.ai);
  else body=`${lineChart(A.thist.map(x=>Object.assign({},x,{okp:x.tot?Math.round(x.ok/x.tot*100):0})))}<table style="margin-top:8px"><thead><tr><th>회차</th><th class="num">요구 충족</th><th class="num">유사도</th><th class="num">AI 활용률</th><th class="num">규정 위반</th></tr></thead><tbody>${A.thist.slice().reverse().map(x=>`<tr><td>${x.n}회차</td><td class="num">${x.ok}/${x.tot}</td><td class="num">${x.sim}%</td><td class="num">${x.ai??'-'}%</td><td class="num">${x.viol}</td></tr>`).join('')}</tbody></table>`;
  return top+tiles+`<section class="card detail"><div class="dhead" style="padding-top:4px"><div class="dtabs" role="tablist" style="margin-top:0">${tabs.map(([k,l])=>`<button role="tab" data-act="ttab" data-v="${k}" aria-selected="${tab===k}">${l}</button>`).join('')}</div></div><div class="dbody">${body}</div></section>`+(A.submitted?'':`<div class="foot" style="justify-content:flex-end;margin-top:14px"><span class="note">점검 결과를 확인했다면 제출하세요</span><button class="btn soft" data-act="submit">최종 제출</button></div>`);
}

/* 항목의 AI 사용 규정: 허용 활동과 막힌 활동 */
function aiRuleBox(it){const lv=it.ai.level,no=ACTS.filter(x=>!it.ai.acts.includes(x.id)&&['draft','generate','media'].includes(x.id));
  return `<div class="callout ${lv==='금지'?'bad':lv==='허용'?'':'mid'}"><b>이 항목의 AI 사용 규정</b> ${chip(lv)}
   ${lv==='금지'?'<p>이 항목은 AI 없이 직접 작성해야 합니다.</p>':`<div class="acts">${it.ai.acts.map(id=>actChip(id,'ok')).join('')}${no.map(x=>actChip(x.id,'no')).join('')}</div>`}${it.ai.rule?`<p>${esc(it.ai.rule)}</p>`:''}</div>`}
/* AI 활용 기록: 사용 여부, 한 줄 설명, 대화 기록(붙여넣기·링크·캡처) */
function declHint(it,d){const P_=POL();if(!d.used)return '';
  if(it.ai.level==='금지')return `<p class="dhint bad">${ico('ban')} 이 항목은 AI 사용이 금지되어 있습니다. 사용했다면 그대로 기록하고 교수님과 상의하세요.</p>`;
  if(P_.log==='필수'&&!hasLog(d))return `<p class="dhint mid">${ico('warn')} 이 과제는 대화 기록이 필수입니다. 붙여넣기, 공유 링크, 캡처 중 하나를 내 주세요.</p>`;
  if(d.link.trim()&&!linkOk(d.link))return `<p class="dhint mid">${ico('warn')} 공유 링크는 https://로 시작해야 합니다.</p>`;
  return `<p class="dhint">${ico('spark')} 검수 때 AI가 대화 기록을 읽고 어떤 활동이었는지 정리해 규정과 대조합니다.</p>`}
function declBox(it,k,d){const P_=POL(),dis=A.submitted?'disabled':'',ro=A.submitted?'readonly':'',key='log:'+A.id+':'+k,im=IMG[key]||[];
  return `<section class="aidecl${d.used?' on':''}"><div class="hrow" style="margin:0;align-items:center"><div><b>AI 활용 기록</b><p class="note" style="margin:2px 0 0">AI를 썼다면 대화 기록을 그대로 내 주세요. 어떤 활동이었는지는 AI가 정리합니다.</p></div>
   <div class="pills"><button data-act="used" data-v="0" aria-pressed="${!d.used}" ${dis}>사용 안 함</button><button data-act="used" data-v="1" aria-pressed="${!!d.used}" ${dis}>사용함</button></div></div>
   ${d.used?`<label for="dnote" style="margin-top:12px">어디에 어떻게 썼나요?${P_.reflect?' 결과는 어떻게 확인했나요?':''}</label>
    <input class="t" id="dnote" data-n="${k}" value="${esc(d.note)}" placeholder="${P_.reflect?'예: 준비물을 물어보고, 교재 목록과 비교해 확인함':'예: 실험 도구 준비물을 물어봄'}" ${ro}>
    ${P_.log!=='불필요'?`<label for="dlog" style="margin-top:12px">AI 대화 기록 ${P_.log==='필수'?'<span class="req">필수</span>':'<span class="note">선택</span>'}</label>
    <div class="logbox"><textarea id="dlog" data-dlog="${k}" placeholder="AI에게 한 질문과 AI의 답을 그대로 붙여 넣으세요" ${ro}>${esc(d.log)}</textarea>
     <div class="logbar"><input class="t" type="url" data-dlink="${k}" value="${esc(d.link)}" placeholder="또는 대화 공유 링크 https://" aria-label="대화 공유 링크" ${ro}>
      <label class="btn ghost">${ico('file')} 캡처 첨부<input type="file" accept="image/*" multiple data-dshot="${k}" hidden ${dis}></label></div>
     ${d.shots.length?`<div class="shots">${d.shots.map((n,i)=>{const x=im.find(y=>y.name===n);return `<span class="shot">${x?`<img src="${x.url}" alt="${esc(n)}">`:''}<small>${esc(n)}</small>${A.submitted?'':`<button class="mini" data-act="rmShot" data-i="${k}" data-j="${i}" aria-label="${esc(n)} 삭제">×</button>`}</span>`}).join('')}</div>`:''}</div>`:''}
    <div id="dstat">${declHint(it,d)}</div>`:''}</section>`}

/* 메뉴에서 바로 들어왔을 때: 과제 고르기 */
function stuPick(kind){const all=S.courses.flatMap(c=>c.items.filter(a=>a.published).map(a=>({c,a}))),me=x=>(x.a.by||{})[ME]||{};
  const list=kind==='result'?all.filter(x=>me(x).submitted):kind==='check'?all.filter(x=>me(x).doc):all;
  const T={submit:['제출','보고서를 올릴 과제를 고르세요.'],check:['검수','자가 점검할 과제를 고르세요. 보고서를 올린 과제만 보입니다.'],result:['결과','결과를 볼 과제를 고르세요.']}[kind];
  return `<div class="dash-h"><div><h1>${T[0]}</h1><p class="sub" style="margin:0">${T[1]}</p></div></div>
   <section class="card evlist">${list.length?list.map(x=>{const m=me(x),dn=x.a.done&&x.a.done[ME];return `<button class="pickrow" data-act="stuGo" data-a="${x.a.id}" data-v="${kind}"><b>${esc(x.a.title)}</b><span class="note">${esc(x.c.name)} · ${x.a.meta&&x.a.meta.due?`마감 ${esc(x.a.meta.due.slice(5).replace('-','/'))} ${dday(x.a.meta.due)}`:''} · ${m.submitted?(dn?'결과 공개':'제출 완료'):m.doc?'보고서 올림':'보고서 미제출'}</span></button>`}).join(''):empty(kind==='result'?'아직 제출한 과제가 없습니다.':'해당하는 과제가 없습니다.')}</section>`}

/* 평가 대기: 제출한 보고서와 마지막 검수 결과를 그대로 보여 줌 (고칠 수 없음) */
function stuPending(){const d=A.doc,t=A.tests,me={name:ME,answers:A.answers,decl:A.decl,att:A.att||{},doc:d},sp=docSplit(),sim=simOf(me);
  const tab=S.ptab||'doc',dec=A.plan.items.filter((_,k)=>declOf(me,k).used).length;
  return `<section class="card pendhead"><div><h2 style="margin:0">평가 대기 중</h2><p class="note" style="margin:4px 0 0">${A.subN>1?`${A.subN}차 제출`:'제출'}을 마쳤습니다${A.subAt?` (${esc(A.subAt)})`:''}. 교수님이 평가를 확정하면 점수와 코멘트가 여기에 공개됩니다.</p></div><div class="row" style="margin:0"><span class="fstat mid">평가 대기</span>${(!(A.meta||{}).due||Date.parse(A.meta.due)+864e5>Date.now())?`<button class="btn ghost" data-act="resubmit">다시 제출하기</button>`:''}</div></section>
   ${d?`<div class="filecard" style="margin:14px 0"><span class="ftype ft-${d.kind}">${d.kind.toUpperCase()}</span><div><b>${esc(d.name)}</b><p class="note" style="margin:2px 0 0">${fmtSize(d.size)} · ${d.pages}${d.kind==='pptx'?'장':'쪽'} · ${d.text.length.toLocaleString()}자${d.at?` · ${esc(d.at)} 올림`:''}</p></div><span class="fstat ok">목차 ${sp?sp.found.filter(Boolean).length:0}/${A.plan.items.length}</span><span class="fstat">AI 활용 기록 ${dec}장</span></div>`:''}
   <div class="dtabs pendtabs" role="tablist" style="margin-top:20px">${[['doc','제출한 보고서'],['ai','AI 활용 기록']].map(([k,l])=>`<button role="tab" data-act="ptab" data-v="${k}" aria-selected="${tab===k}">${l}</button>`).join('')}</div>
   ${tab==='doc'?(d?docViewer(me,t&&t.ai&&t.ai.aiRate||offlineRates(me,sim),t&&t.ai&&t.ai.digest):empty('제출한 파일이 없습니다.')):reviewTable(me,t&&t.ai&&t.ai.aiRate,t&&t.ai&&t.ai.ai)}`}

/* 점수 근거: 평가 요소별 근거 문장을 제출한 본문에 형광펜으로 표시 */
function evidenceView(g,part){const R=A.plan.rubric,items=A.plan.items,ans=A.answers||[],sc=A.scores[ME]||[],ev=R.map((r,k)=>({k,r,i:(g.items||[])[k]||{}})).filter(x=>x.i.evidence);
  const rx=q=>{const w=String(q||'').trim().slice(0,50).split(/\s+/).filter(Boolean).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));return w.length?new RegExp(w.join('\\s+')):null};
  const where=ev.map(x=>{const r=rx(x.i.evidence);let at=-1,idx=-1;if(r)ans.forEach((t,j)=>{if(at<0){const m=String(t||'').match(r);if(m){at=j;idx=m.index}}});return Object.assign(x,{at,idx})});
  const mark=(t,j)=>{t=String(t||'');const hs=where.filter(x=>x.at===j&&x.idx>=0).sort((a,b)=>a.idx-b.idx);let out='',pos=0;
    hs.forEach(x=>{if(x.idx<pos)return;let end=t.slice(x.idx).search(/[.!?。]\s|\n|\t|[.!?]$/);end=end<0?t.length:x.idx+end+1;out+=esc(t.slice(pos,x.idx))+`<mark class="hl hl-ev" id="ev${x.k}" data-n="${x.k+1}">${esc(t.slice(x.idx,end))}</mark>`;pos=end});
    return out+esc(t.slice(pos))};
  if(part==='list')return `<div class="card evside"><h2>점수 근거 <span class="note" style="font-weight:400">누르면 아래 보고서의 해당 문장으로 이동</span></h2><ol class="evlist">${R.map((r,k)=>{const i=(g.items||[])[k]||{},v=+sc[k]||0,w=+r.weight||1,x=where.find(y=>y.k===k);return `<li><div class="evh"><span class="evn">${k+1}</span><b>${esc(r.name)}</b><span class="note">${v}/${w} · ${LVL[lvOf(v,w)]}</span></div>${i.reason?`<p>${esc(i.reason)}</p>`:''}${i.evidence?`<button class="evq" data-act="jumpEv" data-v="${k}" ${x&&x.at>=0?'':'disabled title="본문에서 찾지 못한 문장"'}>“${esc(i.evidence)}”</button>`:''}</li>`}).join('')}</ol></div>`;
  return `<section class="card evsec"><h2>제출한 보고서 <span class="note" style="font-weight:400">노란 표시가 점수 근거 문장입니다</span></h2>
   <div class="paper evpaper evfull">${items.map((it,j)=>ans[j]&&String(ans[j]).trim()?`<section><h3>${j+1}. ${esc(it.name)}</h3>${bodyHtml(mark(ans[j],j))}</section>`:'').join('')}</div></section>`}
/* 본문 HTML(이스케이프된 문자열): 탭이 든 줄이 이어지면 표로, 나머지는 문단 */
function bodyHtml(h){const L=String(h).split('\n'),out=[];let tb=[];const flush=()=>{if(!tb.length)return;const [hd,...rows]=tb;out.push(`<table class="btab"><thead><tr>${hd.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${hd.map((_,i)=>`<td>${r[i]||''}</td>`).join('')}</tr>`).join('')}</tbody></table>`);tb=[]};
  L.forEach(l=>{if(l.includes('\t'))tb.push(l.split('\t'));else if((l.match(/ \| /g)||[]).length>=2)tb.push(l.split(' | '));else{flush();if(l.trim())out.push(`<p>${l}</p>`)}});flush();return out.join('')}
