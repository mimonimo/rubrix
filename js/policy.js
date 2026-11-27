/* AI 사용 규정
   교수: 과제 정책과 항목별 허용 활동을 정함
   학생: 항목마다 사용 여부, 대화 기록(붙여넣기·공유 링크·캡처), 한 줄 설명만 냄
   AI 검토: 대화 기록과 설명을 읽고 실제 활동을 분류해 허용 활동과 대조함 (Claude가 없으면 규칙으로 추정) */
const ACTS=[
 {id:'idea',label:'아이디어 탐색',hint:'주제, 방향, 대안을 함께 떠올림'},
 {id:'search',label:'자료 조사',hint:'관련 자료나 사례를 찾고 요약함'},
 {id:'concept',label:'개념 질문',hint:'원리, 용어, 사용법을 물어봄'},
 {id:'polish',label:'문장 다듬기',hint:'맞춤법, 문장 표현을 고침'},
 {id:'translate',label:'번역',hint:'외국어 자료를 옮김'},
 {id:'debug',label:'오류 확인',hint:'코드나 계산의 오류 원인을 물어봄'},
 {id:'draft',label:'초안 작성',hint:'AI가 쓴 문장·코드를 고쳐서 사용'},
 {id:'generate',label:'결과물 생성',hint:'AI가 만든 결과를 거의 그대로 사용'},
 {id:'media',label:'자료·이미지 생성',hint:'그림, 표, 측정값을 AI로 만듦'}];
const ACT_BY=Object.fromEntries(ACTS.map(a=>[a.id,a]));
const actLabel=id=>(ACT_BY[id]||{label:id}).label;
const LEVELS=['허용','조건부 허용','금지'];
const LEVEL_ACTS={'허용':['idea','search','concept','polish','translate','debug','draft'],'조건부 허용':['idea','search','concept','polish','debug'],'금지':[]};
const LOG_OPTS=['필수','선택','불필요'];
const PENALTY=['면담 후 판단','해당 항목 감점','해당 항목 0점','재제출 요청'];
const POLICY_PRESETS=[
 {id:'open',label:'적극 활용',desc:'초안 작성까지 허용',level:'허용'},
 {id:'assist',label:'보조 도구로만',desc:'조사, 질문, 다듬기만 허용',level:'조건부 허용'},
 {id:'none',label:'사용 금지',desc:'모든 항목에서 사용 금지',level:'금지'}];
const defPolicy=()=>({log:'선택',cite:true,reflect:false,penalty:'면담 후 판단',note:''});

/* 대화 기록과 설명에서 활동을 추정하는 규칙 (Claude가 없을 때만 씀) */
const ACT_RULES=[[/아이디어|탐색|브레인|방법을?\s*\d*\s*가지|\d+\s*개\s*(알려|추천|말해)|떠올|반론/,'idea'],[/조사|검색|찾아|자료|사례|출처/,'search'],[/질문|물어|개념|용어|뭐야|뭐\s*하는|무엇|무슨|어떻게|이유|왜|역할|의미|원리|헷갈|기준|설명해|차이|사용법|준비/,'concept'],
 [/다듬|맞춤법|교정|고쳐|어색/,'polish'],[/번역|영어로|한국어로/,'translate'],[/오류|디버그|에러|안 돼|버그/,'debug'],[/작성|초안|써\s*(줘|달라)|써줘|만들어\s*줘|짜\s*줘|정리해\s*(줘|달라)|분석해\s*(줘|달라)|받아서/,'draft'],[/그대로|전부 대신|통째로|전체를?\s*붙여|붙여\s*넣고/,'generate'],[/이미지|그림|그려|시안|(값|데이터|수치|사진|기록).{0,8}(만들|생성)/,'media']];
/* 학생이 한 말(설명, 대화 기록의 '나:' 줄)만 보고 추정. AI 답변의 단어는 보지 않음. '알려 줘·추천'만 있으면 개념 질문 */
const userSide=s=>{const t=String(s||'');if(!/(^|\n)\s*(AI|ChatGPT|Claude|Gemini|Assistant)\s*:/.test(t))return t;return t.split('\n').filter(l=>!/^\s*(AI|ChatGPT|Claude|Gemini|Assistant)\s*:/.test(l)&&!/^\s{2,}/.test(l)).join('\n')};
const guessActs=(log,note)=>{const s=userSide(log)+'\n'+(note||'');const out=[];ACT_RULES.forEach(([re,id])=>{if(re.test(s)&&!out.includes(id))out.push(id)});if(!out.length&&/알려\s*줘|추천/.test(s))out.push('concept');return out};
const TOOL_HOSTS=[['chatgpt.com','ChatGPT'],['chat.openai.com','ChatGPT'],['claude.ai','Claude'],['gemini.google.com','Gemini'],['g.co','Gemini'],['copilot.microsoft.com','Copilot'],['perplexity.ai','Perplexity']];
const hostOf=u=>{try{return new URL(String(u).trim()).hostname.replace(/^www\./,'')}catch(e){return ''}};
const linkOk=u=>/^https:\/\/\S+$/.test(String(u||'').trim());
const linkTool=u=>{const h=hostOf(u);const t=TOOL_HOSTS.find(([x])=>h===x||h.endsWith('.'+x));return t?t[1]:''};

/* 예전 데이터나 AI 응답을 지금 구조로 맞춤 */
/* 조건 문장 기본값: 장의 성격과 허용 수준으로 바로 쓸 수 있는 규칙을 만듦. 교수가 고치면 그 문장을 유지 */
function autoRule(it){const a=it.ai,n=it.name||'',kind=it.kind||'',labels=ids=>ids.map(id=>ACT_BY[id]&&ACT_BY[id].label).filter(Boolean).join('·');
  const core=/코드|수정/.test(n+kind)?'코드는 직접 작성하고 AI가 제안한 코드는 그대로 쓰지 않는다':/정리|용어|정의/.test(n)?'AI가 제시한 정의는 교재·강의 자료와 대조해 확인하고 문장은 직접 쓴다':/판단|판별|분석|근거/.test(n)?'판단과 근거는 직접 쓰고 AI 답은 참고로만 쓴다':/서론|주장|결론|느낀|정리와|성찰/.test(n)?'자기 생각과 문장은 직접 쓴다':'최종 문장은 직접 쓴다';
  if(a.level==='금지')return /참고 문헌|참고문헌|출처/.test(n)?'AI 없이 직접 정리한다. 출처는 실제로 확인한 자료만 적는다':`AI 없이 직접 작성한다. 맞춤법 검사기 정도만 쓸 수 있다`;
  if(a.level==='허용')return `${labels(a.acts)}에 쓸 수 있다. 쓴 부분은 AI 활용 기록에 남긴다`;
  return `${labels(a.acts)||'보조'}까지만 쓸 수 있다. ${core}`}
function normAI(ai){ai=ai||{};const level=LEVELS.includes(ai.level)?ai.level:'조건부 허용';
  let acts=Array.isArray(ai.acts)?ai.acts.filter(id=>ACT_BY[id]):null;if(!acts)acts=LEVEL_ACTS[level].slice();
  return {level:acts.length?level:'금지',acts,rule:ai.rule||'',ruleAuto:!!ai.ruleAuto,why:ai.why||''}}
const stripNum=s=>String(s||'').replace(/^\s*(제\s*\d+\s*장|\[\d+\]|\(\d+\)|\d+\s*[.)]|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+\s*[.)]?|[가-하]\s*[.)])\s*/,'').trim();
function normPlan(p){if(!p)return p;p.items=(p.items||[]).map(it=>Object.assign(it,{name:stripNum(it.name)||it.name,ai:normAI(it.ai)}));p.items.forEach(it=>{if(!it.ai.rule.trim()||it.ai.ruleAuto){it.ai.rule=autoRule(it);it.ai.ruleAuto=true}});(p.rubric||[]).forEach(r=>{if(Array.isArray(r.items))r.items=r.items.map(x=>stripNum(x)||x)});if(typeof p.brief==='string')p.brief=p.brief.replace(/^(\s*(?:\d+\)|\d+\.|-)\s*)\d+\.\s+/gm,'$1');
  p.policy=Object.assign(defPolicy(),p.policy||{});delete p.policy.tools;return p}
function normDecl(d){d=Object.assign({used:false,note:''},d||{});
  d.log=d.log||'';d.link=d.link||'';d.shots=Array.isArray(d.shots)?d.shots:[];
  if(!Array.isArray(d.acts))d.acts=[];return d}
const declOf=(sub,k)=>normDecl((sub.decl||[])[k]);
const hasLog=d=>!!(d.log.trim()||d.link.trim()||d.shots.length);
const POL=()=>(A&&A.plan&&A.plan.policy)||defPolicy();

/* 항목 하나의 규정 문장 (교수가 쓴 추가 조건 포함) */
function ruleText(it){const a=it.ai;if(a.level==='금지'||!a.acts.length)return `AI 사용 금지${a.rule?`. ${a.rule}`:''}`;
  const no=ACTS.filter(x=>!a.acts.includes(x.id)&&['draft','generate','media'].includes(x.id)).map(x=>x.label);
  return `허용: ${a.acts.map(actLabel).join(', ')}${no.length?` / 금지: ${no.join(', ')}`:''}${a.rule?`. ${a.rule}`:''}`}

/* 학생에게 공지할 [AI 사용 규정] 문단 */
function aiBriefText(p){p=p||A.plan;const P_=p.policy||defPolicy();
  const lines=p.items.map((it,k)=>`${k+1}) ${it.name} (${it.ai.level}): ${ruleText(it)}`);
  const how=['AI를 쓴 항목은 "사용함"으로 표시하고, 어디에 어떻게 썼는지 한 줄로 적을 것',
    P_.log==='불필요'?'':'AI를 썼다면 대화 기록(캡처나 파일)을 함께 낼 것',
    P_.cite?'AI 도움을 받은 부분은 본문에 표시할 것':'',P_.reflect?'AI 답을 어떻게 확인했는지도 설명에 적을 것':'',
    '제출 전 검수에서 AI가 대화 기록을 읽고 규정에 맞는지 확인함',`규정을 어기면: ${P_.penalty}`].filter(Boolean);
  return `[AI 사용 규정]\n${lines.join('\n')}\n\n[AI 활용 기록 제출]\n${how.map(x=>'- '+x).join('\n')}${P_.note&&P_.note.trim()?`\n- ${P_.note.trim()}`:''}`}
function syncBrief(p){p=p||A.plan;const b=p.brief||'',i=b.indexOf('[AI 사용 규정]');p.brief=(i>=0?b.slice(0,i).trimEnd():b.trimEnd())+'\n\n'+aiBriefText(p)}

/* AI 검토: 활동 분류(모델 결과가 있으면 그것, 없으면 규칙 추정)와 허용 활동 대조 */
const RANK={'준수':0,'확인 필요':1,'위반':2};
const worse=(a,b)=>(RANK[b]||0)>(RANK[a]||0)?b:a;
function review(it,d,rate,m){d=normDecl(d);const P_=POL(),issues=[];let st='준수';
  const fromModel=!!(m&&Array.isArray(m.acts));
  const acts=d.used?(fromModel?m.acts.filter(id=>ACT_BY[id]):d.acts.length?d.acts:guessActs(d.log,d.note)):[];
  const tool=d.used?((m&&m.tool)||linkTool(d.link)||(/chatgpt|gpt/i.test(d.log+d.note)?'ChatGPT':/claude/i.test(d.log+d.note)?'Claude':/gemini/i.test(d.log+d.note)?'Gemini':'')):'';
  const bad=acts.filter(id=>!it.ai.acts.includes(id));
  if(d.used){
    if(it.ai.level==='금지'){st='위반';issues.push('AI 사용이 금지된 항목에서 사용함')}
    else if(bad.length){st='위반';issues.push(`허용되지 않은 활동: ${bad.map(actLabel).join(', ')}`)}
    if(!acts.length){st=worse(st,'확인 필요');issues.push('대화 기록과 설명만으로는 어떻게 썼는지 알 수 없음')}
    if(P_.log!=='불필요'&&!hasLog(d)){st=worse(st,'확인 필요');issues.push('대화 기록이 없음')}
    if(d.link.trim()&&!linkOk(d.link)){st=worse(st,'확인 필요');issues.push('대화 공유 링크가 https 주소가 아님')}
  }
  if(rate!=null&&!d.used&&rate>=50){st=worse(st,'확인 필요');issues.push(`대화 기록 없이 AI 활용률 추정치가 ${rate}%임`)}
  if(m&&RANK[m.status]!=null){st=worse(st,m.status);if(m.note&&m.status!=='준수'&&!issues.includes(m.note))issues.push(m.note)}
  return {status:st,issues,acts,bad,tool,est:d.used&&!fromModel}}
const rateOf=(rates,it,k)=>{if(!rates)return null;const r=rates.find(x=>x.item===it.name)||rates[k];return r?(+r.rate||0):null};
const modelOf=(model,it,k)=>model?(model.find(x=>x.item===it.name)||model[k]):null;
function reviewAll(sub,rates,model){return A.plan.items.map((it,k)=>review(it,declOf(sub,k),rateOf(rates,it,k),modelOf(model,it,k)))}
const reviewStatus=rs=>rs.reduce((s,c)=>worse(s,c.status),'준수');

/* 화면 조각 */
const actChip=(id,cls)=>`<span class="act ${cls||''}">${cls==='no'?ico('ban'):cls==='ok'?ico('ok'):''}${esc(actLabel(id))}</span>`;
function logView(d){if(!hasLog(d))return '';
  const link=d.link.trim()?(linkOk(d.link)?`<a href="${esc(d.link.trim())}" target="_blank" rel="noopener noreferrer">${ico('link')} ${esc(linkTool(d.link)||hostOf(d.link)||'대화')} 공유 링크</a>`:`<span class="note">${esc(d.link)}</span>`):'';
  const txt=d.log.trim()?`<details class="logd"><summary>대화 기록 ${d.log.length.toLocaleString()}자</summary><pre class="logtxt">${esc(d.log)}</pre></details>`:'';
  const shots=d.shots.length?`<span class="note">${ico('file')} 캡처 ${d.shots.map(esc).join(', ')}</span>`:'';
  return `<div class="logv">${[txt,link,shots].filter(Boolean).join('')}</div>`}
/* 대화 기록을 말풍선으로: '나:'는 학생, 'AI:' 등은 AI. 보고서에 옮긴 AI 문장은 형광펜 */
function chatView(d,copied){const L=String(d.log||''),parts=[];let cur=null;
  L.split('\n').forEach(line=>{const m=line.match(/^\s*(나|학생|User|AI|ChatGPT|Claude|Gemini|Assistant)\s*:\s*(.*)$/);
    if(m){cur={who:/^(나|학생|User)$/.test(m[1])?'me':'ai',name:m[1],text:m[2]};parts.push(cur)}else if(cur)cur.text+='\n'+line;else{cur={who:'me',name:'',text:line};parts.push(cur)}});
  const hl=t=>{let h=esc(t);(copied||[]).forEach(c=>{const k=esc(c).slice(0,40);if(k.length>10&&h.includes(k))h=h.replace(k,`<mark class="hl hl-ailog">${k}</mark>`)});return h};
  return `<div class="chat">${parts.map(p=>`<div class="bub ${p.who}"><span>${p.who==='me'?'학생':esc(p.name||'AI')}</span><p>${p.who==='ai'?hl(p.text.trim()):esc(p.text.trim())}</p></div>`).join('')||'<p class="note">붙여 넣은 대화가 없습니다.</p>'}
   ${d.link&&d.link.trim()?`<p class="chat-x">${linkOk(d.link)?`<a class="lchip" href="${esc(d.link.trim())}" target="_blank" rel="noopener noreferrer">${ico('link')} ${esc(linkTool(d.link)||hostOf(d.link)||'대화')} 공유 링크 열기</a>`:`<span class="note">${esc(d.link)}</span>`}</p>`:''}
   ${d.shots&&d.shots.length?`<p class="chat-x">${d.shots.map(n=>`<span class="lchip">${ico('file')} ${esc(n)}</span>`).join('')}</p>`:''}</div>`}
/* AI 활용 검토: 장마다 카드 한 장 (위에서 아래로 읽음). 대화 기록은 첫 대화를 바로 보여 주고 펼쳐서 전체 */
function reviewTable(sub,rates,model){const rs=reviewAll(sub,rates,model),sim=simOf(sub),items=A.plan.items;
  const used=items.filter((_,k)=>declOf(sub,k).used).length,viol=rs.filter(c=>c.status==='위반').length,chk=rs.filter(c=>c.status==='확인 필요').length;
  return `<div class="rvl"><p class="rvsum">AI를 쓴 장 <b>${used}</b> / ${items.length} · 위반 <b class="${viol?'bad':''}">${viol}</b> · 확인 필요 <b class="${chk?'mid':''}">${chk}</b></p>
   ${items.map((it,k)=>{const d=declOf(sub,k),c=rs[k],r=rateOf(rates,it,k),key=sub.name+':'+k,open=S.lopen===key,has=d.used&&hasLog(d);
    const copied=sim.matches.filter(m=>m.k===k&&m.src==='ailog').map(m=>m.text);
    return `<section class="rvi">
     <div class="rvi-h"><b>${k+1}. ${esc(it.name)}</b>${chip(it.ai.level)}<span class="rvi-sp"></span>${r==null?'':`<span class="rvi-rate">AI 활용률 추정 <b style="color:${rateColor(r)}">${r}%</b></span>`}${chip(c.status)}</div>
     <dl class="rvi-b">
      <dt>학생 기록</dt><dd>${d.used?esc(d.note||'설명 없음'):'<span class="note">사용 안 함</span>'}</dd>
      ${d.used?`<dt>AI가 확인한 활동</dt><dd><span class="rv-acts">${c.acts.length?c.acts.map(id=>actChip(id,it.ai.acts.includes(id)?'ok':'no')).join(''):'<span class="note">분류할 수 없음</span>'}</span>${c.est?' <span class="note">규칙 기반 추정</span>':''}</dd>`:''}
      ${c.issues.length?`<dt>확인할 점</dt><dd class="rvi-iss">${c.issues.map(esc).join(' · ')}</dd>`:''}
     </dl>
     ${has?`<div class="rvi-chat${open?' open':''}">${chatView(d,copied)}<button class="linkbtn" data-act="logOpen" data-v="${esc(key)}" aria-expanded="${open}">${open?'접기':`대화 기록 전체 보기${copied.length?` · 본문에 옮긴 문장 ${copied.length}`:''}`}</button></div>`:d.used?'<p class="note rvi-nolog">대화 기록을 내지 않았습니다.</p>':''}
    </section>`}).join('')}</div>`}