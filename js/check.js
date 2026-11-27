/* 검사 엔진 (Claude 없이도 동작하는 규칙 기반 추정)
   styleOf(text): 문장마다 AI가 쓴 글에 흔한 특징과 사람이 직접 쓴 흔적을 세어 AI 작성 가능성을 추정
   판정이 아니라 추정이며, Claude에 연결되면 AI 판단을 함께 씀 */
const AI_MARKS=[
 [/다양한|여러 가지|다각적|다방면/g,'일반론 수식어'],
 [/효과적(으로|인)?|효율적(으로|인)?|체계적(으로|인)?|종합적(으로|인)?|핵심적(인)?|지속적(으로|인)?|적극적(으로|인)?/g,'추상적 평가어'],
 [/결론적으로|종합하면|요약하면|이를 통해|이를 바탕으로|뿐만 아니라|나아가|더 나아가|한편|반면/g,'정형화된 연결어'],
 [/첫째|둘째|셋째|마지막으로/g,'나열식 구성'],
 [/하였다|하였으며|하였고|되었다|하고자|실시하|활용하여|통하여|본 (실험|보고서|구현|연구|매장)|경향을 보였다|나타났다|으로 설정하였다/g,'격식체 문어'],
 [/기대된다|기대할 수 있다|바람직하다|필요가 있다|수 있을 것이다|것으로 보인다|것으로 판단된다|할 수 있습니다|있습니다|됩니다/g,'정형화된 끝맺음'],
 [/중요한 (역할|요소|의미)|핵심적인 변수|삶의 질|만족도를? 제고|극대화|최적화|도모|제고/g,'상투적 표현'],
 [/\bArgs:|\bReturns:|\bRaises:|"""|->\s*\w+:|: (str|int|bool)\b/g,'정형화된 코드 문서화']];
const HUMAN_MARKS=[
 [/\d+(\.\d+)?\s*(도|℃|g|ml|mL|분|초|회|명|개|%|점|m|cm|mmHg|원|일|시)/g,'측정값·수치'],
 [/나는|내가|나도|우리 조|조원|우리 반|직접|해 보니|해봤|했는데|같다|모르겠|헷갈|실수|다시 쟀|처음엔|사장님|조교님|친구/g,'개인 경험·1인칭'],
 [/\(.*?\)/g,'괄호 메모'],
 [/ㅋ|ㅎ|;;|\.\.\./g,'구어 표현']];
const splitSents=t=>String(t||'').replace(/([.!?])\s+/g,'$1\n').split(/\n+/).map(x=>x.trim()).filter(x=>x.length>=6);
const countRe=(s,re)=>(s.match(re)||[]).length;
function sentStyle(s){let ai=0,hu=0;const why=[];
  AI_MARKS.forEach(([re,l])=>{const n=countRe(s,re);if(n){ai+=n;why.push(l)}});
  HUMAN_MARKS.forEach(([re,l])=>{const n=countRe(s,re);if(n){hu+=n;why.push('-'+l)}});
  const len=s.length;let p=.18+ai*.17-hu*.16+(len>55?.08:0)+(/다\.$|다$/.test(s)&&!hu?.04:0);
  return {text:s,p:Math.max(.02,Math.min(.97,p)),why}}
function styleOf(text){const ss=splitSents(text);if(!ss.length)return {rate:0,sents:[],reasons:[]};
  const sents=ss.map(sentStyle),tot=sents.reduce((a,x)=>a+x.text.length,0)||1;
  let rate=sents.reduce((a,x)=>a+x.p*x.text.length,0)/tot;
  const lens=ss.map(x=>x.length),avg=lens.reduce((a,b)=>a+b,0)/lens.length,sd=Math.sqrt(lens.reduce((a,b)=>a+(b-avg)**2,0)/lens.length);
  if(ss.length>=3&&sd/avg<.25&&avg>35)rate+=.06;
  const cnt={};sents.forEach(x=>x.why.forEach(w=>cnt[w]=(cnt[w]||0)+1));
  const reasons=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([w])=>w.startsWith('-')?`${w.slice(1)} 있음`:`${w} 많음`).slice(0,3);
  if(ss.length>=3&&sd/avg<.25&&avg>35)reasons.push('문장 길이가 고르게 김');
  return {rate:Math.round(Math.max(0,Math.min(.97,rate))*100),sents,reasons}}

/* ---------- 검사 결과지: 유사도(출처별) + AI 활용률(항목·문장별) + 본문 하이라이트 ---------- */
const SRC_COLOR={peer:'var(--red)',mats:'#7c3aed',ailog:'var(--amber)'};
function hlText(text,k,sim,isCode,col){
  const ms=sim.matches.filter(m=>m.k===k),line=s=>{const t=s.trim();if(!t)return esc(s);
    const m=ms.find(x=>x.text===t),st=sentStyle(t),ai=!m&&st.p>=.6;
    const cls=m?`hl hl-${m.src}`:ai?'hl hl-ai':'';
    const tip=m?`${SRC_LABEL[m.src]} · ${m.who} · ${m.rate}% 일치`:ai?`AI 문체 추정 ${Math.round(st.p*100)}% · ${st.why.filter(w=>!w.startsWith('-')).join(', ')}`:'';
    if(!cls)return esc(s);const id=col?`mk${col.length}`:'';if(col)col.push({id,k,type:m?m.src:'ai',text:t,tip});
    return `<mark class="${cls}" ${id?`id="${id}"`:''} title="${esc(tip)}">${esc(s)}</mark>`};
  const lines=String(text||'').split('\n');
  return lines.map(L=>isCode?line(L):L.replace(/([.!?])\s+/g,'$1\u0000 ').split('\u0000').map(line).join('')).join('\n')}
function checkReport(sub,rates,opt){opt=opt||{};const sim=simOf(sub),items=A.plan.items,ar=rates?aiAll(rates,sub):null;
  const simCol=sim.rate>=30?'var(--red)':sim.rate>=10?'var(--amber)':'var(--teal)';
  const srcBar=['peer','mats','ailog'].filter(x=>sim.by[x]).map(x=>`<i style="flex:${sim.by[x]};background:${SRC_COLOR[x]}" title="${SRC_LABEL[x]} ${sim.by[x]}%"></i>`).join('');
  const top=rates?items.map((it,k)=>({it,r:rateOf(rates,it,k)||0,b:(rates.find(x=>x.item===it.name)||rates[k]||{}).basis||''})).sort((x,y)=>y.r-x.r)[0]:null;
  return `<div class="ck">
   <div class="ck-sum">
    <div class="ck-big"><span>유사도</span><b style="color:${simCol}">${sim.rate}<small>%</small></b>
     <div class="srcbar">${srcBar||'<i style="flex:1;background:var(--rule)"></i>'}</div>
     <div class="legend">${['peer','mats','ailog'].map(x=>`<span><i style="background:${SRC_COLOR[x]}"></i>${SRC_LABEL[x]} ${sim.by[x]}%</span>`).join('')}</div></div>
    <div class="ck-big"><span>AI 활용률 <em>추정</em></span><b style="color:${rateColor(ar||0)}">${ar==null?'-':ar}<small>${ar==null?'':'%'}</small></b>
     <div class="bar"><i style="width:${ar||0}%;background:${rateColor(ar||0)}"></i></div>
     <p class="note" style="margin:6px 0 0">${top?`가장 높은 항목: <b>${esc(top.it.name)} ${top.r}%</b><br>${esc(top.b)}`:'검수나 채점 초안을 만들면 표시됩니다.'}</p></div>
    <div class="ck-opt"><label class="chk" style="margin:0"><input type="checkbox" id="qx" ${S.qx!==false?'checked':''}> 인용문 제외</label><p class="note" style="margin:4px 0 0">${sim.quotes?`따옴표 인용 ${sim.quotes}곳`:'따옴표 인용'}, 안내문 문구 ${sim.ex.tmpl}문장, 고유명사·수치 위주 ${sim.ex.fact}문장, 여러 명이 똑같이 쓴 흔한 표현 ${sim.ex.common}문장${sim.ex.ctx?`, 문맥상 흔한 표현·정당한 인용 ${sim.ex.ctx}문장`:''}을 검사에서 뺐습니다. 고유명사와 수치를 지운 내용끼리만 비교합니다.</p>
     <p class="note" style="margin:8px 0 0">비교 대상: 같은 과제 제출물 ${(A.others||[]).length+(A.submitted&&sub.name!==ME?1:0)}건, 강의 자료 ${(A.mats||[]).filter(m=>!/^과제 /.test(m.name)).length}건(과제로 준 분석 대상 자료는 제외), 이 학생의 AI 대화 기록</p></div></div>
   <div class="ck-body">${items.map((it,k)=>{const r=rates&&rateOf(rates,it,k),sm=sim.matches.filter(m=>m.k===k).length,txt=(sub.answers||[])[k]||'',att=((sub.att||{})[k]||[]);
     return `<section class="ck-item"><div class="hrow" style="margin:0 0 6px;align-items:center"><b>${k+1}. ${esc(it.name)}</b><span class="ck-tags">${sm?`<span class="tag-s">유사 ${sm}문장</span>`:''}${r!=null?`<span class="tag-a" style="color:${rateColor(r)}">AI ${r}%</span>`:''}</span></div>
      ${txt.trim()?`<div class="ck-text${it.kind==='코드'?' code':''}">${hlText(txt,k,sim,it.kind==='코드')}</div>`:`<p class="note" style="margin:0">${att.length?`첨부: ${att.map(esc).join(', ')}`:'작성하지 않음'}</p>`}</section>`}).join('')}</div>
   <div class="legend ck-legend"><span><mark class="hl hl-peer">문장</mark> 다른 제출물과 일치</span><span><mark class="hl hl-mats">문장</mark> 강의 자료와 일치</span><span><mark class="hl hl-ailog">문장</mark> AI 답변을 옮김</span><span><mark class="hl hl-ai">문장</mark> AI 문체 추정</span><span class="note">문장에 마우스를 올리면 근거가 보입니다. 문장별 표시는 문체 기반 추정입니다.</span></div>
   ${sim.matches.length?`<details class="ck-src"><summary>일치 문장 출처 ${sim.matches.length}건</summary><table class="stack"><thead><tr><th>항목</th><th>문장</th><th>출처</th><th class="num">일치</th></tr></thead><tbody>${sim.matches.map(m=>`<tr><td>${esc((items[m.k]||{}).name||'')}</td><td>${esc(m.text)}</td><td><span class="srcdot" style="background:${SRC_COLOR[m.src]}"></span>${esc(SRC_LABEL[m.src])}<br><span class="note">${esc(m.who)}</span></td><td class="num">${m.rate}%</td></tr>`).join('')}</tbody></table></details>`:''}
  </div>`}

/* ---------- 문서 뷰어: 왼쪽 원문(하이라이트) + 오른쪽 분석 ---------- */
const firstSent=t=>{const x=splitSents(t).find(y=>y.length>=12)||'';return x.length>90?x.slice(0,88)+'…':x};
const keyNums=t=>[...new Set((String(t||'').match(/\d[\d,.]*\s*(바이트|회|명|%|점|초|분|건|배|℃|도)/g)||[]))].slice(0,3);
function docViewer(sub,rates,digest){const items=A.plan.items,sim=simOf(sub),col=[],d=sub.doc,ar=rates?aiAll(rates,sub):null;
  const sp=d?splitDoc(d.text,items,d.hint):{head:'',extra:{},parts:sub.answers||[]};
  const plainBlock=(t,h)=>t?`<section class="pp-sec">${h?`<h3>${esc(h)}</h3>`:''}<div class="pp-text">${esc(t)}</div></section>`:'';
  const head=(sp.head||'').split('\n').filter(Boolean),title=head[0]||A.title;
  const orig=S.vmode==='orig',canOrig=!!(d&&(d.url||d.local||BLOBS[d.name]));
  const sw=`<div class="vsw"><div class="pills"><button data-act="vmode" data-v="" aria-pressed="${!orig}">분석 표시</button><button data-act="vmode" data-v="orig" aria-pressed="${orig}" ${canOrig?'':'disabled title="원본 파일이 없는 시연 데이터입니다"'}>원본 파일</button></div><span class="note">${d?`${esc(d.name)}`:''}</span></div>`;
  const left0=`<div class="paper" id="paper"><header class="pp-head"><h2>${esc(title)}</h2>${head.slice(1).map(l=>`<p>${esc(l)}</p>`).join('')}</header>
   ${plainBlock(sp.extra&&sp.extra['요약'],'요약')}
   ${items.map((it,k)=>{const t=(sub.answers||[])[k]||'';return `<section class="pp-sec${S.secOn==String(k)?' secon':''}" id="sec${k}"><h3>${k+1}. ${esc(it.name)}</h3>${t.trim()?`<div class="pp-text${it.kind==='코드'?' code':''}">${hlText(t,k,sim,it.kind==='코드',col)}</div>`:'<p class="note">이 장을 찾지 못했거나 비어 있습니다.</p>'}</section>`}).join('')}
   ${plainBlock(sp.extra&&sp.extra['부록'],'부록')}</div>`;
  const left=`<div>${sw}${orig&&canOrig?`<div class="paper orig" id="orig" data-k="${esc(sub.name===ME&&!sub.main?'me':sub.name)}"></div>`:left0}</div>`;
  const dg=items.map((it,k)=>{const g=(digest||[]).find(x=>x.item===it.name)||(digest||[])[k];const t=(sub.answers||[])[k]||'';return {it,k,pt:g&&g.point||firstSent(t),nums:keyNums(t),r:rates?rateOf(rates,it,k):null,sm:sim.matches.filter(m=>m.k===k).length}});
  const groups=[['peer','다른 제출물과 일치'],['mats','강의 자료와 일치'],['ailog','AI 답변을 옮김'],['ai','AI 문체 추정']].map(([t,l])=>({t,l,list:col.filter(x=>x.type===t)})).filter(g=>g.list.length);
  const right=`<aside class="anal"><div class="an-k"><div><span>유사도</span><b style="color:${sim.rate>=30?'var(--red)':sim.rate>=10?'var(--amber)':'inherit'}">${sim.rate}%</b></div><div><span>AI 활용률 <small>추정</small></span><b style="color:${rateColor(ar||0)}">${ar??'-'}${ar==null?'':'%'}</b></div><div><span>표시 문장</span><b>${col.length}</b></div></div>
   <p style="margin:0 0 12px"><button class="btn text" data-act="crit" style="padding:0;min-height:24px">검사 기준 보기</button></p>
   <h3 class="h3">장별 요약</h3>
   <ol class="dg">${dg.map(x=>`<li><button class="dg-h${S.secOn==String(x.k)?' on':''}" data-act="jumpSec" data-v="${x.k}" title="누르면 본문에서 이 장을 표시합니다"><b>${esc(x.it.name)}</b><span>${x.sm?`<i class="tag-s">유사 ${x.sm}</i>`:''}${x.r!=null?`<i class="tag-a" style="color:${rateColor(x.r)}">AI ${x.r}%</i>`:''}</span></button><p>${esc(x.pt||'내용 없음')}</p>${x.nums.length?`<p class="note">수치: ${esc(x.nums.join(', '))}</p>`:''}</li>`).join('')}</ol>
   <h3 class="h3">표시된 문장</h3>${groups.length?groups.map(g=>`<div class="mkg"><p class="mkg-h"><mark class="hl hl-${g.t}">${g.l}</mark> ${g.list.length}</p>${g.list.map(x=>`<button class="mki" data-act="jumpMk" data-v="${x.id}"><span>${esc(x.text.length>70?x.text.slice(0,68)+'…':x.text)}</span><small>${esc(items[x.k].name)} · ${esc(x.tip)}</small></button>`).join('')}</div>`).join(''):'<p class="note">표시된 문장이 없습니다.</p>'}
   <label class="chk"><input type="checkbox" id="qx" ${S.qx!==false?'checked':''}> 인용문 제외</label><p class="note" style="margin:4px 0 0">고유명사·수치, 과제 안내문 문구, 여러 명이 똑같이 쓴 표현은 유사도에서 뺍니다.${sim.ex?` (이 보고서: ${sim.ex.fact+sim.ex.tmpl+sim.ex.common+sim.ex.ctx}문장 제외)`:''}</p></aside>`;
  return `<div class="viewer">${left}${right}</div>`}

/* 검사 기준 설명 (화면의 "검사 기준" 버튼) */
const CRITERIA=`<div class="crit">
 <h3>유사도와 "AI 답변 옮김"</h3><ul><li>보고서를 문장 단위로 나눠 같은 과제의 다른 제출물, 강의 자료, 학생이 낸 AI 대화 기록(AI가 답한 부분)과 비교합니다.</li>
 <li>IP·수치·날짜·학과명 같은 값은 지우고 내용만 비교하며, 60% 이상 겹치면 일치로 봅니다(코드는 85%).</li>
 <li>일치한 출처가 AI 대화 기록이면 "AI 답변 옮김"입니다. AI에게 받은 답을 보고서에 그대로 붙였다는 뜻입니다.</li>
 <li>따옴표 인용, 과제 안내문 문구, 짧은 사실 문장, 여러 학생이 똑같이 쓴 표준 문장·코드는 빼고, Claude가 연결되면 일치 문장마다 문맥을 읽어 표절 의심만 셉니다.</li></ul>
 <h3>AI 활용률 (추정)</h3><ul><li>Claude가 장마다 문체의 일반성, 측정값·경험 같은 구체성, 장 사이 문체 차이, 신고 내용, 첨부 캡처를 함께 보고 추정합니다.</li>
 <li>연결이 없을 때는 문장마다 AI 글에 흔한 표현("다양한·효과적", "결론적으로", "첫째·둘째", "~할 수 있습니다")과 사람이 쓴 흔적(측정값, 1인칭 경험, 괄호 메모)을 세어 추정합니다.</li>
 <li>판정이 아니라 추정이며, 형광펜은 이 추정이 높은 문장입니다.</li></ul>
 <h3>AI 규정 판정</h3><ul><li>학생의 설명과 대화 기록에서 실제 활동(개념 질문, 초안 작성 등)을 분류해 교수가 정한 장별 허용 활동과 대조합니다.</li>
 <li>위반: 금지된 장에서 썼거나 허용되지 않은 활동을 함. 확인 필요: 필수인 대화 기록이 없음, 또는 "사용 안 함" 신고인데 AI 활용률 추정이 50% 이상.</li></ul>
 </div>`;
