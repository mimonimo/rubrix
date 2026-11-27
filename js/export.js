/* 상세 보고서 내려받기: 과제 전체(.html), 학생 한 명(.html), 점수표(.csv)
   artifact에서는 downloads 기능(확인 창)을 쓰고, 로컬에서는 브라우저 다운로드로 대신함 */
let downloadsNS=null;
async function saveFile(filename,data){
  if(downloadsNS){try{await downloadsNS.save({filename,data});toast(`${filename}을 내려받았습니다.`)}catch(e){toast(e&&e.code==='declined'?'내려받기를 취소했습니다.':`내려받지 못했습니다. (${(e&&e.message)||'오류'})`)}return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast(`${filename}을 내려받았습니다.`)}
  catch(e){toast('이 화면에서는 내려받기를 쓸 수 없습니다.')}}
const safeName=s=>String(s||'').replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,'_').slice(0,60);
const DOC_CSS=`body{font-family:"IBM Plex Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#18211c;max-width:980px;margin:40px auto;padding:0 24px;line-height:1.65;font-size:14px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:32px 0 10px;padding-bottom:6px;border-bottom:2px solid #18211c}h3{font-size:15px;margin:20px 0 6px}
.m{color:#5c6660;font-size:13px}table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border-bottom:1px solid #e1e4de;padding:6px 8px;text-align:left;vertical-align:top;font-size:13px}th{color:#5c6660;font-weight:500;border-bottom:1px solid #18211c}
.num{text-align:right}.k{display:flex;gap:0;border-top:1px solid #18211c;border-bottom:1px solid #e1e4de;margin:12px 0}.k div{flex:1;padding:10px 14px;border-left:1px solid #e1e4de}.k div:first-child{border-left:0}.k span{display:block;font-size:12px;color:#5c6660}.k b{font-size:24px}
.tag{display:inline-block;font-size:12px;border:1px solid #e1e4de;border-radius:5px;padding:0 6px;margin:1px 3px 1px 0}.ok{color:#1f6b4f}.mid{color:#946300}.bad{color:#b8322a}
blockquote{margin:4px 0;padding:4px 10px;background:#f7f8f5;border-radius:4px}mark{background:#ffe680}.stu{page-break-before:always}svg{max-width:100%;height:auto}
.legend{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:#5c6660}.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.chart .tk{font-size:11px;fill:#5c6660}.chart .ax{font-size:11.5px;fill:#5c6660}.chart .pl,.radar2 .rl{font-size:12px;fill:#18211c;font-weight:600}.chart .thr{stroke:#5c6660;stroke-dasharray:4 4}.radar2 .rv{font-size:12px;fill:#5c6660}
.ld{display:grid;grid-template-columns:120px 1fr;gap:10px;align-items:center;margin-bottom:6px}.ldbar{display:flex;height:18px;border-radius:3px;overflow:hidden;background:#eceee9}.ldbar i{color:#fff;font-style:normal;font-size:11px;display:flex;align-items:center;justify-content:center}
@media print{body{margin:0}h2{break-after:avoid}}`;
const stCls=s=>s==='위반'?'bad':s==='확인 필요'?'mid':'ok';
/* 학생 한 명 상세 (과제 보고서 안에도 그대로 들어감) */
function studentSection(r,first){const sub=r.sub,g=r.g,R=A.plan.rubric,sc=A.scores[sub.name]||[],rates=g&&g.aiRate||offlineRates(sub,r.sim),rv=reviewAll(sub,g&&g.aiRate,g&&g.ai);
  return `<section class="${first?'':'stu'}"><h2>${esc(sub.name)} ${r.done?'(확정)':g?'(채점 초안)':'(채점 전)'}</h2>
   <p class="m">${sub.doc?`${esc(sub.doc.name)} · ${sub.doc.pages}${sub.doc.kind==='pptx'?'장':'쪽'} · ${(sub.doc.text||'').length.toLocaleString()}자`:''}</p>
   <div class="k"><div><span>총점</span><b>${g?r.score:'-'}</b> / ${sumW(R)}</div><div><span>유사도</span><b>${r.sim.rate}%</b></div><div><span>AI 활용률(추정)</span><b>${r.ai??'-'}%</b></div><div><span>AI 규정</span><b class="${stCls(r.ai_st)}">${esc(r.ai_st)}</b></div></div>
   ${g?`${radar2(R.map(x=>x.name),[{vals:R.map((x,k)=>(+sc[k]||0)/(+x.weight||1)),color:'#18211c',label:sub.name}],300)}
   <h3>평가 요소별 채점</h3><table><thead><tr><th>평가 요소</th><th>수준</th><th class="num">점수</th><th>근거</th></tr></thead><tbody>${R.map((x,k)=>{const i=(g.items||[])[k]||{},v=+sc[k]||0;return `<tr><td><b>${esc(x.name)}</b></td><td>${LVL[lvOf(v,+x.weight||1)]}</td><td class="num">${v} / ${x.weight}</td><td>${i.evidence?`<blockquote>${esc(i.evidence)}</blockquote>`:''}${esc(i.reason||'')}</td></tr>`}).join('')}</tbody></table>`:'<p class="m">채점 초안이 없습니다.</p>'}
   <h3>장별 AI 사용 검토</h3><table><thead><tr><th>장 · 허용</th><th>학생이 밝힌 사용</th><th>AI가 확인한 활동</th><th class="num">AI 활용률</th><th>판정</th></tr></thead><tbody>${A.plan.items.map((it,k)=>{const d=declOf(sub,k),c=rv[k],rt=rateOf(rates,it,k);
     return `<tr><td>${esc(it.name)}<br><span class="m">${esc(it.ai.level)}</span></td><td>${d.used?esc(d.note||'설명 없음'):'사용 안 함'}</td><td>${c.acts.map(id=>`<span class="tag ${it.ai.acts.includes(id)?'ok':'bad'}">${esc(actLabel(id))}</span>`).join('')||'-'}</td><td class="num">${rt??'-'}%</td><td class="${stCls(c.status)}">${esc(c.status)}${c.issues.length?`<br><span class="m">${esc(c.issues.join(' / '))}</span>`:''}</td></tr>`}).join('')}</tbody></table>
   <h3>일치 문장</h3>${r.sim.matches.length?`<table><thead><tr><th>장</th><th>문장</th><th>출처</th><th class="num">일치</th></tr></thead><tbody>${r.sim.matches.map(m=>`<tr><td>${esc((A.plan.items[m.k]||{}).name||'')}</td><td><mark>${esc(m.text)}</mark></td><td>${esc(SRC_LABEL[m.src])}<br><span class="m">${esc(m.who)}</span></td><td class="num">${m.rate}%</td></tr>`).join('')}</tbody></table>`:'<p class="m">일치하는 문장이 없습니다.</p>'}
   ${g?`<h3>이해 확인 질문</h3><ol>${(g.questions||[]).map(q=>`<li>${esc(q)}</li>`).join('')}</ol><h3>코멘트</h3><p>${esc((A.fb||{})[sub.name]??g.overall??'')}</p>`:''}</section>`}
function docShell(title,body){return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${DOC_CSS}</style></head><body>${body}
 <p class="m" style="margin-top:40px;border-top:1px solid #e1e4de;padding-top:10px">Rubrix에서 ${new Date().toISOString().slice(0,10)}에 만든 보고서. AI 활용률과 문체 표시는 추정임.</p></body></html>`}
function exportReport(){const rows=rowsOf(),st=stats(rows),f=findA(A.id),H0=histOf(A);
  const body=`<h1>${esc(A.title)}</h1><p class="m">${esc(f.c.name)} · ${esc(f.c.term)} · 담당 ${esc((PROFS[f.c.prof||'A']||{}).name||'')} 교수 · 마감 ${esc((A.meta||{}).due||'미정')}</p>
   <h2>요약</h2><div class="k"><div><span>제출</span><b>${st.n}</b></div><div><span>평균 점수</span><b>${st.avg??'-'}</b>${H0?`<br><span class="m">${H0.term} ${H0.score}점</span>`:''}</div><div><span>평균 유사도</span><b>${st.sim}%</b></div><div><span>AI 규정 위반</span><b>${st.viol}</b></div></div>
   <h2>제출물 분포</h2>${scatterL(rows,H0)}<h2>평가 요소별 수준</h2>${levelDist(rows)}
   <h2>학생별 결과</h2><table><thead><tr><th>학생</th>${A.plan.rubric.map(r=>`<th class="num">${esc(r.name)}<br><span class="m">${r.weight}</span></th>`).join('')}<th class="num">총점</th><th class="num">유사도</th><th class="num">AI 활용률</th><th>AI 규정</th></tr></thead>
   <tbody>${rows.map(r=>`<tr><td><b>${esc(r.sub.name)}</b></td>${A.plan.rubric.map((_,k)=>`<td class="num">${r.g?esc((A.scores[r.sub.name]||[])[k]??'-'):'-'}</td>`).join('')}<td class="num"><b>${r.score??'-'}</b></td><td class="num">${r.sim.rate}%</td><td class="num">${r.ai??'-'}%</td><td class="${stCls(r.ai_st)}">${esc(r.ai_st)}</td></tr>`).join('')}</tbody></table>
   <h2>학생별 상세</h2>${rows.map((r,i)=>studentSection(r,i===0)).join('')}<h2>검사 기준</h2>${CRITERIA}`;
  saveFile(`Rubrix_결과지_${safeName(A.title)}.html`,docShell(A.title+' 결과지',body))}
function exportStudent(name){const r=rowsOf().find(x=>x.sub.name===name);if(!r)return;saveFile(`Rubrix_${safeName(A.title)}_${safeName(name)}.html`,docShell(`${A.title} · ${name}`,`<h1>${esc(A.title)}</h1><p class="m">${esc(findA(A.id).c.name)} · 학생 상세 보고서</p>`+studentSection(r,true)+`<h2>검사 기준</h2>${CRITERIA}`))}
function exportCsv(){const rs=A.plan.rubric,rows=[['학생','보고서',...rs.map(r=>`${r.name}(${r.weight})`),'총점','유사도(%)','AI 활용률(%)','AI 규정','상태']];
  rowsOf().forEach(r=>rows.push([r.sub.name,(r.sub.doc||{}).name||'',...rs.map((_,k)=>r.g?((A.scores[r.sub.name]||[])[k]??''):''),r.score??'',r.sim.rate,r.ai??'',r.ai_st,r.done?'확정':r.g?'초안':'평가 전']));
  saveFile(`Rubrix_점수표_${safeName(A.title)}.csv`,'﻿'+rows.map(x=>x.map(v=>/[",\n]/.test(String(v))?`"${String(v).replace(/"/g,'""')}"`:v).join(',')).join('\n'))}
/* 보고서 양식(.docx): 표지 정보 + 장 제목(제목 1 스타일) + 장별 작성 안내. 이 파일로 쓰면 장이 항상 맞게 나뉨 */
/* 문단 XML 배열로 DOCX 파일(Blob)을 만듦: 과제 양식, 강의 자료가 함께 씀 */
const docxP=(t,st,col)=>`<w:p>${st?`<w:pPr><w:pStyle w:val="${st}"/></w:pPr>`:''}<w:r>${col?`<w:rPr><w:color w:val="${col}"/></w:rPr>`:''}<w:t xml:space="preserve">${esc(String(t||''))}</w:t></w:r></w:p>`;
async function docxBlob(body){await loadJs(CDN.jszip,()=>window.JSZip);
  const z=new JSZip();
  z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
  z.file('word/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Malgun Gothic" w:eastAsia="Malgun Gothic" w:hAnsi="Malgun Gothic"/><w:sz w:val="21"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:pPr><w:spacing w:after="200"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="320" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style></w:styles>');
  z.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1300" w:bottom="1440" w:left="1300" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return z.generateAsync({type:'blob'})}
async function exportTemplate(){await loadJs(CDN.jszip,()=>window.JSZip);const x=s=>esc(String(s||''));
  const P=(t,st,col)=>`<w:p>${st?`<w:pPr><w:pStyle w:val="${st}"/></w:pPr>`:''}<w:r>${col?`<w:rPr><w:color w:val="${col}"/></w:rPr>`:''}<w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
  const f=findA(A.id),body=[P(A.title,'Title'),P(`과목: ${f.c.name}`),P(`학번/이름: `),P('')];
  A.plan.items.forEach((it,k)=>{body.push(P(`${k+1}. ${it.name}`,'Heading1'),P(`[작성 안내] ${it.desc||''} (${it.format||''}) · AI ${it.ai.level}${it.ai.rule?': '+it.ai.rule:''}`,null,'7A847E'));(it.guide||[]).forEach(g=>body.push(P(`- ${g}`,null,'7A847E')));body.push(P('여기에 작성하세요.'),P(''))});
  saveFile(`${safeName(A.title)}_보고서양식.docx`,await docxBlob(body))}
