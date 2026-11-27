/* AI 호출과 프롬프트, Claude 없이 쓰는 기본 처리 */
/* ---------- AI 호출 ---------- */
const openEls=()=>A.plan?A.plan.elements.filter(e=>e.mode==='open').map(e=>e.name):[];
const M=()=>A.meta||{};
/* 과목에 강의 계획이 있으면 학습 성과를 공통 채점 기준으로 넘김 */
const courseOf=a=>S.courses.find(c=>c.items.includes(a));
const cloCtx=()=>{const c=courseOf(A),P_=c&&c.cplan;if(!P_||!(P_.outcomes||[]).length)return '';const w=A.week&&(P_.weeks||[]).find(x=>x.w===A.week);
  return `${P_.focus?`\n[강의 핵심 요소] ${P_.focus}`:''}\n[과목 학습 성과 — 이 과목 모든 과제의 공통 채점 기준]\n${P_.outcomes.map(o=>`${o.id} ${o.name}: ${o.desc}`).join('\n')}${w?`\n[연결 주차] ${w.w}주차 ${w.topic} (학습 성과 ${(w.clo||[]).join(', ')})`:''}`};
const ctx=()=>`[과목] ${(S.courses.find(c=>c.items.includes(A))||{}).name||''}${A.major?`\n[학과] ${A.major}`:''}\n[학년] ${M().grade||''}\n[수행 방식] ${M().work||'개인'}\n[과제 유형] ${A.plan?TYPES[A.type].label:'AI가 판단'}\n[학습 목표] ${((M().goals&&M().goals.length?M().goals:[M().goal]).filter(Boolean).join(' / '))||'(없음)'}\n[과제 목표] ${(M().tasks||[]).filter(Boolean).join(' / ')||'(AI가 제안)'}\n[평가 요소] ${els().join(', ')||'(AI가 제안)'}`+(openEls().length?`\n[학생 재량 요소] ${openEls().join(', ')}: 교수가 의도적으로 열어 둔 요소이므로 특정 방식을 요구하지 말고, 학생이 스스로 범위와 방법을 정하고 그 이유를 밝혔는지로 평가하라.`:'');
const pack=sub=>A.plan.items.map((it,k)=>{const d=declOf(sub,k);return `## ${it.name} (AI 규정: ${it.ai.level} - ${ruleText(it)})\n[허용 활동] ${it.ai.acts.map(actLabel).join(', ')||'없음'}\n[AI 사용 신고] ${d.used?`사용함 - ${d.note||'설명 없음'}${d.log.trim()?`\n[AI 대화 기록]\n${d.log.slice(0,1500)}`:''}${d.link.trim()?`\n[대화 공유 링크] ${d.link.trim()} (내용은 열어 볼 수 없음)`:''}${d.shots.length?`\n[대화 캡처] ${d.shots.length}장 첨부`:''}`:'사용 안 함'}\n${(sub.answers[k]||'')}${((sub.att||{})[k]||[]).map(n=>`\n[첨부 파일] ${n}`).join('')}${!(sub.answers[k]||'').trim()&&!((sub.att||{})[k]||[]).length?'(미작성)':''}`}).join('\n\n');
const matText=()=>{let out='',left=12000;[...(A.mats||[]),...(A.paste&&A.paste.trim()?[{name:'붙여넣은 자료',text:A.paste}]:[])].forEach(m=>{if(left<=0)return;const x=m.text.slice(0,Math.min(5000,left));left-=x.length;out+=`### ${m.name}\n${x}\n\n`});return out.trim()};
const P={
 plan:()=>`너는 대학 과제 설계를 돕는 교수학습 전문가다. 교수가 올린 참고 자료와 짧은 요청만 보고 과제 전체를 설계하라. 교수가 정하지 않은 것은 네가 합리적으로 정하라.
type: 과제 유형을 "report"(문제해결·분석 보고서), "lab"(실험·실습 보고서), "code"(코딩·구현 과제), "custom"(그 밖의 과제) 중 하나로 분류하라. title: 짧은 과제명.
1) elements: 평가 요소마다 status를 정하라. 요구가 분명하면 "명확", 구체적 방법을 정하지 않았지만 학생의 자율적 탐구를 위해 의도적으로 열어 둔 것으로 볼 수 있으면 "개방형", 평가 요소인데 학생이 전혀 알 수 없으면 "누락". 열린 과제를 결함으로 단정하지 마라. comment(한 문장)와 suggestion(구체화하고 싶을 때 추가할 문장, 필요 없으면 빈 문자열)을 써라.
0) 평가 요소가 비어 있거나 "(AI가 제안)"이면, 생성 희망사항과 참고 자료를 바탕으로 이 과제에 맞는 평가 요소 3~5개를 직접 정해 elements와 rubric에 사용하라.
2) items: 학생이 제출할 항목 3~5개. 각 {name, desc(무엇을 작성·제출하는지 한 문장), format(형식·분량), guide(학생이 이 항목을 작성할 때 따를 작성 가이드라인 2~4개, 각 한 문장), kind(제출 형식: "글","코드","파일","링크" 중 하나), limit(최대 글자 수, 제한이 없으면 0), ai:{level, acts, rule}}. level은 "허용","조건부 허용","금지" 중 하나. 학생의 직접 수행·사고를 평가하는 핵심 항목은 "금지" 또는 "조건부 허용", 조사·표현 보조 성격은 "허용"으로 정하라. acts는 이 항목에서 허용할 AI 활동 id 배열로, 다음 중에서만 고르라: ${ACTS.map(a=>`${a.id}(${a.label}: ${a.hint})`).join(', ')}. 금지 항목은 빈 배열. rule은 활동 목록으로 표현되지 않는 추가 조건 한 문장(없으면 빈 문자열).
2-1) policy: 과제 전체 AI 신고 정책 {log(대화 기록 첨부: "필수","선택","불필요"), cite(AI 도움 부분 본문 표시 요구 여부 true/false), reflect(AI 답 검증 방법 작성 요구 여부 true/false), penalty("면담 후 판단","해당 항목 감점","해당 항목 0점","재제출 요청" 중 하나)}.
3) brief: 실제 대학 과제 공지 수준의 안내문 전문. [과제 개요](과제의 상황과 목적, 수업 내용과의 연결) [수행 조건](구체적 조건 3~5개) [제출 항목](장별 분량) [평가 기준](요소와 배점) [유의 사항] [일정] 순서로 쓰고, AI 사용 규정은 쓰지 마라(시스템이 붙임).
4) rubric: 평가 요소별 {name, clo(과목 학습 성과가 주어지면 이 요소가 재는 학습 성과 id, 없으면 빈 문자열), weight(정수, 합계 100), desc(무엇을 보는가 한 문장), checks(관찰 가능한 체크포인트 2~4개), lv(탁월·우수·보통·미흡 4단계 기술 배열), high, mid, low}. 핵심 요점이 있으면 그 요점을 보는 요소에 가장 큰 배점을 주고, 그 요점을 다루는 장은 AI 사용을 금지하거나 조건부로 정하라.
5) goals: 학습 목표 2~3개("~할 수 있다" 형태), tasks: 과제 목표 2~3개(학생이 수행·산출할 것).
과목 학습 성과가 주어지면 모든 평가 요소를 그중 하나에 연결하고, 요소의 수준 기술은 그 학습 성과 문장을 기준으로 써서 학기 내내 같은 기준으로 채점되게 하라. 과목의 수준과 용어를 반영하고, 개조식 한국어로 쓰고, JSON만 출력하라.
형식: {"type":"","title":"","elements":[{"name":"","status":"","comment":"","suggestion":""}],"items":[{"name":"","desc":"","format":"","guide":[""],"kind":"","limit":0,"ai":{"level":"","acts":[""],"rule":""}}],"policy":{"log":"","cite":true,"reflect":false,"penalty":""},"brief":"","rubric":[{"name":"","clo":"","weight":0,"desc":"","checks":[""],"lv":["","","",""],"high":"","mid":"","low":""}],"goals":[""],"tasks":[""]}

참고 자료가 있으면 수업에서 다룬 개념, 사례, 용어를 과제와 평가 기준에 반영하라. 교수 추가 지시가 있으면 다른 지침보다 우선해서 따르라. 제출 기한이 있으면 안내문에 포함하고, 팀 과제면 역할 분담을 확인할 수 있는 제출 항목을 포함하라.

${ctx()}
[제출 기한] ${M().due||'(미정)'}${cloCtx()}
[핵심 요점] ${A.focus||'(없음)'}
[생성 희망사항]
${A.req}
[교수 추가 지시]
${A.extra||'(없음)'}
[참고 자료]
${matText()||'(없음)'}`,
 self:(sub,sim)=>`너는 학생이 과제를 제출하기 전에 스스로 점검하도록 돕는 조교다. 아래 과제, 제출 항목, 항목별 AI 사용 규정, 루브릭을 기준으로 학생 제출물을 점검하라. 코드가 있으면 동작과 보안도 본다.
rubric: 루브릭 항목마다 level("상","중","하"), strength, improve(보완 방향 한 문장).
checks: 제출 항목마다 요구 내용을 충족했는지 status("충족","부족")와 note.
ai: 제출 항목마다 학생의 AI 대화 기록, 캡처, 설명을 읽고 실제로 한 AI 활동을 acts(다음 id 중에서: ${ACTS.map(a=>`${a.id}=${a.label}`).join(', ')})로 분류하고, 쓴 도구를 tool로 적어라. 사용 안 함이면 acts는 빈 배열. 분류한 활동이 허용 활동 안에 있는지, 신고 내용과 실제 글의 모습이 맞는지 보고 status("준수","확인 필요","위반")와 note(한 문장)를 써라.
aiRate: 제출 항목마다 AI가 작성했을 가능성을 0~100 정수 rate로 추정하고 basis(근거 한 문장)를 써라. 문체의 일반성, 개인 경험·측정값 같은 구체성, 항목 간 문체 차이, AI 사용 신고 내용, 첨부 이미지가 실제 사진인지를 함께 보라. 판정이 아니라 추정임을 전제로 하라.
simJudge: 유사도 검사에서 일치한 문장마다 문맥을 읽고 verdict를 "표절 의심", "흔한 표현", "정당한 인용" 중 하나로 정하라. text는 일치 문장을 그대로 쓴다.
절대로 학생 대신 문장이나 코드를 써 주거나 정답을 알려 주지 말고 방향만 제시하라. summary는 한두 문장. digest: 제출 항목(장)마다 학생이 쓴 핵심을 한 문장으로 {item, point}. 개조식 한국어로 쓰고 JSON만 출력하라.
형식: {"rubric":[{"name":"","level":"","strength":"","improve":""}],"checks":[{"item":"","status":"","note":""}],"ai":[{"item":"","acts":[""],"tool":"","status":"","note":""}],"aiRate":[{"item":"","rate":0,"basis":""}],"digest":[{"item":"","point":""}],"simJudge":[{"text":"","verdict":""}],"summary":""}

${ctx()}
[과제]
${A.plan.brief}
[루브릭]
${JSON.stringify(A.plan.rubric)}
${sim&&sim.matches.length?`[유사도 검사] 규칙 기반 일치 ${sim.rate}%${sim.matches.map(m=>`\n- "${m.text}" (${SRC_LABEL[m.src]||m.src}: ${m.who}, ${m.rate}% 일치)`).join('')}\n`:''}[학생 제출물]
${pack(sub)}`,
 grade:(sub,sim)=>`너는 교수의 채점을 돕는 조교다. 아래 루브릭으로 학생 제출물의 채점 초안을 만들어라.
items: 루브릭 항목마다 level("탁월","우수","보통","미흡" 중 하나, lv 기술과 비교), score(0 이상 weight 이하 정수, 탁월 90% 이상·우수 75~89%·보통 55~74%·미흡 54% 이하), checks(그 항목 checks의 순서대로 충족 여부 true/false 배열), evidence(근거가 된 제출물 문장이나 코드를 그대로 인용), reason(한 문장).
questions: 학생이 직접 수행하고 원리를 이해했는지 확인할 질문 3개. overall: 총평 한 문장.
digest: 제출 항목(장)마다 학생이 실제로 주장하거나 발견한 핵심을 한 문장으로 {item, point}.
aiNote: AI 사용 신고와 항목별 규정, 유사도 검사 결과를 함께 보고 확인이 필요한 점을 한두 문장으로.
simJudge: 유사도 검사에서 일치한 문장마다 문맥을 읽고 verdict를 "표절 의심"(생각이나 문장 구성을 베낌), "흔한 표현"(기관명, 용어, 누구나 쓰는 문장), "정당한 인용"(출처를 밝히거나 과제 자료를 인용) 중 하나로 정하라. text는 일치 문장을 그대로 쓴다.
ai: 제출 항목마다 학생의 AI 대화 기록, 캡처, 설명을 읽고 실제로 한 AI 활동을 acts(다음 id 중에서: ${ACTS.map(a=>`${a.id}=${a.label}`).join(', ')})로 분류하고 tool, status("준수","확인 필요","위반"), note(한 문장)를 써라.
aiRate: 제출 항목마다 AI가 작성했을 가능성을 0~100 정수 rate로 추정하고 basis(근거 한 문장)를 써라. 문체의 일반성, 개인 경험·측정값 같은 구체성, 항목 간 문체 차이, AI 사용 신고 내용, 첨부 이미지가 실제 사진인지를 함께 보라. 판정이 아니라 추정임을 전제로 하라.
개조식 한국어로 쓰고 JSON만 출력하라.
형식: {"items":[{"name":"","level":"","score":0,"checks":[true],"evidence":"","reason":""}],"questions":["","",""],"overall":"","aiRate":[{"item":"","rate":0,"basis":""}],"aiNote":"","simJudge":[{"text":"","verdict":""}],"digest":[{"item":"","point":""}],"ai":[{"item":"","acts":[""],"tool":"","status":"","note":""}]}

${ctx()}
[과제]
${A.plan.brief}
[루브릭]
${JSON.stringify(A.plan.rubric)}
[유사도 검사] 규칙 기반 일치 ${sim.rate}%${sim.matches.map(m=>`\n- "${m.text}" (${SRC_LABEL[m.src]||m.src}: ${m.who}, ${m.rate}% 일치)`).join('')}
[학생 제출물]
${pack(sub)}`
};
P.ideas=()=>`너는 과목이 많아 과제를 어떻게 낼지 고민하는 대학 교수를 돕는 교수설계 전문가다. 아래 과목 정보, 참고 자료, 막연한 요청을 보고 서로 성격이 다른 과제 아이디어 3개를 제안하라.
각 아이디어: kind(분석 보고서, 실습 보고서, 논증 에세이, 발표, 프로젝트 등), title(과제명), summary(학생이 무엇을 하는지 두 문장), deliverable(제출물 형식), why(AI로 대신하기 어렵고 수업 요점을 확인할 수 있는 이유 한 문장).
개조식이 아닌 짧은 한국어 문장으로 쓰고 JSON만 출력하라. 형식: {"ideas":[{"kind":"","title":"","summary":"","deliverable":"","why":""}]}

${ctx()}
[핵심 요점] ${A.focus||'(없음)'}
[요청] ${A.req||'(없음)'}
[참고 자료]
${matText()||'(없음)'}`;
P.refine=q=>`너는 교수의 과제 설계를 돕는 조교다. 아래 과제 설계(JSON)를 교수의 요청대로 고쳐라. 요청과 관계없는 부분은 그대로 두라.
배점 합계는 100을 유지하고, 목차(items)를 바꾸면 평가 기준(rubric)과 장별 AI 규정(ai.level, ai.acts)도 맞춰라. ai.acts는 ${ACTS.map(a=>a.id).join(', ')} 중에서만 고른다. brief에 AI 사용 규정은 쓰지 마라.
JSON만 출력하라. 형식: {"plan":{"title":"","items":[],"rubric":[],"policy":{},"brief":"","goals":[],"tasks":[]},"changes":["바꾼 점 한 줄씩"]}

[교수 요청] ${q}
[현재 과제 설계]
${JSON.stringify({title:A.title,items:A.plan.items,rubric:A.plan.rubric,policy:A.plan.policy,brief:(A.plan.brief||'').split('[AI 사용 규정]')[0].trim(),goals:(A.meta||{}).goals,tasks:(A.meta||{}).tasks})}`;
P.suggest=()=>`너는 대학 교수가 과제 요청을 쓰도록 돕는 조교다. 아래 과목, 강의 자료, 교수가 적어 둔 말을 읽고 바로 쓸 수 있는 과제 요청 문장 3개를 제안하라.
각 요청은 2~3문장으로, 학생이 직접 할 일, 제출물 형식과 분량, 기한이나 조건을 담아라. 강의 자료의 구체적 개념과 용어를 써라. 교수가 적어 둔 말이 있으면 그 뜻을 살려라.
label은 요청을 요약한 6~14자. JSON만 출력하라. 형식: {"drafts":[{"label":"","text":""}]}

${ctx()}
[핵심 요점] ${A.focus||'(없음)'}
[교수가 적어 둔 말] ${A.req||'(없음)'}
[참고 자료]
${matText()||'(없음)'}`;
P.complete=t=>`교수가 과제 요청을 쓰고 있다. 지금까지 쓴 글 바로 뒤에 이어질 말을 한 구절(40자 이내)로 제안하라. 빠진 정보(학생이 할 일, 제출물, 분량, 기한, 개인·팀, AI 사용 범위) 중 하나를 채워라. 이미 있는 말은 반복하지 마라. 이어질 구절만 JSON으로. 형식: {"next":""}
[과목] ${(findA(A.id)||{c:{}}).c.name||''}
[강의 자료] ${(A.mats||[]).map(m=>m.name).join(', ')||'(없음)'}
[지금까지 쓴 글] ${t}`;
P.secmap=(items,heads)=>`학생 보고서의 제목 줄 목록과 과제의 장 목록이 있다. 장마다 그 내용에 해당하는 제목 줄 번호를 골라라. 제목 표현이 달라도 뜻이 같으면 고른다. 없으면 -1. JSON만. 형식: {"map":{"장 번호":줄 번호}}
[장 목록]
${items.map((it,k)=>`${k}: ${it.name} - ${it.desc||''}`).join('\n')}
[보고서 제목 줄]
${heads.map(h=>`${h.i}: ${h.t}`).join('\n')}`;
P.tips=()=>`아래 과제 초안을 검토하는 교수에게, 다듬기 입력란에 바로 넣을 수정 요청 5개를 제안하라.
이 과제의 실제 장 이름, 평가 요소 이름, 배점, AI 규정을 짚어 구체적으로 써라 (예: "'오탐 판단' 배점을 20점으로 올리고 '보고서 구성'은 5점으로"). 일반론 금지. 각 30자 이내의 짧은 명령문, 서로 다른 측면(배점, AI 규정, 분량·형식, 작성 가이드, 평가 기준, 일정·인원). 이미 적용한 요청은 반복하지 마라.
JSON만. 형식: {"tips":[""]}
${ctx()}
[장] ${A.plan.items.map(it=>`${it.name}(${it.format||''}, AI ${it.ai.level}, 가이드 ${(it.guide||[]).length}개)`).join(' / ')}
[평가 기준] ${A.plan.rubric.map(r=>`${r.name} ${r.weight}점(체크 ${(r.checks||[]).length}개)`).join(' / ')}
[기한·인원] ${(A.meta||{}).due||'미정'} · ${(A.meta||{}).work||'개인'}
[이미 적용한 요청] ${(A.refines||[]).map(r=>r.q).join(' / ')||'(없음)'}
[강의 자료] ${(A.mats||[]).map(m=>m.name).join(', ')||'(없음)'}`;
/* 예시 모드: 이 과제의 장·배점·규정을 보고 고칠 만한 곳을 짚음 */
const jo=(w,a,b)=>{const c=String(w).trim().slice(-1).charCodeAt(0);const has=c>=0xAC00&&c<=0xD7A3?(c-0xAC00)%28>0:/[0136789lmnr]$/i.test(String(w).trim());return w+(has?a:b)};
function offlineTips(){if(!A.plan)return [];const p=A.plan,R=p.rubric,I=p.items,M_=A.meta||{},out=[],q=n=>`'${n}'`;
  if(R.length>1){const s=[...R].sort((a,b)=>b.weight-a.weight),hi=s[0],lo=s[s.length-1];
    if(hi.weight-lo.weight>=15)out.push(`${q(hi.name)} 배점을 ${hi.weight-5}점으로 줄이고 '${lo.name}'${jo(lo.name,'을','를').slice(lo.name.length)} ${lo.weight+5}점으로`);else out.push(`${q(hi.name)} 배점을 ${hi.weight+5}점으로 높여 줘`)}
  const free=I.find(it=>it.ai.level==='허용'),ban=I.filter(it=>it.ai.level==='금지'),cond=I.find(it=>it.ai.level==='조건부 허용');
  if(free)out.push(`'${free.name}'${jo(free.name,'은','는').slice(free.name.length)} AI를 개념 질문까지만 허용`);else if(ban.length===I.length)out.push(`'${I[0].name}'${jo(I[0].name,'은','는').slice(I[0].name.length)} 자료 조사에 AI 허용`);else if(cond)out.push(`'${cond.name}'${jo(cond.name,'은','는').slice(cond.name.length)} AI 사용 금지로`);
  const g=[...I].sort((a,b)=>(a.guide||[]).length-(b.guide||[]).length)[0];if(g)out.push(`${q(g.name)} 작성 가이드를 더 구체적으로`);
  const r=[...R].sort((a,b)=>(a.checks||[]).length-(b.checks||[]).length)[0];if(r)out.push(`${q(r.name)} 체크포인트를 2개 더 추가`);
  const big=I.find(it=>/(\d+)\s*~\s*(\d+)\s*쪽|(\d{4,})자/.test(it.format||''));if(big)out.push(`${q(big.name)} 분량을 조금 줄여 줘`);
  if(!M_.due)out.push('마감을 2주 뒤로 정해 줘');else out.push(M_.work==='팀'?'개인 과제로 바꿔 줘':'2인 팀 과제로 바꾸고 역할 분담 표 추가');
  if((A.mats||[]).length)out.push(`강의 자료 ${q(A.mats[0].name.replace(/\.[a-z]+$/i,''))} 내용을 더 반영해 줘`);
  const done=new Set((A.refines||[]).map(x=>x.q));return out.filter(x=>!done.has(x)).slice(0,5)}
P.crit=()=>`아래 과제의 평가 기준에 빠진 평가 요소 하나를 제안하라. 이미 있는 요소와 겹치지 않게, 목차의 장과 학습 목표에 비추어 꼭 봐야 하는데 빠진 것을 골라라.
JSON만. 형식: {"name":"","desc":"무엇을 보는가 한 문장","weight":10,"checks":["체크포인트 2~3개"],"lv":["탁월","우수","보통","미흡 수준 설명 각 한 문장"],"items":["연결된 장 이름"]}
${ctx()}
[장] ${A.plan.items.map(it=>`${it.name}: ${it.desc||''}`).join(' / ')}
[지금 평가 기준] ${A.plan.rubric.map(r=>`${r.name} ${r.weight}점`).join(' / ')}`;
/* 예시 모드: 평가 기준과 연결되지 않은 장 → 그 장의 요소, 없으면 예시 요소 중 안 쓴 것 */
function offlineCrit(){const R=A.plan.rubric,used=new Set(R.map(r=>r.name)),linked=new Set(R.flatMap(r=>r.items||[]));
  const it=A.plan.items.find(i=>!linked.has(i.name)&&!R.some(r=>r.name.includes(i.name)||i.name.includes(r.name)));
  if(it){const g=(it.guide||[]).map(x=>x.replace(/할 것$/,'함'));return {name:`${it.name}의 완성도`,desc:`${it.name}에서 요구한 내용을 근거와 함께 빠짐없이 썼는지 본다`,weight:10,checks:g.length?g.slice(0,3):[`${it.name}의 요구 내용을 모두 다룸`,'판단마다 근거를 적음'],lv:[`${it.name}을 근거와 함께 완전하게 작성함`,'대부분 작성했으나 근거가 일부 약함','핵심 내용은 있으나 빠진 부분이 있음','요구 내용을 거의 다루지 않음'],items:[it.name]}}
  const p=presetList().find(x=>!used.has(x.name));return p?Object.assign(clone(p),{weight:10}):{name:'자기 성찰',desc:'과제를 하며 배운 점과 한계를 스스로 돌아봤는지 본다',weight:10,checks:['배운 점을 구체적으로 적음','부족한 점과 다음 계획을 적음'],lv:['구체적 경험을 바탕으로 깊이 성찰함','성찰이 있으나 다소 일반적임','형식적으로만 성찰함','성찰이 없음'],items:[]}}
P.aifit=()=>`대학 과제의 장마다 AI 사용 범위를 정하라. 그 장이 평가하려는 역량(학생이 직접 해야 하는 부분)은 막고, 학습을 돕는 활동만 허용한다.
활동 id: idea(아이디어 탐색), search(자료 조사), concept(개념 질문), polish(문장 다듬기), translate(번역), debug(오류 확인), draft(초안 작성), generate(결과물 생성), media(자료·이미지 생성)
level은 허용/조건부 허용/금지 중 하나. rule은 학생에게 보일 조건 한 문장. why는 교수에게 보일 이유 한 문장.
JSON만. 형식: {"items":[{"level":"","acts":[],"rule":"","why":""}]} (장 순서대로)
${ctx()}
[장] ${A.plan.items.map((it,k)=>`${k+1}. ${it.name} (${it.kind||'글'}): ${it.desc||''}`).join('\n')}
[평가 기준] ${A.plan.rubric.map(r=>`${r.name} ${r.weight}점`).join(' / ')}`;
/* 예시 모드: 장 이름과 성격으로 범위를 정함 */
function offlineAIFit(){const RULES=[
  [/성찰|느낀|소감|배운 점|참고 ?문헌|실측|측정|직접 실행|검증 결과|면담|인터뷰/,{level:'금지',acts:[],why:'학생 본인의 경험·기록이 평가 대상'}],
  [/서론|도입|문제 ?제기|아이디어|주제 선정/,{level:'조건부 허용',acts:['idea','search','concept'],why:'방향 탐색은 허용하고 주장 문장은 직접 쓰게 함'}],
  [/코드|수정|구현/,{level:'조건부 허용',acts:['concept','debug'],why:'코드는 직접 쓰고 오류 원인 질문만 허용'}],
  [/구성도|그림|다이어그램|도식|설계도/,{level:'조건부 허용',acts:['concept','search'],why:'그림은 직접 그리고 자료 조사만 허용'}],
  [/판단|판별|분석|근거|주장|결론|대응|해결|비교|평가|시나리오|타임라인|식별|반론/,{level:'조건부 허용',acts:['concept'],why:'판단과 근거가 핵심 역량이라 개념 확인만 허용'}],
  [/정리|용어|조사|자료|배경|이론|개요|현황|사례|설명/,{level:'조건부 허용',acts:['search','concept','polish','translate'],why:'자료 정리 장이라 조사·질문·다듬기 허용'}]];
  const pick=t=>{const r=RULES.find(([re])=>re.test(t));return r&&clone(r[1])};
  return {items:A.plan.items.map(it=>pick(it.name)||((it.kind||'글')==='코드'?clone(RULES[2][1]):null)||pick(it.desc||'')||{level:'조건부 허용',acts:['search','concept','polish'],why:'보조 활동만 허용'}),offline:true}}
/* 예시 모드 이어 쓰기: 빠진 조건 하나를 채움 */
function offlineComplete(t){const x=t.trim();if(x.length<4)return '';const sp=/[.,]$/.test(x)?' ':', ';
  if(!/보고서|에세이|발표|코드|실습|제출/.test(x))return sp+'분석 결과를 보고서로 제출하게';
  if(!/(장|자|쪽|분량)/.test(x))return sp+'A4 3~4장 분량으로';
  if(!/(주|일)\s*(기한|안|이내)|기한|마감/.test(x))return sp+'2주 기한';
  if(!/개인|팀|조별/.test(x))return sp+'개인 과제로';
  if(!/AI|인공지능/.test(x))return sp+'AI는 자료 조사와 개념 질문까지만 허용';
  if(!/근거|출처|인용/.test(x))return sp+'판단마다 근거를 적게 할 것';
  return ''}
/* 예시 모드: 과목·자료·적어 둔 말로 만든 요청 3개 (+ 이 과목의 시연 요청) */
function offlineSuggest(){const f=findA(A.id),c=f?f.c.name:'수업',mat=(A.mats||[])[0],topic=(mat?mat.name.replace(/\.[a-z]+$/i,'').replace(/^.*?주차[_\s]*/,'').replace(/_/g,' '):'')||c,w=(A.req||'').trim();
  const D=Object.values(DEMO).find(d=>d.req&&(d.mats||[]).some(m=>(A.mats||[]).some(x=>x.name===m.name)));
  const drafts=[
   {label:`${topic} 분석 보고서`,text:`${w?w+'. ':''}${topic}에서 배운 개념을 실제 자료에 적용해 문제를 찾고, 근거를 들어 분석하는 보고서 과제. 분석 대상 자료는 제공하고 판단마다 근거를 적게 할 것. A4 3~4장, 2주 기한, 개인 과제.`},
   {label:`${topic} 실습 기록`,text:`${w?w+'. ':''}${topic} 내용을 직접 실습하고 수행 과정과 결과를 기록하는 실습 보고서. 수행 화면 캡처와 측정값을 포함하고, 결과가 나온 원인을 수업 개념으로 설명하게 할 것. 2주 기한.`},
   {label:`${topic} 논증 에세이`,text:`${w?w+'. ':''}${topic}와 관련된 쟁점 하나를 골라 자기 입장을 정하고 근거와 반론을 다루는 1,500자 에세이. 출처를 밝혀 인용하게 하고, AI로 대신 쓰는 것은 막을 것.`}];
  if(D)drafts.unshift({label:D.short+' (시연 예시)',text:D.req});
  return {drafts:drafts.slice(0,3),offline:true}}
/* 예시 모드: 아이디어 3개 (요청과 자료의 낱말로 만든 기본 틀) */
function offlineIdeas(){const f=findA(A.id),mat=(A.mats||[])[0],k=(mat?mat.name.replace(/\.[a-z]+$/i,'').replace(/^.*?주차[_\s]*/,'').replace(/[_]/g,' '):'')||(f&&f.c.name)||'수업 주제',k2=k;
  return {ideas:[
   {kind:'분석 보고서',title:`${k} 사례 분석 보고서`,summary:`제공한 자료나 실제 사례에서 ${k}와 관련된 문제를 찾아 근거와 함께 분석한다. 분석 결과로 개선안을 제시한다.`,deliverable:'보고서(DOCX·PDF), 4개 장',why:'주어진 자료의 구체적인 근거를 인용해야 해서 AI의 일반론으로는 채울 수 없다.'},
   {kind:'실습 보고서',title:`${k2} 직접 수행 실습 보고서`,summary:`조건을 정해 ${k2}를 직접 수행하고 측정값이나 결과 화면을 기록한다. 결과의 원인을 수업 개념으로 설명한다.`,deliverable:'보고서와 수행 캡처',why:'직접 수행한 기록과 캡처는 AI가 만들어 낼 수 없다.'},
   {kind:'논증 에세이',title:`${k}에 대한 나의 입장`,summary:`${k}를 둘러싼 쟁점에 대해 입장을 정하고 근거와 반론을 다룬다. 출처를 밝혀 인용한다.`,deliverable:'1,500자 에세이',why:'자기 경험과 입장이 들어가야 하고, 제출 후 말로 설명하게 하면 이해를 확인할 수 있다.'}]}}
/* 예시 모드: 자주 쓰는 다듬기 요청만 규칙으로 반영 */
function offlineRefine(q0){let q=q0;const p=clone(A.plan),ch=[];const meta=A.meta=A.meta||{};
  const rebalance=keep=>{const rest=p.rubric.filter(r=>r!==keep),left=100-(+keep.weight||0),tot=rest.reduce((a,r)=>a+(+r.weight||0),0)||1;let acc=0;rest.forEach((r,i)=>{r.weight=i<rest.length-1?Math.round((+r.weight||0)*left/tot):left-acc;acc+=r.weight})};
  /* 이 과제에 맞춘 제안 문장('이름' 지정) 처리 */
  const itm=n=>p.items.find(it=>it.name===n),rub=n=>p.rubric.find(r=>r.name===n);let named=false;
  const ws=[...q.matchAll(/'([^']+)'\s*(?:배점을|을|를)?\s*(\d{1,2})\s*점으로/g)].map(m=>[rub(m[1]),+m[2]]).filter(x=>x[0]);
  if(ws.length){named=true;const fixed=new Set(ws.map(x=>x[0]));ws.forEach(([r,w])=>r.weight=w);const rest=p.rubric.filter(r=>!fixed.has(r)),left=100-ws.reduce((a,x)=>a+x[1],0),tot=rest.reduce((a,r)=>a+(+r.weight||0),0)||1;let acc=0;rest.forEach((r,i)=>{r.weight=i<rest.length-1?Math.round((+r.weight||0)*left/tot):left-acc;acc+=r.weight});ch.push(ws.map(([r,w])=>`${r.name} ${w}점`).join(', ')+'으로 배점 조정')}
  const setAI=(it,level,acts,msg)=>{named=true;it.ai.level=level;it.ai.acts=acts;it.ai.rule=autoRule(it);it.ai.ruleAuto=true;ch.push(`${it.name}: ${msg}`)};
  let m1;
  if((m1=q.match(/'([^']+)'(?:은|는)?\s*AI 사용 금지/))&&itm(m1[1]))setAI(itm(m1[1]),'금지',[],'AI 사용 금지');
  if((m1=q.match(/'([^']+)'(?:은|는)?\s*AI를 개념 질문까지만/))&&itm(m1[1]))setAI(itm(m1[1]),'조건부 허용',['concept'],'AI는 개념 질문까지만 허용');
  if((m1=q.match(/'([^']+)'(?:은|는)?\s*자료 조사에 AI 허용/))&&itm(m1[1]))setAI(itm(m1[1]),'조건부 허용',['search'],'자료 조사에 AI 허용');
  if((m1=q.match(/'([^']+)' 작성 가이드를 더 구체적으로/))&&itm(m1[1])){named=true;const it=itm(m1[1]);it.guide=(it.guide||[]).concat([`${it.name}에서 다룬 내용마다 근거(자료, 수치, 출처)를 함께 적을 것`,`${it.name}의 결론을 한두 문장으로 따로 정리할 것`]);ch.push(`${it.name} 작성 가이드 2개 추가`)}
  if((m1=q.match(/'([^']+)' 체크포인트를 (\d)개 더/))&&rub(m1[1])){named=true;const r=rub(m1[1]),its=p.items.filter(it=>(r.items||[]).includes(it.name)),src=its.flatMap(it=>it.guide||[]).map(g=>g.replace(/할 것$/,'함')).filter(g=>!(r.checks||[]).includes(g));const add=src.slice(0,+m1[2]);while(add.length<+m1[2])add.push(add.length?`${r.name}의 판단에 근거가 있음`:`${r.name}이 과제 요구에 맞게 작성됨`);r.checks=(r.checks||[]).concat(add);ch.push(`${r.name} 체크포인트 ${add.length}개 추가`)}
  if((m1=q.match(/'([^']+)' 분량을/))&&itm(m1[1])){named=true;const it=itm(m1[1]);if(it.limit)it.limit=Math.round(it.limit*.8/100)*100;it.format=String(it.format||'').replace(/[\d,]+(?=\s*자)/g,n=>Math.round(+n.replace(/,/g,'')*.8/100)*100+'');ch.push(`${it.name} 분량을 20% 줄임`)}
  if(/마감을 2주 뒤로/.test(q)){named=true;const d=new Date(Date.now()+14*864e5);meta.due=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;ch.push(`마감을 ${meta.due}로 정함`)}
  if(/개인 과제로/.test(q)){named=true;meta.work='개인';p.items=p.items.filter(it=>!/역할 분담/.test(it.name));ch.push('개인 과제로 바꿈')}
  if((m1=q.match(/강의 자료 '([^']+)' 내용을 더 반영/))){named=true;const it=p.items[0];it.guide=(it.guide||[]).concat([`강의 자료 "${m1[1]}"의 개념을 한 가지 이상 직접 적용할 것`]);ch.push(`${it.name} 가이드에 강의 자료 적용 조건 추가`)}
  if(named)q=q.replace(/'[^']+'[^,]*?(배점|가이드|체크포인트|분량|AI)[^,]*/g,'');
  if(/엄격|강하게|줄여.*AI|AI.*(줄|최소|금지)/.test(q)){p.items.forEach(it=>{if(it.ai.level==='허용'){it.ai.level='조건부 허용';it.ai.acts=LEVEL_ACTS['조건부 허용'].slice()}else if(it.ai.level==='조건부 허용')it.ai.acts=it.ai.acts.filter(a=>['concept','search'].includes(a))});p.policy.log='필수';ch.push('모든 장의 AI 허용 범위를 한 단계 좁힘','대화 기록 제출을 필수로')}
  if(/완화|느슨|허용.*(늘|넓)/.test(q)){p.items.forEach(it=>{if(it.ai.level==='조건부 허용'){it.ai.level='허용';it.ai.acts=LEVEL_ACTS['허용'].slice()}});ch.push('조건부 장을 허용으로 넓힘')}
  const lim=f=>p.items.forEach(it=>{if(it.limit)it.limit=Math.round(it.limit*f/100)*100;it.format=String(it.format||'').replace(/[\d,]+(?=\s*자)/g,n=>Math.round(+n.replace(/,/g,'')*f/100)*100+'').replace(/A4\s*([\d.]+)장/,(m,n)=>`A4 ${Math.max(.3,Math.round(n*f*10)/10)}장`)});
  if(/분량.*(줄|짧)|짧게/.test(q)){lim(.7);ch.push('장별 분량을 30% 줄임')}
  if(/분량.*(늘|길)|길게/.test(q)){lim(1.3);ch.push('장별 분량을 30% 늘림')}
  if(/구체|자세|세분/.test(q)&&/평가|루브릭|기준/.test(q)){p.rubric.forEach(r=>{const its=p.items.filter(it=>(r.items||[]).includes(it.name)||it.name.includes(r.name)||r.name.includes(it.name));
    if(!(r.checks||[]).length)r.checks=(its.flatMap(it=>it.guide||[]).slice(0,3).map(g=>g.replace(/할 것$/,'함')));if(!(r.checks||[]).length)r.checks=[r.high];
    if(!(r.lv||[]).length)r.lv=[r.high,`${r.high}. 다만 일부 근거가 약함`,r.mid,r.low];r.desc=r.desc||`${r.name}: ${r.high}`});ch.push('평가 요소마다 체크포인트와 4단계 수준을 붙임')}
  const m=q.match(/([가-힣A-Za-z·\s]{2,20}?)\s*배점(?:을|를)?\s*(\d{1,2})\s*점/);if(m){const r=p.rubric.find(x=>x.name.replace(/\s/g,'').includes(m[1].trim().replace(/\s/g,''))||m[1].includes(x.name));if(r){r.weight=+m[2];rebalance(r);ch.push(`${r.name} 배점을 ${m[2]}점으로, 나머지는 비율대로 조정`)}}
  if(/핵심|요점/.test(q)&&/배점|비중/.test(q)){const r=p.rubric.slice().sort((a,b)=>b.weight-a.weight)[0];r.weight=Math.min(60,(+r.weight||0)+10);rebalance(r);ch.push(`${r.name} 배점을 ${r.weight}점으로 올림`)}
  if(/팀/.test(q)&&!/개인 과제로/.test(q)){meta.work='팀';if(!p.items.some(it=>/역할/.test(it.name))){p.items.push({name:'역할 분담과 기여',desc:'팀원별 맡은 일과 기여 내용',format:'표',kind:'글',limit:600,guide:['팀원마다 맡은 장과 한 일을 적을 것','회의 기록이나 작업 기록을 근거로 붙일 것'],ai:{level:'금지',acts:[],rule:'직접 작성'}})}ch.push('팀 과제로 바꾸고 역할 분담 장을 추가')}
  if(!ch.length)throw {message:'예시 모드에서는 AI 규정(엄격·완화), 분량, 평가 기준 구체화, "○○ 배점 30점", 팀 과제 요청만 바로 반영합니다. Claude에 연결되면 자유롭게 요청할 수 있습니다.'};
  return {plan:p,changes:ch,offline:true}}
const sameArr=(a,b)=>JSON.stringify((a||[]).map(x=>String(x||'').trim()))===JSON.stringify((b||[]).map(x=>String(x||'').trim()));
async function ask(kind,prompt,demoOK,images){
  const D=DEMO[A.demo];
  if(sample){
    try{const o={modelTier:'default'};if(images&&images.length){try{if((await sample.limits()).images)o.images=images}catch(e){}}
      let v;try{v=await sample.json(prompt,o)}catch(e1){if(e1&&e1.code==='not_granted')throw e1;const r=await sample(prompt,o);const m=String(r&&r.text||'').match(/\{[\s\S]*\}/);if(!m)throw e1;v=JSON.parse(m[0])}if(v&&typeof v==='object')return v;throw {message:'AI 응답 형식 오류'}}
    catch(err){if(err&&err.code==='not_granted'){sample=null;modeEl.textContent='예시 결과 모드'}else if(!(D&&demoOK))throw err}
  }
  if(D&&demoOK&&D[kind])return clone(D[kind]);
  throw {message:'Claude에 연결되지 않아 예시 과제만 처리할 수 있습니다. 예시 요청을 눌러 시연해 보세요.'};
}
const demoOf=()=>DEMO[A.demo]||null;
const isDemoPlan=()=>{const D=demoOf();return !!D&&!!A.plan&&JSON.stringify(A.plan.items.map(i=>i.name))===JSON.stringify(D.plan.items.map(i=>i.name))&&JSON.stringify(A.plan.rubric.map(r=>r.name))===JSON.stringify(D.plan.rubric.map(r=>r.name))};
const demoMe=()=>(demoOf()||{}).me||{answers:[],decl:[]};


/* ---------- Claude 없이 동작하는 기본 처리 (예시 모드) ---------- */
const guess=s=>/실험|실습|측정|관찰|조건/.test(s)?'lab':/코드|코딩|구현|프로그램|함수|앱|웹/.test(s)?'code':/보고서|문제|해결|분석|조사|제안/.test(s)?'report':'custom';
/* 요청에 적힌 목차("목차는 A, B, C")와 "~ 보고서" 제목을 찾아 씀 */
const reqToc=()=>{const m=(A.req||'').match(/(?:목차|순서|구성|장)(?:는|은|:)?\s*([^.\n]+)/);if(!m)return [];const xs=m[1].split(/\s*(?:,|·|\/|→|>)\s*/).map(x=>x.replace(/^\d+[.)]\s*/,'').replace(/(로|으로)?\s*(구성|작성|하기|할 것|순서).*$/,'').trim()).filter(x=>x&&x.length<=24);return xs.length>=2?xs:[]};
const reqTitle=()=>{const m=(A.req||'').match(/([^.\n]{2,40}?(?:보고서|에세이|기획서|제안서|분석서|리포트))/);if(!m)return '';return m[1].replace(/^.*(?:자료로|자료를 바탕으로|바탕으로|대해|대한)\s*/,'').replace(/^(팀별로|개인별로|학생들?이?)\s*/,'').trim()};
const offTitle=()=>{const rt=reqTitle();if(rt)return rt;const s=(A.req.split(/[.\n]/)[0]||'').replace(/^(팀별로|개인별로|학생들?이?|우리 ?과에서)\s*/,'');const m=s.match(/^(.{2,26}?)(을|를)\s/);return ((m?m[1]:s.slice(0,24)).trim()||'새 과제')};
function offlinePlan(){
  if(/팀/.test(A.req)){A.meta=A.meta||{};A.meta.work='팀'}
  const ty=guess(A.req+' '+(A.mats||[]).map(m=>m.name).join(' ')),rub=(PRESET[ty]||PRESET.custom).slice(0,4).map(clone);
  const toc=reqToc(),ban=/AI|금지|허용/;
  if(toc.length){const ref=toc.filter(x=>/참고|문헌|출처/.test(x)),body=toc.filter(x=>!/참고|문헌|출처/.test(x));
    rub.length=0;body.forEach((n,i)=>rub.push({name:n,weight:0,high:`${n}을 근거와 함께 구체적으로 씀`,desc:`${n}의 완성도`,checks:[`${n}의 핵심을 다룸`,'근거나 사례를 제시함'],lv:['구체적이고 근거가 충분함','대체로 충실함','일부만 다룸','거의 다루지 않음'],items:[n]}));
    if(ref.length)rub.push({name:'출처와 형식',weight:0,high:'출처를 일관된 형식으로 밝힘',desc:'출처 표기',checks:['본문 인용과 문헌 목록이 맞음'],lv:['일관됨','대체로 맞음','일부 누락','없음'],items:[ref[0]]});
    const n=rub.length,base=Math.floor(100/n/5)*5;rub.forEach(r=>r.weight=base);rub[0].weight+=100-base*n;
    const strict=/직접|금지/.test(A.req)&&/개념/.test(A.req);
    const P0={offline:true,type:ty,title:offTitle(),elements:toc.map(n=>({name:n,status:'명확',comment:'요청에 적힌 목차를 그대로 씀.',suggestion:''})),
      items:toc.map((n,i)=>{const isRef=/참고|문헌|출처/.test(n);const lv=isRef?{level:'허용'}:strict?(/설계|정책|분석|판단|결론|한계/.test(n)?{level:'조건부 허용',acts:['concept'],rule:'개념 질문까지만 쓸 수 있다. 내용은 직접 쓴다'}:{level:'조건부 허용',acts:['concept','search'],rule:'개념 질문과 자료 조사까지만 쓸 수 있다'}):(i===0?{level:'허용'}:{level:'조건부 허용',rule:'결과물 문장은 직접 작성'});
        return {name:n,desc:isRef?'본문에서 인용한 자료 목록':`${n}에 해당하는 내용을 작성함`,format:isRef?'저자, 연도, 제목':'A4 0.5~1장',kind:'글',limit:0,guide:isRef?['본문에서 인용한 자료만 적을 것','저자, 연도, 제목을 같은 형식으로 쓸 것']:[`${n}의 핵심을 수업 자료와 연결해 쓸 것`,'구체적인 사례나 근거를 함께 제시할 것'],ai:normAI(lv)}}),
      policy:defPolicy(),rubric:rub,goals:[],tasks:[]};
    P0.brief=`[과제 개요]\n${A.req.trim()}\n\n[제출 항목]\n${toc.map((n,i)=>`${i+1}) ${n}`).join('\n')}\n\n[평가 기준]\n${rub.map(r=>`${r.name} ${r.weight}`).join(', ')} (합계 100)`;
    A.type=ty;return P0}
  const tot=sumW(rub);rub.forEach((r,i)=>r.weight=i<rub.length-1?Math.round(r.weight*100/tot/5)*5:0);rub.at(-1).weight=100-sumW(rub.slice(0,-1));
  A.type=ty;
  return {offline:true,type:ty,title:offTitle(),elements:rub.map(r=>({name:r.name,status:'개방형',comment:'예시 모드에서 만든 기본 구조라 세부 요구는 학생 재량으로 둠.',suggestion:`필요하면 "${r.high}"을 안내문에 추가할 것.`})),
   items:rub.map((r,i)=>({name:r.name,desc:`${r.name}에 해당하는 내용을 작성함`,format:'A4 0.5장 내외',kind:ty==='code'&&i===0?'코드':'글',limit:0,guide:[r.high,'구체적인 사례나 자료를 함께 제시할 것'],ai:normAI(i===0?{level:'허용'}:{level:'조건부 허용',rule:'결과물 문장은 직접 작성'})})),policy:defPolicy(),
   brief:`${A.req.trim()}\n\n[제출 항목]\n${rub.map((r,i)=>`${i+1}) ${r.name}`).join('\n')}`,rubric:rub,goals:[],tasks:[]};
}
/* 예시 모드의 AI 활용률 추정: 문체(check.js) + 신고 내용 + 다른 제출물과의 일치 */
function offlineRates(sub,sim){return A.plan.items.map((it,k)=>{
  if(!hasAns(sub,k))return {item:it.name,rate:0,basis:'작성되지 않음.'};
  const txt=String((sub.answers||[])[k]||'');if(!txt.trim())return {item:it.name,rate:0,basis:'첨부 파일만 있어 문체를 볼 수 없음.'};
  const st=styleOf(txt),d=normDecl((sub.decl||[])[k]),why=st.reasons.slice();let r=st.rate;
  if(d.used){const v=review(it,d);if(v.acts.some(x=>['draft','generate','media'].includes(x))){r+=15;why.push('초안·생성 활동 신고')}}
  if(sim.matches.some(x=>x.k===k)){r+=12;why.push('다른 글과 일치하는 문장')}
  return {item:it.name,rate:Math.max(0,Math.min(97,Math.round(r))),basis:(why.join(', ')||'뚜렷한 특징 없음')+'.'}})}
function offlineSelf(sub,sim){const it=A.plan.items;return {offline:true,
  rubric:A.plan.rubric.map((r,k)=>{const L=String((sub.answers||[])[k]||'').length;return {name:r.name,level:L>200?'상':L>60?'중':'하',strength:L?'항목을 작성함.':'작성되지 않음.',improve:L>200?'근거와 사례를 한 번 더 점검할 것.':`"${r.high}" 수준이 되도록 내용을 보강할 것.`}}),
  checks:it.map((x,k)=>({item:x.name,status:hasAns(sub,k)&&String((sub.answers||[])[k]||'').length>=60?'충족':'부족',note:hasAns(sub,k)?((x.guide||[])[0]?`가이드라인 확인: ${x.guide[0]}`:'요구 내용을 다시 확인할 것.'):'작성되지 않음.'})),
  ai:it.map((x,k)=>{const c=review(x,declOf(sub,k));return {item:x.name,acts:c.acts,tool:c.tool,est:true,status:c.status,note:c.issues.join(' ')||(declOf(sub,k).used?'추정한 활동이 허용 범위 안에 있음.':'AI 사용 없음.')}}),
  aiRate:offlineRates(sub,sim),summary:'예시 모드의 규칙 기반 점검 결과임. Claude에 연결하면 내용까지 평가함.'}}
function offlineGrade(sub,sim){const rates=offlineRates(sub,sim),R=A.plan.rubric;
  const items=R.map((r,k)=>{const txt=rubricText(sub,r,k),L=txt.trim().length+(((sub.att||{})[k]||[]).length?120:0),w=+r.weight||0,ck=autoChecks(sub,r,k),ratio=ck.length?ck.filter(Boolean).length/ck.length:0;
    const mx=Math.max(L,...subs().map(o=>rubricText(o,r,k).trim().length)),lr=mx?L/mx:0;
    const score=L?Math.round(w*Math.min(.97,.3+.4*ratio+.27*lr)):0,lv=lvOf(score,w);
    return {name:r.name,level:LVL[lv],score,checks:ck,evidence:(txt.replace(/([.!?])\s+/g,'$1\n').split('\n').find(x=>x.trim().length>12)||'(미작성)').trim(),reason:L?`${LVL[lv]} 수준에 가까움: ${lvTexts(r)[lv]||''}`:'작성되지 않음.'}});
  const by=items.map((x,k)=>({x,f:(+R[k].weight||1)?x.score/(+R[k].weight||1):0,r:R[k]})).sort((a,b)=>b.f-a.f),best=by[0],weak=by[by.length-1];
  const overall=best&&weak&&best!==weak?`${best.r.name}은(는) 비교적 잘 드러남. ${weak.r.name}은(는) "${weak.r.high}" 수준이 되도록 보완할 것.`:'루브릭 기준에 맞춰 전체 내용을 보완할 것.';
  return {offline:true,items,questions:A.plan.items.slice(0,3).map(x=>`${x.name}에서 작성한 내용을 직접 설명해 보세요.`),overall,
  ai:A.plan.items.map((x,k)=>{const c=review(x,declOf(sub,k));return {item:x.name,acts:c.acts,tool:c.tool,est:true,status:c.status,note:c.issues.join(' ')}}),
  aiRate:rates,aiNote:rates.filter(r=>r.rate>=50).map(r=>`${r.item}: ${r.basis}`).join(' ')||'확인이 필요한 AI 사용 정황이 없음.'}}
async function askOr(kind,prompt,ok,images,fb){try{return await ask(kind,prompt,ok,images)}catch(e){if(fb){toast(sample?`AI 응답을 받지 못해 기본 처리로 진행했습니다. (${(e&&e.message)||'오류'})`:'Claude에 연결되지 않아 예시 모드의 기본 처리로 진행했습니다.');return fb()}throw e}}

