/* 루브릭 고도화: 4단계 수준(탁월·우수·보통·미흡)과 점수 구간, 체크포인트
   평가 요소 r: {name, weight, desc, checks:[], lv:[탁월, 우수, 보통, 미흡 기술], items:[연결된 제출 항목 이름], high, mid, low} */
const LVL=['탁월','우수','보통','미흡'];
const BAND=[[.9,1],[.75,.89],[.55,.74],[0,.54]];
const lvOf=(score,w)=>{const f=w?(+score||0)/w:0;return f>=.9?0:f>=.75?1:f>=.55?2:3};
const lvScore=(i,w)=>Math.round(w*(i===0?.95:i===1?.82:i===2?.65:.4));
const lvTexts=r=>(r.lv&&r.lv.length===4)?r.lv:[r.high||'',r.high?`${r.high}. 다만 일부가 부족함`:'',r.mid||'',r.low||''];
const checksOf=r=>(r.checks&&r.checks.length)?r.checks:[r.high].filter(Boolean);
/* 평가 요소와 연결된 장의 본문 (연결 정보가 없으면 같은 순서의 장) */
function rubricText(sub,r,k){const its=A.plan.items;let ix=its.map((it,i)=>(r.items||[]).includes(it.name)?i:-1).filter(i=>i>=0);
  if(!ix.length){ix=its.map((it,i)=>linkScore(it,r)>0?i:-1).filter(i=>i>=0);if(!ix.length)ix=[Math.min(k,its.length-1)]}
  return ix.map(i=>(sub.answers||[])[i]||'').join('\n')}
/* 예시 모드: 체크포인트의 핵심 낱말이 본문에 얼마나 있는지로 충족 여부를 추정 */
const ckWords=c=>(String(c).match(/[가-힣A-Za-z0-9]{2,}/g)||[]).map(w=>w.replace(/(을|를|이|가|은|는|의|에|와|과|로|으로|함|했음|됨|음)$/,'')).filter(w=>w.length>=2&&!/^(모두|있음|없음|정확|함께|대한|위한|하나|이상|각각)$/.test(w));
function autoChecks(sub,r,k){const t=rubricText(sub,r,k).toLowerCase();return checksOf(r).map(c=>{const ws=ckWords(c);if(!ws.length)return false;const hit=ws.filter(w=>t.includes(w.toLowerCase())).length;return hit/ws.length>=.5})}
const ckState=(sub,k)=>{A.cks=A.cks||{};const m=A.cks[sub.name]=A.cks[sub.name]||{};if(!m[k]){const g=A.grades[sub.name],gi=g&&g.items&&g.items[k];m[k]=(gi&&Array.isArray(gi.checks)&&gi.checks.length===checksOf(A.plan.rubric[k]).length)?gi.checks.map(Boolean):autoChecks(sub,A.plan.rubric[k],k)}return m[k]};

/* 장 ↔ 평가 요소 연결: 이름·설명·확인 항목에 겹치는 말(2글자 이상)이 있으면 이어진 것으로 봄 */
const kwOf=t=>new Set((String(t||'').match(/[가-힣A-Za-z0-9]{2,}/g)||[]).map(w=>w.replace(/(의|와|과|및|을|를|이|가|은|는|에서|으로|로)$/,'')).filter(w=>w.length>=2&&!/^(보고서|작성|정리|설명|내용|과제|직접|본인|여부|정확성|충실성|형식)$/.test(w)));
function linkScore(it,r){if((r.items||[]).includes(it.name))return 9;const a=kwOf(it.name),b=kwOf([r.name,r.desc,(r.checks||[]).join(' '),(r.items||[]).join(' ')].join(' '));let n=0;a.forEach(w=>{if([...b].some(x=>x.includes(w)||w.includes(x)))n++});return n}
const linkedRubric=it=>A.plan.rubric.filter(r=>linkScore(it,r)>0);
