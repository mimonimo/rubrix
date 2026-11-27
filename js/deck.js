/* 강의 슬라이드(PPTX): 3시간 강의 분량(40~55장)을 AI가 구성하고, JSZip으로 .pptx 파일을 직접 만듦
   슬라이드는 유형별 레이아웃(목록·비교·단계·핵심 메시지·표·사례·확인 질문)을 쓰고, 미리보기와 PPT가 같은 배치 정보를 씀
   덱은 공유 저장 용량 때문에 이 브라우저(localStorage)에만 보관 */
const DECK_KEY='rubrix-decks-v2';const DECKQ=new Set();let DECK_LAST=null;
const deckStore=()=>{try{return JSON.parse(localStorage.getItem(DECK_KEY)||'{}')}catch(e){return {}}};
const deckId=(c,w)=>`${c.id}:${w.w}:${sver(c)}:${(w.mat&&w.mat.rev)||0}`;
const deckGet=(c,w)=>deckStore()[deckId(c,w)]||seedDeck(c,w);
/* 시연 과목은 미리 써 둔 덱을 씀 */
function seedDeck(c,w){const S0=typeof DECK_SEED!=='undefined'&&DECK_SEED[w.w];if(!S0||!c.items||!c.items.some(a=>a.demo==='netterm'))return null;return {title:S0.title,parts:S0.parts.map(p=>({h:p.h,slides:p.slides.map(normSlide)})),seed:true}}
function deckPut(c,w,d){const all=deckStore();all[deckId(c,w)]=d;const keys=Object.keys(all);if(keys.length>30)delete all[keys[0]];try{localStorage.setItem(DECK_KEY,JSON.stringify(all))}catch(e){}}

P.deck=(c,w)=>`너는 대학 강의 슬라이드를 만드는 교수 조교다. 아래 주차의 3시간(150분 강의·실습) 분량 슬라이드를 구성하라. 실제 교수가 그대로 강의할 수 있을 만큼 내용이 구체적이어야 한다.
구성: parts 6~8개(도입 → 개념 3~4개 → 실습 → 최근 변화 → 정리·과제). part마다 slides 5~8장, 전체 42~55장.
슬라이드마다 type을 골라 그 필드를 채워라. 같은 type이 세 장 넘게 연속되지 않게 하고, 전체의 절반 이상은 bullets가 아닌 유형으로 하라.
- bullets: {"type":"bullets","t":"","b":["",""]} 핵심 문장 3~5개
- compare: {"type":"compare","t":"","l":{"h":"","b":["",""]},"r":{"h":"","b":["",""]}} 두 방식·개념 대비, 각 3~4줄
- steps: {"type":"steps","t":"","s":[{"h":"","d":""}]} 절차·흐름 3~5단계, h는 8자 내외, d는 30자 이내
- key: {"type":"key","t":"","k":"","b":["",""]} k는 이 장의 핵심 메시지 한 문장(45자 이내), b는 보충 2개
- table: {"type":"table","t":"","h":["",""],"r":[["",""]]} 열 2~4개, 행 2~5개, 칸은 20자 이내
- case: {"type":"case","t":"","c":"","q":["",""]} c는 사례 상황 2~3문장(100자 이내), q는 토론 질문 2~3개
- quiz: {"type":"quiz","t":"","q":["",""]} 확인 질문 3~4개
모든 슬라이드에 n(교수가 말할 내용 한두 문장)을 붙여라. 제목 t는 22자 이내, 문장은 개조식으로 짧게.
실습 part는 steps와 table로 절차와 산출물을 구체적으로, 최근 변화 part는 근거 자료 이름을 밝혀라. 강의 핵심 요소가 드러나게 하고, 확실하지 않은 수치·사건은 쓰지 마라.
JSON만 출력하라. 형식: {"title":"","parts":[{"h":"","slides":[...]}]}

[과목] ${c.name}
[주차] ${w.w}주차 ${w.topic}
[핵심 포인트] ${(w.points||[]).join(' / ')}
[최근 변화] ${w.trend||'(없음)'}${w.ref?` (근거: ${w.ref})`:''}
[강의 핵심 요소] ${(c.cplan.focus||'').replace(/\n/g,' / ')}
[학습 성과] ${(c.cplan.outcomes||[]).filter(o=>(w.clo||[]).includes(o.id)).map(o=>`${o.id} ${o.name}: ${o.desc}`).join(' / ')}
[강의 자료 개요] ${w.mat?(w.mat.sections||[]).map(s=>`${s.h}: ${(s.bullets||[]).join(', ')}`).join(' | '):'(없음)'}`;

/* Claude 없이: 개요를 유형별 슬라이드로 펼침 */
function offlineDeck(c,w){const secs=(w.mat&&w.mat.sections&&w.mat.sections.length?w.mat.sections:(w.points||[]).map(p=>({h:p,bullets:[p+'의 정의',p+'의 동작 원리',p+'의 사례']})));
  const F=focusItems((c.cplan&&c.cplan.focus)||'');
  const body=secs.filter(s=>!/목표|정리|과제 안내/.test(s.h)).map(s=>{const B=(s.bullets||[]).slice(0,4);return {h:s.h,slides:[
    {type:'key',t:s.h,k:B[0]||s.h,b:B.slice(1,3),n:`${s.h}의 핵심을 한 문장으로 먼저 제시합니다.`},
    {type:'bullets',t:`${s.h} 정리`,b:B,n:'항목마다 예를 하나씩 듭니다.'},
    {type:'steps',t:`${s.h}의 흐름`,s:B.slice(0,4).map((x,i)=>({h:`${i+1}단계`,d:x})),n:'칠판에 흐름을 그리며 설명합니다.'},
    {type:'case',t:`${s.h} 사례`,c:`${s.h}와 관련된 실제 운영 상황을 가정합니다. ${B[0]||''}`,q:['무엇이 문제였는가?','어떤 근거로 판단할 수 있는가?','우리 실습 환경이라면 어떻게 막을까?'],n:'학생에게 먼저 원인을 추측하게 합니다.'},
    {type:'quiz',t:'확인 질문',q:B.slice(0,3).map(x=>`${x} — 자기 말로 설명해 보기`),n:'두세 명에게 답하게 합니다.'}]}});
  return {offline:true,title:`${w.w}주차 ${w.topic}`,parts:[
    {h:'도입',slides:[{type:'bullets',t:'오늘의 목표',b:(w.points||[]).map(p=>p+'을(를) 설명하고 적용할 수 있다'),n:'수업 흐름을 안내합니다.'},
      {type:'table',t:'오늘의 진행',h:['시간','활동'],r:[['0~20분','도입과 복습'],['20~90분','개념 설명과 사례'],['90~150분','실습과 정리']],n:'쉬는 시간은 실습 전에 둡니다.'},
      ...(F.length?[{type:'compare',t:'이 과목의 기준',l:{h:F[0].t,b:[F[0].d]},r:{h:(F[1]||F[0]).t,b:[(F[1]||F[0]).d]},n:'오늘 실습과 과제도 이 기준으로 봅니다.'}]:[])]},
    ...body,
    {h:'실습',slides:[{type:'steps',t:'실습 절차',s:[{h:'환경 확인',d:'실습 서버와 계정 점검'},{h:'설정',d:'핵심 기능 적용'},{h:'검증',d:'허용·차단 확인'},{h:'기록',d:'근거 캡처와 정리'}],n:'조별로 진행합니다.'},
      {type:'table',t:'실습 산출물',h:['산출물','형식','확인 기준'],r:[['설정 내역','표','설정마다 이유 기재'],['검증 결과','캡처','허용·차단 모두'],['한계와 개선','글','두 가지 이상']],n:''},
      {type:'quiz',t:'실습 점검 질문',q:['설정마다 이유를 말할 수 있는가?','막아야 할 접속이 실제로 막혔는가?','로그에 근거가 남았는가?'],n:''}]},
    ...(w.trend?[{h:'최근 변화',slides:[{type:'key',t:'최근 변화',k:w.trend,b:[w.ref?`근거: ${refShort(w.ref)}`:'업계 동향','이번 학기 커리큘럼에 반영'],n:''},{type:'compare',t:'달라진 점',l:{h:'기존',b:['기존 방식의 전제','기존 방식의 한계']},r:{h:'최근',b:['새 방식의 핵심','도입할 때 주의점']},n:''}]}]:[]),
    {h:'정리와 과제',slides:[{type:'bullets',t:'오늘 정리',b:(w.points||[]).map(p=>p+' 요약'),n:''},{type:'key',t:'과제 안내',k:(w.mat&&w.mat.note)||`${w.topic} 적용 보고서`,b:['평가 기준은 과목 학습 성과와 같음','AI 사용은 과제 규정 안에서'],n:''}]}]}}

/* ── 슬라이드 배치(인치, 16:9 = 13.333 × 7.5). 미리보기(HTML)와 PPTX가 같은 정보를 씀 ── */
const SW=13.333,SH=7.5,C_INK='18211C',C_TEAL='1F6B4F',C_MUTE='5C6660',C_SOFT='7A847E',C_PANEL='F4F5F0',C_TEALBG='E3F0E9',C_AMBG='FFF6DC',C_RULE='DFE3DC';
const T=(x,y,w,h,paras,o={})=>({k:'t',x,y,w,h,paras:paras.map(p=>typeof p==='string'?{text:p}:p),anchor:o.anchor||'t'});
const Rc=(x,y,w,h,fill,o={})=>({k:'r',x,y,w,h,fill,round:!!o.round,line:o.line||null});
const El=(x,y,w,h,fill)=>({k:'e',x,y,w,h,fill});
function deckList(c,w,d){const L=[{type:'title'},{type:'agenda'}];(d.parts||[]).forEach((p,i)=>{L.push({type:'div',n:i,p});(p.slides||[]).forEach(s=>L.push(Object.assign({part:p.h},s)))});L.push({type:'end'});return L}
function layout(c,w,d,x,no,N){const foot=[T(0.6,SH-0.45,8,0.3,[{text:`${c.name} · ${w.w}주차`,size:10,color:C_SOFT}]),T(SW-1.6,SH-0.45,1,0.3,[{text:`${no}`,size:10,color:C_SOFT,align:'r'}])];
  const head=t=>[T(0.8,0.42,9,0.35,[{text:x.part||'',size:12,color:C_TEAL,bold:true}]),T(0.8,0.78,11.7,0.8,[{text:t,size:28,bold:true}]),Rc(0.8,1.62,0.9,0.05,C_TEAL)];
  const memo=x.n?[T(0.8,6.55,11.7,0.35,[{text:'강의 메모 · '+x.n,size:11,color:C_SOFT}])]:[];
  const ty=x.type||'bullets';
  if(ty==='title')return {bg:null,items:[Rc(0,0,0.25,SH,C_TEAL),T(1,2.2,11,0.5,[{text:`${c.name} · ${w.w}주차`,size:16,color:C_TEAL,bold:true}]),T(1,2.8,11.3,1.6,[{text:d.title||w.topic,size:40,bold:true}]),T(1,4.7,11,0.9,[{text:(w.points||[]).join(' · '),size:16,color:C_MUTE},{text:`150분 강의·실습 · ${N}장`,size:14,color:C_SOFT,space:6}])]};
  if(ty==='agenda'){const P=d.parts||[],half=Math.ceil(P.length/2),it=[T(0.8,0.6,11,0.8,[{text:'오늘의 순서',size:30,bold:true}]),Rc(0.8,1.45,1.2,0.06,C_TEAL)];
    const RH=Math.min(1.1,4.5/Math.max(1,half)),BH=RH-0.18,IY=(BH-0.55)/2;P.forEach((p,i)=>{const col=i<half?0:1,row=i<half?i:i-half,X0=0.8+col*6.1,Y0=1.95+row*RH;it.push(Rc(X0,Y0,5.8,BH,C_PANEL,{round:true}),T(X0+0.3,Y0+IY,0.8,0.55,[{text:String(i+1).padStart(2,'0'),size:22,bold:true,color:C_TEAL}],{anchor:'ctr'}),T(X0+1.2,Y0+IY,3.8,0.55,[{text:p.h,size:17,bold:true}],{anchor:'ctr'}),T(X0+4.9,Y0+IY,0.7,0.55,[{text:`${(p.slides||[]).length}장`,size:12,color:C_SOFT,align:'r'}],{anchor:'ctr'}))});
    return {bg:null,items:[...it,...foot]}}
  if(ty==='div'){const p=x.p;return {bg:C_INK,items:[T(1,2.3,3,1.2,[{text:String(x.n+1).padStart(2,'0'),size:60,bold:true,color:'BFE6D1'}]),T(1,3.55,11,1.2,[{text:p.h,size:40,bold:true,color:'FFFFFF'}]),T(1,4.75,11,1.2,[{text:(p.slides||[]).map(s=>s.t).slice(0,6).join('  ·  '),size:14,color:'BFE6D1'}])]}}
  if(ty==='end')return {bg:null,items:[T(1,2.4,11,1,[{text:'정리',size:40,bold:true}]),Rc(1,3.45,1.2,0.06,C_TEAL),T(1,3.8,11,2,[{text:(w.mat&&w.mat.note)?`과제 · ${w.mat.note}`:'질문과 토론',size:20,color:C_MUTE}]),...foot]};
  let body=[];
  if(ty==='compare'){const side=(o,X0,acc)=>[Rc(X0,2.05,5.75,4.25,acc?C_TEALBG:C_PANEL,{round:true}),T(X0+0.35,2.3,5.1,0.6,[{text:(o&&o.h)||'',size:20,bold:true,color:acc?C_TEAL:C_INK}]),T(X0+0.35,3.0,5.1,3.1,((o&&o.b)||[]).slice(0,4).map(b=>({text:b,size:16,bullet:true})))];
    body=[...side(x.l,0.8,false),...side(x.r,6.78,true)]}
  else if(ty==='steps'){const S_=(x.s||[]).slice(0,5),n=Math.max(1,S_.length),gap=11.7/n;body=[Rc(0.8+gap/2,2.66,gap*(n-1),0.04,C_RULE)];
    S_.forEach((st,i)=>{const cx=0.8+gap*i+gap/2;body.push(El(cx-0.34,2.34,0.68,0.68,C_TEAL),T(cx-0.34,2.34,0.68,0.68,[{text:String(i+1),size:20,bold:true,color:'FFFFFF',align:'ctr'}],{anchor:'ctr'}),T(cx-gap/2+0.15,3.25,gap-0.3,0.55,[{text:st.h||'',size:17,bold:true,align:'ctr'}]),T(cx-gap/2+0.15,3.85,gap-0.3,2.2,[{text:st.d||'',size:14,color:C_MUTE,align:'ctr'}]))})}
  else if(ty==='key'){body=[Rc(0.8,2.1,11.7,2.3,C_TEALBG,{round:true}),Rc(0.8,2.1,0.12,2.3,C_TEAL),T(1.3,2.35,10.9,1.8,[{text:x.k||'',size:28,bold:true,color:C_TEAL}],{anchor:'ctr'}),T(0.8,4.75,11.7,1.6,(x.b||[]).slice(0,3).map(b=>({text:b,size:17,bullet:true,color:C_MUTE})))]}
  else if(ty==='table'){const H_=(x.h||[]).slice(0,4),R_=(x.r||[]).slice(0,5),nc=Math.max(1,H_.length),cw=11.7/nc,rh=Math.min(0.78,3.9/(R_.length+1));body=[Rc(0.8,2.05,11.7,rh,C_INK)];
    H_.forEach((h,j)=>body.push(T(0.8+cw*j+0.2,2.05,cw-0.4,rh,[{text:h,size:15,bold:true,color:'FFFFFF'}],{anchor:'ctr'})));
    R_.forEach((r,i)=>{const Y0=2.05+rh*(i+1);if(i%2)body.push(Rc(0.8,Y0,11.7,rh,C_PANEL));body.push(Rc(0.8,Y0+rh-0.01,11.7,0.01,C_RULE));(r||[]).slice(0,nc).forEach((v,j)=>body.push(T(0.8+cw*j+0.2,Y0,cw-0.4,rh,[{text:v,size:14,bold:j===0}],{anchor:'ctr'})))})}
  else if(ty==='case'){body=[Rc(0.8,2.05,6.2,4.25,C_AMBG,{round:true}),T(1.15,2.3,5.5,0.5,[{text:'사례',size:14,bold:true,color:'8A5A00'}]),T(1.15,2.85,5.5,3.3,[{text:x.c||'',size:17}]),T(7.4,2.3,5.1,0.5,[{text:'함께 생각해 볼 질문',size:14,bold:true,color:C_TEAL}]),T(7.4,2.85,5.1,3.4,(x.q||[]).slice(0,3).map((q,i)=>({text:`${i+1}. ${q}`,size:16,space:10})))]}
  else if(ty==='quiz'){const Q=(x.q||[]).slice(0,4),bh=Math.min(0.95,4.2/Math.max(1,Q.length)-0.15);body=[];Q.forEach((q,i)=>{const Y0=2.05+i*(bh+0.15);body.push(Rc(0.8,Y0,11.7,bh,C_PANEL,{round:true}),T(1.1,Y0,0.8,bh,[{text:`Q${i+1}`,size:18,bold:true,color:C_TEAL}],{anchor:'ctr'}),T(1.95,Y0,10.3,bh,[{text:q,size:17}],{anchor:'ctr'}))})}
  else{const B=(x.b||[]).slice(0,5),gap=Math.min(0.95,4.3/Math.max(1,B.length));body=[];B.forEach((b,i)=>{const Y0=2.1+i*gap;body.push(Rc(0.8,Y0+0.13,0.14,0.14,C_TEAL),T(1.15,Y0,11.3,gap,[{text:b,size:20}]))})}
  return {bg:null,items:[...head(x.t||''),...body,...memo,...foot]}}

/* ── PPTX 만들기 ── */
const X=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const EMU=v=>Math.round(v*914400);
const ALG={l:'l',r:'r',ctr:'ctr'};
function xmlItem(it,id){const off=`<a:xfrm><a:off x="${EMU(it.x)}" y="${EMU(it.y)}"/><a:ext cx="${EMU(Math.max(0.01,it.w))}" cy="${EMU(Math.max(0.01,it.h))}"/></a:xfrm>`;
  if(it.k==='r'||it.k==='e'){const geo=it.k==='e'?'ellipse':it.round?'roundRect':'rect';return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="s${id}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>${off}<a:prstGeom prst="${geo}"><a:avLst>${it.round?'<a:gd name="adj" fmla="val 8000"/>':''}</a:avLst></a:prstGeom><a:solidFill><a:srgbClr val="${it.fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`}
  const P=it.paras.map(p=>`<a:p><a:pPr${p.align?` algn="${ALG[p.align]||'l'}"`:''}${p.bullet?' marL="285750" indent="-285750"':''}>${p.bullet?'<a:buFont typeface="Arial"/><a:buChar char="•"/>':'<a:buNone/>'}<a:spcBef><a:spcPts val="${p.bullet?800:(p.space||0)*100}"/></a:spcBef></a:pPr><a:r><a:rPr lang="ko-KR" sz="${Math.round((p.size||18)*100)}"${p.bold?' b="1"':''} dirty="0"><a:solidFill><a:srgbClr val="${p.color||C_INK}"/></a:solidFill><a:latin typeface="Malgun Gothic"/><a:ea typeface="Malgun Gothic"/></a:rPr><a:t>${X(p.text)}</a:t></a:r></a:p>`).join('');
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="t${id}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>${off}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${it.anchor==='ctr'?'ctr':'t'}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${P}</p:txBody></p:sp>`}
const slideXml=(L)=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld>${L.bg?`<p:bg><p:bgPr><a:solidFill><a:srgbClr val="${L.bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>`:''}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${L.items.map((it,i)=>xmlItem(it,i+2)).join('')}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
function buildSlides(c,w,d){const L=deckList(c,w,d);return L.map((x,i)=>slideXml(layout(c,w,d,x,i+1,L.length)))}
async function pptxBlob(c,w,d){await loadJs(CDN.jszip,()=>window.JSZip);const z=new JSZip(),slides=buildSlides(c,w,d),N=slides.length;
  const ns='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  z.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${slides.map((_,i)=>`<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('')}</Types>`);
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>');
  z.file('ppt/presentation.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation ${ns} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((_,i)=>`<p:sldId id="${256+i}" r:id="rId${i+3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  z.file('ppt/_rels/presentation.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>${slides.map((_,i)=>`<Relationship Id="rId${i+3}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i+1}.xml"/>`).join('')}</Relationships>`);
  const emptyTree='<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>';
  z.file('ppt/slideMasters/slideMaster1.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster ${ns}>${emptyTree.replace('<p:cSld>','<p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg>')}<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle/><p:bodyStyle/><p:otherStyle/></p:txStyles></p:sldMaster>`);
  z.file('ppt/slideMasters/_rels/slideMaster1.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/></Relationships>');
  z.file('ppt/slideLayouts/slideLayout1.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout ${ns} type="blank" preserve="1">${emptyTree.replace('<p:cSld>','<p:cSld name="Blank">')}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`);
  z.file('ppt/slideLayouts/_rels/slideLayout1.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>');
  const clr=(n,v)=>`<a:${n}><a:srgbClr val="${v}"/></a:${n}>`,font=`<a:latin typeface="Malgun Gothic"/><a:ea typeface="Malgun Gothic"/><a:cs typeface=""/>`,fill='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>',ln='<a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>';
  z.file('ppt/theme/theme1.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Rubrix"><a:themeElements><a:clrScheme name="Rubrix">${clr('dk1','18211C')}${clr('lt1','FFFFFF')}${clr('dk2','1F6B4F')}${clr('lt2','F7F8F5')}${clr('accent1','1F6B4F')}${clr('accent2','946300')}${clr('accent3','B8322A')}${clr('accent4','2C5AA0')}${clr('accent5','5C6660')}${clr('accent6','BFE6D1')}${clr('hlink','2C5AA0')}${clr('folHlink','5C6660')}</a:clrScheme><a:fontScheme name="Rubrix"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Rubrix"><a:fillStyleLst>${fill}${fill}${fill}</a:fillStyleLst><a:lnStyleLst>${ln}${ln}${ln}</a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst>${fill}${fill}${fill}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`);
  slides.forEach((x,i)=>{z.file(`ppt/slides/slide${i+1}.xml`,x);z.file(`ppt/slides/_rels/slide${i+1}.xml.rels`,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>')});
  return {blob:await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}),n:N}}

/* 미리보기: 같은 배치 정보를 HTML로 (pt → 컨테이너 너비 비율) */
const pct=(v,t)=>(v/t*100).toFixed(3)+'%';
function slideHtml(c,w,d,x,no,N){const L=layout(c,w,d,x,no,N);
  return `<div class="sl2" style="${L.bg?`background:#${L.bg}`:''}">${L.items.map(it=>{const box=`left:${pct(it.x,SW)};top:${pct(it.y,SH)};width:${pct(it.w,SW)};height:${pct(it.h,SH)}`;
    if(it.k==='r'||it.k==='e')return `<i style="${box};background:#${it.fill};border-radius:${it.k==='e'?'50%':it.round?'1.2cqw':'0'}"></i>`;
    return `<div class="tx ${it.anchor==='ctr'?'mid':''}" style="${box}">${it.paras.map(p=>`<p class="${p.bullet?'bu':''}" style="font-size:${(p.size/9.6).toFixed(3)}cqw;color:#${p.color||C_INK};${p.bold?'font-weight:700;':''}${p.align?`text-align:${p.align==='ctr'?'center':p.align==='r'?'right':'left'};`:''}${p.space?`margin-top:${(p.space/9.6).toFixed(2)}cqw;`:''}">${esc(p.text)}</p>`).join('')}</div>`}).join('')}</div>`}
const deckCount=d=>deckList({},{},d).length;
function deckBody(c,w,d){const L=deckList(c,w,d),N=L.length;
  return `<div class="dk-h"><b>${esc(d.title||w.topic)}</b><span class="note">${N}장 · 150분 강의·실습${d.offline?' · 예시 모드':''}</span></div>
  <div class="dk-view" id="dkView">${slideHtml(c,w,d,L[0],1,N)}</div>
  <div class="dk-nav"><button class="iconbtn" data-dk="-1" aria-label="이전 슬라이드">‹</button><span id="dkNo">1 / ${N}</span><button class="iconbtn" data-dk="1" aria-label="다음 슬라이드">›</button></div>
  <div class="dk-strip" id="dkStrip">${L.map((x,i)=>`<button class="dk-th${i?'':' on'}" data-dki="${i}" title="${esc(x.t||x.type)}">${slideHtml(c,w,d,x,i+1,N)}<span>${i+1}</span></button>`).join('')}</div>`}
let DK_CUR=null;
function dkGo(i){if(!DK_CUR)return;const {c,w,d,L}=DK_CUR;i=Math.max(0,Math.min(L.length-1,i));DK_CUR.i=i;const v=document.getElementById('dkView');if(!v)return;v.innerHTML=slideHtml(c,w,d,L[i],i+1,L.length);document.getElementById('dkNo').textContent=`${i+1} / ${L.length}`;
  document.querySelectorAll('.dk-th').forEach((b,k)=>b.classList.toggle('on',k===i));document.querySelector(`.dk-th[data-dki="${i}"]`)?.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-dki],[data-dk]');if(!t||!DK_CUR)return;if(t.dataset.dki!=null)dkGo(+t.dataset.dki);else dkGo(DK_CUR.i+(+t.dataset.dk))});
document.addEventListener('keydown',e=>{if(!DK_CUR||!document.getElementById('dkView'))return;if(e.key==='ArrowRight'){e.preventDefault();dkGo(DK_CUR.i+1)}else if(e.key==='ArrowLeft'){e.preventDefault();dkGo(DK_CUR.i-1)}});
const SL_TYPES=['bullets','compare','steps','key','table','case','quiz'];
function normSlide(s){s=s||{};const t=SL_TYPES.includes(s.type)?s.type:'bullets',o={type:t,t:String(s.t||''),n:String(s.n||'')};
  if(t==='compare'){o.l={h:(s.l&&s.l.h)||'',b:((s.l&&s.l.b)||[]).slice(0,4)};o.r={h:(s.r&&s.r.h)||'',b:((s.r&&s.r.b)||[]).slice(0,4)};if(!o.l.b.length&&!o.r.b.length)return {type:'bullets',t:o.t,n:o.n,b:(s.b||[]).slice(0,5)}}
  else if(t==='steps'){o.s=(s.s||[]).slice(0,5).map(x=>({h:String((x&&x.h)||''),d:String((x&&x.d)||'')}));if(!o.s.length)return {type:'bullets',t:o.t,n:o.n,b:(s.b||[]).slice(0,5)}}
  else if(t==='key'){o.k=String(s.k||(s.b||[])[0]||'');o.b=(s.b||[]).slice(0,3)}
  else if(t==='table'){o.h=(s.h||[]).slice(0,4).map(String);o.r=(s.r||[]).slice(0,5).map(r=>(r||[]).slice(0,4).map(String));if(!o.h.length||!o.r.length)return {type:'bullets',t:o.t,n:o.n,b:(s.b||[]).slice(0,5)}}
  else if(t==='case'){o.c=String(s.c||'');o.q=(s.q||[]).slice(0,3)}
  else if(t==='quiz'){o.q=(s.q||s.b||[]).slice(0,4)}
  else o.b=(s.b||[]).slice(0,5);return o}
async function ensureDeck(c,w){let d=deckGet(c,w);if(d)return d;let v=null;if(sample){try{v=await ask('deck',P.deck(c,w))}catch(e){v=null}}
  if(!v||!Array.isArray(v.parts)||!v.parts.length)v=offlineDeck(c,w);d={title:v.title||`${w.w}주차 ${w.topic}`,parts:v.parts.slice(0,10).map(p=>({h:p.h||'',slides:(p.slides||[]).slice(0,9).map(normSlide)})),offline:!!v.offline};deckPut(c,w,d);return d}
COURSE_ACT.lecture=b=>{const c=course(b.dataset.c),k=+b.dataset.k,w=c.cplan.weeks[k];
  const show=d=>{DK_CUR={c,w,d,L:deckList(c,w,d),i:0};openModal({title:`${w.w}주차 강의 슬라이드`,ok:'PPT 내려받기',body:deckBody(c,w,d),onOk:()=>{pptxBlob(c,w,d).then(r=>saveFile(`${safeName(c.name)}_${w.w}주차_${safeName(w.topic)}.pptx`,r.blob));return false}})};
  const d=deckGet(c,w);DECK_LAST=c.id+':'+k;if(d&&!matStale(c,w)){show(d);return false}
  const key=c.id+':'+k;if(DECKQ.has(key))return false;DECKQ.add(key);render();
  (async()=>{try{if(matStale(c,w)||!w.mat)await syncMat(c,w);save();const nd=await ensureDeck(c,w);DECKQ.delete(key);render();if(DECK_LAST===key&&!modal.querySelector('.mbox'))show(nd);else toast(`${w.w}주차 강의 슬라이드가 준비됐습니다.`)}catch(e){DECKQ.delete(key);render();toast('슬라이드를 만들지 못했습니다. 다시 눌러 주세요.')}})();return false};
