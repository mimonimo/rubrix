/* 과년도 기준 (시연용 가상 데이터): 같은 과제를 지난 학기에 낸 결과. 고정 난수로 만들어 매번 같은 값
   HIST[예시 id] = [{term, n, pts:[{sim, ai, score}]}] (최근 학기가 마지막) */
const HIST=(()=>{
  const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  const norm=r=>(r()+r()+r()+r()-2)*1.2;
  const gen=(seed,n,sim,ai,score)=>{const r=rng(seed),cl=(v,a,b)=>Math.max(a,Math.min(b,Math.round(v)));
    return Array.from({length:n},()=>{const s=Math.abs(norm(r))*sim[1]+sim[0]*(r()<.85?1:2.4),a=norm(r)*ai[1]+ai[0];return {sim:cl(s,0,80),ai:cl(a,2,95),score:cl(norm(r)*score[1]+score[0],22,98)}})};
  return {
   netlog:[{term:'2025-2학기',n:34,pts:gen(11,34,[4,4],[16,8],[72,11])},{term:'2026-1학기',n:41,pts:gen(12,41,[6,6],[29,12],[68,12])}],
   vuln:[{term:'2025-2학기',n:30,pts:gen(21,30,[7,6],[14,8],[74,10])},{term:'2026-1학기',n:38,pts:gen(22,38,[9,8],[27,13],[70,12])}],
   essay:[{term:'2025-2학기',n:52,pts:gen(31,52,[3,3],[22,10],[76,9])},{term:'2026-1학기',n:57,pts:gen(32,57,[4,4],[38,15],[71,11])}]};
})();
const histOf=a=>{const h=a&&HIST[a.demo];if(!h)return null;const last=h[h.length-1],avg=k=>Math.round(last.pts.reduce((x,p)=>x+p[k],0)/last.pts.length);
  return {term:last.term,n:last.n,pts:last.pts,score:avg('score'),sim:avg('sim'),ai:avg('ai'),terms:h.map(t=>({term:t.term,n:t.n,ai:Math.round(t.pts.reduce((x,p)=>x+p.ai,0)/t.n)}))}};
