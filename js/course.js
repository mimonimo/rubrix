/* 강의 설계: 과목 단위로 학습 성과(모든 과제의 공통 채점 기준)와 주차별 커리큘럼, 강의 자료를 만들고
   주차에서 바로 과제를 만듦. 과제 루브릭은 학습 성과에 연결되어 학기 내내 같은 기준으로 채점됨.
   데이터: course.cplan = {req, outcomes:[{id,name,desc}], weeks:[{w,topic,points[],trend,clo[],mat,aid}], basis, at, offline} */

/* 시연용: 네트워크보안 및 응용의 강의 계획 (기존 과제 4개가 3·9·12·13주차에 연결됨) */
const CPLAN_SEED={netterm:{trends:[{name:'원격 접속의 제로트러스트 전환',desc:'SSL VPN 장비 취약점 악용이 이어지며 ZTNA 도입이 늘고 있다',impact:'높음',weeks:[13,14],clo:['O3','O4'],src:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf'},{name:'AI 결과 검증 역량 요구',desc:'AI가 만든 정책·코드를 검증 없이 쓰는 사례가 늘어 검증 교육이 필요하다',impact:'높음',weeks:[12],clo:['O4','O5'],src:'산업체 자문위원 의견 요약 (2026-08).docx'},{name:'근거 기반 로그 분석',desc:'신입 인력에게 로그·패킷으로 판단하는 역량을 가장 크게 요구한다',impact:'높음',weeks:[8,9],clo:['O2'],src:'산업체 자문위원 의견 요약 (2026-08).docx'},{name:'양자내성암호 전환 준비',desc:'PQC 표준과 TLS 하이브리드 키 교환 시범 적용이 시작됐다',impact:'중간',weeks:[4],clo:['O1'],src:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf'},{name:'경계 보안의 클라우드 이동',desc:'SASE·SSE로 네트워크 경계 통제가 클라우드로 옮겨가고 있다',impact:'중간',weeks:[11],clo:['O1','O3'],src:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf'},{name:'비밀번호 없는 인증 확산',desc:'패스키(FIDO2)로 비밀번호를 대체하는 서비스가 늘고 있다',impact:'중간',weeks:[5],clo:['O1','O3'],src:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf'}],refs:[{name:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',text:'- 원격 접속: SSL VPN 장비 취약점 악용 사고가 이어지며 제로트러스트 네트워크 접근(ZTNA) 도입 확대\n- 암호: 양자내성암호(PQC) 전환 준비, TLS 하이브리드 키 교환 시범 적용\n- 인증: 패스키(FIDO2) 확산으로 비밀번호 없는 로그인 증가\n- 클라우드: SASE·SSE로 경계 보안이 클라우드로 이동\n- 공격: 생성형 AI로 피싱·정찰 자동화, 방어 측도 AI 보조 경보 분류 도입'},{name:'산업체 자문위원 의견 요약 (2026-08).docx',text:'- 신입 보안 인력에게 로그·패킷을 근거로 판단하는 역량을 가장 크게 요구\n- AI가 만든 정책·코드를 검증 없이 쓰는 사례가 늘어 검증 역량 교육 필요\n- 실제 기관 규모(인원·장비)에 맞춘 설계 경험이 부족하다는 의견'}],ver:1,log:[{at:Date.parse('2026-09-01'),ver:1,what:'강의 계획 생성'}],focus:'근거 기반 판단 — 로그·패킷·설정 같은 실제 증거로 위협을 진단하고, 결론마다 근거를 밝힌다\n현장 맞춤 설계 — 기관의 규모와 자원에 맞춰 최소 권한·다중 방어 원칙을 적용한다\nAI 결과 검증 — AI가 제시한 답과 정책은 근거와 출처로 확인한 뒤에 활용한다',req:'사이버보안과 2학년 대상. 최근 기술 변화(제로트러스트, SASE, 양자내성암호, AI 기반 공격·방어)를 반영해 15주 강의 계획을 짜 줘. 실습 보고서 위주로 평가.',
 basis:'2026-2학기 기준 · 최근 보안 동향 반영',
 outcomes:[
  {id:'O1',name:'핵심 개념 이해',desc:'네트워크 보안 용어와 장비의 동작 원리를 정확히 설명한다'},
  {id:'O2',name:'위협 분석',desc:'로그·트래픽·구성에서 위협을 찾아 근거와 함께 판별한다'},
  {id:'O3',name:'보안 설계',desc:'최소 권한·다중 방어 원칙으로 정책과 구성을 설계한다'},
  {id:'O4',name:'검증과 개선',desc:'설계를 시험하고 한계와 개선안을 제시한다'},
  {id:'O5',name:'자료·AI 활용',desc:'자료와 AI 답변을 검증하고 출처를 밝혀 활용한다'}],
 weeks:[
  {w:1,ref:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',topic:'네트워크 보안 개요와 최신 위협 동향',points:['보안 3요소와 공격 표면','공격 자동화와 AI 기반 피싱','이번 학기 평가 방식'],trend:'생성형 AI로 피싱·정찰이 자동화되는 흐름 반영',clo:['O1']},
  {w:2,topic:'TCP/IP 구조와 공격 지점',points:['계층별 프로토콜','스캐닝과 스푸핑','패킷 캡처 실습'],trend:'',clo:['O1','O2']},
  {w:3,topic:'보안 장비와 핵심 용어',points:['방화벽·IDS/IPS·WAF·프록시','장비 배치(DMZ, 내부망)','용어 정의의 정확성'],trend:'',clo:['O1','O5'],match:'핵심 용어'},
  {w:4,ref:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',topic:'암호 기초와 TLS 1.3',points:['대칭·공개키 암호','TLS 1.3 핸드셰이크','인증서와 PKI'],trend:'양자내성암호(PQC) 표준과 하이브리드 키 교환 도입',clo:['O1']},
  {w:5,ref:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',topic:'인증과 접근 통제',points:['다중 인증(MFA)','역할 기반 접근 통제','세션 관리'],trend:'패스키(FIDO2)로 비밀번호를 대체하는 흐름',clo:['O1','O3']},
  {w:6,topic:'무선 네트워크 보안',points:['WPA3와 SAE','불법 AP 탐지','무선 침입 시나리오'],trend:'',clo:['O2']},
  {w:7,topic:'중간 점검',points:['1~6주 개념 정리','사례 토론','실습 점검'],trend:'',clo:['O1','O2']},
  {w:8,ref:'산업체 자문위원 의견 요약 (2026-08).docx',topic:'로그 수집과 SIEM',points:['로그 종류와 수집 경로','상관 분석 규칙','경보 피로 줄이기'],trend:'AI 보조 경보 분류(SOC 자동화) 확산',clo:['O2']},
  {w:9,topic:'침입 탐지와 로그 분석',points:['웹 접근 로그 읽기','공격 판별 근거','오탐과 미탐'],trend:'',clo:['O2','O4'],match:'로그 분석'},
  {w:10,topic:'웹 공격과 WAF',points:['SQL 인젝션·XSS','WAF 규칙','우회 기법'],trend:'',clo:['O2','O3']},
  {w:11,ref:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',topic:'클라우드 네트워크 보안',points:['보안 그룹과 VPC','SASE·SSE 구조','공유 책임 모델'],trend:'SASE·SSE로 경계 보안이 클라우드로 옮겨가는 흐름',clo:['O1','O3']},
  {w:12,ref:'산업체 자문위원 의견 요약 (2026-08).docx',topic:'방화벽 정책 설계',points:['기본 거부와 규칙 순서','관리 포트 보호','AI가 만든 정책 검증'],trend:'AI가 생성한 보안 정책을 사람이 검증하는 실무 흐름',clo:['O3','O4','O5'],match:'방화벽'},
  {w:13,ref:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',topic:'VPN과 원격 접속 보안',points:['IPsec VPN과 SSL VPN','원격 접속 정책 설계 원칙','MFA·단말 점검·세션·로그'],trend:'SSL VPN 장비 취약점 악용 증가와 ZTNA로의 전환',clo:['O1','O3','O4'],match:'원격 접속'},
  {w:14,ref:'보안 산업 동향 2026 (학과 산학 세미나 자료).pdf',topic:'제로트러스트 아키텍처',points:['항상 검증 원칙','마이크로 세그멘테이션','ZTNA 설계'],trend:'제로트러스트 도입 가이드라인 확산',clo:['O3','O4']},
  {w:15,topic:'종합 프로젝트 발표',points:['학기 설계안 발표','동료 평가','개선 계획'],trend:'',clo:['O3','O4','O5']}]}};
CPLAN_SEED.netterm.weeks[12].mat={title:'13주차 VPN과 원격 접속 보안',sections:[
 {h:'오늘의 목표',bullets:['원격 접속이 왜 공격 경로가 되는지 이해한다','IPsec VPN과 SSL VPN의 차이를 설명한다','기관의 원격 접속 정책을 설계하고 검증한다']},
 {h:'원격 접속이 위험한 이유',bullets:['외부에서 내부망으로 들어오는 정상 통로라 공격자도 같은 길을 쓴다','도난 계정과 비밀번호만 쓰는 VPN은 내부망 전체를 노출한다','최근 사고에서도 VPN 계정 탈취가 첫 침투 경로로 지목된다']},
 {h:'IPsec VPN',bullets:['네트워크 계층(L3)에서 IP 패킷 전체를 암호화','IKE로 키 교환, ESP로 암호화·무결성','NAT 환경에서 NAT-T(UDP 4500) 필요']},
 {h:'SSL VPN',bullets:['TLS 위에서 동작, 브라우저나 경량 에이전트로 접속','애플리케이션 단위 접근(포털형·터널형)','443 포트라 노출이 쉽고 장비 취약점 패치가 핵심']},
 {h:'최근 변화: ZTNA',bullets:['VPN 장비 취약점 악용이 늘며 제로트러스트 접근(ZTNA)으로 전환','사용자·단말을 매번 검증하고 앱 단위로만 연결','VPN과 ZTNA를 함께 쓰는 과도기 설계가 많다']},
 {h:'원격 접속 정책 설계 원칙',bullets:['최소 권한: 그룹별 접근 서버·포트 분리','다중 인증과 단말 점검','세션 정책과 로그(SIEM 연계)']},
 {h:'검증 방법',bullets:['허용할 접속이 되는지, 막을 접속이 막히는지','MFA 우회 불가, 세션 종료 동작 확인','로그가 수집되고 경보가 울리는지']}],
 note:'과제: 학과 실습실(서버 3대, 관리자 PC, 학생 40명)의 원격 접속 정책 설계 보고서'};

const cplanOf=c=>c&&c.cplan;
/* 저장된 과목에 시연용 강의 계획을 붙이고, 주차와 기존 과제를 제목으로 연결 */
function enrichPlan(P_){const X=CPLAN_RICH;if(!X||P_.seedv>=X.seedv)return;
  Object.assign(P_,{basis:X.basis,syll:[X.syll],refs:clone(X.refs),trends:clone(X.trends),sugT:clone(X.sugT),check:X.check.slice(),scanAt:Date.now(),focus:CPLAN_SEED.netterm.focus,seedv:X.seedv});
  (P_.weeks||[]).forEach(w=>{w.changed=X.changed.includes(w.w);if(X.weekTrend[w.w]&&!w.trend)w.trend=X.weekTrend[w.w];if(X.weekRef[w.w])w.ref=X.weekRef[w.w];const m=X.mats[w.w];if(m&&!w.mat)w.mat=Object.assign(clone(m),{ver:P_.ver||1})})}
function seedCoursePlans(cs){cs.forEach(c=>{const hasNet=c.items.some(a=>a.demo==='netterm');if(hasNet&&!c.cplan)c.cplan=clone(CPLAN_SEED.netterm);if(c.cplan&&c.cplan.ver===undefined){c.cplan.ver=1;c.cplan.log=c.cplan.log||[{at:Date.parse('2026-09-01'),ver:1,what:'강의 계획 생성'}];if(hasNet&&!c.cplan.focus)c.cplan.focus=CPLAN_SEED.netterm.focus}if(hasNet&&c.cplan&&!c.cplan.trends)c.cplan.trends=clone(CPLAN_SEED.netterm.trends);if(hasNet&&c.cplan&&!c.cplan.refs){c.cplan.refs=clone(CPLAN_SEED.netterm.refs);(c.cplan.weeks||[]).forEach(w=>{const sw=CPLAN_SEED.netterm.weeks.find(x=>x.w===w.w);if(sw&&sw.ref&&!w.ref)w.ref=sw.ref})}if(c.cplan&&c.cplan.focus==='근거 기반 판단 — 로그·패킷·구성 같은 실제 증거로 위협을 판단하고, 추측을 사실처럼 쓰지 않는다\n현장형 보안 설계 — 주어진 환경의 인원·장비·예산 안에서 최소 권한과 다중 방어로 설계한다\nAI 결과 검증 — AI가 만든 답과 정책을 그대로 쓰지 않고, 근거와 출처로 확인한 뒤 활용한다')c.cplan.focus=CPLAN_SEED.netterm.focus;if(c.cplan&&c.cplan.focus==='실습 환경에 맞춘 설계 근거를 쓰는 것 · 로그와 구성 같은 실제 근거로 판단하는 습관 · AI 답을 그대로 쓰지 않고 검증하는 태도')c.cplan.focus=CPLAN_SEED.netterm.focus;if(c.cplan&&hasNet)enrichPlan(c.cplan);if(c.cplan)linkWeeks(c)});return cs}
function linkWeeks(c){const P_=c.cplan;(P_.weeks||[]).forEach(w=>{if(!(w.aid&&c.items.some(a=>a.id===w.aid))){w.aid=null;const key=w.match;const a=key&&c.items.find(a=>(a.title||'').includes(key));if(a)w.aid=a.id}
  const a=w.aid&&c.items.find(x=>x.id===w.aid);if(a&&a.plan)(a.plan.rubric||[]).forEach(r=>{if(!r.clo)r.clo=guessClo(r.name+' '+(r.desc||''),w.clo)})})}
/* 루브릭 요소 이름으로 학습 성과를 짐작 (시드 과제용) */
function guessClo(t,fb){const R=[[/출처|형식|참고|문헌|성찰|AI 활용|인용/,'O5'],[/검증|한계|개선|대응|테스트/,'O4'],[/설계|정책|수정|구성/,'O3'],[/판별|분석|탐지|위협|근거|사례/,'O2'],[/용어|개념|정의|원리|정확/,'O1']];const m=R.find(([re])=>re.test(t));return m?m[1]:(fb&&fb[0])||'O1'}
const outName=(c,id)=>{const o=(cplanOf(c)?.outcomes||[]).find(o=>o.id===id);return o?o.name:id};

/* 프롬프트 */
P.course=(c,req)=>`너는 대학 교과목 설계 전문가다. 교수의 짧은 요청으로 한 학기 강의 계획을 설계하라. 해당 분야의 최근 기술·산업 변화를 반영하되, 확실하지 않은 내용은 일반적인 표현으로 쓰라.
1) outcomes: 교수가 가장 중요하게 보는 것을 반드시 학습 성과에 담아 과목 학습 성과 4~5개 {id("O1"부터), name(6자 내외), desc("~한다" 한 문장)}. 이 학습 성과가 학기 모든 과제의 공통 채점 기준이 된다.
2) weeks: 15주 {w, topic(주제), points(핵심 포인트 3개), trend(이 주차에 반영한 최근 변화 한 문장, 없으면 빈 문자열), ref(trend의 근거가 된 첨부 자료 이름, 없으면 빈 문자열), clo(관련 학습 성과 id 1~3개)}. 커리큘럼 변화 근거 자료가 있으면 그 내용을 우선 반영하라. 기존 강의 계획서가 있으면 그 주차 구성과 강점을 살리되, 최근 변화에 맞춰 바꿔야 할 주차만 고치고 그 주차에 changed:true를 붙여라. 7주차는 중간 점검, 15주차는 종합 정리·발표로 하라. 최근 변화를 반영한 주차는 4~6개.
3) trends: 커리큘럼에 영향을 준 최근 동향 4~6개 {name(짧은 제목), desc(한 문장), impact("높음" 또는 "중간"), weeks(반영한 주차 번호 배열), clo(관련 학습 성과 id), src(근거가 된 첨부 자료 이름, 없으면 빈 문자열)}.
4) basis: 어떤 시점의 변화를 반영했는지 한 줄.
JSON만 출력하라. 형식: {"outcomes":[{"id":"O1","name":"","desc":""}],"weeks":[{"w":1,"topic":"","points":["","",""],"trend":"","ref":"","changed":false,"clo":["O1"]}],"trends":[{"name":"","desc":"","impact":"높음","weeks":[1],"clo":["O1"],"src":""}],"basis":""}

[과목] ${c.name}
[학과] ${c.major||''}
[교수가 가장 중요하게 보는 것]
${c.cfocus||'(요청에 포함)'}
[기존 강의 계획서]
${(c.csyll||[]).length?c.csyll.map(r=>`- ${r.name}\n${String(r.text||'').slice(0,3500)}`).join('\n'):'(없음)'}
[커리큘럼 변화 근거 자료]
${refsText(c.crefs||[])}
[교수 요청]
${req}`;
P.lecture=(c,w)=>`너는 대학 강의 자료를 만드는 교수 조교다. 아래 주차의 강의 슬라이드 구성안을 만들어라. 6~8개 섹션, 섹션마다 제목과 핵심 문장 3개. 최근 변화(trend)가 있으면 별도 섹션으로 다뤄라. 마지막 섹션은 수업 뒤 과제와 연결되는 내용으로 하라.
JSON만 출력하라. 형식: {"title":"","sections":[{"h":"","bullets":["","",""]}],"note":"이 주차와 연결할 과제 한 줄"}

[과목] ${c.name}
[학습 성과] ${(c.cplan.outcomes||[]).map(o=>`${o.id} ${o.name}: ${o.desc}`).join(' / ')}
[주차] ${w.w}주차 ${w.topic}
[핵심 포인트] ${(w.points||[]).join(' / ')}
[최근 변화] ${w.trend||'(없음)'}
[강의 핵심 요소] ${c.cplan.focus||'(없음)'}`;

/* Claude 없이 쓰는 기본 처리 */
function offlineCourse(c,req){const n=c.name;return {offline:true,basis:'예시 모드: 일반적인 과목 구성',outcomes:[
  {id:'O1',name:'핵심 개념 이해',desc:`${n}의 핵심 개념과 용어를 정확히 설명한다`},{id:'O2',name:'분석',desc:'주어진 사례와 자료를 근거로 분석한다'},
  {id:'O3',name:'설계·적용',desc:'원리를 적용해 해결안을 설계한다'},{id:'O4',name:'검증과 개선',desc:'결과를 검증하고 개선안을 제시한다'},{id:'O5',name:'자료·AI 활용',desc:'자료와 AI 답변을 검증하고 출처를 밝힌다'}],
  weeks:Array.from({length:15},(_,i)=>({w:i+1,topic:i===6?'중간 점검':i===14?'종합 정리와 발표':`${n} ${i+1}주차 주제`,points:['핵심 개념','사례','실습'],trend:'',clo:[['O1'],['O1','O2'],['O2'],['O2','O3'],['O3'],['O3','O4']][i%6]}))}}
function offlineLecture(c,w){return {offline:true,title:`${w.w}주차 ${w.topic}`,sections:[{h:'오늘의 목표',bullets:(w.points||[]).map(p=>`${p}을(를) 설명할 수 있다`)},...(w.points||[]).map(p=>({h:p,bullets:[`${p}의 정의`,`${p}의 동작 원리`,`${p}의 실제 사례`]})),...(w.trend?[{h:'최근 변화',bullets:[w.trend,'기존 방식과 무엇이 달라졌는가','실무에 주는 의미']}]:[]),{h:'정리와 과제 연결',bullets:['오늘 내용 요약','과제에서 적용할 부분','다음 주 예고']}],note:`${w.w}주차 내용을 적용하는 보고서`}}

/* 화면: 과목 강의 설계 */
/* 주차별 학습 탭 */
function weeksSection(c){const P_=c.cplan,W=P_.weeks||[];return `<section class="card cp-weeks"><div class="hrow" style="margin:0 0 6px"><h2 style="margin:0">주차별 커리큘럼</h2></div>
    <div class="cp-tbl">${W.map((w,k)=>{const a=w.aid&&c.items.find(x=>x.id===w.aid);return `<div class="cp-row${w.trend?' tr':''}">
      <div class="cp-w">${w.w}<small>주차</small></div>
      <div class="cp-main">${w.changed?'<span class="cp-chg">기존 계획에서 바뀜</span>':''}<input class="cp-ti" data-wed="${k}" value="${esc(w.topic)}" aria-label="${w.w}주차 주제"><div class="cp-pts">${(w.points||[]).map(p=>`<span>${esc(p)}</span>`).join('')}</div>${w.trend?`<p class="cp-trend">최근 변화 · ${esc(w.trend)}${w.ref?` <span class="cp-ref" title="${esc(w.ref)}">근거 · ${esc(refShort(w.ref))}</span>`:''}</p>`:''}</div>
      <div class="cp-clo">${(w.clo||[]).map(id=>`<span title="${esc(outName(c,id))}">${esc(id)}</span>`).join('')}</div>
      <div class="cp-act">${(typeof DECKQ!=='undefined'&&DECKQ.has(c.id+':'+k))?`<span class="wl">${spin('슬라이드 만드는 중')}</span>`:((!w.mat||matStale(c,w))&&MATQ.has(c.id+':'+k))?`<span class="wl">${spin(w.mat?'강의 자료 갱신 중':'강의 자료 준비 중')}</span>`:`<button class="btn sm lecb" data-act="lecture" data-c="${c.id}" data-k="${k}">강의 슬라이드</button>`}
        ${a?`<button class="wa has" data-act="${a.published?'goEval':'openAsg'}" data-a="${a.id}" title="${esc(a.title)}"><span>과제</span>${esc((a.title||'').slice(0,12))}${(a.title||'').length>12?'…':''}</button>`:`<button class="wa" data-act="weekAsg" data-c="${c.id}" data-k="${k}">+ 과제 만들기</button>`}</div></div>`}).join('')}</div></section>`}
/* 내 과목 목록 */
function courseList(){const mine=myCourses();
  return `<div class="dash-h"><div><p class="note" style="margin:0">${esc(PROFS[S.prof||'A'].dept)} · 2026-2학기</p><h1>내 과목</h1></div><button class="btn" data-act="newCourse">+ 새 과목</button></div>
  <div class="cl-grid">${mine.map(c=>{const P_=c.cplan,pub=c.items.filter(a=>a.published),next=c.items.filter(a=>a.meta&&a.meta.due&&new Date(a.meta.due)>=new Date(new Date().toDateString())).sort((x,y)=>x.meta.due<y.meta.due?-1:1)[0];
    const wait=pub.reduce((n,a)=>n+asgInfo(a).wait,0);
    return `<button class="card cl-card" data-act="course" data-c="${c.id}"><span class="note">${esc(c.major||'')} · ${esc(c.term)}</span><b>${esc(c.name)}</b>
      <span class="cl-plan">${P_?`강의 계획 · 학습 성과 ${(P_.outcomes||[]).length}개 · ${(P_.weeks||[]).length}주`:'<em>강의 계획 아직 없음</em>'}</span>
      <span class="cl-nums"><span><b>${c.items.length}</b>과제</span><span><b>${pub.length}</b>출제</span><span><b>${wait}</b>평가 대기</span></span>
      ${next?`<span class="note">다음 마감 · ${esc(next.title)} ${dday(next.meta.due)}</span>`:'<span class="note">다가오는 마감 없음</span>'}</button>`}).join('')||empty('과목이 없습니다. 새 과목을 만들어 주세요.')}</div>`}
/* 과목 페이지: 과제 / 강의 설계 */
function coursePage(){const c=course(S.ccur);if(!c)return empty('과목을 찾을 수 없습니다.');const tab=S.ctab||'plan';
  const head=`<div class="crumb"><button class="btn sm backb" data-act="back" title="이전 화면">← 이전</button><button class="btn text" data-act="home">대시보드</button><span>›</span><b>${esc(c.name)}</b></div>
   <div class="cp-top"><div><p class="note" style="margin:0">${esc(c.major||'')} · ${esc(c.term)}</p><h1>${esc(c.name)}</h1></div>${tab==='asg'?`<button class="btn" data-act="newAsg" data-c="${c.id}">+ 새 과제</button>`:''}</div>
   <div class="atabs" role="tablist">${[['plan','강의 설계'],['weeks','주차별 학습'],['asg','과제']].map(([k,l])=>`<button role="tab" data-act="ctab" data-v="${k}" aria-selected="${tab===k}">${l}</button>`).join('')}</div>`;
  return head+(tab==='asg'?asgBody(c):planBody(c))}
function asgBody(c){const P_=c.cplan,wk=a=>P_&&(P_.weeks||[]).find(w=>w.aid===a.id||w.w===a.week);
  const items=c.items.slice().sort((x,y)=>((wk(x)||{}).w||99)-((wk(y)||{}).w||99));
  return `${P_?`<div class="cp-strip"><span class="note">학습 성과</span>${(P_.outcomes||[]).map(o=>`<span class="clo-tag ml0" title="${esc(o.desc)}">${esc(o.id)} ${esc(o.name)}</span>`).join('')}</div>`:`<div class="cp-strip"><span class="note">강의 계획이 없습니다.</span><button class="btn text" data-act="ctab" data-v="plan">강의 설계 시작하기</button></div>`}
   <section class="card cp-asg">${items.map(a=>{const w=wk(a);return asgRowHtml(a,null,(w?`<span class="wk">${w.w}주차</span>`:'')+(asgStale(a)?'<span class="wk stale">기준 변경</span>':'')+(a.needRegrade&&!asgStale(a)?'<span class="wk stale">다시 채점 필요</span>':''))}).join('')||`<p class="note">아직 과제가 없습니다.</p><button class="btn" data-act="newAsg" data-c="${c.id}">+ 첫 과제 만들기</button>`}</section>`}
function planBody(c){const P_=c.cplan,busy=S.busy==='course';const head='';
  if((!P_||busy)&&S.ctab==='weeks')return head+`<div class="cp-none"><b>아직 강의 계획이 없습니다</b><p class="note">강의 설계에서 계획을 만들면 여기에 나옵니다.</p><button class="btn" data-act="ctab" data-v="plan">강의 설계로 가기</button></div>`;
  if(!P_||busy)return head+courseForm(c,busy);
  const W=P_.weeks||[],nAsg=W.filter(w=>w.aid).length,nTr=W.filter(w=>w.trend).length;
  const used={};c.items.forEach(a=>(a.plan&&a.plan.rubric||[]).forEach(r=>{if(r.clo)used[r.clo]=(used[r.clo]||0)+1}));
  return head+`<div class="cp-h"><div><p class="note" style="margin:0">${esc(P_.basis||'')}${P_.offline?' · <span class="chip c-open">예시 모드</span>':''}</p></div>
    <div class="cp-stat"><div class="cp-kpi"><span><em>학습 성과</em><b>${(P_.outcomes||[]).length}</b></span><span><em>주차</em><b>${W.length}</b></span><span><em>변화 반영</em><b>${nTr}</b></span><span><em>연결 과제</em><b>${nAsg}</b></span></div><button class="iconbtn" data-act="reCourse" data-c="${c.id}" title="강의 계획 다시 만들기" aria-label="강의 계획 다시 만들기"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/></svg></button></div></div>
  ${syncStrip(c)}${S.ctab==='weeks'?weeksSection(c):`${stdPanel(c)}${trendPanel(c)}<section class="card cp-out"><div class="hrow" style="margin:0 0 4px"><h2 style="margin:0">학습 성과</h2><span class="note">모든 과제의 평가 기준이 여기에 연결됩니다</span></div>
    <div class="cp-ogrid">${(P_.outcomes||[]).map((o,k)=>`<div class="cp-o"><span class="oid">${esc(o.id)}<button class="x" data-act="delOut" data-c="${c.id}" data-k="${k}" title="삭제" aria-label="${esc(o.id)} 삭제">×</button></span><input class="cp-oi" data-oed="${k}:name" value="${esc(o.name)}" aria-label="${esc(o.id)} 이름"><textarea class="cp-od" data-oed="${k}:desc" rows="2" aria-label="${esc(o.id)} 설명">${esc(o.desc)}</textarea>${used[o.id]?`<small>과제 평가 요소 ${used[o.id]}개 연결</small>`:'<small class="note">아직 연결된 과제 없음</small>'}</div>`).join('')}<button class="cp-add" data-act="addOut" data-c="${c.id}">+ 학습 성과</button></div></section><div class="cp-next"><button class="btn sm" data-act="ctab" data-v="weeks">주차별 학습 보기</button></div>`}
`}

function lectureBody(c,w){const m=w.mat;return `<div class="lec">${m.offline?'<p class="note">예시 모드 구성안</p>':''}${(m.sections||[]).map((s,i)=>`<div class="lec-s"><span>${i+1}</span><div><b>${esc(s.h)}</b><ul>${(s.bullets||[]).map(b=>`<li>${esc(b)}</li>`).join('')}</ul></div></div>`).join('')}${m.note?`<p class="lec-n">과제 연결 · ${esc(m.note)}</p>`:''}</div>`}
const lectureText=(w)=>{const m=w.mat;return [m.title,...(m.sections||[]).map(s=>`${s.h}\n${(s.bullets||[]).map(b=>'- '+b).join('\n')}`),m.note?`과제 연결: ${m.note}`:''].filter(Boolean).join('\n\n')};
async function lectureDocx(c,w){const m=w.mat,body=[docxP(m.title,'Title'),docxP(`${c.name} · ${w.w}주차 · 학습 성과 ${(w.clo||[]).map(id=>`${id} ${outName(c,id)}`).join(', ')}`,null,'7A847E'),docxP('')];
  (m.sections||[]).forEach(s=>{body.push(docxP(s.h,'Heading1'));(s.bullets||[]).forEach(b=>body.push(docxP('· '+b)))});if(m.note){body.push(docxP('과제 연결','Heading1'),docxP(m.note))}
  saveFile(`${safeName(c.name)}_${w.w}주차_강의자료.docx`,await docxBlob(body))}

/* 동작 */
const COURSE_ACT=({
 course(b){S.ccur=b.dataset.c;S.pv='course';S.ctab='plan'},
 ctab(b){S.ctab=b.dataset.v},
 mkCourse(b){const c=course(b.dataset.c);const F=cform(c);if(!F.dir.trim()&&!(c.csyll||[]).length){toast('수업 방향을 적거나, 기존 강의 계획서를 첨부해 주세요.');document.querySelector('[data-cf=dir]')?.focus();return false}const req=formReq(c);c.cfocus=F.focus.filter(x=>x.trim()).join('\n');
   run('course',async()=>{const v=sample?await askOr('course',P.course(c,req),false,null,()=>offlineCourse(c,req)):offlineCourse(c,req);
     c.cplan={trends:(v.trends||[]).slice(0,8),req,focus:(c.cfocus||'').trim(),ver:1,log:[{at:Date.now(),ver:1,what:'강의 계획 생성'}],basis:v.basis||'',offline:!!v.offline,at:Date.now(),outcomes:(v.outcomes||[]).slice(0,6),syll:(c.csyll||[]).map(r=>r.name),refs:(c.crefs||[]).slice(),weeks:(v.weeks||[]).map((w,i)=>({w:+w.w||i+1,changed:!!w.changed,ref:w.ref||'',topic:w.topic||'',points:(w.points||[]).slice(0,4),trend:w.trend||'',clo:(w.clo||[]).slice(0,3),mat:null,aid:null}))};
     save();toast('강의 계획을 만들었습니다.')});return false},
 reCourse(b){const c=course(b.dataset.c);openModal({title:'강의 계획을 새로 만들까요?',ok:'새로 만들기',body:'<p>학습 성과와 주차별 커리큘럼, 만든 강의 자료가 새 내용으로 바뀝니다. 이미 만든 과제는 그대로 남습니다.</p>',onOk:()=>{c.creq=c.cplan.req||'';c.cplan=null;save();render()}});return false},
 lecture(b){const c=course(b.dataset.c),k=+b.dataset.k,w=c.cplan.weeks[k];
   const show=()=>openModal({title:`${w.w}주차 강의 자료`,ok:'DOCX 내려받기',body:lectureBody(c,w),onOk:()=>{lectureDocx(c,w);return false}});
   if(w.mat&&!matStale(c,w)){show();return false}
   run('lec'+k,async()=>{const v=sample?await askOr('lecture',P.lecture(c,w),false,null,()=>offlineLecture(c,w)):offlineLecture(c,w);w.matStale=false;w.mat={rev:Date.now(),title:v.title||`${w.w}주차 ${w.topic}`,sections:(v.sections||[]).slice(0,9),note:v.note||'',offline:!!v.offline,ver:cver(c),sver:sver(c)};save()}).then(ok=>{if(ok)show()});return false},
 weekAsg(b){const c=course(b.dataset.c),k=+b.dataset.k,w=c.cplan.weeks[k];const a=mk('custom','');if(c.major)a.major=c.major;
   a.req=`${w.w}주차 '${w.topic}' 수업 내용을 적용하는 보고서 과제. 핵심 포인트: ${(w.points||[]).join(', ')}.${w.trend?` 최근 변화(${w.trend})도 다루게.`:''} 평가 기준은 과목 학습 성과 ${(w.clo||[]).join('·')}에 맞출 것.`;
   a.cver=cver(c);a.sver=sver(c);a.mats=w.mat?[{name:`${w.w}주차_${w.topic}_강의자료.docx`,text:lectureText(w)}]:[];a.week=w.w;c.items.push(a);w.aid=a.id;save();
   S.pcur=a.id;S.pv='make';S.ms=0;render();setTimeout(()=>ACT.plan(),50);return false}
});

document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&(t.dataset.cbind==='creq'||t.dataset.cbind==='cfocus')){const c=course(S.ccur);if(c){c[t.dataset.cbind]=t.value;save()}}});
seedCoursePlans(S.courses);

/* ── 기준 동기화: 핵심 요소·학습 성과·주차를 고치면 버전이 올라가고, 연결된 강의 자료·과제·채점이 '기준 변경'으로 표시됨 ── */
const cver=c=>(c&&c.cplan&&c.cplan.ver)||1;
/* 평가 기준 버전(stdVer)은 학습 성과·핵심 요소가 바뀔 때만 오름. 동향·주제 변경은 해당 주차 강의 자료만 표시 */
const sver=c=>(c&&c.cplan&&c.cplan.stdVer)||1;
const asgStale=a=>{const c=courseOf(a);return !!(c&&c.cplan&&a.plan&&(a.sver||1)<sver(c))};
const matStale=(c,w)=>!!(w.mat&&(w.matStale||(w.mat.sver||1)<sver(c)));
function bumpC(c,what,std){const P_=c.cplan;P_.ver=cver(c)+1;if(std)P_.stdVer=sver(c)+1;P_.log=P_.log||[];P_.log.unshift({at:Date.now(),ver:P_.ver,what});P_.log=P_.log.slice(0,30);save()}
const lastChange=c=>((c.cplan&&c.cplan.log)||[])[0];
function staleList(c){const P_=c.cplan;return {asg:c.items.filter(asgStale),mat:(P_.weeks||[]).filter(w=>matStale(c,w))}}
const fmtAt=t=>{const d=new Date(t);return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
/* 과제 화면 위 안내 */
function syncBanner(a){if(!a)return '';const c=courseOf(a);if(asgStale(a)){const l=lastChange(c);return `<div class="syncb"><div><b>과목 기준이 바뀌었습니다</b><span>${esc(l?l.what:'학습 성과 변경')}</span></div><button class="btn sm" data-act="syncAsg" data-a="${a.id}" ${S.busy?'disabled':''}>${S.busy==='sync'+a.id?spin('맞추는 중'):'평가 기준 맞추기'}</button></div>`}
  if(a.needRegrade&&a.published)return `<div class="syncb"><div><b>평가 기준이 새 기준으로 바뀌었습니다</b><span>기존 초안은 이전 기준으로 채점되었습니다.</span></div><button class="btn sm" data-act="regradeStd" data-a="${a.id}" ${S.busy?'disabled':''}>새 기준으로 다시 채점</button></div>`;return ''}
P.resync=(c,a)=>`너는 대학 과제 평가 기준을 다듬는 교수학습 전문가다. 과목의 학습 성과와 강의 핵심 요소가 바뀌었다. 아래 과제의 평가 기준(rubric)을 새 학습 성과에 맞춰 고쳐라. 요소 개수와 배점(weight)은 그대로 두고, 각 요소의 clo(학습 성과 id), name, desc, checks(2~4개), lv(탁월·우수·보통·미흡 4단계 기술)를 새 기준 문장에 맞춰 다시 써라. 바뀌지 않은 부분은 그대로 둬라.
JSON만 출력하라. 형식: {"rubric":[{"name":"","clo":"","weight":0,"desc":"","checks":[""],"lv":["","","",""]}],"summary":"무엇이 바뀌었는지 한 문장"}

[과목 학습 성과]
${c.cplan.outcomes.map(o=>`${o.id} ${o.name}: ${o.desc}`).join('\n')}
[강의 핵심 요소] ${c.cplan.focus||'(없음)'}
[최근 변경] ${(c.cplan.log||[]).slice(0,3).map(l=>l.what).join(' / ')}
[과제] ${a.title}
[현재 평가 기준]
${JSON.stringify(a.plan.rubric.map(r=>({name:r.name,clo:r.clo,weight:r.weight,desc:r.desc,checks:r.checks,lv:r.lv})))}`;
async function syncOne(a){const c=courseOf(a),ids=c.cplan.outcomes.map(o=>o.id);let v=null;
  if(sample){try{v=await ask('resync',P.resync(c,a))}catch(e){v=null}}
  if(v&&Array.isArray(v.rubric)&&v.rubric.length===a.plan.rubric.length){a.plan.rubric.forEach((r,k)=>{const n=v.rubric[k]||{};['name','desc'].forEach(f=>{if(n[f])r[f]=n[f]});if(Array.isArray(n.checks)&&n.checks.length)r.checks=n.checks;if(Array.isArray(n.lv)&&n.lv.length===4)r.lv=n.lv;if(ids.includes(n.clo))r.clo=n.clo})}
  a.plan.rubric.forEach(r=>{if(!ids.includes(r.clo))r.clo=guessClo(r.name+' '+(r.desc||''))});
  a.cver=cver(c);a.sver=sver(c);if(a.published&&Object.keys(a.grades||{}).length)a.needRegrade=true;syncBrief(a.plan)}
async function syncMat(c,w){const v=sample?await askOr('lecture',P.lecture(c,w),false,null,()=>offlineLecture(c,w)):offlineLecture(c,w);w.matStale=false;w.mat={rev:Date.now(),title:v.title||`${w.w}주차 ${w.topic}`,sections:(v.sections||[]).slice(0,9),note:v.note||'',offline:!!v.offline,ver:cver(c),sver:sver(c)}}
/* 강의 설계 탭 위쪽: 핵심 요소, 동기화 상태, 변경 이력 */
function syncStrip(c){const P_=c.cplan,st=staleList(c),n=st.asg.length+st.mat.length,log=P_.log||[],sg=(P_.sugT||[]).length;return `<div class="cp-syncw">${sg&&S.ctab!=='weeks'?`<div class="cp-sync sug"><span>최신 동향 ${sg}건을 커리큘럼에 반영할 수 있습니다</span><button class="btn sm" data-act="goSug">제언 보기</button></div>`:''}${n?`<div class="cp-sync warn"><span>기준이 바뀌었습니다 · 과제 ${st.asg.length}개, 강의 자료 ${st.mat.length}개</span>${`<button class="btn sm soft" data-act="syncAll" data-c="${c.id}" ${S.busy?'disabled':''}>${S.busy==='syncAll'?spin('반영하는 중'):'한 번에 반영'}</button>`}</div>`:''}
   ${log.length?`<details class="cp-log"><summary>변경 이력 ${log.length}건</summary><ul>${log.slice(0,10).map(l=>`<li><span>${fmtAt(l.at)}</span>${esc(l.what)}</li>`).join('')}</ul></details>`:''}</div>`}
function stdPanel(c){const P_=c.cplan,st=staleList(c),n=st.asg.length+st.mat.length,log=P_.log||[];
  const F=focusItems(P_.focus),ed=S.fedit===c.id||!F.length;
  return `<section class="card cp-focus"><div class="cp-fh"><div><h2 style="margin:0">강의 핵심 요소</h2><p class="note" style="margin:4px 0 0">강의 자료와 과제, 평가 기준에 공통으로 적용합니다</p></div>${F.length?`<button class="btn sm" data-act="fedit" data-c="${c.id}">${ed?'완료':'고치기'}</button>`:''}</div>
   ${ed?`<textarea class="cp-fx" data-cfocus="1" rows="4" placeholder="한 줄에 하나씩: 원칙 이름 — 설명&#10;예) 근거 기반 판단 — 실제 증거로 위협을 판단한다">${esc(P_.focus||'')}</textarea>`
     :`<ol class="cp-pr">${F.map((f,i)=>`<li><span class="n">${String(i+1).padStart(2,'0')}</span><div><b>${esc(f.t)}</b>${f.d?`<p>${esc(f.d)}</p>`:''}</div></li>`).join('')}</ol>`}
</section>`}
Object.assign(COURSE_ACT,{
 addOut(b){const c=course(b.dataset.c),O=c.cplan.outcomes;const id='O'+(Math.max(0,...O.map(o=>+String(o.id).slice(1)||0))+1);O.push({id,name:'새 학습 성과',desc:'무엇을 할 수 있어야 하는지 적어 주세요'});bumpC(c,`학습 성과 ${id} 추가`,true)},
 delOut(b){const c=course(b.dataset.c),k=+b.dataset.k,o=c.cplan.outcomes[k];openModal({title:'학습 성과 삭제',ok:'삭제',danger:true,body:`<p><b>${esc(o.id)} ${esc(o.name)}</b>을 지웁니다. 이 학습 성과에 연결된 평가 요소는 '기준 변경'으로 표시되고, 맞추기를 하면 다른 학습 성과로 옮겨집니다.</p>`,onOk:()=>{c.cplan.outcomes.splice(k,1);c.cplan.weeks.forEach(w=>w.clo=(w.clo||[]).filter(x=>x!==o.id));bumpC(c,`학습 성과 ${o.id} 삭제`,true);render()}});return false},
 syncAsg(b){const a=findA(b.dataset.a).a;run('sync'+a.id,async()=>{await syncOne(a);save();toast('평가 기준을 새 기준에 맞췄습니다.')});return false},
 syncAll(b){const c=course(b.dataset.c),st=staleList(c);run('syncAll',async()=>{for(const a of st.asg)await syncOne(a);for(const w of st.mat)await syncMat(c,w);
   c.cplan.log.unshift({at:Date.now(),ver:cver(c),what:`새 기준 반영: 과제 ${st.asg.length}개, 강의 자료 ${st.mat.length}개`});save();toast(`과제 ${st.asg.length}개와 강의 자료 ${st.mat.length}개를 새 기준에 맞췄습니다.`)});return false},
 regradeStd(b){const a=findA(b.dataset.a).a;openModal({title:'새 기준으로 다시 채점',ok:'다시 채점',body:'<p>확정하지 않은 제출물을 새 기준으로 다시 채점합니다. 확정한 점수는 그대로 둡니다.</p>',onOk:()=>{Object.keys(a.grades||{}).forEach(n=>{if(!(a.done&&a.done[n]))delete a.grades[n]});a.needRegrade=false;save();S.pcur=a.id;S.pv='eval';render();setTimeout(()=>ACT.gradeAll(),50)}});return false}
});
document.addEventListener('change',e=>{const t=e.target,c=course(S.ccur);if(!c||!c.cplan||!t.dataset)return;
  if(t.dataset.cfocus){const v=t.value.trim();if(v!==(c.cplan.focus||'')){c.cplan.focus=v;bumpC(c,'강의 핵심 요소 수정',true);render()}}
  else if(t.dataset.oed){const [k,f]=t.dataset.oed.split(':'),o=c.cplan.outcomes[+k],v=t.value.trim();if(o&&v&&v!==o[f]){o[f]=v;bumpC(c,`학습 성과 ${o.id} ${f==='name'?'이름':'설명'} 수정`,true);render()}}
  else if(t.dataset.wed){const k=+t.dataset.wed,w=c.cplan.weeks[k],v=t.value.trim();if(w&&v&&v!==w.topic){w.topic=v;w.matStale=true;bumpC(c,`${w.w}주차 주제 수정: ${v}`);render()}}});

/* 핵심 요소 문자열 → 원칙 목록 ("이름 — 설명" 한 줄에 하나, 예전 형식의 · 구분도 읽음) */
function focusItems(f){f=String(f||'').trim();if(!f)return [];const lines=f.includes('\n')?f.split('\n'):f.split(/\s*·\s*/);
  return lines.map(l=>l.trim()).filter(Boolean).map(l=>{const m=l.match(/^(.{2,24}?)\s*(?:—|-|:)\s+(.+)$/);return m?{t:m[1],d:m[2]}:{t:l,d:''}})}
COURSE_ACT.fedit=b=>{S.fedit=S.fedit===b.dataset.c?null:b.dataset.c};

/* ── 커리큘럼 변화 근거 자료: 산업 동향, 표준 개정, 자문 의견 등 ── */
const refShort=n=>String(n||'').replace(/\.(pdf|docx|pptx|txt|md)$/i,'').replace(/\s*\(.*?\)\s*/g,' ').trim();
const refsText=R=>R.length?R.map(r=>`- ${r.name}\n${String(r.text||'').slice(0,1800)}`).join('\n'):'(없음)';
function refsRow(c,R,planned){return `<div class="cp-refs"><span class="cp-rl">커리큘럼 변화 근거</span>${R.map((r,i)=>`<span class="cp-rc" title="${esc(String(r.text||'').slice(0,300))}">${ftIcon({kind:(r.name.match(/\.(\w+)$/)||[,''])[1].toLowerCase()})}${esc(refShort(r.name))}<button data-act="rmRef" data-c="${c.id}" data-i="${i}" aria-label="삭제">×</button></span>`).join('')}
  <label class="cp-ra">${S.busy==='refs'?spin('읽는 중'):'+ 자료 첨부'}<input type="file" id="crefs" multiple accept=".pdf,.docx,.pptx,.txt,.md" hidden></label>
  ${planned&&c.cplan.refsNew?`<button class="btn sm soft" data-act="refineRefs" data-c="${c.id}" ${S.busy?'disabled':''}>${S.busy==='refine'?spin('반영 중'):'커리큘럼에 반영'}</button>`:''}
  ${R.length?'':'<span class="note">동향 보고서, 지침 개정, 자문 의견 등</span>'}</div>`}
P.refine=c=>`너는 대학 교과목 설계 전문가다. 새로 첨부된 커리큘럼 변화 근거 자료를 반영해 아래 15주 커리큘럼을 다듬어라. trends(최근 동향 분석 4~6개)를 근거 자료 기준으로 다시 정리하고, 바꿀 필요가 있는 주차만 topic·points·trend·ref를 고치고, 나머지는 그대로 둬라. 주차 수와 clo는 유지하라.
JSON만 출력하라. 형식: {"weeks":[{"w":1,"topic":"","points":["","",""],"trend":"","ref":""}],"trends":[{"name":"","desc":"","impact":"높음","weeks":[1],"clo":["O1"],"src":""}],"summary":"무엇을 바꿨는지 한 문장"}

[과목] ${c.name}
[강의 핵심 요소] ${c.cplan.focus||'(없음)'}
[학습 성과] ${c.cplan.outcomes.map(o=>`${o.id} ${o.name}: ${o.desc}`).join(' / ')}
[커리큘럼 변화 근거 자료]
${refsText(c.cplan.refs||[])}
[현재 커리큘럼]
${JSON.stringify(c.cplan.weeks.map(w=>({w:w.w,topic:w.topic,points:w.points,trend:w.trend,ref:w.ref||''})))}`;
async function addRefs(files){const c=course(S.ccur);if(!c)return;const planned=!!c.cplan,R=planned?(c.cplan.refs=c.cplan.refs||[]):(c.crefs=c.crefs||[]);S.busy='refs';render();const added=[];
  for(const f of files){try{const d=await readDoc(f);R.push({name:f.name,text:d.text.slice(0,8000)});added.push(f.name)}catch(e){toast(e.message||`${f.name}을 읽지 못했습니다.`)}}
  S.busy='';if(planned&&added.length){c.cplan.refsNew=true;bumpC(c,`변화 근거 추가: ${added.map(refShort).join(', ')}`)}save();render();if(added.length){if(!planned&&sample)ACT.cfFill(null,true);else toast(`근거 자료 ${added.length}개를 첨부했습니다.`)}}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='crefs'&&e.target.files.length){addRefs([...e.target.files]);e.target.value=''}});
Object.assign(COURSE_ACT,{
 rmRef(b){const c=course(b.dataset.c),i=+b.dataset.i;if(c.cplan){const r=c.cplan.refs.splice(i,1)[0];bumpC(c,`변화 근거 삭제: ${refShort(r.name)}`)}else{(c.crefs||[]).splice(i,1);save()}},
 refineRefs(b){const c=course(b.dataset.c);run('refine',async()=>{let v=null;if(sample){try{v=await ask('refine',P.refine(c))}catch(e){v=null}}
   if(v&&Array.isArray(v.weeks)){v.weeks.forEach(n=>{const w=c.cplan.weeks.find(x=>x.w===+n.w);if(!w)return;let ch=false;if(n.topic&&n.topic!==w.topic){w.topic=n.topic;ch=true}if(Array.isArray(n.points)&&n.points.length){w.points=n.points.slice(0,4);ch=true}if(n.trend!==undefined&&n.trend!==w.trend){w.trend=n.trend;ch=true}if(n.ref!==undefined)w.ref=n.ref;if(ch){w.changed=true;if(w.mat)w.matStale=true}})}
   if(v&&Array.isArray(v.trends)&&v.trends.length)c.cplan.trends=v.trends.slice(0,8);c.cplan.refsNew=false;bumpC(c,`근거 반영: ${(v&&v.summary)||'커리큘럼 다듬기'}`);toast(v?'근거 자료를 반영해 커리큘럼을 다듬었습니다.':'예시 모드에서는 근거 자료만 기록했습니다.')});return false}
});

/* ── 최근 동향 분석: 근거 자료에서 뽑은 동향과, 그 동향이 바꾼 주차·학습 성과 ── */
function offlineTrends(c){return (c.cplan.weeks||[]).filter(w=>w.trend).slice(0,6).map(w=>({name:w.topic,desc:w.trend,impact:'중간',weeks:[w.w],clo:w.clo||[],src:w.ref||''}))}
function trendPanel(c){const P_=c.cplan,T=(P_.trends&&P_.trends.length?P_.trends:offlineTrends(c));
  return `<section class="card cp-trendc"><div class="cp-fh"><div><h2 style="margin:0">최근 동향 분석</h2><p class="note" style="margin:4px 0 0">커리큘럼에 반영한 변화와 근거${(P_.syll||[]).length?` · 기존 계획서 ${esc(refShort(P_.syll[0]))} 기준 ${(P_.weeks||[]).filter(w=>w.changed).length}개 주차 변경`:''}</p></div><button class="btn sm" data-act="findTrends" data-c="${c.id}" ${S.busy?'disabled':''}>${S.busy==='trends'?spin('수집 중'):'최신 동향 수집'}</button></div>
   ${sugTHtml(c)}${T.length?`<div class="cp-tl">${T.map(t=>`<div class="cp-t"><span class="imp ${t.impact==='높음'?'hi':''}">${esc(t.impact||'중간')}</span><div class="cp-tb"><b>${esc(t.name)}</b><p>${esc(t.desc)}</p>
     <div class="cp-tm">${(t.weeks||[]).length?`<span>반영 주차 ${(t.weeks||[]).map(n=>n+'주').join(' · ')}</span>`:''}${(t.clo||[]).map(id=>`<span class="clo-tag ml0" title="${esc(outName(c,id))}">${esc(id)}</span>`).join('')}${t.src?`<span class="cp-ref">근거 · ${esc(refShort(t.src))}</span>`:''}</div></div></div>`).join('')}</div>`:'<p class="note">근거 자료를 첨부하거나 최신 동향을 수집해 보세요.</p>'}
   ${refsRow(c,P_.refs||[],true)}</section>`}

/* ── 강의 계획 입력: 칸을 채우거나 예시를 눌러 넣음 ── */
const CF_EVAL=['실습 보고서','프로젝트','서술형 시험','구술·발표','코딩 과제','토론'];
const isSec=c=>/보안|네트워크|해킹|암호/.test(c.name);
function cfExamples(c){return isSec(c)?{
  dir:['최근 보안 동향(제로트러스트, SASE, AI 기반 공격·방어)을 반영해 실무형으로','실습 위주로, 매 주차 로그·패킷 분석을 한 번씩 하도록','취업 연계를 위해 보안 관제·침해 대응 흐름을 따라가도록'],
  focus:['근거 기반 판단 — 로그·패킷·설정 같은 실제 증거로 위협을 진단하고, 결론마다 근거를 밝힌다','현장 맞춤 설계 — 기관의 규모와 자원에 맞춰 최소 권한·다중 방어 원칙을 적용한다','AI 결과 검증 — AI가 제시한 답과 정책은 근거와 출처로 확인한 뒤에 활용한다','보안 윤리 — 허가된 범위 안에서만 실습하고 관련 법규를 지킨다']}:{
  dir:[`${c.name}의 기본 개념을 최근 사례와 연결해 이해하도록`,'프로젝트 중심으로 팀이 실제 문제를 해결해 보도록','글쓰기와 발표로 생각을 논리적으로 표현하도록'],
  focus:['근거 있는 주장 — 주장마다 자료와 근거를 함께 제시한다','실제 문제 적용 — 배운 개념을 현실 문제에 적용해 해결안을 낸다','AI 결과 검증 — AI가 제시한 내용은 출처로 확인한 뒤에 활용한다','협업과 소통 — 역할을 나누고 결과를 명확히 전달한다']}}
const cform=c=>{c.cform=c.cform||{grade:'2학년',dir:'',focus:['','',''],evals:['실습 보고서'],weeks:15};const F=c.cform;if(!Array.isArray(F.focus))F.focus=['','',''];while(F.focus.length<3)F.focus.push('');return F};
const formReq=c=>{const F=cform(c);return `${c.major||''} ${F.grade} 대상, 15주 강의 계획.\n수업 방향: ${F.dir.trim()||'(기존 강의 계획서를 바탕으로 최근 변화 반영)'}\n평가 방식: ${F.evals.join(', ')||'자유'}`};
const SUG_ASKED=new Set();
async function autoSuggest(c){if(!sample||SUG_ASKED.has(c.id)||c.csug)return;SUG_ASKED.add(c.id);S.sugLoading=c.id;render();
  try{const v=await ask('csug',P.csug(c));if(v&&Array.isArray(v.dir)&&Array.isArray(v.focus)&&v.focus.length){c.csug={dir:v.dir.slice(0,3),focus:v.focus.slice(0,5).map(f=>typeof f==='string'?f:`${f.name||''} — ${f.desc||''}`)};if(v.summary)c.cana=v.summary;save()}}catch(e){}
  S.sugLoading=null;if(S.pv==='course'&&S.ccur===c.id)render()}
function courseForm(c,busy){const F=cform(c),X=c.csug||cfExamples(c),R=c.crefs||[];if(!c.csug&&sample&&!SUG_ASKED.has(c.id))setTimeout(()=>autoSuggest(c),0);const ld=S.sugLoading===c.id;
  const chip=(act,v,on,lbl)=>`<button type="button" class="cf-chip${on?' on':''}" data-act="${act}" data-v="${esc(v)}">${esc(lbl||v)}</button>`;
  return `<div class="cf"><div class="cf-h"><div><h1>강의 계획 만들기</h1><p class="note">대상과 방향을 정하면 학습 성과와 15주 커리큘럼을 만듭니다.</p></div><button class="btn sm" data-act="cfFill" ${busy||S.busy==='csug'?'disabled':''}>${S.busy==='csug'?spin('짜는 중'):'AI로 채우기'}</button></div>
  ${c.cana?`<div class="cf-ana"><b>첨부 자료 분석</b><p>${esc(c.cana)}</p></div>`:''}
  <div class="cf-row"><label>대상</label><div class="cf-opts">${['1학년','2학년','3학년','4학년'].map(g=>chip('cfGrade',g,F.grade===g)).join('')}</div></div>
  <div class="cf-row"><label>기존 강의 계획서<small>선택</small></label><div class="cp-refs cf-sy">${(c.csyll||[]).map((r,i)=>`<span class="cp-rc">${ftIcon({kind:(r.name.match(/\.(\w+)$/)||[,''])[1].toLowerCase()})}${esc(refShort(r.name))}<button data-act="rmSyll" data-i="${i}" aria-label="삭제">×</button></span>`).join('')}<label class="cp-ra">${S.busy==='syll'?spin('읽는 중'):'+ 계획서 첨부'}<input type="file" id="csyll" accept=".pdf,.docx,.hwp,.txt,.md" hidden></label>${(c.csyll||[]).length?'':'<span class="note">지난 학기 계획서를 올리면 그 구성을 바탕으로 고칩니다</span>'}</div></div>
  <div class="cf-row"><label for="cf-dir">수업 방향${(c.csyll||[]).length?'<small>선택</small>':''}</label><div><textarea id="cf-dir" data-cf="dir" rows="2" placeholder="어떤 수업으로 만들지 한두 줄로">${esc(F.dir)}</textarea>
    <div class="cf-ex"><span>${ld?spin('AI 추천 만드는 중'):c.csug?'AI 추천':'예시'}</span>${ld?'':X.dir.map(t=>chip('cfDir',t,F.dir===t)).join('')}</div></div></div>
  <div class="cf-row"><label>강의 핵심 요소<small>가장 중요하게 보는 원칙</small></label><div class="cf-focus">${F.focus.map((t,i)=>`<div class="cf-fi"><span>${String(i+1).padStart(2,'0')}</span><input data-cf="focus:${i}" value="${esc(t)}" placeholder="원칙 이름 — 한 줄 설명"></div>`).join('')}
    <div class="cf-ex"><span>${ld?spin('AI 추천 만드는 중'):c.csug?'AI 추천':'예시'}</span>${ld?'':X.focus.map(t=>chip('cfFocus',t,F.focus.includes(t),t.split(' — ')[0])).join('')}</div></div></div>
  <div class="cf-row"><label>평가 방식</label><div class="cf-opts">${CF_EVAL.map(e=>chip('cfEval',e,F.evals.includes(e))).join('')}</div></div>
  <div class="cf-row"><label>변화 근거<small>선택</small></label><div>${refsRow(c,R,false)}</div></div>
  <div class="cf-go"><span></span><button class="btn pri" data-act="mkCourse" data-c="${c.id}" ${busy?'disabled':''}>${busy?spin('만드는 중'):'강의 계획 만들기'}</button></div>
  ${busy?`<div class="rubi-busy">${rubi(60,'think')}<span>강의 계획을 만드는 중입니다</span></div>`:''}</div>`}
Object.assign(COURSE_ACT,{
 cfGrade(b){cform(course(S.ccur)).grade=b.dataset.v;save()},
 cfWeeks(b){cform(course(S.ccur)).weeks=+b.dataset.v;save()},
 cfDir(b){cform(course(S.ccur)).dir=b.dataset.v;save()},
 cfEval(b){const F=cform(course(S.ccur)),v=b.dataset.v;F.evals=F.evals.includes(v)?F.evals.filter(x=>x!==v):[...F.evals,v];save()},
 cfFocus(b){const F=cform(course(S.ccur)),v=b.dataset.v;if(F.focus.includes(v)){F.focus[F.focus.indexOf(v)]=''}else{const k=F.focus.findIndex(x=>!x.trim());if(k<0){toast('핵심 요소는 3개까지 넣을 수 있습니다.');return false}F.focus[k]=v}save()},
 cfFill(b,auto){const c=course(S.ccur),F=cform(c);
   run('csug',async()=>{let v=null;if(sample){try{v=await ask('csug',P.csug(c))}catch(e){v=null}}
     const X=v&&Array.isArray(v.dir)&&Array.isArray(v.focus)&&v.focus.length?{dir:v.dir.slice(0,3),focus:v.focus.slice(0,5).map(f=>typeof f==='string'?f:`${f.name||''} — ${f.desc||''}`)}:cfExamples(c);
     if(v&&X.focus.length){c.csug=X;c.cana=v.summary||''}const keep=auto&&(F.dir.trim()||F.focus.some(x=>x.trim()));if(!keep){F.dir=X.dir[0]||F.dir;F.focus=X.focus.slice(0,3)}if(v&&Array.isArray(v.evals)&&v.evals.length)F.evals=v.evals.filter(e=>CF_EVAL.includes(e));if(!F.evals.length)F.evals=['실습 보고서'];save();
     toast(v?(auto?(keep?'첨부 자료에 맞춰 추천을 바꿨습니다.':'첨부 자료로 수업 방향과 핵심 요소를 채웠습니다.'):'수업 방향과 핵심 요소를 채웠습니다.'):'예시로 채웠습니다.')});return false}
});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.cf;if(!k)return;const c=course(S.ccur);if(!c)return;const F=cform(c);if(k==='dir')F.dir=t.value;else if(k.startsWith('focus:'))F.focus[+k.split(':')[1]]=t.value;save()});

/* ── AI로 동향 찾기: 페이지는 웹을 검색할 수 없어 AI가 아는 범위에서 찾고, 확인할 자료를 함께 제안 ── */
P.findTrends=c=>`너는 대학 교과목 설계를 돕는 분야 동향 분석가다. 아래 과목의 커리큘럼에 영향을 줄 최근 기술·산업·제도 변화를 4~6개 찾아라. 네가 확실히 아는 내용만 쓰고, 시점이 불확실하면 "최근"처럼 일반적으로 써라. 각 동향이 어느 주차에 반영되면 좋을지와 관련 학습 성과를 고르라. 끝으로 교수가 출처를 확인하려면 어떤 종류의 자료를 찾아보면 좋을지 3~4개 제안하라(특정 문서 제목을 지어내지 말고 자료의 종류로).
JSON만 출력하라. 형식: {"trends":[{"name":"","desc":"","impact":"높음","weeks":[1],"clo":["O1"]}],"check":["",""]}

[과목] ${c.name}
[강의 핵심 요소] ${c.cplan.focus||'(없음)'}
[학습 성과] ${c.cplan.outcomes.map(o=>`${o.id} ${o.name}`).join(' / ')}
[현재 커리큘럼] ${c.cplan.weeks.map(w=>`${w.w}주 ${w.topic}`).join(' / ')}
[이미 첨부한 근거] ${(c.cplan.refs||[]).map(r=>r.name).join(', ')||'(없음)'}`;
COURSE_ACT.findTrends=b=>{const c=course(b.dataset.c);if(!sample){toast('Claude에 연결된 화면에서만 동향을 찾을 수 있습니다.');return false}
  run('trends',async()=>{const v=await ask('trends',P.findTrends(c));const T=(v.trends||[]).slice(0,6).map(t=>Object.assign(t,{src:'',ai:true}));if(!T.length)throw new Error('동향을 찾지 못했습니다.');
    const have=new Set((c.cplan.trends||[]).map(t=>t.name));c.cplan.sugT=T.filter(t=>!have.has(t.name));c.cplan.check=(v.check||[]).slice(0,4);c.cplan.scanAt=Date.now();save();toast(c.cplan.sugT.length?`새 동향 ${c.cplan.sugT.length}개를 제언합니다.`:'새로 반영할 동향이 없습니다.')});return false};

/* 기존 강의 계획서 첨부 */
document.addEventListener('change',async e=>{if(!(e.target&&e.target.id==='csyll'&&e.target.files.length))return;const c=course(S.ccur),f=e.target.files[0];e.target.value='';S.busy='syll';render();
  let ok=false;try{const d=await readDoc(f);c.csyll=[{name:f.name,text:d.text.slice(0,12000)}];ok=true}catch(err){toast(err.message||'계획서를 읽지 못했습니다.')}S.busy='';save();render();if(ok&&!c.cplan&&sample)ACT.cfFill(null,true)});
COURSE_ACT.rmSyll=b=>{const c=course(S.ccur);(c.csyll||[]).splice(+b.dataset.i,1);save()};

P.csug=c=>`너는 대학 교과목 설계 전문가다. 아래 과목의 이번 학기 수업 방향과 강의 핵심 요소를 제안하라. 분야의 최근 변화와 학생 수준을 반영하라.
dir: 수업 방향 후보 3개(각 한 문장, 40자 내외, 서로 다른 관점). focus: 강의 핵심 요소 후보 4~5개, 각 "원칙 이름(6자 내외) — 한 문장 설명" 형식. 가장 중요한 것부터. evals: 어울리는 평가 방식 1~3개를 다음 중에서만: ${CF_EVAL.join(', ')}.
첨부 자료가 있으면 summary에 무엇을 읽고 무엇을 반영했는지 두 문장으로 써라(없으면 빈 문자열).
JSON만 출력하라. 형식: {"summary":"","dir":["","",""],"focus":["이름 — 설명"],"evals":[""]}

[과목] ${c.name}
[학과] ${c.major||''}
[대상] ${cform(c).grade}
[기존 강의 계획서] ${(c.csyll||[]).map(r=>`${r.name}: ${String(r.text||'').slice(0,2000)}`).join('\n')||'(없음)'}
[커리큘럼 변화 근거] ${(c.crefs||[]).map(r=>`${r.name}: ${String(r.text||'').slice(0,1200)}`).join('\n')||'(없음)'}`;

/* ── 최신 동향 제언: 수집한 동향을 바로 넣지 않고, 교수가 반영/넘기기를 고름. 계획 탭을 열면 7일에 한 번 자동 수집 ── */
function sugTHtml(c){const L=c.cplan.sugT||[];if(!L.length)return '';
  return `<div class="cp-sug"><div class="cp-sugh"><b>최신 동향 제언 ${L.length}건</b><span class="note">${c.cplan.scanAt?fmtAt(c.cplan.scanAt)+' 수집 · ':''}관련 주차에 반영됩니다</span>${L.length>1?`<button class="btn sm soft" data-act="sugAll" data-c="${c.id}">모두 반영</button>`:''}</div>
   ${L.map((t,i)=>`<div class="cp-sgi"><span class="imp ${t.impact==='높음'?'hi':''}">${esc(t.impact||'중간')}</span><div><b>${esc(t.name)}</b><p>${esc(t.desc)}</p><span class="note">${(t.weeks||[]).length?`반영 주차 ${(t.weeks||[]).map(n=>n+'주').join(' · ')}`:''}</span></div>
     <div class="cp-sga"><button class="btn sm soft" data-act="sugOk" data-c="${c.id}" data-i="${i}">반영</button><button class="btn sm ghostx" data-act="sugNo" data-c="${c.id}" data-i="${i}">제외</button></div></div>`).join('')}</div>`}
function takeSug(c,idx){const L=c.cplan.sugT||[],pick=idx==null?L.splice(0):L.splice(idx,1);if(!pick.length)return;
  c.cplan.trends=[...(c.cplan.trends||[]),...pick].slice(-10);
  pick.forEach(t=>(t.weeks||[]).forEach(n=>{const w=c.cplan.weeks.find(x=>x.w===+n);if(w){if(!w.trend)w.trend=t.desc;w.changed=true;if(w.mat)w.matStale=true}}));
  c.cplan.refsNew=true;bumpC(c,`동향 반영: ${pick.map(t=>t.name).join(', ')}`)}
Object.assign(COURSE_ACT,{
 sugOk(b){takeSug(course(b.dataset.c),+b.dataset.i)},
 sugAll(b){takeSug(course(b.dataset.c),null)},
 sugNo(b){const c=course(b.dataset.c);(c.cplan.sugT||[]).splice(+b.dataset.i,1);save()}
});
const SCAN_ASKED=new Set();
const _planBody=planBody;
planBody=function(c){const P_=c.cplan;if(P_&&sample&&!S.busy&&!SCAN_ASKED.has(c.id)&&(!P_.scanAt||Date.now()-P_.scanAt>7*864e5)){SCAN_ASKED.add(c.id);setTimeout(()=>{if(!S.busy)COURSE_ACT.findTrends({dataset:{c:c.id}})},400)}return _planBody(c)};

COURSE_ACT.goSug=()=>{setTimeout(()=>document.querySelector('.cp-sug')?.scrollIntoView({behavior:'smooth',block:'center'}),0);return false};

/* 강의 자료는 계획을 만들면 주차마다 자동으로 준비 (뒤에서 차례로 만듦) */
const MATQ=new Set();let matRun=false;
function queueMats(c){if(!c||!c.cplan)return;(c.cplan.weeks||[]).forEach((w,k)=>{if(!w.mat||matStale(c,w))MATQ.add(c.id+':'+k)});if(!matRun)runMats()}
async function runMats(){matRun=true;while(MATQ.size){const key=MATQ.values().next().value;const [cid,k]=key.split(':'),c=course(cid),w=c&&c.cplan&&c.cplan.weeks[+k];
  if(w&&(!w.mat||matStale(c,w))){let v=null;if(sample){try{v=await ask('lecture',P.lecture(c,w))}catch(e){v=null}}if(!v)v=offlineLecture(c,w);
    w.matStale=false;w.mat={rev:Date.now(),title:v.title||`${w.w}주차 ${w.topic}`,sections:(v.sections||[]).slice(0,9),note:v.note||'',offline:!!v.offline,ver:cver(c),sver:sver(c)};save()}
  MATQ.delete(key);if(S.pv==='course'&&!S.busy&&!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName)))render()}matRun=false}
const _planBody2=planBody;
planBody=function(c){if(c.cplan&&(c.cplan.weeks||[]).some(w=>!w.mat||matStale(c,w)))setTimeout(()=>queueMats(c),0);return _planBody2(c)};
