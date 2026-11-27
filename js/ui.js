/* 공통 화면 조각과 시각화 */
/* ---------- 공통 조각 ---------- */
const tone=s=>s==='개방형'?'c-open':/^확정/.test(s)?'c-ok':['명확','상','충족','준수','허용','출제됨','제출 완료'].includes(s)?'c-ok':['모호','중','부족','확인 필요','조건부 허용','작성 중','초안','피드백'].includes(s)?'c-mid':'c-no';
const ICON={
 ok:'<path d="M4 8.5l2.5 2.5L12 5.5"/>',warn:'<path d="M8 4.5v4"/><circle cx="8" cy="11.2" r=".6" fill="currentColor"/>',ban:'<circle cx="8" cy="8" r="5"/><path d="M4.6 11.4l6.8-6.8"/>',
 dot:'<circle cx="8" cy="8" r="2.6" fill="currentColor"/>',open:'<path d="M3 8h10M8 3v10" opacity=".9"/>',
 text:'<path d="M3.5 4.5h9M3.5 8h9M3.5 11.5h6"/>',code:'<path d="M6 5L3 8l3 3M10 5l3 3-3 3"/>',file:'<path d="M5 2.5h4l3 3v8H5z"/><path d="M9 2.5v3h3"/>',link:'<path d="M7 9a2.5 2.5 0 003.5 0l2-2A2.5 2.5 0 009 3.5L8 4.5"/><path d="M9 7a2.5 2.5 0 00-3.5 0l-2 2A2.5 2.5 0 007 12.5L8 11.5"/>',
 clock:'<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',users:'<circle cx="6" cy="6" r="2.2"/><path d="M2.5 13c.5-2.2 2-3.2 3.5-3.2S9 10.8 9.5 13"/><circle cx="11" cy="6.5" r="1.8"/><path d="M10.5 9.8c1.6 0 2.7.9 3 3"/>',
 book:'<path d="M3 3.5h4a1.5 1.5 0 011.5 1.5v8A1.5 1.5 0 007 11.5H3zM13 3.5H9.5A1.5 1.5 0 008 5v8a1.5 1.5 0 011.5-1.5H13z"/>',check:'<rect x="3" y="3" width="10" height="10" rx="2"/><path d="M5.5 8l2 2 3-3.5"/>',
 spark:'<path d="M8 2.5l1.3 3.2 3.2 1.3-3.2 1.3L8 11.5 6.7 8.3 3.5 7l3.2-1.3z"/>',flag:'<path d="M4 13.5V3M4 3.5h7l-1.5 2.5L11 8.5H4"/>',star:'<path d="M8 2.8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 11l-3.2 1.7.6-3.6L2.8 6.6l3.6-.5z"/>'};
const ico=(n,cls='')=>`<svg class="ic ${cls}" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[n]||''}</svg>`;
const chipIcon=s=>{const x=String(s).replace(/^AI /,'');return /금지|위반|누락/.test(x)?'ban':/조건부|확인 필요|모호|부족|작성 중|초안|중$/.test(x)?'warn':/개방형/.test(x)?'open':/허용|준수|명확|충족|출제됨|제출 완료|확정|상$/.test(x)?'ok':'dot'};
const chip=s=>`<span class="chip ${tone(String(s).replace(/^AI /,''))}">${ico(chipIcon(s))}${esc(s)}</span>`;
const empty=t=>`<div class="empty">${typeof rubi==='function'?rubi(76,'hi'):''}<p>${t}</p></div>`;
const spin=t=>`<span class="spin"></span>${t}`;
const rubricTable=r=>`<table><thead><tr><th>평가 요소</th><th class="num">배점</th><th>상</th><th>중</th><th>하</th></tr></thead><tbody>${r.map(x=>`<tr><td><b>${esc(x.name)}</b></td><td class="num">${esc(x.weight)}</td><td>${esc(x.high)}</td><td>${esc(x.mid)}</td><td>${esc(x.low)}</td></tr>`).join('')}</tbody></table>`;

/* ---------- 시각화 ---------- */
const PAL=['var(--teal)','#c2410c','#7c3aed','#0e7490','#b45309','#be185d','#4d7c0f','#475569'];
const KIND_IC={'글':'text','코드':'code','파일':'file','링크':'link'};
function ring(v,max,color,label,sub){const r=28,c=2*Math.PI*r,p=max?Math.max(0,Math.min(1,v/max)):0;
  return `<div class="ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${r}" fill="none" stroke="var(--rule)" stroke-width="7"/><circle cx="36" cy="36" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" transform="rotate(-90 36 36)"/></svg><div class="rv"><b style="color:${color}">${sub??v}</b></div><span>${label}</span></div>`}
function miniRing(p,color){const r=9,c=2*Math.PI*r;return `<svg class="mring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="${r}" fill="none" stroke="var(--rule)" stroke-width="3.5"/><circle cx="12" cy="12" r="${r}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${c*Math.max(0,Math.min(1,p))} ${c}" transform="rotate(-90 12 12)"/></svg>`}
function stackBar(rub){const tot=sumW(rub),mx=Math.max(1,...rub.map(r=>+r.weight||0));return `<div class="wlist">${rub.map(r=>`<div class="wl"><span class="wl-n">${esc(r.name)}</span><span class="wl-b"><i style="width:${(+r.weight||0)/mx*100}%"></i></span><b>${+r.weight||0}<small>점</small></b></div>`).join('')}
  <div class="wl wl-t"><span class="wl-n">합계</span><span></span><b class="${tot===100?'':'warn'}">${tot}<small>/100</small></b></div></div>`}
function scoreBars(rub,sc){return `<div class="sbars">${rub.map((r,k)=>{const w=+r.weight||1,v=+sc[k]||0;return `<div class="sb"><span>${esc(r.name)}</span><div class="bar"><i style="width:${v/w*100}%;background:${v/w>=.8?'var(--teal)':v/w>=.5?'var(--amber)':'var(--red)'}"></i></div><b>${v}<small>/${w}</small></b></div>`}).join('')}</div>`}
function scatter(pts){const W=420,H=260,L=40,B=34,T=14,R=14,x=v=>L+(W-L-R)*v/100,y=v=>H-B-(H-B-T)*v/100;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="유사도와 AI 활용률 분포">
   <rect x="${x(30)}" y="${y(100)}" width="${x(100)-x(30)}" height="${y(0)-y(100)}" fill="var(--red-bg)" opacity=".55"/><rect x="${x(0)}" y="${y(100)}" width="${x(30)-x(0)}" height="${y(60)-y(100)}" fill="var(--amber-bg)" opacity=".7"/>
   <text x="${W-R-6}" y="${T+14}" text-anchor="end" class="zl" fill="var(--red)">확인 필요</text>
   ${[0,25,50,75,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="tk">${v}</text><text x="${x(v)}" y="${H-B+16}" text-anchor="middle" class="tk">${v}</text>`).join('')}
   <text x="${(L+W-R)/2}" y="${H-4}" text-anchor="middle" class="ax">유사도 (%)</text><text x="12" y="${(T+H-B)/2}" text-anchor="middle" class="ax" transform="rotate(-90 12 ${(T+H-B)/2})">AI 활용률 (%)</text>
   ${pts.map(p=>`<g class="pt" data-act="pick" data-n="${esc(p.name)}" tabindex="0"><circle cx="${x(p.sim)}" cy="${y(p.ai)}" r="${p.sel?9:7}" fill="${p.color}" stroke="var(--bg)" stroke-width="2"/><text x="${x(p.sim)+11}" y="${y(p.ai)+4}" class="pl">${esc(p.name)}${p.est?' *':''}</text></g>`).join('')}</svg>`}
function hist(scores){const bins=[0,20,40,60,80,100],cnt=bins.slice(0,-1).map((lo,i)=>scores.filter(s=>s>=lo&&(i===4?s<=100:s<bins[i+1])).length),mx=Math.max(1,...cnt),W=420,H=230,B=26;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="점수 분포">${cnt.map((n,i)=>{const bw=(W-20)/5,hh=(H-B-14)*n/mx,x=10+i*bw;return `<rect x="${x+4}" y="${H-B-hh}" width="${bw-8}" height="${hh}" rx="4" fill="var(--teal)" opacity="${n?0.85:0.15}"/>${n?`<text x="${x+bw/2}" y="${H-B-hh-4}" text-anchor="middle" class="tk">${n}</text>`:''}<text x="${x+bw/2}" y="${H-6}" text-anchor="middle" class="tk">${bins[i]}~</text>`}).join('')}<line x1="10" x2="${W-10}" y1="${H-B}" y2="${H-B}" stroke="var(--rule)"/></svg>`}
function radar(rub,sc){const n=rub.length;if(n<3)return '';const C=110,R=78,pt=(i,f)=>[C+R*f*Math.sin(2*Math.PI*i/n),C-R*f*Math.cos(2*Math.PI*i/n)];
  const poly=f=>rub.map((_,i)=>pt(i,typeof f==='function'?f(i):f).join(',')).join(' ');
  return `<svg class="chart" viewBox="0 0 220 220" role="img" aria-label="평가 요소별 달성도" style="max-width:300px;margin:auto;display:block">${[.25,.5,.75,1].map(f=>`<polygon points="${poly(f)}" fill="none" stroke="var(--rule)"/>`).join('')}
   <polygon points="${poly(i=>Math.min(1,(+sc[i]||0)/(+rub[i].weight||1)))}" fill="var(--teal)" fill-opacity=".22" stroke="var(--teal)" stroke-width="2"/>
   ${rub.map((r,i)=>{const [x,y]=pt(i,1.22);return `<text x="${x}" y="${y}" text-anchor="middle" class="tk" style="font-size:10.5px">${esc(r.name.length>7?r.name.slice(0,7)+'…':r.name)}</text>`}).join('')}</svg>`}
function lineChart(rows){const W=520,H=200,L=32,B=24,T=10,R=12,n=rows.length,x=i=>L+(W-L-R)*(n>1?i/(n-1):.5),y=v=>H-B-(H-B-T)*(v||0)/100;
  const path=k=>rows.map((r,i)=>`${i?'L':'M'}${x(i)} ${y(r[k])}`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="검수 회차별 변화">${[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--rule)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" class="tk">${v}</text>`).join('')}
   <path d="${path('sim')}" fill="none" stroke="var(--amber)" stroke-width="2"/><path d="${path('ai')}" fill="none" stroke="var(--red)" stroke-width="2"/><path d="${path('okp')}" fill="none" stroke="var(--teal)" stroke-width="2"/>
   ${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r.okp)}" r="3" fill="var(--teal)"/><text x="${x(i)}" y="${H-6}" text-anchor="middle" class="tk">${r.n}회</text>`).join('')}</svg>
   <div class="legend"><span><i style="background:var(--teal)"></i>항목 충족(%)</span><span><i style="background:var(--amber)"></i>유사도</span><span><i style="background:var(--red)"></i>AI 활용률</span></div>`}
function timeline(list){const ds=list.filter(a=>a.meta&&a.meta.due).map(a=>({a,t:Date.parse(a.meta.due)}));if(!ds.length)return '';const now=Date.now(),lo=Math.min(now,...ds.map(d=>d.t))-864e5*2,hi=Math.max(now,...ds.map(d=>d.t))+864e5*3,px=v=>(v-lo)/(hi-lo)*100;
  return `<div class="card tl"><div class="hrow" style="margin-bottom:6px"><b style="font-size:14px">${ico('clock')} 마감 일정</b><span class="note">오늘 ${new Date().toISOString().slice(5,10).replace('-','/')}</span></div><div class="tlbar"><i class="today" style="left:${px(now)}%"></i>${ds.map(d=>`<button class="tdot ${d.a.published?'':'draft'} ${soon(d.a)?'hot':''}" style="left:${px(d.t)}%" data-act="openAsg" data-a="${d.a.id}" title="${esc(d.a.title||'새 과제')}"><span>${esc((d.a.title||'새 과제').slice(0,12))}<br><small>${esc(d.a.meta.due.slice(5).replace('-','/'))} · ${dday(d.a.meta.due)}</small></span></button>`).join('')}</div></div>`}


/* 캐릭터 루비: 채점지 한 장. mood: hi(웃음), think(생각 중), ok(체크) */
function rubi(size,mood){mood=mood||'hi';const s=size||40;
  const mouth=mood==='think'?'<circle cx="24" cy="27" r="1.6" fill="#18211c"/>':'<path d="M21 26.5c1.6 1.6 4.4 1.6 6 0" fill="none" stroke="#18211c" stroke-width="1.6" stroke-linecap="round"/>';
  const eyes=mood==='think'?'<path d="M17.5 21h3M27.5 21h3" stroke="#18211c" stroke-width="1.8" stroke-linecap="round"/>':'<circle cx="19" cy="21" r="1.7" fill="#18211c"/><circle cx="29" cy="21" r="1.7" fill="#18211c"/>';
  return `<svg class="rubi rubi-${mood}" width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="루비"><g>
   <path d="M11 6h20l8 8v26a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="#fff" stroke="#18211c" stroke-width="2" stroke-linejoin="round"/>
   <path d="M31 6v6a2 2 0 0 0 2 2h6" fill="#eceee9" stroke="#18211c" stroke-width="2" stroke-linejoin="round"/>
   <circle cx="15.5" cy="25" r="2" fill="#ffd6cf"/><circle cx="32.5" cy="25" r="2" fill="#ffd6cf"/>
   ${eyes}${mouth}
   <rect x="13" y="32.5" width="16" height="3.2" rx="1" fill="#ffe680"/><path d="M13 34h14M13 38.5h10" stroke="#9aa39d" stroke-width="1.4" stroke-linecap="round"/>
   ${mood==='ok'?'<path d="M30 35.5l2.5 2.5 5-5.5" fill="none" stroke="#1f6b4f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>':'<path d="M31 37l2 2 4-4.5" fill="none" stroke="#1f6b4f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'}</g></svg>`}

/* 영역별 성취도 다각형: series = [{vals:[0~1], color, label, dash}] */
function radar2(names,series,size){const n=names.length;if(n<3)return '';const W=size||360,C=W/2,R=W*.28,pt=(i,f)=>[C+R*f*Math.sin(2*Math.PI*i/n),C-R*f*Math.cos(2*Math.PI*i/n)];
  const poly=f=>names.map((_,i)=>pt(i,typeof f==='function'?f(i):f).map(v=>v.toFixed(1)).join(',')).join(' ');
  const main=series[0];
  return `<svg class="chart radar2" viewBox="0 0 ${W} ${W}" role="img" aria-label="영역별 성취도">
   ${[.25,.5,.75,1].map(f=>`<polygon points="${poly(f)}" fill="none" stroke="var(--rule)"/>`).join('')}
   ${names.map((_,i)=>{const [x,y]=pt(i,1);return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="var(--rule)"/>`}).join('')}
   <text x="${C+4}" y="${C-R*.5+11}" class="tk">50%</text>
   ${series.slice().reverse().map(s=>`<polygon points="${poly(i=>Math.max(.02,Math.min(1,s.vals[i]||0)))}" fill="${s.dash?'none':s.color}" fill-opacity="${s.dash?0:.18}" stroke="${s.color}" stroke-width="${s.dash?1.6:2.2}" ${s.dash?'stroke-dasharray="5 4"':''}/>`).join('')}
   ${names.map((_,i)=>{const [x,y]=pt(i,Math.max(.02,Math.min(1,main.vals[i]||0)));return `<circle cx="${x}" cy="${y}" r="3.5" fill="${main.color}"/>`}).join('')}
   ${names.map((nm,i)=>{const [x,y]=pt(i,1.24),a=x<C-8?'end':x>C+8?'start':'middle';return `<text x="${x}" y="${y}" text-anchor="${a}" class="rl"><tspan x="${x}" dy="0">${esc(nm.length>9?nm.slice(0,9)+'…':nm)}</tspan><tspan x="${x}" dy="15" class="rv">${Math.round((main.vals[i]||0)*100)}%</tspan></text>`}).join('')}</svg>
   <div class="legend" style="justify-content:center">${series.map(s=>`<span><i style="background:${s.color};${s.dash?'opacity:.6':''}"></i>${esc(s.label)}</span>`).join('')}</div>`}
