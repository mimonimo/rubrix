/* 평가 결과지: 과제 전체 보고서(교수)와 개인 결과지(학생). 화면에서 보고 '요약 복사'로 텍스트를 가져감 */
const tot=sub=>(A.scores[sub.name]||[]).reduce((a,b)=>a+(+b||0),0);
const med=v=>{if(!v.length)return null;const s=v.slice().sort((a,b)=>a-b),m=s.length>>1;return s.length%2?s[m]:Math.round((s[m-1]+s[m])/2)};
function rowsOf(){return subs().map(sub=>{const g=A.grades[sub.name],sim=simOf(sub),rates=g&&g.aiRate,rv=reviewAll(sub,rates,g&&g.ai),done=!!(A.done&&A.done[sub.name]);
  const flags=[];rv.forEach((r,k)=>{if(r.status!=='준수')flags.push(`${A.plan.items[k].name}: ${r.issues[0]||r.status}`)});
  if(sim.rate>=30)flags.push(`유사도 ${sim.rate}% (${Object.entries(sim.by).filter(([,v])=>v).map(([k,v])=>`${SRC_LABEL[k]} ${v}%`).join(', ')})`);
  return {sub,g,done,score:g?tot(sub):null,sim,ai:rates?aiAll(rates,sub):null,ai_st:reviewStatus(rv),flags}})}
function stats(rows){const sc=rows.filter(r=>r.done).map(r=>r.score),R=A.plan.rubric;
  const el=R.map((r,k)=>{const v=rows.filter(x=>x.g).map(x=>(+(A.scores[x.sub.name]||[])[k]||0)/(+r.weight||1));return {name:r.name,weight:r.weight,avg:v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*100):null}});
  return {n:rows.length,done:sc.length,avg:sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length):null,max:sc.length?Math.max(...sc):null,min:sc.length?Math.min(...sc):null,med:med(sc),
    sim:rows.length?Math.round(rows.reduce((a,r)=>a+r.sim.rate,0)/rows.length):0,viol:rows.filter(r=>r.ai_st==='위반').length,chk:rows.filter(r=>r.ai_st==='확인 필요').length,el}}
/* 점수 점 그래프: 겹치는 점은 위로 쌓음 */
function dotStrip(rows){const W=640,H=120,L=24,R=24,x=v=>L+(W-L-R)*v/100,pts=rows.filter(r=>r.score!=null).map(r=>({r,v:r.score})).sort((a,b)=>a.v-b.v),lv=[];
  pts.forEach(p=>{let l=0;while(lv.some(q=>q.l===l&&Math.abs(x(q.v)-x(p.v))<18))l++;p.l=l;lv.push(p)});
  const avg=pts.length?pts.reduce((a,p)=>a+p.v,0)/pts.length:null;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="점수 분포">
   ${[0,20,40,60,80,100].map(v=>`<line x1="${x(v)}" x2="${x(v)}" y1="14" y2="${H-26}" stroke="var(--rule)"/><text x="${x(v)}" y="${H-8}" text-anchor="middle" class="tk">${v}</text>`).join('')}
   ${avg!=null?`<line x1="${x(avg)}" x2="${x(avg)}" y1="8" y2="${H-26}" stroke="var(--ink)" stroke-dasharray="3 3"/><text x="${x(avg)+4}" y="14" class="tk">평균 ${Math.round(avg)}</text>`:''}
   ${pts.map(p=>`<circle cx="${x(p.v)}" cy="${H-36-p.l*18}" r="7" fill="${p.r.done?'var(--teal)':'var(--bg)'}" stroke="var(--teal)" stroke-width="2"><title>${esc(p.r.sub.name)} ${p.v}점${p.r.done?'':' (초안)'}</title></circle>`).join('')}</svg>`}
function profReport(){
  if(!A.published)return empty('출제한 과제만 결과지를 볼 수 있습니다.');
  const H0=histOf(A),dl=(v,h,u)=>v==null||!H0?'':`<em class="dlt ${v-h>0?'up':v-h<0?'dn':''}">${H0.term} ${h}${u} 대비 ${v-h>0?'+':''}${v-h}${u}</em>`;
  const rows=rowsOf(),st=stats(rows),f=findA(A.id),M_=A.meta||{},R=A.plan.rubric,weak=st.el.filter(e=>e.avg!=null).sort((a,b)=>a.avg-b.avg)[0];
  const flagged=rows.filter(r=>r.flags.length);
  return `<div class="hrow" style="align-items:center"><span class="note">상세 보고서에는 학생별 채점 근거, 장별 AI 사용 검토, 일치 문장이 모두 들어 있습니다.</span><div class="row" style="margin:0"><button class="btn text" data-act="copyReport">요약 복사</button><button class="btn ghost" data-act="dlCsv">점수표 내려받기 (CSV)</button><button class="btn" data-act="dlReport">상세 보고서 내려받기</button></div></div>
  <article class="sheet">
   <header class="sheet-h"><div><p class="sheet-k">과제 평가 결과지</p><h1>${esc(A.title)}</h1><p class="note">${esc(f.c.name)} · ${esc(f.c.term)}${f.c.major?` · ${esc(f.c.major)}`:''} · 마감 ${esc(M_.due||'미정')}</p></div>
    <dl class="sheet-meta"><dt>제출</dt><dd>${st.n}건</dd><dt>확정</dt><dd>${st.done}건</dd><dt>작성일</dt><dd>${new Date().toISOString().slice(0,10)}</dd></dl></header>
   <section><h2>요약</h2><div class="kpis">
    <div><span>평균 점수</span><b>${st.avg??'-'}</b><small>중앙값 ${st.med??'-'} · 최고 ${st.max??'-'} · 최저 ${st.min??'-'}</small>${dl(st.avg,H0&&H0.score,'점')}</div>
    <div><span>평균 유사도</span><b>${st.sim}%</b><small>30% 이상 ${rows.filter(r=>r.sim.rate>=30).length}명</small>${dl(st.sim,H0&&H0.sim,'%')}</div>
    <div><span>AI 규정 위반</span><b style="color:${st.viol?'var(--red)':'inherit'}">${st.viol}</b><small>확인 필요 ${st.chk}명</small></div>
    <div><span>가장 약한 평가 요소</span><b class="kw">${weak?esc(weak.name):'-'}</b><small>${weak?`평균 달성률 ${weak.avg}%`:'확정된 점수가 없습니다'}</small></div></div></section>
   <section class="two"><div><h2>제출물 분포</h2>${scatterL(rows,histOf(A))}</div><div><h2>평가 요소별 수준 <span class="note" style="font-weight:400">초안 포함</span></h2>${levelDist(rows)}</div></section>
   <section class="two"><div><h2>학생별 점수 구성 <span class="note" style="font-weight:400">총점 순</span></h2>${scoreStack(rows,histOf(A))}</div>
    <div><h2>평가 요소별 평균 달성률 <span class="note" style="font-weight:400">초안 포함</span></h2>${st.el.map(e=>`<div class="sb"><span>${esc(e.name)}</span><div class="bar"><i style="width:${e.avg||0}%;background:${e.avg==null?'var(--rule)':e.avg>=80?'var(--teal)':e.avg>=60?'var(--amber)':'var(--red)'}"></i></div><b>${e.avg??'-'}${e.avg==null?'':'%'}</b></div>`).join('')}</div></section>
   <section><h2>학생별 결과</h2><div class="scroll"><table class="rtab"><thead><tr><th>학생</th>${R.map(r=>`<th class="num">${esc(r.name)}<br><small>${r.weight}</small></th>`).join('')}<th class="num">총점</th><th class="num">유사도</th><th class="num">AI 활용률</th><th>AI 규정</th><th>상태</th></tr></thead>
    <tbody>${rows.map(r=>`<tr><td><b>${esc(r.sub.name)}</b></td>${R.map((_,k)=>`<td class="num">${r.g?esc((A.scores[r.sub.name]||[])[k]??'-'):'-'}</td>`).join('')}<td class="num"><b>${r.score??'-'}</b></td><td class="num" style="color:${r.sim.rate>=30?'var(--red)':'inherit'}">${r.sim.rate}%</td><td class="num">${r.ai==null?'-':r.ai+'%'}</td><td>${chip(r.ai_st)}</td><td>${r.done?chip('확정'):r.g?chip('초안'):'<span class="note">평가 전</span>'}</td></tr>`).join('')}</tbody></table></div></section>
   <section><h2>확인이 필요한 제출물 <span class="note" style="font-weight:400">${flagged.length}명</span></h2>${flagged.length?(()=>{
     const RX=/^(.+?): 대화 기록 없이 AI 활용률 추정치가 (\d+)%임$/,mis=[],etc=[];
     flagged.forEach(r=>{const m=r.flags.map(f=>f.match(RX)).filter(Boolean),o=r.flags.filter(f=>!RX.test(f));if(m.length)mis.push({n:r.sub.name,cls:r.sub.cls,m});if(o.length)etc.push({n:r.sub.name,o})});
     return `${mis.length?`<p class="note" style="margin:0 0 8px">대화 기록 없이 AI 활용률 추정치가 높은 장 · ${mis.length}명</p><div class="fgrid">${mis.map(x=>`<button class="frow flink" data-act="openSub" data-n="${esc(x.n)}" data-t="ai" title="${esc(x.n)} 제출물 열기"><b>${esc(x.n)}</b><span class="ftags">${x.m.map(m=>`<span class="ftag">${esc(m[1])} <em>${m[2]}%</em></span>`).join('')}</span><span class="fgo">제출물 보기</span></button>`).join('')}</div>`:''}
      ${etc.length?`<p class="note" style="margin:14px 0 8px">그 밖에 확인할 점</p><div class="fgrid">${etc.map(x=>`<button class="frow flink" data-act="openSub" data-n="${esc(x.n)}" data-t="${x.o.some(f=>/유사/.test(f))?'doc':'ai'}" title="${esc(x.n)} 제출물 열기"><b>${esc(x.n)}</b><span class="ftags">${x.o.map(f=>`<span class="ftag">${esc(f)}</span>`).join('')}</span><span class="fgo">제출물 보기</span></button>`).join('')}</div>`:''}`})():'<p class="note">규정 위반이나 높은 유사도가 없습니다.</p>'}</section>
   <section><h2>수업에 반영할 점</h2><ul class="guide">${weak?`<li>${esc(weak.name)} 평균 달성률이 ${weak.avg}%로 가장 낮음. 다음 과제 안내에서 "${esc((R.find(r=>r.name===weak.name)||{}).high||'')}" 수준의 예시를 보여 줄 것.</li>`:''}
    ${st.viol?`<li>AI 규정 위반 ${st.viol}명. 허용 활동과 대화 기록 제출 방법을 수업에서 다시 안내할 것.</li>`:''}${rows.filter(r=>r.sim.by&&r.sim.by.ailog).length?`<li>AI 답변을 본문에 그대로 옮긴 제출물이 ${rows.filter(r=>r.sim.by.ailog).length}건 있음. 해당 항목의 이해 확인 질문으로 면담할 것.</li>`:''}<li>AI 활용률과 문체 표시는 추정치임.</li></ul></section>
  </article>`}
function reportText(){const rows=rowsOf(),st=stats(rows),R=A.plan.rubric,f=findA(A.id);
  return [`[과제 평가 결과지] ${A.title}`,`${f.c.name} · ${f.c.term} · 마감 ${(A.meta||{}).due||'미정'}`,'',
   `제출 ${st.n}건, 확정 ${st.done}건`,`평균 ${st.avg??'-'}점 (중앙값 ${st.med??'-'}, 최고 ${st.max??'-'}, 최저 ${st.min??'-'})`,`평균 유사도 ${st.sim}%, AI 규정 위반 ${st.viol}명, 확인 필요 ${st.chk}명`,'',
   '[평가 요소별 평균 달성률]',...st.el.map(e=>`- ${e.name}(${e.weight}점): ${e.avg??'-'}${e.avg==null?'':'%'}`),'',
   '[학생별]',...rows.map(r=>`- ${r.sub.name}: ${r.score??'-'}점 (${R.map((x,k)=>`${x.name} ${r.g?((A.scores[r.sub.name]||[])[k]??'-'):'-'}`).join(', ')}) / 유사도 ${r.sim.rate}% / AI 활용률 ${r.ai??'-'}% / AI 규정 ${r.ai_st} / ${r.done?'확정':r.g?'초안':'평가 전'}`),'',
   '[확인 필요]',...(rows.filter(r=>r.flags.length).map(r=>`- ${r.sub.name}: ${r.flags.join(' / ')}`)),'','* AI 활용률과 문체 표시는 추정치'].join('\n')}
/* 학생 개인 결과지 텍스트 */
function myResultText(){const g=A.grades[ME],sc=A.scores[ME]||[],R=A.plan.rubric,sim=simOf({name:ME,answers:A.answers,decl:A.decl});
  return [`[개인 결과지] ${A.title} · ${ME}`,`총점 ${sc.reduce((a,b)=>a+(+b||0),0)} / ${sumW(R)}`,...R.map((r,k)=>`- ${r.name}: ${sc[k]??'-'} / ${r.weight} (${(g.items[k]||{}).reason||''})`),'',
   `교수 코멘트: ${(A.fb||{})[ME]||g.overall}`,'',`유사도 ${sim.rate}% / AI 활용률(추정) ${g.aiRate?aiAll(g.aiRate,{answers:A.answers,att:A.att||{}}):'-'}%`].join('\n')}
function copyText(txt,done){navigator.clipboard.writeText(txt).then(()=>toast(done),()=>{openModal({title:'요약 복사',ok:'닫기',body:`<p class="note">아래 내용을 직접 선택해 복사하세요.</p><textarea style="min-height:260px;font-size:13px" readonly>${esc(txt)}</textarea>`,onOk:()=>{}});const c=modal.querySelector('.mfoot .btn.ghost');if(c)c.remove()})}

/* 제출물 분포: 유사도 × AI 활용률. 가로축은 데이터에 맞춰 늘리고, 기준선은 점선. 이름표가 겹치면 아래로 비킴 */
const niceTicks=m=>{const st=[1,2,5,10,20,25,50].find(v=>m/v<=5)||25,out=[];for(let v=0;v<=m+1e-9;v+=st)out.push(v);return out};
function scatterL(rows,H0){const hp=H0?H0.pts:[],q95=(v)=>{const s=v.slice().sort((a,b)=>a-b);return s[Math.floor(s.length*.95)]||0},mS=Math.max(0,...rows.map(r=>r.sim.rate),q95(hp.map(p=>p.sim))),mA=Math.max(0,...rows.map(r=>r.ai||0),q95(hp.map(p=>p.ai))),nice=(v,st,min)=>Math.max(min,Math.ceil(v*1.25/st)*st),xm=Math.min(100,nice(mS,5,10)),ym=Math.min(100,nice(mA,10,40)),W=560,H=320,L=44,B=40,T=16,R=110,x=v=>L+(W-L-R)*Math.min(xm,v)/xm,y=v=>H-B-(H-B-T)*Math.min(ym,v)/ym;
  const pts=rows.map(r=>({n:r.sub.name,v:`${r.sim.rate}% · ${r.ai||0}%`,sx:x(r.sim.rate),sy:y(r.ai||0),c:r.ai_st==='위반'?'var(--red)':r.ai_st==='확인 필요'?'var(--amber)':'var(--ink)'}));
  pts.forEach(p=>{p.ox=p.sx;p.oy=p.sy});const seen=[];pts.forEach(p=>{const g=seen.find(c=>Math.hypot(c.x-p.ox,c.y-p.oy)<14);if(g){g.m.push(p)}else seen.push({x:p.ox,y:p.oy,m:[p]})});
  seen.forEach(c=>{if(c.m.length<2)return;c.m.forEach((p,i)=>{const t=-Math.PI/2+i*2*Math.PI/c.m.length;p.sx=c.x+Math.cos(t)*12;p.sy=c.y+Math.sin(t)*12})});
  /* 이름표: 점 바로 옆(오른쪽·왼쪽·위·아래) 빈 곳에만. 자리가 없으면 생략하고 마우스를 올리면 보임 */
  const boxes=pts.map(p=>({x1:p.sx-6,y1:p.sy-6,x2:p.sx+6,y2:p.sy+6})),hit=(b)=>boxes.some(o=>b.x1<o.x2&&b.x2>o.x1&&b.y1<o.y2&&b.y2>o.y1)||b.x1<L||b.x2>W-4||b.y1<T-4||b.y2>H-B;
  const pri=p=>p.c==='var(--red)'?0:p.c==='var(--amber)'?1:2;
  pts.slice().sort((a,b)=>pri(a)-pri(b)||a.sy-b.sy).forEach(p=>{const w=p.n.length*12+2,h=13;
    const cand=[[p.sx+9,p.sy+4,'start'],[p.sx-9,p.sy+4,'end'],[p.sx-w/2,p.sy-10,'start'],[p.sx-w/2,p.sy+18,'start']];
    for(const [lx,ly,an] of cand){const x1=an==='end'?lx-w:lx,b={x1,y1:ly-h+2,x2:x1+w,y2:ly+2};if(!hit(b)){boxes.push(b);p.lx=lx;p.ly=ly;p.an=an;break}}});
  const ticks=niceTicks(xm);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="제출물 분포: 유사도와 AI 활용률">
   ${niceTicks(ym).map(v=>`<line x1="${L}" x2="${x(xm)}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="tk">${v}</text>`).join('')}
   ${ticks.map(v=>`<text x="${x(v)}" y="${H-B+16}" text-anchor="middle" class="tk">${v}</text>`).join('')}
   ${xm>30?`<line x1="${x(30)}" x2="${x(30)}" y1="${T}" y2="${H-B}" class="thr"/><text x="${x(30)+4}" y="${T+10}" class="tk">유사도 30%</text>`:''}
   ${ym>60?`<line x1="${L}" x2="${x(xm)}" y1="${y(60)}" y2="${y(60)}" class="thr"/><text x="${x(xm)-2}" y="${y(60)-5}" text-anchor="end" class="tk">AI 활용률 60%</text>`:''}
   <text x="${(L+x(xm))/2}" y="${H-6}" text-anchor="middle" class="ax">유사도 (%)</text><text x="12" y="${(T+H-B)/2}" text-anchor="middle" class="ax" transform="rotate(-90 12 ${(T+H-B)/2})">AI 활용률 추정 (%)</text>
   ${hp.map(p=>`<circle cx="${x(p.sim)}" cy="${y(p.ai)}" r="3.5" fill="#a6aea9" opacity=".45"/>`).join('')}
   ${pts.map(p=>`<g>${p.sx!==p.ox||p.sy!==p.oy?`<line x1="${p.ox}" y1="${p.oy}" x2="${p.sx}" y2="${p.sy}" stroke="var(--mute)" stroke-width=".8"/><circle cx="${p.ox}" cy="${p.oy}" r="2" fill="var(--mute)"/>`:''}<circle cx="${p.sx}" cy="${p.sy}" r="6" fill="${p.c}" stroke="var(--bg)" stroke-width="2"><title>${esc(p.n)} ${p.v}</title></circle>${p.lx!=null?`<text x="${p.lx}" y="${p.ly}" class="pl" text-anchor="${p.an}">${esc(p.n)}</text>`:''}</g>`).join('')}</svg>
   <div class="legend"><span><i style="background:var(--ink)"></i>AI 규정 준수</span><span><i style="background:var(--amber)"></i>확인 필요</span><span><i style="background:var(--red)"></i>위반</span>${H0?`<span><i style="background:#a6aea9"></i>${H0.term} 같은 과제 ${H0.n}명 (시연용 가상 데이터)</span>`:''}<span>점선: 확인 기준</span>${pts.some(p=>p.lx==null)?'<span>이름이 없는 점은 마우스를 올리면 보입니다</span>':''}</div>${xm<=30||ym<=60?`<p class="note" style="margin:4px 0 0">${[xm<=30?'모든 제출물이 유사도 기준(30%) 아래':'',ym<=60?'AI 활용률 기준(60%)을 넘은 제출물 없음':''].filter(Boolean).join(' · ')}. 축은 실제 범위에 맞춰 확대했습니다.</p>`:''}`}
/* 학생별 점수 구성: 총점 막대를 평가 요소별 조각으로 */
function scoreStack(rows,H0){const R=A.plan.rubric,tot=sumW(R)||100,g=rows.filter(r=>r.g).sort((a,b)=>b.score-a.score);if(!g.length)return '<p class="note">채점 초안이 있으면 표시됩니다.</p>';
  const shade=i=>`hsl(150 ${12+i*4}% ${18+i*15}%)`;
  return `<div class="sstack" style="position:relative">${H0?`<span class="hline" style="left:calc(90px + (100% - 134px) * ${H0.score/tot})" title="${esc(H0.term)} 평균 ${H0.score}점"><em>${esc(H0.term)} 평균 ${H0.score}</em></span>`:''}${g.map(r=>`<div class="ssr"><span>${esc(r.sub.name)}${r.done?'':' <small>초안</small>'}</span><div class="ssb">${R.map((x,k)=>{const v=+(A.scores[r.sub.name]||[])[k]||0;return v?`<i style="width:${v/tot*100}%;background:${shade(k)}" title="${esc(x.name)} ${v}/${x.weight}"></i>`:''}).join('')}</div><b>${r.score}</b></div>`).join('')}</div>
   <div class="legend">${R.map((x,k)=>`<span><i style="background:${shade(k)}"></i>${esc(x.name)}</span>`).join('')}</div>`}
/* 평가 요소별 수준 분포 (채점 초안 포함) */
function levelDist(rows){const R=A.plan.rubric,g=rows.filter(r=>r.g);if(!g.length)return '<p class="note">채점 초안이 있으면 표시됩니다.</p>';
  const col=['var(--ink)','#5f6b64','#a6aea9','var(--red)'];
  return R.map((r,k)=>{const cnt=[0,0,0,0];g.forEach(x=>cnt[lvOf((A.scores[x.sub.name]||[])[k],+r.weight||1)]++);
    return `<div class="ld"><span>${esc(r.name)}</span><div class="ldbar">${cnt.map((c,i)=>c?`<i style="flex:${c};background:${col[i]}" title="${LVL[i]} ${c}명">${c}</i>`:'').join('')}</div></div>`}).join('')
   +`<div class="legend">${LVL.map((l,i)=>`<span><i style="background:${col[i]}"></i>${l}</span>`).join('')}</div>`}
