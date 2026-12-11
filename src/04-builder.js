/* ===== 3. 공용 구성 빌더 (그룹형) ===== */
const cfgCols=cfg=>cfg.groups.flatMap(g=>g.cols);
/* 머리글 이름 — "IWV (Mobility Hub)" 처럼 괄호가 붙은 긴 이름은 괄호 앞에서 두 줄로 (v93).
   열 너비는 긴 줄 하나만 재므로(applyColWidths) 열이 쓸데없이 넓어지지 않는다 */
/* 체류시간 열(체류 15초 미만 · 체류 1~3분 …)은 늘 "체류" / 나머지 두 줄로 — 줄 바뀌는 자리가 열마다 달라 들쭉날쭉했다 (v99) */
const HDR_SPLIT_FIRST=new Set(['dw15','dw30','dw60','dw3m','dw5m','dw10m','dw15m','dw20m','dw30m','dw30p','dw1m','dw1_5m','dw10_30m','dw60m','dw2h','dwv']);
const hdrLabelHTML=(l,k)=>{l=String(l==null?'':l);
  if(k&&HDR_SPLIT_FIRST.has(k)){const f=/^(\S+)\s+(.+)$/.exec(l);
    if(f)return `<span class="hl">${esc(f[1])}</span> <span class="hl">${esc(f[2])}</span>`;}
  const m=/^(.+?)\s+(\([^()]+\))$/.exec(l);
  return m&&l.length>12?`<span class="hl">${esc(m[1])}</span> <span class="hl">${esc(m[2])}</span>`:esc(l);};
/* 너비를 같게 맞추는 열 묶음 — 같은 성격의 열(IWV 4종 · 체류 구간)이 나란히 있을 때 들쭉날쭉하지 않게 */
const EQ_W_SETS=[['iwv','iwv_mh','iwv_mp','iwv_tda'],
  ['dw15','dw30','dw60','dw3m','dw5m','dw10m','dw15m','dw20m','dw30m','dw30p','dw1m','dw1_5m','dw10_30m','dw60m','dw2h']];
function groupHeaderHTML(cfg,cdef,leadCols){
  const gs=cfg.groups.filter(g=>g.cols.length);
  /* solo 그룹(열 1개)은 헤더 두 줄을 합쳐 열 이름만 한 번 표시 */
  const isSolo=g=>!!g.solo&&g.cols.length===1;
  const g1=gs.map((g,i)=>isSolo(g)
    ? `<th class="g solo${i>0?' gsep':''}" rowspan="2">${hdrLabelHTML(cdef[g.cols[0]]?cdef[g.cols[0]].l:g.name,cdef[g.cols[0]]?g.cols[0]:'')}</th>`
    : `<th class="g${i>0?' gsep':''}" colspan="${g.cols.length}">${esc(g.name)}</th>`).join('');
  let g2='';
  gs.forEach((g,gi)=>{if(isSolo(g))return;
    g.cols.forEach((k,ci)=>{
      g2+=`<th class="${gi>0&&ci===0?'gsep':''}">${cdef[k]?hdrLabelHTML(cdef[k].l,k):esc(k)}</th>`;});});
  return `<tr>${leadCols.join('')}${g1}</tr><tr>${g2}</tr>`;
}
const gsepSet=cfg=>{const s=new Set();let i=0;
  cfg.groups.filter(g=>g.cols.length).forEach((g,gi)=>{if(gi>0)s.add(i);i+=g.cols.length;});return s;};

/* 표 머리글의 오른쪽 끝을 잡아 끌면 열 너비가 바뀐다.
   바뀐 값은 열 정의(c.w)에 그대로 들어가고, 열 정의는 캠페인 문서와 함께 저장되므로
   다음에 열어도 그대로다. 더블클릭하면 자동 너비로 되돌린다.
   off = 값 열이 시작하는 위치 (앞에 삭제 버튼 열 같은 게 있으면 1). */
function enableColResize(tbl,cols,onDone,off){
  if(!tbl||!tbl.tHead||!tbl.tHead.rows[0])return;
  const ths=[...tbl.tHead.rows[0].cells];
  off=off||0;
  cols.forEach((c,i)=>{
    const th=ths[off+i];if(!th||th.querySelector('.colgrip'))return;
    th.classList.add('cresz');
    /* 그립은 절대 배치라 부모 th 가 배치 기준이어야 한다.
       다만 static -> relative 로 바꾸면 sticky 용으로 걸어 둔 top(2행 헤더의 33px)이
       그대로 살아나 셀이 아래로 밀린다 — 그래서 top 도 함께 0 으로 못 박는다. */
    if(getComputedStyle(th).position==='static'){th.style.position='relative';th.style.top='0';}
    const g=document.createElement('span');
    g.className='colgrip';g.title='드래그해서 열 너비 조정 · 더블클릭하면 자동';
    th.appendChild(g);
    g.addEventListener('mousedown',e=>{
      e.preventDefault();e.stopPropagation();
      const x0=e.clientX, w0=th.getBoundingClientRect().width;
      document.body.classList.add('colresizing');
      const mv=ev=>{const w=Math.max(52,Math.round(w0+ev.clientX-x0));
        c.w=w;th.style.minWidth=w+'px';th.style.width=w+'px';};
      const up=()=>{document.removeEventListener('mousemove',mv);
        document.removeEventListener('mouseup',up);
        document.body.classList.remove('colresizing');
        if(onDone)onDone();};
      document.addEventListener('mousemove',mv);
      document.addEventListener('mouseup',up);});
    g.addEventListener('dblclick',e=>{e.stopPropagation();
      delete c.w;th.style.minWidth='';th.style.width='';if(onDone)onDone();});});
}

/* ---- 칸 단위 마우스 처리를 표 하나로 모은다 (v56) ----
   예전에는 칸마다 mouseenter · mouseleave · mousemove 를 따로 달았다.
   게재 히스토리 한 표만 3,000칸이 넘어서 이벤트 리스너가 1만 3천 개까지 늘었고,
   · 그 수만큼 클로저(툴팁 문자열까지)를 메모리에 붙들고 있었고
   · 표를 다시 그릴 때마다 그걸 전부 다시 다느라 렌더가 느렸다.
   위임하면 표당 3개면 되고, 강조·툴팁 동작은 한 치도 달라지지 않는다.
   (mouseenter/leave 는 버블하지 않으므로 mousemove 로 "지금 칸"을 추적해 직접 만들어 준다) */
function delegateCellHover(root,sel,h){
  if(!root)return ()=>{};
  /* ⚠ 표를 다시 그려도 <table> 요소 자체는 그대로다 (innerHTML 만 갈린다).
     그래서 부를 때마다 리스너를 새로 달면 렌더할 때마다 겹겹이 쌓여
     마우스를 한 번 움직일 때 예전 핸들러까지 전부 돌아간다.
     한 뿌리 · 한 선택자에는 리스너를 딱 한 벌만 두고, 다시 부르면 **내용만 갈아 끼운다**. */
  const reg=root.__cellHov||(root.__cellHov={});
  if(reg[sel]){reg[sel].h=h;return reg[sel].out;}
  const st={h,cur:null};
  const out=()=>{if(st.cur){const c=st.cur;st.cur=null;if(st.h.leave)st.h.leave(c);}};
  st.out=out;reg[sel]=st;
  root.addEventListener('mousemove',e=>{
    const el=e.target&&e.target.closest?e.target.closest(sel):null;
    if(!el||!root.contains(el)){out();return;}
    if(el!==st.cur){out();st.cur=el;if(st.h.enter)st.h.enter(el);}
    if(st.h.move)st.h.move(el,e);});
  /* 표 밖으로 나가거나 누르면 강조를 반드시 걷는다 */
  root.addEventListener('mouseleave',out);
  root.addEventListener('mousedown',out);
  return out;
}

/* ===== 서머리 · 미디어믹스 — 행 머리 열 고정 · 떠 있는 머리글 =====
   (1) 가로로 스크롤해도 구분 · 매체 · 광고상품 같은 행 머리 열은 왼쪽에 붙어 있어야 하고
   (2) 세로로 스크롤할 때는 머리글이 화면 위쪽에 붙어 있다가 표가 끝나면 사라져야 한다.
   (2)는 히트맵 · 게재 히스토리와 같은 "복사본 머리글 막대" 방식을 쓴다. */
/* 한 번 고정을 건 표는 기억해 둔다 — 탭이 숨어 있는 동안 그려서 폭을 재지 못했거나
   창 크기가 바뀌면 다시 걸어야 한다 (안 그러면 가로로 밀 때 머리 열이 같이 밀려 나간다) */
window.__fzList=window.__fzList||[];
function refreezeAll(){
  window.__fzList=window.__fzList.filter(x=>x.t&&x.t.isConnected);
  window.__fzList.forEach(x=>{try{if(x.t.offsetParent)freezeLeadCols(x.t,x.n);}catch(e){}});}
if(!window.__fzWired){window.__fzWired=1;
  addEventListener('resize',()=>{clearTimeout(window.__fzT);
    window.__fzT=setTimeout(refreezeAll,160);});}
function freezeLeadCols(tbl,leadN){
  if(!tbl||!tbl.tHead||!tbl.tHead.rows[0]||!leadN)return 0;
  /* 다시 그려 떨어져 나간 표는 넣을 때 걷어 낸다 (v78) — 창 크기를 바꾸기 전까지 옛 표를 계속 붙잡고 있었다 */
  if(!window.__fzList.some(x=>x.t===tbl)){
    window.__fzList=window.__fzList.filter(x=>x.t&&x.t.isConnected);
    window.__fzList.push({t:tbl,n:leadN});}
  else window.__fzList.find(x=>x.t===tbl).n=leadN;
  tbl.querySelectorAll('.lfz').forEach(c=>{c.classList.remove('lfz','lfze');c.style.left='';});
  const ths=[...tbl.tHead.rows[0].cells].slice(0,leadN);
  let acc=0;const L=[];
  ths.forEach(th=>{L.push(acc);acc+=th.getBoundingClientRect().width;});
  if(!acc)return 0;                                   /* 아직 화면에 없다 */
  ths.forEach((th,i)=>{th.classList.add('lfz');th.classList.toggle('lfze',i===leadN-1);
    /* ⚠ 숨어 있는 동안 그려진 표는 고정이 안 걸린 채(static) 너비 손잡이가 먼저 붙으면서
       머리글에 **인라인 position:relative** 가 박힌다. 그 뒤에 여기서 left 를 주면
       relative + left 가 되어 **머리글만 그만큼 오른쪽으로 밀린다** —
       「구분 | 빈칸 | 매체」 로 깨지고 예산 머리글이 가려지던 원인 (v71 실사용 버그,
       미디어믹스·일자별 탭에 있다가 서머리로 돌아올 때 재현). 인라인 값을 걷어 sticky 로 되돌린다. */
    if(th.style.position&&th.style.position!=='sticky'){th.style.position='';th.style.top='';}
    th.style.left=Math.round(L[i])+'px';});
  const tb=tbl.tBodies[0];
  if(tb)[...tb.rows].forEach(tr=>{
    [...tr.cells].forEach(td=>{
      if(!td.classList.contains('head'))return;
      const lv=+(td.dataset.lvl||0);
      if(!(lv<leadN))return;
      td.classList.add('lfz');
      /* 고정 구간의 오른쪽 끝 칸에만 구분선을 둔다 (소계·합계는 여러 열을 덮는다) */
      td.classList.toggle('lfze',lv+Math.max(td.colSpan,1)>=leadN);
      td.style.left=Math.round(L[lv]||0)+'px';});});
  tbl.classList.add('hasfz');
  try{syncR2Top(tbl);}catch(e){}
  return Math.round(acc);
}
/* 2행 머리글이 1행 아래에 붙는 높이(--r2top)를 **실제로 재서** 넣는다 (v50).
   글자·여백 크기를 바꿀 때마다 상수를 고치다 보면 머리글이 어긋나므로 값을 굳히지 않는다. */
function syncR2Top(tbl){
  if(!tbl||!tbl.tHead||!tbl.tHead.rows[1])return;
  const h=Math.round(tbl.tHead.rows[0].getBoundingClientRect().height);
  if(h>0&&h!==tbl.__r2h){tbl.__r2h=h;tbl.style.setProperty('--r2top',h+'px');}
}
/* 표마다 하나씩 붙는 떠 있는 머리글 막대 */
/* 떨어져 나간 표의 떠 있는 머리글 막대를 걷어 낸다 (v55).
   ⚠ 표를 다시 그리면 <table> 요소 자체가 새로 만들어진다. 예전에는 새 표에 __fhBar 가 없으니
   막대를 새로 만들기만 하고 **이전 막대는 body 에 그대로 남겨 두었다.**
   그래서 ① .ghfix 가 렌더할 때마다 두 개씩 쌓이고
        ② 다시 그린 직후에는 이전 막대와 새 막대가 **함께 떠서** 열 너비가 다른 머리글이 겹쳐
           서머리 왼쪽 위가 흰 칸처럼 깨져 보였다
        ③ __fhList 에 쌓인 옛 place() 가 스크롤마다 전부 돌아 점점 느려졌다 */
function fhPrune(){
  if(!window.__fhList)window.__fhList=[];
  document.querySelectorAll('.ghfix').forEach(bar=>{
    const t=bar.__fhTbl;
    if(t&&t.isConnected&&t.closest('.tbl-wrap,.sheet-wrap'))return;
    const pl=bar.__fhPlace;
    if(pl){const i=window.__fhList.indexOf(pl);if(i>=0)window.__fhList.splice(i,1);}
    bar.remove();});
}
function mountFloatHead(tbl){
  /* 리포트 데이터 입력 시트(.sheet-wrap)도 같은 방식으로 머리글을 띄운다 (v70) */
  const wrap=tbl.closest('.tbl-wrap,.sheet-wrap');if(!wrap||!tbl.tHead)return;
  if(!window.__fhList){window.__fhList=[];
    const run=()=>window.__fhList.forEach(f=>{try{f();}catch(e){}});
    addEventListener('scroll',run,true);addEventListener('resize',run);}
  fhPrune();
  let bar=tbl.__fhBar;
  if(!bar){bar=el('div','ghfix',document.body);tbl.__fhBar=bar;bar.__fhTbl=tbl;}
  bar.innerHTML='';
  const inner=el('div','inner',bar);
  const clone=document.createElement('table');
  clone.className=tbl.className;
  clone.style.tableLayout='fixed';
  const cg=document.createElement('colgroup');
  clone.appendChild(cg);
  clone.appendChild(tbl.tHead.cloneNode(true));
  /* 복사본에서는 세로 고정만 푼다 — 행 머리 열의 가로 고정(lfz)은 그대로 둬야
     본문과 똑같이 왼쪽에 붙는다 */
  clone.querySelectorAll('th').forEach(th=>{
    th.style.top='auto';
    if(!th.classList.contains('lfz')){th.style.position='static';th.style.left='auto';}
    th.querySelectorAll('.colgrip').forEach(g=>g.remove());});
  inner.appendChild(clone);
  /* 열 너비는 띄우기 직전에 다시 잰다 (숨겨진 채로 그려졌으면 이 시점엔 0 이라서) */
  let sized='';
  const sizeCols=()=>{
    /* ⚠ 열 너비는 **화면에 보이는 순서 그대로** 모아야 한다 (v52).
       예전에는 `1행에서 rowspan>1 인 칸`을 모두 앞으로 몰고 그 뒤에 2행을 붙였는데,
       행 머리 열뿐 아니라 **묶음 없이 혼자 있는 값 열(th.g.solo)** 도 rowspan=2 라서
       그 열들이 통째로 맨 앞으로 끌려갔다. → 복사본 머리글의 칸이 오른쪽으로 밀려
       "서머리 헤더가 깨져 보이는" 증상이 됐다.
       이제는 1행을 왼쪽부터 훑으며 rowspan 칸은 자기 폭, 묶음 칸은 colspan 만큼 2행에서 가져온다. */
    const r0=[...tbl.tHead.rows[0].cells],r1=tbl.tHead.rows[1]?[...tbl.tHead.rows[1].cells]:[];
    const order=[];let j=0;
    r0.forEach(th=>{
      if(th.rowSpan>1||!r1.length){order.push(th);return;}
      const n=Math.max(th.colSpan,1);
      for(let k=0;k<n&&j<r1.length;k++)order.push(r1[j++]);});
    while(j<r1.length)order.push(r1[j++]);
    const ws=order.map(th=>Math.round(th.getBoundingClientRect().width));
    if(!ws.length||ws.some(w=>!w))return false;
    const sig=ws.join(',');
    if(sig===sized)return true;
    if(cg.childElementCount!==ws.length){cg.innerHTML='';
      ws.forEach(()=>cg.appendChild(document.createElement('col')));}
    [...cg.children].forEach((c,i)=>{c.style.width=ws[i]+'px';});
    sized=sig;return true;};
  const stick=()=>parseInt(getComputedStyle(document.documentElement)
    .getPropertyValue('--stick'),10)||144;
  /* 복사본의 행 머리 열 고정 위치는 **원본을 따라간다** (v71).
     복사본은 그릴 때 한 번 만들어지므로, 그 뒤 원본이 다시 고정(refreezeAll)되면
     복사본에만 옛 left 가 남아 떠 있는 머리글이 어긋났다. */
  const realThs=[...tbl.tHead.querySelectorAll('th')],cloneThs=[...clone.querySelectorAll('th')];
  let fzSig=null;
  const syncFz=()=>{
    const sig=realThs.map(t=>t.classList.contains('lfz')?(t.style.left||'0'):'-').join('|');
    if(sig===fzSig)return;fzSig=sig;
    realThs.forEach((t,i)=>{const c=cloneThs[i];if(!c)return;
      if(t.classList.contains('lfz')){
        c.classList.add('lfz');c.classList.toggle('lfze',t.classList.contains('lfze'));
        c.style.position='';c.style.left=t.style.left;}
      else{c.classList.remove('lfz','lfze');c.style.position='static';c.style.left='auto';}});};
  const place=()=>{
    if(!tbl.isConnected||!wrap.offsetParent){bar.classList.remove('on');return;}
    syncR2Top(tbl);
    const r=wrap.getBoundingClientRect(),top=stick();
    const headH=tbl.tHead.getBoundingClientRect().height;
    const on=r.top<top&&r.bottom>top+headH+24&&sizeCols();
    bar.classList.toggle('on',on);
    if(!on)return;
    syncFz();
    bar.style.left=Math.round(r.left)+'px';
    bar.style.top=top+'px';
    bar.style.width=Math.round(r.width)+'px';
    bar.style.height=Math.round(headH)+'px';
    inner.style.width=Math.round(r.width)+'px';
    clone.style.width=Math.round(tbl.getBoundingClientRect().width)+'px';
    clone.style.minWidth=clone.style.width;
    clone.style.maxWidth=clone.style.width;
    inner.scrollLeft=wrap.scrollLeft;};
  /* 스크롤 리스너는 상자마다 한 번만 (v78) — 미디어믹스처럼 상자가 그대로인 표는 그릴 때마다
     리스너가 하나씩 쌓이고, 그 안에 붙잡힌 옛 복사본 머리글이 메모리에 계속 남았다 */
  wrap.__fhInner=inner;
  if(!wrap.__fhScroll){wrap.__fhScroll=1;
    wrap.addEventListener('scroll',()=>{const i=wrap.__fhInner;if(i)i.scrollLeft=wrap.scrollLeft;});}
  if(tbl.__fhPlace){const i=window.__fhList.indexOf(tbl.__fhPlace);if(i>=0)window.__fhList.splice(i,1);}
  tbl.__fhPlace=place;bar.__fhPlace=place;window.__fhList.push(place);
  syncR2Top(tbl);
  setTimeout(place,0);setTimeout(place,320);
}
/* ===== 입력 표 — 맨 왼쪽 칸을 끌어서 행 순서 바꾸기 (v71) =====
   예상효율 · 리포트 데이터 입력(디지털·TV)이 같이 쓴다.
   ⚠ 서머리·미디어믹스의 enableRowDrag(피벗 그룹 끌기)와는 다른 함수다 — 이름을 겹치지 말 것.
   표를 다시 그려도 <table> 요소는 그대로라서 리스너는 한 번만 걸고,
   매번 바뀌는 것(배열 · 적용 함수 · 막는 이유)은 get() 으로 새로 받는다.
   get() → {apply(from,to), why()} — why() 가 글을 돌려주면 옮기지 않고 그 이유를 알린다. */
/* 끌기 손잡이 (점 6개) — 글꼴에 따라 안 나올 수 있는 특수문자 대신 SVG */
const RGRIP='<span class="rgrip" title="끌어서 행 순서 바꾸기"><svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true">'
  +'<g fill="currentColor"><circle cx="2" cy="3" r="1.2"/><circle cx="6" cy="3" r="1.2"/>'
  +'<circle cx="2" cy="7" r="1.2"/><circle cx="6" cy="7" r="1.2"/>'
  +'<circle cx="2" cy="11" r="1.2"/><circle cx="6" cy="11" r="1.2"/></g></svg></span>';
function enableRowMove(tbl,get){
  if(!tbl)return;
  tbl.__rmGet=get;
  if(tbl.__rmWired)return;
  tbl.__rmWired=1;
  let st=null;
  const rowOf=n=>{const tr=n&&n.closest?n.closest('tr[data-rd]'):null;
    return tr&&tbl.contains(tr)?tr:null;};
  const clearMark=()=>tbl.querySelectorAll('tr.rdrop-b,tr.rdrop-a')
    .forEach(tr=>tr.classList.remove('rdrop-b','rdrop-a'));
  const end=()=>{
    if(!st)return null;
    document.body.classList.remove('rdragging');
    if(st.tr)st.tr.classList.remove('rdrag');
    clearMark();
    const s=st;st=null;return s;};
  tbl.addEventListener('mousedown',e=>{
    if(e.button)return;
    const cell=e.target.closest&&e.target.closest('td.rm');
    if(!cell||!tbl.contains(cell))return;
    /* 복제 · 삭제 단추는 그대로 눌리게 둔다 */
    if(e.target.closest('button,input,select,a,label'))return;
    const tr=rowOf(cell);if(!tr)return;
    const g=tbl.__rmGet&&tbl.__rmGet();if(!g)return;
    const why=g.why?g.why():'';
    e.preventDefault();
    if(why){confirmModal('지금은 행을 옮길 수 없습니다.',why,()=>{},'확인');return;}
    st={tr,from:+tr.dataset.rd,g,moved:false,at:-1,after:false,y0:e.clientY};
    tr.classList.add('rdrag');document.body.classList.add('rdragging');});
  addEventListener('mousemove',e=>{
    if(!st)return;
    if(!st.moved&&Math.abs(e.clientY-st.y0)<3)return;
    st.moved=true;
    const tr=rowOf(document.elementFromPoint(e.clientX,e.clientY));
    clearMark();
    if(!tr||tr===st.tr){st.at=-1;return;}
    const r=tr.getBoundingClientRect();
    st.after=e.clientY>r.top+r.height/2;
    st.at=+tr.dataset.rd;
    tr.classList.add(st.after?'rdrop-a':'rdrop-b');
    /* 표 상자 끝에 닿으면 조금씩 따라 내려간다 */
    const box=tbl.closest('.sheet-wrap,.tbl-wrap');
    if(box&&box.scrollHeight>box.clientHeight){
      const b=box.getBoundingClientRect();
      if(e.clientY>b.bottom-28)box.scrollTop+=14;
      else if(e.clientY<b.top+28)box.scrollTop-=14;}});
  addEventListener('mouseup',()=>{
    const s=end();if(!s||!s.moved||s.at<0)return;
    /* 놓은 자리 = 가리킨 행의 위(앞) 또는 아래(뒤) */
    let ins=s.at+(s.after?1:0);
    if(ins>s.from)ins--;
    if(ins===s.from)return;
    try{s.g.apply(s.from,ins);}catch(err){console.warn('row move',err);}});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&st)end();});
}
/* 배열 안에서 한 칸을 옮긴다 (from 을 빼고 to 자리에 넣는다) */
function moveItem(arr,from,to){
  if(!Array.isArray(arr)||from===to||from<0||from>=arr.length)return arr;
  const [x]=arr.splice(from,1);
  arr.splice(Math.max(0,Math.min(to,arr.length)),0,x);
  return arr;}
/* 값 열 너비 규칙 —
   자릿수가 큰 열(노출·조회·광고비 등)은 내용에 비례해서 넓게,
   그 외 짧은 열들은 모두 같은 너비로 맞춰 표가 고르게 보이도록 한다. */
/* fill = 표를 감싼 상자 폭을 꽉 채운다 (유입 상세 표, v94) — 값 열은 같은 폭이 기본이고
   글자가 길어 잘릴 열만 그 글자에 맞춰 넓힌다 */
function applyColWidths(tbl,cfg,cols,fill){
  if(!cols||!cols.length)return;
  const leadN=(cfg.rows&&cfg.rows.length?cfg.rows.length:1);
  const nCol=leadN+cols.length;
  const wide=new Set(['m_note','note']);
  /* 헤더 라벨 + 본문 값 중 가장 긴 문자열 길이 (한글은 1.75자 폭으로 계산) */
  const wOf=s=>{let w=0;for(const ch of String(s))w+=/[ㄱ-힝]/.test(ch)?1.75:(/[0-9.,%₩]/.test(ch)?1:1.12);return w;};
  const len=cols.map(()=>0);
  if(!tbl.tBodies[0])return;
  [...tbl.tBodies[0].rows].forEach(tr=>{
    const cs=tr.cells;if(cs.length<cols.length)return;
    const off=cs.length-cols.length;
    cols.forEach((k,i)=>{const c=cs[off+i];if(!c)return;
      len[i]=Math.max(len[i],wOf((c.textContent||'').trim().split('\n')[0]));});});
  /* 값 열 헤더를 cfg 순서대로 모은다 (solo 그룹은 1행에, 나머지는 2행에 있음) */
  const gs=(cfg.groups||[]).filter(g=>g.cols.length);
  const soloThs=[...tbl.querySelectorAll('thead th.g.solo')];
  const row2=tbl.tHead&&tbl.tHead.rows[1]?[...tbl.tHead.rows[1].cells]:[];
  const valHs=[];let si=0,ri=0;
  gs.forEach(g=>{
    if(g.solo&&g.cols.length===1)valHs.push(soloThs[si++]);
    else g.cols.forEach(()=>valHs.push(row2[ri++]));});
  const lenBody=len.slice();
  /* 머리글의 가장 긴 낱말 — 꽉 채우기(fill)에서는 머리글을 여러 줄로 접을 수 있으므로 낱말 단위로만 잰다 */
  const hWord=th=>Math.max(0,...String(th.textContent||'').trim().split(/\s+/).map(wOf));
  const lenWord=len.map(()=>0);
  valHs.forEach((th,i)=>{if(th&&lenWord[i]!==undefined)lenWord[i]=hWord(th)+.6;});
  /* 두 줄 머리글(.hl)은 긴 줄 하나만 잰다 */
  const thW=th=>{const hl=[...th.querySelectorAll('.hl')];
    return hl.length?Math.max(...hl.map(x=>wOf(x.textContent.trim()))):wOf(th.textContent.trim());};
  valHs.forEach((th,i)=>{if(th&&len[i]!==undefined)len[i]=Math.max(len[i],thW(th)+.6);});
  const CH=7.15,PAD=22;
  const px=len.map(l=>Math.round(l*CH+PAD));
  const BIG=96;                                   /* 이보다 넓으면 "큰 값" 열 */
  const small=px.filter((v,i)=>v<BIG&&!wide.has(cols[i]));
  const uni=small.length?Math.max(...small):0;
  /* 비고 같은 서술형 열은 폭을 고정하지 않고 남는 폭을 흡수하도록 둔다 (최소 폭만 지정) */
  /* 사용자가 드래그로 정한 폭이 있으면 그 값을 그대로 쓴다 */
  const finalW=px.map((v,i)=>{
    const sw=savedColW(cfg,cols[i]);
    if(sw)return sw;
    return wide.has(cols[i])?0:(v<BIG?uni:v);});
  /* 같은 묶음(EQ_W_SETS)의 열은 그중 가장 넓은 폭으로 맞춘다 — 사용자가 직접 정한 폭은 그대로 */
  EQ_W_SETS.forEach(set=>{
    const idx=cols.map((k,i)=>set.includes(k)&&!savedColW(cfg,k)?i:-1).filter(i=>i>=0);
    if(idx.length<2)return;
    const mx=Math.max(...idx.map(i=>finalW[i]||0));
    idx.forEach(i=>{finalW[i]=mx;});});
  /* 행 머리 열(매체·광고상품 등) — 글자 길이에 비례한 기본 폭.
     여러 항목이 세로로 나열된 칸은 가장 긴 한 줄만 재서 지나치게 넓어지지 않게 한다. */
  const leadW=[];
  if(tbl.tBodies[0]){
    for(let i=0;i<leadN;i++)leadW.push(0);
    [...tbl.tBodies[0].rows].forEach(tr=>{
      [...tr.cells].slice(0,leadN).forEach((c,i)=>{
        if(!c.classList.contains('head'))return;
        const ml=[...c.querySelectorAll('.mline')];
        const lines=ml.length?ml.map(x=>x.textContent.trim())
                             :[(c.textContent||'').trim()];
        const longest=lines.reduce((m,x)=>Math.max(m,wOf(x)),0);
        const at=+c.dataset.lvl;
        const k=isFinite(at)?at:i;
        if(k<leadN)leadW[k]=Math.max(leadW[k],longest);});});
    const heads=tbl.tHead&&tbl.tHead.rows[0]?[...tbl.tHead.rows[0].cells].slice(0,leadN):[];
    heads.forEach((th,i)=>{leadW[i]=Math.max(leadW[i]||0,wOf((th.textContent||'').trim())+.6);});}
  const leadPx=leadW.map(l=>Math.max(78,Math.min(Math.round(l*CH+28),280)));
  let fits=false;
  if(fill){
    const wrap=tbl.parentNode;
    const leadSum=leadPx.reduce((s2,v,i)=>s2+(savedColW(cfg,'_row'+i)||v),0);
    const avail=(wrap&&wrap.clientWidth||0)-leadSum-2;
    if(avail>0){
      /* 값 · 머리글 낱말 중 긴 쪽 — 머리글은 칸 안에서 줄을 바꿔 접는다(.thwrap) */
      const need=cols.map((k,i)=>savedColW(cfg,k)||Math.round(Math.max(lenBody[i],lenWord[i])*CH+PAD));
      const free=cols.map(k=>!savedColW(cfg,k));
      /* 같은 묶음(IWV 4종 · 체류 구간)은 그중 가장 긴 글자에 맞춰 함께 넓힌다 */
      EQ_W_SETS.forEach(set=>{const idx=cols.map((k,i)=>set.includes(k)&&free[i]?i:-1).filter(i=>i>=0);
        if(idx.length<2)return;const mx=Math.max(...idx.map(i=>need[i]));idx.forEach(i=>{need[i]=mx;});});
      /* 같은 폭 b — 그보다 글자가 긴 열은 제 폭을 갖고, 나머지가 남은 폭을 똑같이 나눈다 */
      let room=avail-need.reduce((s2,n,i)=>s2+(free[i]?0:n),0);
      let on=free.map(Boolean),b=0;
      for(let it=0;it<cols.length+1;it++){
        const n=on.filter(Boolean).length;if(!n)break;
        b=room/n;
        const over=on.map((x,i)=>x&&need[i]>b);
        if(!over.some(Boolean))break;
        over.forEach((x,i)=>{if(x){on[i]=false;room-=need[i];}});}
      b=Math.floor(b);
      cols.forEach((k,i)=>{finalW[i]=free[i]?Math.max(b,need[i]):need[i];});
      fits=finalW.reduce((s2,v)=>s2+v,0)<=avail+1;}}
  tbl.style.width=fits?'100%':'';
  tbl.classList.toggle('thwrap',!!fill);
  let cg=tbl.querySelector('colgroup');
  if(cg)cg.remove();
  cg=document.createElement('colgroup');
  for(let i=0;i<nCol;i++){
    const c=document.createElement('col');
    if(i<leadN){
      const sw=savedColW(cfg,'_row'+i)||leadPx[i];
      if(sw)c.style.width=sw+'px';}
    else{const w=finalW[i-leadN];if(w)c.style.width=w+'px';}
    cg.appendChild(c);}
  tbl.insertBefore(cg,tbl.firstChild);
  /* 행 머리 열 머리글에도 min-width 를 걸어 눌리지 않게 */
  if(tbl.tHead&&tbl.tHead.rows[0])
    [...tbl.tHead.rows[0].cells].slice(0,leadN).forEach((th,i)=>{
      const sw=savedColW(cfg,'_row'+i)||leadPx[i];
      if(sw)th.style.minWidth=sw+'px';});
  /* colgroup 폭은 표가 컨테이너보다 넓어지면 눌리므로 헤더에 min-width도 함께 건다 */
  valHs.forEach((th,i)=>{if(!th)return;
    th.style.minWidth=(wide.has(cols[i])?250:finalW[i])+'px';});
}
/* 열 그룹 이름 변경 — 모든 표에서 동일하게 동작 (헤더 클릭 → 인라인 입력) */
function wireGroupRename(tbl,cfg,rerender){
  if(isClient())return;
  const gs=cfg.groups.filter(g=>g.cols.length);
  [...tbl.querySelectorAll('thead th.g')].forEach((th,gi)=>{
    const g=gs[gi];if(!g||g.solo)return;
    th.style.cursor='text';th.title='클릭해서 그룹 이름 변경';
    th.onclick=()=>{
      if(th.querySelector('input'))return;
      const old=g.name;
      th.innerHTML=`<input class="ghdr" value="${esc(old)}">`;
      const inp=th.querySelector('input');inp.focus();inp.select();
      const done=save=>{const v=inp.value.trim();
        if(save&&v&&v!==old){g.name=v;rerender&&rerender();}
        else{th.textContent=old;}};
      inp.onblur=()=>done(true);
      inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();inp.blur();}
        if(e.key==='Escape'){inp.onblur=null;th.textContent=old;}};};});
}

/* 값이 0 인 칸은 – 로, 아예 비어 있는 칸은 옅은 회색으로 표시해 "해당 없음"을 분명히 한다.
   입력·칩·게이지가 들어 있는 칸은 건드리지 않는다. */
const ZERO_RE=/^₩?-?0(\.0+)?%?$/;
/* 칸을 "– (값 없음)" 으로 만든다.
   ⚠ 렌더러가 이미 같은 내용을 넣어 둔 칸이 많다 — 일자별 상세 효율에서는 2만 칸 중 1만 칸이 그렇다.
   그걸 그대로 다시 쓰면 innerHTML 파싱만 1만 번 도는 셈이라, 같은 모양이면 건드리지 않는다 (v56). */
function naCell(td){
  const f=td.firstChild;
  if(f&&f.nodeType===1&&f.tagName==='SPAN'&&f.className==='na'&&!f.nextSibling)return;
  td.innerHTML='<span class="na">–</span>';
}
function markBlanks(tbl){
  if(!tbl)return;
  tbl.querySelectorAll('tbody td, thead tr.total td').forEach(td=>{
    if(td.classList.contains('head'))return;
    /* 게재 히스토리의 날짜 칸은 글자가 아니라 색 농도로 값을 보여준다 — 건드리지 않는다 */
    if(td.classList.contains('day')||td.classList.contains('rm'))return;
    /* ⚠ 칸마다 querySelector 를 돌리면 표 하나에 2만 번이 넘는다 (일자별 상세 효율 렌더의 절반이
       여기서 나갔다). 자식 요소가 아예 없는 칸이 대부분이고, 그런 칸은 어차피 걸릴 게 없으므로
       요소가 하나라도 있을 때만 찾아본다 — 결과는 완전히 같다 (v56). */
    if(td.firstElementChild
      &&td.querySelector('input,select,textarea,button,.chip,.gauge,.crthumb-sm,.b,svg'))return;
    const t=(td.textContent||'').replace(/\s+/g,'');
    /* 값이 아예 없는 칸(빈칸 또는 렌더러가 넣은 –)은 회색으로 꽉 채운다 */
    if(t===''||t==='–'||t==='-'){td.classList.add('blank');naCell(td);return;}
    /* 값이 0 인 칸은 – 로만 바꾸고 배경은 그대로 (데이터가 있는 칸이므로) */
    if(ZERO_RE.test(t.replace(/,/g,'')))naCell(td);});
}
let DRAG=null;
const clearIns=()=>document.querySelectorAll('.ins-l,.ins-r').forEach(e=>e.classList.remove('ins-l','ins-r'));
let CAT_SEL='*';                       /* 값 열 목록에서 고른 분류 (열 설정 팝업 공통) */
function openBuilder(host,cfg,opts){
  const draft={rows:(cfg.rows||[]).map(r=>({...r})),
    groups:(cfg.groups||[]).map(g=>({id:g.id,name:g.name,solo:g.solo,cols:[...g.cols]}))};
  if(!draft.groups.length)draft.groups=[{id:uid(),name:'예상 효율',cols:[]}];
  let selG=draft.groups[0].id;
  const cdef={};(opts.catalog||[]).forEach(c=>c.cols.forEach(x=>cdef[x.k]={...x,cat:c.g}));
  host.innerHTML='';host.classList.remove('hidden');
  const b=el('div','builder',host);
  const used=k=>draft.groups.some(g=>g.cols.includes(k));
  function draw(quiet){
    if(!quiet)commit();
    b.innerHTML='';
    if(opts.useRows!==false){
      const r1=el('div','brow',b);r1.innerHTML='<div class="bkey">행 헤더</div>';
      const pool=el('div','pool',r1);
      opts.rowFields.forEach(f=>{
        if(draft.rows.some(r=>r.k===f.k))return;
        const c=el('span','chip',pool);c.textContent='+ '+f.l;
        c.onclick=()=>{draft.rows.push({k:f.k,sub:false});draw();};});
      const r2=el('div','brow',b);r2.innerHTML='<div class="bkey">순서 · 소계</div>';
      const z=el('div','zone',r2);z.dataset.zone='rows';
      if(!draft.rows.length)z.innerHTML='<span class="ph">위에서 항목을 눌러 추가하세요 (드래그로 순서 변경)</span>';
      draft.rows.forEach((r,i)=>{
        const f=opts.rowFields.find(x=>x.k===r.k)||{l:r.k};
        const c=el('span','chip on',z);c.draggable=true;c.dataset.kind='row';c.dataset.i=i;
        c.innerHTML=`<span class="ord">${i+1}</span>⠿ ${f.l}`
          +(opts.useSub!==false?`<label><input type="checkbox" ${r.sub?'checked':''}> 소계</label>`:'')
          +`<span class="x">✕</span>`;
        c.querySelector('.x').onclick=e=>{e.stopPropagation();draft.rows.splice(i,1);draw();};
        const cb=c.querySelector('input');if(cb)cb.onchange=e=>{r.sub=e.target.checked;commit();};
        wireChip(c,'row');});
      z.ondragover=e=>{if(DRAG&&DRAG.kind==='row'){e.preventDefault();z.classList.add('over');}};
      z.ondragleave=()=>z.classList.remove('over');
      z.ondrop=e=>{z.classList.remove('over');if(!DRAG||DRAG.kind!=='row')return;
        e.preventDefault();const it=draft.rows.splice(DRAG.i,1)[0];draft.rows.push(it);DRAG=null;draw();};
    }
    /* 값 열 목록 — 카테고리 탭 한 줄 + 항목 칩 한 덩어리.
       예전처럼 카테고리마다 상자를 세로로 세우면 작은 화면에서 두 줄로 늘어져
       그룹 카드까지 화면 밖으로 밀려 드래그가 어려웠다. */
    const cats=(opts.catalog||[]).filter(c=>c.cols.length);
    const r3=el('div','brow',b);
    r3.innerHTML='<div class="bkey">값 열 목록<span class="bhint">끌어다 그룹에 놓기</span></div>';
    const pool2=el('div','pool col',r3);
    const tabs=el('div','cattabs',pool2);
    const items=el('div','catitems',pool2);
    const drawItems=()=>{
      items.innerHTML='';
      const list=CAT_SEL==='*'?cats:cats.filter(c=>c.g===CAT_SEL);
      let n=0;
      list.forEach(cat=>cat.cols.forEach(x=>{
        const on=used(x.k);
        const a=el('span','cb'+(on?' used':''),items);
        a.textContent=(on?'✓ ':'⠿ ')+x.l;
        if(CAT_SEL==='*')a.title=cat.g;
        if(on)return;
        n++;
        a.title=(CAT_SEL==='*'?cat.g+' · ':'')+'눌러서 선택한 그룹에 추가 · 드래그해서 원하는 그룹에 놓기';
        a.draggable=true;
        a.ondragstart=e=>{DRAG={kind:'cat',k:x.k};a.classList.add('dragging');
          e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('text/plain','n');};
        a.ondragend=()=>{a.classList.remove('dragging');DRAG=null;clearIns();};
        a.onclick=()=>{(draft.groups.find(g=>g.id===selG)||draft.groups[0]).cols.push(x.k);draw();};}));
      if(!n)items.innerHTML='<span class="ph">이 분류의 항목은 모두 쓰고 있습니다.</span>';};
    const drawTabs=()=>{
      tabs.innerHTML='';
      [{g:'*',l:'전체'}].concat(cats.map(c=>({g:c.g,l:c.g.replace(/\s*관련$/,'')})))
        .forEach(t=>{
          const btn=el('button','ctab'+(CAT_SEL===t.g?' on':''),tabs);
          btn.type='button';btn.textContent=t.l;
          btn.onclick=()=>{CAT_SEL=t.g;drawTabs();drawItems();};});};
    if(CAT_SEL!=='*'&&!cats.some(c=>c.g===CAT_SEL))CAT_SEL='*';
    drawTabs();drawItems();
    const r4=el('div','brow',b);r4.innerHTML='<div class="bkey">열 그룹</div>';
    const gz=el('div','groups',r4);
    draft.groups.forEach((g,gi)=>{
      const card=el('div','gcard'+(g.id===selG?' sel':''),gz);card.dataset.gi=gi;
      /* 헤더 자체를 draggable로 두면 안의 input에 커서를 놓을 수 없어 이름 편집이 막힌다.
         → 손잡이(⠿)만 draggable로 만들고, 이름 입력은 draw() 없이 모델만 갱신한다. */
      const hd=el('div','ghd',card);hd.draggable=false;
      hd.innerHTML=`<span class="ghandle" draggable="true" title="드래그해서 그룹 순서 변경">⠿</span>`
        +`<input class="gname" value="${esc(g.name)}" placeholder="그룹 이름" title="열 그룹 이름을 직접 입력하세요">`
        +(g.cols.length===1
          ? `<button class="btn sm gmerge" title="열이 하나뿐이라 그룹명 대신 항목명을 두 줄에 걸쳐 보여 줍니다">이름 합치기</button>`:'')
        +(draft.groups.length>1?'<span class="x" style="cursor:pointer;color:var(--muted)" title="그룹과 그 안의 열을 함께 삭제">✕</span>':'');
      const nameInp=hd.querySelector('input.gname');
      nameInp.oninput=e=>{g.name=e.target.value;commit();};
      nameInp.onfocus=()=>{selG=g.id;
        gz.querySelectorAll('.gcard').forEach(x=>x.classList.remove('sel'));card.classList.add('sel');};
      nameInp.onmousedown=e=>e.stopPropagation();
      nameInp.onclick=e=>e.stopPropagation();
      nameInp.onkeydown=e=>{if(e.key==='Enter')e.target.blur();};
      const mg=hd.querySelector('.gmerge');
      if(mg)mg.onclick=e=>{e.stopPropagation();
        g.solo=!g.solo;
        if(g.solo)g.name=(cdef[g.cols[0]]||{l:g.cols[0]}).l;
        draw();};
      if(mg&&g.solo)mg.classList.add('primary');
      const x=hd.querySelector('.x');
      /* 그룹을 지우면 그 안의 열도 함께 사라진다 */
      if(x)x.onclick=()=>{
        const rest=draft.groups.filter(z=>z.id!==g.id);
        draft.groups=rest.length?rest:[{id:uid(),name:'새 그룹',cols:[]}];
        selG=draft.groups[0].id;draw();};
      const handle=hd.querySelector('.ghandle');
      handle.ondragstart=e=>{DRAG={kind:'group',gi};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','g');};
      handle.ondragend=()=>{DRAG=null;clearIns();};
      card.ondragover=e=>{if(!DRAG)return;e.preventDefault();
        if(DRAG.kind==='group'){clearIns();const r=card.getBoundingClientRect();
          card.classList.add(e.clientX<r.left+r.width/2?'ins-l':'ins-r');}
        else card.classList.add('dropok');};
      card.ondragleave=()=>card.classList.remove('dropok');
      card.ondrop=e=>{if(!DRAG)return;e.preventDefault();e.stopPropagation();
        if(DRAG.kind==='group'){const before=card.classList.contains('ins-l');clearIns();
          const it=draft.groups.splice(DRAG.gi,1)[0];
          let to=draft.groups.findIndex(z=>z.id===g.id);if(to<0)to=draft.groups.length;
          draft.groups.splice(before?to:to+1,0,it);DRAG=null;draw();}
        else if(DRAG.kind==='col'){clearIns();
          const it=draft.groups[DRAG.gi].cols.splice(DRAG.ci,1)[0];g.cols.push(it);DRAG=null;draw();}
        else if(DRAG.kind==='cat'){clearIns();
          if(!used(DRAG.k))g.cols.push(DRAG.k);
          selG=g.id;DRAG=null;draw();}};
      card.onclick=e=>{if(e.target===card||e.target.classList.contains('gbd')){selG=g.id;draw();}};
      const bd=el('div','gbd',card);
      if(!g.cols.length)bd.innerHTML='<span style="color:var(--muted);font-size:11px">위 목록에서 항목을 끌어다 놓거나 눌러서 추가</span>';
      g.cols.forEach((k,ci)=>{
        const c=el('span','chip on',bd);c.draggable=true;c.dataset.kind='col';c.dataset.gi=gi;c.dataset.ci=ci;
        c.innerHTML=`⠿ ${cdef[k]?cdef[k].l:k} <span class="x">✕</span>`;
        c.querySelector('.x').onclick=e=>{e.stopPropagation();g.cols.splice(ci,1);draw();};
        wireChip(c,'col');});});
    const add=el('button','btn sm',gz);add.textContent='＋ 그룹 추가';add.style.alignSelf='flex-start';
    add.onclick=()=>{const g={id:uid(),name:'새 그룹',cols:[]};draft.groups.push(g);selG=g.id;draw();};
    const ft=el('div','bfoot',b);
    ft.innerHTML='<button class="btn sm" data-a="reset" title="드래그로 바꾼 행 순서를 기본(가나다) 순서로 되돌립니다">행 순서 초기화</button>'
      +'<span class="hint">바꾸는 즉시 표에 반영됩니다</span>'
      +'<span class="spacer"></span>'
      +'<button class="btn sm primary" data-a="close">닫기</button>';
    ft.querySelector('[data-a=close]').onclick=()=>{host.classList.add('hidden');host.innerHTML='';};
    ft.querySelector('[data-a=reset]').onclick=()=>{cfg.order=null;delete cfg.sibOrder;opts.onApply&&opts.onApply();
      try{markDirty();saveLocal();}catch(e){}};
  }
  /* 바꾸는 즉시 표에 반영한다 — 예전에는 [적용] 을 눌러야 했다 */
  function commit(){
    const same=cfg.rows.length===draft.rows.length&&cfg.rows.every((r,i)=>r.k===draft.rows[i].k);
    cfg.rows=draft.rows.map(r=>({...r}));
    cfg.groups=draft.groups.filter(g=>g.cols.length)
      .map(g=>({id:g.id,name:g.name,solo:!!g.solo&&g.cols.length===1,cols:[...g.cols]}));
    if(!cfg.groups.length)cfg.groups=[{id:uid(),name:'예상 효율',cols:[]}];
    if(!same)cfg.order=null;
    opts.onApply&&opts.onApply();
    try{markDirty();saveLocal();}catch(e){}
  }
  function wireChip(c,kind){
    c.ondragstart=e=>{DRAG=kind==='row'?{kind:'row',i:+c.dataset.i}:{kind:'col',gi:+c.dataset.gi,ci:+c.dataset.ci};
      c.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','c');};
    c.ondragend=()=>{c.classList.remove('dragging');DRAG=null;clearIns();};
    c.ondragover=e=>{if(!DRAG||DRAG.kind!==kind)return;e.preventDefault();e.stopPropagation();clearIns();
      const r=c.getBoundingClientRect();c.classList.add(e.clientX<r.left+r.width/2?'ins-l':'ins-r');};
    c.ondrop=e=>{if(!DRAG||DRAG.kind!==kind)return;e.preventDefault();e.stopPropagation();
      const before=c.classList.contains('ins-l');clearIns();
      if(kind==='row'){const to=+c.dataset.i,it=draft.rows.splice(DRAG.i,1)[0];
        let idx=to>DRAG.i?to-1:to;draft.rows.splice(before?idx:idx+1,0,it);}
      else{const tg=+c.dataset.gi,tc=+c.dataset.ci;
        const it=draft.groups[DRAG.gi].cols.splice(DRAG.ci,1)[0];
        let idx=tc;if(DRAG.gi===tg&&DRAG.ci<tc)idx--;
        draft.groups[tg].cols.splice(before?idx:idx+1,0,it);}
      DRAG=null;draw();};
  }
  draw(true);
}
function mergeSpans(keys,depth){
  const span=keys.map(()=>Array(depth).fill(1));
  for(let c=0;c<depth;c++){let start=0;
    for(let r=1;r<=keys.length;r++){
      const same=r<keys.length&&keys[r].slice(0,c+1).join(SEP)===keys[start].slice(0,c+1).join(SEP);
      if(!same){span[start][c]=r-start;for(let x=start+1;x<r;x++)span[x][c]=0;start=r;}}}
  return span;
}

/* 소계 행까지 포함해 rowspan을 정확히 계산 (소계가 끼어도 열이 밀리지 않음) */
function pivotLayout(keys,rows){
  const D=rows.length,out=[];
  keys.forEach((vals,ri)=>{
    out.push({kind:'data',ri,vals});
    for(let L=D-1;L>=0;L--){
      /* 맨 마지막 기준 열의 소계는 그 행 하나의 합(=같은 값)이라 의미가 없고,
         "○○ 소계" 문구가 들어갈 오른쪽 기준 열이 없어 **값 열이 한 칸씩 밀린다** (v71).
         (광고상품을 빼서 매체가 마지막이 되면 기본 구성에서도 생긴다) */
      if(!rows[L].sub||L===D-1)continue;
      const nk=keys[ri+1];
      if(nk&&nk.slice(0,L+1).join(SEP)===vals.slice(0,L+1).join(SEP))continue;
      out.push({kind:'sub',level:L,vals:vals.slice(0,L+1)});}});
  /* 소계 행도 자기 계층(level)까지는 위 데이터 행과 같은 칸으로 묶는다 —
     그래야 "매체" 칸이 데이터 행 + 소계 행에 걸쳐 병합되고(A2:A3),
     "○○ 소계" 문구는 그 오른쪽 열(B)부터 시작한다 */
  const span=out.map(()=>Array(D).fill(0));
  for(let c=0;c<D;c++){
    let i=0;
    while(i<out.length){
      const r=out[i];
      if(r.kind==='sub'&&r.level<c){i++;continue;}
      const key=r.vals.slice(0,c+1).join(SEP);
      let j=i+1;
      while(j<out.length){
        const q=out[j];
        if(q.kind==='sub'&&q.level<c)break;
        if(q.vals.slice(0,c+1).join(SEP)!==key)break;
        j++;}
      span[i][c]=j-i;i=j;}}
  return {out,span};
}
/* 표에 보여 줄 차원 값. 광고상품처럼 한 라인에 여러 개가 들어간 칸은 **세로로 나열**한다
   (이름이 길어 가로로 이으면 열이 지나치게 넓어진다) */
const dimDisp=(k,v)=>k==='month'?(+String(v).slice(5))+'월':v;
const dimCellHTML=(k,v)=>{
  const t=dimDisp(k,v);
  if(MULTI_DIMS.includes(k)){
    const parts=parseMulti(t);
    if(parts.length>1)return parts.map(x=>`<span class="mline">${esc(x)}</span>`).join('');}
  return esc(t);
};
/* 사용자가 끌어서 정한 열 너비 — 표 설정(cfg.w)에 저장한다 */
function savedColW(cfg,k){return (cfg&&cfg.w&&+cfg.w[k])||0;}
/* 행 드래그 정렬 — 상위 그룹(마지막 차원을 제외한 prefix)이 같을 때만 */
let RDRAG=null;
/* 행 순서 드래그.
   · 말단 행: 같은 상위 그룹(data-pre) 안에서만 이동
   · 병합된 상위 셀(매체·광고상품 등): 그 계층의 블록 전체가 같은 부모 안에서만 이동
     → 소재 행은 광고상품 안에서만, 광고상품 행은 같은 매체 안에서만 움직인다 */
let BDRAG=null;
function enableRowDrag(tbl,cfg,rerender){
  if(isClient())return;
  const ROWS='tbody tr[data-key]';
  const clearIns=()=>tbl.querySelectorAll('.ins-top,.ins-bot').forEach(x=>x.classList.remove('ins-top','ins-bot'));
  const allKeys=()=>[...tbl.querySelectorAll(ROWS)].map(x=>x.dataset.key);
  tbl.querySelectorAll(ROWS).forEach(tr=>{
    tr.classList.add('drag');tr.draggable=true;
    tr.ondragstart=e=>{if(BDRAG)return;RDRAG={key:tr.dataset.key,pre:tr.dataset.pre};tr.classList.add('dragging');
      e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','r');};
    tr.ondragend=()=>{tr.classList.remove('dragging');RDRAG=null;clearIns();};
    tr.ondragover=e=>{
      if(!RDRAG||RDRAG.pre!==tr.dataset.pre||RDRAG.key===tr.dataset.key)return;
      e.preventDefault();clearIns();
      const r=tr.getBoundingClientRect();
      tr.classList.add(e.clientY<r.top+r.height/2?'ins-top':'ins-bot');};
    tr.ondrop=e=>{
      if(!RDRAG||RDRAG.pre!==tr.dataset.pre)return;
      e.preventDefault();const before=tr.classList.contains('ins-top');
      const keys=allKeys();
      const from=keys.indexOf(RDRAG.key);let to;
      keys.splice(from,1);to=keys.indexOf(tr.dataset.key);
      keys.splice(before?to:to+1,0,RDRAG.key);
      cfg.order=keys;
      /* 같은 순서를 다른 달의 같은 묶음에도 (v125) */
      try{const Lf=String(RDRAG.key).split(SEP).length-1;learnSibOrder(cfg,keys,Lf,sibPre(RDRAG.pre,Lf));}catch(x){}
      RDRAG=null;rerender();
      try{markDirty();saveLocal();}catch(x){}};
  });
  /* 상위 계층 블록 이동 */
  tbl.querySelectorAll('tbody td[data-pk]').forEach(td=>{
    if(td.dataset.lvl===undefined)return;
    td.draggable=true;td.classList.add('bdrag');
    td.title='끌어서 순서 변경 (같은 상위 그룹 안에서만)';
    td.ondragstart=e=>{e.stopPropagation();
      BDRAG={pk:td.dataset.pk,pp:td.dataset.pp,lvl:td.dataset.lvl};
      td.classList.add('bdragging');
      e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','b');};
    td.ondragend=e=>{e.stopPropagation();td.classList.remove('bdragging');BDRAG=null;clearIns();};
    td.ondragover=e=>{
      if(!BDRAG)return;e.stopPropagation();
      if(BDRAG.lvl!==td.dataset.lvl||BDRAG.pp!==td.dataset.pp||BDRAG.pk===td.dataset.pk)return;
      e.preventDefault();clearIns();
      const r=td.getBoundingClientRect();
      td.classList.add(e.clientY<r.top+r.height/2?'ins-top':'ins-bot');};
    td.ondrop=e=>{
      if(!BDRAG)return;e.stopPropagation();
      if(BDRAG.lvl!==td.dataset.lvl||BDRAG.pp!==td.dataset.pp||BDRAG.pk===td.dataset.pk)return;
      e.preventDefault();
      const before=td.classList.contains('ins-top');
      const keys=allKeys();
      const inBlk=(k,pk)=>k===pk||k.indexOf(pk+SEP)===0;
      const moving=keys.filter(k=>inBlk(k,BDRAG.pk));
      const rest=keys.filter(k=>!inBlk(k,BDRAG.pk));
      const tgt=td.dataset.pk;
      const first=rest.findIndex(k=>inBlk(k,tgt));
      const last=rest.length-1-[...rest].reverse().findIndex(k=>inBlk(k,tgt));
      const at=before?first:last+1;
      rest.splice(at<0?rest.length:at,0,...moving);
      cfg.order=rest;
      /* 같은 순서를 다른 달의 같은 묶음에도 (v125) */
      try{const Lb=+BDRAG.lvl;learnSibOrder(cfg,rest,Lb,sibPre(BDRAG.pp,Lb));}catch(x){}
      /* 맨 위 단계(구분 등)를 옮겼으면 그 순서를 따로 기억 — 머리글 정렬을 켜 둬도 유지된다 (v124) */
      if(BDRAG.lvl==='0')cfg.topOrder=[...new Set(rest.map(k=>k.split(SEP)[0]))];
      BDRAG=null;rerender();
      try{markDirty();saveLocal();}catch(x){}};
  });
}
/* 같은 상위 그룹 안에서 값이 같은(또는 빈) 세로 구간을 하나의 셀로 합친다 */
function mergeVertical(tbl,key){
  const rows=[...tbl.querySelectorAll('tbody tr')];
  let a=null,aGrp=null,aVal=null,span=0;
  const flush=()=>{if(a&&span>1)a.setAttribute('rowspan',span);a=null;aGrp=null;aVal=null;span=0;};
  rows.forEach(tr=>{
    if(!tr.dataset.key){flush();return;}                 /* 소계·합계 행에서 끊는다 */
    const grp=tr.dataset.key.split(SEP)[0];
    const td=tr.querySelector(`td[data-mk="${key}"]`);
    if(!td){if(a&&aGrp===grp)span++;else flush();return;} /* 이미 병합된 구간의 후속 행 */
    const v=td.getAttribute('data-mv')||'';
    if(a&&aGrp===grp&&aVal===v){td.remove();span++;return;}
    flush();a=td;aGrp=grp;aVal=v;span=1;});
  flush();
}
const applyOrder=(entries,cfg)=>{
  if(!cfg.order)return entries;
  const idx=k=>{const i=cfg.order.indexOf(k);return i<0?1e9:i;};
  return entries.slice().sort((a,b)=>idx(a[0])-idx(b[0]));
};
/* ===== 형제 순서 공유 (v125) =====
   한 묶음 안에서 끌어 바꾼 순서를, 상위 묶음이 **'월' 만 다른** 다른 묶음에도 똑같이 쓴다.
   예) 월 › 매체 › 광고상품 표에서 8월 YouTube 의 VVC 를 맨 위로 → 9월 · 10월 YouTube 도 VVC 가 맨 위.
       8월 안에서 Meta 를 YouTube 위로 올리면 다른 달도 Meta 가 위.
   규칙은 표 설정 cfg.sibOrder 에 { '광고상품@매체=YouTube': ['VVC','VRC',…] } 로 담겨 캠페인 문서와 함께 저장된다.
   열쇠에 '월' 값을 넣지 않으므로 **나중에 생기는 달에도** 같은 순서가 걸린다.
   구분 · 매체처럼 월이 아닌 상위 값은 열쇠에 남는다 — 브랜딩 YouTube 와 퍼포먼스 YouTube 는 따로 정한다. */
const SIB_FREE_DIMS=['month'];
function sibRuleKey(dims,L,vals){
  return dims[L]+'@'+dims.slice(0,L).map((d,i)=>SIB_FREE_DIMS.includes(d)?'':d+'='+vals[i])
    .filter(Boolean).join('\u0002');}
/* 단계마다 형제 묶음을 규칙 순서로 다시 세운다. 규칙에 없는 값은 지금 순서 그대로 뒤에.
   같은 묶음 줄은 한데 모인다(떨어져 있던 새 행도 제 묶음 안으로) — valsOf(item) = 그 줄의 차원 값 배열 */
function applySibOrder(list,dims,cfg,valsOf){
  const so=cfg&&cfg.sibOrder;
  if(!so||typeof so!=='object'||!Object.keys(so).length||!dims||!dims.length)return list;
  const walk=(items,L)=>{
    if(L>=dims.length||items.length<2)return items;
    const groups=new Map();
    items.forEach(it=>{const v=String(valsOf(it)[L]);if(!groups.has(v))groups.set(v,[]);groups.get(v).push(it);});
    let order=[...groups.keys()];
    const rule=order.length>1?so[sibRuleKey(dims,L,valsOf(items[0]).map(String))]:null;
    if(Array.isArray(rule)&&rule.length){
      const rk=v=>{const i=rule.indexOf(v);return i<0?1e9:i;};
      order=order.map((v,i)=>({v,i,r:rk(v)})).sort((a,b)=>a.r-b.r||a.i-b.i).map(x=>x.v);}
    return order.flatMap(v=>walk(groups.get(v),L+1));};
  return walk(list,0);}
/* 끌어 옮긴 뒤의 줄 목록(keys)에서 그 부모(pre) 아래 L 단계 형제 순서를 읽어 규칙으로 남긴다 */
function learnSibOrder(cfg,keys,L,pre){
  const dims=(cfg&&cfg.rows||[]).map(r=>r.k);
  if(dims.length<2||!(L>=0&&L<dims.length)||pre.length!==L)return;
  const seq=[];
  keys.forEach(k=>{const v=String(k).split(SEP);
    if(pre.every((x,i)=>v[i]===x)&&!seq.includes(v[L]))seq.push(v[L]);});
  if(seq.length<2)return;
  const rk=sibRuleKey(dims,L,pre);
  const old=(cfg.sibOrder&&Array.isArray(cfg.sibOrder[rk]))?cfg.sibOrder[rk]:[];
  cfg.sibOrder={...(cfg.sibOrder||{}),[rk]:seq.concat(old.filter(v=>!seq.includes(v)))};}
/* 부모 값 배열 — 맨 위 단계의 부모는 빈 배열. 구분이 비어 있는('') 묶음도 있으므로 단계 수로 판단한다 */
const sibPre=(s,L)=>L===0?[]:String(s==null?'':s).split(SEP);

/* ===== 머리글 팝업 (v72) — 머리글을 누르면 그 열이 무슨 값인지 설명하고,
   그 열 기준으로 오름차순 · 내림차순 정렬을 고른다. 모든 표(서머리 · 일자별 · 미디어믹스 · TV)에 쓴다.
   입력 표(데이터 입력 · 예상효율 입력)는 기존 정렬 · 필터 메뉴 위에 같은 설명을 붙인다. */
let HP_DOWN_GRIP=false;
document.addEventListener('mousedown',e=>{const t=e.target;HP_DOWN_GRIP=!!(t&&t.closest&&t.closest('.colgrip'));},true);
function openHeadPop(th,o){
  closeTblMenu();
  const info=(typeof colInfo==='function')?colInfo(o.k,o.label,o.scope):{};
  const d=o.dir||0;
  const pop=document.createElement('div');pop.className='thpop hpop';
  pop.innerHTML=`<div class="thttl">${esc(o.label)}</div>`
    +(info.desc?`<div class="thdesc">${info.desc}</div>`:'')
    +(info.formula?`<div class="thform"><span>계산</span><b>${esc(info.formula)}</b></div>`:'')
    +(info.note?`<div class="thdesc sub">${info.note}</div>`:'')
    +(o.sortable===false?''
      :`<div class="thsep"></div>
        <button type="button" class="thi${d===1?' on':''}" data-sort="1">▲ 오름차순 정렬</button>
        <button type="button" class="thi${d===-1?' on':''}" data-sort="-1">▼ 내림차순 정렬</button>`
        +(d?`<button type="button" class="thi" data-sort="0">정렬 해제 (원래 순서)</button>`:''));
  document.body.appendChild(pop);
  const r=th.getBoundingClientRect();
  pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,r.left))+'px';
  const below=r.bottom+6;
  pop.style.top=(below+pop.offsetHeight>innerHeight-8?Math.max(8,r.top-pop.offsetHeight-6):below)+'px';
  pop.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{closeTblMenu();o.onSort&&o.onSort(+b.dataset.sort);});
  return pop;}
/* 머리글 칸들에 팝업을 건다 — list: [{th,k,label,sortable}] · o: {cur:{k,dir}, onSort(k,dir), scope} */
function wireHeadPops(list,o){
  (list||[]).forEach(it=>{
    const th=it.th;if(!th)return;
    const dir=o.cur&&o.cur.k===it.k?o.cur.dir:0;
    th.classList.add('thpk');
    th.classList.toggle('srt-a',dir===1);th.classList.toggle('srt-d',dir===-1);
    if(!th.title)th.title='눌러서 설명 · 정렬';
    th.addEventListener('click',e=>{
      if(HP_DOWN_GRIP)return;
      const t=e.target;if(t&&t.closest&&t.closest('.colgrip,.thmenu,input,select,a,button'))return;
      const nowDir=o.cur&&o.cur.k===it.k?o.cur.dir:0;
      openHeadPop(th,{k:it.k,label:it.label||th.textContent.trim(),scope:o.scope,dir:nowDir,
        sortable:it.sortable!==false,onSort:dd=>o.onSort(it.k,dd)});});});}
/* 정렬 값 — 칸에 찍힌 글자에서 숫자를 뽑는다(₩ · , · % · x · p 제거). 숫자가 아니면 글자 그대로 */
function hpVal(html){
  const t=String(html==null?'':html).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
  if(!t||/^[–\-—]$/.test(t))return NaN;
  const m=t.replace(/[,₩원\s]/g,'').match(/^[+\-]?\d+(\.\d+)?/);
  if(m&&/^[+\-]?[\d.,₩원\s]+(%|%p|x|배|회|초|일)?$/.test(t.replace(/\s/g,'')))return parseFloat(m[0]);
  return t;}
/* 비교 — 빈 값(NaN)은 방향과 상관없이 언제나 맨 뒤 */
function hpCmp(a,b,dir){
  const an=typeof a==='number',bn=typeof b==='number';
  if(an||bn){
    const aa=an&&isFinite(a),bb=bn&&isFinite(b);
    if(!aa&&!bb){if(!an&&!bn)return String(a).localeCompare(String(b),'ko',{numeric:true})*dir;return an?1:bn?-1:0;}
    if(!aa)return 1;if(!bb)return -1;
    return (a-b)*dir;}
  return String(a).localeCompare(String(b),'ko',{numeric:true})*dir;}
/* 피벗(서머리 · 미디어믹스) — 같은 부모 안에서 형제끼리 그 열 값으로 정렬한다.
   묶음(소계) 단위는 묶음 값으로, 맨 아래 행은 행 값으로 줄 세운다. valOf(prefix) → 그 묶음의 값 */
function hpSortEntries(entries,dims,sort,valOf){
  if(!sort||!sort.dir)return entries;
  const di=dims.indexOf(sort.k);          /* 행 머리(매체 · 광고상품 …) 열이면 그 단계만 이름순 */
  const memo=new Map();
  const v=pre=>{const key=pre.join('\u0001');if(!memo.has(key))memo.set(key,valOf(pre));return memo.get(key);};
  return entries.slice().sort((a,b)=>{
    const av=a[0].split(SEP),bv=b[0].split(SEP);
    for(let i=0;i<dims.length;i++){
      if(av[i]===bv[i])continue;
      if(di>=0){if(i===di)return hpCmp(av[i],bv[i],sort.dir);return 0;}
      const c=hpCmp(v(av.slice(0,i+1)),v(bv.slice(0,i+1)),sort.dir);
      if(c)return c;
      return 0;}
    return 0;});}
/* 피벗 머리글 칸 목록 — [{th,k,label}] (행 머리 + 값 열) */
function pivotHeadList(tbl,cfg,cols,dims,cdef){
  const out=[];
  const gs=(cfg.groups||[]).filter(g=>g.cols.length);
  const soloThs=[...tbl.querySelectorAll('thead th.g.solo')];
  const row2=tbl.tHead&&tbl.tHead.rows[1]?[...tbl.tHead.rows[1].cells]:[];
  const leadThs=tbl.tHead&&tbl.tHead.rows[0]?[...tbl.tHead.rows[0].cells].slice(0,dims.length):[];
  leadThs.forEach((th,i)=>out.push({th,k:dims[i],label:th.textContent.trim()}));
  let si=0,ri=0,ci=0;
  gs.forEach(g=>{
    if(g.solo&&g.cols.length===1){const th=soloThs[si++];out.push({th,k:cols[ci++],label:th&&th.textContent.trim()});}
    else g.cols.forEach(()=>{const th=row2[ri++];out.push({th,k:cols[ci++],label:th&&th.textContent.trim()});});});
  return out;}
/* 화면에서만 쓰는 정렬 상태 (저장하지 않는다) — 표마다 열쇠 */
const HP_SORT={};

/* ===== 4. 캠페인 요약 · 진행 현황 · 도넛 · 타일 ===== */
const tip=$('tip');
function showTip(x,y,html){tip.innerHTML=html;tip.style.opacity=1;
  const w=tip.offsetWidth,h=tip.offsetHeight;
  tip.style.left=Math.min(x+14,innerWidth-w-10)+'px';tip.style.top=Math.max(10,y-h-14)+'px';}
const hideTip=()=>tip.style.opacity=0;

/* 색 보정 — 밝기만 바꾸면 채도가 죽으므로 HSL 로 바꿔 명도·채도를 같이 조절한다 */
const hex2rgb=h=>{h=h.replace('#','');
  if(h.length===3)h=h.split('').map(c=>c+c).join('');
  return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};
function rgb2hsl([r,g,b]){r/=255;g/=255;b/=255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;
  let h=0,s=0;
  if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);
    h=mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4);h/=6;}
  return [h,s,l];}
function hsl2rgb([h,s,l]){
  if(!s)return [l,l,l].map(v=>Math.round(v*255));
  const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=t=>{t=(t+1)%1;
    if(t<1/6)return p+(q-p)*6*t;
    if(t<1/2)return q;
    if(t<2/3)return p+(q-p)*(2/3-t)*6;
    return p;};
  return [f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255));}
const clamp01=v=>Math.min(1,Math.max(0,v));
/* dl = 명도 증감, ds = 채도 증감 (밝게 할수록 채도를 조금 올려 색이 바래지 않게)
   ⚠ 원래 색이 거의 무채색이면 채도를 올리지 않는다 (v53) —
   무채색 화이트 테마에서 도넛 링만 푸른 기가 돌던 원인. */
const adjust=(color,dl,ds)=>{const [h,s,l]=rgb2hsl(hex2rgb(color));
  const add=s<.10?0:(ds||0);
  return 'rgb('+hsl2rgb([h,clamp01(s+add),clamp01(l+dl)]).join(',')+')';};

/* 도넛 링용 그라데이션 — 시작(위)은 밝게, 끝(아래)은 진하게.
   호를 따라가는 그라데이션은 SVG 에 없으므로 대각선 linearGradient 로 농담 차이를 준다. */
function ringGrad(defs,color){
  const id=uid();
  const g=S('linearGradient',{id,x1:'0',y1:'0',x2:'1',y2:'1'},defs);
  S('stop',{offset:'0%','stop-color':adjust(color,.12,.06)},g);
  S('stop',{offset:'50%','stop-color':color},g);
  S('stop',{offset:'100%','stop-color':adjust(color,-.09,.04)},g);
  return `url(#${id})`;
}
/* 달성률 호는 살짝 비쳐서, 페이스보다 앞서 있어도 뒤의 목표 페이스 호가 보인다 */
/* 달성률 호는 거의 불투명하게 — 다크톤에서 목표 페이스 호와 구분이 안 되던 문제 */
const ACH_OPACITY=.96;
/* 끝이 둥근 호(round cap)를 정확한 길이로 그린다.
   round cap 은 양 끝에서 선 두께의 절반만큼 더 튀어나가므로,
   대시 길이를 두께만큼 줄이고 시작점을 절반 앞으로 밀어 실제로 보이는 구간을 맞춘다.
   (이 보정을 빼면 회색 트랙을 덮거나 100% 초과에서 시작점 위에 투톤이 생긴다 — 함정 9)
   호가 캡 지름보다 짧으면 캡을 접어(butt) 값이 과장되지 않게 한다. */
function capDash(cir,f,TH){
  const len=cir*Math.min(Math.max(f,0),1);
  if(len<=0.0001)  return {'stroke-dasharray':`0 ${cir}`,'stroke-linecap':'butt'};
  if(len>=cir-.5)  return {'stroke-dasharray':`${cir} ${cir}`,'stroke-linecap':'butt'};
  /* 캡 지름보다 짧은 호는 대시를 0 에 가깝게 두고 둥근 캡만 남긴다 —
     butt 로 자르면 아주 짧은 구간이 곧은 막대처럼 보였다 */
  if(len<=TH*1.05) return {'stroke-dasharray':`0.01 ${cir}`,
    'stroke-dashoffset':-(len/2),'stroke-linecap':'round'};
  return {'stroke-dasharray':`${len-TH} ${cir}`,'stroke-dashoffset':-TH/2,'stroke-linecap':'round'};
}
/* KPI 링 · 진행 현황 막대 색 — 대시보드 배경 그라데이션과 같은 남색 계열, 채도를 살렸다 */
let KPI_RING=['#3d6390','#5a80a8','#8AA3BE'];   /* 테마에 따라 syncThemeColors 가 갈아 끼운다 */
/* 도넛 뒤 트랙 — 예전 #eaedf1 은 너무 밝아 흰 글씨가 안 읽혔다 */
let DONUT_TRACK='#c9d1da';
let PACE_SEG=['#34567c','#4c729a','#6f90b0','#98adc4','#bcc9d7'];
/* 얇은 목표 페이스 막대 — 앞서면 초록 · 뒤처지면 붉은 계열 */
/* 막대 위를 흐르는 색 물결 — 앞서면 초록 · 뒤처지면 붉은색. 남색 막대 위에 얹는다 */
const AMB_OK=[126,196,152], AMB_NG=[227,109,92];
/* 페이스 대비 ±6%p 를 만점으로 본다. 1%p 만 벌어져도 색이 보이도록 바닥값(.32)을 준다 —
   ±10%p 기준일 때는 1%p 차이가 세기 .1 이라 붉은 기가 전혀 안 보였다. */
function ambLevel(pr){
  const t=Math.min(Math.abs((isFinite(pr)?pr:1)-1)/.06,1);
  return t<.03?0:.32+t*.5;
}
/* 달성률 숫자 색 — 남색에서 초록/붉은색으로 물든다 */
let PACE_TONE='#3f5d80', TONE_OK='#4f8666', TONE_NG='#a85f57';
/* 두 hex 색을 t(0~1) 만큼 섞는다 */
function mixHex(a,b,t){
  const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));
  const A=h(a),B=h(b);
  return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');
}

const PATTERN="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='46' height='46'%3E%3Crect x='4' y='7' width='38' height='30' rx='5' fill='%23ffffff' fill-opacity='0.11'/%3E%3Ccircle cx='15' cy='17' r='3.6' fill='%23ffffff' fill-opacity='0.17'/%3E%3Cpath d='M8 33 L19 20 L27 28 L32 23 L38 33 Z' fill='%23ffffff' fill-opacity='0.17'/%3E%3C/svg%3E\")";

function renderCampBar(){
  /* 디지털 · OTT 를 나눈 캠페인은 지금 영역의 라인만 (v141) */
  const LS=areaLines(),pS=LS.map(l=>l.start).filter(Boolean).sort()[0]||campStart(),pE=LS.map(l=>l.end).filter(Boolean).sort().slice(-1)[0]||campEnd();
  const gross=sum(LS.map(lineGross));
  const it=(k,v)=>`<div class="it"><span class="k">${k}</span><span class="v">${v}</span></div>`;
  $('campBar').innerHTML=it('캠페인',CAMPAIGN.name)+it('광고주',CAMPAIGN.advertiser)
    +it('집행 기간',`${pS.replace(/-/g,'.')} – ${pE.replace(/-/g,'.')}`)
    +it('총 예산',won(gross));
  /* 보너스가 없으면 보너스율은 굳이 적지 않는다 */
  const br=bonusRate(LS);
  $('campBar').innerHTML+=it('총 Value',`${won(sum(LS.map(lineValue)))}`
    +(br>0.0005?` <span style="color:var(--muted);font-weight:600;font-size:11.5px">보너스율 ${pct(br,1)}</span>`:''));
}
/* 만 · 억 단위 축약 (막대 안 · 종합 목표 내역에서 쓴다) */
const manUnit=n=>{
  if(!isFinite(n))return '–';
  n=Math.round(n);
  if(n>=100000000)return (n/100000000).toFixed(1).replace(/\.0$/,'')+'억';
  if(n>=10000)return Math.round(n/10000).toLocaleString('ko-KR')+'만';
  return n.toLocaleString('ko-KR');};
/* 각 라인이 자기 KPI 로 쌓은 실적 · 목표를 지표별로 모은다 */
/* 각 라인이 자기 KPI 로 쌓은 실적 · 목표를 지표별로 모은다.
   목표 페이스(due)는 단순 경과일 비율이 아니라 라인별 집행 기간을 반영한다 —
   각 라인의 목표를 그 라인의 집행 일수로 나눠 하루치를 구하고 오늘까지 지난 날만큼 더한다.
   그래서 캠페인 중간에 들어온 매체는 시작 전까지 목표에 잡히지 않는다. */
/* 진행 현황에 세우는 지표 — 목표가 잡힌 지표는 모두 보여 준다.
   예전에는 "그 라인의 KPI" 인 지표만 세어서, CPM 라인 하나뿐이면 노출이 캠페인 전체가 아니라
   그 라인 것만 잡혀 실제보다 훨씬 작게 나왔다. 지금은 목표가 있는 모든 라인을 더한다. */
const PACE_METRICS=['imp','click','view','conv','eng','lead','install'];
function paceKpiRows(){
  /* 목표는 캠페인 전체 기준, 실적(paceSum)은 기간 필터를 따른다.
     목표 페이스(due)는 라인 목표 ÷ 라인 전체 집행일수 × 지금까지 집행된 날 수 (paceDue) */
  const per=new Map();
  activeLines().forEach(l=>{
    PACE_METRICS.forEach(k=>{
      const goal=goalIn(l,k);if(!goal)return;
      if(!per.has(k))per.set(k,{k,act:0,goal:0,due:0,media:new Map()});
      const o=per.get(k);
      const got=paceSum(l.daily[k])||0;
      o.act+=got;o.goal+=goal;o.due+=paceDue(l,k);
      o.media.set(l.media,(o.media.get(l.media)||0)+got);});});
  return [...per.values()].filter(x=>x.goal>0)
    .map(x=>({...x,media:[...x.media.entries()].map(([m,v])=>({m,v}))
      .filter(y=>y.v>0).sort((a,b)=>b.v-a.v)}))
    .sort((a,b)=>b.goal-a.goal);
}
/* KPI 달성률 — 라인을 **자기 KPI 지표**별로 묶어 집행 ÷ 목표 (KPI 도넛의 고리와 같은 계산).
   서로 다른 지표(노출 · 클릭 · 조회 …)를 그냥 더하면 노출 수가 전부를 덮어 버리므로 더하지 않는다. */
function kpiAchRows(ls){
  const safe=v=>isFinite(v)?v:0;
  return [...new Set((ls||[]).map(kpiOf))].map(k=>{
    const it=ls.filter(l=>kpiOf(l)===k);
    const goal=safe(sum(it.map(l=>goalIn(l,k)))),act=safe(sum(it.map(l=>paceSum(l.daily&&l.daily[k]))));
    return {k,act,goal,w:sum(it.map(lineGross)),ach:goal?act/goal:0};})
    .sort((a,b)=>b.w-a.w);
}
/* 여러 KPI 를 한 숫자로 — KPI 가 하나면 그 값, 여러 개면 예산으로 가중 평균.
   예산이 아직 없으면(무상·미입력) 단순 평균으로 — 0 으로 떨어지지 않게 (v70). 도넛 가운데 숫자 · 엑셀 리포트 공용 */
function kpiAchMix(rows){
  const safe=v=>isFinite(v)?v:0;
  const totW=sum(rows.map(r=>safe(r.w)));
  return rows.length===0?0
    :rows.length===1?safe(rows[0].ach)
    :totW?sum(rows.map(r=>safe(r.ach)*safe(r.w)))/totW
    :sum(rows.map(r=>safe(r.ach)))/rows.length;
}
/* 캠페인 진행 현황에서 숨긴 지표 (v82) — ⚙ 표시 항목. 캠페인 문서(views.paceHide)에 담긴다 */
var PACE_HIDE=[];
/* 유입 (IWV) 줄 (v102) — 매체가 약속한 목표가 없는 지표라 달성률 · 페이스를 낼 수 없다.
   막대는 늘 100% 로 꽉 채우고 매체별 비중만 보여 준다. 오른쪽은 유입 합계 · 유입률(유입 ÷ 클릭) */
function paceIwvRow(){
  const m=new Map();let act=0,clk=0;
  activeLines().forEach(l=>{const v=paceSum(l.daily&&l.daily.iwv)||0;if(!v)return;
    act+=v;clk+=paceSum(l.daily&&l.daily.click)||0;m.set(l.media,(m.get(l.media)||0)+v);});
  if(!(act>0))return null;
  return {k:'iwv',act,clk,media:[...m.entries()].map(([k,v])=>({m:k,v})).filter(y=>y.v>0).sort((a,b)=>b.v-a.v)};}
function openPaceCfg(){
  const all=paceKpiRows();
  const iw=paceIwvRow();if(iw)all.push({k:'iwv',goal:0,iwv:iw.act});
  if(!all.length){confirmModal('표시할 지표가 없습니다.','예상효율 입력에 목표(예상 노출 · 클릭 · 조회 …)를 넣으면 여기에 지표가 생깁니다.',()=>{},'확인');return;}
  const box=openModal('캠페인 진행 현황 · 표시 항목',
    `<div class="hint" style="margin-bottom:10px">${L('체크한 지표만 캠페인 진행 현황에 막대로 보입니다. 광고주(뷰어) 화면에도 똑같이 적용됩니다.',
      'Only checked metrics appear as bars in Campaign progress — the advertiser (viewer) screen follows the same setting.')}</div>
     <div class="pacecfg">${all.map(x=>`<label class="pcrow"><input type="checkbox" class="colcfg-chk" data-pk="${x.k}" ${PACE_HIDE.includes(x.k)?'':'checked'}>
       <b>${x.k==='iwv'?L('유입 (IWV)','Inflow (IWV)'):esc(KPI_LABEL[x.k]||x.k)}</b><span class="hint">${x.k==='iwv'?`${L('목표 없음 · 집행','no goal · actual')} <span>${manUnit(x.iwv)}</span>`:`${L('목표','Goal')} <span>${manUnit(x.goal)}</span>`}</span></label>`).join('')}</div>`,
    '<div class="spacer"></div><button class="btn primary" data-close>닫기</button>',{w:420});
  box.querySelectorAll('[data-pk]').forEach(cb=>cb.onchange=()=>{
    const k=cb.dataset.pk;PACE_HIDE=PACE_HIDE.filter(x=>x!==k);if(!cb.checked)PACE_HIDE.push(k);
    try{renderPace();}catch(e){}
    try{markDirty();saveLocal();}catch(e){}});
}

/* ===== 캠페인 진행 현황 — 게이지형 (v128) =====
   관리자가 고른다(views.paceStyle). 왼쪽 = 핵심 KPI 반원 게이지, 오른쪽 = 나머지 지표 막대.
   게이지: 0% = 162°, 100% = 18°, 띠는 양쪽 수평선(180° · 0°)까지 — 오른쪽 18°~0° 는 100% 초과(최대 112.5%).
   구역은 목표 페이스(p = 오늘까지 목표 ÷ 전체 목표) 기준: 효율 저조 < 0.5875p ≤ 주의 < 0.9125p ≤ 적정 ≤ 1.0875p < 우수.
   바늘이 있는 구역만 색 · 은은한 움직임(어두운 쪽으로만), 나머지 구역은 무채색. 바늘은 띠를 바늘 모양으로 오려 낸 자리. */
var PACE_STYLE='basic';
const PG={A0:162,A1:18,VMAX:1.125,VMIN:-0.125,CX:300,CY:312,R:240,RI:134,ZB:{warn:0.5875,ok:0.9125,great:1.0875},v:0,anim:0};
const PG_ZL={bad:['효율 저조','Low'],warn:['주의','Caution'],ok:['적정','On pace'],great:['우수','Ahead']};
const pgZone=pr=>pr<PG.ZB.warn?'bad':pr<PG.ZB.ok?'warn':pr<=PG.ZB.great?'ok':'great';
function setPaceStyle(s){
  PACE_STYLE=s==='gauge'?'gauge':'basic';
  try{renderPace();}catch(e){console.warn(e);}
  try{markDirty();saveLocal();}catch(e){}}
function paintPaceStyle(){
  const g=$('paceStyle');if(!g)return;
  g.querySelectorAll('[data-ps]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.ps===PACE_STYLE?'true':'false');
    if(!b.onclick)b.onclick=()=>{if(b.dataset.ps!==PACE_STYLE)setPaceStyle(b.dataset.ps);};});}
function renderPaceGauge(all,rows,iw,iwOn,cs,sc,elapsedAll){
  const box=$('paceBox');
  /* 핵심 KPI — 예산 비중이 가장 큰 KPI (숨긴 지표면 보이는 것 중 첫째) */
  let mk0=null;try{const kr=kpiAchRows(activeLines());if(kr.length)mk0=kr[0].k;}catch(e){}
  const main=rows.find(x=>x.k===mk0)||rows[0];
  if(!main){box.innerHTML=`<div class="hint" style="padding:18px 6px">${all.length?L('표시할 지표를 모두 숨겼습니다 — ⚙ 표시 항목에서 다시 켤 수 있습니다.','All metrics are hidden — turn them back on in ⚙ Show items.')
    :L('예상효율 입력에 목표(예상 노출 · 클릭 …)를 넣으면 게이지가 생깁니다.','Add goals in the plan to see the gauge.')}</div>`;return;}
  const {A0,A1,VMAX,VMIN,CX,CY,R,RI}=PG,RM=(R+RI)/2;
  const lab=KPI_LABEL[main.k]||main.k;
  const p=main.goal?Math.min(Math.max(main.due/main.goal,0),1):0;
  const pr=main.due>0?main.act/main.due:1, ach=main.goal?main.act/main.goal:0, zk=pgZone(pr);
  const f=n=>n.toFixed(2),ang=v=>(A0-(A0-A1)*v)*Math.PI/180;
  const pt=(r,v)=>[CX+r*Math.cos(ang(v)),CY-r*Math.sin(ang(v))];
  const seg=(v0,v1)=>{if(v1-v0<1e-4)return '';const a=pt(R,v0),b=pt(R,v1),c=pt(RI,v1),d=pt(RI,v0);
    return `M${f(a[0])} ${f(a[1])}A${R} ${R} 0 0 1 ${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}A${RI} ${RI} 0 0 0 ${f(d[0])} ${f(d[1])}Z`;};
  /* 100% 위는 눌러 담는다: g(a) = 1 + 0.05·(1 − e^(−(a−1)/0.12)) — 바늘은 105% 를 넘지 않고, 구역 경계도 같은 눈금이라 바늘 · 구역 · 상태가 늘 맞는다 */
  const vis=a=>a<=1?Math.max(a,0):1+0.05*(1-Math.exp(-(a-1)/0.12));
  const clv=x=>vis(x);
  const bnd=[VMIN,clv(PG.ZB.warn*p),clv(PG.ZB.ok*p),clv(PG.ZB.great*p),VMAX],keys=['bad','warn','ok','great'],zi=keys.indexOf(zk);
  const za=a=>(A0-(A0-A1)*a);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sign=x=>(x>=0?'+':'−')+Math.abs(x*100).toFixed(1)+'%';
  /* 띠 */
  let band=keys.map((k,i)=>`<path d="${seg(bnd[i],bnd[i+1])}" style="fill:var(--${k===zk?'z':'n'}-${k})"/>`).join('')
    +`<path class="pg-zb" d="${seg(bnd[zi],bnd[zi+1])}" style="fill:var(--z-${zk}-d)"/>`
    +`<g clip-path="url(#pgBand)"><rect x="-20" y="0" width="640" height="340" fill="url(#pgSheen)"/>`
    +`<path d="M${f(pt(R-1,VMIN)[0])} ${f(pt(R-1,VMIN)[1])}A${R-1} ${R-1} 0 0 1 ${f(pt(R-1,VMAX)[0])} ${f(pt(R-1,VMAX)[1])}" fill="none" stroke-width="1.5" style="stroke:#fff;stroke-opacity:var(--rim)"/>`
    +`<path d="M${f(pt(RI+1,VMIN)[0])} ${f(pt(RI+1,VMIN)[1])}A${RI+1} ${RI+1} 0 0 1 ${f(pt(RI+1,VMAX)[0])} ${f(pt(RI+1,VMAX)[1])}" fill="none" stroke-width="2" style="stroke:#000;stroke-opacity:var(--rim-in)"/>`
    +`<g clip-path="url(#pgZone)">`
    +(reduce?'':`<g><circle cx="${CX}" cy="${CY-RM}" r="72" fill="url(#pgDeep)"/><animateTransform attributeName="transform" type="rotate" values="${90-za(bnd[zi])} ${CX} ${CY};${90-za(bnd[zi+1])} ${CX} ${CY};${90-za(bnd[zi])} ${CX} ${CY}" dur="6.5s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"/></g>`)
    +`<circle class="pg-glow" r="88" fill="url(#pgDeep)"/></g></g>`;
  const cuts=bnd.slice(1,4).filter(b=>b>.001&&b<VMAX-.001);
  band+=`<path d="${cuts.map(b=>{const a=pt(RI-1,b),c=pt(R+1,b);return `M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}`;}).join('')}" stroke-width="4" fill="none" style="stroke:var(--surface)"/>`;
  /* 눈금 — 띠 안 바깥 가장자리 · 틈에 걸리는 것은 생략 · 바늘 구역은 그 색의 어두운 톤(반투명), 나머지는 옅은 흰색 */
  const vpx=v=>v*(A0-A1)*Math.PI/180*(R-12),tks={bad:'',warn:'',ok:'',great:''};
  for(let i=0;i<=20;i++){const v=i/20;if(cuts.some(c=>Math.abs(vpx(v)-vpx(c))<5))continue;
    let z=0;while(z<3&&v>=bnd[z+1])z++;const a=pt(R-5,v),b=pt(i%2?R-12:R-21,v);
    tks[keys[z]]+=`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;}
  band+=keys.filter(k=>tks[k]).map(k=>`<path d="${tks[k]}" stroke-width="2.8" stroke-linecap="round" fill="none" style="stroke:var(${k===zk?'--tk-'+k:'--tk-n'});stroke-opacity:${k===zk?.45:1}"/>`).join('');
  /* 집행일 점 + 양 끝 곡선 글씨 */
  const N=Math.max(cs.days,1),E=Math.min(Math.max(elapsedAll,0),N);
  let dots='';for(let i=0;i<N;i++){const q=pt(R+13,(i+.5)/N),today=i===E-1;
    if(today)dots+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="6.6" fill="none" stroke-width="1.2" opacity=".45" style="stroke:var(--dot-on)"/>`;
    dots+=`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${today?3.6:N>60?1.8:2.7}" style="fill:var(${i<E?'--dot-on':'--dot-off'})"/>`;}
  const RT=R+13,arcD=(a0,a1)=>{const P=a=>[CX+RT*Math.cos(a*Math.PI/180),CY-RT*Math.sin(a*Math.PI/180)];const p0=P(a0),p1=P(a1);
    return `M${f(p0[0])} ${f(p0[1])}A${RT} ${RT} 0 0 1 ${f(p1[0])} ${f(p1[1])}`;},gap=(A0-A1)/N/2+2.2;
  let labs='';for(let i=0;i<=10;i++){const v=i/10,q=pt(R+33,v),c=Math.cos(ang(v));
    labs+=`<text x="${f(q[0])}" y="${f(q[1])}" text-anchor="${c<-.25?'end':c>.25?'start':'middle'}" dominant-baseline="middle" font-size="11" font-weight="${i%5?300:400}" opacity="${i>10?.7:1}" style="fill:var(--muted)">${i*10}%</text>`;}
  const svg=`<svg class="pg-svg" viewBox="-20 22 640 314" role="img" aria-label="${esc(`${L('핵심 KPI','Key KPI')} ${lab} ${pct(ach,1)}, ${L('페이스 대비','vs pace')} ${sign(pr-1)}`)}">
    <defs><clipPath id="pgBand"><path d="${seg(VMIN,VMAX)}"/></clipPath><clipPath id="pgZone"><path d="${seg(bnd[zi],bnd[zi+1])}"/></clipPath>
      <linearGradient id="pgSheen" x1="0" y1="${CY-R}" x2="0" y2="${CY}" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:#fff;stop-opacity:var(--sheen-t)"/><stop offset=".45" style="stop-color:#fff;stop-opacity:0"/><stop offset="1" style="stop-color:#000;stop-opacity:var(--sheen-b)"/></linearGradient>
      <radialGradient id="pgDeep"><stop offset="0" style="stop-color:var(--z-${zk}-dd);stop-opacity:.95"/><stop offset=".5" style="stop-color:var(--z-${zk}-dd);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--z-${zk}-dd);stop-opacity:0"/></radialGradient>
      <mask id="pgCut" maskUnits="userSpaceOnUse" x="-20" y="0" width="640" height="340"><rect x="-20" y="0" width="640" height="340" fill="#fff"/><path class="pg-cut" fill="#000"/></mask>
      <path id="pgArcL" d="${arcD(182,A0+gap)}" fill="none"/><path id="pgArcR" d="${arcD(A1-gap,-2)}" fill="none"/></defs>
    <g mask="url(#pgCut)">${band}</g>${dots}${labs}
    ${[[L('효율 저조','Low'),CX-RM],[L('효율 우수','High'),CX+RM]].map(([t,x])=>`<text x="${f(x)}" y="${CY+17}" text-anchor="middle" font-size="11" font-weight="500" style="fill:var(--muted)">${esc(t)}</text>`).join('')}
    <text font-size="11.5" font-weight="600" dominant-baseline="middle" style="fill:var(--dot-on)"><textPath href="#pgArcL" startOffset="100%" text-anchor="end">${esc(L(`집행 ${E}일`,`Day ${E}`))}</textPath></text>
    <text font-size="11.5" font-weight="500" dominant-baseline="middle" style="fill:var(--muted)"><textPath href="#pgArcR" startOffset="0%" text-anchor="start">${esc(L(`남은 ${N-E}일`,`${N-E} days left`))}</textPath></text>
    <text x="${CX}" y="${CY-92}" text-anchor="middle" font-size="15" font-weight="700" style="fill:var(--ink2)">${esc(L('핵심 KPI','Key KPI'))} : ${esc(lab)}</text>
    <text class="pg-big" x="${CX}" y="${CY-26}" text-anchor="middle" font-size="56" font-weight="800" letter-spacing="-2" style="fill:var(--ink);font-variant-numeric:tabular-nums"><tspan class="pg-bi"></tspan><tspan class="pg-bf" font-size="28" font-weight="700" letter-spacing="-.5" dx="2"></tspan></text>
    <text x="${CX}" y="${CY-1}" text-anchor="middle" font-size="12.5" font-weight="300" style="fill:var(--ink2)">${esc(L(`집행 ${lab} ${fmt(Math.round(main.act))} / 목표 ${lab} ${fmt(Math.round(main.goal))}`,`Actual ${fmt(Math.round(main.act))} / Goal ${fmt(Math.round(main.goal))} ${lab}`))}</text>
  </svg>`;
  /* 게이지 아래 — 나머지 지표 한 줄 칩 (v129 · 시안 F): 이름 · 달성률 · 얇은 막대. 자세한 수치는 마우스 */
  const others=rows.filter(x=>x!==main);
  const row=x=>{const l=KPI_LABEL[x.k]||x.k,r=x.goal?x.act/x.goal:0,xr=x.due>0?x.act/x.due:1;
    return `<div class="pg-chip pgm" data-tip="${esc(JSON.stringify({l,act:x.act,goal:x.goal,due:x.due,r,pr:xr,media:x.media}))}">
      <b>${esc(l)}</b><strong>${pct(r,1)}</strong>
      <div class="bar"><i data-w="${(Math.min(Math.max(r,0),1)*100).toFixed(2)}"></i></div></div>`;};
  const iwRow=x=>`<div class="pg-chip pgiw" data-itip="${esc(JSON.stringify({act:x.act,clk:x.clk}))}"><b>${L('유입 (IWV)','Inflow (IWV)')}</b><strong>${fmt(Math.round(x.act))}</strong>
      <div class="bar none"></div></div>`;
  const side=others.map(row).join('')+(iwOn?iwRow(iw):'');
  const narrow=sc.startIso!==cs.startIso&&false;
  box.innerHTML=`<div class="pg">
    <div class="pg-l pgm" data-tip="${esc(JSON.stringify({l:lab,act:main.act,goal:main.goal,due:main.due,r:ach,pr,media:main.media}))}">
      <div class="pg-stat" style="background:var(--p-${zk});color:var(--t-${zk})"><i style="background:var(--z-${zk}-d)"></i>${esc(L(PG_ZL[zk][0],PG_ZL[zk][1]))} · ${L('페이스 대비','vs pace')} ${sign(pr-1)}</div>
      ${svg}
      <div class="pg-foot">${L('집행 기간','Flight')} ${mdy(cs.startIso)} – ${mdy(cs.endIso)}<span class="phead" style="display:none">${Math.round(E/N*100)}% 경과</span></div>
    </div>
    ${side?`<div class="pg-chips">${side}</div>`:''}
  </div>`;
  /* 바늘 · 큰 숫자 — 지난번 자리에서 새 자리로 */
  const sv=box.querySelector('.pg-svg'),cut=sv.querySelector('.pg-cut'),glow=sv.querySelector('.pg-glow'),bi=sv.querySelector('.pg-bi'),bf=sv.querySelector('.pg-bf');
  const needle=v=>{const RB=RI-2,dv=(15/RB)/Math.PI,tip=pt(R-9,v),bl=pt(RB,v-dv),br=pt(RB,v+dv),b0=pt(RI-30,v);
    return `M${f(b0[0])} ${f(b0[1])}L${f(bl[0])} ${f(bl[1])}L${f(tip[0])} ${f(tip[1])}L${f(br[0])} ${f(br[1])}Z`;};
  const setBig=r=>{const t=(Math.max(r,0)*100).toFixed(1).split('.');bi.textContent=t[0];bf.textContent='.'+t[1]+'%';};
  const to=Math.max(vis(ach),.004),from=PG.v,t0=performance.now(),dur=(reduce||from===to)?0:900;
  cancelAnimationFrame(PG.anim);
  const step=now=>{const k=dur?Math.min((now-t0)/dur,1):1,e=1-Math.pow(1-k,3),v=from+(to-from)*e;PG.v=v;
    cut.setAttribute('d',needle(v));const g=pt(RM,v);glow.setAttribute('cx',f(g[0]));glow.setAttribute('cy',f(g[1]));
    setBig(k<1&&to?ach*(v/to):ach);if(k<1)PG.anim=requestAnimationFrame(step);};
  step(t0);if(dur)PG.anim=requestAnimationFrame(step);
  /* 탭이 가려져 있으면 rAF 가 멈춘다 — 끝 상태는 따로 보장 */
  if(dur)setTimeout(()=>{if(PG.v!==to){cancelAnimationFrame(PG.anim);step(t0+dur);}},dur+250);
  /* 막대 채우기 */
  requestAnimationFrame(()=>box.querySelectorAll('.pg-chip .bar i[data-w]').forEach(i=>i.style.width=i.dataset.w+'%'));
  box.querySelectorAll('.pg-chip').forEach(c=>{let o=null;try{o=JSON.parse(c.dataset.tip||c.dataset.itip);}catch(e){return;}
    c.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,c.dataset.tip
      ?`<div class="t">${esc(o.l)}</div><div class="r"><span class="l">${L('집행','Actual')}</span><b>${fmt(Math.round(o.act))}</b></div>`
        +`<div class="r"><span class="l">${L('목표','Goal')}</span><b>${fmt(Math.round(o.goal))}</b></div>`
        +`<div class="r"><span class="l">${L('달성률','Achieved')}</span><b>${pct(o.r,1)}</b></div>`
        +`<div class="r"><span class="l">${L('페이스 대비','vs pace')}</span><b>${sign(o.pr-1)}</b></div>`
      :`<div class="t">${L('유입 (IWV)','Inflow (IWV)')}</div><div class="r"><span class="l">${L('유입','Inflow')}</span><b>${fmt(Math.round(o.act))}</b></div>`
        +`<div class="r"><span class="l">${L('유입률','Inflow rate')}</span><b>${o.clk?pct(o.act/o.clk,2):'–'}</b></div>`));
    c.addEventListener('mouseleave',hideTip);});
  /* 게이지에 마우스 — 수치 */
  sv.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,`<div class="t">${esc(L('핵심 KPI','Key KPI'))} · ${esc(lab)}</div>`
    +`<div class="r"><span class="l">${L('집행','Actual')}</span><b>${fmt(Math.round(main.act))}</b></div>`
    +`<div class="r"><span class="l">${L('목표','Goal')}</span><b>${fmt(Math.round(main.goal))}</b></div>`
    +`<div class="r"><span class="l">${L('오늘까지 목표','Goal to date')}</span><b>${fmt(Math.round(main.due))}</b></div>`
    +`<div class="r"><span class="l">${L('달성률','Achieved')}</span><b>${pct(ach,1)}</b></div>`
    +`<div class="r"><span class="l">${L('페이스 대비','vs pace')}</span><b>${sign(pr-1)}</b></div>`));
  sv.addEventListener('mouseleave',hideTip);
  pgAlign();
}
/* 게이지 바닥(수평선) = 오른쪽 마지막 막대 바닥 — 둘 중 위에 있는 쪽을 내린다 */
function pgAlign(){
  const box=$('paceBox'),pg=box&&box.querySelector('.pg');if(!pg)return;
  const l=pg.querySelector('.pg-l'),r=pg.querySelector('.pg-r'),sv=pg.querySelector('.pg-svg');if(!r||!sv)return;
  l.style.paddingTop='';r.style.paddingTop='';
  if(getComputedStyle(pg).flexDirection==='column'||pg.offsetWidth<760)return;
  const bars=r.querySelectorAll('.bar');if(!bars.length)return;
  const sr=sv.getBoundingClientRect();if(!sr.height)return;
  const gB=sr.top+(PG.CY-22)*sr.height/314;
  const bB=bars[bars.length-1].getBoundingClientRect().bottom;
  const d=Math.round(gB-bB);
  if(d>0)r.style.paddingTop=(parseFloat(getComputedStyle(r).paddingTop)+d)+'px';
  else if(d<0)l.style.paddingTop=(parseFloat(getComputedStyle(l).paddingTop)-d)+'px';
}
addEventListener('resize',(()=>{let t=0;return ()=>{clearTimeout(t);t=setTimeout(()=>{try{pgAlign();}catch(e){}},150);};})());
function renderPace(){
  const sc=paceScope();          /* 기간 필터 구간 — 집행 수치와 머리글 */
  const cs=campScope();          /* 캠페인 전체 — 날짜 칸과 시작/종료일 */
  const all=paceKpiRows();
  const rows=all.filter(x=>!PACE_HIDE.includes(x.k));
  const iw=paceIwvRow(),iwOn=!!iw&&!PACE_HIDE.includes('iwv');
  /* 날짜 칸은 늘 캠페인 전체 일수만큼 그리고, 기간 필터로 고른 날만 색을 채운다.
     (9/1~9/2 를 고르면 30칸 중 2칸만 칠해진다) */
  const cells=[...Array(cs.days)].map((_,i)=>{
    const gi=cs.i0+i;
    const d=ALLDATES[gi],hol=holName(d),rest=d.getDay()===0||d.getDay()===6||!!hol;
    const on=gi>=sc.i0&&gi<=sc.i1&&gi<ELAPSED;
    const kind=hol?'공휴일':(d.getDay()===0?'일요일':d.getDay()===6?'토요일':'평일');
    return `<i class="${on?'on':''}${rest?' rest':''}" data-dtip="${esc(JSON.stringify({
      d:`${dFull(d)} (${WD[d.getDay()]})`,kind,hol:hol||'',on,gi}))}"></i>`;}).join('');
  /* 지표마다 한 줄 — 합산 수치는 쓰지 않는다 */
  const line=(x,i)=>{
    const l=KPI_LABEL[x.k]||x.k, c=PACE_SEG[i%PACE_SEG.length];
    const r=x.goal?x.act/x.goal:0, f=Math.min(Math.max(r,0),1)*100;
    const pace=Math.min(Math.max(x.goal?x.due/x.goal:0,0),1)*100;
    /* 페이스 대비 성과 — 막대를 지나가는 색 물결의 색과 세기를 정한다.
       정확히 페이스면 세기 0 이라 순수 남색으로 보인다. */
    const pr=x.due?x.act/x.due:1, ahead=pr>=1;
    const amb=ambLevel(pr), C=ahead?AMB_OK:AMB_NG;
    const ambc=`rgba(${C[0]},${C[1]},${C[2]},${amb.toFixed(3)})`;
    /* 막대가 아주 짧으면 지나가는 물결만으로는 색이 안 보인다 — 옅은 고정 색조를 함께 깐다 */
    const ambf=`${C[0]} ${C[1]} ${C[2]}`;            /* 고정 색조의 색만 — 세기는 --ambp 로 */
    const amba=(amb*0.62).toFixed(3);
    /* 오른쪽 달성률 숫자 색 — 물결과 같은 방향으로 남색에서 물든다 */
    const tone=mixHex(PACE_TONE, ahead?TONE_OK:TONE_NG, Math.min(Math.abs(pr-1)/.06,1));
    /* 매체 구간 — 색은 모두 같고 간격으로만 나눈다.
       각 구간의 %는 "그 매체가 전체 목표의 몇 %를 채웠나" 라서 다 더하면 달성률이 된다. */
    const bg=`linear-gradient(150deg,${adjust(c,.08,.05)},${c})`;
    /* 매체 구간의 폭은 그 매체가 채운 양의 비율 그대로.
       예전에는 Math.max(y.v,1) 이라 실적이 0 인 매체도 한 칸을 차지해 균등하게 보였다. */
    const segList=(x.media.length?x.media.filter(y=>y.v>0):[]);
    const useList=(segList.length?segList:[{m:'–',v:Math.max(x.act,1)}]);
    /* 구간 폭은 **실적 비율 그대로**.
       예전에는 flex-grow 로 나눴는데, 안쪽 여백(9px×2)이 flex-basis 밖에 붙어서
       실적이 적을 때는 여백이 폭을 지배해 모든 매체가 똑같은 너비로 보였다.
       → 퍼센트로 못 박고 여백은 box-sizing 안으로 넣는다. */
    const segTot=sum(useList.map(y=>+y.v||0))||1;
    const segs=useList.map((y,si)=>
      `<i style="width:${(y.v/segTot*100).toFixed(4)}%" data-m="${esc(y.m)}" data-si="${si}">`
      +`<span class="nm">${esc(y.m)}</span>`
      +`<span class="pc">${pct(x.goal?y.v/x.goal:0,1)}</span></i>`).join('');
    return `<div class="pline">
      <div class="pside"><div class="nm1">${esc(l)}</div><div class="sub1">집행 ${manUnit(x.act)}</div></div>
      <div class="pmid">
        <div class="pdotrow"><i style="left:${pace}%"></i></div>
        <div class="pbar" data-tip="${esc(JSON.stringify({l,act:x.act,goal:x.goal,due:x.due,
          r,pr,tone,ambc,media:useList}))}">
          <div class="mstack" style="width:${f}%;--segbg:${bg};--ambc:${ambc};--ambrgb:${ambf};--amba:${amba}">${segs}</div>
          <div class="sheen" style="width:${f}%"></div>
        </div>
      </div>
      <div class="pside r"><div class="nm1">${pct(r,1)}</div><div class="sub1">목표 ${manUnit(x.goal)}</div></div>
    </div>`;};
  /* 유입 줄 — 늘 100% · 페이스 점 없음 · 무채색 */
  const iwLine=x=>{
    const bg='linear-gradient(150deg,#a3a8ae,#80868d)';
    const segs=x.media.map((y,si)=>`<i style="width:${(y.v/x.act*100).toFixed(4)}%" data-m="${esc(y.m)}" data-si="${si}">`
      +`<span class="nm">${esc(y.m)}</span><span class="pc">${pct(y.v/x.act,1)}</span></i>`).join('');
    return `<div class="pline piwv">
      <div class="pside"><div class="nm1">${L('유입 (IWV)','Inflow (IWV)')}</div><div class="sub1">${L('목표 없음 · 매체 비중','no goal · media share')}</div></div>
      <div class="pmid"><div class="pdotrow"></div>
        <div class="pbar" data-itip="${esc(JSON.stringify({act:x.act,clk:x.clk,media:x.media}))}">
          <div class="mstack" style="width:100%;--segbg:${bg};--ambc:transparent;--ambrgb:0 0 0;--amba:0">${segs}</div>
          <div class="sheen" style="width:100%"></div></div></div>
      <div class="pside r"><div class="nm1">${fmt(Math.round(x.act))}</div><div class="sub1">${L('유입률','Inflow rate')} ${x.clk?pct(x.act/x.clk,2):'–'}</div></div></div>`;};
  /* 머리글 — **총 일수는 언제나 캠페인 전체 일수**.
     조회 기간을 좁혀도 "총 N일" 이 그 구간 길이로 줄어들면 캠페인이 짧아진 것처럼 보인다.
     좁혀 본 경우에는 그 구간을 따로 덧붙여 알려 준다. */
  const dflt=mkScope(cs.startIso,cs.endIso>YESTERDAY?(YESTERDAY>=cs.startIso?YESTERDAY:cs.startIso):cs.endIso);
  const narrow=sc.startIso!==dflt.startIso||sc.endIso!==dflt.endIso;
  const den=cs.days;
  /* 며칠째인가도 캠페인 시작일 기준 — 조회 시작일이 아니라 */
  const elapsedAll=Math.min(cs.days,Math.max(0,dIdx(sc.endIso)-cs.i0+1));
  paintPaceStyle();
  if(PACE_STYLE==='gauge'){renderPaceGauge(all,rows,iw,iwOn,cs,sc,elapsedAll);return;}
  $('paceBox').innerHTML=`
    <div class="pacescroll"><div class="pacebody">
      <div class="phead">집행 ${elapsedAll}일차 <span class="sep">/</span> 총 ${den}일
        <span class="el">${Math.round(elapsedAll/Math.max(den,1)*100)}% 경과</span>
        ${narrow?`<span class="vw" title="지금 보고 있는 기간입니다 (${sc.days}일)">조회기간 : ${mdy(sc.startIso)}~${mdy(sc.endIso)}</span>`:''}</div>
      <div class="pline days">
        <div class="pside"><div class="nm1">시작일</div><div class="sub1">${dFull(cs.start)}(${WD[cs.start.getDay()]})</div></div>
        <div class="pmid"><div class="dgauge">${cells}</div></div>
        <div class="pside r"><div class="nm1">종료일</div><div class="sub1">${dFull(cs.end)}(${WD[cs.end.getDay()]})</div></div>
      </div>
      ${rows.map(line).join('')}
      ${iwOn?iwLine(iw):''}
      ${all.length&&!rows.length&&!iwOn?`<div class="hint" style="padding:12px 4px">${L('표시할 지표를 모두 숨겼습니다 — ⚙ 표시 항목에서 다시 켤 수 있습니다.','All metrics are hidden — turn them back on in ⚙ Show items.')}</div>`:''}
      <div class="pfoot"><i></i>막대 위의 점 = <b>목표 페이스</b>
        <span>라인별 집행 기간을 반영해 오늘까지 채웠어야 할 수준입니다 · 막대 색은 페이스보다 앞서면 초록, 뒤처지면 붉은색으로 은은하게 물듭니다</span></div>
    </div></div>`;
  wireGaugeTip();
  fitPaceLabels();
}
/* 날짜 칸에 마우스를 올리면 그 날짜·요일·휴일 여부를 보여 준다 */
function wireGaugeTip(){
  document.querySelectorAll('#paceBox .dgauge i[data-dtip]').forEach(c=>{
    let o=null;try{o=JSON.parse(c.dataset.dtip);}catch(e){return;}
    c.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,
      `<div class="t">${esc(o.d)}</div>`
      +`<div class="r"><span class="l">구분</span><b>${esc(o.kind)}</b></div>`
      +(o.hol?`<div class="r"><span class="l">공휴일</span><b>${esc(o.hol)}</b></div>`:'')
      +`<div class="r"><span class="l">집행</span><b>${o.on?'집행일':'조회 기간 밖'}</b></div>`));
    c.addEventListener('mouseleave',hideTip);});
}
/* 구간이 좁으면 % → 매체명 순서로 글자를 지운다.
   같은 자리에서 물결의 좌표계(막대 폭 · 물결 폭 · 구간의 시작 위치)도 잡아 둔다 —
   구간마다 배경을 따로 그리지만 시작 위치를 빼 주기 때문에 물결은 막대 전체를 하나로 지나간다. */
function fitPaceLabels(){
  /* 화면에 안 붙어 있거나 아직 폭이 0 이면 재지 않는다 (v51).
     예전에는 이때 잰 0 을 그대로 믿고 `.tight` 를 걸어 버려서
     탭을 열고 나서도 매체 이름이 영영 안 나왔다. */
  const box=$('paceBox');
  if(!box||!box.offsetParent||box.getBoundingClientRect().width<10)return;
  /* v204 — 먼저 모두 재고(읽기) 그다음 한꺼번에 쓴다. 재고 쓰고를 번갈아 하면 막대마다 배치를 다시 계산했다 */
  {const W2=[];document.querySelectorAll('#paceBox .pline:not(.days) .pbar').forEach(bar=>{
    const st=bar.querySelector('.mstack');if(!st)return;const W=bar.getBoundingClientRect().width,x0=st.getBoundingClientRect().left;
    W2.push([bar,W,[...st.querySelectorAll(':scope>i')].map(seg=>[seg,seg.getBoundingClientRect().left-x0])]);});
   W2.forEach(([bar,W,segs])=>{bar.style.setProperty('--barw',W.toFixed(1)+'px');bar.style.setProperty('--wavew',(W*2.4).toFixed(1)+'px');
     segs.forEach(([seg,o])=>seg.style.setProperty('--segoff',o.toFixed(1)+'px'));});}
  /* 구간 안쪽 여백(9px×2)과 간격 때문에 짧은 막대가 실제 달성률보다 길어 보였다.
     구간 하나당 22px 도 확보되지 않으면 여백을 모두 버리고 비율만 남긴다. */
  document.querySelectorAll('#paceBox .mstack').forEach(st=>{
    const w=st.getBoundingClientRect().width;
    const n=st.children.length||1;
    st.classList.toggle('tight',w/n<22);});
  /* 글자를 지울지는 **구간마다 따로** 정한다 — 좁은 구간이 많다고 넓은 구간의
     매체 이름까지 같이 사라지면 안 된다 (v51).
     ⚠ 글자 수 × 상수로 어림잡지 말 것 (v52) — 글꼴(Pretendard)이 늦게 실리거나
     한글·영문이 섞이면 어림값이 빗나가 이름이 "You…" 처럼 잘려 보인다.
     **실제로 그려 보고 넘치면 지운다** (scrollWidth > clientWidth). */
  document.querySelectorAll('#paceBox .mstack>i').forEach(seg=>{
    const nm=seg.querySelector('.nm');if(!nm)return;
    const pc=seg.querySelector('.pc');
    const w=seg.getBoundingClientRect().width;
    seg.classList.remove('nolb','nopc');
    /* 여백(9px×2)이 폭의 절반을 넘으면 여백부터 버린다 */
    seg.classList.toggle('nopad',w<40);
    /* 이름이 한 글자라도 잘리면 이름·%를 통째로 지운다 (반쪽짜리 글자는 안 보이느니만 못하다) */
    if(nm.scrollWidth>nm.clientWidth+1){seg.classList.add('nolb');return;}
    if(pc&&pc.scrollWidth>pc.clientWidth+1)seg.classList.add('nopc');});
  wirePaceTip();
  /* 유입 줄 툴팁 — 합계 · 유입률, 매체 구간에 올리면 그 매체 몫 */
  document.querySelectorAll('#paceBox .pbar[data-itip]').forEach(bar=>{
    if(bar.__tip)return;bar.__tip=1;
    let d=null;try{d=JSON.parse(bar.dataset.itip);}catch(e){return;}
    const head=`<div class="t">${L('유입 (IWV)','Inflow (IWV)')} · ${L('목표 없음','no goal')}</div>`
      +`<div class="r"><span class="l">${L('유입 합계','Total')}</span><b>${fmt(Math.round(d.act))}</b></div>`
      +`<div class="r"><span class="l">${L('유입률 (유입/클릭)','Inflow rate')}</span><b>${d.clk?pct(d.act/d.clk,2):'–'}</b></div>`;
    const list=d.media.map(y=>`<div class="r"><span class="l">${esc(y.m)}</span><b>${fmt(Math.round(y.v))} · ${pct(y.v/d.act,1)}</b></div>`).join('');
    bar.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,head+list));
    bar.addEventListener('mouseleave',hideTip);});
  startAmb();
}
/* 막대에 마우스를 올리면 그 지표의 색과 함께 페이스 대비 차이를 알려준다 */
function wirePaceTip(){
  document.querySelectorAll('#paceBox .pbar[data-tip]').forEach(bar=>{
    if(bar.__tip)return;bar.__tip=1;
    let d=null;try{d=JSON.parse(bar.dataset.tip);}catch(e){return;}
    /* 페이스 대비 = **달성률 − 목표 페이스** (%p 차이).
       예전에는 집행/채웠어야 할 양의 비율(−25.7%)이라 "달성률 7.3% · 페이스 9.8%" 와
       숫자가 맞지 않아 읽기 어려웠다. 이제는 7.3 − 9.8 = −2.5%p 로 바로 읽힌다. */
    const paceR=d.goal?d.due/d.goal:0;
    const gap=(d.r-paceR)*100;
    const ahead=gap>=0;
    const sw=`<span class="tsw" style="background:${d.ambc}"></span>`;
    const html=`<div class="t">${sw}${esc(d.l)} · 페이스 대비 `
      +`<b style="color:${ahead?'#7ec98f':'#f0a89c'}">${(ahead?'+':'−')+Math.abs(gap).toFixed(1)}%p</b></div>`
      +`<div class="r"><span class="l">달성률</span><b>${pct(d.r,1)}</b></div>`
      +`<div class="r"><span class="l">목표 페이스</span><b>${pct(d.goal?d.due/d.goal:0,1)}</b></div>`
      +`<div class="r"><span class="l">집행 / 목표</span><b>${fmt(Math.round(d.act))} / ${fmt(Math.round(d.goal))}</b></div>`
      +`<div class="r"><span class="l">오늘까지 채웠어야 할 양</span><b>${fmt(Math.round(d.due))}</b></div>`
      +`<div class="r"><span class="l">차이</span><b>${(d.act>=d.due?'+':'−')+fmt(Math.round(Math.abs(d.act-d.due)))}</b></div>`;
    /* 마우스를 올린 동안에는 막대를 페이스 색(초록·붉은색)으로 통째로 바꿔 보여 준다 */
    const hot=d.pr>=1?AMB_OK:AMB_NG;
    const lv=Math.max(.45,Math.min(Math.abs(d.pr-1)/.06,1));
    const base=hex2rgb(PACE_TONE);
    const mixc=base.map((v,i)=>Math.round(v+(hot[i]-v)*lv));
    bar.style.setProperty('--hotc',`rgb(${mixc.join(',')})`);
    bar.addEventListener('mouseenter',()=>bar.classList.add('hot'));
    bar.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,html));
    bar.addEventListener('mouseleave',()=>{bar.classList.remove('hot');hideTip();});
    /* 매체 구간 하나에 올리면 — 그 매체 값 + 전체 매체 현황을 함께 보여 준다 */
    const ml=Array.isArray(d.media)?d.media:[];
    const tot=sum(ml.map(y=>+y.v||0))||0;
    bar.querySelectorAll('.mstack>i[data-si]').forEach(seg=>{
      const y=ml[+seg.dataset.si];if(!y)return;
      const mine=`<div class="t">${sw}${esc(y.m)} · ${esc(d.l)}</div>`
        +`<div class="r"><span class="l">이 매체 집행</span><b>${fmt(Math.round(y.v))}</b></div>`
        +`<div class="r"><span class="l">전체 목표 대비</span><b>${pct(d.goal?y.v/d.goal:0,1)}</b></div>`
        +`<div class="r"><span class="l">집행분 중 비중</span><b>${pct(tot?y.v/tot:0,1)}</b></div>`;
      const all=`<div class="tsec">전체 ${esc(d.l)}</div>`
        +`<div class="r"><span class="l">달성률 · 목표 페이스</span>`
        +`<b>${pct(d.r,1)} · ${pct(d.goal?d.due/d.goal:0,1)}</b></div>`
        +`<div class="r"><span class="l">집행 / 목표</span>`
        +`<b>${fmt(Math.round(d.act))} / ${fmt(Math.round(d.goal))}</b></div>`
        +`<div class="tsec">매체별 집행</div>`
        +ml.map(z=>`<div class="r${z.m===y.m?' me':''}"><span class="l">${esc(z.m)}</span>`
          +`<b>${fmt(Math.round(z.v))} <span class="sm">${pct(tot?z.v/tot:0,1)}</span></b></div>`).join('');
      seg.addEventListener('mousemove',e=>{e.stopPropagation();
        bar.classList.add('hot');showTip(e.clientX,e.clientY,mine+all);});
      seg.addEventListener('mouseleave',e=>{e.stopPropagation();});});});
}
/* 물결은 지표마다 따로 돌지 않고 --ambt 하나(같은 값)로 전부 같이 움직인다.
   0 → 1 → 0 으로 부드럽게 오가며 한 바퀴가 13초. */
let AMB_RAF=null;
/* 움직임 줄이기(접근성) 설정 — 물결 · 스파크라인 빛 띠가 따른다 */
function reduceMotion(){
  try{return matchMedia('(prefers-reduced-motion:reduce)').matches;}catch(e){return false;}}
function startAmb(){
  if(AMB_RAF!==null)return;
  /* 움직임 줄이기면 돌리지 않는다 — 등록 속성의 초기값(.5)이 곧 고정 모습이다 */
  if(reduceMotion()){AMB_RAF=-1;return;}
  const P=13000;
  /* v78 — 초당 약 15번만 쓴다. 매 프레임(60번) 쓸 만큼 빨리 변하는 값이 아니다 */
  const GAP=66;
  let lt='',lp='',last=-1e9,segs=null;
  const next=()=>{AMB_RAF=requestAnimationFrame(step);};
  const step=ts=>{
    const b=$('paceBox');
    if(!b||!b.querySelector('.mstack')){AMB_RAF=null;return;}
    /* 보이지 않는 동안에는 쉰다 (v56).
       ⚠ 이 고리가 페이지에서 가장 비싼 상시 작업이었다 — 매 프레임 #paceBox 에
       사용자 정의 속성 두 개를 써 넣으면 그 안의 구간 전부가 스타일 재계산 + 다시 칠하기 대상이 된다.
       다른 탭을 보고 있거나 이 영역이 화면 밖으로 밀려 있어도 쉬지 않고 돌았다.
       화면에 있을 때의 모습과 주기는 ts(문서 시각) 기준이라 조금도 달라지지 않는다.
       v78 — 숨어 있는 동안에는 프레임마다 깨지 않고 0.3초마다 한 번만 살핀다 */
    if(!ambVisible(b)){AMB_RAF=setTimeout(next,300);return;}
    if(ts-last<GAP){next();return;}
    last=ts;
    const t=(ts%P)/P;
    const vt=((1-Math.cos(t*2*Math.PI))/2).toFixed(4);
    /* 짧은 막대는 지나가는 물결이 눈에 띄지 않아 고정 색조만 계속 보였다.
       고정 색조의 세기도 같은 주기로 0 ↔ 1 을 오가게 해 기본 색과 번갈아 보이게 한다. */
    /* 고정 색조의 세기 — 0 에 더 오래 머물게 해서 기본 색이 보이는 시간을 늘린다 */
    const w=(1-Math.cos(t*2*Math.PI))/2;
    const vp=Math.pow(w,2.1).toFixed(4);
    /* 값은 구간(<i>)마다 직접 쓴다 (v78 · 등록 속성이라 아래로 물려주지 않는다 — 01-head 의 @property).
       다시 그려 구간이 바뀌었으면 값이 같아도 새 구간에 한 번 써 준다 */
    const cur=b.querySelectorAll('.mstack>i');
    const fresh=!segs||segs.length!==cur.length||segs[0]!==cur[0];
    if(fresh)segs=cur;
    /* 값이 그대로면 쓰지 않는다 */
    if(fresh||vt!==lt){lt=vt;segs.forEach(s=>s.style.setProperty('--ambt',vt));}
    if(fresh||vp!==lp){lp=vp;segs.forEach(s=>s.style.setProperty('--ambp',vp));}
    /* 다음 쓰기까지는 프레임마다 깨지 않고 타이머로 쉰다 */
    AMB_RAF=setTimeout(next,GAP-12);};
  next();
}
/* 물결을 돌릴 만큼 #paceBox 가 실제로 보이는가 — 탭이 숨었거나 화면 밖이면 false.
   IntersectionObserver 로 상태만 받아 두고, 못 쓰는 환경에서는 늘 보이는 것으로 본다. */
let AMB_VIS=null,AMB_IO=null,AMB_EL=null;
function ambVisible(b){
  if(document.hidden)return false;
  if(typeof IntersectionObserver!=='function')return true;
  if(AMB_EL!==b){
    AMB_EL=b;AMB_VIS=null;
    if(AMB_IO)try{AMB_IO.disconnect();}catch(e){}
    AMB_IO=new IntersectionObserver(es=>{AMB_VIS=es[es.length-1].isIntersecting;},{rootMargin:'120px'});
    try{AMB_IO.observe(b);}catch(e){AMB_VIS=true;}}
  /* 아직 첫 보고가 오기 전에는 보이는 것으로 본다 (첫 프레임을 건너뛰지 않도록) */
  return AMB_VIS!==false;
}
addEventListener('resize',()=>{if($('paceBox'))fitPaceLabels();});
/* 숨어 있던 영역이 다시 보이거나 폭이 바뀌면 그때 다시 잰다 (v51).
   대시보드가 아닌 탭에서 그려졌거나 영역을 접었다 편 경우, 폭 0 으로 잰 값이 굳어
   매체 이름이 안 나오던 문제를 여기서 푼다. */
(function watchPaceWidth(){
  if(typeof ResizeObserver!=='function')return;
  let last=-1;
  const ro=new ResizeObserver(()=>{
    const box=$('paceBox');if(!box)return;
    const w=Math.round(box.getBoundingClientRect().width);
    if(w<10||w===last)return;
    last=w;fitPaceLabels();});
  const arm=()=>{const box=$('paceBox');if(box){try{ro.observe(box);}catch(e){}}};
  addEventListener('load',arm);setTimeout(arm,0);setTimeout(arm,900);
  /* 글꼴(Pretendard)이 늦게 실리면 글자 폭이 달라진다 — 실린 뒤에 한 번 더 잰다 (v52).
     이걸 안 하면 "글꼴 없이 쟀을 때는 맞았는데 지금은 잘려 보이는" 상태로 굳는다. */
  try{
    if(document.fonts){
      document.fonts.ready.then(()=>fitPaceLabels());
      document.fonts.addEventListener('loadingdone',()=>fitPaceLabels());}
  }catch(e){}
})();
/* 맨 앞 카드 — 전체 매체 기준 예산 소진율 */
function renderSpendDonut(box,pr){
  const ls=activeLines();
  const budget=sum(ls.map(lineGross));
  const spent=aggFacts(paceFacts()).cost;
  const rate=budget?spent/budget:0;
  const c=el('div','card donut spend',box);
  c.innerHTML=`<div class="dhd"><div class="k">예산 소진율</div>
      <div class="kpitag">전체 매체</div></div><div class="ring"></div>`;
  const ring=c.querySelector('.ring');
  const CC=136,VB=272,TH=27;
  /* 카드 크기에 맞춰 줄어들도록 — 고정 px 대신 100% */
    const svg=S('svg',{viewBox:`0 0 ${VB} ${VB}`,width:'100%',height:'100%'});
  const defs=S('defs',{},svg);
  const rad=VB/2-TH/2-24,cir=2*Math.PI*rad;
  const f=Math.min(Math.max(rate,0),1),pf=Math.min(Math.max(pr,0),1);
  S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:DONUT_TRACK,'stroke-width':TH},svg);
  /* 끝은 둥글게 — capDash 가 길이를 보정해서 회색 트랙을 침범하지 않는다 */
  S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:PACE,'stroke-width':TH,opacity:.9,
    ...capDash(cir,pf,TH),'data-axarc':`${cir},${pf},${TH}`,transform:`rotate(-90 ${CC} ${CC})`},svg);
  /* 게이지 색은 다른 KPI 카드와 동일 — 그라데이션 + 반투명(뒤의 목표 페이스가 비친다).
     100% 를 넘기면 뒤에 비칠 것이 없으므로 불투명하게 그려 톤이 갈리지 않게 한다 */
  S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:ringGrad(defs,KPI_RING[0]),'stroke-width':TH,
    'stroke-opacity':f>=1?1:ACH_OPACITY,...capDash(cir,f,TH),'data-axarc':`${cir},${f},${TH}`,
    transform:`rotate(-90 ${CC} ${CC})`},svg);
  /* 호 위에 소진 금액을 곡선으로 (다른 카드의 "집행 …" 라벨과 같은 방식) */
  (function(){
    const pxy=(deg,r2)=>{const a=(deg-90)*Math.PI/180;return [CC+Math.cos(a)*r2,CC+Math.sin(a)*r2];};
    const arcPath=(r2,d1,d2)=>{const [x1,y1]=pxy(d1,r2),[x2,y2]=pxy(d2,r2);
      const large=Math.abs(d2-d1)>180?1:0,sweep=d2>d1?1:0;
      return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r2} ${r2} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;};
    const label=`집행 ${won(spent)}`;
    const need=label.length*7.0+16;
    const id=uid();
    if(cir*f>need){
      S('path',{id,d:arcPath(rad,0,179),fill:'none'},defs);
      const t=S('text',{'font-size':11.5,'font-weight':800,fill:'#fff','dominant-baseline':'central'},svg);
      const tp=document.createElementNS(NS,'textPath');
      tp.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+id);
      tp.setAttribute('href','#'+id);tp.setAttribute('startOffset','12');
      tp.setAttribute('text-anchor','start');tp.textContent=label;t.appendChild(tp);
    }else{
      /* 호가 짧으면 호가 끝난 지점부터 트랙 위에 곡선으로 — 링 밖으로 튀어나가지 않게 */
      const id2=uid();
      S('path',{id:id2,d:arcPath(rad,360*f,360*f+179),fill:'none'},defs);
      const t=S('text',{'font-size':11.5,'font-weight':800,fill:'#fff','dominant-baseline':'central',
        stroke:'rgba(38,52,68,.42)','stroke-width':2.4,'paint-order':'stroke'},svg);
      const tp=document.createElementNS(NS,'textPath');
      tp.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+id2);
      tp.setAttribute('href','#'+id2);tp.setAttribute('startOffset','10');
      tp.setAttribute('text-anchor','start');tp.textContent=label;t.appendChild(tp);}
  })();
  /* 링 바깥에 목표 페이스 위치를 작은 점으로 — KPI 도넛과 똑같이 (v53).
     예전에는 예산 소진율 카드에만 이 점이 없어 기준선이 안 보였다. */
  if(pf>0.0005){
    const a=(360*pf-90)*Math.PI/180, r2=rad+TH/2+4.5;
    S('circle',{cx:(CC+Math.cos(a)*r2).toFixed(2),cy:(CC+Math.sin(a)*r2).toFixed(2),r:3.1,
      fill:PACE,stroke:'var(--surface)','stroke-width':1.2,class:'pacedot'},svg);}
  const hit=S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:'transparent','stroke-width':TH,
    style:'pointer-events:stroke'},svg);
  hit.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,
    `<div class="t">예산 소진율 · 전체 매체</div>`
    +`<div class="r"><span class="l">소진 광고비</span><b>${won(spent)}</b></div>`
    +`<div class="r"><span class="l">전체 예산</span><b>${won(budget)}</b></div>`
    +`<div class="r"><span class="l">소진율</span><b>${pct(rate,1)}</b></div>`
    +`<div class="r"><span class="l">목표 페이스</span><b>${pct(pr,1)}</b></div>`
    +`<div class="r"><span class="l">페이스 대비</span><b>${(rate-pr>=0?'+':'−')+Math.abs((rate-pr)*100).toFixed(1)}%p</b></div>`));
  hit.addEventListener('mouseleave',hideTip);
  ring.appendChild(svg);
  const ctr=el('div','ctr',ring);
  ctr.innerHTML=`<div class="ctrbox"><span class="achk">소진율</span>`
    +`<b class="achv mono">${pct(rate,1)}</b></div>`;
  const lg=el('div','dlgd',c);
  lg.innerHTML=`<span class="lg ach"><span class="sw"></span>실집행 소진율</span>`
    +`<span class="lg mute"><span class="sw"></span>목표 페이스</span>`;
}
/* KPI 달성 현황 카드의 좌우 순서 — 사용자가 끌어서 바꾼 순서를 기억한다 */
let DONUT_ORDER={};
/* 화면에서 뺀 항목 — 기준(매체별/상품별/제품별)마다 따로 기억한다 */
let DONUT_HIDE={};
/* 묶음 기준 — 매체 / 구분 · 매체 / 구분 / 매체 · 광고상품 / 제품.
   같은 매체를 여러 구분에서 집행하면 매체만으로는 나눌 수 없어서 "구분 · 매체" 를 넣었다. */
const donutKey=(l,mode)=>
  mode==='product'?l.media+' · '+l.product
  :mode==='segmedia'?(l.segment||'구분 없음')+' · '+l.media
  :mode==='segment'?(l.segment||'구분 없음')
  :l[mode];
/* 그 기준에서 나올 수 있는 모든 항목 — 예산 큰 순, 끌어서 바꾼 순서가 있으면 그 순서 */
function donutKeys(mode,all){
  const ls=activeLines();
  let keys=[...new Set(ls.map(l=>donutKey(l,mode)))];
  const bud={};keys.forEach(k=>{bud[k]=sum(ls.filter(l=>donutKey(l,mode)===k).map(lineGross));});
  keys.sort((a,b)=>(bud[b]-bud[a])||String(a).localeCompare(String(b),'ko'));
  const ord=DONUT_ORDER[mode]||[];
  if(ord.length){const ix=k=>{const i=ord.indexOf(k);return i<0?1e9:i;};
    keys=keys.slice().sort((a,b)=>ix(a)-ix(b));}
  if(all)return keys;
  const off=DONUT_HIDE[mode]||[];
  return keys.filter(k=>off.indexOf(k)<0);
}
/* 표시 항목 고르기 — 체크로 넣고 빼고, 끌어서 순서를 바꾼다 */
function openDonutPicker(){
  const mode=$('kpiGroupSel').value||'media';
  const label={media:'매체',segmedia:'구분 · 매체',segment:'구분',
    product:'광고상품',line:'제품'}[mode]||'항목';
  const ls=activeLines();
  const draw=()=>{
    const keys=donutKeys(mode,true),off=DONUT_HIDE[mode]||[];
    const bud=k=>sum(ls.filter(l=>donutKey(l,mode)===k).map(lineGross));
    $('dpList').innerHTML=keys.map(k=>
      `<div class="dprow" draggable="true" data-k="${esc(k)}">
         <span class="gr">⋮⋮</span>
         <label><input type="checkbox" ${off.indexOf(k)<0?'checked':''} data-ck="${esc(k)}"> ${esc(k)}</label>
         <span class="bd mono">${won(bud(k))}</span></div>`).join('');
    $('dpList').querySelectorAll('[data-ck]').forEach(cb=>cb.onchange=()=>{
      const cur=new Set(DONUT_HIDE[mode]||[]);
      if(cb.checked)cur.delete(cb.dataset.ck);else cur.add(cb.dataset.ck);
      DONUT_HIDE[mode]=[...cur];
      renderDonuts();try{markDirty();saveLocal();}catch(e){}});
    /* 행을 끌어서 순서 변경 */
    let from=null;
    $('dpList').querySelectorAll('.dprow').forEach(row=>{
      row.addEventListener('dragstart',e=>{from=row.dataset.k;row.classList.add('dragging');
        try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',from);}catch(x){}});
      row.addEventListener('dragend',()=>{from=null;
        $('dpList').querySelectorAll('.dprow').forEach(r=>r.classList.remove('dragging','dropT','dropB'));});
      row.addEventListener('dragover',e=>{if(from===null||from===row.dataset.k)return;e.preventDefault();
        const r=row.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;
        row.classList.toggle('dropB',after);row.classList.toggle('dropT',!after);});
      row.addEventListener('dragleave',()=>row.classList.remove('dropT','dropB'));
      row.addEventListener('drop',e=>{if(from===null||from===row.dataset.k)return;e.preventDefault();
        const r=row.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;
        const list=donutKeys(mode,true);
        const a=list.indexOf(from);if(a>=0)list.splice(a,1);
        let b2=list.indexOf(row.dataset.k);if(b2<0)b2=list.length;
        list.splice(after?b2+1:b2,0,from);
        DONUT_ORDER[mode]=list;from=null;
        renderDonuts();draw();try{markDirty();saveLocal();}catch(e2){}});});};
  openModal(`KPI 달성 현황 — 표시할 ${label}`,
    `<div class="hint" style="margin-bottom:8px">체크를 풀면 화면에서 빠집니다. 왼쪽을 끌어 순서를 바꿀 수 있습니다.</div>`
    +`<div id="dpList" class="dplist"></div>`,
    `<button class="btn" id="dpAll">전체 표시</button>`
    +`<button class="btn" id="dpNone">전체 숨김</button>`
    +`<div class="spacer"></div><button class="btn primary" data-close>닫기</button>`,{w:520});
  draw();
  $('dpAll').onclick=()=>{DONUT_HIDE[mode]=[];renderDonuts();draw();try{markDirty();saveLocal();}catch(e){}};
  $('dpNone').onclick=()=>{DONUT_HIDE[mode]=donutKeys(mode,true);renderDonuts();draw();
    try{markDirty();saveLocal();}catch(e){}};
}
function renderDonuts(){
  const box=$('donuts');box.innerHTML='';
  const mode=$('kpiGroupSel').value||'media';
  const ls=activeLines(),pr=paceRatio();
  let keys=donutKeys(mode);
  renderSpendDonut(box,pr);

  /* 배경 그라데이션(청록빛 남색)과 같은 계열로 채도를 올린 링 색 */
  const COL=KPI_RING;
  keys.forEach(name=>{
    const items=ls.filter(l=>donutKey(l,mode)===name);
    /* 목표 페이스는 **이 카드에 걸린 라인들** 기준 —
       아직 시작일이 오지 않은 매체는 페이스가 0 이어야 한다 (예전엔 캠페인 전체 비율을 썼다) */
    const cardPace=paceRatioOf(items);
    /* KPI가 섞여 있으면 예산이 큰 순으로 최대 2개까지만 겹쳐 그린다 (3개 이상은 판독이 어려움) */
    const MAXRING=2;
    const allKpis=[...new Set(items.map(kpiOf))]
      .map(k=>({k,w:sum(items.filter(l=>kpiOf(l)===k).map(lineGross))}))
      .sort((a,b)=>b.w-a.w);
    const kpis=allKpis.slice(0,MAXRING).map(x=>x.k);
    const restKpis=allKpis.slice(MAXRING).map(x=>x.k);
    const safe=v=>isFinite(v)?v:0;
    const mk=k=>{
      const it=items.filter(l=>kpiOf(l)===k),w=sum(it.map(lineGross));
      const goal=safe(sum(it.map(l=>goalIn(l,k))));
      const due=safe(sum(it.map(l=>paceDue(l,k))));
      const act=safe(sum(it.map(l=>paceSum(l.daily[k]))));
      /* 달성률 = 집행 ÷ 목표. 툴팁에 적히는 집행·목표와 늘 같은 값이 되게 (v70).
         예전에는 라인별 달성률을 **예산으로 가중 평균** 했는데, 예산을 아직 안 넣었거나
         무상(보너스) 라인이면 0 으로 나눠져 달성률이 0.0% 로 떨어졌다
         (집행 8,360 · 목표 9,429 인데 0.0% 로 보이던 문제). */
      return {k,ach:goal?act/goal:0,act,goal,due,w,
        /* 지표별 목표 페이스 — 목표가 없으면 라인 기간만으로 잡는다 */
        pace:goal?due/goal:paceRatioOf(it)};};
    const rings=kpis.map((k,i)=>({...mk(k),color:COL[i%COL.length]}));
    const restRows=restKpis.map(k=>({...mk(k),color:'var(--gray)'}));
    const c=el('div','card donut',box);
    c.dataset.dk=name;c.draggable=true;
    c.title='끌어서 순서를 바꿀 수 있습니다';
    /* 제목은 좌측 상단에 (주요 지표 타일과 같은 스타일) */
    c.innerHTML=`<div class="dhd"><div class="k">${esc(name)}</div>
        <div class="kpitag">KPI · ${allKpis.map(x=>KPI_LABEL[x.k]).join(' · ')}${restKpis.length?` <span style="opacity:.7">(상위 ${MAXRING})</span>`:''}</div></div>
      <div class="ring"></div>`;
    const ring=c.querySelector('.ring');
    /* 링 두께(TH)는 그대로 두고 전체 지름만 키워 가운데 구멍을 넓힌다 */
    const CC=136,VB=272;                     /* v18 — 카드 크기 80% */
    /* 카드 크기에 맞춰 줄어들도록 — 고정 px 대신 100% */
    const svg=S('svg',{viewBox:`0 0 ${VB} ${VB}`,width:'100%',height:'100%'});
    const defs=S('defs',{},svg);
    /* 링 두께 — 링이 여러 개면 얇게 해서 가운데 구멍을 넓힌다 (안쪽 라벨 자리 확보) */
    const TH=rings.length>1?21:27, GAPR=rings.length>1?6:7;
    /* 중심각(도, 12시=0) 기준 좌표 */
    const pxy=(deg,rad)=>{const a=((isFinite(deg)?deg:0)-90)*Math.PI/180;
      return [CC+Math.cos(a)*rad, CC+Math.sin(a)*rad];};
    /* 호 path — 텍스트를 곡률에 태우기 위한 경로. d1>d2 이면 반시계 방향으로 그린다. */
    const arcPath=(rad,d1,d2)=>{
      const [x1,y1]=pxy(d1,rad),[x2,y2]=pxy(d2,rad);
      const large=Math.abs(d2-d1)>180?1:0, sweep=d2>d1?1:0;
      return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${rad} ${rad} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;};
    /* 12시에서 시작해 시계 방향으로 흐르는 라벨 (호 안쪽 문구용) */
    const curvedFrom=(rad,degFrom,label,fill,size,weight,op,offPx)=>{
      const id=uid();
      S('path',{id,d:arcPath(rad,degFrom,degFrom+179),fill:'none'},defs);
      const t=S('text',{'font-size':size,'font-weight':weight,fill,'dominant-baseline':'central',
        opacity:op===undefined?1:op},svg);
      const tp=document.createElementNS(NS,'textPath');
      tp.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+id);
      tp.setAttribute('href','#'+id);
      tp.setAttribute('startOffset',(offPx===undefined?10:offPx)+'');
      tp.setAttribute('text-anchor','start');
      tp.textContent=label;t.appendChild(tp);return t;};
    /* 어느 각도에 두어도 글자가 뒤집히지 않는 아치 라벨.
       위쪽 반원은 시계 방향, 아래쪽 반원은 반시계 방향 경로에 태워 항상 글자 윗면이 바깥(위)을 향한다. */
    /* align='end' 면 글자의 "오른쪽 끝"이 degCenter 각도에 정확히 붙는다
       (목표 페이스 게이지가 끝나는 지점에 레이블 끝을 맞추기 위한 것) */
    const arcLabel=(rad,degCenter,label,fill,size,weight,spanDeg,align)=>{
      const id=uid();
      const d=((degCenter%360)+360)%360;
      const bottom=d>90&&d<270;
      /* 경로가 글자보다 짧으면 textPath 가 잘리므로 필요한 만큼 호를 넓힌다 */
      const need=label.length*(size*0.62)+8;
      const span=Math.min(330,Math.max(spanDeg||150,need/Math.max(rad,1)*180/Math.PI));
      const endAlign=align==='end';
      /* 글자가 흐르는 방향: 위쪽 반원은 시계, 아래쪽 반원은 반시계 (뒤집히지 않도록) */
      const path=endAlign
        ? (bottom?arcPath(rad,d+span,d):arcPath(rad,d-span,d))
        : (bottom?arcPath(rad,d+span/2,d-span/2):arcPath(rad,d-span/2,d+span/2));
      S('path',{id,fill:'none',d:path},defs);
      const t=S('text',{'font-size':size,'font-weight':weight,fill,'dominant-baseline':'central'},svg);
      const tp=document.createElementNS(NS,'textPath');
      tp.setAttributeNS('http://www.w3.org/1999/xlink','href','#'+id);
      tp.setAttribute('href','#'+id);
      tp.setAttribute('startOffset',endAlign?'100%':'50%');
      tp.setAttribute('text-anchor',endAlign?'end':'middle');
      tp.textContent=label;t.appendChild(tp);return t;};
    const paceLegend=[];
    rings.forEach((r,i)=>{
      const rad=(VB/2-TH/2-24)-i*(TH+GAPR),cir=2*Math.PI*rad;
      const pf=Math.min(Math.max(safe(r.pace),0),1), af=Math.min(Math.max(r.ach,0),1);
      S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:DONUT_TRACK,'stroke-width':TH},svg);
      /* 목표 페이스 — 붉은 계열로 하단에 진하게 깔린다 */
      S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:PACE,'stroke-width':TH,opacity:.9,
        ...capDash(cir,pf,TH),'data-axarc':`${cir},${pf},${TH}`,transform:`rotate(-90 ${CC} ${CC})`},svg);
      /* 100% 를 넘기면 불투명하게 — 뒤의 페이스가 비쳐 톤이 갈리는 것을 막는다 */
      S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:ringGrad(defs,r.color),'stroke-width':TH,
        'stroke-opacity':af>=1?1:ACH_OPACITY,...capDash(cir,af,TH),'data-axarc':`${cir},${af},${TH}`,
        transform:`rotate(-90 ${CC} ${CC})`},svg);
      const pDeg=360*pf, aDeg=360*af;
      /* 호 안쪽 — 집행 실적 */
      const label=`집행 ${KPI_LABEL[r.k]} ${fmt(r.act)}건`;
      const need=label.length*7.4+18;
      /* 라벨은 항상 링의 곡률을 따라 흐른다.
         · 달성 호가 충분히 길면 그 안쪽에 흰 글씨로
         · 짧으면 호가 끝난 지점부터 회색 트랙 위에 링 색 글씨로
         (예전에는 짧을 때 링 밖에 직선으로 그려져 그래프에서 튀어나와 보였다) */
      if(cir*af>need){
        curvedFrom(rad,0,label,'#fff',12,800,1,12);
      }else{
        /* 호가 짧아 트랙 위에 얹힐 때도 글씨는 흰색 — 얇은 어두운 테두리로 읽히게 한다 */
        const t2=curvedFrom(rad,aDeg,label,'#fff',11.5,800,1,10);
        t2.setAttribute('stroke','rgba(38,52,68,.42)');
        t2.setAttribute('stroke-width','2.4');
        t2.setAttribute('paint-order','stroke');}
      /* 목표 페이스 — 호 끝 바깥쪽에 말풍선으로 (지시선 + 흰 박스) */
      /* 목표 페이스는 카드 왼쪽 아래 범례로 뺀다 (도넛 안이 좁아 읽기 어려웠다) */
      paceLegend.push({k:r.k,v:r.goal*pf,color:r.color});
      /* 링 바깥에 목표 페이스 위치를 아주 작은 점으로 찍는다
         (캠페인 진행 현황 막대의 점과 같은 뜻 · 크기는 훨씬 작게) */
      if(pf>0.0005){
        const [dx,dy]=pxy(360*pf,rad+TH/2+4.5);
        S('circle',{cx:dx.toFixed(2),cy:dy.toFixed(2),r:3.1,fill:PACE,
          stroke:'var(--surface)','stroke-width':1.2,class:'pacedot'},svg);}
      });
    /* 마우스를 올리면 그 KPI의 세부 데이터를 보여준다 (하단 목록 대신) */
    rings.concat(restRows).forEach((r,i)=>{
      const rad=(VB/2-TH/2-24)-Math.min(i,rings.length-1)*(TH+GAPR);
      const hit=S('circle',{cx:CC,cy:CC,r:rad,fill:'none',stroke:'transparent','stroke-width':TH,
        style:'pointer-events:stroke;cursor:default'},svg);
      hit.addEventListener('mousemove',e=>showTip(e.clientX,e.clientY,
        `<div class="t">${esc(name)} · ${KPI_LABEL[r.k]}</div>`
        +`<div class="r"><span class="l">집행</span><b>${fmt(r.act)}</b></div>`
        +`<div class="r"><span class="l">목표</span><b>${fmt(r.goal)}</b></div>`
        +`<div class="r"><span class="l">달성률</span><b>${pct(r.ach,1)}</b></div>`
        +`<div class="r"><span class="l">목표 페이스</span><b>${pct(safe(r.pace),1)} (${fmt(r.goal*safe(r.pace))})</b></div>`
        +`<div class="r"><span class="l">페이스 대비</span>`
        +`<b>${(r.ach-safe(r.pace)>=0?'+':'−')+Math.abs((r.ach-safe(r.pace))*100).toFixed(1)}%p</b></div>`
        +(lineSpanNote(items.filter(l=>kpiOf(l)===r.k))||'')));
      hit.addEventListener('mouseleave',hideTip);});
    ring.appendChild(svg);
    /* 가운데 — 달성률만. KPI 가 하나면 그 고리와 같은 값, 여러 개면 예산으로 가중 평균한다.
       예산이 아직 없으면(무상·미입력) 고리들의 단순 평균으로 — 0 으로 떨어지지 않게 (v70) */
    const allRows=rings.concat(restRows);
    const total=kpiAchMix(allRows);
    const ctr=el('div','ctr',ring);
    const lg=el('div','dlgd',c);
    /* 범례는 "무슨 색이 무엇인지" 만 알려 준다 — 수치는 도넛 안(달성률)과 툴팁에서 본다 */
    lg.innerHTML=`<span class="lg ach"><span class="sw"></span>실집행 달성률</span>`
      +`<span class="lg mute"><span class="sw"></span>목표 페이스</span>`;
    const ctr2=null;
    ctr.innerHTML=`<div class="ctrbox"><span class="achk">달성률</span>`
      +`<b class="achv mono" title="${rings.length===1?KPI_LABEL[rings[0].k]:'KPI 종합'} 기준">${pct(total,1)}</b></div>`;
  });
  wireDonutDrag(box,mode);
  try{hpStrip('donuts');}catch(e){}
}
/* 아직 시작하지 않았거나 이미 끝난 라인이면 그 사실을 툴팁에 덧붙인다 */
function lineSpanNote(ls){
  if(!ls||!ls.length)return '';
  const started=ls.filter(l=>lineDone(l)>0).length;
  if(started===ls.length)return '';
  if(!started){
    const st=ls.map(l=>l.start).filter(Boolean).sort()[0];
    return `<div class="r"><span class="l">집행 상태</span><b>아직 시작 전${st?` (${st.slice(5).replace('-','/')} 시작)`:''}</b></div>`;}
  return `<div class="r"><span class="l">집행 상태</span><b>${ls.length}개 중 ${started}개만 시작</b></div>`;
}
/* 카드를 끌어서 좌우 순서 바꾸기 (소진 광고비 카드는 늘 맨 앞에 고정) */
function wireDonutDrag(box,mode){
  let from=null;
  const clear=()=>box.querySelectorAll('.donut').forEach(x=>x.classList.remove('dragging','dropL','dropR'));
  box.querySelectorAll('.donut[data-dk]').forEach(c=>{
    c.addEventListener('dragstart',e=>{from=c;c.classList.add('dragging');
      try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',c.dataset.dk);}catch(x){}});
    c.addEventListener('dragend',()=>{from=null;clear();});
    c.addEventListener('dragover',e=>{
      if(!from||from===c)return;
      e.preventDefault();
      const r=c.getBoundingClientRect(),after=e.clientX>r.left+r.width/2;
      c.classList.toggle('dropR',after);c.classList.toggle('dropL',!after);});
    c.addEventListener('dragleave',()=>c.classList.remove('dropL','dropR'));
    c.addEventListener('drop',e=>{
      e.preventDefault();
      if(!from||from===c)return;
      const after=e.clientX>c.getBoundingClientRect().left+c.getBoundingClientRect().width/2;
      const list=[...box.querySelectorAll('.donut[data-dk]')].map(x=>x.dataset.dk);
      const moved=from.dataset.dk;
      const a=list.indexOf(moved);if(a>=0)list.splice(a,1);
      let b=list.indexOf(c.dataset.dk);if(b<0)b=list.length;
      list.splice(after?b+1:b,0,moved);
      DONUT_ORDER[mode]=list;
      clear();renderDonuts();
      try{markDirty();saveLocal();}catch(x){}});});
}
/* 페이스 대비 판정 기준 (%p) — 시행사 모드에서 변경 가능 */
let VERDICT_BAND=5;
function verdictOf(ach,pace){
  const gap=(isFinite(ach)?ach:0)-pace, p=gap*100;
  if(p>VERDICT_BAND)return {cls:'good',label:'우수',gap};
  if(p<-VERDICT_BAND)return {cls:'bad',label:'저조',gap};
  return {cls:'ok',label:'양호',gap};
}
let STAT_CATALOG=fieldCatalog('dash',f=>!!METRICS[f.k]);
COLREB.push(()=>{STAT_CATALOG=fieldCatalog('dash',f=>!!METRICS[f.k]);});
/* 주요 지표 기본 열 — 사전의 기본값에서 매출은 빼고 전환을 넣는다 */
const STAT_DEF_OUT=['rev'],STAT_DEF_IN=['conv'];
let STAT_CFG={rows:[],groups:[{id:uid(),name:'기본',
  cols:fieldDefaults('dash').filter(k=>METRICS[k]&&FLD[k].kind==='in'&&!STAT_DEF_OUT.includes(k))
    .concat(STAT_DEF_IN.filter(k=>METRICS[k]))}]};
/* 주요 지표 고르기 (v95) — 카드는 한 줄로 늘어서므로 열 그룹이 필요 없다.
   "보여 줄 지표" 를 누르거나 끌어 순서만 정하고, 아래 목록에서 눌러 넣고 뺀다.
   저장 모양은 예전과 같다(그룹 하나) — 리포트 엑셀 등이 그대로 읽는다 */
const statDefaultCols=()=>fieldDefaults('dash').filter(k=>METRICS[k]&&FLD[k].kind==='in'&&!STAT_DEF_OUT.includes(k))
  .concat(STAT_DEF_IN.filter(k=>METRICS[k]));
function openStatPicker(host){
  if(!host)return;
  if(!host.classList.contains('hidden')&&host.firstChild){host.classList.add('hidden');host.innerHTML='';return;}
  const cdef={};STAT_CATALOG.forEach(c=>c.cols.forEach(x=>cdef[x.k]={...x,cat:c.g}));
  let list=cfgCols(STAT_CFG).filter(k=>cdef[k]||METRICS[k]);
  const save=()=>{STAT_CFG={rows:[],groups:[{id:(STAT_CFG.groups[0]&&STAT_CFG.groups[0].id)||uid(),name:'기본',cols:list.slice()}]};
    try{renderStrip();}catch(e){}try{markDirty();saveLocal();}catch(e){}};
  const lab=k=>(cdef[k]||{l:(METRICS[k]||{l:k}).l}).l;
  host.innerHTML='';host.classList.remove('hidden');
  const b=el('div','builder statpick',host);
  let drag=-1;
  const draw=()=>{
    b.innerHTML='';
    const r1=el('div','brow',b);r1.innerHTML='<div class="bkey">보여 줄 지표<span class="bhint">끌어서 순서 변경</span></div>';
    const z=el('div','zone',r1);
    if(!list.length)z.innerHTML='<span class="ph">아래 목록에서 지표를 눌러 넣으세요</span>';
    list.forEach((k,i)=>{
      const c=el('span','chip on',z);c.draggable=true;
      c.innerHTML=`<span class="ord">${i+1}</span>${esc(lab(k))} <span class="x" title="빼기">✕</span>`;
      c.querySelector('.x').onclick=e=>{e.stopPropagation();list.splice(i,1);save();draw();};
      c.ondragstart=e=>{drag=i;c.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','s');};
      c.ondragend=()=>{drag=-1;c.classList.remove('dragging');z.querySelectorAll('.chip').forEach(x=>x.classList.remove('ins-l','ins-r'));};
      c.ondragover=e=>{if(drag<0)return;e.preventDefault();const r=c.getBoundingClientRect(),left=e.clientX<r.left+r.width/2;
        z.querySelectorAll('.chip').forEach(x=>x.classList.remove('ins-l','ins-r'));c.classList.add(left?'ins-l':'ins-r');};
      c.ondrop=e=>{if(drag<0)return;e.preventDefault();const left=c.classList.contains('ins-l');
        const it=list.splice(drag,1)[0];let to=list.indexOf(k);if(to<0)to=list.length;list.splice(left?to:to+1,0,it);drag=-1;save();draw();};});
    const r2=el('div','brow',b);r2.innerHTML='<div class="bkey">지표 목록<span class="bhint">눌러서 넣기 · 빼기</span></div>';
    const pool=el('div','pool col',r2);
    const tabs=el('div','cattabs',pool),items=el('div','catitems',pool);
    const cats=STAT_CATALOG.filter(c=>c.cols.length);
    if(CAT_SEL!=='*'&&!cats.some(c=>c.g===CAT_SEL))CAT_SEL='*';
    [{g:'*',l:'전체'}].concat(cats.map(c=>({g:c.g,l:c.g.replace(/\s*관련$/,'')}))).forEach(t=>{
      const btn=el('button','ctab'+(CAT_SEL===t.g?' on':''),tabs);btn.type='button';btn.textContent=t.l;
      btn.onclick=()=>{CAT_SEL=t.g;draw();};});
    (CAT_SEL==='*'?cats:cats.filter(c=>c.g===CAT_SEL)).forEach(cat=>cat.cols.forEach(x=>{
      const on=list.includes(x.k);
      const a=el('span','cb pick'+(on?' on':''),items);
      a.textContent=(on?'✓ ':'')+x.l;a.title=(CAT_SEL==='*'?cat.g+' · ':'')+(on?'눌러서 빼기':'눌러서 넣기');
      a.onclick=()=>{if(on)list=list.filter(k=>k!==x.k);else list.push(x.k);save();draw();};}));
    const ft=el('div','bfoot',b);
    ft.innerHTML='<button class="btn sm" data-a="def" title="처음 지표 구성으로 되돌립니다">기본값으로</button>'
      +'<span class="hint">바꾸는 즉시 카드에 반영됩니다</span><span class="spacer"></span>'
      +'<button class="btn sm primary" data-a="close">닫기</button>';
    ft.querySelector('[data-a=def]').onclick=()=>{list=statDefaultCols();save();draw();};
    ft.querySelector('[data-a=close]').onclick=()=>{host.classList.add('hidden');host.innerHTML='';};};
  draw();
}
/* 지표별 일자 시계열 — 진행 스코프 안에서, 집행이 끝난 날까지만 값을 만든다.
   (남은 집행일은 값 없이 비워 둔다 = 오른쪽이 비는 이유) */
function dailySeries(k){
  /* 가로축은 **캠페인 전체 기간** — 기간 필터를 좁혀도 캠페인 안에서 어디쯤인지 보이게 한다 */
  const cs=campScope(), sc=paceScope();
  const fs=paceFacts();
  const byDay=new Map();
  fs.forEach(f=>{if(!byDay.has(f.d))byDay.set(f.d,zeroB());
    const b=byDay.get(f.d);AMET.forEach(m=>b[m]+=f[m]);b.cost+=f.cost;});
  const lastIdx=Math.min(sc.i1,ELAPSED-1);
  const vals=[];
  for(let i=0;i<cs.days;i++){
    const gi=cs.i0+i;
    if(gi<sc.i0||gi>lastIdx){vals.push(NaN);continue;}
    const b=byDay.get(gi);
    vals.push(b?mval(k,b):(METRICS[k].kind==='abs'?0:NaN));}
  return {vals,days:cs.days,done:Math.max(lastIdx-cs.i0+1,0),i0:cs.i0};
}
/* 카드의 "제안 대비" 줄.
   · 볼륨·금액 → 퍼센트 (제안 페이스 대비 얼마나 앞섰나)
   · 단가(CPM·CPC·CPV·CPA·CPI·CPE) → **금액 차이**로 보여 준다. 제안보다 비싸면 붉은색, 싸면 녹색.
     (단가는 "몇 % 좋다"보다 "얼마 비싸다"가 훨씬 빨리 읽힌다) */
function dlHTML(k,o){
  const {isAbs,lower,d,av,ev,due,rate,pace}=o;
  if(!isAbs&&lower){
    if(!isFinite(av)||!isFinite(ev)||!ev)return '<div class="dl na">제안 대비 –</div>';
    const diff=av-ev;                          /* + = 제안보다 비싸다 = 나쁘다 */
    const cheap=diff<0;
    if(Math.abs(diff)<0.5)return `<div class="dl flat" title="제안 단가 ${METRICS[k].f(ev)} 와 같습니다">제안 대비 ±0</div>`;
    return `<div class="dl ${cheap?'up':'down'}" title="제안 단가 ${METRICS[k].f(ev)} 보다 `
      +`${won(Math.abs(diff))} ${cheap?'저렴합니다':'비쌉니다'}">`
      +`제안 대비 ${cheap?'−':'+'}${won(Math.abs(diff)).replace('₩','')}원 <i>${cheap?'↓':'↑'}</i></div>`;}
  /* 볼륨·금액은 **달성률 − 목표 페이스** 를 %p 차이로 보여 준다.
     "전체 제안 대비 몇 %" 가 아니라 "제안 페이스보다 몇 %p 앞섰나" 라야
     바로 위에 적힌 달성률 · 목표 페이스와 숫자가 맞는다. */
  if(isAbs){
    if(!isFinite(rate)||!isFinite(pace))return '<div class="dl na">페이스 대비 –</div>';
    const gap=(rate-pace)*100, good=gap>=0;
    if(Math.abs(gap)<0.05)
      return `<div class="dl flat" title="목표 페이스 ${pct(pace,1)} 와 같습니다">페이스 대비 ±0.0%p</div>`;
    return `<div class="dl ${good?'up':'down'}" title="달성률 ${pct(rate,1)} − 목표 페이스 ${pct(pace,1)}`
      +` (오늘까지 제안대로면 ${METRICS[k].f(due)})">`
      +`페이스 대비 ${good?'+':'−'}${Math.abs(gap).toFixed(1)}%p <i>${good?'↑':'↓'}</i></div>`;}
  if(!isFinite(d))return '<div class="dl na">제안 대비 –</div>';
  const good=d>0;
  return `<div class="dl ${good?'up':'down'}" title="제안 ${METRICS[k].f(ev)} 대비 `
      +`${pct(Math.abs(d),1)} ${good?'좋습니다':'나쁩니다'}">`
    +`제안 대비 ${good?'+':'−'}${pct(Math.abs(d),1)} <i>${good?'↑':'↓'}</i></div>`;
}
function renderStrip(){
  /* 달성률·페이스를 함께 보여주므로 진행 스코프 기준으로 (도넛·진행 현황과 동일) */
  const a=aggFacts(paceFacts()),e=aggExp(activeLines()),pr=paceRatio();
  /* 지표별 목표 페이스 — 캠페인 진행 현황과 **같은 계산**을 쓴다.
     (예전에는 예산 가중 평균 하나로 뭉뚱그려 진행 현황과 숫자가 어긋났다) */
  const paceOf={};
  paceKpiRows().forEach(x=>{if(x.goal)paceOf[x.k]=x.due/x.goal;});
  const box=$('statStrip');box.innerHTML='';
  const cols=cfgCols(STAT_CFG);
  cols.forEach(k=>{
    const av=mval(k,a),ev=mval(k,e),isAbs=METRICS[k].kind==='abs';
    const rate=isAbs?av/ev:(['cpm','cpc','cpv','cpa'].includes(k)?ev/av:av/ev);
    const S=dailySeries(k);
    const ok=S.vals.filter(isFinite);
    const last=ok.length?ok[ok.length-1]:NaN;                /* 조회 구간의 마지막 날 획득분 (D-1) */
    const avg=ok.length?sum(ok)/ok.length:NaN;               /* 지금까지 일평균 */
    /* 낮을수록 좋은 지표(CPM·CPC·CPV·CPA)는 부호를 뒤집어 읽는다 */
    const lower=['cpm','cpc','cpv','cpa','cpi','cpe'].includes(k);
    /* 제안 대비 — "지금쯤 제안대로면 여기까지" 와 비교해 얼마나 앞서 있는가
       (볼륨·금액은 예상×목표 페이스, 단가는 제안 단가와 직접 비교) */
    const pace=isFinite(paceOf[k])?paceOf[k]:pr;      /* 그 지표의 목표 페이스 */
    const due=isAbs?ev*pace:ev;
    const d=isAbs
      ? (isFinite(av)&&isFinite(due)&&due?av/due-1:NaN)
      : (lower?(isFinite(ev)&&isFinite(av)&&av?ev/av-1:NaN)
              :(isFinite(av)&&isFinite(ev)&&ev?av/ev-1:NaN));
    const good=isAbs?(rate-pace)>=0:d>0;
    const c=el('div','card stat',box);
    c.innerHTML=`<div class="sbody">
        <div class="k">${METRICS[k].l}</div>
        <div class="v mono${(()=>{const n=METRICS[k].f(av).length;return n>13?' lng2':n>10?' lng':'';})()}">${METRICS[k].f(av)}</div>
        ${dlHTML(k,{isAbs,lower,d,av,ev,due,rate,pace})}
        <div class="e">${k==='cost'?'예산':'예상'} <b class="mono">${METRICS[k].f(ev)}</b></div>
        <div class="r">${k==='cost'?'소진율':'현재 달성률'} <b class="mono">${pct(rate,1)}</b>
          <span class="sub">(목표 페이스 ${pct(pace,1)})</span></div>
        <div class="r2" title="조회 기간의 마지막 날(${mdy(viewScope().endIso)}) 실적입니다">D-1 <b class="mono">${isFinite(last)?METRICS[k].f(last):'–'}</b>
          <span class="sub">(일평균 ${isFinite(avg)?METRICS[k].f(avg):'–'})</span></div>
      </div>
      <div class="spark"></div><div class="sppill" hidden></div>`;
    drawSpark(c.querySelector('.spark'),c.querySelector('.sppill'),S,k);});
  try{hpStrip('statStrip');}catch(e){}
}
/* 카드 배경에 깔리는 일별 추이 — 축·범례·여백 없이 추세만.
   오늘(데이터 기준일)에 작은 원 표식, 마우스를 올리면 그 날의 값을 알약으로 보여준다. */
function drawSpark(host,pill,ser,k){
  const W=300,H=112;                                  /* viewBox — 카드 폭에 맞춰 늘어난다 */
  const svg=S('svg',{viewBox:`0 0 ${W} ${H}`,preserveAspectRatio:'none',class:'spk'},host);
  const n=Math.max(ser.days,1);
  if(!ser.done){return;}
  const ok=ser.vals.filter(isFinite);
  if(!ok.length)return;
  let lo=Math.min(...ok),hi=Math.max(...ok);
  if(hi===lo){hi=lo+(Math.abs(lo)||1);lo=lo-(Math.abs(lo)||1)*.15;}
  else{const pad=(hi-lo)*.22;hi+=pad*.6;lo-=pad;}
  const X=i=>n<=1?0:(i/(n-1))*W;
  const Y=v=>H-((v-lo)/(hi-lo))*(H-8)-4;
  const pts=[];
  ser.vals.forEach((v,i)=>{if(isFinite(v))pts.push([X(i),Y(v)]);});
  if(pts.length<2)pts.push([X(0)+.01,pts[0]?pts[0][1]:H/2]);
  const line=smoothPath(pts);
  const gid=uid();
  const g=S('linearGradient',{id:gid,x1:'0',y1:'0',x2:'0',y2:'1'},svg);
  S('stop',{offset:'0%','stop-color':'var(--acc)','stop-opacity':'.13'},g);
  S('stop',{offset:'100%','stop-color':'var(--acc)','stop-opacity':'0'},g);
  S('path',{d:`${line} L${pts[pts.length-1][0]} ${H} L${pts[0][0]} ${H} Z`,fill:`url(#${gid})`},svg);
  /* 선 색 — 진행 현황 막대처럼 밝은 띠가 좌우로 흐른다 */
  const lid=uid();
  const lg=S('linearGradient',{id:lid,x1:'0',y1:'0',x2:'1',y2:'0',
    gradientUnits:'objectBoundingBox'},svg);
  S('stop',{offset:'0%','stop-color':'var(--acc-lt)','stop-opacity':'.22'},lg);
  const mid=S('stop',{offset:'50%','stop-color':'var(--acc-d)','stop-opacity':'1'},lg);
  S('stop',{offset:'100%','stop-color':'var(--acc-lt)','stop-opacity':'.22'},lg);
  /* 움직임 줄이기 설정이면 빛 띠를 가운데에 세워 둔다 (v78 — SMIL 은 CSS 미디어 쿼리를 따르지 않는다) */
  if(!reduceMotion())S('animate',{attributeName:'offset',values:'0.04;0.96;0.04',dur:'5.2s',
    repeatCount:'indefinite',calcMode:'spline',keySplines:'.42 0 .58 1;.42 0 .58 1',keyTimes:'0;.5;1'},mid);
  S('path',{d:line,fill:'none',stroke:`url(#${lid})`,'stroke-width':2.2,
    'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'},svg);
  /* 마지막 집행일 표식 — 가운데까지 같은 색으로 채운 단색 점 */
  const lastPt=pts[pts.length-1];
  S('circle',{cx:lastPt[0],cy:lastPt[1],r:3.4,fill:'var(--acc)',stroke:'var(--acc)',opacity:.9,
    'stroke-width':1,'vector-effect':'non-scaling-stroke',class:'spk-now'},svg);
  /* hover — 점선 + 점 + 알약 */
  const hl=S('line',{x1:0,y1:0,x2:0,y2:H,stroke:'var(--acc)','stroke-width':1,
    'stroke-dasharray':'3 3','vector-effect':'non-scaling-stroke',opacity:0},svg);
  const hd=S('circle',{r:3.6,fill:'var(--acc)',stroke:'var(--surface)','stroke-width':2,
    'vector-effect':'non-scaling-stroke',opacity:0},svg);
  const card=host.closest('.stat');
  const move=ev=>{
    const r=host.getBoundingClientRect();
    const rel=(ev.clientX-r.left)/Math.max(r.width,1);
    let i=Math.round(rel*(n-1));
    i=Math.max(0,Math.min(i,ser.done-1));
    const v=ser.vals[i];
    if(!isFinite(v)){hl.setAttribute('opacity',0);hd.setAttribute('opacity',0);pill.hidden=true;return;}
    const x=X(i),y=Y(v);
    hl.setAttribute('x1',x);hl.setAttribute('x2',x);hl.setAttribute('y1',y);hl.setAttribute('opacity',.55);
    hd.setAttribute('cx',x);hd.setAttribute('cy',y);hd.setAttribute('opacity',1);
    const d=ALLDATES[ser.i0+i];
    pill.hidden=false;
    pill.innerHTML=`<span class="d">${d.getMonth()+1}월 ${d.getDate()}일</span>`
      +`<b class="mono">${METRICS[k].f(v)}</b>`;
    const px=(x/W)*r.width;
    const cw=card.getBoundingClientRect().width;
    pill.style.left=Math.max(6,Math.min(px-pill.offsetWidth/2,cw-pill.offsetWidth-6))+'px';
    pill.style.bottom=(r.height-(y/H)*r.height+10)+'px';};
  const leave=()=>{hl.setAttribute('opacity',0);hd.setAttribute('opacity',0);pill.hidden=true;};
  card.addEventListener('mousemove',move);
  card.addEventListener('mouseleave',leave);
}
