/* 보고서 파일 읽기: DOCX(mammoth), PDF(pdf.js), PPTX(JSZip), TXT/MD
   readDoc(file) -> {name, kind, size, text, pages}
   splitDoc(text, items) -> {parts:[항목별 본문], found:[찾았는지], extra:{요약, 부록}} : 교수가 정한 제출 항목 이름을 제목으로 찾아 나눔 */
const CDN={mammoth:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js',jszip:'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  pdf:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',pdfw:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'};
const loadJs=(src,ok)=>ok()?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('문서 읽기 도구를 불러오지 못했습니다.'));document.head.appendChild(s)});
const DOC_KIND=f=>/\.docx$/i.test(f.name)?'docx':/\.pdf$/i.test(f.name)?'pdf':/\.pptx$/i.test(f.name)?'pptx':/\.(txt|md)$/i.test(f.name)?'txt':/\.hwpx?$/i.test(f.name)?'hwp':'';
/* DOCX 본문: 문단은 빈 줄로, 표는 행마다 한 줄(칸은 탭)으로 */
function docxText(html){const d=new DOMParser().parseFromString(`<div>${html}</div>`,'text/html').body.firstChild,out=[];
  const cell=n=>[...n.querySelectorAll('p')].map(p=>p.textContent.trim()).filter(Boolean).join(' ')||n.textContent.trim();
  [...d.children].forEach(n=>{if(n.tagName==='TABLE'){[...n.querySelectorAll('tr')].forEach(tr=>out.push([...tr.children].map(cell).join('\t')));out.push('')}
    else if(/^(UL|OL)$/.test(n.tagName))[...n.children].forEach(li=>out.push(li.textContent.trim(),''));
    else out.push(n.textContent.trim(),'')});
  return out.join('\n').replace(/\n{3,}/g,'\n\n').trim()}
async function readDoc(file){const kind=DOC_KIND(file),buf=await file.arrayBuffer();let text='',pages=0;
  if(kind==='docx'){await loadJs(CDN.mammoth,()=>window.mammoth);text=docxText((await mammoth.convertToHtml({arrayBuffer:buf})).value);pages=Math.max(1,Math.round(text.length/1600))}
  else if(kind==='pdf'){await loadJs(CDN.pdf,()=>window.pdfjsLib);pdfjsLib.GlobalWorkerOptions.workerSrc=CDN.pdfw;
    const pdf=await pdfjsLib.getDocument({data:buf}).promise;pages=pdf.numPages;
    for(let i=1;i<=Math.min(pages,60);i++){const c=await (await pdf.getPage(i)).getTextContent();text+=c.items.map(x=>x.str+(x.hasEOL?'\n':'')).join('')+'\n'}}
  else if(kind==='pptx'){await loadJs(CDN.jszip,()=>window.JSZip);const z=await JSZip.loadAsync(buf);
    const names=Object.keys(z.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>(+a.match(/\d+/g).pop())-(+b.match(/\d+/g).pop()));pages=names.length;
    for(const n of names){const x=await z.file(n).async('string');const paras=x.split(/<\/a:p>/).map(p=>(p.match(/<a:t>([^<]*)<\/a:t>/g)||[]).map(t=>t.replace(/<\/?a:t>/g,'')).join('')).filter(Boolean);
      text+=paras.map(unxml).join('\n')+'\n\n'}}
  else if(kind==='txt'){text=new TextDecoder().decode(buf);pages=Math.max(1,Math.round(text.length/1600))}
  else if(kind==='hwp')throw new Error('HWP 파일은 아직 읽을 수 없습니다. 한글에서 PDF나 DOCX로 저장해 올려 주세요.');
  else throw new Error('DOCX, PDF, PPTX 파일을 올려 주세요.');
  text=text.replace(/\r/g,'').replace(/\n{3,}/g,'\n\n').trim();
  if(!text)throw new Error('문서에서 글자를 읽지 못했습니다. 스캔한 이미지 PDF는 읽을 수 없습니다.');
  return {name:file.name,kind,size:file.size,text,pages}}
const unxml=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
/* 제목 줄 찾기: 줄이 짧고, 항목 이름(번호·기호 제외)을 담고 있으면 그 항목의 시작으로 봄 */
const headKey=s=>String(s||'').replace(/^[#\s\d.)·\-ⅠⅡⅢⅣⅤ]+/,'').replace(/[\s:：·.,()\-]/g,'').toLowerCase();
/* 제목처럼 보이는 줄: 번호가 붙었거나, 짧고 문장으로 끝나지 않으며 뒤에 본문이 이어짐 */
const NUMHEAD=/^\s*(#{1,3}\s*)?(제\s*\d+\s*장|\[\d+\]|\(\d+\)|\d+(\.\d+)*\s*[.)]?\s|[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+\s*[.)]?|[가-하]\s*[.)])/;
const headLike=(lines,i)=>{const t=lines[i].trim();if(lines[i].includes('\t'))return false;if(t.length<2||t.length>50||/[.。!?]$|[다요]\.?$/.test(t)&&!NUMHEAD.test(t))return false;if(/^\d+(\.\d+){1,}\s/.test(t))return false;
  if(NUMHEAD.test(t))return true;const nx=(lines[i+1]||'').trim();return nx.length>t.length*1.5&&t.length<=30&&!/[,，]$/.test(t)};
const big=s=>{const n=headKey(s).replace(/[^가-힣a-z0-9]/g,''),g=new Set();for(let i=0;i<n.length-1;i++)g.add(n.slice(i,i+2));return g};
const dice=(a,b)=>{const A_=big(a),B_=big(b);if(!A_.size||!B_.size)return 0;let c=0;A_.forEach(x=>{if(B_.has(x))c++});return 2*c/(A_.size+B_.size)};
const headLines=text=>{const L=String(text||'').split('\n');return L.map((t,i)=>({i,t:t.trim()})).filter(x=>x.t&&headLike(L,x.i))};
/* hint: AI가 정해 주거나 학생이 고른 {장 번호: 줄 번호} */
function splitDoc(text,items,hint){const lines=String(text||'').split('\n'),keys=items.map(it=>headKey(stripNum(it.name))),cands=[];
  const special=[['요약',/^(요약|개요|초록|summary|abstract)$/i],['부록',/^(부록|appendix|ai사용내역|참고자료)/i]];
  lines.forEach((L,i)=>{const t=L.trim();if(!t||t.length>60||L.includes('\t'))return;const h=headKey(t);if(!h)return;
    const k=keys.findIndex(key=>key&&(h===key||h.startsWith(key)||(key.length>=4&&h.includes(key))||(h.replace(/^\d+/,'').length>=4&&key.startsWith(h.replace(/^\d+/,'')))));
    if(k>=0){cands.push({i,k});return}
    const sp=special.find(([,re])=>re.test(h.replace(/^\d+/,'').replace(/^제\d+장/,'')));if(sp)cands.push({i,k:sp[0],sp:true})});
  const gap=c=>{const nx=cands.find(d=>d.i>c.i);return (nx?nx.i:lines.length)-c.i};
  const marks=[];[...new Set(cands.map(c=>c.k))].forEach(k=>{const cs=cands.filter(c=>c.k===k);marks.push(cs.reduce((a,b)=>gap(b)>gap(a)?b:a))});
  const fuzzy={};
  /* 못 찾은 장: AI 힌트 → 비슷한 제목 → 남은 제목 줄을 순서대로 */
  if(hint)Object.entries(hint).forEach(([k,v])=>{k=+k;const i=+v;if(!(i>=0)||lines[i]==null)return;const o=marks.findIndex(m=>m.k===k);if(o>=0)marks.splice(o,1);if(!marks.some(m=>m.i===i)){marks.push({i,k});fuzzy[k]=(hint.by||{})[k]||'ai'}});
  const used=new Set(marks.map(m=>m.i)),heads=lines.map((_,i)=>i).filter(i=>!used.has(i)&&lines[i].trim()&&headLike(lines,i));
  items.forEach((it,k)=>{if(marks.some(m=>m.k===k))return;let best=-1,sc=0;heads.forEach(i=>{if(used.has(i))return;const d=dice(lines[i],stripNum(it.name));if(d>sc){sc=d;best=i}});
    if(best>=0&&sc>=.34){marks.push({i:best,k});used.add(best);fuzzy[k]='similar'}});
  const miss=items.map((_,k)=>k).filter(k=>!marks.some(m=>m.k===k));
  if(miss.length){const rest=heads.filter(i=>!used.has(i));miss.forEach(k=>{const lo=Math.max(-1,...marks.filter(m=>typeof m.k==='number'&&m.k<k).map(m=>m.i)),hi=Math.min(lines.length,...marks.filter(m=>typeof m.k==='number'&&m.k>k).map(m=>m.i));
    const i=rest.find(x=>x>lo&&x<hi&&!used.has(x));if(i!=null){marks.push({i,k});used.add(i);fuzzy[k]='order'}})}
  marks.sort((a,b)=>a.i-b.i);
  const parts=items.map(()=>''),extra={};
  marks.forEach((m,j)=>{const body=lines.slice(m.i+1,j+1<marks.length?marks[j+1].i:lines.length).join('\n').trim();if(typeof m.k==='number')parts[m.k]=body;else extra[m.k]=body});
  const head=lines.slice(0,marks.length?marks[0].i:lines.length).join('\n').trim();
  return {parts,found:items.map((_,k)=>marks.some(m=>m.k===k)),fuzzy,extra,head}}
const fmtSize=n=>n>=1048576?(n/1048576).toFixed(1)+'MB':Math.max(1,Math.round(n/1024))+'KB';

/* 원본 파일 보기: 올린 파일(BLOBS) 또는 함께 게시한 시연 파일(doc.url)을 원래 모양에 가깝게 그림 */
const BLOBS={};
async function docBytes(d){const b=BLOBS[d.name];if(b)return await b.arrayBuffer();if(d.real)throw new Error('실제 제출물을 가명 처리한 시연 자료라, 이름이 들어 있는 원본 PDF는 넣지 않았습니다. 분석 표시에서 본문을 볼 수 있습니다.');for(const u of [d.url,d.local].filter(Boolean)){try{const r=await fetch(u);if(r.ok)return await r.arrayBuffer()}catch(e){}}if(d.url||d.local)throw new Error('원본 파일을 불러오지 못했습니다.');throw new Error('이 제출물은 원본 파일이 없는 시연 데이터입니다. 분석 표시로 확인해 주세요.')}
async function renderOriginal(d,box){box.innerHTML=`<p class="note">${spin('원본 파일을 여는 중')}</p>`;
  try{const buf=await docBytes(d);
    if(d.kind==='pdf'){await loadJs(CDN.pdf,()=>window.pdfjsLib);pdfjsLib.GlobalWorkerOptions.workerSrc=CDN.pdfw;const pdf=await pdfjsLib.getDocument({data:buf}).promise;box.innerHTML='';
      for(let i=1;i<=Math.min(pdf.numPages,20);i++){const pg=await pdf.getPage(i),cs=getComputedStyle(box),w=Math.floor(box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))||640,v0=pg.getViewport({scale:1}),sc=w/v0.width,v=pg.getViewport({scale:sc*(window.devicePixelRatio||1)});
        const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;cv.style.width=w+'px';cv.className='pdfpage';box.appendChild(cv);await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise}}
    else if(d.kind==='docx'){await loadJs(CDN.mammoth,()=>window.mammoth);const r=await mammoth.convertToHtml({arrayBuffer:buf});box.innerHTML=`<div class="docx">${r.value.replace(/<(script|style|iframe)[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/ on\w+="[^"]*"/gi,'')}</div>`}
    else if(d.kind==='pptx'){await loadJs(CDN.jszip,()=>window.JSZip);const z=await JSZip.loadAsync(buf);const names=Object.keys(z.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>(+a.match(/\d+/g).pop())-(+b.match(/\d+/g).pop()));let h='';
      for(const n of names){const x=await z.file(n).async('string');const paras=x.split(/<\/a:p>/).map(p=>(p.match(/<a:t>([^<]*)<\/a:t>/g)||[]).map(t=>t.replace(/<\/?a:t>/g,'')).join('')).filter(Boolean).map(unxml);
        h+=`<section class="slide"><span class="sno">${names.indexOf(n)+1}</span><h4>${esc(paras[0]||'')}</h4>${paras.length>1?`<ul>${paras.slice(1).map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}</section>`}
      box.innerHTML=h}
    else box.innerHTML=`<pre class="logtxt" style="max-height:none">${esc(d.text||'')}</pre>`}
  catch(e){box.innerHTML=`<p class="note">${esc(e.message||'원본 파일을 열지 못했습니다.')}</p>`}}
