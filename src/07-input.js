/* ===== 9. 데이터 입력 ===== */
/* 데이터 입력 열 — 항목 사전의 "대시보드/데이터입력 사용 가능 + 수동 입력" 항목.
   기본 표시는 사전의 디펄트 열, 그 외는 열 설정에서 켤 수 있다. */
/* 필수 표시는 일자·매체명 둘뿐 — 나머지는 열 설정에서 자유롭게 켜고 끈다 */
const SHEET_REQ=['date','media'];
const SHEET_DIMS=[
  {k:'segment',l:'구분',w:110,type:'dim',rule:'캠페인 설정의 구분 목록',lock:1,on:false},
  {k:'media',l:'매체명',w:104,type:'dim',rule:'설정 › 라인 목록',lock:1,on:true},
  {k:'product',l:'광고상품명',w:150,type:'dim',rule:'상위 선택에 매칭 · 조합 또는 개별 항목',lock:1,on:true},
  {k:'slot',l:'광고 지면',w:140,type:'dim',rule:'상위 선택에 매칭 · 조합 또는 개별 항목',lock:1,on:false},
  {k:'target',l:'타겟팅 그룹명',w:150,type:'dim',rule:'상위 선택에 매칭',lock:1,on:true},
  {k:'line',l:'제품',w:100,type:'dim',rule:'상위 선택에 매칭',lock:1,on:false},
  /* v101 — 랜딩 페이지는 예상 효율에 없고 여기서만 자유롭게 적는다. 라인을 찾는 데는 쓰지 않는다 */
  {k:'landing',l:'랜딩 페이지',w:130,type:'text',rule:'자유 입력 · 사이트 분석 도구의 랜딩(첫 방문) 페이지 · 띄어쓰기 · 대소문자가 달라도 같은 페이지로 묶임',lock:1,on:false},
  {k:'creative',l:'소재',w:150,type:'dim',rule:'상위 선택에 매칭 · 소재 목록',lock:1,on:true}
];
const SHEET_W={date:112,imp:96,click:84,view:92,rev:108,net:112,cost:130};
/* 기본 표시 열 — 일자 · 매체명 · 광고상품명 · 타겟팅 그룹명 · 소재 · 노출 · 클릭 · 조회 · 소진비용 */
const SHEET_DEF_ON=['date','media','product','target','creative','imp','click','view','cost'];
const SHEET_LABEL={cost:'소진비용'};
const SHEET_RULE={cost:'숫자 입력'};
const sheetColsDefault=()=>
  [{k:'date',l:'일자',w:112,type:'text',rule:'YYYY-MM-DD · 라인 집행 기간 내',lock:1,on:true}]
  .concat(SHEET_DIMS.map(c=>({...c,on:SHEET_DEF_ON.includes(c.k)})))
  .concat(FIELDS.filter(f=>f.dashOk&&f.kind==='in'&&!/^e_/.test(f.k)
      &&!['date','start','end','startT','endT','budget','value','feeA','feeR','net'].includes(f.k))
    .map(f=>({k:f.k,l:SHEET_LABEL[f.k]||f.l,
      w:SHEET_W[f.k]||92,type:'num',rule:SHEET_RULE[f.k]||'숫자 입력',
      lock:1,on:SHEET_DEF_ON.includes(f.k)})));
let SHEET_COLS=sheetColsDefault();
/* 예산 · 소진비용 열 이름에서 "Gross" 를 뗀다 (v79) — 수수료 · Net 개념을 뺀 뒤(v72)로는
   금액 기준이 하나뿐이라 "Gross 예산" · "소진비용 (Gross)" 가 헷갈리기만 한다. 이름은 "예산" · "소진비용" 으로 통일.
   예전 저장본 · 계정 설정에 남아 있는 옛 이름도 여기서 바꿔 읽는다 */
/* v92 의 처음 이름 — 저장본에 남아 있으면 지금 이름으로 바꾼다 (v93: 띄어쓰기 · 대문자 · '유입당 단가') */
const OLD_COL_LABEL={iwv:'IWV(all)',iwv_mh:'IWV(mobilityhub)',iwv_mp:'IWV(modelpage)',iwv_tda:'IWV(tda)',cpiwv:'유입 단가'};
function fixColLabel(k,l,def){
  if((k==='budget'||k==='cost')&&/gross|그로스/i.test(String(l||'')))return def;
  if(OLD_COL_LABEL[k]&&l===OLD_COL_LABEL[k])return def;
  return l||def;}
/* 예전 저장본(net 기준·소재 열 없음)을 지금 열 구성에 맞춰 얹는다 */
function mergeCols(saved,def){
  if(!Array.isArray(saved)||!saved.length)return def;
  /* v72 — 수수료 · Net 열은 저장본에 남아 있어도 버린다 */
  saved=saved.filter(c=>c&&!DROP_COLS.has(c.k));
  /* v101 — 예상 효율(라인 표)에서 랜딩 페이지 열을 뺐다. 저장본에 남아 있어도 버린다 */
  if(!def.some(d=>d.k==='landing'))saved=saved.filter(c=>c.k!=='landing');
  const by={};saved.forEach(c=>by[c.k]=c);
  const kept=saved.filter(c=>def.some(d=>d.k===c.k)||!c.lock)
    .map(c=>{const d=def.find(x=>x.k===c.k);return d?{...d,l:fixColLabel(c.k,c.l,d.l),w:c.w,on:c.on}:c;});
  def.forEach(d=>{if(!by[d.k])kept.push(d);});
  return kept;
}
const numKeys=()=>SHEET_COLS.filter(c=>c.type==='num').map(c=>c.k);
const sheetCols=()=>SHEET_COLS.filter(c=>c.on!==false);
/* 샘플 시트 — 마지막 날짜를 소재별로 한 줄씩 넣는다.
   실제 매체 리포트도 소재 단위로 내려오고, 이렇게 적어야 소재별 효율이
   시트에 적힌 그대로 대시보드에 잡힌다 (v55 — 예전에는 라인당 한 줄이라
   그 날의 실적이 첫 번째 소재 하나로 몰렸다). */
/* 지난번 applySheet 가 채운 칸 {라인id␁날짜} (v78) — 다음 적용 때 먼저 비운다. 캠페인이 바뀌면 clearWorkState 가 비운다 */
var SHEET_COVER=null;
let SHEET=LINES.flatMap(l=>{
  const idx=ELAPSED-1,fee=feeOf(l);
  const cs=CREATIVES.filter(c=>c.lid===l.id);
  /* 날짜는 "오늘" 이 아니라 **실적이 있는 마지막 날** (v79) — 샘플 캠페인이 끝난 뒤(10/1~)에는
     오늘 날짜가 집행 기간 밖이라 샘플의 13행이 전부 붉게 표시되고 탭을 옮길 때마다 경고가 떴다 */
  const base={date:(ALLDATES[idx]?iso(ALLDATES[idx]):CAMPAIGN.today),segment:l.segment,media:l.media,product:l.product,
    slot:l.slot||'',target:l.target,line:l.line};
  if(!cs.length){
    const r={...base,creative:'',cost:Math.round(toGross(l.daily.net[idx]||0,fee))};
    AMET.forEach(m=>{if(m!=='net')r[m]=l.daily[m][idx]||0;});
    return [r];}
  return cs.map(c=>{
    const r={...base,creative:c.name,cost:Math.round(c.daily.cost[idx]||0)};
    AMET.forEach(m=>{if(m!=='net')r[m]=c.daily[m][idx]||0;});
    return r;});});
const DIM_CHAIN=['segment','media','product','slot','target','line','creative'];
/* 상위 차원이 정해졌으면 그 조건에 맞는 라인만 남긴다.
   여러 항목이 들어가는 차원(광고상품·지면·타겟팅·소재)은 "포함"으로 본다 —
   조합 전체(예상효율에 등록한 그대로)로 골라도 되고, 그 안의 한 항목만 골라도 된다. */
/* 이름 비교용 열쇠 — 앞뒤 공백 · 중간 공백 개수 · 영문 대소문자 차이는 같은 이름으로 본다.
   (매체 시트가 "TOSS" 로 내려 주고 예상 효율에는 "Toss" 로 적혀 있어도 붙는다) */
const dimKey=v=>String(v==null?'':v).trim().toLowerCase().replace(/\s+/g,' ');
/* 랜딩 페이지는 띄어쓰기 · 하이픈 · 밑줄까지 무시하고 견준다 (v98) —
   "modelpage" · "model-page" · "Model Page" 는 같은 페이지다 (사이트 분석 도구는 붙여 쓰는 경우가 많다) */
const landKey=v=>dimKey(v).replace(/[\s_\-./]+/g,'');
const dimEq=(k,a,b)=>k==='landing'?landKey(a)===landKey(b):dimKey(a)===dimKey(b);
const dimMatch=(l,k,v)=>{
  if(!v)return true;
  /* 랜딩 페이지는 라인(예상 효율)과 맞춰 보지 않는다 (v101) — 행에만 적는 값 */
  if(k==='landing')return true;
  if(!MULTI_DIMS.includes(k))return dimKey(l[k])===dimKey(v);
  if(dimKey(l[k])===dimKey(v))return true;
  const set=new Set(lineMulti(l,k).map(dimKey));
  /* 적힌 이름 통째로 등록된 항목 하나와 같으면 — 이름 안에 & · 괄호 속 콤마가 있어도 붙는다 (v79) */
  if(set.has(dimKey(v)))return true;
  const want=parseMulti(v);
  if(want.length>0&&want.every(x=>set.has(dimKey(x))))return true;
  /* 예전 방식(& 도 구분자)으로 적힌 조합 */
  const loose=parseMultiLoose(v);
  return loose.length>1&&loose.every(x=>set.has(dimKey(x)));};
const dimOpts=(k,row)=>{const i=DIM_CHAIN.indexOf(k);
  const ls=LINES.filter(l=>DIM_CHAIN.slice(0,i).every(p=>dimMatch(l,p,row[p])));
  /* 조합 전체와 그 안의 개별 항목을 함께 고를 수 있게 둘 다 내려 준다 */
  if(MULTI_DIMS.includes(k))
    return [...new Set(ls.flatMap(l=>[l[k]].concat(lineMulti(l,k))))].filter(Boolean);
  return [...new Set(ls.map(l=>l[k]))].filter(Boolean);};
/* 켜 둔 열만으로 라인을 찾는다 — 값이 빈 차원은 조건에서 뺀다.
   광고상품·지면·타겟팅은 순서가 달라도, 조합 중 일부만 적어도 같은 라인으로 본다. */
function rowLine(r){return rowLineCands(r)[0]||null;}
/* 이 행이 붙을 수 있는 라인 후보 (v78).
   매체 · 광고상품 · 타겟이 같은 라인이 둘 이상이면(예: 구분만 다른 Phase 1/2 라인) 예전에는 무조건 첫 라인으로 갔다 →
   합계는 같아도 구분 · 제품 · 라인별 달성률이 틀어졌다. 이제는
   ① 조합이 정확히 같은 라인 ② 그 소재가 등록된 라인 ③ 그 날짜가 집행 기간 안인 라인 순으로 좁힌다.
   그래도 둘 이상이면 첫 라인에 담되 rowCellIssues 가 'ambig' 로 표시한다. */
function rowLineCands(r){
  const keys=['segment','media','product','slot','target','line'].filter(k=>r[k]);
  if(!keys.length)return [];
  const ok=l=>keys.every(k=>dimMatch(l,k,r[k]));
  let pool=LINES.filter(ok);
  if(pool.length<2)return pool;
  const ex=pool.filter(l=>keys.every(k=>!MULTI_DIMS.includes(k)||lineMulti(l,k).length===parseMulti(r[k]).length));
  if(ex.length)pool=ex;
  if(pool.length>1){
    const cn=String(r.creative==null?'':r.creative).trim();
    if(cn){const ck=dimKey(cn),parts=parseMulti(cn).map(dimKey);
      const hit=pool.filter(l=>{const reg=lineCreatives(l).map(dimKey);
        return reg.includes(ck)||(parts.length>1&&parts.every(p=>reg.includes(p)));});
      if(hit.length)pool=hit;}}
  if(pool.length>1&&r.date){const inP=pool.filter(l=>r.date>=l.start&&r.date<=l.end);if(inP.length)pool=inP;}
  return pool;}
/* 이 행이 예상 효율(라인)에 붙지 못하는 이유 —
   '' 정상 · 'line' 어느 라인과도 매칭되지 않음(매체·상품·타겟팅 이름이 다름 등)
   · 'date' 라인은 찾았지만 그 라인의 집행 기간 밖의 날짜 */
/* 어느 "칸" 때문에 붙지 못했는지까지 짚어 준다.
   앞 차원부터 차례로 후보 라인을 좁혀 가다가, 어떤 칸에서 후보가 0이 되면
   그 칸을 범인으로 적어 두고 그 칸은 조건에서 빼고 계속 좁힌다.
   → 행 전체가 아니라 문제가 된 칸만 남는다. */
/* 숫자 칸에 숫자로 읽을 수 없는 값(글자 등)이 들어 있는가 (v78).
   불러오기가 그런 값을 0 으로 삼키지 않고 글자 그대로 남기므로, 집계(+값||0)에서 0 이 되는 칸을 여기서 짚는다 */
function numBad(v){
  if(v==null||v==='')return false;
  if(typeof v==='number')return !isFinite(v);
  return String(v).trim()!==''&&!isFinite(+v);}
/* 한 행에서 숫자로 읽을 수 없는 칸 (화면에 켜 둔 숫자 열만) */
function rowNumBad(r){
  const out=[];
  for(const c of SHEET_COLS)if(c.type==='num'&&c.on!==false&&numBad(r[c.k]))out.push(c.k);
  return out;}
function rowCellIssues(r){
  const nb=rowNumBad(r);
  const keys=['segment','media','product','slot','target','line'].filter(k=>r[k]);
  if(!keys.length)return nb.length?{kind:'num',cells:nb}:{kind:'',cells:[]};
  let pool=LINES,bad=[];
  DIM_CHAIN.forEach(k=>{
    if(!keys.includes(k))return;
    const next=pool.filter(l=>dimMatch(l,k,r[k]));
    if(next.length)pool=next;else bad.push(k);});
  if(bad.length)return {kind:'line',cells:bad.concat(nb)};
  const cands=rowLineCands(r),l=cands[0]||pool[0];
  if(l&&!(r.date>=l.start&&r.date<=l.end))return {kind:'date',cells:['date'].concat(nb)};
  /* 후보 라인이 둘 이상 남음 — 소재 칸(없으면 매체 칸)을 표시 (v78) */
  if(cands.length>1)return {kind:'ambig',cells:[r.creative!=null&&String(r.creative).trim()?'creative':'media'].concat(nb)};
  return nb.length?{kind:'num',cells:nb}:{kind:'',cells:[]};}
function rowIssue(r){return rowCellIssues(r).kind;}
const ROW_ISSUE_LABEL={line:'예상 효율에 같은 조합이 없습니다 (매체 · 광고상품 · 타겟팅 이름을 확인하세요)',
  date:'그 라인의 집행 기간 밖의 날짜입니다',
  num:'숫자로 읽을 수 없는 값입니다 — 0 으로 집계됩니다',
  ambig:'매체 · 광고상품 · 타겟이 같은 라인이 여러 개라 어느 라인인지 정할 수 없습니다 — 구분 · 제품 열을 넣거나 등록된 소재 이름을 적어 주세요'};
const CELL_ISSUE_LABEL={
  segment:'예상 효율에 없는 구분입니다',media:'예상 효율에 없는 매체명입니다',
  product:'앞 칸(매체 등)과 맞는 광고상품이 아닙니다',slot:'앞 칸과 맞는 광고 지면이 아닙니다',
  target:'앞 칸과 맞는 타겟팅 그룹이 아닙니다',line:'앞 칸과 맞는 제품이 아닙니다',
  landing:'그 라인에 적어 둔 랜딩 페이지가 아닙니다',
  date:'그 라인의 집행 기간 밖의 날짜입니다',
  creative:'매체 · 광고상품 · 타겟이 같은 라인이 여러 개라 이 소재가 어느 라인 것인지 정할 수 없습니다 — 구분 · 제품 열을 넣거나 예상 효율에 소재를 등록해 주세요'};
function rowBad(r){return !!rowIssue(r);}
/* 매칭 안 되는 행들의 위치 (0부터) */
const badRowIdx=()=>SHEET.map((r,i)=>rowBad(r)?i:-1).filter(i=>i>=0);
/* 매칭 안 되는 "칸" 개수 */
const badCellCount=()=>SHEET.reduce((n,r)=>n+rowCellIssues(r).cells.length,0);
/* 안내 문구를 누를 때마다 다음 "매칭 안 되는 행" 으로 데려간다 */
let BAD_CURSOR=-1;
function jumpToBadRow(){
  const idx=badRowIdx();
  if(!idx.length)return;
  BAD_CURSOR=(BAD_CURSOR+1)%idx.length;
  const ri=idx[BAD_CURSOR];
  /* 그 행이 다른 쪽(500행 단위)에 있으면 먼저 그 쪽으로 넘긴다 (v58) */
  try{if(typeof sheetShowRow==='function')sheetShowRow(ri);}catch(e){}
  const tr=document.querySelector(`#sheet tbody tr[data-ri="${ri}"]`);
  if(!tr)return;
  const wrap=tr.closest('.sheet-wrap');
  /* 표 안에서 세로로 가운데 오도록 (표 자체가 스크롤 상자다) */
  if(wrap){const wr=wrap.getBoundingClientRect(),rr=tr.getBoundingClientRect();
    wrap.scrollTop+=(rr.top-wr.top)-wrap.clientHeight/2+rr.height/2;}
  /* 표가 화면 밖이면 페이지도 함께 */
  const r2=tr.getBoundingClientRect();
  if(r2.top<120||r2.bottom>innerHeight-40)
    scrollTo({top:scrollY+r2.top-innerHeight/2,behavior:'smooth'});
  document.querySelectorAll('#sheet td.badflash').forEach(x=>x.classList.remove('badflash'));
  const cells=tr.querySelectorAll('td.badcell');
  (cells.length?cells:tr.querySelectorAll('td')).forEach(td=>td.classList.add('badflash'));
  /* 문제가 된 칸이 가로로 숨어 있으면 그 칸까지 옆으로 굴려 준다 */
  if(wrap&&cells.length){const cr=cells[0].getBoundingClientRect(),wr2=wrap.getBoundingClientRect();
    if(cr.left<wr2.left+40||cr.right>wr2.right-10)
      wrap.scrollLeft+=(cr.left-wr2.left)-wrap.clientWidth/2+cr.width/2;}
  setTimeout(()=>document.querySelectorAll('#sheet td.badflash')
    .forEach(x=>x.classList.remove('badflash')),2200);
  const jb=$('sheetBadJump');
  if(jb)jb.textContent=`매칭 안 되는 셀 ${badCellCount()}개 · ${BAD_CURSOR+1}번째 행 ▸`;
}
let SEL={r1:0,c1:0,r2:0,c2:0},selecting=false;
const inSel=(r,c)=>r>=Math.min(SEL.r1,SEL.r2)&&r<=Math.max(SEL.r1,SEL.r2)&&c>=Math.min(SEL.c1,SEL.c2)&&c<=Math.max(SEL.c1,SEL.c2);
function evalFormula(f,row){
  try{const expr=String(f).replace(/[A-Za-z_][A-Za-z0-9_]*/g,m=>{const v=row[m];return v===undefined?'0':String(+v||0);});
    if(!/^[0-9.+\-*/()\s]*$/.test(expr))return NaN;
    return Function('"use strict";return ('+expr+')')();}catch(e){return NaN;}}
function checkFormula(f,cols){
  if(!f.trim())return '수식을 입력하세요.';
  const keys=(cols||SHEET_COLS).map(c=>c.k);
  const toks=f.match(/[A-Za-z_][A-Za-z0-9_]*/g)||[];
  const bad=toks.filter(t=>!keys.includes(t));
  if(bad.length)return `알 수 없는 열: ${bad.join(', ')}`;
  if(!/^[A-Za-z0-9_.+\-*/()\s]*$/.test(f))return '사칙연산(+ - * /)과 괄호만 사용할 수 있습니다.';
  let bal=0;for(const ch of f){if(ch==='(')bal++;if(ch===')')bal--;if(bal<0)return '괄호가 맞지 않습니다.';}
  if(bal!==0)return '괄호가 맞지 않습니다.';
  if(!toks.length)return '열을 하나 이상 포함해야 합니다.';
  const test={};(cols||SHEET_COLS).forEach(c=>test[c.k]=2);
  if(!isFinite(evalFormula(f,test)))return '수식을 계산할 수 없습니다.';
  return null;}
/* ===== 표 머리글 정렬 · 필터 (엑셀처럼) =====
   화면에 보이는 순서·범위만 바꾼다 — 원본 배열은 그대로 두므로
   행 번호(data-ri)로 값을 고치고 지우는 기존 동작이 흔들리지 않는다. */
const TBL_SORT={};      /* {표이름:{k,dir}} */
const TBL_FILTER={};    /* {표이름:{열:[허용값…]}} */
const tblStr=v=>v==null?'':String(v).trim();
function tblViewIdx(id,arr,isNum,getVal){
  let idx=arr.map((_,i)=>i);
  const f=TBL_FILTER[id]||{};
  Object.keys(f).forEach(k=>{
    const allow=f[k];if(!allow||!allow.length)return;
    const set=new Set(allow);
    idx=idx.filter(i=>set.has(tblStr(getVal(arr[i],k))));});
  const so=TBL_SORT[id];
  if(so&&so.k){
    const num=isNum(so.k);
    idx=idx.slice().sort((a,b)=>{
      const va=getVal(arr[a],so.k),vb=getVal(arr[b],so.k);
      let d;
      if(num)d=(+va||0)-(+vb||0);
      else d=tblStr(va).localeCompare(tblStr(vb),'ko',{numeric:true});
      return (d||(a-b))*so.dir;});}
  return idx;
}
const tblHasFilter=(id,k)=>!!((TBL_FILTER[id]||{})[k]||[]).length;
const tblSortMark=(id,k)=>{const s=TBL_SORT[id];
  return s&&s.k===k?(s.dir>0?' ▲':' ▼'):'';};
/* 머리글에 붙이는 작은 버튼 */
const tblMenuBtn=(id,k)=>`<button type="button" class="thmenu${tblHasFilter(id,k)?' on':''}`
  +`${(TBL_SORT[id]&&TBL_SORT[id].k===k)?' sorted':''}" data-thm="${esc(k)}"`
  +` title="정렬 · 필터">${(TBL_SORT[id]&&TBL_SORT[id].k===k)?(TBL_SORT[id].dir>0?'▲':'▼'):(tblHasFilter(id,k)?'▼':'⋮')}</button>`;
function closeTblMenu(){document.querySelectorAll('.thpop').forEach(x=>x.remove());}
document.addEventListener('mousedown',e=>{
  const t=e.target;
  if(!t||typeof t.closest!=='function'){closeTblMenu();return;}
  if(!t.closest('.thpop')&&!t.closest('.thmenu')&&!t.closest('th.thsf')&&!t.closest('th.thpk'))closeTblMenu();});
function openTblMenu(btn,id,k,label,arr,getVal,rerender,onHide){
  closeTblMenu();
  const vals=[...new Set(arr.map(x=>tblStr(getVal(x,k))))]
    .sort((a,b)=>a.localeCompare(b,'ko',{numeric:true}));
  const cur=new Set((TBL_FILTER[id]||{})[k]||vals);
  const pop=document.createElement('div');
  pop.className='thpop';
  const draw=(q)=>{
    const list=vals.filter(v=>!q||v.toLowerCase().includes(q.toLowerCase()));
    pop.querySelector('.thlist').innerHTML=list.map(v=>
      `<label><input type="checkbox" data-v="${esc(v)}" ${cur.has(v)?'checked':''}>`
      +`<span>${v===''?'<i>(빈칸)</i>':esc(v)}</span></label>`).join('')
      ||'<div class="hint" style="padding:8px">찾는 값이 없습니다</div>';
    pop.querySelectorAll('.thlist [data-v]').forEach(cb=>cb.onchange=()=>{
      if(cb.checked)cur.add(cb.dataset.v);else cur.delete(cb.dataset.v);});};
  const info=(typeof colInfo==='function')?colInfo(k,label,id):{};
  pop.innerHTML=`<div class="thttl">${esc(label)}</div>
    ${info.desc?`<div class="thdesc">${info.desc}</div>`:''}
    ${info.formula?`<div class="thform"><span>계산</span><b>${esc(info.formula)}</b></div>`:''}
    ${info.desc||info.formula?'<div class="thsep"></div>':''}
    <button type="button" class="thi" data-sort="1">▲ 오름차순 정렬</button>
    <button type="button" class="thi" data-sort="-1">▼ 내림차순 정렬</button>
    <button type="button" class="thi" data-sort="0">정렬 해제</button>
    <div class="thsep"></div>
    <input class="thq" placeholder="값 검색">
    <div class="thbtns"><button type="button" class="thmini" data-all="1">전체 선택</button>
      <button type="button" class="thmini" data-all="0">전체 해제</button></div>
    <div class="thlist"></div>
    ${onHide?`<div class="thsep"></div>
    <button type="button" class="thi" data-hide="1">✕ 이 열 숨기기</button>
    <div class="hint" style="padding:2px 10px 6px;font-size:10.5px">지우는 것이 아니라 화면에서만 감춥니다 — ⚙ 열 설정에서 다시 켤 수 있습니다.</div>`:''}
    <div class="thfoot"><button type="button" class="btn sm" data-clear="1">필터 해제</button>
      <div class="spacer"></div><button type="button" class="btn sm primary" data-ok="1">적용</button></div>`;
  document.body.appendChild(pop);
  draw('');
  const r=btn.getBoundingClientRect();
  pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,r.left-10))+'px';
  pop.style.top=Math.min(innerHeight-pop.offsetHeight-8,r.bottom+6)+'px';
  pop.querySelector('.thq').oninput=e=>draw(e.target.value);
  pop.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{
    const d=+b.dataset.sort;
    if(!d)delete TBL_SORT[id];else TBL_SORT[id]={k,dir:d};
    closeTblMenu();rerender();});
  pop.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{
    const on=b.dataset.all==='1';
    cur.clear();if(on)vals.forEach(v=>cur.add(v));
    draw(pop.querySelector('.thq').value);});
  const hb=pop.querySelector('[data-hide]');
  if(hb)hb.onclick=()=>{closeTblMenu();onHide(k);};
  pop.querySelector('[data-clear]').onclick=()=>{
    if(TBL_FILTER[id])delete TBL_FILTER[id][k];
    closeTblMenu();rerender();};
  pop.querySelector('[data-ok]').onclick=()=>{
    TBL_FILTER[id]=TBL_FILTER[id]||{};
    if(cur.size>=vals.length)delete TBL_FILTER[id][k];
    else TBL_FILTER[id][k]=[...cur];
    closeTblMenu();rerender();};
}
/* ===== 500행씩 나눠 보기 (v58) =====
   행이 수천 개가 되면 한 번에 다 그리느라 몇 초씩 멈췄다.
   정렬·필터는 **모든 행**을 대상으로 먼저 계산하고(tblViewIdx),
   그 결과에서 지금 페이지 몫만 잘라 그린다 — 합계·저장·붙여넣기는 전부 원본 기준 그대로. */
const SHEET_PAGE_SIZE=500;
let SHEET_PAGE=0;
let SHEET_VIEW=[];   /* 정렬·필터를 거친 전체 행 번호 (페이지 계산용) */
const sheetPageCount=()=>Math.max(1,Math.ceil(SHEET_VIEW.length/SHEET_PAGE_SIZE));
const sheetPageOf=ri=>{const p=SHEET_VIEW.indexOf(ri);return p<0?-1:Math.floor(p/SHEET_PAGE_SIZE);};
/* 그 행이 다른 페이지에 있으면 페이지를 옮겨 그린다 */
function sheetShowRow(ri){
  const p=sheetPageOf(ri);
  if(p<0||p===SHEET_PAGE)return false;
  SHEET_PAGE=p;renderSheet();return true;}
function sheetGoPage(p){
  const n=sheetPageCount();
  p=Math.max(0,Math.min(p,n-1));
  if(p===SHEET_PAGE)return;
  SHEET_PAGE=p;renderSheet();
  const w=document.querySelector('#tab-input .sheet-wrap');if(w)w.scrollTop=0;}
function renderSheetPager(){
  const box=$('sheetPager');if(!box)return;
  const n=sheetPageCount();
  box.classList.toggle('hidden',n<2);
  if(n<2){box.innerHTML='';return;}
  const cur=SHEET_PAGE;
  /* 1 … 앞뒤 2쪽 … 마지막 */
  const want=new Set([0,n-1,cur,cur-1,cur-2,cur+1,cur+2]);
  const list=[...want].filter(i=>i>=0&&i<n).sort((a,b)=>a-b);
  const from=cur*SHEET_PAGE_SIZE+1,to=Math.min(SHEET_VIEW.length,(cur+1)*SHEET_PAGE_SIZE);
  let h=`<span class="pinfo">${fmt(SHEET_VIEW.length)}행 중 ${fmt(from)}–${fmt(to)}</span>`
    +`<button type="button" data-pg="${cur-1}" ${cur===0?'disabled':''} title="이전 500행">‹</button>`;
  let prev=-1;
  list.forEach(i=>{
    if(prev>=0&&i-prev>1)h+='<span class="pgap">…</span>';
    h+=`<button type="button" data-pg="${i}" class="${i===cur?'on':''}">${i+1}</button>`;
    prev=i;});
  h+=`<button type="button" data-pg="${cur+1}" ${cur>=n-1?'disabled':''} title="다음 500행">›</button>`;
  box.innerHTML=h;
  box.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>sheetGoPage(+b.dataset.pg));}
function renderSheet(){
  const t=$('sheet'),cols=sheetCols();
  /* 예전에는 행마다 <datalist> 를 5개씩 만들었다 — 1,400행이면 7,000개 · 40,000 옵션.
     실제로는 아무 칸도 참조하지 않는 죽은 마크업이라 통째로 뺐다(렌더가 몇 배 빨라진다). */
  /* 같은 상위 조합이면 고를 수 있는 목록도 같다 — 한 번만 만들어 돌려 쓴다 */
  const OPT_MEMO=new Map();
  const optsFor=(k,r)=>{
    const i=DIM_CHAIN.indexOf(k);
    const key=k+'\u0001'+DIM_CHAIN.slice(0,i).map(p2=>r[p2]||'').join('\u0002');
    let v=OPT_MEMO.get(key);
    if(!v){v=dimOpts(k,r);OPT_MEMO.set(key,v);}
    return v;};
  const OPT_HTML=new Map();
  const optHtml=(k,r)=>{
    const i=DIM_CHAIN.indexOf(k);
    const key=k+'\u0001'+DIM_CHAIN.slice(0,i).map(p2=>r[p2]||'').join('\u0002');
    let h2=OPT_HTML.get(key);
    if(h2===undefined){
      h2=optsFor(k,r).map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join('');
      OPT_HTML.set(key,h2);}
    return h2;};
  let h='<thead><tr><th style="width:50px" class="rm">'
    +'<button id="sheetClearAll" title="입력한 일별 실적을 모두 지웁니다">✕</button></th>'
    +cols.map(c=>`<th style="min-width:${c.w||110}px" class="thsf" title="누르면 정렬 · 필터 · 끌면 열 순서 이동">`
      +`<span class="thl">${c.l}${c.type==='calc'?' ƒ':''}</span>`
      +tblMenuBtn('sheet',c.k)+`</th>`).join('')+'</tr></thead><tbody>';
  /* 정렬·필터가 걸려 있으면 그 순서·범위로만 그린다 (원본 배열은 그대로) */
  const view=tblViewIdx('sheet',SHEET,
    k=>{const c=SHEET_COLS.find(x=>x.k===k);return !!c&&(c.type==='num'||c.type==='calc');},
    (r,k)=>{const c=SHEET_COLS.find(x=>x.k===k);
      return c&&c.type==='calc'?evalFormula(c.rule,r):r[k];});
  /* 정렬·필터는 위에서 모든 행을 대상으로 끝났다 — 여기서부터는 "보는 몫"만 자른다 */
  SHEET_VIEW=view;
  const nPage=sheetPageCount();
  if(SHEET_PAGE>=nPage)SHEET_PAGE=nPage-1;
  if(SHEET_PAGE<0)SHEET_PAGE=0;
  const page=view.slice(SHEET_PAGE*SHEET_PAGE_SIZE,(SHEET_PAGE+1)*SHEET_PAGE_SIZE);
  page.forEach(ri=>{
    const r=SHEET[ri];
    /* 매칭 실패는 행 전체가 아니라 "문제가 된 칸" 만 표시한다 */
    const cIss=rowCellIssues(r),badSet=new Set(cIss.cells);
    h+=`<tr data-ri="${ri}" data-rd="${ri}">`
      +`<td class="rm">${RGRIP}<button data-del="${ri}" title="행 삭제">✕</button></td>`;
    cols.forEach((c,ci)=>{
      if(c.type==='calc'){h+=`<td class="calc mono">${fmt(evalFormula(c.rule,r))}</td>`;return;}
      /* 숫자 칸은 값이 없으면(0·미입력) 빈칸으로 둔다 · 숫자로 읽을 수 없는 값은 글자 그대로 보여 준다 */
      const v=c.type==='num'?(numBad(r[c.k])?String(r[c.k]):(+r[c.k]?fmt(r[c.k]):'')):(r[c.k]||'');
      const isBad=badSet.has(c.k);
      const cls=[c.type==='dim'?'dd':'',c.k==='date'?'dt':'',inSel(ri,ci)?'sel':'',
        isBad?'badcell':'',
        (ri===SEL.r1&&ci===SEL.c1)?'anchor':''].filter(Boolean).join(' ');
      const bt=isBad?` title="${esc((c.type==='num'?ROW_ISSUE_LABEL.num:CELL_ISSUE_LABEL[c.k])||ROW_ISSUE_LABEL[cIss.kind]||'')}"`:'';
      if(c.type==='dim'){
        /* 클릭하면 곧바로 선택 목록이 열리도록 select 사용 */
        const opts=optsFor(c.k,r);
        /* 대소문자·공백만 다른 이름은 등록된 표기 쪽이 골라진 것으로 본다 */
        const raw=r[c.k]||'';
        const cur=opts.find(o=>dimEq(c.k,o,raw))||raw;
        /* 목록은 **누를 때** 채운다 — 1,400행이면 옵션이 2만 개가 넘어 처음 그릴 때 몇 초씩 걸렸다.
           접혀 있는 동안에는 지금 값 한 줄만 있으면 화면이 똑같다. */
        h+=`<td class="${cls}" data-r="${ri}" data-c="${ci}"${bt}>`
          +`<select data-r="${ri}" data-c="${ci}" data-lazy="1">`
          +`<option value="${esc(cur)}" selected>${cur?esc(cur):'선택'}</option>`
          +`</select></td>`;
      }else if(c.k==='date'){
        /* 텍스트로 자유 입력 + 우측 달력 아이콘으로 날짜 선택 */
        h+=`<td class="${cls}" data-r="${ri}" data-c="${ci}"${bt}><span class="datecell">`
          +`<input type="text" class="dtxt" data-r="${ri}" data-c="${ci}" value="${esc(v)}" `
          +`placeholder="YYYY-MM-DD" title="8/3, 08-03, 2026-08-03 등 자유롭게 입력하면 자동 변환됩니다">`
          +`<button type="button" class="dpick" data-dp="${ri}" title="달력에서 선택">`
          +`<svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true"><rect x="1" y="2.5" width="12" height="10.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M1 6h12M4.4 1v3M9.6 1v3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></button>`
          +`<input type="date" class="dnative" data-dn="${ri}" value="${esc(/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'')}" tabindex="-1">`
          +`</span></td>`;
      }else{
        h+=`<td class="${cls}" data-r="${ri}" data-c="${ci}"${bt}><input type="text" data-r="${ri}" data-c="${ci}" value="${esc(v)}"></td>`;}
    });
    h+='</tr>';});
  t.innerHTML=h+'</tbody>';
  /* 접혀 있던 목록을 누르는 순간에만 채운다 */
  const fillSel=sel=>{
    if(!sel||!sel.dataset.lazy)return;
    delete sel.dataset.lazy;
    const ri=+sel.dataset.r,ci=+sel.dataset.c;
    const r=SHEET[ri],c=cols[ci];if(!r||!c)return;
    const cur=sel.value;
    const opts=optsFor(c.k,r);
    sel.innerHTML=`<option value="">선택</option>`+optHtml(c.k,r)
      +(cur&&!opts.includes(cur)?`<option value="${esc(cur)}">${esc(cur)}</option>`:'');
    sel.value=cur;};
  t.__fillSel=fillSel;
  /* 매칭 실패는 "기간" 만의 문제가 아니다 — 상품명·타겟팅 이름이 달라도 붙지 않는다.
     그래서 문구를 매칭 기준으로 바꾸고, 누르면 그 행으로 차례차례 데려간다. */
  const badIdx=badRowIdx();
  const nCell=badCellCount();
  const hid=SHEET.length-view.length;
  const nLine=SHEET.filter(r=>rowIssue(r)==='line').length;
  /* 숫자만 문제인 행은 "기간 밖" 으로 세지 않는다 (v78) */
  const nNum=badIdx.filter(i=>rowIssue(SHEET[i])==='num').length;
  const nDate=badIdx.length-nLine-nNum;
  $('sheetNote').innerHTML=`${SHEET.length}행`
    +(hid?` · <button type="button" class="badjump" id="sheetFilterOff" title="정렬·필터를 모두 없앱니다">필터로 ${hid}행 숨김 · 해제 ✕</button>`
      /* 정렬만 걸려 있어도 알려 준다 — 정렬 중에는 행을 끌어 옮길 수 없다 (v71) */
      :(TBL_SORT.sheet?` · <button type="button" class="badjump" id="sheetFilterOff" title="정렬을 없애고 입력한 순서로 되돌립니다">정렬 켜짐 · 해제 ✕</button>`:''))
    +` · 새 행 기본 일자 = 어제(${YESTERDAY})`
    +(badIdx.length?` · <button type="button" class="badjump" id="sheetBadJump"
        title="누를 때마다 다음 행으로 이동합니다&#10;`
        +`${nLine?`· 이름이 맞지 않는 칸 ${nLine}행`:''}${nLine&&nDate?'&#10;':''}`
        +`${nDate?`· 집행 기간 밖 ${nDate}행`:''}${(nLine||nDate)&&nNum?'&#10;':''}`
        +`${nNum?`· 숫자로 읽을 수 없는 값 ${nNum}행`:''}">매칭 안 되는 셀 ${nCell}개 ▸</button>`:'');
  {const jb=$('sheetBadJump');
   if(jb)jb.onclick=()=>jumpToBadRow();
   const fo=$('sheetFilterOff');
   if(fo)fo.onclick=()=>{delete TBL_FILTER.sheet;delete TBL_SORT.sheet;SHEET_PAGE=0;renderSheet();};}
  renderSheetPager();
  const gross=sum(SHEET.map(r=>+r.cost||0));
  $('sheetSum').innerHTML=`합계 — 노출 <b class="mono">${fmt(sum(SHEET.map(r=>+r.imp||0)))}</b> ·
    클릭 <b class="mono">${fmt(sum(SHEET.map(r=>+r.click||0)))}</b> ·
    조회 <b class="mono">${fmt(sum(SHEET.map(r=>+r.view||0)))}</b> ·
    전환 <b class="mono">${fmt(sum(SHEET.map(r=>+r.conv||0)))}</b> ·
    광고비 <b class="mono">${won(gross)}</b>`;
  /* 머리글 끝을 끌어 열 너비 조정 — 맨 앞 삭제 열 다음부터가 값 열이라 off=1 */
  enableColResize(t,cols,()=>markDirty(),1);
  /* 머리글을 끌어 열 순서 바꾸기 */
  if(typeof enableColDrag==='function')enableColDrag(t,cols,v2=>{
    SHEET_COLS=applyColOrder(SHEET_COLS,v2);renderSheet();markDirty();saveLocal();},1);
  /* 머리글 — 정렬 · 필터.
     v58: ⋮ 만이 아니라 **머리글 어디를 눌러도** 같은 메뉴가 열린다.
     (너비 손잡이 colgrip 만 예외 — 거기는 끌어서 폭을 조절하는 자리다)
     정렬·필터를 새로 걸면 보는 위치가 흐트러지므로 1쪽으로 돌려 준다. */
  const openSheetMenu=(anchor,k)=>{
    const c=SHEET_COLS.find(x=>x.k===k)||{l:k};
    openTblMenu(anchor,'sheet',k,c.l||k,SHEET,
      (r,kk)=>{const cc=SHEET_COLS.find(x=>x.k===kk);
        return cc&&cc.type==='calc'?evalFormula(cc.rule,r):r[kk];},
      ()=>{SHEET_PAGE=0;renderSheet();},
      /* 머리글에서 바로 열 숨기기 — 값은 그대로 두고 화면에서만 감춘다 (v70).
         필수 열(일자·매체명 등)은 감추지 않는다. */
      kk=>{const cc=SHEET_COLS.find(x=>x.k===kk);
        if(!cc)return;
        if(SHEET_REQ.includes(kk)){
          confirmModal('이 열은 감출 수 없습니다.',
            `${cc.l} 은(는) 라인을 찾는 데 꼭 필요한 열입니다.`,()=>{},'확인');return;}
        cc.on=false;SHEET_PAGE=0;renderSheet();
        try{markDirty();saveLocal();}catch(x){}});};
  t.querySelectorAll('th.thsf').forEach((th,i)=>{
    const c=cols[i];if(!c)return;
    th.onclick=e=>{
      if(e.target.closest('.colgrip'))return;
      e.preventDefault();e.stopPropagation();
      openSheetMenu(th.querySelector('[data-thm]')||th,c.k);};});
  /* 셀마다 리스너를 붙이면 1,400행 × 10칸 = 28,000개가 된다 — 표 하나에만 걸고 위임한다 */
  if(!t.__wired){
    t.__wired=1;
    t.addEventListener('mousedown',e=>{
      const sel=e.target.closest('select[data-lazy]');
      if(sel&&t.__fillSel)t.__fillSel(sel);
      const td=e.target.closest('td[data-r]');if(!td)return;
      const r=+td.dataset.r,c=+td.dataset.c;
      if(e.shiftKey){SEL.r2=r;SEL.c2=c;}else SEL={r1:r,c1:c,r2:r,c2:c};
      selecting=true;paintSel();});
    t.addEventListener('focusin',e=>{
      const sel=e.target.closest&&e.target.closest('select[data-lazy]');
      if(sel&&t.__fillSel)t.__fillSel(sel);});
    t.addEventListener('mouseover',e=>{
      if(!selecting)return;
      const td=e.target.closest('td[data-r]');if(!td)return;
      SEL.r2=+td.dataset.r;SEL.c2=+td.dataset.c;paintSel();});
    t.addEventListener('change',e=>{
      const el2=e.target;
      if(el2.matches('[data-dn]')){
        if(el2.value){pushUndo();SHEET[+el2.dataset.dn].date=el2.value;renderSheet();syncSheet();}
        return;}
      if(!el2.matches('input[data-c],select[data-c]'))return;
      pushUndo();
      setCell(+el2.dataset.r,sheetCols()[+el2.dataset.c].k,el2.value);renderSheet();syncSheet();});
    /* 달력 아이콘 → 네이티브 데이트피커 · 행 삭제 */
    t.addEventListener('click',e=>{
      const dp=e.target.closest('[data-dp]');
      if(dp){e.preventDefault();e.stopPropagation();
        const n=t.querySelector(`[data-dn="${dp.dataset.dp}"]`);
        if(n){if(n.showPicker)try{n.showPicker();}catch(err){n.click();}else n.click();}
        return;}
      const del=e.target.closest('[data-del]');
      if(del){pushUndo();SHEET.splice(+del.dataset.del,1);renderSheet();syncSheet();}});
  }
  /* 헤더의 ✕ · 우측 위 「데이터 모두 삭제」 = 모두 지우기 (확인 후 실행) */
  const wipeAll=()=>confirmModal('입력한 일별 실적을 모두 지울까요?',
    `${fmt(SHEET.length)}행이 모두 사라집니다. 되돌리려면 Ctrl+Z 를 누르세요.`,
    ()=>{pushUndo();SHEET.length=0;SHEET_PAGE=0;
      delete TBL_FILTER.sheet;delete TBL_SORT.sheet;
      /* 시트가 채웠던 숫자도 함께 비운다 (v78 — 예전에는 buildFacts 만 해서 대시보드에 그대로 남았다) */
      renderSheet();applySheet();buildFacts();renderAll();
      try{markDirty();saveLocal();}catch(e){}},'모두 지우기');
  const ca=$('sheetClearAll');
  if(ca)ca.onclick=wipeAll;
  {const wb=$('sheetWipe');if(wb)wb.onclick=wipeAll;}
  /* 화면을 아래로 내려도 머리글이 위에 붙어 있게 (v70) */
  try{if(typeof mountFloatHead==='function')mountFloatHead(t);}catch(e){}
  /* 맨 왼쪽 칸을 끌어 행 순서 바꾸기 (v71).
     머리글로 정렬해 둔 상태에서는 보이는 순서와 실제 순서가 달라 엉뚱한 자리로 가므로 막는다. */
  enableRowMove(t,()=>({
    why:()=>TBL_SORT.sheet?'머리글 정렬이 켜져 있어 보이는 순서와 실제 순서가 다릅니다. 표 위의 「정렬 켜짐 · 해제 ✕」를 누른 뒤 옮겨 주세요.':'',
    apply:(from,to)=>{pushUndo();moveItem(SHEET,from,to);
      renderSheet();syncSheet();try{markDirty();}catch(e){}}}));
}
/* 선택 표시는 "지금 칠해진 칸"만 지우고 새로 칠한다 — 매번 2만 칸을 훑지 않게 */
let SEL_PAINTED=[];
function paintSel(){
  const t=$('sheet');if(!t)return;
  SEL_PAINTED.forEach(td=>td.classList.remove('sel','anchor'));
  SEL_PAINTED=[];
  const r1=Math.min(SEL.r1,SEL.r2),r2=Math.max(SEL.r1,SEL.r2);
  const c1=Math.min(SEL.c1,SEL.c2),c2=Math.max(SEL.c1,SEL.c2);
  const tb=t.tBodies[0];if(!tb)return;
  for(let r=r1;r<=r2;r++){
    const tr=tb.querySelector(`tr[data-ri="${r}"]`);if(!tr)continue;
    for(let c=c1;c<=c2;c++){
      const td=tr.querySelector(`td[data-c="${c}"]`);if(!td)continue;
      td.classList.add('sel');
      if(r===SEL.r1&&c===SEL.c1)td.classList.add('anchor');
      SEL_PAINTED.push(td);}}}
/* 사용자가 어떻게 입력하든 YYYY-MM-DD 로 정규화 (연도 생략 시 캠페인 기준 연도) */
function normDate(raw,fallback){
  const s=String(raw||'').trim();
  if(!s)return fallback||'';
  const baseY=new Date(CAMPAIGN.today+'T00:00:00').getFullYear();
  const p=s.replace(/[.\/\s]+/g,'-').replace(/[년월]/g,'-').replace(/일/g,'').replace(/-+$/,'').split('-').filter(x=>x!=='');
  const pad=n=>String(n).padStart(2,'0');
  let y,m,d;
  if(p.length>=3){y=+p[0];m=+p[1];d=+p[2];if(y<100)y+=2000;}
  else if(p.length===2){y=baseY;m=+p[0];d=+p[1];}
  else if(/^\d{8}$/.test(s)){y=+s.slice(0,4);m=+s.slice(4,6);d=+s.slice(6,8);}
  else if(/^\d{4}$/.test(s)){y=baseY;m=+s.slice(0,2);d=+s.slice(2,4);}
  else return fallback||'';
  if(!(m>=1&&m<=12&&d>=1&&d<=31))return fallback||'';
  return `${y}-${pad(m)}-${pad(d)}`;
}
function setCell(i,k,raw){
  const r=SHEET[i];if(!r)return;
  const col=SHEET_COLS.find(c=>c.k===k);if(!col||col.type==='calc')return;
  /* 숫자 — 불러오기와 같은 규칙(cleanNum): (1,000) → −1000 · 1.2E+03 → 1200.
     읽을 수 없는 글자는 0 으로 바꾸지 않고 그대로 두어 그 칸을 붉게 표시한다 (v78) */
  if(col.type==='num'){const n=cleanNum(raw);r[k]=n===null?0:isNaN(n)?String(raw).trim():n;}
  else if(col.type==='dim'){const v=String(raw).trim();
    r[k]=dimOpts(k,r).includes(v)?v:'';}
  else if(k==='date')r[k]=normDate(raw,r.date);
  else r[k]=String(raw).trim();
  const ix=DIM_CHAIN.indexOf(k);
  if(ix>=0)DIM_CHAIN.slice(ix+1).forEach(p=>{if(r[p]&&!dimOpts(p,r).includes(r[p]))r[p]='';});}
/* 숫자 칸은 0이 아니라 빈칸으로 시작한다 (0과 미입력을 구분) */
const blankRow=()=>{const o={date:YESTERDAY,landing:''};DIM_CHAIN.forEach(k=>o[k]='');
  numKeys().forEach(k=>o[k]='');return o;};
const addRow=n=>{pushUndo();for(let i=0;i<(n||1);i++)SHEET.push(blankRow());
  renderSheet();
  /* 새로 넣은 행이 마지막 쪽에 있으면 그 쪽으로 넘겨 준다 (v58) */
  try{sheetShowRow(SHEET.length-1);}catch(e){}
  syncSheet();};
const sheetActive=()=>!$('tab-input').classList.contains('hidden')&&document.querySelector('#sheet td.sel');
/* ⚠ 붙여넣기·복사는 문서 전체에서 받는다. 그런데 같은 탭에는 **운영 이슈** 입력 칸도 있어서,
   거기에 붙여넣어도 시트에 마지막으로 골라 둔 칸(보통 A1)이 덮어써지고 있었다 (v58).
   시트 밖의 입력 칸에서 일어난 일이면 손대지 않는다. */
const pasteIntoSheet=e=>{
  if(!sheetActive())return false;
  const t=e.target;
  const fld=t&&t.closest?t.closest('input,textarea,select,[contenteditable="true"]'):null;
  if(fld&&!fld.closest('#sheet'))return false;
  return true;};

/* ===== 실행 취소 / 다시 실행 (Ctrl+Z · Ctrl+Y) ===== */
const UNDO=[],REDO=[],UNDO_MAX=60;
const snapSheet=()=>JSON.parse(JSON.stringify({rows:SHEET,sel:SEL}));
function pushUndo(){UNDO.push(snapSheet());if(UNDO.length>UNDO_MAX)UNDO.shift();REDO.length=0;markDirty();}
function applySnap(s){SHEET=s.rows.map(r=>({...r}));SEL={...s.sel};renderSheet();syncSheet();}
function undoSheet(){if(!UNDO.length)return false;REDO.push(snapSheet());applySnap(UNDO.pop());return true;}
function redoSheet(){if(!REDO.length)return false;UNDO.push(snapSheet());applySnap(REDO.pop());return true;}

/* ===== 자동 저장 (마지막 입력 후 10분 이상 추가 입력이 없으면 스냅샷 저장) ===== */
const AUTOSAVE_MIN=10;
let DIRTY_AT=null,autosaveTimer=null;
/* ⚠ 예전 이름은 markDirty 였는데 09-cloud 의 markDirty(클라우드 자동 저장)와 이름이 겹쳐
   이쪽이 통째로 덮여 있었다 → 입력 히스토리가 늘 비고 로컬 백업도 안 됐다 (v78).
   이제 09 의 markDirty 가 이 함수를 불러 준다. */
function sheetDirty(){
  DIRTY_AT=Date.now();
  clearTimeout(autosaveTimer);
  /* 입력이 끝나고 AUTOSAVE_MIN 분 동안 더 입력이 없으면 그 시점의 표를 히스토리에 남긴다 (안내 문구와 같은 규칙) */
  autosaveTimer=setTimeout(()=>commitSnapshot('자동 저장'),AUTOSAVE_MIN*60000);
  /* 상태 문구(#saveState)는 건드리지 않는다 — 엑셀 불러오기 결과 안내를 덮어쓰면 안 된다 */
  try{if(typeof saveLocal==='function')saveLocal();}catch(e){}
}
/* 입력자 = 지금 로그인한 사람 (예전에는 시안용 이름이 박혀 있었다) — 입력 · 예상 효율 히스토리 공용 */
function histWho(){
  let who='게스트',org='';
  try{const u=CLOUD&&CLOUD.user;
    if(u)who=(u.user_metadata&&(u.user_metadata.full_name||u.user_metadata.name))||u.email||who;
    org=CLOUD&&CLOUD.shareView?'뷰어 코드':(u?'시행사':'데모');}catch(e){}
  return {who,org};}
function commitSnapshot(kind){
  if(!DIRTY_AT)return;
  const now=new Date();
  const rows=JSON.parse(JSON.stringify(SHEET));
  /* 표가 바뀌지 않았으면(설정만 바뀐 경우) 같은 시점을 또 쌓지 않는다 */
  if(SHEET_HIST[0]&&JSON.stringify(SHEET_HIST[0].rows)===JSON.stringify(rows)){DIRTY_AT=null;return;}
  const {who,org}=histWho();
  SHEET_HIST.unshift({t:now,who,org,kind,rows});
  if(SHEET_HIST.length>40)SHEET_HIST.pop();
  DIRTY_AT=null;
  const el2=$('saveState');if(el2)el2.textContent=`${kind} ${hhmm(now)}`;
}
const hhmm=d=>`${dFull(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
/* 입력 히스토리 — 실제로 저장·반영할 때만 쌓인다 (예시 값 없음) */
let SHEET_HIST=[];
document.addEventListener('paste',e=>{
  if(!pasteIntoSheet(e))return;
  const txt=(e.clipboardData||window.clipboardData).getData('text');if(!txt)return;
  e.preventDefault();pushUndo();
  const cols=sheetCols();
  const grid=txt.replace(/\r/g,'').replace(/\n+$/,'').split('\n').map(l=>l.split('\t'));
  const r0=Math.min(SEL.r1,SEL.r2),c0=Math.min(SEL.c1,SEL.c2);
  const rN=Math.abs(SEL.r2-SEL.r1)+1,cN=Math.abs(SEL.c2-SEL.c1)+1;
  if(grid.length===1&&grid[0].length===1){
    for(let r=0;r<rN;r++)for(let c=0;c<cN;c++){
      while(SHEET.length<=r0+r)SHEET.push(blankRow());
      if(cols[c0+c])setCell(r0+r,cols[c0+c].k,grid[0][0]);}
  }else{
    grid.forEach((line,dr)=>line.forEach((cell,dc)=>{
      const ri=r0+dr,ci=c0+dc;if(!cols[ci])return;
      while(SHEET.length<=ri)SHEET.push(blankRow());
      setCell(ri,cols[ci].k,cell);}));
    SEL={r1:r0,c1:c0,r2:r0+grid.length-1,c2:c0+grid[0].length-1};}
  renderSheet();syncSheet();});
document.addEventListener('copy',e=>{
  if(!pasteIntoSheet(e))return;
  const cols=sheetCols();
  const r0=Math.min(SEL.r1,SEL.r2),r1=Math.max(SEL.r1,SEL.r2);
  const c0=Math.min(SEL.c1,SEL.c2),c1=Math.max(SEL.c1,SEL.c2);
  let out=[];
  for(let r=r0;r<=r1;r++){let row=[];
    for(let c=c0;c<=c1;c++)row.push(SHEET[r]?(SHEET[r][cols[c].k]??''):'');
    out.push(row.join('\t'));}
  e.clipboardData.setData('text/plain',out.join('\n'));e.preventDefault();});
document.addEventListener('mouseup',()=>selecting=false);
/* ===== 키보드 — 실행 취소/다시 실행 · 방향키 이동 · Shift+방향키 범위 확장 ===== */
/* 편집 중인 칸의 원래 값을 기억해 둔다 (ESC 로 되돌리기 위해) */
document.addEventListener('focusin',e=>{
  const t=e.target;
  if(t&&t.closest&&t.closest('#sheet td')&&(t.tagName==='INPUT'||t.tagName==='SELECT'))
    t.dataset.orig=t.value;});
document.addEventListener('keydown',e=>{
  if($('tab-input').classList.contains('hidden'))return;
  /* Enter · ESC — 커서를 없애고 그 칸을 "선택된 상태"로만 남긴다.
     Enter 는 입력한 값을 반영하고, ESC 는 편집을 시작하기 전 값으로 되돌린다. */
  if(e.key==='Enter'||e.key==='Escape'){
    const ae=document.activeElement;
    const cell=ae&&ae.closest?ae.closest('#sheet td'):null;
    if(cell){
      e.preventDefault();e.stopPropagation();
      if(e.key==='Escape'&&ae.dataset.orig!==undefined)ae.value=ae.dataset.orig;
      const r=+cell.dataset.r,c=+cell.dataset.c;
      ae.blur();
      if(isFinite(r)&&isFinite(c)){SEL={r1:r,c1:c,r2:r,c2:c};paintSel();}
      return;}}
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undoSheet();return;}
  if(mod&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();redoSheet();return;}
  const ae0=document.activeElement;
  const typing0=ae0&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae0.tagName);
  const maxR0=SHEET.length-1,maxC0=sheetCols().length-1;
  const cl0=(v,mx)=>Math.max(0,Math.min(v,mx));
  const after=()=>{sheetShowRow(SEL.r2);paintSel();
    const cell=document.querySelector(`#sheet td[data-r="${SEL.r2}"][data-c="${SEL.c2}"]`);
    if(cell)cell.scrollIntoView({block:'nearest',inline:'nearest'});};
  /* 고른 칸(들) 비우기 (v70) */
  if((e.key==='Delete'||e.key==='Backspace')&&!typing0&&document.querySelector('#sheet td.sel')){
    e.preventDefault();pushUndo();
    const cols=sheetCols();
    const r0=Math.min(SEL.r1,SEL.r2),r1=Math.max(SEL.r1,SEL.r2);
    const c0=Math.min(SEL.c1,SEL.c2),c1=Math.max(SEL.c1,SEL.c2);
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(cols[c])setCell(r,cols[c].k,'');
    renderSheet();syncSheet();return;}
  /* Home · End — 맨 왼쪽 / 맨 오른쪽 칸으로 (Ctrl 과 함께면 첫 줄 · 마지막 줄까지) (v70) */
  if((e.key==='Home'||e.key==='End')&&!typing0&&document.querySelector('#sheet td.sel')){
    e.preventDefault();
    const c=e.key==='Home'?0:maxC0;
    const r=mod?(e.key==='Home'?0:maxR0):(e.shiftKey?SEL.r2:SEL.r1);
    if(e.shiftKey){SEL.r2=r;SEL.c2=c;}else SEL={r1:r,c1:c,r2:r,c2:c};
    after();return;}
  const ARROW={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
  if(!ARROW[e.key])return;
  if(!document.querySelector('#sheet td.sel'))return;
  const ae=document.activeElement;
  /* 텍스트 입력 중에는 좌우 방향키를 커서 이동에 양보하고, 위·아래만 셀 이동으로 쓴다 */
  const typing=ae&&(ae.tagName==='INPUT'&&ae.type==='text');
  if(typing&&!e.shiftKey&&!mod&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return;
  e.preventDefault();
  const [dr,dc]=ARROW[e.key];
  const maxR=maxC0>=0?SHEET.length-1:0,maxC=sheetCols().length-1;
  const cl=cl0;
  /* Ctrl+방향키 — 그 방향 끝까지 한 번에 (v70) */
  if(mod){
    const nr=dr<0?0:dr>0?maxR:(e.shiftKey?SEL.r2:SEL.r1);
    const nc=dc<0?0:dc>0?maxC:(e.shiftKey?SEL.c2:SEL.c1);
    if(e.shiftKey){SEL.r2=nr;SEL.c2=nc;}else SEL={r1:nr,c1:nc,r2:nr,c2:nc};
    after();return;}
  if(e.shiftKey){SEL.r2=cl(SEL.r2+dr,maxR);SEL.c2=cl(SEL.c2+dc,maxC);}
  else{const r=cl(SEL.r1+dr,maxR),c=cl(SEL.c1+dc,maxC);SEL={r1:r,c1:c,r2:r,c2:c};}
  /* 방향키로 500행 경계를 넘으면 쪽도 같이 넘긴다 (v58) */
  sheetShowRow(SEL.r2);
  paintSel();
  const cell=document.querySelector(`#sheet td[data-r="${SEL.r2}"][data-c="${SEL.c2}"]`);
  if(cell){cell.scrollIntoView({block:'nearest',inline:'nearest'});
    if(!e.shiftKey){const f=cell.querySelector('input,select');if(f)f.focus();}}
});
/* 시트에 적힌 값을 라인별 · 날짜별 실적으로 옮긴다.
   · 예전에는 행의 일자를 무시하고 전부 "마지막 경과일" 한 칸에만 넣어서
     여러 날을 입력해도 하루치만 잡히고 나머지가 사라졌다 → 이제 행의 일자대로 넣는다
   · 소진비용은 Gross 로 적으므로 그 라인의 수수료로 Net 을 역산해 담는다
     (이걸 안 해서 금액이 대시보드 어디에도 안 잡혔다)
   · 시트에 나오는 (라인 × 날짜) 칸만 덮어쓴다 — 적지 않은 날의 값은 건드리지 않는다 */
/* ===== 모델 토글 (v221) =====
   한 라인 안에 여러 모델 소재(i5 A안 · iX A안 …)를 섞어 집행한 캠페인용.
   캠페인 설정 CAMPAIGN.models(예: ['i5','iX'])가 있으면 조회 기간 옆에 [전체 | i5 | iX] 토글이 생긴다.
   모델을 고르면 소재 이름이 그 모델로 시작하는 행만 실적으로 담는다(소재가 없는 행 = 모델 공통은 빠진다).
   목표 · 예산은 라인마다 '그 모델이 쓴 소진비용 비중'만큼 나눠 보여 준다 — 저장할 때는 원래 값으로 되돌린다 */
const MODEL={sel:'all'};
const campModels=()=>{const m=(typeof CAMPAIGN!=='undefined'&&Array.isArray(CAMPAIGN.models))?CAMPAIGN.models:[];
  return m.map(x=>String(x||'').trim()).filter(Boolean);};
const rowModel=r=>{const n=String(r.creative==null?'':r.creative).trim();
  return campModels().find(m=>n===m||n.startsWith(m+' ')||n.startsWith(m+'_'))||'';};
function modelRestore(){LINES.forEach(l=>{if(l.__mo){l.gross=l.__mo.gross;l.e=l.__mo.e;delete l.__mo;}});}
function modelScale(){
  modelRestore();
  if(MODEL.sel==='all'||!campModels().includes(MODEL.sel)){MODEL.sel='all';return;}
  const all=new Map(),sel=new Map();
  SHEET.forEach(r=>{const l=rowLine(r);if(!l)return;const c=+r.cost||0;
    all.set(l.id,(all.get(l.id)||0)+c);if(rowModel(r)===MODEL.sel)sel.set(l.id,(sel.get(l.id)||0)+c);});
  LINES.forEach(l=>{const a=all.get(l.id)||0;if(!a)return;const s=(sel.get(l.id)||0)/a;
    l.__mo={gross:l.gross,e:l.e};
    l.gross=(+l.gross||0)*s;
    const e={};Object.keys(l.e||{}).forEach(k=>{const v=l.e[k];e[k]=(typeof v==='number')?v*s:v;});l.e=e;});}
function setModel(v){
  MODEL.sel=v||'all';document.body.classList.toggle('mdl-on',MODEL.sel!=='all');
  /* 큰 캠페인은 다시 그리는 데 몇 초 걸림 — 버튼부터 바로 바꾸고 '계산 중' 표시 후 그린다 (v222) */
  document.querySelectorAll('.mdlseg button').forEach(b=>b.classList.toggle('on',b.dataset.m===MODEL.sel));
  document.body.classList.add('mdl-busy');
  setTimeout(()=>{try{applySheet();}catch(e){console.error(e);} /* applySheet 안에서 buildFacts 까지 함 */
    try{renderEverything();}catch(e){console.error(e);}
    document.body.classList.remove('mdl-busy');},30);}
function applySheet(){
  modelScale();
  const bucket=new Map();
  /* 라인 × 날짜 × 소재 — 소재별 실적을 적힌 그대로 담아 둔다 (v55) */
  const cbucket=new Map();
  const crName=new Map();                 /* 소재 열쇠 → 시트에 적힌 표기 */
  const zeroV=()=>{const v={};AMET.forEach(m=>v[m]=0);return v;};
  /* 랜딩 페이지별 몫 (v99) — 라인 × 날짜 × (소재 | '*'=라인 전체) × 랜딩.
     행마다 랜딩이 적혀 있으면 대시보드에서 랜딩 페이지로 나눠 볼 수 있다 (buildFacts 가 이 비율로 쪼갠다) */
  const lbucket=new Map();
  const ldays=new Map(),lcnt=new Map();
  /* 랜딩 표기 통일 (v101) — 띄어쓰기 · 대소문자 · 하이픈만 다른 표기는 표에서 가장 많이 쓴 표기 하나로 */
  const LAND_CANON=new Map();{const cnt=new Map();
    SHEET.forEach(r=>{const t=String(r.landing==null?'':r.landing).trim();if(!t)return;const k=landKey(t);
      let m=cnt.get(k);if(!m){m=new Map();cnt.set(k,m);}m.set(t,(m.get(t)||0)+1);});
    cnt.forEach((m,k)=>{let best='',bv=-1;m.forEach((v,t)=>{if(v>bv){bv=v;best=t;}});LAND_CANON.set(k,best);});}
  const addL=(l,i,ck,ln,r,fee,w)=>{const k=l.id+'\u0001'+i+'\u0001'+ck;let b=lbucket.get(k);
    if(!b){b={l,i,ck,m:new Map()};lbucket.set(k,b);}
    let v=b.m.get(ln);if(!v){v=zeroV();b.m.set(ln,v);}addV(v,r,fee,w);};
  const addV=(v,r,fee,w)=>{AMET.forEach(m=>{
    let x=+r[m]||0;
    /* Gross 소진비용 → Net */
    if(m==='net'&&!x&&r.cost)x=(+r.cost||0)*(1-fee);
    if(x)v[m]+=x*w;});};
  const mSel=MODEL.sel!=='all'?MODEL.sel:'';
  SHEET.forEach(r=>{
    if(mSel&&rowModel(r)!==mSel)return;
    const l=rowLine(r);if(!l)return;
    const i=dIdx(r.date);if(!(i>=0&&i<TOTAL_DAYS))return;
    const fee=feeOf(l);
    const k=l.id+'\u0001'+i;
    let b=bucket.get(k);
    if(!b){b={l,i,v:zeroV()};bucket.set(k,b);}
    addV(b.v,r,fee,1);
    /* 소재 칸이 비어 있는 행은 소재별 집계에서 뺀다 — 그 날 다른 행에 소재가 적혀 있으면
       라인 합계를 소재 비율대로 다시 나눠 담으므로 숫자가 사라지지는 않는다 */
    const cn=String(r.creative==null?'':r.creative).trim();
    const lnRaw=String(r.landing==null?'':r.landing).trim();
    const ln=lnRaw?(LAND_CANON.get(landKey(lnRaw))||lnRaw):'';
    addL(l,i,'*',ln,r,fee,1);
    /* 이 라인에 행이 있는 날 · 가장 많이 적힌 랜딩 (v103.1) — 행이 하나도 없는 날(집행 전 · 후)의 0 실적이
       '(랜딩 미입력)' 줄로 따로 보이지 않게, 그런 날은 이 라인의 주 랜딩으로 둔다 */
    if(!ldays.has(l.id))ldays.set(l.id,new Set());ldays.get(l.id).add(i);
    if(ln){let m=lcnt.get(l.id);if(!m){m=new Map();lcnt.set(l.id,m);}m.set(ln,(m.get(ln)||0)+1);}
    if(!cn)return;
    /* 한 칸에 여러 소재를 몰아 적었으면(등록된 이름들의 조합) 고르게 나눈다 */
    let names=[cn];
    const reg=lineCreatives(l);
    if(!reg.some(x=>dimKey(x)===dimKey(cn))){
      const parts=parseMulti(cn);
      if(parts.length>1&&parts.every(p=>reg.some(x=>dimKey(x)===dimKey(p))))names=parts;}
    names.forEach(nm=>{
      const ck=dimKey(nm);
      if(!crName.has(ck))crName.set(ck,nm);
      const k2=k+'\u0001'+ck;
      let b2=cbucket.get(k2);
      if(!b2){b2={l,i,ck,v:zeroV()};cbucket.set(k2,b2);}
      addV(b2.v,r,fee,1/names.length);
      addL(l,i,ck,ln,r,fee,1/names.length);});});
  const touched=new Set();
  /* ⚠ 지난번 시트가 채웠던 칸을 먼저 비운다 (v78).
     예전에는 지금 시트에 있는 칸만 덮어써서, 행을 지우거나 「모두 지우기」 해도 대시보드 숫자가 그대로 남았다
     (클라우드 저장은 시트만 올리므로 새로고침하면 맞았지만 그 전까지 화면 · 리포트 엑셀이 틀렸다).
     시트가 채우지 않은 칸(샘플의 예시 실적 등)은 건드리지 않는다. */
  if(SHEET_COVER)SHEET_COVER.forEach(key=>{
    const p=key.split('\u0001'),l=LINES.find(x=>x.id===p[0]);if(!l||!l.daily)return;
    const i=dIdx(p[1]);if(!(i>=0&&i<TOTAL_DAYS))return;
    AMET.forEach(m=>{const a=l.daily[m];if(Array.isArray(a)&&i<a.length)a[i]=0;});
    touched.add(l);});
  const cover=new Set();
  bucket.forEach(b=>{
    touched.add(b.l);cover.add(b.l.id+'\u0001'+iso(ALLDATES[b.i]));
    AMET.forEach(m=>{
      if(!Array.isArray(b.l.daily[m]))b.l.daily[m]=[];
      while(b.l.daily[m].length<TOTAL_DAYS)b.l.daily[m].push(0);
      b.l.daily[m][b.i]=b.v[m];});});
  SHEET_COVER=cover;
  touched.forEach(l=>AMET.forEach(m=>{l.a[m]=sum(l.daily[m]||[]);}));
  /* ---- 소재별 실적 (v55) ----
     예전에는 라인 합계만 담고 소재 비중(share) 하나로 나눠 추정했다. 그래서
     ① 같은 라인 안의 소재가 전부 같은 CTR · CPC 로 나왔고
     ② 시트에 소재가 하나만 적혀 있어도 등록된 소재 수만큼 쪼개졌다
        (크리테오 키비주얼 1개가 3개로 보이던 문제)
     이제는 적힌 숫자를 그대로 날짜별로 들고 있다가 buildFacts 에서 지표마다 따로 쓴다. */
  LINES.forEach(l=>{l.cdaily=null;l.cdet=null;l.lsplit=null;
    l.ldays=ldays.get(l.id)||null;
    let best='',bv=0;(lcnt.get(l.id)||new Map()).forEach((v,k)=>{if(v>bv){bv=v;best=k;}});l.landDom=best;});
  /* 랜딩이 하나도 안 적힌 묶음은 나누지 않는다 (라인에 적어 둔 랜딩 그대로) */
  lbucket.forEach(b=>{if(b.m.size===1&&b.m.has(''))return;
    if(!b.l.lsplit)b.l.lsplit=new Map();b.l.lsplit.set(b.i+'\u0001'+b.ck,b.m);});
  cbucket.forEach(b=>{
    const l=b.l;
    if(!l.cdaily){l.cdaily={};l.cdet=new Array(TOTAL_DAYS).fill(false);}
    let st=l.cdaily[b.ck];
    if(!st){st={};AMET.forEach(m=>st[m]=new Array(TOTAL_DAYS).fill(0));l.cdaily[b.ck]=st;}
    AMET.forEach(m=>{st[m][b.i]+=b.v[m];});
    l.cdet[b.i]=true;});
  /* 시트에만 있고 예상 효율에는 없는 소재도 자리를 만들어 준다 —
     안 그러면 그 소재의 실적이 다른 소재로 잘못 넘어간다 */
  touched.forEach(l=>{
    if(!l.cdaily)return;
    Object.keys(l.cdaily).forEach(ck=>{
      if(!AMET.some(m=>sum(l.cdaily[ck][m])>0))return;
      ensureCreative(l,crName.get(ck)||ck);});});
  /* 전체 비중(share) 도 소재별 실적에 맞춰 둔다 —
     소재가 적히지 않은 날의 배분과 예산 정렬에 쓰인다 */
  touched.forEach(l=>{
    if(!l.cdaily)return;
    const cs=CREATIVES.filter(c=>c.lid===l.id);
    if(!cs.length)return;
    const base=kpiOf(l);
    const wOf=c=>{const st=l.cdaily[dimKey(c.name)];
      if(!st)return 0;
      return sum(st[base]||[])||sum(st.imp||[])||sum(st.net||[])||0;};
    const ws=cs.map(wOf),tot=sum(ws);
    if(tot>0)cs.forEach((c,i2)=>c.share=ws[i2]/tot);});
  buildFacts();
  return touched.size;
}
/* 시트를 고치면 따로 저장하지 않아도 대시보드에 바로 반영된다 (짧게 모아서 한 번에) */
let SHEET_APPLY_T=null;
function syncSheet(){
  clearTimeout(SHEET_APPLY_T);
  SHEET_APPLY_T=setTimeout(()=>{applySheet();renderAll();
    try{if(typeof saveLocal==='function')saveLocal();}catch(e){}},220);
}
function saveRows(){applySheet();renderAll();switchTab('dash');}
/* 운영 이슈 — 시작일·종료일은 달력에서 고르고, 대상·유형 없이 내용만 적는다.
   행마다 저장 버튼을 두어 적은 내용이 바로 반영된 것을 눈으로 확인할 수 있게 했다. */
/* 운영 이슈 — 저장된 줄과 고친 줄을 눈으로 가른다 (v58).
   예전에는 이미 저장된 줄에도 '저장' 버튼이 그대로 있어서 안 누른 것처럼 보였다. */
const issueSig=is=>JSON.stringify([is.s||'',is.e||'',is.txt||'']);
const issueDirty=is=>is.__sig!==issueSig(is);
function markIssuesSaved(){try{ISSUES.forEach(is=>{is.__sig=issueSig(is);});}catch(e){}}
markIssuesSaved();   /* 처음 들어 있는 이슈도 '저장된 상태'로 시작한다 */
function paintIssueBtn(i){
  const t=$('tblIssue');if(!t)return;
  const b=t.querySelector(`[data-issave="${i}"]`);if(!b)return;
  const is=ISSUES[i];if(!is)return;
  const dirty=issueDirty(is);
  b.disabled=!dirty;
  b.classList.toggle('primary',dirty);
  b.classList.toggle('done',!dirty);
  b.textContent=dirty?'저장':'✓ 저장 완료';
  b.title=dirty?'이 줄의 바뀐 내용을 저장합니다':'저장되어 있습니다 — 고치면 다시 저장할 수 있습니다';
}
function renderIssues(){
  let h=`<thead><tr><th style="width:150px">시작일</th><th style="width:150px">종료일</th>
    <th>이슈 내용</th><th style="width:118px"></th></tr></thead><tbody>`;
  ISSUES.forEach((is,i)=>{
    h+=`<tr><td><input type="date" value="${esc(is.s||'')}" data-is="${i}" data-k="s"
          min="${campStart()}" max="${campEnd()}"></td>
      <td><input type="date" value="${esc(is.e||'')}" data-is="${i}" data-k="e"
          min="${campStart()}" max="${campEnd()}"></td>
      <td><input class="txt" value="${esc(is.txt)}" data-is="${i}" data-k="txt"
          placeholder="예: 소재 교체로 초기 학습 구간"></td>
      <td style="white-space:nowrap">
        <button class="btn sm" data-issave="${i}">저장</button>
        <button class="btn sm danger" data-isdel="${i}" title="이 줄을 삭제합니다" style="margin-left:4px">✕</button>
      </td></tr>`;});
  const t=$('tblIssue');t.innerHTML=h+'</tbody>';
  const c=$('issueCount');if(c)c.textContent=`${ISSUES.length}건 등록됨`;
  /* 값이 바뀌는 즉시 그 줄의 버튼만 다시 칠한다 (input 은 타이핑 중에도 온다) */
  const touch=e=>{
    const i=+e.target.dataset.is;
    ISSUES[i][e.target.dataset.k]=e.target.value;
    paintIssueBtn(i);};
  t.querySelectorAll('[data-is]').forEach(inp=>{
    inp.oninput=touch;
    inp.onchange=e=>{touch(e);renderDaily();try{markDirty();}catch(x){}};});
  t.querySelectorAll('[data-issave]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.issave;
    const tr=b.closest('tr');
    tr.querySelectorAll('[data-is]').forEach(inp=>{
      ISSUES[+inp.dataset.is][inp.dataset.k]=inp.value;});
    ISSUES[i].__sig=issueSig(ISSUES[i]);
    renderDaily();renderIssueAlert&&renderIssueAlert();
    try{markDirty();saveLocal();}catch(x){}
    paintIssueBtn(i);});
  t.querySelectorAll('[data-isdel]').forEach(b=>b.onclick=()=>{
    ISSUES.splice(+b.dataset.isdel,1);renderIssues();renderDaily();
    try{markDirty();saveLocal();}catch(x){}});
  ISSUES.forEach((_,i)=>paintIssueBtn(i));
  applyIssueFold();
}
/* 5건까지는 펼쳐 두고, 그보다 많으면 접어 둔다 */
const ISSUE_OPEN_MAX=5;
let ISSUE_FOLD_TOUCHED=false;
function applyIssueFold(){
  if(ISSUE_FOLD_TOUCHED)return;
  const box=$('issueBox'),btn=$('issueFold');
  if(!box||!btn)return;
  const open=ISSUES.length<=ISSUE_OPEN_MAX;
  box.classList.toggle('hidden',!open);
  btn.textContent=open?'▴ 접기':`▾ 펼치기 (${ISSUES.length}건)`;
}
function openHistory(){
  const rowsOf=hs=>{
    if(hs.rows)return hs.rows;
    /* 시드 시점은 당시 라인 일별 실적으로 재구성 */
    const di=Math.max(0,Math.min(Math.round((hs.t-d0)/DAY),ELAPSED-1));
    return LINES.map(l=>{const v=l.daily.view[di]||0;
      const o={date:iso(ALLDATES[di]),segment:l.segment,media:l.media,product:l.product,target:l.target,line:l.line};
      AMET.forEach(m=>o[m]=l.daily[m][di]||0);
      o.v3=Math.round(v*1.9);o.v15=Math.round(v*.62);o.v30=Math.round(v*.41);
      o.q25=Math.round(v*.78);o.q50=Math.round(v*.55);o.q75=Math.round(v*.38);o.q100=Math.round(v*.29);
      return o;});};
  let h=`<div class="notice" style="margin-bottom:12px"><span>ⓘ</span>
      <div><b>자동 저장 규칙</b> — 입력이 끝나고 <b>${AUTOSAVE_MIN}분 이상</b> 추가 입력이 없으면 그 시점의 표를 자동으로 저장합니다.
      매 수정마다 저장하지는 않습니다. 되돌리면 그 시점의 표가 그대로 복원되고, 지금 표는 실행 취소(Ctrl+Z)로 다시 돌아올 수 있습니다.</div>
    </div>
    <table class="tbl lite" style="background:#fff;border-radius:10px;overflow:hidden"><thead><tr>
      <th style="width:160px">반영 완료 시각</th><th style="width:96px">입력자</th><th style="width:104px">소속</th>
      <th style="width:70px">행 수</th><th>노출</th><th>클릭</th><th>조회</th><th>전환</th><th>광고비</th>
      <th style="width:104px">상태</th><th style="width:118px"></th></tr></thead><tbody>`;
  if(!SHEET_HIST.length)
    h+='<tr><td colspan="11" class="hint" style="padding:20px">아직 저장된 시점이 없습니다. '
      +'표를 입력하고 저장하면 여기에 쌓입니다.</td></tr>';
  SHEET_HIST.forEach((hs,n)=>{
    const rs=rowsOf(hs);
    const g=k=>sum(rs.map(r=>+r[k]||0));
    const cost=sum(rs.map(r=>+r.cost||0));
    h+=`<tr><td class="mono">${hhmm(hs.t)}</td><td>${esc(hs.who)}</td><td>${esc(hs.org)}</td>
      <td class="mono">${rs.length}</td><td class="mono">${fmt(g('imp'))}</td><td class="mono">${fmt(g('click'))}</td>
      <td class="mono">${fmt(g('view'))}</td><td class="mono">${fmt(g('conv'))}</td><td class="mono">${won(cost)}</td>
      <td><span class="tagchip ${hs.kind==='자동 저장'?'':'on'}">${hs.kind}</span></td>
      <td><button class="btn sm" data-rb="${n}">이 시점으로 되돌리기</button></td></tr>`;});
  openModal('입력 히스토리',h+'</tbody></table>','<button class="btn" data-close>닫기</button>',{w:1140});
  $('modalHost').querySelectorAll('[data-rb]').forEach(b=>b.onclick=()=>{
    const hs=SHEET_HIST[+b.dataset.rb];
    confirmModal(`${hhmm(hs.t)} 시점으로 되돌릴까요?`,
      '지금 입력한 내용은 실행 취소(Ctrl+Z)로 다시 돌아올 수 있습니다.',
      ()=>{pushUndo();SHEET=rowsOf(hs).map(r=>({...r}));
        SEL={r1:0,c1:0,r2:0,c2:0};renderSheet();
        const el2=$('saveState');if(el2)el2.textContent=`${hhmm(hs.t)} 시점으로 복원됨`;},'되돌리기');});}
/* ===== 열 설정 (데이터 입력 · 예상 효율 공통 UI) =====
   초안(draft)에서 고치고 "저장"을 눌러야 실제 표에 반영된다. */
const COL_TYPE_LABEL={num:'숫자',text:'텍스트',dim:'드롭다운',calc:'수식',
  auto:'드롭다운',chips:'칩 선택',date:'날짜',time:'시간',bid:'드롭다운',kpi:'드롭다운',
  subm:'드롭다운',dev:'체크박스',exp:'숫자',net:'숫자',pct:'비율(%)',ro:'자동 계산',
  ro2:'자동 계산',note:'텍스트'};
function openColCfgUI(opt){
  /* opt = {title, cols, fixedKeys, allowFormula, ruleOf, onSave} */
  const draft=opt.cols.map(c=>({...c}));
  const draw=()=>{
    let h=`<div class="hint" style="margin-bottom:10px">${opt.hint||'체크한 열만 표에 나타납니다.'}
        <b>바꾸는 즉시 화면에 반영됩니다.</b></div>
      <table class="tbl lite" style="background:#fff;border-radius:10px;overflow:hidden">
        <thead><tr><th style="width:34px">#</th><th style="width:56px">표시</th><th>열 이름</th>
        <th style="width:96px">유형</th><th style="text-align:center">입력 규칙 · 수식</th>
        <th style="width:64px"></th></tr></thead><tbody>`;
    draft.forEach((c,i)=>{
      const fixed=(opt.fixedKeys||[]).includes(c.k);
      const lock=!!c.lock;
      h+=`<tr><td class="mono">${i+1}</td>
        <td><label class="colcfg-lab" style="justify-content:center">
          <input type="checkbox" class="colcfg-chk" data-con="${i}" ${c.on!==false?'checked':''} ${fixed?'disabled':''}></label></td>
        <td><input value="${esc(c.l)}" data-cc="${i}" data-k="l" ${lock&&!opt.renameAll?'disabled class="locked"':''}></td>
        <td><input value="${COL_TYPE_LABEL[c.type]||c.type||'–'}" disabled class="locked"></td>
        <td><input class="txt" value="${esc(c.rule||opt.ruleOf&&opt.ruleOf(c)||'')}" data-cc="${i}" data-k="rule"
          ${c.type==='calc'?'':'disabled class="locked"'}></td>
        <td>${lock||fixed?'<span class="hint">기본 열</span>'
          :`<button class="btn sm danger" data-ccdel="${i}">삭제</button>`}</td></tr>`;});
    h+='</tbody></table>';
    if(opt.allowFormula){
      const keys=draft.filter(c=>c.type==='num'||c.type==='calc');
      h+=`<div style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:12px;margin-top:12px">
        <div style="font-weight:700;margin-bottom:8px">수식 열 추가</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input id="ncName" placeholder="열 이름" style="height:32px;border:1px solid var(--line);border-radius:9px;padding:0 11px;min-width:150px">
          <input id="ncRule" placeholder="아래 열 버튼을 눌러 수식을 만드세요" readonly style="height:32px;border:1px solid var(--line);border-radius:9px;padding:0 11px;flex:1;min-width:220px;background:#fbfcfe">
          <button class="btn" id="ncClear">지우기</button>
          <button class="btn" id="ncAdd">+ 목록에 추가</button></div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:9px">
          ${keys.map(c=>`<span class="chip" data-ins="${c.k}">${esc(c.l)}</span>`).join('')}
          ${['+','-','*','/','(',')'].map(o=>`<span class="chip" data-ins="${o}" style="min-width:30px;justify-content:center">${o}</span>`).join('')}</div>
        <div id="ncMsg" class="hint" style="margin-top:9px">열과 연산자 버튼만으로 수식을 구성합니다.</div></div>`;}
    return h;};
  /* 바꾸는 즉시 화면에 반영한다 — [저장] 버튼 없이 [닫기] 하나만 둔다 */
  const apply=()=>{try{opt.onSave(draft.map(c=>({...c})));}catch(e){}};
  const open=()=>{
    openModal(opt.title,draw(),'<div class="spacer"></div><button class="btn primary" data-close>닫기</button>',{w:900});
    const host=$('modalHost');
    host.querySelectorAll('[data-cc]').forEach(inp=>inp.oninput=e=>{
      draft[+e.target.dataset.cc][e.target.dataset.k]=e.target.value;apply();});
    host.querySelectorAll('[data-con]').forEach(cb=>cb.onchange=e=>{
      draft[+e.target.dataset.con].on=e.target.checked;apply();});
    host.querySelectorAll('[data-ccdel]').forEach(b=>b.onclick=()=>{
      draft.splice(+b.dataset.ccdel,1);apply();closeModal();open();});
    if(opt.allowFormula){
      const msg=$('ncMsg');
      host.querySelectorAll('[data-ins]').forEach(ch=>ch.onclick=()=>{
        const inp=$('ncRule');inp.value=(inp.value+' '+ch.dataset.ins).trim();
        const err=checkFormula(inp.value,draft);
        msg.innerHTML=err?`<span style="color:var(--muted)">${err}</span>`
          :'<span style="color:var(--acc);font-weight:700">✓ 올바른 수식입니다.</span>';});
      $('ncClear').onclick=()=>{$('ncRule').value='';msg.textContent='';};
      $('ncAdd').onclick=()=>{
        const n=$('ncName').value.trim(),f=$('ncRule').value.trim();
        if(!n){msg.innerHTML='<span style="color:var(--neg);font-weight:700">✕ 열 이름을 입력하세요.</span>';return;}
        const err=checkFormula(f,draft);
        if(err){msg.innerHTML=`<span style="color:var(--neg);font-weight:700">✕ ${err}</span>`;return;}
        draft.push({k:'cx'+uid(),l:n,w:110,type:'calc',rule:f,on:true});
        apply();closeModal();open();};}
  };
  open();
}
function openColCfg(){
  openColCfgUI({
    title:'데이터 입력 · 열 설정',
    hint:'체크한 열만 표에 나타납니다. 필수 열은 일자 · 매체명 두 개뿐이고, 나머지는 자유롭게 켜고 끌 수 있습니다.',
    cols:SHEET_COLS,
    fixedKeys:SHEET_REQ,
    allowFormula:true,
    onSave:d=>{SHEET_COLS=d;renderSheet();}});
}
