/* 공유 저장(db): 과목마다 문서 하나(courses/<과목 id>)로 artifact 공유 저장소에 두어 어느 PC에서 열어도 같게 보이게 함
   - 화면 상태(보고 있는 탭 등)는 브라우저마다 따로. 공유하는 것은 S.courses뿐
   - 시드와 같은 큰 값(시연 보고서 본문, 시드 채점)은 빼고 올렸다가 받을 때 시드에서 다시 채움 (문서 하나 256KB 제한)
   - 처음 열 때는 올리지 않음: 사람이 무언가 바꿨을 때만 올림 (오래된 PC가 최신 데이터를 덮지 않게) */
const SHARED={db:null,ready:false,last:{},rev:{},at:null,err:'',timer:null,busy:false,again:false,pending:false,cid:Math.random().toString(36).slice(2)};
const SEEDC={};
function seedOf(id){if(SEEDC[id]!==undefined)return SEEDC[id];const t=COURSE_SEED.find(x=>x[3]===id);SEEDC[id]=t&&DEMO[id]?seedExample(id,t[4]):null;return SEEDC[id]}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function slimCourse(c){return Object.assign({},c,{items:c.items.map(a=>{const sd=a.demo&&seedOf(a.demo);if(!sd)return a;const o=JSON.parse(JSON.stringify(a));
  o.others=(o.others||[]).map(x=>{const y=(sd.others||[]).find(z=>z.name===x.name);if(!y)return x;
    if(same(x.answers,y.answers)){delete x.answers;x._ra=1}if(x.doc&&y.doc&&x.doc.text===y.doc.text){delete x.doc.text;x._rd=1}return x});
  if(o.by)Object.entries(o.by).forEach(([k,m])=>{const y=sd.by&&sd.by[k];if(m&&m.doc&&y&&y.doc&&m.doc.text===y.doc.text){delete m.doc.text;m._rd=1}});
  if(o.grades&&sd.grades)Object.keys(o.grades).forEach(n=>{if(sd.grades[n]&&same(o.grades[n],sd.grades[n])){o.grades[n]={_rg:1}}});
  return o})})}
function fatCourse(c){c.items=c.items||[];c.items.forEach(a=>{const DO=(DEMO[a.demo]&&DEMO[a.demo].others)||[];(a.others||[]).forEach(x=>{const y=DO.find(z=>z.name===x.name);if(!y)return;if(!Array.isArray(x.answers)||!x.answers.length){x.answers=clone(y.answers||[]);delete x._ra}if(x.doc&&!x.doc.text&&y.doc&&y.doc.text){x.doc.text=y.doc.text;delete x._rd}});(a.others||[]).forEach(x=>{if(!x._ra&&!Array.isArray(x.answers))x.answers=[]});const sd=a.demo&&seedOf(a.demo);if(!sd)return;
  (a.others||[]).forEach(x=>{const y=(sd.others||[]).find(z=>z.name===x.name);if(!y)return;if(x._ra){x.answers=clone(y.answers||[]);delete x._ra}if(x._rd&&x.doc){x.doc.text=y.doc.text;delete x._rd}});
  if(a.by)Object.entries(a.by).forEach(([k,m])=>{const y=sd.by&&sd.by[k];if(m&&m._rd&&y&&y.doc){m.doc.text=y.doc.text;delete m._rd}});

  if(a.plan&&sd.plan&&sd.plan.brief&&!/\[과제 개요\]/.test(a.plan.brief||'')&&/\[과제 개요\]/.test(sd.plan.brief)){a.plan.brief=sd.plan.brief;syncBrief(a.plan)}
  if(a.xkey&&/2026-12-09/.test(a.xkey)&&!a.emptied){a.by={};a.emptied=1}
  if(a.demo==='netterm'&&a.dver!==3){(a.others||[]).forEach(x=>{const y=(sd.others||[]).find(z=>z.name===x.name);if(y)x.decl=clone(y.decl)});a.dver=3}
  if(a.grades)Object.keys(a.grades).forEach(n=>{if(a.grades[n]&&a.grades[n]._rg&&sd.grades&&sd.grades[n])a.grades[n]=clone(sd.grades[n])})});return c}
const slimMap=()=>{const m={};S.courses.forEach((c,i)=>{m[c.id]=JSON.stringify({c:slimCourse(c),order:i})});return m};
function applyDocs(docs){try{const list=docs.map(d=>{const v=JSON.parse(d.json);return {id:d.id,order:v.order,c:fatCourse(v.c),json:d.json,rev:d.rev||0}}).sort((a,b)=>a.order-b.order);
  if(!list.length)return;SHARED.last={};SHARED.rev={};list.forEach(x=>{SHARED.last[x.id]=x.json;SHARED.rev[x.id]=x.rev});
  const t=Math.max(...list.map(x=>x.rev));SHARED.at=t?new Date(t):SHARED.at;
  S.courses=tidyCourses(list.map(x=>x.c));attachAll();const fixed=S.courses.length!==list.length||S.courses.some((c,i)=>c.id!==list[i].id);if(fixed)setTimeout(()=>pushShared(),0);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
  const ed=document.activeElement;if(ed&&(ed.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(ed.tagName)))SHARED.pending=true;else render();shareUI()}catch(e){SHARED.err='받은 데이터를 읽지 못했습니다.';shareUI()}}
/* 바뀐 과목만 차례대로 올림 (한 문서에 한 번에 하나씩) */
function pushShared(){if(!SHARED.db||!SHARED.ready)return;clearTimeout(SHARED.timer);SHARED.timer=setTimeout(flush,1200)}
async function flush(force){if(SHARED.busy){SHARED.again=true;return}SHARED.busy=true;
  try{const m=slimMap(),col=SHARED.db.collection('courses');
    for(const [id,j] of Object.entries(m)){if(!force&&SHARED.last[id]===j)continue;if(j.length>250000){SHARED.err='과목 하나의 데이터가 너무 커서 공유하지 못했습니다.';continue}
      const rev=Date.now();await col.doc(id).set({json:j,rev,by:SHARED.cid});SHARED.last[id]=j;SHARED.rev[id]=rev;SHARED.at=new Date(rev);SHARED.err=''}
    for(const id of Object.keys(SHARED.last))if(!m[id]){await col.doc(id).delete();delete SHARED.last[id];delete SHARED.rev[id]}}
  catch(e){SHARED.err=e&&e.code==='invalid_argument'?'보기 전용: 이 화면의 변경은 공유되지 않습니다.':e&&e.code==='quota_exceeded'?'공유 저장 공간이 가득 찼습니다.':'공유 저장에 실패했습니다.'}
  SHARED.busy=false;shareUI();if(SHARED.again){SHARED.again=false;flush()}}
function shareUI(){const el=document.getElementById('shareSt');if(!el)return;const at=SHARED.at,pb=document.getElementById('sharePush');if(pb)pb.hidden=!(SHARED.db&&SHARED.ready);
  el.textContent=!SHARED.db?'이 브라우저에만 저장됨':SHARED.err?SHARED.err:!SHARED.ready?'공유 데이터 불러오는 중':at?`어디서 열어도 같음 · ${at.getMonth()+1}/${at.getDate()} ${String(at.getHours()).padStart(2,'0')}:${String(at.getMinutes()).padStart(2,'0')} 저장`:'공유 연결됨 · 바꾸면 저장됩니다'}
document.addEventListener('focusout',()=>{if(SHARED.pending){SHARED.pending=false;setTimeout(render,0)}});
(async()=>{let db=null;try{db=window.claude?await window.claude.use('db'):null}catch(e){db=null}SHARED.db=db;shareUI();if(!db)return;
  const col=db.collection('courses'),done=()=>{SHARED.ready=true;shareUI()};
  const t=setTimeout(()=>{if(!SHARED.ready){SHARED.last=slimMap();SHARED.err='공유 데이터를 불러오지 못했습니다. 이 브라우저에 저장합니다.';done()}},10000);
  try{const qs=await col.get();clearTimeout(t);const docs=qs.docs.filter(d=>d.exists).map(d=>Object.assign({id:d.id},d.data()));
    if(docs.length)applyDocs(docs);else SHARED.last=slimMap();done();
    col.onSnapshot(q=>{if(q.metadata&&q.metadata.hasPendingWrites)return;const ds=q.docs.filter(d=>d.exists).map(d=>Object.assign({id:d.id},d.data()));
      const changed=ds.some(d=>d.by!==SHARED.cid&&SHARED.last[d.id]!==d.json)||(ds.length&&Object.keys(SHARED.last).some(id=>!ds.find(d=>d.id===id))&&!SHARED.busy);
      if(changed&&!SHARED.busy)applyDocs(ds)},()=>{})}
  catch(e){clearTimeout(t);SHARED.last=slimMap();SHARED.err='공유 데이터를 불러오지 못했습니다. 이 브라우저에 저장합니다.';done()}})();
document.getElementById('sharePush').addEventListener('click',()=>openModal({title:'공유 데이터로 올리기',ok:'올리기',body:'<p>이 브라우저의 과목·과제·제출물·채점을 공유 데이터로 올립니다. 다른 곳에서 열면 이 화면과 같은 내용이 보입니다.</p><p class="note">공유 데이터에 있던 내용은 이 화면의 내용으로 바뀝니다.</p>',onOk:()=>{clearTimeout(SHARED.timer);flush(true).then(()=>toast(SHARED.err||'공유 데이터로 올렸습니다. 이제 어디서 열어도 같습니다.'))}}));
