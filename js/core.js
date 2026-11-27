/* 상태, 유사도 검사, 공통 도우미, 팝업 */
/* ---------- 상태 ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const META={report:{grade:'1학년',work:'개인',due:'',goal:''},lab:{grade:'1학년',work:'개인',due:'',goal:''},code:{grade:'1학년',work:'개인',due:'',goal:''},custom:{grade:'1학년',work:'개인',due:'',goal:''}};
const fresh=t=>({type:t,major:TYPES[t].major,elements:TYPES[t].elements.slice(),req:'',demo:null,others:[],meta:Object.assign({},META[t]),mats:[],paste:'',extra:'',plan:null,published:false,
  by:{},grades:{},scores:{},sel:null});
let A=null;
const MINE=['answers','decl','att','gchk','tests','thist','submitted','doc','ailog'];
const blankMine=()=>({answers:[],decl:[],att:{},gchk:{},tests:null,thist:[],submitted:false,doc:null,ailog:{log:'',link:'',shots:[]}});
/* 학생별 저장: a.by[학생] = {answers, decl, att, gchk, tests, thist, submitted}. a.answers 등은 현재 학생(ME) 값을 가리키는 접근자 */
function attachMine(a){a.by=a.by||{};for(const k of MINE){const own=Object.getOwnPropertyDescriptor(a,k);
  if(own&&own.get)continue;
  if(own){const v=a[k];delete a[k];if(v!==undefined&&v!==null&&!(Array.isArray(v)&&!v.length)){const m=a.by[STUDENTS[0]]=a.by[STUDENTS[0]]||blankMine();m[k]=v}}
  Object.defineProperty(a,k,{configurable:true,enumerable:false,get(){const m=this.by[ME]=this.by[ME]||blankMine();return m[k]},set(v){const m=this.by[ME]=this.by[ME]||blankMine();m[k]=v}})}return a}
const attachAll=()=>{for(const c of S.courses)for(const a of c.items)attachMine(a)};let uid=0;const nid=()=>'a'+Date.now().toString(36)+(uid++);
const mk=(t,title,extra)=>attachMine(Object.assign(fresh(t),{id:nid(),title},extra||{}));
/* 예시 과제로 시드 만들기. o: {due, plan(구조까지), publish(출제), submitted(시연 학생 제출), graded(채점 확정할 이름)} */
function seedExample(id,o){const D=DEMO[id],a=mk(D.type,'',{demo:id,req:D.req,mats:clone(D.mats||[]),meta:Object.assign({},META[D.type],{due:o.due})});
  if(o.plan||o.publish){const p=normPlan(clone(D.plan));syncBrief(p);p.elements.forEach(x=>x.mode=x.status==='개방형'?'open':'spec');
    Object.assign(a,{plan:p,title:p.title,elements:p.rubric.map(r=>r.name)});a.meta.goals=(p.goals||[]).slice();a.meta.tasks=(p.tasks||[]).slice()}
  if(o.publish){Object.assign(a,{published:true,others:clone(D.others||[]),done:{},pendingGrade:o.graded||[]});
    [D.me,D.me2].forEach((m,i)=>{if(!m)return;const who=STUDENTS[i],R=(typeof REPORTS!=='undefined'&&REPORTS[id]||{})[who];
      const mine=a.by[who]=Object.assign(blankMine(),{answers:(m.answers||[]).slice(),decl:clone(m.decl||[]),att:clone(m.att||{}),submitted:!!(o.submitted||[])[i]});
      if(R){mine.doc=Object.assign(clone(R),{url:DOC_ASSETS[R.name]||'',local:'samples/'+R.name});mine.answers=splitDoc(R.text,a.plan.items).parts}
      const logs=mine.decl.filter(d=>d&&d.used&&d.log).map(d=>d.log);mine.ailog={log:[...new Set(logs)].join('\n\n'),link:(mine.decl.find(d=>d&&d.link)||{}).link||'',shots:[]}});
    /* 가상 학생도 보고서 파일로 낸 것처럼: 학생마다 장 제목 표기, 머리말, 파일 이름이 다름 */
    const R0='ⅠⅡⅢⅣⅤⅥ',HF=[(n,t)=>`${n}. ${t}`,(n,t)=>`${R0[n-1]}. ${t}`,(n,t)=>`[${t}]`,(n,t)=>`제${n}장 ${t}`,(n,t)=>`${n}) ${t}`],
     META=[(x,c)=>[`${c} 과제`,`${x.name}`],(x,c)=>[`과목명: ${c}`,`작성자: ${x.name}`,'제출일: 2026. 12.'],(x,c)=>[`${x.name} / ${c}`],(x,c)=>[`${c} 보고서`,`2026학년도 2학기 ${x.name}`]],
     FN=[(x,c)=>`${c.replace(/\s/g,'')}_${x.name}_최종`,(x,c)=>`${x.name} 보고서(수정)`,(x,c)=>`2026_${c.replace(/\s/g,'')}_${x.name}`,(x,c)=>`${x.name}_과제제출`];
    a.others.forEach((x,j)=>{if(x.doc)return;const c=(DEMO[id].short||a.plan.title),kind=['docx','pdf','docx','hwp'][j%4]==='hwp'?'pdf':['docx','pdf','docx'][j%3];
      const text=[a.plan.title,...META[j%META.length](x,c),...a.plan.items.map((it,k)=>`${HF[j%HF.length](k+1,it.name)}\n${(x.answers||[])[k]||''}`)].join('\n\n');
      x.doc={name:`${FN[j%FN.length](x,c)}.${kind}`,kind,size:30000+text.length*9,pages:Math.max(1,Math.round(text.length/1500)),text,at:'제출 완료'}})}
  if(o.real&&typeof REAL_GRADES!=='undefined'){a.grades=clone(REAL_GRADES);a.scores={};Object.entries(a.grades).forEach(([n,g],i)=>{a.scores[n]=g.items.map(i=>+i.score||0);if(i%10<7){a.done[n]=true;a.fb=a.fb||{};a.fb[n]=g.overall}})}
  return a}
/* 시작 과목: [교수, 과목명, 학과, 예시 id, 옵션]. submitted는 [학생 1, 학생 2] 제출 여부 */
const COURSE_SEED=[
  ['A','네트워크보안 및 응용','사이버보안과','netterm',{due:'2026-11-20',publish:true,submitted:[false,false],real:true}],
  ['A','웹 보안','컴퓨터정보과','vuln',{due:'2026-11-21',publish:true,submitted:[true,true],graded:['이하늘','정다온','오세준','한지우','문가영']}],
  ['B','대학 글쓰기','교양학부','essay',{due:'2026-12-03',publish:true,submitted:[true,false],graded:[]}],
  ['B','창의적 문제해결','교양학부','report',{due:'2026-12-11'}],
];
/* 과목에 더 넣는 출제 과제 (다가오는 마감 시연용): [넣을 과목의 대표 예시, 예시 id, 옵션, 바꿀 제목] */
const EXTRA_SEED=[['netterm','aifw',{due:'2026-12-12',publish:true,submitted:[false,false],empty:true}],['netterm','netlog',{due:'2026-11-28',publish:true,submitted:[true,true],graded:['최윤호']}],
  ['vuln','vuln',{due:'2026-12-09',publish:true,submitted:[false,false],empty:true},'로그인 폼 취약 코드 분석 보고서']];
function addExtras(courses){EXTRA_SEED.forEach(([host,id,o,title])=>{const key='x:'+host+':'+id+':'+o.due,c=courses.find(c=>c.items.some(a=>a.demo===host));
  if(!c||!DEMO[id]||c.items.some(a=>a.xkey===key))return;const a=seedExample(id,o);a.xkey=key;if(o.empty){a.others=[];a.grades={};a.scores={};a.done={};a.by={}}if(title){a.title=title;if(a.plan)a.plan.title=title}c.items.push(a)});return courses}
const seed=()=>({courses:addExtras(COURSE_SEED.filter(([,,,id])=>DEMO[id]).map(([prof,name,major,id,o],i)=>({id:'c'+(i+1),prof,name,term:'2026-2학기',major,items:[seedExample(id,o)]}))),pcur:null,scur:null,prof:'A',me:STUDENTS[0]});
const initial=()=>Object.assign({pv:'home',ms:0,sv:'home',si:0,busy:'',pc:null},seed());
const S=initial();
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&v.courses)Object.assign(S,v,{busy:''})}catch(e){}
/* 시연 과목 정리: 뺀 과목(네트워크 보안)은 지우고 실제 제출물 과목을 맨 앞에 */
const fixLogPolicy=cs=>{cs.forEach(c=>c.items.forEach(a=>{if(a.demo&&!a.logFixed&&a.plan&&a.plan.policy&&a.plan.policy.log==='필수'&&a.demo!=='aifw'&&(a.logFixed=1)){a.plan.policy.log='선택';syncBrief(a.plan)}}));return cs};
const tidyCourses=cs=>(typeof seedCoursePlans==='function'?seedCoursePlans:(x=>x))(fixLogPolicy(addExtras(cs.filter(c=>!(c.name==='네트워크 보안'&&c.items.some(a=>a.demo==='netlog')))).sort((x,y)=>(y.items.some(a=>a.demo==='netterm')?1:0)-(x.items.some(a=>a.demo==='netterm')?1:0))));
S.courses=tidyCourses(S.courses);
S.courses.forEach(c=>c.items.forEach(a=>{if(a.xkey&&/2026-12-09/.test(a.xkey)&&a.by&&Object.keys(a.by).length&&!a.emptied){a.by={};a.emptied=1}}));
S.courses.forEach(c=>c.items.forEach(a=>{if(a.demo==='netterm'&&a.dver!==3&&DEMO.netterm){(a.others||[]).forEach(x=>{const y=DEMO.netterm.others.find(z=>z.name===x.name);if(y)x.decl=clone(y.decl)});a.dver=3}}));
/* 새 시연 과목이 저장된 상태에 없으면 추가 (기존 작업은 그대로 둠) */
COURSE_SEED.forEach(([prof,name,major,id,o])=>{if(!DEMO[id]||S.courses.some(c=>c.items.some(a=>a.demo===id)))return;S.courses.push({id:'c'+(S.courses.length+1)+'_'+id,prof,name,term:'2026-2학기',major,items:[seedExample(id,o)]})});
attachAll();
S.courses.forEach(c=>c.items.forEach(a=>{if(a.plan)normPlan(a.plan);if(a.plan&&a.demo&&DEMO[a.demo]&&DEMO[a.demo].plan.brief&&!/\[과제 개요\]/.test(a.plan.brief||'')){a.plan.brief=DEMO[a.demo].plan.brief;syncBrief(a.plan)}
  /* 학생이 끌어다 놓은 보고서가 교수 자료로 잘못 들어간 경우 정리 */
  /* 장을 못 찾아 본문이 비어 있던 제출물은 지금 방식으로 다시 나눔 */
  if(a.plan&&a.by)Object.values(a.by).forEach(m=>{if(m&&m.doc&&m.doc.text&&!(m.answers||[]).some(x=>String(x||'').trim()))m.answers=splitDoc(m.doc.text,a.plan.items,m.doc.hint).parts});
  if(a.mats&&a.by){const sub=new Set(Object.values(a.by).map(m=>m&&m.doc&&m.doc.name).filter(Boolean));a.mats=a.mats.filter(m=>!sub.has(m.name))}}));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(typeof pushShared==='function')pushShared()};
const els=()=>A.elements.map(x=>x.trim()).filter(Boolean);
let sample=null;const modeEl=document.getElementById('mode');

/* ---------- 유사도(표절률) 검사: 문자 3-gram 포함도 ---------- */
const norm=s=>String(s||'').replace(/[^가-힣a-zA-Z0-9]/g,'').toLowerCase();
const grams=s=>{const n=norm(s),g=new Set();for(let i=0;i<n.length-2;i++)g.add(n.slice(i,i+3));return g};
const sents=t=>String(t||'').replace(/([.!?])\s+/g,'$1\n').split(/\n+/).map(x=>x.trim()).filter(x=>norm(x).length>=10&&!CODE_SKIP.test(x));
/* 코드의 선언·제어 줄은 누구나 비슷하게 쓰므로 유사도 비교에서 뺌 */
const CODE_SKIP=/^\s*(def|class|import|from|return|if|elif|else|for|while|try|except|with)\b/;
/* 출처: peer(같은 과제 제출물), mats(강의 자료), ailog(학생이 낸 AI 대화 기록의 AI 답변). 인용문("…", “…”)은 S.qx가 false가 아니면 검사에서 뺌 */
const QUOTE_RE=/["“”「」『』][^"“”「」『』]{6,}["“”「」『』]/g;
const SRC_LABEL={peer:'다른 제출물',mats:'강의 자료',ailog:'AI 답변 옮김'};
const aiAnswers=log=>{const t=String(log||''),parts=t.split(/\n(?=\s*(?:나|AI|ChatGPT|Claude|Gemini|User|Assistant)\s*:)/);
  const ai=parts.filter(x=>/^\s*(AI|ChatGPT|Claude|Gemini|Assistant)\s*:/.test(x)).map(x=>x.replace(/^\s*\w+\s*:/,''));return (ai.length?ai:[t]).join('\n')};
/* 내용만 남기기: 고유명사처럼 굳은 값(IP, 시각, 수치, 줄 번호, 학기·학번·교수 같은 머리말)을 빼고 비교 */
const STRIP_RE=/\b\d{1,3}(\.\d{1,3}){3}\b|\d{1,2}:\d{2}(:\d{2})?|\d+(\.\d+)?\s*(바이트|byte|회|명|%|점|초|분|자|쪽|장|년|월|일|℃|도)?|\(\s*[\d~,\s]+\)|\b\d{4}-\d{2}-\d{2}\b|20\d{2}-[12]학기|학번|교수|교양학부|컴퓨터정보과|경영학과/g;
/* 장비·용어 이름(영문 약어·풀이, 흔한 보안 장비명)은 누구나 쓰는 말이라 비교에서 뺌 */
const TERM_RE=/\([^()]*[A-Za-z][^()]*\)|[A-Za-z][A-Za-z0-9\-\/.+]*|방화벽|웹\s?방화벽|침입\s?(탐지|방지|차단)\s?시스템|가상\s?사설망|비무장\s?지대|보안\s?정보\s?및\s?이벤트\s?관리|분산\s?서비스\s?거부\s?공격|서비스\s?거부|악성\s?코드|랜섬웨어|망\s?분리|기밀성|무결성|가용성/g;
const normC=s=>norm(String(s||'').replace(STRIP_RE,' ').replace(TERM_RE,' '));
/* 교재식 짧은 정의·제목 줄: 여러 학생이 같은 교재에서 가져오므로 표절로 보지 않음 */
const isDef=x=>{const c=normC(x);return c.length<42&&/(이다|입니다|한다|합니다|기술|장비|시스템|방식|공격|프로그램|구간|정책)[.\s)]*$/.test(String(x).trim())||!/[다요]\s*[.)]?\s*$/.test(String(x).trim())&&c.length<30};
const gramsC=s=>{const n=normC(s),g=new Set();for(let i=0;i<n.length-2;i++)g.add(n.slice(i,i+3));return g};
const overlap=(g,h)=>{let c=0;g.forEach(z=>{if(h.has(z))c++});return g.size?c/g.size:0};
/* 출처: peer(같은 과제 제출물), mats(강의 자료), ailog(학생이 낸 AI 대화 기록의 AI 답변)
   제외: 인용문(S.qx), 과제 안내문·양식 문구, 고유명사·수치뿐인 문장, AI가 문맥상 흔한 표현이나 정당한 인용으로 판단한 문장(extra.skip) */
function similarity(answers,others,extra){extra=extra||{};const qx=S.qx!==false,pool=[],skip=new Set((extra.skip||[]).map(norm));
  const tmpl=[];if(A&&A.plan){[A.plan.brief||'',...A.plan.items.flatMap(it=>[it.desc,...(it.guide||[])])].forEach(t=>sents(t).forEach(x=>tmpl.push(gramsC(x))))}
  const add=(src,who,t)=>sents(t).forEach(x=>{if(normC(x).length>=15)pool.push({src,who,g:gramsC(x)})});
  (others||[]).forEach(o=>(o&&o.answers||[]).forEach(a=>add('peer',o.name,a)));
  (extra.mats||[]).forEach(m=>add('mats',m.name,m.text));
  (extra.logs||[]).forEach(l=>add('ailog','제출한 AI 대화 기록',aiAnswers(l)));
  let tot=0,hit=0,quotes=0;const matches=[],by={peer:0,mats:0,ailog:0},ex={tmpl:0,fact:0,ctx:0,common:0};
  (answers||[]).forEach((a,k)=>{let txt=String(a||'');const isCode=((A&&A.plan&&A.plan.items[k])||{}).kind==='코드';if(qx&&!isCode)txt=txt.replace(QUOTE_RE,()=>{quotes++;return ' '});
    sents(txt).forEach(x=>{const L=norm(x).length;tot+=L;
      if(normC(x).length<(isCode?30:15)){if(pool.length)ex.fact++;return}
      const g=gramsC(x);if(tmpl.some(t=>overlap(g,t)>=.6)){ex.tmpl++;return}
      let best=0,who='',src='';const th=isCode?.85:.6,peers=new Set();pool.forEach(p=>{const r=overlap(g,p.g);if(p.src==='peer'&&r>=th)peers.add(p.who);if(r>best||(r===best&&p.src==='ailog')){best=r;who=p.who;src=p.src}});
      if(best<th)return;
      if(src==='peer'&&(peers.size>=2||isDef(x))){ex.common++;return}
      if(skip.has(norm(x))){ex.ctx++;return}
      hit+=L;by[src]+=L;matches.push({k,text:x,who,src,rate:Math.round(best*100)})})});
  const pc=v=>tot?Math.round(v/tot*100):0;
  return {rate:pc(hit),by:{peer:pc(by.peer),mats:pc(by.mats),ailog:pc(by.ailog)},matches,quotes,ex};
}
const mineSubs=a=>STUDENTS.filter(n=>a.by&&a.by[n]&&a.by[n].submitted).map(n=>({name:n,answers:a.by[n].answers,decl:a.by[n].decl,att:a.by[n].att||{},doc:a.by[n].doc,main:true}));
const subs=()=>{const list=mineSubs(A).concat((A.others||[]).map(o=>({name:o.name,cls:o.cls,answers:o.answers,decl:o.decl,att:o.att||{},doc:o.doc,main:false})));return list};
const simSkip=sub=>{const g=(A.grades||{})[sub.name],t=sub.name===ME?A.tests&&A.tests.ai:null;return [...((g&&g.simJudge)||[]),...((t&&t.simJudge)||[])].filter(j=>j&&j.verdict&&j.verdict!=='표절 의심').map(j=>j.text)};
/* 유사도 결과 캐시: 같은 과제의 제출물이 그대로면 다시 계산하지 않음 (대시보드가 느려지지 않게) */
const SIMC=new Map();
const simKey=sub=>{const ps=(A.others||[]).concat(mineSubs(A));let n=0;ps.forEach(p=>(p.answers||[]).forEach(t=>n+=String(t||'').length*31+1));return [A.id,sub.name,S.qx!==false,n,(sub.answers||[]).map(t=>String(t||'').length).join(','),(A.mats||[]).length,(sub.decl||[]).map(d=>d&&d.used?String(d.log||'').length:0).join(','),A.grades&&A.grades[sub.name]?1:0,(S.simx||0)].join('|')};
const simOf0=sub=>similarity(sub.answers,(A.others||[]).concat(mineSubs(A)).filter(x=>x.name!==sub.name),{mats:(A.mats||[]).filter(m=>!/^과제 /.test(m.name)),logs:(sub.decl||[]).map(d=>d&&d.used?d.log:'').filter(Boolean),skip:simSkip(sub)});
const simOf=sub=>{const k=simKey(sub);let v=SIMC.get(k);if(!v){v=simOf0(sub);SIMC.set(k,v);if(SIMC.size>800)SIMC.delete(SIMC.keys().next().value)}return v};


const IMG={};
const hasAns=(sub,k)=>!!(String((sub.answers||[])[k]||'').trim()||((sub.att||{})[k]||[]).length);
const attOf=k=>(A.att=A.att||{},A.att[k]=A.att[k]||[]);
const imgsOf=k=>IMG[A.id+':'+ME+':'+k]||[];
const aiAll=(rates,sub)=>{if(!rates||!rates.length)return null;let w=0,s=0;rates.forEach((r,k)=>{const L=Math.max(1,String((sub.answers||[])[k]||'').length+((sub.att||{})[k]||[]).length*200);if(hasAns(sub,k)){w+=L;s+=L*(+r.rate||0)}});return w?Math.round(s/w):0};
const rateColor=v=>v>=60?'var(--red)':v>=30?'var(--amber)':'var(--teal)';
const rateRows=(rates,items)=>items.map((it,k)=>{const r=rates.find(x=>x.item===it.name)||rates[k]||{rate:0,basis:''};return `<div class="rate"><span>${esc(it.name)}<br><span class="note">${esc(r.basis||'')}</span></span><div class="bar"><i style="width:${+r.rate||0}%;background:${rateColor(+r.rate||0)}"></i></div><b style="color:${rateColor(+r.rate||0)}">${+r.rate||0}%</b></div>`}).join('');
const attList=(k,ro)=>{const fs=attOf(k),im=imgsOf(k);return `${im.length?`<div class="thumbs">${im.map(x=>`<img src="${x.url}" alt="${esc(x.name)}">`).join('')}</div>`:''}${fs.length?`<ul class="files">${fs.map((f,i)=>`<li><span>${esc(f)}</span>${ro?'':`<button class="mini" data-act="rmFile" data-i="${k}" data-j="${i}" aria-label="삭제">×</button>`}</li>`).join('')}</ul>`:''}`};
function field(it,k,val,ro){const kind=it.kind||'글',live=k!=='pv';
  const up=`<input type="file" data-af="${k}" multiple accept="image/*,.pdf,.txt,.md,.csv,.zip,.hwp,.docx,.pptx,.xlsx,.py,.java,.c,.js" hidden ${ro?'disabled':''}>`;
  if(kind==='파일')return `<label class="drop" style="padding:16px">${ro?'첨부 파일':'파일이나 사진을 끌어다 놓거나 <u>선택</u>하세요'}${up}</label>${live?attList(k,ro):''}`;
  if(kind==='링크')return `<input class="t" type="url" data-a="${k}" value="${esc(val||'')}" placeholder="https://" ${ro}>`;
  const lim=+it.limit||0,len=String(val||'').length;
  return `<textarea data-a="${k}" class="${kind==='코드'?'code':''}" style="min-height:${kind==='코드'?300:220}px" aria-label="${esc(it.name)}" ${ro} placeholder="${esc(kind==='코드'?'코드를 붙여 넣으세요':it.desc)}" spellcheck="${kind==='코드'?'false':'true'}">${esc(val||'')}</textarea>
  <div class="hrow" style="margin:4px 0 0;align-items:center">${ro?'<span></span>':`<label class="btn text" style="padding:0;min-height:28px">+ 사진·파일 첨부${up}</label>`}<div class="count ${lim&&len>lim?'over':''}" id="cnt" data-lim="${lim}" style="margin:0">${len.toLocaleString()}${lim?` / ${lim.toLocaleString()}`:''}자</div></div>${live?attList(k,ro):''}`}
const presetList=()=>[...(PRESET[A.type]||[]),...PRESET.common];
const sumW=r=>r.reduce((a,x)=>a+(+x.weight||0),0);


/* ---------- 과목·과제 ---------- */
const course=id=>S.courses.find(c=>c.id===id);
const findA=id=>{for(const c of S.courses){const a=c.items.find(x=>x.id===id);if(a)return {c,a}}return null};
const role=()=>location.hash==='#student'?'student':'prof';
const myCourses=()=>S.courses.filter(c=>(c.prof||'A')===(S.prof||'A'));
function sync(){let f=findA(role()==='prof'?S.pcur:S.scur);if(f&&role()==='prof'&&(f.c.prof||'A')!==(S.prof||'A'))f=null;A=f?f.a:null;return f}
const status=a=>!a.published?'작성 중':'출제됨';
const dday=d=>{if(!d)return '';const n=Math.ceil((Date.parse(d)-Date.now())/864e5);return n>0?`D-${n}`:n===0?'D-day':'마감'};
const subCount=a=>a.published?(a.others||[]).length+mineSubs(a).length:0;

/* ---------- 팝업·알림 ---------- */
const modal=document.createElement('div');modal.id='modal';document.body.appendChild(modal);
const toastEl=document.createElement('div');toastEl.id='toast';document.body.appendChild(toastEl);
let okFn=null;
function openModal({title,body,ok='확인',danger=false,onOk}){
  okFn=onOk;modal.innerHTML=`<div class="mbg" data-close></div><div class="mbox" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="mbody">${body}</div>
  <div class="mfoot"><button class="btn ghost" data-close>취소</button><button class="btn${danger?' danger':''}" id="mok">${esc(ok)}</button></div></div>`;
  modal.classList.add('on');requestAnimationFrame(()=>modal.querySelectorAll('textarea').forEach(el=>{el.style.height='auto';el.style.height=(el.scrollHeight+2)+'px'}));setTimeout(()=>{const f=modal.querySelector('input:not([readonly]),select,textarea:not([readonly])');(f||modal.querySelector('#mok')).focus({preventScroll:true});modal.querySelectorAll('.mbox,.mbody,.mbox *').forEach(x=>{if(x.scrollTop)x.scrollTop=0})},30);
}
const closeModal=()=>{modal.classList.remove('on');modal.innerHTML='';okFn=null};
modal.addEventListener('click',e=>{if(e.target.closest('[data-close]'))closeModal();if(e.target.id==='mok'&&okFn){if(okFn(modal)!==false)closeModal()}});
document.addEventListener('keydown',e=>{if(!modal.classList.contains('on'))return;if(e.key==='Escape')closeModal();if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'&&okFn){e.preventDefault();if(okFn(modal)!==false)closeModal()}});
let tt;function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),2600)}
const val=(m,id)=>(m.querySelector('#'+id)||{}).value||'';

