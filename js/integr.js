/* 연동·확장 (확장 설계를 보여 주는 화면. 실제 연결은 하지 않음)
   LMS 연동(LTI 1.3, REST), Rubrix API, MCP(Rubrix 기능을 AI 도구에 공개 / 검사·채점 모델을 바꿔 끼움) */
const API_EP=[
 {m:'POST',p:'/v1/assignments/draft',d:'강의 자료와 콘셉트로 과제 초안 생성 (양식, 루브릭, 장별 AI 규정)',req:{course_id:'NET-2026-2',concept:'방화벽·IDS 로그로 침해 여부를 판단하는 보고서',materials:['file_8a1f']},res:{assignment_id:'asg_102',title:'웹서버 침해 의심 로그 분석 보고서',sections:4,rubric_total:100,status:'draft'}},
 {m:'POST',p:'/v1/assignments/{id}/refine',d:'다듬을 부분을 말로 요청해 초안 수정',req:{instruction:'대응 정책 배점을 30점으로, AI 사용은 더 엄격하게'},res:{assignment_id:'asg_102',changed:['rubric','ai_policy']}},
 {m:'POST',p:'/v1/assignments/{id}/submissions',d:'학생 보고서 파일 제출 (DOCX, PDF, PPTX) + AI 활용 기록',req:{student_id:'20261234',file:'report.docx',ai_log:'나: ... / AI: ...'},res:{submission_id:'sub_5521',sections_found:'4/4'}},
 {m:'GET',p:'/v1/submissions/{id}/check',d:'검사 결과: 출처별 유사도, AI 활용률 추정, 장별 AI 규정 판정',res:{similarity:{total:14,peer:2,materials:11,ai_answer:0},ai_rate_estimate:23,ai_policy:'준수',sections:[{name:'공격 판별과 근거',ai_rate:22,status:'준수'}]}},
 {m:'POST',p:'/v1/submissions/{id}/grade-draft',d:'루브릭 채점 초안 (점수, 근거 문장, 이해 확인 질문)',res:{draft:true,total:82,items:[{name:'공격 판별',score:26,evidence:'정상 검색은 412바이트인데 UNION 요청은 5321바이트'}]}},
 {m:'POST',p:'/v1/grades/{id}/confirm',d:'교수 확정 점수를 LMS 성적부로 전송',res:{synced_to_lms:true}}];
const HOOKS=['submission.created','submission.checked','grade.confirmed','ai_policy.violation'];
const MCP_TOOLS=[
 {n:'list_pending_reviews',d:'평가 대기·확인 필요 제출물 목록',ex:'"네트워크 보안에서 확인할 제출물 알려 줘"'},
 {n:'draft_assignment',d:'강의 자료와 콘셉트로 과제 초안 만들기',ex:'"이번 주 강의 자료로 로그 분석 과제 만들어 줘"'},
 {n:'check_submission',d:'보고서 유사도·AI 활용률·규정 검사',ex:'"정다온 보고서 검사 결과 요약해 줘"'},
 {n:'get_report',d:'과제 결과지 요약',ex:'"웹 보안 과제 결과지 보여 줘"'},
 {n:'suggest_feedback',d:'학생별 코멘트 초안 (교수 확인 후 공개)',ex:'"AI 규정 위반 학생에게 보낼 코멘트 초안 써 줘"'}];
const MODELS=[{n:'Claude',s:'지금 연결됨',d:'artifact 안에서 키 없이 호출 (과제 생성, 검수, 채점 초안)',on:true},{n:'다른 상용 AI',s:'MCP·API로 확장',d:'기관이 계약한 모델로 교체'},{n:'교내·로컬 모델',s:'MCP로 확장',d:'개인정보를 밖으로 보내지 않는 학내 서버 모델'},{n:'규칙 기반 엔진',s:'항상 사용',d:'유사도, 문체 추정, 규정 대조. AI가 없어도 동작',on:true}];
const jsonBlock=o=>`<pre class="code">${esc(JSON.stringify(o,null,2))}</pre>`;
function archSvg(){const box=(x,y,w,h,t,s,cls)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="${cls||'ab'}"/><text x="${x+w/2}" y="${y+h/2-(s?4:-5)}" text-anchor="middle" class="at">${t}</text>${s?`<text x="${x+w/2}" y="${y+h/2+14}" text-anchor="middle" class="as">${s}</text>`:''}</g>`;
  const ar=(x1,y1,x2,y2,l)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="al" marker-end="url(#ah)"/>${l?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-6}" text-anchor="middle" class="as">${l}</text>`:''}`;
  return `<svg class="arch" viewBox="0 0 760 250" role="img" aria-label="연동 구조"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ahp"/></marker></defs>
   ${box(10,30,150,64,'학교 LMS','과목·명단·성적부')}${box(10,150,150,64,'AI 도구','Claude 등 (MCP 클라이언트)')}
   ${box(285,80,190,90,'Rubrix','과제 설계 · 검사 · 채점 초안','main')}
   ${box(600,20,150,56,'검사 엔진','유사도·문체·규정')}${box(600,97,150,56,'AI 모델','MCP로 교체 가능')}${box(600,174,150,56,'문서 읽기','DOCX·PDF·PPTX')}
   ${ar(160,62,285,105,'LTI 1.3 · REST')}${ar(160,182,285,150,'MCP')}${ar(475,110,600,48)}${ar(475,125,600,125)}${ar(475,140,600,202)}</svg>`}
function profIntegr(){const tab=S.itab||'lms';
  const tabs=[['lms','LMS 연동'],['api','Rubrix API'],['mcp','MCP · AI 도구']];
  let body='';
  if(tab==='lms')body=`<div class="grid"><div><h3 class="h3">학교 LMS에 붙여 쓰기</h3><ol class="steps2">
     <li>LTI 1.3으로 LMS 과목에 Rubrix를 도구로 추가 (교수·학생은 LMS 계정 그대로 사용)</li><li>과목, 수강생 명단, 과제 마감을 LMS에서 가져옴</li><li>Rubrix에서 만든 과제와 보고서 양식을 LMS 과제란에 게시</li><li>학생이 LMS에 올린 보고서 파일을 Rubrix가 받아 검사</li><li>교수가 확정한 점수와 코멘트만 LMS 성적부로 보냄</li></ol>
     <p class="note">AI 초안이나 추정치는 LMS로 보내지 않습니다. 확정한 결과만 보냅니다.</p></div>
    <div><h3 class="h3">연동 방식</h3><table class="mini-t"><tbody>
     <tr><td><b>LTI 1.3</b></td><td>로그인·과목 연결·성적 전송 표준 (대부분의 LMS 지원)</td></tr><tr><td><b>REST API</b></td><td>학교 자체 LMS나 학사 시스템과 직접 연결</td></tr><tr><td><b>웹훅</b></td><td>제출·검사 완료·확정 시 학교 시스템에 알림</td></tr><tr><td><b>CSV</b></td><td>연동 전 단계: 결과를 표로 내보내기 (지금 지원)</td></tr></tbody></table></div></div>`;
  else if(tab==='api')body=`<p class="note" style="margin:0 0 12px">학교 시스템이나 다른 서비스가 Rubrix 기능을 쓸 수 있는 REST API 설계입니다. 예시 값은 시연용입니다.</p>
    ${API_EP.map((e,i)=>`<details class="ep" ${i===0?'open':''}><summary><span class="mth m-${e.m.toLowerCase()}">${e.m}</span><code>${esc(e.p)}</code><span class="note">${esc(e.d)}</span></summary><div class="grid">${e.req?`<div><b class="note">요청</b>${jsonBlock(e.req)}</div>`:''}<div><b class="note">응답</b>${jsonBlock(e.res)}</div></div></details>`).join('')}
    <h3 class="h3" style="margin-top:16px">웹훅 이벤트</h3><div class="chips">${HOOKS.map(h=>`<span class="act"><code>${h}</code></span>`).join('')}</div>`;
  else body=`<div class="grid"><div><h3 class="h3">Rubrix를 AI 도구에서 쓰기 (MCP 서버)</h3><p class="note" style="margin:0 0 8px">Rubrix 기능을 MCP 도구로 공개하면 Claude 같은 AI 도구에서 말로 업무를 처리할 수 있습니다.</p>
     <table class="mini-t"><tbody>${MCP_TOOLS.map(t=>`<tr><td><code>${t.n}</code><br><span class="note">${esc(t.d)}</span></td><td class="note">${esc(t.ex)}</td></tr>`).join('')}</tbody></table>
     <b class="note" style="display:block;margin-top:10px">AI 도구 설정 예시</b>${jsonBlock({mcpServers:{rubrix:{url:'https://rubrix.example.ac.kr/mcp',auth:'LMS 계정 로그인 (OAuth)'}}})}</div>
    <div><h3 class="h3">검사·채점 AI 모델 바꿔 끼우기</h3><div class="models">${MODELS.map(m=>`<div class="model"><div class="hrow" style="margin:0"><b>${m.n}</b><span class="chip ${m.on?'c-ok':'c-open'}">${m.s}</span></div><p class="note" style="margin:2px 0 0">${m.d}</p></div>`).join('')}</div>
     <p class="note">어떤 모델을 쓰든 같은 루브릭과 규칙으로 판단합니다.</p></div></div>`;
  return `<div class="dash-h"><div><p class="note" style="margin:0">확장 설계 · 시연용 화면이며 실제 연결은 하지 않습니다</p><h1>연동·확장</h1></div></div>
  <section class="card" style="margin-bottom:16px">${archSvg()}</section>
  <section class="card detail"><div class="dhead" style="padding-top:4px"><div class="dtabs" role="tablist" style="margin-top:0">${tabs.map(([k,l])=>`<button role="tab" data-act="itab" data-v="${k}" aria-selected="${tab===k}">${l}</button>`).join('')}</div></div><div class="dbody">${body}</div></section>`}
