/* 교수 화면 */
/* ---------- 교수: 과목 관리 ---------- */
const asgStat=a=>{const n=subCount(a),d=a.published?Object.keys(a.done||{}).filter(k=>a.done[k]).length:0;return {n,d,wait:Math.max(0,n-d)}};
const soon=a=>{if(!a.meta||!a.meta.due)return false;const n=Math.ceil((Date.parse(a.meta.due)-Date.now())/864e5);return n>=0&&n<=3};
/* 과제 하나의 요약 지표 (현재 과제 A를 잠시 바꿔 계산) */
function asgInfo(a){const st=asgStat(a);if(!a.published)return Object.assign(st,{viol:0,chk:0,sim:null,ai:null,list:[]});
  const keep=A;A=a;const list=subs().map(sub=>{const g=a.grades[sub.name],sim=simOf(sub),rates=g&&g.aiRate||offlineRates(sub,sim),rv=reviewAll(sub,g&&g.aiRate,g&&g.ai);return {sub,g:!!g,sim:sim.rate,ai:aiAll(rates,sub)||0,st:reviewStatus(rv)}});A=keep;
  const avg=(k,L=list)=>L.length?Math.round(L.reduce((x,y)=>x+y[k],0)/L.length):null,gd=list.filter(x=>x.g);
  /* AI 활용률·규정은 채점 초안이 있는 제출물만 셈 (채점 전에는 비워 둠) */
  return Object.assign(st,{viol:gd.filter(x=>x.st==='위반').length,chk:gd.filter(x=>x.st==='확인 필요').length+list.filter(x=>x.sim>=30).length,sim:avg('sim'),ai:gd.length?avg('ai',gd):null,list})}
/* 과제 한 줄 (대시보드 과목 카드, 과목 페이지가 함께 씀) */
function asgRowHtml(a,i,pre){i=i||asgInfo(a);return `<div class="arow"><button class="arow-main" data-act="${a.published?'goEval':'openAsg'}" data-a="${a.id}">
      <span class="arow-h"><span class="arow-t">${pre||''}<b>${esc(a.title||'새 과제')}</b></span>${chip(a.published?'출제됨':'작성 중')}</span>
      <span class="note">${a.plan?esc(TYPES[a.type].label):'생성 전'}${a.meta&&a.meta.due?` · 마감 ${esc(a.meta.due.slice(5).replace('-','/'))} ${dday(a.meta.due)}`:''}</span>
      ${a.published?`<span class="prog2"><span class="bar"><i style="width:${i.n?i.d/i.n*100:0}%"></i></span><span>확정 ${i.d}/${i.n}</span></span>
      <span class="minis"><span>평균 유사도 <b>${i.sim??'-'}%</b></span><span>평균 AI 활용률 <b>${i.ai??'-'}%</b></span><span>위반 <b style="color:${i.viol?'var(--red)':'inherit'}">${i.viol}</b></span></span>`:`<span class="note">눌러서 ${a.plan?'검토 이어 하기':'과제 만들기'}</span>`}</button>
     ${kebab('a:'+a.id,[...(a.published?[['goEval','평가하기',`data-a="${a.id}"`],['goRep','결과지',`data-a="${a.id}"`]]:[]),['editAsg','과제 수정',`data-a="${a.id}"`],['dupAsg','복제',`data-a="${a.id}"`],['delAsg','삭제',`data-a="${a.id}"`,'danger']])}</div>`}
function profHome(){
  const mine=myCourses(),P_=PROFS[S.prof||'A'],rows=mine.flatMap(c=>c.items.map(a=>({c,a,i:asgInfo(a)})));
  /* 할 일: 과제 하나당 한 줄, 급한 순서 */
  const todo=rows.map(({c,a,i})=>{const t=a.title||'새 과제',tags=[];let pri=9,act='openAsg',l='이어 만들기';
    if(!a.plan){tags.push(['mid','아직 만들지 않음']);pri=6;l='과제 만들기'}
    else if(!a.published){tags.push(['mid','출제 전 검토']);pri=5;l='검토하기'}
    else{const chk=i.list.filter(x=>x.st==='확인 필요').length;
      if(i.viol){tags.push(['bad',`AI 규정 위반 ${i.viol}`]);pri=Math.min(pri,0)}
      if(i.wait){tags.push(['',`평가 대기 ${i.wait}`]);pri=Math.min(pri,2)}
      if(chk){tags.push(['mid',`확인 필요 ${chk}`]);pri=Math.min(pri,3)}
      if(soon(a)){tags.push(['bad',`마감 ${dday(a.meta.due)}`]);pri=Math.min(pri,1)}
      act='goEval';l=i.wait?'평가하기':'확인하기'}
    return {c,a,t,tags,pri,act,l}}).filter(x=>x.tags.length).sort((x,y)=>x.pri-y.pri);
  const sum=k=>rows.reduce((x,r)=>x+(r.i[k]||0),0);
  const now=new Date(),wd='일월화수목금토'[now.getDay()],first=(f)=>{const r=rows.find(f);return r?r.a.id:''},
    upcoming=rows.filter(r=>r.a.published&&r.a.meta&&r.a.meta.due&&Date.parse(r.a.meta.due)+864e5>=Date.now()).sort((x,y)=>Date.parse(x.a.meta.due)-Date.parse(y.a.meta.due)).slice(0,5),
    kp=(l,v,c,act,a,sub)=>`<button class="kp" data-act="${act}" ${a?`data-a="${a}"`:''} ${a||act!=='goEval'?'':'disabled'}><span>${l}</span><b style="color:${c||'inherit'}">${v}${sub?`<small>${sub}</small>`:''}</b></button>`;
  return `<div class="dash-h"><div><p class="note" style="margin:0">${esc(P_.dept)} · 2026-2학기 · ${now.getMonth()+1}월 ${now.getDate()}일 (${wd})</p><h1>${esc(P_.name)} 교수님</h1></div><button class="btn" data-act="newCourse">+ 새 과목</button></div>
  <div class="dashgrid">
   <section class="card dl dlw"><h2>다가오는 마감</h2>${upcoming.length?`<ul>${upcoming.map(r=>{const d=new Date(r.a.meta.due);return `<li><button data-act="goEval" data-a="${r.a.id}"><span class="dd"><b>${d.getDate()}</b><small>${d.getMonth()+1}월</small></span><span class="dt"><b>${esc(r.a.title)}</b><small>${esc(r.c.name)} · 제출 ${r.i.n}건</small></span><em class="${soon(r.a)?'bad':''}">${dday(r.a.meta.due)}</em></button></li>`}).join('')}</ul>`:'<p class="note">다가오는 마감이 없습니다.</p>'}</section><aside class="dside"><div class="kpgrid">${kp('평가 대기',sum('wait'),'','goEval',first(r=>r.i.wait),'건')}${kp('AI 규정 위반',sum('viol'),sum('viol')?'var(--red)':'','goEval',first(r=>r.i.viol),'명')}${kp('확인 필요',sum('chk'),sum('chk')?'var(--amber)':'','goEval',first(r=>r.i.chk),'명')}${kp('출제한 과제',rows.filter(r=>r.a.published).length,'','goEval',first(r=>r.a.published),`/ ${rows.length}`)}</div></aside></div>
  <h2 class="sec-t">내 과목</h2>
  <div class="cgrid">${mine.map(c=>`<section class="card ccard"><div class="chead"><div><button class="ctitle-b" data-act="course" data-c="${c.id}" title="강의 설계 열기"><b class="ctitle">${esc(c.name)}</b></button><p class="note" style="margin:0">${esc(c.major||'')} · ${esc(c.term)} · 과제 ${c.items.length}개</p></div>
    ${kebab('c:'+c.id,[['course','강의 설계',`data-c="${c.id}"`],['newAsg','새 과제 만들기',`data-c="${c.id}"`],['editCourse','과목 이름 바꾸기',`data-c="${c.id}"`],['delCourse','과목 삭제',`data-c="${c.id}"`,'danger']])}</div>
    ${c.items.map(a=>asgRowHtml(a,rows.find(r=>r.a===a).i)).join('')||`<button class="btn ghost" data-act="newAsg" data-c="${c.id}">+ 첫 과제 만들기</button>`}</section>`).join('')||empty('과목이 없습니다. 새 과목을 만들어 시작하세요.')}</div>`;
}
/* 더보기(⋯) 메뉴: 한 번에 하나만 열림 */
function kebab(id,items){const open=S.menu===id;return `<div class="kb"><button class="kb-btn" data-act="menu" data-v="${esc(id)}" aria-haspopup="menu" aria-expanded="${open}" aria-label="더보기">⋯</button>${open?`<div class="kb-menu" role="menu">${items.map(([act,l,attr,cls])=>`<button role="menuitem" data-act="${act}" ${attr} class="${cls||''}">${l}</button>`).join('')}</div>`:''}</div>`}
const crumb=(f,where)=>`<div class="crumb"><button class="btn sm backb" data-act="back" title="이전 화면">← 이전</button><button class="btn text" data-act="home">${where}</button><span>›</span><span>${esc(f.c.name)}</span><span>›</span><b>${esc(f.a.title||'새 과제')}</b></div>`;

/* ---------- 교수: 과제 만들기 (5단계) ---------- */
const STEPS=['자료·콘셉트','과제 설계','검토·출제'];
function stepper(){return `<div class="steps">${STEPS.map((s,i)=>`<button data-act="ms" data-i="${i}" ${S.ms===i?'aria-current="step"':''} class="${i<S.ms?'done':''}" ${i>=1&&!A.plan?'disabled':''}><i>${i+1}</i>${s}</button>`).join('')}</div>`}
const goalsHTML=k=>{const g=goals(k).filter(x=>x.trim());return g.length?`<ul class="guide" style="margin:0">${g.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'-'};
const goals=k=>{const m=A.meta=A.meta||{};if(!Array.isArray(m[k]))m[k]=k==='goals'&&m.goal?[m.goal]:[];return m[k]};
function goalList(k,title,hint,tpl){const g=goals(k);return `<div><h2 style="margin-bottom:2px">${title}</h2><p class="note" style="margin:0 0 8px">${hint}</p>
  <ol class="goals">${g.map((x,i)=>`<li><input class="t" data-goal="${k}" data-i="${i}" value="${esc(x)}" aria-label="${title} ${i+1}"><button class="mini" data-act="rmGoal" data-k="${k}" data-i="${i}" aria-label="삭제">×</button></li>`).join('')}</ol>
  <div class="row" style="margin-top:6px"><button class="btn ghost" data-act="addGoal" data-k="${k}">+ 추가</button>${tpl.map(x=>`<button class="hint" data-act="addGoal" data-k="${k}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`}
function step0(){
  const busy=S.busy==='plan'||S.busy==='ideas',ex=Object.entries(DEMO).filter(([,d])=>d.req);
  return `<div class="composer"><h1 style="margin:0 0 4px">${A.plan?'과제를 다시 만들까요?':'어떤 과제를 낼까요?'}</h1><p class="sub" style="margin:0 0 16px">${A.plan?'자료나 요청을 바꾸고 다시 만들면 과제 설계가 새 내용으로 바뀝니다.':'강의 자료를 올리고 하고 싶은 것을 적어 주세요. 몇 단어만 적어도 루비가 나머지를 채웁니다.'}</p>
  <div class="cbox drop" id="drop">
   ${(A.mats||[]).length?`<div class="mchips">${A.mats.map((x,k)=>`<span class="mchip" title="읽은 글자 ${x.text.length.toLocaleString()}자">${ftIcon({kind:(x.name.match(/\.(\w+)$/)||[,''])[1].toLowerCase()})}${esc(x.name)}<button data-act="rmMat" data-i="${k}" aria-label="삭제">×</button></span>`).join('')}</div>`:''}
   <textarea id="reqbox" data-bind="req" aria-label="과제 요청" placeholder="예: 방화벽·IDS 로그로 침해 여부를 판단하는 보고서 과제. 꼭 볼 점이나 조건(팀 과제, AI 최소한 등)도 함께 적어 주세요.">${esc(A.req)}</textarea>
   <div class="typeahead" id="ghost" aria-live="polite">${A.ghost?`<span>${esc(A.ghost)}</span><kbd>Tab</kbd> 넣기`:''}</div>
   <div class="cbar"><label class="attach">${S.busy==='file'?spin('읽는 중'):`${ico('file')} 자료 첨부`}<input type="file" id="files" multiple accept=".pdf,.docx,.pptx,.txt,.md,.csv" hidden></label>
    <span class="note">PDF, DOCX, PPTX · 끌어다 놓아도 됩니다</span>
    <button class="btn" data-act="plan" style="margin-inline-start:auto" ${S.busy?'disabled':''}>${busy?spin(S.busy==='ideas'?'아이디어 찾는 중':'과제 만드는 중'):A.plan?'다시 만들기':'과제 만들기'}</button></div></div>
  ${busy?`<div class="rubi-busy">${rubi(60,'think')}<span>${S.busy==='ideas'?'과제 아이디어를 찾는 중입니다':'과제를 설계하는 중입니다'}</span></div>${S.busy==='plan'?`<ol class="prog" id="prog">${['자료 읽기','과제 유형 분류','제출 항목·가이드라인 설계','AI 사용 규정 설정','평가 기준 생성'].map((x,i)=>`<li class="${i<S.pstep?'done':i===S.pstep?'now':''}">${x}</li>`).join('')}</ol>`:''}`:''}
  ${(A.sugs||[]).length?`<div class="sugs" id="sugs"><p class="note" style="margin:0 0 6px">${rubi(26,'hi')} ${A.sugsOff?'요청 예시':'과목과 자료에 맞춘 요청'} · 누르면 입력란에 들어갑니다.</p>${A.sugs.map((x,i)=>`<button class="sug" data-act="useSug" data-i="${i}"><b>${esc(x.label)}</b><span>${esc(x.text)}</span></button>`).join('')}</div>`:''}
  ${(A.ideas||[]).length?`<h2 class="sec-t">과제 아이디어 <span class="note" style="font-weight:400">하나를 고르면 그 내용으로 과제를 만듭니다</span></h2><div class="ideas">${A.ideas.map((x,i)=>`<button class="card idea" data-act="pickIdea" data-i="${i}" ${S.busy?'disabled':''}><span class="note">${esc(x.kind||'')}</span><b>${esc(x.title)}</b><span>${esc(x.summary)}</span><span class="note">제출물: ${esc(x.deliverable||'')}</span><span class="note">${esc(x.why||'')}</span></button>`).join('')}</div>`:''}
</div>`;
}
function step2(){
  const p=A.plan;
  return `<div class="card hrow" style="align-items:center;margin-bottom:16px"><div style="flex:1;min-width:240px"><label for="t-title">과제명</label><input class="t" id="t-title" data-bind="title" value="${esc(A.title)}"></div>
   <div><label for="t-type">과제 유형 <span class="note">AI 자동 분류</span></label><select id="t-type" data-bind="type" style="min-width:180px">${Object.entries(TYPES).map(([k,x])=>`<option value="${k}" ${k===A.type?'selected':''}>${x.label}</option>`).join('')}</select></div></div>
  <div class="flow4">${p.items.map((it,k)=>`<button class="fcard lv-${(it.ai.level||'').split(' ')[0]}" data-act="jump" data-i="${k}"><span class="fn">${k+1}</span><b>${esc(it.name)}</b><span class="fm">${ico(KIND_IC[it.kind||'글'])}${esc(it.kind||'글')}<em>${ico(chipIcon(it.ai.level))}${esc(it.ai.level)}</em></span></button>`).join('<i class="farrow" aria-hidden="true">→</i>')}</div>
  <div class="side"><div><h2>평가 요소 점검</h2>${p.elements.length?p.elements.map((e,k)=>`<div class="icard"><div class="top">${chip(e.status)}<b>${esc(e.name)}</b></div><p class="note" style="margin:6px 0 0">${esc(e.comment)}</p>${e.suggestion?`<p class="sg" style="margin:4px 0 0">구체화: ${esc(e.suggestion)}</p>`:''}
    ${e.status!=='명확'?`<div class="pills" style="margin-top:8px"><button data-act="emode" data-i="${k}" data-v="open" aria-pressed="${e.mode==='open'}">학생 재량</button><button data-act="emode" data-i="${k}" data-v="spec" aria-pressed="${e.mode==='spec'}">구체화</button></div>`:''}</div>`).join(''):'<p class="note">점검 결과가 없습니다.</p>'}</div>
  <div><div class="hrow"><h2 style="margin:0">제출 항목</h2><button class="btn ghost" data-act="addItem">+ 항목 추가</button></div>
   ${p.items.map((it,k)=>`<div class="icard" id="item-${k}"><div class="top"><span class="num-badge">${k+1}</span><input class="t" data-item="${k}" data-f="name" value="${esc(it.name)}" aria-label="항목명" style="flex:1;font-weight:700"><button class="mini" data-act="delItem" data-i="${k}" aria-label="삭제">×</button></div>
    <div class="f2" style="margin-top:8px"><div><label>내용</label><input class="t" data-item="${k}" data-f="desc" value="${esc(it.desc)}"></div><div><label>형식·분량</label><input class="t" data-item="${k}" data-f="format" value="${esc(it.format)}"></div></div>
    <div class="row" style="margin:8px 0 0;align-items:flex-end"><div><label>제출 형식</label><div class="pills">${KINDS.map(x=>`<button data-act="kind" data-i="${k}" data-v="${x}" aria-pressed="${(it.kind||'글')===x}">${x}</button>`).join('')}</div></div>
     ${['글','코드'].includes(it.kind||'글')?`<div style="width:130px"><label>최대 글자 수</label><input class="t" type="number" min="0" step="100" data-item="${k}" data-f="limit" value="${esc(it.limit||'')}" placeholder="제한 없음" style="min-height:36px;font-size:14px"></div>`:''}
     <button class="btn text" data-act="preview" data-i="${k}" style="margin-inline-start:auto">학생 화면 미리보기</button></div>
    <label style="margin-top:8px">작성 가이드라인 <span class="note">한 줄에 하나씩</span></label><textarea data-guide="${k}" style="min-height:${Math.max(72,((it.guide||[]).length+1)*24)}px;font-size:14px" placeholder="학생이 이 항목에 꼭 담아야 할 내용">${esc((it.guide||[]).join('\n'))}</textarea>
    <div class="airow"><span class="note">AI 사용</span>${chip(it.ai.level)}<span class="note" style="flex:1">${esc(ruleText(it))}</span><button class="btn text" data-act="ms" data-i="2">AI 규정에서 바꾸기</button></div></div>`).join('')}
  </div></div>`;
}
function stepAI(){
  const p=A.plan,P_=p.policy;
  return `<div class="card"><div class="hrow" style="margin:0;align-items:center"><h2 style="margin:0">항목별 허용 활동</h2><button class="btn ghost" data-act="aiFit" ${S.busy?'disabled':''} title="장마다 성격에 맞게 AI가 허용 범위를 정합니다">${S.busy==='aifit'?spin('맞추는 중'):'✦ 자동 맞추기'}</button></div><p class="note" style="margin:2px 0 12px">칸을 눌러 허용과 금지를 바꿉니다. 수준을 고르면 그 수준의 기본 활동으로 채워집니다.</p>
   <div class="scroll"><table class="aim"><thead><tr><th>제출 항목</th>${ACTS.map(a=>`<th title="${esc(a.hint)}">${esc(a.label)}</th>`).join('')}</tr></thead><tbody>
   ${p.items.map((it,k)=>`<tr><th scope="row"><b>${k+1}. ${esc(it.name)}</b><div class="pills sm">${LEVELS.map(l=>`<button class="l-${l.split(' ')[0]}" data-act="lv" data-i="${k}" data-v="${l}" aria-pressed="${l===it.ai.level}">${l}</button>`).join('')}</div>
     ${it.ai.why?`<span class="note rulek">${ico('spark')} ${esc(it.ai.why)}</span>`:''}<textarea class="t rulebox" rows="1" data-item="${k}" data-f="rule" placeholder="추가 조건" aria-label="${esc(it.name)} 추가 조건">${esc(it.ai.rule)}</textarea>${it.ai.ruleAuto?'<span class="note rulek">자동으로 넣은 조건 · 고쳐 쓸 수 있음</span>':''}</th>
    ${ACTS.map(a=>{const on=it.ai.acts.includes(a.id);return `<td><button class="cell${on?' on':''}" data-act="actTog" data-i="${k}" data-v="${a.id}" aria-pressed="${on}" aria-label="${esc(it.name)} ${esc(a.label)} ${on?'허용':'금지'}">${on?ico('ok'):ico('ban')}</button></td>`}).join('')}</tr>`).join('')}
   </tbody></table></div>
   <div class="legend"><span>${ico('ok','okc')} 허용</span><span style="color:var(--red)">${ico('ban')} 금지</span><span>초안 작성, 결과물 생성, 자료·이미지 생성은 학생이 직접 해야 하는 부분을 대신할 수 있어 기본으로 막혀 있습니다.</span></div></div>
  <div class="card" style="margin-top:16px"><div class="hrow" style="margin-bottom:6px"><h2 style="margin:0">학생에게 보일 AI 사용 안내</h2><span class="note">설정을 바꾸면 안내문에 자동 반영됩니다.</span></div><pre class="brief" id="aibrief">${esc(aiBriefText())}</pre></div>`;
}
/* 평가 기준: 배점 막대 경계를 끌거나 슬라이더로 조정 (합계 100 유지), 세부 기준은 접어 둠 */
const WPAL=['#1f2a24','#2f7a5c','#7fb79a','#c6a15b','#5b7fa6','#a7736a','#8c8f5a','#6f5f8f'];const WCOL=i=>WPAL[i%WPAL.length];
const wfill=(v,n,c)=>{const p=((+v||1)-1)/Math.max(1,99-(n-1))*100;return `background:linear-gradient(to right,${c||'var(--ink)'} ${p}%,var(--panel) ${p}%)`};
function wbar(r){const R=64,C=2*Math.PI*R,tot=sumW(r)||1;let off=0;
  const arcs=r.map((x,i)=>{const len=(+x.weight||0)/tot*C,g=r.length>1?1.5:0,el=`<circle cx="90" cy="90" r="${R}" fill="none" stroke="${WCOL(i)}" stroke-width="26" stroke-dasharray="${Math.max(0,len-g)} ${C-Math.max(0,len-g)}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"><title>${esc(x.name)} ${x.weight}점</title></circle>`;off+=len;return el}).join('');
  return `<svg class="wdonut" id="wbar" viewBox="0 0 180 180" role="img" aria-label="배점 분포">${arcs}<text x="90" y="88" text-anchor="middle" class="dn-v">${sumW(r)}</text><text x="90" y="108" text-anchor="middle" class="dn-k">점 · ${r.length}개 요소</text></svg>`}
function normW(){const r=A.plan.rubric;r.forEach(x=>x.weight=Math.max(1,Math.round(+x.weight||0)));let d=100-sumW(r);while(d!==0&&r.length){const t=d>0?r.slice().sort((a,b)=>a.weight-b.weight)[0]:r.slice().sort((a,b)=>b.weight-a.weight)[0];if(d<0&&t.weight<=1)break;t.weight+=d>0?1:-1;d+=d>0?-1:1}}
function step3(){normW();
  const r=A.plan.rubric,tot=sumW(r),used=new Set(r.map(x=>x.name));A.wlock=A.wlock||{};
  return `<div class="card rubed"><div class="hrow" style="align-items:center"><div><h2 style="margin:0">배점</h2><p class="note" style="margin:2px 0 0">슬라이더를 움직이면 나머지 요소가 비율대로 맞춰져 합계는 늘 100점입니다.</p></div>
</div>
   <div class="wsplit"><div id="wbarwrap">${wbar(r)}</div>
   <div class="wrows">${r.map((x,k)=>{const L=lvTexts(x);return `<div class="wrow">
     <div class="wrow-h"><i class="wdot" style="background:${WCOL(k)}"></i><input class="wname" data-rn="${k}" value="${esc(x.name)}" aria-label="평가 요소 이름"><input type="range" class="wrange" min="1" max="${100-(r.length-1)}" step="1" value="${+x.weight||0}" data-wr="${k}" aria-label="${esc(x.name)} 배점" style="${wfill(x.weight,r.length,WCOL(k))}"><b class="wval" id="wv${k}">${+x.weight||0}<small>점</small></b>
      ${kebab('r:'+k,[['delR','이 요소 삭제',`data-i="${k}"`,'danger']])}</div>
     <details class="wcrit"><summary>기준 펼치기 <span class="note">${esc(x.desc||x.high||'')}</span></summary><div class="wcrit-b">
      <label>무엇을 보는가</label><input class="t" data-rd="${k}" data-f="desc" value="${esc(x.desc||'')}" placeholder="예: 공격 유형과 성공 여부를 로그 근거로 판단했는가">
      <div class="lv4">${LVL.map((l,j)=>`<div><label>${l}</label><textarea data-lv="${k}:${j}">${esc(L[j]||'')}</textarea></div>`).join('')}</div>
      <label>체크포인트 <span class="note">한 줄에 하나씩</span></label><textarea data-ckl="${k}" style="min-height:70px">${esc((x.checks||[]).join('\n'))}</textarea></div></details></div>`}).join('')}</div></div>
   <div class="row"><button class="btn ghost" data-act="aiCrit" ${S.busy?'disabled':''}>${S.busy==='crit'?spin('찾는 중'):'+ 평가 요소 추가'}</button><span class="note">과제 목차와 지금 기준을 보고 빠진 요소를 AI가 만들어 넣습니다. 배점은 가장 큰 요소에서 덜어 옵니다.</span></div></div>`;
}
function stepInfo(){
  const M_=A.meta||{};
  return `  <div class="card"><h2>기본 정보</h2><div class="f2">
   <div><label for="b-title">과제명</label><input class="t" id="b-title" data-bind="title" value="${esc(A.title)}"></div>
   <div><label for="b-due">제출 기한</label><input class="t" type="date" id="b-due" data-bind="meta.due" value="${esc(M_.due||'')}"></div>
   <div><label for="b-grade">학년</label><select id="b-grade" data-bind="meta.grade">${['1학년','2학년','3학년','전공심화'].map(x=>`<option ${x===M_.grade?'selected':''}>${x}</option>`).join('')}</select></div>
   <div><label>수행 방식</label><div class="pills">${['개인','팀'].map(x=>`<button data-act="work" data-v="${x}" aria-pressed="${x===M_.work}">${x}</button>`).join('')}</div></div></div></div>
  <div class="card" style="margin-top:16px"><div class="f2">
   ${goalList('goals','학습 목표','이 과제를 마치면 학생이 할 수 있게 되는 것',['~을 이해하고 설명할 수 있다','~을 적용해 문제를 해결할 수 있다','~을 분석하고 평가할 수 있다'])}
   ${goalList('tasks','과제 목표','학생이 이 과제에서 수행하고 산출해야 하는 것',['~을 직접 수행하고 기록한다','~을 비교해 최적안을 제시한다','~을 보고서로 정리한다'])}</div>
</div><div style="margin-top:16px"></div>`+step4();
}
/* 작은 달력: 날짜를 누르면 기한으로 정함 */
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function calendar(due){const today=new Date();today.setHours(0,0,0,0);const base=S.calM?new Date(S.calM+'-01'):due?new Date(due):today,y=base.getFullYear(),m=base.getMonth();
  const first=new Date(y,m,1),start=first.getDay(),days=new Date(y,m+1,0).getDate(),cells=[];for(let i=0;i<start;i++)cells.push('<span></span>');
  for(let d=1;d<=days;d++){const dt=new Date(y,m,d),v=ymd(dt),past=dt<today;cells.push(`<button data-act="setDue" data-v="${v}" class="${v===due?'on':''}${+dt===+today?' td':''}" ${past?'disabled':''}>${d}</button>`)}
  const quick=[[7,'1주 뒤'],[14,'2주 뒤'],[21,'3주 뒤']].map(([n,l])=>{const d=new Date(today);d.setDate(d.getDate()+n);return `<button class="hint" data-act="setDue" data-v="${ymd(d)}">${l}</button>`}).join('');
  return `<div class="cal"><div class="cal-h"><button data-act="calMove" data-v="-1" aria-label="이전 달">‹</button><b>${y}년 ${m+1}월</b><button data-act="calMove" data-v="1" aria-label="다음 달">›</button></div>
   <div class="cal-g">${['일','월','화','수','목','금','토'].map(x=>`<i>${x}</i>`).join('')}${cells.join('')}</div><div class="chips" style="margin-top:8px">${quick}</div></div>`}
/* 3단계: 학생에게 보이는 내용 + 출제 전 확인 (기한·수행 방식만 여기서 정함) */
function stepPub(){const p=A.plan,M_=A.meta=A.meta||{},ok=pubChecks().every(c=>c.ok||!c.must),f=findA(A.id);
  return `<div class="grid pubgrid"><section class="card"><h2>학생에게 보이는 내용</h2>
    <dl class="kv"><dt>과제</dt><dd>${esc(A.title)}</dd><dt>과목</dt><dd>${esc(f.c.name)}</dd><dt>학습 목표</dt><dd>${goalsHTML('goals')}</dd></dl>
    <table style="margin-top:12px"><thead><tr><th>장</th><th>AI 사용</th></tr></thead><tbody>${p.items.map(it=>`<tr><td>${esc(it.name)}<br><span class="note">${esc(it.format||'')}</span></td><td>${chip(it.ai.level)}</td></tr>`).join('')}</tbody></table>
    <p class="note" style="margin:10px 0 0">평가 기준 ${p.rubric.map(r=>`${esc(r.name)} ${r.weight}`).join(' · ')}</p>
    <div class="filecard" style="margin-top:14px"><span class="ftype ft-docx">DOCX</span><div><b>${esc(A.title)}_보고서양식.docx</b><p class="note" style="margin:2px 0 0">장 제목과 작성 안내가 든 양식이 함께 나갑니다.</p></div><button class="btn ghost" data-act="dlTmpl">미리 받기</button></div>
    <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="briefPop">공지 안내문 보기</button><button class="btn ghost" data-act="brief">학생 화면으로 보기</button></div></section>
   <section class="card"><h2>출제 전 확인</h2>
    <div class="pubset"><div class="calbox"><span class="calk">제출 기한 <b>${M_.due?`${esc(M_.due.replace(/-/g,". "))} ${dday(M_.due)}`:'정하지 않음'}</b></span>${calendar(M_.due)}</div><label>수행 방식<span class="pills sm">${['개인','팀'].map(x=>`<button data-act="work" data-v="${x}" aria-pressed="${x===(M_.work||'개인')}">${x}</button>`).join('')}</span></label></div>
    <ul class="checks">${pubChecks().map((c,i)=>`<li class="${c.ok?'ok':c.must?'bad':'warn'}"><span>${c.ok?'✓':c.must?'!':'·'}</span><span class="ckt">${esc(c.t)}${!c.ok&&c.hint?` <em class="note">${esc(c.hint)}</em>`:''}</span>${c.tog?`<button class="btn text" data-act="logReq">${p.policy.log==='필수'?'쓴 경우만 받기':'필수로 받기'}</button>`:''}${!c.ok&&c.fix?`<button class="btn text" data-act="fixCheck" data-i="${i}" ${S.busy?'disabled':''}>${S.busy==='fix'&&S.fixI===i?spin('고치는 중'):(c.fixL||'고치기')}</button>`:!c.ok&&c.go?`<button class="btn text" data-act="goTab" data-v="${c.go}">보기</button>`:''}</li>`).join('')}</ul>
    ${A.published?'':`<div class="row"><button class="btn" data-act="publish" ${ok?'':'disabled'}>출제하기</button>${ok?'':'<span class="note" style="color:var(--red)">! 항목을 먼저 해결해 주세요.</span>'}</div>`}</section></div>`}
/* 출제 전 확인: 만든 결과를 자동 점검. 빠진 곳만 '고치기'(AI가 채움) */
function pubChecks(){const p=A.plan,M_=A.meta||{},R=p.rubric,I=p.items;
  const thinR=R.filter(r=>(r.checks||[]).length<2),thinI=I.filter(i=>(i.guide||[]).length<2),loose=I.filter(i=>!linkedRubric(i).length);
  return [
  {t:`평가 기준 배점 합계 ${sumW(R)}점`,ok:sumW(R)===100,must:true},
  {t:`장 ${I.length}개 · 평가 요소 ${R.length}개`,ok:I.length>0&&R.length>0,must:true},
  {t:'제출 기한',ok:!!M_.due,must:true,hint:'달력에서 날짜를 골라 주세요'},
  {t:thinR.length?`확인 항목이 1개 이하인 평가 요소: ${thinR.map(r=>r.name).join(', ')}`:'평가 요소마다 확인 항목 2개 이상',ok:!thinR.length,fix:thinR.map(r=>`'${r.name}' 체크포인트를 2개 더 추가`)},
  {t:thinI.length?`작성 가이드가 1개 이하인 장: ${thinI.map(i=>i.name).join(', ')}`:'장마다 작성 가이드 2개 이상',ok:!thinI.length,fix:thinI.map(i=>`'${i.name}' 작성 가이드를 더 구체적으로`)},
  {t:loose.length?`평가 기준과 이어지지 않은 장: ${loose.map(i=>i.name).join(', ')}`:'모든 장이 평가 기준과 이어짐',ok:!loose.length,fix:['__link'],fixL:'자동 연결'},
  {t:'안내문에 AI 사용 규정 반영',ok:(p.brief||'').includes(aiBriefText()),fix:['__brief']},
  {t:p.policy.log==='필수'?'AI 대화 기록: 필수 제출':'AI 대화 기록: AI를 쓴 경우 제출',ok:true,tog:1}]}
function step4(){
  const p=A.plan,M_=A.meta||{},ok=pubChecks().every(c=>c.ok||!c.must);
  return `<div class="grid"><div class="card"><h2>학생에게 보이는 내용</h2>
   <dl class="kv"><dt>과제</dt><dd>${esc(A.title)}</dd><dt>대상</dt><dd>${esc(M_.grade||'')} · ${esc(M_.work||'개인')} 과제</dd><dt>기한</dt><dd>${esc(M_.due||'미정')}</dd><dt>학습 목표</dt><dd>${goalsHTML('goals')}</dd><dt>과제 목표</dt><dd>${goalsHTML('tasks')}</dd></dl>
   <table style="margin-top:12px"><thead><tr><th>제출 항목</th><th>AI 사용</th></tr></thead><tbody>${p.items.map(it=>`<tr><td>${esc(it.name)}<br><span class="note">${esc(ruleText(it))}</span></td><td>${chip(it.ai.level)}</td></tr>`).join('')}</tbody></table>
   <p class="note" style="margin-top:12px">평가 기준은 '과제 설계' 단계의 과제 내용에서 고칩니다.</p>
   <h2 style="margin-top:20px">보고서 양식 파일</h2><div class="filecard"><span class="ftype ft-docx">DOCX</span><div><b>${esc(A.title)}_보고서양식.docx</b><p class="note" style="margin:2px 0 0">장 제목 ${p.items.length}개와 장별 작성 안내가 들어 있습니다. 출제하면 학생 제출 화면에 함께 나갑니다.</p></div><button class="btn ghost" data-act="dlTmpl">미리 받기</button></div></div>
  <div class="card"><h2>공지 안내문</h2><textarea data-bind="plan.brief" style="min-height:320px" aria-label="안내문">${esc(p.brief)}</textarea>
   <h2 style="margin-top:16px">출제 전 확인</h2><ul class="checks">${pubChecks().map(c=>`<li class="${c.ok?'ok':c.must?'bad':'warn'}"><span>${c.ok?'✓':c.must?'!':'·'}</span>${esc(c.t)}${!c.ok&&c.go!==undefined?` <button class="btn text" data-act="goTab" data-v="${c.go}" style="padding:0;min-height:22px">고치기</button>`:''}</li>`).join('')}</ul>
   <div class="row"><button class="btn" data-act="publish" ${ok?'':'disabled'}>${A.published?'수정 반영':'출제하기'}</button>${ok?'':'<span class="note" style="color:var(--red)">필수 항목을 먼저 해결해 주세요.</span>'}</div></div></div>`;
}
/* 2단계: 생성된 과제를 문서로 보고, 말로 다듬고, 필요하면 직접 고침 */
const briefOverview=b=>{const t=String(b||''),m=t.match(/\[과제 개요\]\n([\s\S]*?)(\n\n\[|$)/);return (m?m[1]:t.split(/\n\n/)[0]).trim()};
/* 미리보기 = 편집: 글자를 누르면 그 자리에서 고침 (data-ed 경로, 포커스가 빠질 때 저장) */
const ed=(path,txt,ph,tag='span',cls='')=>`<${tag} class="ed ${cls}" contenteditable="true" spellcheck="false" data-ed="${path}" data-ph="${esc(ph||'')}">${esc(txt||'')}</${tag}>`;
function planPreview(){const p=A.plan,f=findA(A.id),M_=A.meta||{};
  return `<article class="sheet edsheet" style="margin-top:0"><header class="sheet-h"><div><p class="sheet-k">${esc(TYPES[A.type].label)} · 학생에게 보일 모습 · 글자를 누르면 바로 고칠 수 있습니다</p><h1>${ed('title',A.title,'과제명')}</h1><p class="note">${esc(f.c.name)} · ${esc(M_.work||'개인')} 과제 · 마감 ${esc(M_.due||'미정')}</p></div></header>
   <section><h2>과제 개요</h2>${ed('ov',briefOverview(p.brief),'과제 개요','p','ovp')}${A.focus?`<p class="note" style="margin:8px 0 0">핵심 요점: ${esc(A.focus)}</p>`:''}</section>
   <section><h2>보고서 목차</h2><ol class="pvtoc">${p.items.map((it,k)=>`<li class="edit-it"><div class="toc-h"><b>${ed(`it:${k}:name`,it.name,'장 이름')}</b><span class="toc-r">${chip(it.ai.level)}<button class="mini" data-act="delItem" data-i="${k}" aria-label="${esc(it.name)} 장 삭제" title="장 삭제">×</button></span></div>
     <p class="note" style="margin:2px 0 4px">${ed(`it:${k}:desc`,it.desc,'무엇을 쓰는 장인지')} · ${ed(`it:${k}:format`,it.format,'형식·분량')} · <select class="kindsel" data-kind="${k}" aria-label="제출 형식">${KINDS.map(x=>`<option ${(it.kind||'글')===x?'selected':''}>${x}</option>`).join('')}</select></p>
     <ul class="guide">${(it.guide||[]).map((g,j)=>`<li>${ed(`it:${k}:g:${j}`,g,'작성 가이드')}</li>`).join('')}<li class="addg"><button class="linkbtn" data-act="addGuide" data-i="${k}">+ 가이드 추가</button></li></ul>
     <p class="note" style="margin:4px 0 0">AI: ${esc(ruleText(it))} <button class="btn text" data-act="mtab" data-v="ai" style="padding:0;min-height:22px">바꾸기</button></p></li>`).join('')}</ol>
     <div style="margin-top:14px"><button class="btn ghost" data-act="addItem">+ 장 추가</button></div></section>
   <section><h2>평가 기준 <span class="note" style="font-weight:400">${courseOf(A)&&courseOf(A).cplan?'과목 학습 성과에 연결된 기준 · ':''}슬라이더로 배점 조정</span></h2>${(normW(),'')}
    <div class="wsplit nodonut"><div class="wrows">${p.rubric.map((x,k)=>{const L=lvTexts(x);return `<div class="wrow edit-it">
     <div class="wrow-h"><i class="wdot" style="background:${WCOL(k)}"></i><b class="wname2">${ed(`r:${k}:name`,x.name,'평가 요소')}</b><input type="range" class="wrange" min="1" max="${100-(p.rubric.length-1)}" step="1" value="${+x.weight||0}" data-wr="${k}" aria-label="${esc(x.name)} 배점" style="${wfill(x.weight,p.rubric.length,WCOL(k))}"><b class="wval" id="wv${k}">${+x.weight||0}<small>점</small></b><button class="mini" data-act="delR" data-i="${k}" aria-label="${esc(x.name)} 삭제" title="요소 삭제">×</button></div>
     <p class="note" style="margin:4px 0 2px 24px">${x.clo&&courseOf(A)&&courseOf(A).cplan?`<span class="clo-tag ml0" title="과목 학습 성과">${esc(x.clo)} ${esc(outName(courseOf(A),x.clo))}</span>`:''}${ed(`r:${k}:desc`,x.desc||x.high,'무엇을 보는지')}</p>
     <ul class="guide cks" style="margin-left:24px">${(x.checks||[]).map((c,j)=>`<li>${ed(`r:${k}:c:${j}`,c,'확인 항목')}</li>`).join('')}<li class="addg"><button class="linkbtn" data-act="addCk" data-i="${k}">+ 확인 항목</button></li></ul>
     <details class="wcrit" style="margin-left:24px"><summary>수준별 기준 (탁월·우수·보통·미흡)</summary><div class="lv4" style="margin-top:6px">${LVL.map((l,j)=>`<div><label>${l}</label><textarea data-lv="${k}:${j}">${esc(L[j]||'')}</textarea></div>`).join('')}</div></details></div>`}).join('')}</div></div>
    <div class="row"><button class="btn ghost" data-act="aiCrit" ${S.busy?'disabled':''}>${S.busy==='crit'?spin('찾는 중'):'+ 평가 요소 추가'}</button><span class="note">빠진 요소를 AI가 만들어 넣고 배점은 가장 큰 요소에서 덜어 옵니다.</span></div></section>
   <section><h2>AI 사용 규정</h2><p style="margin:0">장별 허용 활동은 목차에 표시됨 · 대화 기록 ${esc(p.policy.log)} · 위반 시 ${esc(p.policy.penalty)}</p></section></article>`}
function stepReview(){if(['items','rub','pub'].includes(S.mtab))S.mtab='pv';const p=A.plan,tab=S.mtab||'pv',busy=S.busy==='refine';
  const quick=[];
  const open=true,last=(A.refines||[]).slice(-1)[0];
  const bar=`<section class="card refine${open?'':' closed'}"><div class="refine-h"><div class="tipsbtn">${rubi(28,'hi')} <b>종합 검토</b> <span class="note">${S.tipBusy?spin('제안을 고르는 중'):`루비가 과제 전체를 보고 고칠 만한 곳 ${quick.length}개를 골랐습니다`}</span></div>
     ${last?`<span class="note rlast" title="${esc(last.changes.join(' · '))}">최근 반영 ${esc(last.at)} · ${esc(last.q)}</span>`:''}</div>
   ${open?`<ul class="tiplist">${(S.tipShown||quick).map(x=>{const q_=S.tipQ||[],now=S.applyQ===x,wait=q_.includes(x)&&!now,done=(S.tipDone||[]).includes(x);return `<li class="${now?'sel':''}${done?' done':''}"><button data-act="rqHint" data-v="${esc(x)}" data-list="${esc(JSON.stringify(S.tipShown||quick))}" ${done||q_.includes(x)?'disabled':''} title="누르면 바로 반영">${esc(x)}</button><span class="note">${now?spin('반영 중'):wait?'대기':done?'반영됨':'반영'}</span></li>`}).join('')}</ul>
`:''}</section>`;
  const tabs=[['pv','과제 내용'],['ai','AI 규정']];
  const body=tab==='ai'?stepAI():planPreview();
  const ok=pubChecks().every(c=>c.ok||!c.must);
  if(S.ms===2)return `<div class="hrow" style="align-items:center;margin-bottom:14px"><div><h2 style="margin:0">검토·출제</h2><p class="note" style="margin:2px 0 0">학생에게 보일 내용을 확인하고, 기한을 정해 출제합니다.</p></div>${A.published?'<span class="pubok">✓ 출제됨 · 고친 내용은 바로 반영됩니다</span>':`<button class="btn" data-act="publish" ${ok?'':'disabled'}>출제하기</button>`}</div>${stepPub()}`;
  return `<div class="dtabs ptabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" data-act="mtab" data-v="${k}" aria-selected="${tab===k}">${l}</button>`).join('')}</div><div style="margin-top:14px">${body}</div>`}
function profMake(){
  const body=[step0,stepReview,stepReview][Math.min(S.ms,2)]();
  return `${stepper()}${body}${S.ms===0?'':`<div class="foot"><button class="btn ghost" data-act="ms" data-i="${S.ms-1}">← ${STEPS[S.ms-1]}</button>${S.ms===1?`<button class="btn" data-act="ms" data-i="2">다음: 검토·출제 →</button>`:''}</div>`}`;
}

/* ---------- 교수: 평가 (목록 + 탭) ---------- */
const ftIcon=d=>d?`<span class="ftype sm ft-${esc(d.kind)}">${esc((d.kind||'').toUpperCase())}</span>`:'<span class="ftype sm">-</span>';
const dot=st=>`<i class="sdot ${st==='위반'?'bad':st==='확인 필요'?'mid':'ok'}" title="AI 규정 ${esc(st)}"></i>`;
function profEval(){
  if(!A.published)return empty('과제를 출제하면 학생 제출물을 평가할 수 있습니다.');
  const info=asgInfo(A),list=info.list;if(!list.length)return empty('아직 제출물이 없습니다.');
  if(!list.find(x=>x.sub.name===A.sel))A.sel=list[0].sub.name;
  let shown=list.slice();if(S.flt&&S.flt.startsWith('c:'))shown=shown.filter(x=>x.sub.cls===S.flt.slice(2));if(S.flt==='flag')shown=shown.filter(x=>(x.g&&x.st!=='준수')||x.sim>=30);if(S.srt==='ai')shown.sort((p,q)=>q.ai-p.ai);if(S.srt==='sim')shown.sort((p,q)=>q.sim-p.sim);
  const cur=list.find(x=>x.sub.name===A.sel);
  const bar=`<div class="evbar"><div class="evk"><span>제출</span><b>${info.n}</b></div><div class="evk"><span>확정</span><b>${info.d}<small> / ${info.n}</small></b><span class="kmeter"><i style="width:${info.n?info.d/info.n*100:0}%"></i></span></div><div class="evk"><span>평균 유사도</span><b>${info.sim}%</b></div><div class="evk"><span>평균 AI 활용률</span><b>${info.ai==null?'—':info.ai+'%'}</b></div><div class="evk"><span>AI 규정 위반</span><b style="color:${info.viol?'var(--red)':'inherit'}">${info.ai==null?'—':info.viol}</b></div>
   <div class="evact"><button class="btn text" data-act="crit">검사 기준</button><button class="btn" data-act="gradeAll" ${S.busy?'disabled':''} title="아직 채점하지 않은 제출물마다 AI가 점수 초안·근거·확인 질문을 만듭니다.">${S.busy==='all'?spin(`채점 중 ${S.allN||0}/${list.length}`):'채점'}</button></div></div>`;
  const state=x=>{if(S.busy&&S.gradingAsg===A.id&&(S.gradingFor===x.sub.name||(S.gradingFor==='*'&&!A.grades[x.sub.name])))return `<span class="spill mid">${spin('분석 중')}</span>`;const dn=A.done&&A.done[x.sub.name],sc=(A.scores[x.sub.name]||[]).reduce((p,q)=>p+(+q||0),0);return dn?`<b>${sc}</b>점 <span class="spill ok">확정</span>`:A.grades[x.sub.name]?`${sc}점 <span class="spill mid">초안</span>`:'<span class="spill">평가 전</span>'};
  const meter=(v,c)=>`<span class="mtr"><i><u style="width:${Math.min(100,v)}%;background:${c}"></u></i><b>${v}%</b></span>`;
  if(!S.evd)return bar+`<section class="card evlist"><div class="hrow" style="margin:0 0 6px;align-items:center"><h2 style="margin:0">제출물 ${list.length}건</h2><div class="row" style="margin:0"><div class="pills"><button data-act="flt" data-v="" aria-pressed="${!S.flt}">전체</button>${[...new Set(list.map(x=>x.sub.cls).filter(Boolean))].sort().map(c=>`<button data-act="flt" data-v="c:${esc(c)}" aria-pressed="${S.flt==='c:'+c}">${esc(c)} ${list.filter(x=>x.sub.cls===c).length}</button>`).join('')}<button data-act="flt" data-v="flag" aria-pressed="${S.flt==='flag'}">확인 필요 ${list.filter(x=>(x.g&&x.st!=='준수')||x.sim>=30).length}</button></div>
     <select id="srt" aria-label="정렬" style="width:auto;min-height:32px;font-size:13px"><option value="" ${!S.srt?'selected':''}>이름순</option><option value="ai" ${S.srt==='ai'?'selected':''}>AI 활용률순</option><option value="sim" ${S.srt==='sim'?'selected':''}>유사도순</option></select></div></div>
    <table class="etab"><thead><tr><th>학생</th><th>보고서</th><th>유사도</th><th>AI 활용률 <small>추정</small></th><th>AI 규정</th><th>점수</th></tr></thead><tbody>
    ${shown.map(x=>`<tr class="click" data-act="pick" data-n="${esc(x.sub.name)}"><td><b>${esc(x.sub.name)}</b>${x.sub.cls?` <span class="note">${esc(x.sub.cls)}</span>`:''}</td><td>${ftIcon(x.sub.doc)} <span class="note">${x.sub.doc?`${x.sub.doc.pages}${x.sub.doc.kind==='pptx'?'장':'쪽'}`:''}</span></td>
     <td>${meter(x.sim,x.sim>=30?'var(--red)':x.sim>=10?'var(--amber)':'var(--ink)')}</td><td>${A.grades[x.sub.name]?meter(x.ai,rateColor(x.ai)):'<span class="note" title="채점 초안이 만들어지면 표시됩니다">—</span>'}</td><td>${A.grades[x.sub.name]?chip(x.st):'<span class="note">—</span>'}</td><td>${state(x)}</td></tr>`).join('')||'<tr><td colspan="6" class="note">해당하는 제출물이 없습니다.</td></tr>'}</tbody></table>
    <p class="note" style="margin:10px 0 0">학생을 누르면 보고서와 채점 화면이 열립니다.</p></section>`;
  const ix=list.findIndex(x=>x.sub.name===A.sel),prev=list[(ix-1+list.length)%list.length],next=list[(ix+1)%list.length];
  return bar+`<div class="evnav"><button class="btn ghost" data-act="evList">← 제출물 목록</button>
    <div class="evsw"><button class="btn ghost" data-act="pick" data-n="${esc(prev.sub.name)}" aria-label="이전 학생">‹</button>
     <select id="evsel" aria-label="학생 선택">${list.map(x=>`<option value="${esc(x.sub.name)}" ${x.sub.name===A.sel?'selected':''}>${esc(x.sub.name)} · ${x.st}${S.busy&&S.gradingAsg===A.id&&S.gradingFor===x.sub.name?' · 분석 중':A.done&&A.done[x.sub.name]?' · 확정':A.grades[x.sub.name]?' · 초안':''}</option>`).join('')}</select>
     <span class="note">${ix+1} / ${list.length}</span><button class="btn ghost" data-act="pick" data-n="${esc(next.sub.name)}" aria-label="다음 학생">›</button></div></div>
   ${gradeDetail(cur.sub,cur)}`;
}
/* ---------- 교수: 제출물 상세 (탭) ---------- */
function gradeDetail(sub,x){
  const sim=simOf(sub),g=A.grades[sub.name],sc=A.scores[sub.name]||[],total=sc.reduce((a,b)=>a+(+b||0),0),rates=g&&g.aiRate||offlineRates(sub,sim),rv=reviewAll(sub,g&&g.aiRate,g&&g.ai),ar=aiAll(rates,sub)||0,st=reviewStatus(rv),done=!!(A.done&&A.done[sub.name]);
  const tab=S.etab||'sum',d=sub.doc;
  const flags=[];rv.forEach((r,k)=>{if(r.status!=='준수')flags.push({tone:r.status==='위반'?'bad':'mid',t:`${A.plan.items[k].name}: ${r.issues[0]||r.status}`})});
  Object.entries(sim.by).forEach(([k,v])=>{if(v>=5)flags.push({tone:v>=20?'bad':'mid',t:`${SRC_LABEL[k]} ${v}% 일치`})});
  A.plan.items.forEach((it,k)=>{const r=rateOf(rates,it,k);if(r!=null&&r>=60)flags.push({tone:'mid',t:`${it.name}: AI 활용률 추정 ${r}%`})});
  const tabs=[['sum','종합'],['doc','보고서 보기'],['ai','AI 사용'],['grade','채점']];
  const head=`<div class="dhead"><div class="hrow" style="margin:0;align-items:center"><div class="dname">${ftIcon(d)}<div><h2 style="margin:0">${esc(sub.name)} <button class="btn text" data-act="dlStu" data-n="${esc(sub.name)}" style="font-size:13px;min-height:24px;padding:0 4px">보고서 내려받기</button></h2><p class="note" style="margin:0">${d?`${esc(d.name)} · ${d.pages}${d.kind==='pptx'?'장':'쪽'} · ${(d.text||'').length.toLocaleString()}자`:'파일 정보 없음'}</p></div></div>
    <div class="row" style="margin:0">${(()=>{const me=S.gradingAsg===A.id&&(S.gradingFor===sub.name||S.gradingFor==='*');return S.busy&&me?`<button class="btn ghost" disabled>${spin('분석 중')}</button>`:S.busy?`<button class="btn ghost" disabled>${S.gradingFor&&S.gradingFor!=='*'?esc(S.gradingFor)+' 분석 중':'다른 작업 중'}</button>`:`<button class="btn ghost" data-act="${g?'regrade':'grade'}" ${done?'disabled title="확정한 점수입니다"':''}>${g?'다시 채점':'채점'}</button>`})()}${g?`<button class="btn" data-act="confirm" ${done?'disabled':''}>${done?'확정됨':'점수 확정'}</button>`:''}</div></div>
    <div class="dtabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" data-act="etab" data-v="${k}" aria-selected="${tab===k}">${l}${k==='ai'&&st!=='준수'?` ${dot(st)}`:''}</button>`).join('')}</div></div>`;
  let body='';
  if(tab==='sum')body=`<div class="tiles4"><div><span>총점</span><b>${g?total:'-'}<small> / ${sumW(A.plan.rubric)}</small></b><em>${done?'확정':g?'초안':'채점 전'}${g&&g.offline?' · 예시 모드':''}</em></div>
     <div><span>유사도</span><b style="color:${sim.rate>=30?'var(--red)':sim.rate>=10?'var(--amber)':'inherit'}">${sim.rate}%</b><em>${Object.entries(sim.by).filter(([,v])=>v).map(([k,v])=>`${SRC_LABEL[k]} ${v}%`).join(' · ')||'일치 없음'}</em></div>
     <div><span>AI 활용률 <small>추정</small></span><b style="color:${rateColor(ar)}">${ar}%</b><em>${g&&g.aiRate&&!g.offline?'AI 판단':'문체 기반 추정'}</em></div>
     <div><span>AI 규정</span><b class="kwt st-${st==='위반'?'bad':st==='확인 필요'?'mid':'ok'}">${esc(st)}</b><em>위반 ${rv.filter(r=>r.status==='위반').length} · 확인 ${rv.filter(r=>r.status==='확인 필요').length}</em></div></div>
    ${(()=>{const R=A.plan.rubric,others=subs().filter(o=>A.grades[o.name]),avg=R.map((r,k)=>others.length?others.reduce((x,o)=>x+(+(A.scores[o.name]||[])[k]||0),0)/others.length/(+r.weight||1):0);
      return g?`<div class="sumgrid"><div class="sumradar"><h3 class="h3">영역별 성취도</h3>${radar2(R.map(r=>r.name),[{vals:R.map((r,k)=>(+sc[k]||0)/(+r.weight||1)),color:'var(--ink)',label:sub.name},...(others.length>1?[{vals:avg,color:'#7a847e',label:`반 평균 (${others.length}명, 초안 포함)`,dash:true}]:[])],340)}</div>
       <div class="sumbars"><h3 class="h3">요소별 점수</h3>${R.map((r,k)=>{const v=+sc[k]||0,w=+r.weight||1,f=v/w,av=avg[k];return `<div class="sbx"><div class="hrow" style="margin:0"><span>${esc(r.name)}</span><b>${v}<small>/${w}</small> <em class="lvtag">${LVL[lvOf(v,w)]}</em></b></div><div class="sbar"><i style="width:${f*100}%"></i>${others.length>1?`<u style="left:${av*100}%" title="반 평균 ${Math.round(av*100)}%"></u>`:''}</div></div>`}).join('')}<p class="note" style="margin-top:6px">세로 눈금: 반 평균</p></div></div>`:''})()}
    <div class="grid" style="margin-top:14px"><div><h3 class="h3">확인할 점</h3>${flags.length?`<ul class="flist">${flags.map(f=>`<li class="${f.tone}">${esc(f.t)}</li>`).join('')}</ul>`:'<p class="note">특별히 확인할 점이 없습니다.</p>'}
      ${g?`<h3 class="h3">이해 확인 질문</h3><ol class="q">${g.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:''}</div>
     <div><h3 class="h3">장별 결과</h3><table class="mini-t"><thead><tr><th>장</th><th class="num">글자</th><th class="num">유사</th><th class="num">AI</th><th>규정</th></tr></thead><tbody>${A.plan.items.map((it,k)=>{const t=(sub.answers||[])[k]||'',r=rateOf(rates,it,k)||0;return `<tr><td>${esc(it.name)}</td><td class="num">${t.length.toLocaleString()}</td><td class="num">${sim.matches.filter(m=>m.k===k).length||'-'}</td><td class="num" style="color:${rateColor(r)}">${r}%</td><td>${dot(rv[k].status)}</td></tr>`}).join('')}</tbody></table>
      <p class="note" style="margin-top:8px"><button class="btn text" data-act="etab" data-v="doc" style="padding:0">표시된 문장 보기</button></p></div></div>`;
  else if(tab==='doc')body=docViewer(sub,rates,g&&g.digest);
  else if(tab==='ai')body=`<p class="note" style="margin:0 0 10px">학생의 활용 기록과 대화 기록을 AI가 읽고 정리한 활동을 장별 허용 활동과 대조했습니다.</p>${reviewTable(sub,rates,g&&g.ai)}`;
  else body=g?`<div class="gsum"><div><span>총점</span><b id="total">${total}</b><small> / ${sumW(A.plan.rubric)}</small><em>${done?'확정됨':'초안 · 수준을 고르거나 점수를 고치세요'}</em></div><div id="sbars">${scoreBars(A.plan.rubric,sc)}</div></div>`
    +A.plan.rubric.map((R,k)=>{const i=g.items[k]||{},w=+R.weight||100,v=+sc[k]||0,L=lvOf(v,w),T=lvTexts(R),ck=ckState(sub,k),cs=checksOf(R);
     return `<section class="rgrade"><div class="rg-h"><div><b>${esc(R.name)}</b> <span class="note">${w}점</span>${R.desc?`<p class="note" style="margin:2px 0 0">${esc(R.desc)}</p>`:''}</div>
       <div class="score"><input type="number" min="0" max="${w}" value="${esc(sc[k])}" data-k="${k}" aria-label="${esc(R.name)} 점수"><span class="note">/ ${w}</span></div></div>
      <div class="lvsel" role="group" aria-label="${esc(R.name)} 수준">${LVL.map((l,j)=>`<button data-act="setLv" data-k="${k}" data-i="${j}" aria-pressed="${L===j}"><b>${l}</b><small>${Math.round(w*BAND[j][0])}~${Math.round(w*BAND[j][1])}점</small></button>`).join('')}</div>
      ${T[L]?`<p class="lvdesc">${esc(T[L])}</p>`:''}
      <ul class="cklist">${cs.map((c,j)=>`<li><label><input type="checkbox" data-ck="${k}:${j}" ${ck[j]?'checked':''}> ${esc(c)}</label></li>`).join('')}</ul>
      <p class="note" style="margin:0 0 4px">체크포인트 ${ck.filter(Boolean).length}/${cs.length} 충족 ${g.offline?'(예시 모드: 본문 낱말로 추정)':'(AI 판단)'}</p>
      ${i.evidence?`<blockquote>${esc(i.evidence)}</blockquote>`:''}${i.reason?`<p class="sg" style="margin:0">${esc(i.reason)}</p>`:''}</section>`}).join('')
    +`<h3 class="h3" style="margin-top:16px">학생에게 전달할 코멘트</h3><textarea data-fb="${esc(sub.name)}" style="min-height:90px;font-size:14px" placeholder="확정하면 학생 결과 화면에 함께 공개됩니다.">${esc((A.fb||{})[sub.name]??g.overall)}</textarea>`
    :empty('AI 채점 초안을 만들면 평가 요소마다 수준, 체크포인트, 근거 문장이 표시됩니다.');
  return `<section class="card detail">${head}<div class="dbody">${body}</div></section>`;
}

/* 메뉴에서 바로 들어왔을 때: 어떤 과제로 할지 고르기 */
function profPick(kind){const mine=myCourses(),T={make:['과제 생성','새 과제를 만들 과목을 고르거나, 작성 중인 과제를 이어 하세요.'],eval:['평가','평가할 과제를 고르세요.'],report:['결과지','결과지를 볼 과제를 고르세요.']}[kind]||['','']; 
  const rows=mine.flatMap(c=>c.items.map(a=>({c,a})));
  if(kind==='make')return `<div class="dash-h"><div><h1>${T[0]}</h1><p class="sub" style="margin:0">${T[1]}</p></div><button class="btn ghost" data-act="newCourse">+ 새 과목</button></div>
   <div class="cgrid">${mine.map(c=>`<section class="card ccard"><b class="ctitle">${esc(c.name)}</b><p class="note" style="margin:0 0 10px">${esc(c.major||'')} · ${esc(c.term)}</p>
    ${c.items.filter(a=>!a.published).map(a=>`<button class="pickrow" data-act="editAsg" data-a="${a.id}"><b>${esc(a.title||'새 과제')}</b><span class="note">${a.plan?'검토 이어 하기':'작성 중'}</span></button>`).join('')}
    <button class="btn" data-act="newAsg" data-c="${c.id}" style="margin-top:8px">+ 새 과제 만들기</button></section>`).join('')||empty('과목이 없습니다. 새 과목을 먼저 만들어 주세요.')}</div>`;
  const pub=rows.filter(r=>r.a.published);
  return `<div class="dash-h"><div><h1>${T[0]}</h1><p class="sub" style="margin:0">${T[1]}</p></div></div>
   <section class="card evlist">${pub.length?`<table class="etab"><thead><tr><th>과제</th><th>과목</th><th>마감</th><th>제출·확정</th><th>평가 대기</th><th>AI 규정 위반</th></tr></thead><tbody>
    ${pub.map(({c,a})=>{const i=asgInfo(a);return `<tr class="click" data-act="${kind==='eval'?'goEval':'goRep'}" data-a="${a.id}"><td><b>${esc(a.title)}</b></td><td>${esc(c.name)}</td><td>${a.meta&&a.meta.due?`${esc(a.meta.due.slice(5).replace('-','/'))} <span class="note">${dday(a.meta.due)}</span>`:'-'}</td><td>${i.d} / ${i.n}</td><td>${i.wait?`<b>${i.wait}</b>`:'0'}</td><td style="color:${i.viol?'var(--red)':'inherit'}">${i.viol}</td></tr>`}).join('')}</tbody></table>`:empty('출제한 과제가 없습니다. 과제 생성에서 먼저 출제해 주세요.')}</section>`}
