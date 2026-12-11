/* ===== 0. 유틸 ===== */
/* ---------- 화면 언어 (v71) ----------
   ① 주소의 ?lang=ko|en  ② 이 브라우저에서 고른 언어(오른쪽 위 드롭다운)  ③ 지역 —
   한국 시간대(Asia/Seoul)이거나 브라우저 언어가 한국어(ko…, …-KR)면 한국어, 그 밖의 지역은 영어.
   file:// 로 여는 시안 파일은 사내에서만 쓰므로 한국어가 기본이다(드롭다운으로 바꿀 수 있다).
   ⚠ 부트스트랩 중에도 쓰이므로 맨 앞에 둔다 (p15 의 번역기보다 먼저). */
const LANG_KEY='dmd:lang';
/* 구글 로그인에서 돌아오면 주소 뒤(?code · menu · lang)가 빠져 있다 — 떠나기 전 주소를 되살린다 (v75).
   언어를 정하기 전에 해야 ?lang= 이 먹는다. 이미 주소 뒤가 있으면(다른 경로로 온 것) 건드리지 않는다. */
(function restoreReturnUrl(){try{
  const s=sessionStorage.getItem('dmd:return');if(s==null)return;sessionStorage.removeItem('dmd:return');
  if(!location.search&&/^\?/.test(s))history.replaceState(history.state,'',location.pathname+s+location.hash);
}catch(e){}})();
/* env 를 넘기면 그 조건으로 판단한다 (검사용) — 안 넘기면 지금 브라우저 */
function langEnv(){
  const e={search:'',stored:'',protocol:'',tz:'',langs:[]};
  try{e.search=location.search||'';e.protocol=location.protocol||'';}catch(x){}
  try{e.stored=localStorage.getItem(LANG_KEY)||'';}catch(x){}
  try{e.tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(x){}
  try{e.langs=[].concat(navigator.languages||[],navigator.language||[]).map(x=>String(x||''));}catch(x){}
  return e;}
function detectLang(env){
  const e=env||langEnv();
  const q=/[?&]lang=(ko|en)\b/.exec(e.search||'');if(q)return q[1];
  if(e.stored==='ko'||e.stored==='en')return e.stored;
  if(e.protocol==='file:')return 'ko';
  const ls=e.langs||[];
  if(e.tz==='Asia/Seoul')return 'ko';                 /* 한국 지역 */
  if(ls.length&&/^ko\b/i.test(ls[0]))return 'ko';     /* 브라우저 첫 언어가 한국어 */
  if(ls.some(x=>/-KR$/i.test(x)))return 'ko';         /* 지역 코드가 한국 */
  return 'en';}
let LANG=detectLang();
/* 새로 쓰는 문장은 L('한국어','English') 로 — 번역 사전을 거치지 않는다 */
const L=(ko,en)=>LANG==='en'?en:ko;
const NS='http://www.w3.org/2000/svg';
const S=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.appendChild(e);return e;};
const $=id=>document.getElementById(id);
const num=n=>isFinite(n)?n:0;
const fmt=n=>(!isFinite(n)?'–':Math.round(n).toLocaleString('ko-KR'));
const pct=(n,d=2)=>(!isFinite(n)?'–':(n*100).toFixed(d)+'%');
const won=n=>(!isFinite(n)?'–':'₩'+Math.round(n).toLocaleString('ko-KR'));
const sum=a=>a.reduce((x,y)=>x+y,0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>'x'+Math.random().toString(36).slice(2,8);
const SEP='';
let ACC='#495e72',ACC2='#486a75',GRAY='#9aa4b0';
let PACE='#b06a63',PACE_LT='#d9aca7';   /* 목표 페이스 — 붉은 계열 */
const HIDDEN=new Set();                   /* 숨긴 대시보드 항목 (p11) */
const AXIS={fill:'#98a3b1',size:10.5,weight:400};
/* ===== 테마 =====
   화면 색은 모두 CSS 변수에서 나온다. 그래프는 자바스크립트로 그리기 때문에
   테마를 바꿀 때 이 함수로 색 값을 다시 읽어 온다.
   (효율 히트맵 색만은 테마와 무관하게 초록↔회색↔빨강을 유지한다) */
const cssVar=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
/* CSS 변수 값(#rrggbb 또는 rgb(...))을 [r,g,b] 로 — hex2rgb 는 p4 에 이미 있어 이름을 달리한다 */
const cssRgb=h=>{h=String(h||'').trim();
  const m=h.match(/^#?([0-9a-f]{6})$/i);
  if(m)return [parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)];
  const r=h.match(/rgba?\(([^)]+)\)/i);
  return r?r[1].split(',').slice(0,3).map(x=>+x.trim()):[73,94,114];};

/* ===== 1. 캠페인 · 라인 ===== */
/* 기준일은 언제나 "실제 오늘"이다. 예전에는 시연용 날짜(2026-09-25)가 박혀 있어서
   캐시를 지우고 새 브라우저로 열어도 기간 필터 종료일이 늘 9/24 로 잡히는 문제가 있었다. */
/* 오늘 = **서울 날짜** (v78). 보는 사람 PC 시간대를 쓰면 해외(예: LA 오전 10시 = 서울 새벽 2시)에서
   "오늘"이 하루 늦어 어제 실적이 비고 페이스가 달라졌다. 팀 · 데이터 기준은 한국이다. */
/* 배포 표시 — CI 가 __BUILD__ 를 커밋 번호 · 시각으로 바꾼다 (콘솔에서 BUILD 로 확인) */
try{window.BUILD=(document.querySelector('meta[name="build"]')||{}).content||'local';}catch(e){}
function todaySeoul(){try{
  const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  if(/^\d{4}-\d{2}-\d{2}$/.test(p))return p;}catch(e){}
  const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
const TODAY_ISO=todaySeoul();
/* 샘플은 '전체 캠페인' 메뉴를 광고주 화면(VIEW-2026)에서도 보이게 둔다 (v81) — 실제 캠페인은 문서의 값을 쓴다 */
const CAMPAIGN={name:'2026 하반기 브랜드 통합 캠페인',advertiser:'Media Dashboard',today:TODAY_ISO,menus:{overview:{viewer:true}}};
const KPI_KEYS=['imp','click','view','eng','conv','lead','install'];
const KPI_LABEL={imp:'노출',click:'클릭',view:'조회',eng:'참여',conv:'전환',lead:'양식제출',install:'설치'};
const RATE_LABEL={ctr:'CTR',vtr:'VTR',cvr:'CVR',cpm:'CPM',cpc:'CPC',cpv:'CPV',cpa:'CPA',roas:'ROAS'};
let BID_TYPES=['CPM','CPC','CPT','CPD','CPV','CPA','CPI','CPE'];
/* 비드 타입에 맞는 KPI 기본값 — 자동으로 채우되 이후 직접 수정할 수 있다 */
/* 비드 타입 → KPI 지표. KPI 를 따로 고르지 않았을 때 이걸로 판단한다.
   CPM·CPT·CPD = 노출 / CPC = 클릭 / CPV = 조회 / CPE = 참여 / CPI·CPA = 전환 / 그 외 = 노출 */
const BID_KPI={CPM:'imp',CPT:'imp',CPD:'imp',CPC:'click',CPV:'view',CPE:'eng',CPI:'conv',CPA:'conv'};
/* 라인의 실제 KPI — 비워 두면 비드 타입으로 정하고, 그것도 없으면 노출 */
const kpiOf=l=>{
  if(!l)return 'imp';
  if(l.kpi&&KPI_KEYS.includes(l.kpi))return l.kpi;
  const b=String(l.bid||'').toUpperCase().match(/CP[MCVAIETD]/);
  return (b&&BID_KPI[b[0]])||'imp';};
const DEVICES=['PC','MO','CTV'];

let LINES=[
 {id:'L1',segment:'Phase 1',media:'YouTube',product:'VRC',target:'카테고리 관심 오디언스',line:'신제품 A',
  device:['PC','MO'],bid:'CPV',price:19,start:'2026-08-01',end:'2026-09-30',
  kpi:'view',sub:'vtr',gross:30000000,bonus:3000000,sec:6,
  g:{imp:false,click:false,view:true},note:'PC+MO 디바이스 최적화 운영'},
 {id:'L2',segment:'Phase 1',media:'YouTube',product:'VVC',target:'구매 의향 IM',line:'신제품 B',
  device:['PC','MO','CTV'],bid:'CPV',price:20,start:'2026-08-01',end:'2026-09-30',
  kpi:'view',sub:'cpv',gross:60000000,bonus:6000000,sec:15,
  g:{imp:false,click:false,view:true},note:'CTV 포함 확장 운영'},
 {id:'L3',segment:'Phase 1',media:'YouTube',product:'Demand Gen (구독)',target:'리마케팅 · 유사',line:'신제품 B',
  device:['MO'],bid:'CPC',price:1000,start:'2026-08-01',end:'2026-09-30',
  kpi:'click',sub:'ctr',gross:35000000,bonus:0,sec:0,
  g:{imp:false,click:true,view:false},note:'관심사 타겟 확장'},
 {id:'L4',segment:'Phase 2',media:'YouTube',product:'Demand Gen (구독)',target:'리마케팅 · 유사',line:'신제품 A',
  device:['MO'],bid:'CPC',price:1050,start:'2026-08-15',end:'2026-09-30',
  kpi:'click',sub:'ctr',gross:25000000,bonus:0,sec:0,
  g:{imp:false,click:true,view:false},note:'2차 런칭 구간'},
 {id:'L5',segment:'Phase 2',media:'Meta',product:'IG (View)',target:'2049 남성 · 관심사',line:'신제품 C',
  device:['MO'],bid:'CPM',price:8500,start:'2026-08-01',end:'2026-09-30',
  kpi:'imp',sub:'cpm',gross:50000000,bonus:5000000,sec:15,
  g:{imp:true,click:false,view:false},note:'페이스북+인스타 노출'},
 {id:'L6',segment:'Phase 1',media:'네이버',product:'성과형 DA',target:'리타겟팅 · 유사',line:'신제품 A',
  device:['PC','MO'],bid:'CPC',price:700,start:'2026-08-01',end:'2026-09-30',
  kpi:'click',sub:'ctr',gross:30000000,bonus:0,sec:0,
  g:{imp:false,click:true,view:false},note:'검색 리타겟 연계'},
 {id:'L7',segment:'Phase 2',media:'카카오',product:'비즈보드',target:'2039 여성 · 관심사',line:'신제품 C',
  device:['MO'],bid:'CPC',price:850,start:'2026-08-08',end:'2026-09-30',
  kpi:'click',sub:'ctr',gross:25000000,bonus:0,sec:0,
  g:{imp:false,click:true,view:false},note:'톡 비즈보드 상단 고정'},
 {id:'L8',segment:'Phase 1',media:'Teads',product:'inRead 동영상',target:'프리미엄 매체 지면',line:'신제품 B',
  device:['PC','MO'],bid:'CPM',price:6500,start:'2026-08-01',end:'2026-09-30',
  kpi:'imp',sub:'cpm',gross:20000000,bonus:2000000,sec:15,
  g:{imp:true,click:false,view:false},note:'프리미엄 지면 브랜드 세이프티'}
];
/* v72 — 수수료 · Net 개념을 뺐다. 예산 · 소진금액은 입력한 금액 하나의 기준으로만 계산한다
   (수수료 정리는 내부에서 따로 한다). 예전 저장본에 수수료율이 남아 있어도 무시한다.
   내부의 net 계열 값은 이제 소진금액과 같다. */
const feeOf=l=>0;
/* 캠페인 문서에 남아 있던 수수료 · Net 관련 열 열쇠 — 열 설정 · 헤더 구성에서 걸러 낸다 */
const DROP_COLS=new Set(['feeA','feeR','net']);
const lineGross=l=>Math.round(+l.gross||0);
const lineNet=l=>Math.round(lineGross(l)*(1-feeOf(l)));
/* 밸류는 직접 입력(v21) — 값이 없으면 예산 + 보너스로 본다 */
const lineValue=l=>(l.value===undefined||l.value===null||l.value==='')
  ? lineGross(l)+(+l.bonus||0) : Math.round(+l.value||0);
const toGross=(net,fee)=>net/(1-fee);
/* 예전 저장본(net 기준)을 열면 Gross 로 옮겨 담는다 */
function migrateBudget(ls){(ls||[]).forEach(l=>{
  if(l.gross===undefined||l.gross===null||l.gross===''){
    const f=feeOf(l);l.gross=Math.round((+l.net||0)/(1-(f<1?f:0)))||0;}
  delete l.net;});}
const bonusRate=ls=>{const g=sum(ls.map(lineGross));return g?sum(ls.map(l=>+l.bonus||0))/g:0;};
/* ---- 더미 예상 수치 · 실집행 — 판매단가와 Gross 예산으로 일관되게 만든다 ---- */
(function seedNumbers(){
  const rng=s0=>{let x=s0;return()=>{x=(x*1103515245+12345)&0x7fffffff;return x/0x7fffffff;};};
  LINES.forEach((l,i)=>{
    const r=rng(97+i*137),g=lineGross(l);
    const ctr=[.0006,.0003,.003,.003,.001,.0035,.004,.0008][i];
    const vtr=[.056,.29,.01,.01,.10,.004,.005,.09][i];
    let imp,click,view;
    if(l.bid==='CPM'){imp=g/l.price*1000;click=imp*ctr;view=imp*vtr;}
    else if(l.bid==='CPC'){click=g/l.price;imp=click/ctr;view=imp*vtr;}
    else {view=g/l.price;imp=view/vtr;click=imp*ctr;}
    const R=n=>Math.round(n);
    l.e={imp:R(imp),click:R(click),view:R(view),eng:R(imp*.0027),
      conv:R(click*.04),lead:R(click*.016),rev:R(g*.45),install:R(click*.064),
      like:R(imp*.0011),share:R(imp*.00024),
      v25:R(view*.78),v50:R(view*.55),v75:R(view*.38),v100:R(view*.29),
      v3:R(view*1.9),v15:R(view*.62),v30:R(view*.41)};
    /* 실집행 = 예상의 88~94%(경과 일수에 맞춘 페이스) × 라인별 성과 계수.
       광고비는 페이스대로 쓰고 물량만 계수만큼 달라지므로 매체마다 단가 효율이 갈린다. */
    const k=.885+r()*.05;
    const perf=[1.15,1.06,1.10,1.02,0.96,1.20,1.00,1.08][i];
    l.a={};Object.keys(l.e).forEach(m=>l.a[m]=Math.round(l.e[m]*k*perf*(.96+r()*.08)));
    l.a.net=Math.round(lineNet(l)*k);});
})();
const segments=()=>[...new Set(areaLines().map(l=>l.segment))];

/* 기간 = 라인 시작/종료의 최소·최대 */
const DAY=86400000;
/* 새로 추가한 빈 라인(날짜 미입력)은 기간 계산에서 제외한다 */
/* v146 — 라인이 없는 TV 전용 달(위클리 리포트)은 리포트 주차 기간으로 */
const wrSpan=i=>{try{const w=typeof TV_WR!=='undefined'&&TV_WR&&TV_WR.weeks;return w&&w.length?(i?w[w.length-1].e:w[0].s):'';}catch(e){return '';}};
const campStart=()=>LINES.map(l=>l.start).filter(Boolean).sort()[0]||wrSpan(0)||CAMPAIGN.today;
const campEnd=()=>LINES.map(l=>l.end).filter(Boolean).sort().slice(-1)[0]||wrSpan(1)||CAMPAIGN.today;
let d0=new Date(campStart()+'T00:00:00'),dE=new Date(campEnd()+'T00:00:00');
/* 오늘 · 어제는 캠페인을 새로 불러오면 다시 계산해야 한다 —
   상수로 한 번만 잡아 두면 예전 캠페인의 날짜(예: 9/24)가 계속 남아
   기간 필터의 종료일이 엉뚱한 날로 고정된다 */
let dT=new Date(CAMPAIGN.today+'T00:00:00');
/* ⚠ 오늘이 캠페인 종료일을 지나면 ELAPSED 가 기간보다 커져 buildFacts 가 없는 날짜를 읽다 멈췄다 —
   샘플(9/30 종료)이 10/1 부터 첫 화면에서 통째로 멈춤. rebuildPeriod 와 같이 기간 안으로 자른다 (v77.1) */
/* 일별 배열의 0번 날짜 — rebuildPeriod 가 시작일 이동을 알아채는 데 쓴다 (v78) */
var DAILY_D0=campStart();
let TOTAL_DAYS=Math.round((dE-d0)/DAY)+1,ELAPSED=Math.min(Math.round((dT-d0)/DAY)+1,TOTAL_DAYS);
/* 날짜는 달력으로 하루씩 더한다 (v78) — "0시 + i×24시간" 은 서머타임이 바뀌는 날 한 시간 어긋나
   해외(베를린 · 뉴욕 등)에서 같은 날짜가 두 번 나오고 마지막 날이 밀렸다 */
let ALLDATES=[...Array(TOTAL_DAYS)].map((_,i)=>new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i));
let dates=ALLDATES.slice(0,ELAPSED);
/* 요일 이름 — 언어를 바꾸면 setLang 이 갈아 끼운다 */
const WD_KO=['일','월','화','수','목','금','토'],WD_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
let WD=LANG==='en'?WD_EN.slice():WD_KO.slice();
const dFull=d=>`${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let YESTERDAY=iso(new Date(dT.getTime()-DAY));

/* ===== 공휴일 (편집 가능) ===== */
let HOLIDAYS=[
 ['2026-01-01','신정'],['2026-02-16','설날 연휴'],['2026-02-17','설날'],['2026-02-18','설날 연휴'],
 ['2026-03-02','삼일절 대체'],['2026-05-05','어린이날'],['2026-05-24','부처님오신날'],['2026-05-25','부처님오신날 대체'],
 ['2026-06-06','현충일'],['2026-08-15','광복절'],['2026-08-17','광복절 대체'],
 ['2026-09-24','추석 연휴'],['2026-09-25','추석'],['2026-09-26','추석 연휴'],
 ['2026-10-03','개천절'],['2026-10-05','개천절 대체'],['2026-10-09','한글날'],['2026-12-25','성탄절'],
 ['2027-01-01','신정'],['2027-02-06','설날 연휴'],['2027-02-07','설날'],['2027-02-08','설날 연휴'],['2027-02-09','설날 대체'],
 ['2027-03-01','삼일절'],['2027-05-05','어린이날'],['2027-05-13','부처님오신날'],['2027-06-06','현충일'],['2027-06-07','현충일 대체'],
 ['2027-08-15','광복절'],['2027-08-16','광복절 대체'],['2027-09-14','추석 연휴'],['2027-09-15','추석'],['2027-09-16','추석 연휴'],
 ['2027-10-03','개천절'],['2027-10-04','개천절 대체'],['2027-10-09','한글날'],['2027-10-11','한글날 대체'],['2027-12-25','성탄절'],
 ['2028-01-01','신정'],['2028-01-26','설날 연휴'],['2028-01-27','설날'],['2028-01-28','설날 연휴'],
 ['2028-03-01','삼일절'],['2028-05-02','부처님오신날'],['2028-05-05','어린이날'],['2028-06-06','현충일'],
 ['2028-08-15','광복절'],['2028-10-02','추석 연휴'],['2028-10-03','추석 · 개천절'],['2028-10-04','추석 연휴'],
 ['2028-10-09','한글날'],['2028-12-25','성탄절']
];
const holName=d=>{const s=iso(d),h=HOLIDAYS.find(x=>x[0]===s);return h?h[1]:null;};
const isRest=d=>d.getDay()===0||d.getDay()===6||!!holName(d);   // 토·일·공휴일

function seeded(s){return()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};}
function spread(total,n,rnd,ramp){
  const w=[...Array(n)].map((_,i)=>{const d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i);
    return (0.72+0.56*rnd())*(isRest(d)?0.76:1)*(1+ramp*(i/Math.max(n-1,1)));});
  const t=sum(w);let acc=0,out=[];
  for(let i=0;i<n;i++){out.push(Math.round(total*(acc+w[i])/t)-Math.round(total*acc/t));acc+=w[i];}
  return out;
}
const AMET=['imp','click','view','eng','conv','lead','install','like','share',
  'v25','v50','v75','v100','v3','v15','v30','rev','net',
  /* 유입 · 체류시간 (v92 — 사이트 분석 도구 Adobe Analytics 등에서 받는 값) */
  'iwv','iwv_mh','iwv_mp','iwv_tda',
  'dw15','dw30','dw60','dw3m','dw5m','dw10m','dw15m','dw20m','dw30m','dw30p',
  /* v220 — 넓은 구간(Adobe 1분 미만 · 1~5분 · 10~30분 · 30~60분 · 1~2시간). 5~10분은 dw10m 을 같이 쓴다 */
  'dw1m','dw1_5m','dw10_30m','dw60m','dw2h'];
/* 체류시간 구간 — 열쇠 · 구간 중앙값(초). 평균 체류시간은 구간 중앙값으로 어림한다 */
const DW_KEYS=['dw15','dw30','dw60','dw3m','dw5m','dw10m','dw15m','dw20m','dw30m','dw30p','dw1m','dw1_5m','dw10_30m','dw60m','dw2h'];
const DW_MID={dw15:7.5,dw30:22,dw60:45,dw3m:120,dw5m:240,dw10m:450,dw15m:750,dw20m:1050,dw30m:1500,dw30p:2100,
  dw1m:30,dw1_5m:180,dw10_30m:1200,dw60m:2700,dw2h:5400};
/* 넓은 구간을 쓰는 캠페인인가 (1분 미만 · 1~5분 …) */
const DW_WIDE=['dw1m','dw1_5m','dw10_30m','dw60m','dw2h'];
const dwSum=d=>DW_KEYS.reduce((s,k)=>s+(+d[k]||0),0);
const dwAvg=d=>{const n=dwSum(d);return n?DW_KEYS.reduce((s,k)=>s+(+d[k]||0)*DW_MID[k],0)/n:NaN;};
/* 30초 이상 체류율 — '1분 미만' 구간이 있으면 30초를 가를 수 없어 계산하지 않는다 (v220) */
const dw30Rate=d=>{const n=dwSum(d);if(!n||(+d.dw1m||0)>0)return NaN;
  return DW_KEYS.filter(k=>k!=='dw15'&&k!=='dw30').reduce((s,k)=>s+(+d[k]||0),0)/n;};
/* 초 → "48초" · "1분 05초" */
function fmtDur(v){
  if(!isFinite(v))return '–';
  const t=Math.round(v),m=Math.floor(t/60),r=t%60;
  const LL=(a,b)=>typeof L==='function'?L(a,b):a;
  return m?LL(`${m}분 ${String(r).padStart(2,'0')}초`,`${m}m ${String(r).padStart(2,'0')}s`):LL(`${r}초`,`${r}s`);}
LINES.forEach((l,i)=>{l.daily={};AMET.forEach((m,j)=>l.daily[m]=spread(l.a[m]||0,ELAPSED,seeded(17+i*131+j*29),.3+.05*j));});

let CREATIVES=[
 {id:'c1',lid:'L1',name:'6초 범퍼',type:'video',yt:'M7lc1UVf-VE',ratio:'16:9',
  g:'linear-gradient(140deg,#93a9bf,#354758)',run:[[0,32]],share:1},
 {id:'c2',lid:'L1',name:'15초 스토리',type:'video',yt:'ScMzIvxBSi4',ratio:'9:16',
  g:'linear-gradient(140deg,#b3c1cf,#495e72)',run:[[30,55]],share:1},
 {id:'c3',lid:'L2',name:'마스터 A',type:'video',yt:'dQw4w9WgXcQ',ratio:'16:9',
  g:'linear-gradient(140deg,#93a2b1,#354758)',run:[[0,55]],share:.55},
 {id:'c4',lid:'L2',name:'마스터 B',type:'video',yt:'aqz-KE-bpKQ',ratio:'16:9',
  g:'linear-gradient(140deg,#a5b7c8,#495e72)',run:[[6,55]],share:.45},
 {id:'c5',lid:'L3',name:'구독 B',type:'image',ratio:'1:1',
  g:'linear-gradient(140deg,#aabbcb,#495e72)',run:[[0,55]],share:1},
 {id:'c6',lid:'L4',name:'구독 A',type:'image',ratio:'4:5',
  g:'linear-gradient(140deg,#bfcad6,#495e72)',run:[[0,55]],share:1},
 {id:'c7',lid:'L5',name:'릴스 9:16',type:'video',yt:'aqz-KE-bpKQ',ratio:'9:16',
  g:'linear-gradient(140deg,#93a2b1,#35536f)',run:[[3,55]],share:.6},
 {id:'c8',lid:'L5',name:'피드 1:1',type:'image',ratio:'1:1',
  g:'linear-gradient(140deg,#b3c1cf,#354758)',run:[[0,40]],share:.4},
 {id:'c9',lid:'L6',name:'DA 640',type:'image',ratio:'16:9',
  g:'linear-gradient(140deg,#9fb3a8,#3d5b4c)',run:[[0,55]],share:.57},
 {id:'c10',lid:'L6',name:'DA 1200',type:'image',ratio:'16:9',
  g:'linear-gradient(140deg,#b7c7bd,#4c6a5b)',run:[[4,55]],share:.43},
 {id:'c11',lid:'L7',name:'보드 A',type:'image',ratio:'16:9',
  g:'linear-gradient(140deg,#c8bda0,#6b5c3c)',run:[[7,55]],share:.6},
 {id:'c12',lid:'L7',name:'보드 B',type:'image',ratio:'16:9',
  g:'linear-gradient(140deg,#d3ccb6,#7a6c4d)',run:[[12,55]],share:.4},
 {id:'c13',lid:'L8',name:'인리드 16:9',type:'video',yt:'ScMzIvxBSi4',ratio:'16:9',
  g:'linear-gradient(140deg,#a9a3bd,#4e4766)',run:[[0,55]],share:1}
];
let FACTS=[];
/* 값 하나를 비중대로 나눠 담되 **합이 원래 값과 정확히 같도록** 나머지를 배분한다.
   예전에는 소재마다 따로 Math.round 를 해서 소재 수만큼 ±1 씩 어긋났고,
   그 오차가 라인 × 날짜만큼 쌓여 표 합계가 엑셀 원본과 수십~수백 차이가 났다. */
function splitExact(total,ks){
  const n=ks.length,out=new Array(n).fill(0);
  if(!n)return out;
  const neg=total<0, T=Math.round(Math.abs(total));
  const raw=ks.map(k=>Math.abs(total)*(+k||0));
  let acc=0;
  const fl=raw.map(v=>{const f=Math.floor(v);acc+=f;return f;});
  let rest=T-acc;
  if(rest>0){
    const order=raw.map((v,i)=>[v-Math.floor(v),i]).sort((a,b)=>b[0]-a[0]);
    for(let j=0;rest>0&&j<order.length;j++,rest--)fl[order[j][1]]++;
    /* 소재보다 남은 양이 많으면(비중이 전부 0 인 경우) 첫 칸에 몰아 준다 */
    if(rest>0)fl[0]+=rest;}
  else if(rest<0){                       /* 내림만 했는데도 넘치면 큰 칸부터 뺀다 */
    const order=raw.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);
    for(let j=0;rest<0&&j<order.length;j++,rest++)if(fl[order[j][1]]>0)fl[order[j][1]]--;}
  return fl.map(v=>neg?-v:v);
}
/* 이름 비교용 열쇠 — p7 의 dimKey 와 같은 규칙이지만 이 파일에서 먼저 쓰이므로 따로 둔다 */
const CKEY=v=>String(v==null?'':v).trim().toLowerCase().replace(/\s+/g,' ');
/* 그 날 소재별 배분에 쓸 "지표별 가중치" 를 낸다 (v55).
   · 입력 시트에 소재까지 적혀 있으면(l.cdaily) 적힌 숫자를 지표마다 따로 쓴다
     → 같은 라인 안이라도 소재마다 CTR · CPC 가 실제대로 갈린다
   · 적혀 있지 않으면 예전처럼 소재 비중(share)으로 나눈다
   예전에는 항상 share 하나로만 나눠서
   ① 한 라인의 소재가 전부 같은 효율로 나왔고
   ② 시트에 소재가 하나만 적혀 있어도 등록된 소재 수만큼 쪼개졌다
      (크리테오 키비주얼 1개 → 3개로 보이던 문제) */
function crWeights(l,cs,i){
  const det=l&&l.cdaily;
  if(det&&l.cdet&&l.cdet[i]){
    const col=m=>cs.map(c=>{const s=det[CKEY(c.name)];
      return s&&Array.isArray(s[m])?(+s[m][i]||0):0;});
    const cand={};
    AMET.forEach(m=>{const a=col(m);if(sum(a)>0)cand[m]=a;});
    /* 어떤 지표에 소재별 숫자가 없으면 노출(없으면 있는 것 아무거나) 비중을 따른다 */
    const base=cand.imp||cand.net||cand.click||cand.view||AMET.map(m=>cand[m]).find(Boolean);
    if(base){
      const w={};
      AMET.forEach(m=>w[m]=cand[m]||base);
      w.cost=cand.net||base;
      return w;}}
  let act=cs.filter(c=>Array.isArray(c.run)&&c.run.some(([a,b])=>i>=a&&i<=b));
  /* 그 날 게재 중인 소재가 하나도 없으면 소재 기간이 잘못 잡힌 것이다.
     실적을 0 으로 지우지 말고 그 라인의 모든 소재에 비중대로 나눠 담는다.
     (소재 run 이 [[0,0]] 로 갇혀 이튿날부터 실적이 통째로 사라지던 문제) */
  if(!act.length)act=cs;
  const tot=sum(act.map(c=>c.share))||1;
  const k0=cs.map(c=>act.includes(c)?(c.share/tot):0);
  const w={};AMET.concat(['cost']).forEach(m=>w[m]=k0);
  return w;
}
/* 실적이 실제로 들어온 마지막 날 (v59).
   예전에는 "어제" 를 조회 기간의 기본 종료일로 썼는데, 매체 리포트가 하루이틀 늦게 들어오는
   현장에서는 끝에 빈 날이 붙어 달성률·페이스가 낮게 보였다. 이제 **넣어 둔 데이터의 마지막 날**로 맞춘다.
   (라인의 일별 값을 그대로 훑으므로 시트로 넣었든 엑셀로 넣었든 클라우드에서 받았든 똑같이 잡힌다) */
let LAST_DATA_I=-1;
function calcLastDataIdx(){
  const KEYS=['imp','click','view','conv','eng','install','lead','rev','cost','net'];
  /* ① 리포트 데이터 입력 시트가 기준이다 — 라인에 안 붙은(매칭 안 되는) 행도 "등록된 데이터"로 본다.
     시트를 지우면 종료일도 같이 내려와야 하므로, 시트에 값이 있으면 **시트만** 본다. */
  let m=-1;
  try{
    const rows=(typeof SHEET!=='undefined'&&Array.isArray(SHEET))?SHEET:[];
    rows.forEach(r=>{
      if(!r||!r.date)return;
      if(!KEYS.some(k=>(+r[k]||0)>0))return;
      const i=dIdx(r.date);
      if(isFinite(i)&&i>m&&i<TOTAL_DAYS)m=i;});
  }catch(e){}
  if(m>=0)return m;
  /* ② 시트가 비어 있을 때만 라인에 담긴 일별 값으로 물러선다
     (시연용 더미처럼 시트 없이 값만 있는 경우 · 예전 저장본) */
  try{
    (LINES||[]).forEach(l=>{
      const d=l&&l.daily;if(!d)return;
      KEYS.forEach(k=>{
        const a=d[k];if(!a||!a.length)return;
        for(let i=a.length-1;i>m;i--)if((+a[i]||0)>0){m=i;break;}});});
  }catch(e){}
  return m;
}
/* 데이터가 하나도 없으면 예전처럼 어제를 쓴다 */
const lastDataIso=()=>{
  const i=LAST_DATA_I;
  return (i>=0&&ALLDATES[i])?iso(ALLDATES[i]):YESTERDAY;};
/* 랜딩 페이지로 쪼개기 (v99) — 시트 행마다 랜딩이 적혀 있으면 그 날 · 그 소재의 값을 랜딩별 비중으로 나눈다.
   지표마다 따로 나누고(유입은 유입 행의 랜딩대로, 노출은 노출 행의 랜딩대로),
   그 지표에 랜딩별 숫자가 없으면 노출(없으면 Net · 클릭) 비중을 따른다. 나눈 합 = 원래 값 */
/* v101 — 랜딩 페이지는 일자별 실적 입력에만 적는다(예상 효율에는 없음). 행에 안 적은 몫은 '(랜딩 미입력)' */
const LAND_NONE='(랜딩 미입력)';
const landNone=()=>LAND_NONE;
function pushLandSplit(l,i,ck,base,vals){
  const mp=l.lsplit&&(l.lsplit.get(i+'\u0001'+ck)||l.lsplit.get(i+'\u0001*'));
  /* 나눌 몫이 없다 — 그날 행이 있었는데 랜딩을 안 적었으면 '(랜딩 미입력)',
     그날 행이 아예 없으면(집행 전 · 후의 0 실적) 이 라인에 가장 많이 적힌 랜딩으로 (v103.1) */
  if(!mp){if(base.landing===LAND_NONE&&l.landDom&&!(l.ldays instanceof Set&&l.ldays.has(i)))base.landing=l.landDom;
    FACTS.push(Object.assign(base,vals));return;}
  const lns=[...mp.keys()];
  const w=m=>{const a=lns.map(ln=>+mp.get(ln)[m]||0);return sum(a)>0?a:null;};
  const bw=w('imp')||w('net')||w('click')||AMET.map(w).find(Boolean)||lns.map(()=>1);
  const nz=a=>{const t=sum(a)||1;return a.map(v=>v/t);};
  const out=lns.map(ln=>Object.assign({},base,{landing:ln||landNone(l)}));
  AMET.forEach(m=>{const sp=splitExact(vals[m],nz(w(m)||bw));out.forEach((f,j)=>{f[m]=sp[j];});});
  const sc=splitExact(vals.cost,nz(w('net')||bw));out.forEach((f,j)=>{f.cost=sc[j];});
  out.forEach(f=>FACTS.push(f));}
function buildFacts(){
  FACTS=[];
  /* 조회 기간 기본 종료일에 쓸 "실적이 들어온 마지막 날" 을 다시 잡는다 (v59) */
  LAST_DATA_I=calcLastDataIdx();
  CREATIVES.forEach(c=>{c.daily={};AMET.forEach(m=>c.daily[m]=[]);c.daily.cost=[];});
  LINES.forEach(l=>{
    const cs=CREATIVES.filter(c=>c.lid===l.id);
    /* 원 단위 맞추기 (v79) — 날마다 따로 반올림하면 소수점이 있는 소진비용(123,333.33원/일 등)의
       합이 엑셀과 몇 원씩 어긋났다(−3.88원). 누적값을 반올림한 차이로 날마다 나눠 담아
       **라인 합계 = 원본 합계의 반올림** 이 되게 한다 */
    const RD={};
    AMET.forEach(m=>{const a=(l.daily&&l.daily[m])||[];let acc=0,prev=0;RD[m]=[];
      for(let i=0;i<ELAPSED;i++){acc+=(+a[i]||0);const c=Math.round(acc);RD[m].push(c-prev);prev=c;}});
    for(let i=0;i<ELAPSED;i++){
      const d0i=ALLDATES[i];
      /* 소재가 하나도 등록되지 않은 라인 — 실적을 버리지 않고 "(소재 미등록)" 한 줄로 담는다.
         (예전에는 이런 라인의 숫자가 대시보드에서 통째로 사라졌다) */
      if(!cs.length){
        const f={d:i,lid:l.id,cid:'',segment:l.segment,media:l.media,product:l.product,slot:l.slot||'',
          target:l.target,line:l.line,landing:LAND_NONE,creative:'(소재 미등록)',
          month:`${d0i.getFullYear()}-${String(d0i.getMonth()+1).padStart(2,'0')}`};
        const v0={};AMET.forEach(m=>v0[m]=RD[m][i]);
        v0.cost=toGross(v0.net,feeOf(l));
        pushLandSplit(l,i,'*',f,v0);
        continue;}
      const wt=crWeights(l,cs,i);
      /* 가중치를 합 1 로 맞춘 뒤, 나눈 값의 합이 라인 값과 정확히 같도록 splitExact 로 배분한다.
         → 소재별 숫자를 그대로 쓰면서도 "소재 합계 = 라인 합계" 는 항상 지켜진다 */
      const norm=a=>{const t=sum(a)||1;return a.map(v=>(+v||0)/t);};
      const part={};
      AMET.forEach(m=>{part[m]=splitExact(RD[m][i],norm(wt[m]));});
      /* 소진비용도 Gross 를 먼저 만든 뒤 나눈다 — 소재마다 따로 역산하면 합이 안 맞는다 */
      part.cost=splitExact(toGross(RD.net[i],feeOf(l)),norm(wt.cost));
      cs.forEach((c,ci)=>{
        const d=ALLDATES[i];
        const f={d:i,lid:l.id,cid:c.id,segment:l.segment,media:l.media,product:l.product,slot:l.slot||'',target:l.target,
          line:l.line,landing:LAND_NONE,creative:c.name,month:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`};
        const v0={};AMET.forEach(m=>v0[m]=part[m][ci]);
        v0.cost=part.cost[ci];
        AMET.forEach(m=>c.daily[m].push(v0[m]));c.daily.cost.push(v0.cost);
        pushLandSplit(l,i,CKEY(c.name),f,v0);
      });
    }
  });
  CREATIVES.forEach(c=>{AMET.concat(['cost']).forEach(m=>c['t_'+m]=sum(c.daily[m]));
    const l=LINES.find(x=>x.id===c.lid)||{};
    c.segment=l.segment;c.media=l.media;c.product=l.product;c.slot=l.slot||'';c.target=l.target;c.line=l.line;c.landing=LAND_NONE;});
}
buildFacts();

let SHOW_ISSUES=true;
let ISSUES=[
 {s:'2026-08-04',e:'2026-08-06',scope:'YouTube · VVC',type:'소재',txt:'A/B 소재 교체 및 초기 학습 구간 — 노출 단가 일시 상승'},
 {s:'2026-08-05',e:'2026-08-09',scope:'Meta',type:'매체',txt:'Meta 계정 심사로 일부 광고그룹 승인 지연, 예산 이월 집행'},
 {s:'2026-08-09',e:'2026-08-10',scope:'YouTube · VRC',type:'홀딩',txt:'브랜드 검수 요청으로 VRC 일시 홀딩'},
 {s:'2026-08-17',e:'2026-08-17',scope:'Meta',type:'매체',txt:'Meta 광고관리자 개편, 반나절 집행 중단'},
 {s:'2026-08-18',e:'2026-08-21',scope:'전체',type:'기타',txt:'트래픽 감소로 일 예산 하향 조정 후 재분배'},
 {s:'2026-08-22',e:'2026-08-25',scope:'전체',type:'단가',txt:'경쟁 브랜드 신차 런칭으로 비딩 심화 → CPM 상승, 입찰가 상향 대응'},
 {s:'2026-08-28',e:'2026-08-29',scope:'YouTube · Demand Gen (구독)',type:'소재',txt:'신규 소재 교체 (Story 버전 투입)'},
 {s:'2026-09-03',e:'2026-09-05',scope:'전체',type:'기타',txt:'추석 프로모션 메시지로 카피 일괄 교체'},
 {s:'2026-09-10',e:'2026-09-12',scope:'네이버',type:'단가',txt:'성과형 DA 입찰가 상향으로 클릭 물량 확대'},
 {s:'2026-09-18',e:'2026-09-19',scope:'Meta',type:'소재',txt:'릴스 소재 리프레시 — 초기 학습 구간'},
 {s:'2026-09-24',e:'2026-09-25',scope:'전체',type:'기타',txt:'추석 연휴 트래픽 감소 대비 일 예산 조정'}
];
const dIdx=s=>Math.round((new Date(s+'T00:00:00')-d0)/DAY);
/* 캠페인 정보 변경 히스토리 — 실제로 값을 바꿀 때만 쌓인다 (예시 값 없음) */
let CAMP_HIST=[];

/* ===== 2. 지표 ===== */
/* ===== 항목 사전 — "열설정북.xlsx" 기준 =====
   [키, 국문명, 영문명, 카테고리, 유형(in=수동입력 / calc=계산),
    미디어믹스·예상효율 기본표시, 미디어믹스·예상효율 사용가능,
    대시보드·데이터입력 기본표시, 대시보드·데이터입력 사용가능]                       */
/* 맨 끝 '사용자' 는 설정 › 열 사전에서 직접 만든 열들의 자리다 (v57) */
const CAT_ORDER=['운영','노출','클릭','조회','전환','설치','참여','유입','체류시간','비용','기타','사용자'];
const FIELDS=[
  ['date','일자','date','운영','in',0,0,1,1],
  ['start','시작일','start date','운영','in',1,1,0,1],
  ['end','종료일','end date','운영','in',1,1,0,1],
  ['startT','시작 시간','start time','운영','in',0,1,0,0],
  ['endT','종료 시간','end time','운영','in',0,1,0,0],

  ['imp','노출','imps.','노출','in',0,0,1,1],
  ['e_imp','목표 노출','est.imps.','노출','in',1,1,0,1],
  ['imp_r','노출 달성률','imps. achv.','노출','calc',0,0,1,1],
  ['g_cpm','목표 CPM','goal CPM','노출','calc',0,1,1,1],
  ['cpm','CPM','CPM','노출','calc',0,1,1,1],

  ['click','클릭','click','클릭','in',0,0,1,1],
  ['e_click','목표 클릭','est.click','클릭','in',1,1,0,1],
  ['click_r','클릭 달성률','click achv.','클릭','calc',0,0,1,1],
  ['ctr','CTR','CTR','클릭','calc',0,1,1,1],
  ['g_cpc','목표 CPC','goal CPC','클릭','calc',0,1,1,1],
  ['cpc','CPC','CPC','클릭','calc',0,1,1,1],

  ['view','조회','view','조회','in',0,0,1,1],
  ['e_view','목표 조회','est.view','조회','in',1,1,0,1],
  ['view_r','조회 달성률','view achv.','조회','calc',0,0,1,1],
  ['vtr','VTR','VTR','조회','calc',0,1,1,1],
  /* 목표 VTR (v133) — 목표 조회 ÷ 목표 노출. 서머리에서 VTR 과 나란히 견준다 (미디어믹스의 VTR 이 곧 예상 VTR 이라 그쪽엔 없음) */
  ['g_vtr','목표 VTR','goal VTR','조회','calc',0,0,1,1],
  ['g_cpv','목표 CPV','goal CPV','조회','calc',0,1,1,1],
  ['cpv','CPV','CPV','조회','calc',0,1,1,1],
  ['v25','25% 조회','25% view','조회','in',0,0,0,1],
  ['v50','50% 조회','50% view','조회','in',0,0,0,1],
  ['v75','75% 조회','75% view','조회','in',0,0,0,1],
  ['v100','100% 조회','100% view','조회','in',0,0,0,1],
  ['v3','3초 조회','3s view','조회','in',0,0,0,1],
  ['v15','15초 조회','15s view','조회','in',0,0,0,1],
  ['v30','30초 조회','30s view','조회','in',0,0,0,1],
  ['e_v25','목표 25% 조회','est.25% view','조회','in',0,1,0,1],
  ['e_v50','목표 50% 조회','est.50% view','조회','in',0,1,0,1],
  ['e_v75','목표 75% 조회','est.75% view','조회','in',0,1,0,1],
  ['e_v100','목표 100% 조회','est.100% view','조회','in',0,1,0,1],
  ['e_v3','목표 3초 조회','est.3s view','조회','in',0,1,0,1],
  ['e_v15','목표 15초 조회','est.15s view','조회','in',0,1,0,1],
  ['e_v30','목표 30초 조회','est.30s view','조회','in',0,1,0,1],

  ['conv','전환','conversion','전환','in',0,0,0,1],
  ['e_conv','목표 전환','est.conversion','전환','in',0,1,0,1],
  ['conv_r','전환 달성률','conv. achv.','전환','calc',0,0,0,1],
  ['cvr','CVR','CVR','전환','calc',0,1,0,1],
  ['g_cpa','목표 CPA','goal CPA','전환','calc',0,1,0,1],
  ['cpa','CPA','CPA','전환','calc',0,1,0,1],
  ['lead','양식제출','lead','전환','in',0,0,0,1],

  ['install','설치','install','설치','in',0,0,0,1],
  ['e_install','목표 설치','est.install','설치','in',0,1,0,1],
  ['cpi','CPI','CPI','설치','calc',0,1,0,1],

  ['eng','참여','Engagement','참여','in',0,0,0,1],
  ['e_eng','목표 참여','est.engagement','참여','in',0,1,0,1],
  /* 참여 달성률 (v125) — 다른 달성률과 같은 규칙(실적 ÷ 목표)으로 05-chart buildSumCell 이 만든다 */
  ['eng_r','참여 달성률','eng. achv.','참여','calc',0,0,0,1],
  ['etr','ETR','ETR','참여','calc',0,1,0,1],
  ['g_cpe','목표 CPE','goal CPE','참여','calc',0,1,0,1],
  ['cpe','CPE','CPE','참여','calc',0,1,0,1],
  ['like','공감','like','참여','in',0,0,0,1],
  ['e_like','목표 공감','est.like','참여','in',0,1,0,1],
  ['share','공유','share','참여','in',0,0,0,1],
  ['e_share','목표 공유','est.share','참여','in',0,1,0,1],

  /* 유입 (v92) — IWV = Interacting Visits: 유입(Visit) 중 ① 2페이지 이상 방문 ② 홈페이지 내 특정 기능 활용
     ③ 페이지 20초 이상 유지 중 하나를 충족한 방문. all = 랜딩 구분 없는 합계, 나머지는 첫 방문(랜딩) 페이지 기준이라 서로 겹치지 않는다 */
  ['iwv','IWV (All)','IWV (All)','유입','in',0,0,0,1],
  ['iwv_mh','IWV (Mobility Hub)','IWV (Mobility Hub)','유입','in',0,0,0,1],
  ['iwv_mp','IWV (Model Page)','IWV (Model Page)','유입','in',0,0,0,1],
  ['iwv_tda','IWV (TDA)','IWV (TDA)','유입','in',0,0,0,1],
  ['iwvr','유입률','inflow rate','유입','calc',0,0,0,1],
  ['cpiwv','유입당 단가','cost per IWV','유입','calc',0,0,0,1],
  /* 체류시간 (v92) — 방문을 체류시간 구간별로 센 값 */
  ['dw15','체류 15초 미만','time <15s','체류시간','in',0,0,0,1],
  ['dw30','체류 15~29초','time 15–29s','체류시간','in',0,0,0,1],
  ['dw60','체류 30~59초','time 30–59s','체류시간','in',0,0,0,1],
  ['dw3m','체류 1~3분','time 1–3m','체류시간','in',0,0,0,1],
  ['dw5m','체류 3~5분','time 3–5m','체류시간','in',0,0,0,1],
  ['dw10m','체류 5~10분','time 5–10m','체류시간','in',0,0,0,1],
  ['dw15m','체류 10~15분','time 10–15m','체류시간','in',0,0,0,1],
  ['dw20m','체류 15~20분','time 15–20m','체류시간','in',0,0,0,1],
  ['dw30m','체류 20~30분','time 20–30m','체류시간','in',0,0,0,1],
  ['dw30p','체류 30분 이상','time 30m+','체류시간','in',0,0,0,1],
  /* v220 — 넓은 구간 */
  ['dw1m','체류 1분 미만','time <1m','체류시간','in',0,0,0,1],
  ['dw1_5m','체류 1~5분','time 1–5m','체류시간','in',0,0,0,1],
  ['dw10_30m','체류 10~30분','time 10–30m','체류시간','in',0,0,0,1],
  ['dw60m','체류 30~60분','time 30–60m','체류시간','in',0,0,0,1],
  ['dw2h','체류 1~2시간','time 1–2h','체류시간','in',0,0,0,1],
  ['dwv','체류 방문수','visits (time on site)','체류시간','calc',0,0,0,1],
  ['dwavg','평균 체류시간','avg. time on site','체류시간','calc',0,0,0,1],
  ['dw30r','30초 이상 체류율','30s+ rate','체류시간','calc',0,0,0,1],

  ['rev','매출','revenue','비용','in',0,0,1,1],
  ['e_rev','목표 매출','est.revenue','비용','in',0,1,0,1],
  ['budget','예산','budget','비용','calc',1,1,1,1],
  ['cost','소진금액','spend','비용','in',0,1,1,1],
  ['value','밸류','value','비용','in',1,1,0,1],
  ['bonus','보너스 밸류','bonus','비용','in',0,1,0,1],
  ['bonusRate','보너스율','bonus rate','비용','calc',1,1,0,1],
  ['spend_r','예산 소진율','spend rate','비용','calc',0,0,1,1],
  ['roas','ROAS','ROAS','비용','calc',0,0,0,1],

  ['progress','진도율','progress','기타','calc',0,0,1,1]
].map(a=>({k:a[0],l:a[1],en:a[2],cat:a[3],kind:a[4],
  mixDef:!!a[5],mixOk:!!a[6],dashDef:!!a[7],dashOk:!!a[8]}));
const FLD={};FIELDS.forEach(f=>FLD[f.k]=f);
/* 사용 가능 여부에 따라 헤더 편집 카탈로그를 만든다 (카테고리별 묶음) */
function fieldCatalog(scope,extra){
  const ok=f=>scope==='mix'?f.mixOk:f.dashOk;
  const out=[];
  CAT_ORDER.forEach(c=>{
    const cols=FIELDS.filter(f=>f.cat===c&&ok(f)&&(!extra||extra(f))).map(f=>({k:f.k,l:f.l}));
    if(cols.length)out.push({g:c+' 관련',cols});});
  return out;
}
/* 같은 묶음 이름(예: "기타 관련" 과 덧붙인 "기타")은 하나로 합친다 (v92) — 열 목록에 "기타" 가 두 번 나오던 문제 */
function mergeCatalog(list){
  const out=[],by={};
  (list||[]).forEach(g=>{const base=String(g.g||'').replace(/\s*관련$/,'').trim();
    if(by[base]){const seen=new Set(by[base].cols.map(c=>c.k));g.cols.forEach(c=>{if(!seen.has(c.k))by[base].cols.push(c);});return;}
    const ng={...g,cols:g.cols.slice()};by[base]=ng;out.push(ng);});
  return out;}
const fieldDefaults=scope=>FIELDS.filter(f=>scope==='mix'?f.mixDef:f.dashDef).map(f=>f.k);

/* ===== 사용자가 만든 열 (v57) =====
   설정 › 열 사전에서 열을 직접 추가한다.
   · '입력'  — 일자별 실적에 숫자를 직접 적는 열 (목표 열도 함께 생긴다)
   · '수식'  — 다른 열로 계산하는 열 (예: click/imp, imp+click)
   저장 위치는 HTML 이 아니라 **사용자 쪽**이다 —
   브라우저(localStorage) + 로그인 계정(profiles.prefs.cols) + 캠페인 문서.
   그래서 대시보드 HTML 을 새 버전으로 갈아도 내가 만든 열은 그대로 남는다. */
const UC_KEY='dmd:usercols';
let USER_COLS=[];
const UC_FMT={num:{l:'숫자 (#,###)'},pct0:{l:'% (소수점 없음)'},
  pct1:{l:'% (소수점 1자리)'},pct2:{l:'% (소수점 2자리)'}};
/* 수식 — 허용한 글자만 통과시킨 뒤 직접 훑어 계산한다 (new Function 을 쓰지 않는다) */
function ucTokens(expr){
  const src=String(expr||'').trim();
  if(!src)return null;
  const toks=src.match(/[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[+\-*/()]/g)||[];
  if(!toks.length)return null;
  /* 토큰을 다시 이어 붙여 원문과 같아야 한다 — 이상한 글자가 끼어 있으면 여기서 걸린다 */
  if(toks.join('')!==src.replace(/\s+/g,''))return null;
  return toks;
}
function ucCalc(toks,b){
  let i=0;
  const at=()=>toks[i];
  const unit=()=>{
    const t=toks[i++];
    if(t==='('){const v=sum2();if(toks[i]===')')i++;return v;}
    if(t==='-')return -unit();
    if(t==='+')return unit();
    if(/^[A-Za-z_]/.test(t))return +b[t]||0;
    return +t||0;};
  const mul=()=>{let v=unit();
    while(at()==='*'||at()==='/'){const o=toks[i++],r=unit();
      v=o==='*'?v*r:(r?v/r:NaN);}
    return v;};
  const sum2=()=>{let v=mul();
    while(at()==='+'||at()==='-'){const o=toks[i++],r=mul();
      v=o==='+'?v+r:v-r;}
    return v;};
  const out=sum2();
  return isFinite(out)?out:NaN;
}
/* 수식에 쓸 수 있는 열인지 (자기 자신과 다른 사용자 수식 열은 순환을 막으려고 뺀다) */
const ucBaseKeys=()=>FIELDS.filter(f=>!/^u_/.test(f.k)||FLD[f.k].__uc==='in').map(f=>f.k);
function ucValidate(c,list){
  const nm=String(c.l||'').trim();
  if(!nm)return '이름을 적어 주세요.';
  if((list||USER_COLS).some(x=>x.k!==c.k&&String(x.l).trim()===nm))return '같은 이름의 열이 이미 있습니다.';
  if(FIELDS.some(f=>f.l===nm&&f.k!==c.k))return '기본 열과 이름이 같습니다. 다른 이름을 써 주세요.';
  if(c.kind!=='calc')return '';
  const toks=ucTokens(c.expr);
  if(!toks)return '수식을 읽을 수 없습니다. 숫자 · 열 이름 · + - * / ( ) 만 쓸 수 있습니다.';
  const ok=new Set(ucBaseKeys());
  const bad=toks.filter(t=>/^[A-Za-z_]/.test(t)&&!ok.has(t));
  if(bad.length)return '모르는 열입니다: '+[...new Set(bad)].join(', ');
  if(!toks.some(t=>/^[A-Za-z_]/.test(t)))return '열을 하나 이상 넣어 주세요.';
  return '';
}
const ucFmtFn=f=>f==='pct0'?(v=>pct(v,0)):f==='pct1'?(v=>pct(v,1))
  :f==='pct2'?(v=>pct(v,2)):(v=>fmt(v));
/* 만든 열을 항목 사전(FIELDS)과 계산표(METRICS)에 꽂는다 */
function regUserCols(list){
  USER_COLS=(Array.isArray(list)?list:[]).filter(c=>c&&c.k&&c.l);
  /* 예전에 꽂아 둔 사용자 열은 모두 걷어 낸다 */
  for(let i=FIELDS.length-1;i>=0;i--)if(FIELDS[i].__uc){delete FLD[FIELDS[i].k];FIELDS.splice(i,1);}
  Object.keys(METRICS).forEach(k=>{if(METRICS[k].__uc)delete METRICS[k];});
  for(let i=AMET.length-1;i>=0;i--)if(/^u_/.test(AMET[i]))AMET.splice(i,1);
  USER_COLS.forEach(c=>{
    const F=v=>ucFmtFn(c.fmt)(v);
    if(c.kind==='in'){
      AMET.push(c.k);
      const f1={k:c.k,l:c.l,en:c.l,cat:'사용자',kind:'in',
        mixDef:false,mixOk:true,dashDef:false,dashOk:true,__uc:'in'};
      const f2={k:'e_'+c.k,l:'목표 '+c.l,en:'est.'+c.l,cat:'사용자',kind:'in',
        mixDef:false,mixOk:true,dashDef:false,dashOk:true,__uc:'e'};
      FIELDS.push(f1,f2);FLD[f1.k]=f1;FLD[f2.k]=f2;
      METRICS[c.k]={l:c.l,f:F,kind:'abs',__uc:1};
    }else{
      const toks=ucTokens(c.expr);
      const f1={k:c.k,l:c.l,en:c.l,cat:'사용자',kind:'calc',
        mixDef:false,mixOk:true,dashDef:false,dashOk:true,__uc:'calc'};
      FIELDS.push(f1);FLD[f1.k]=f1;
      METRICS[c.k]={l:c.l,f:F,kind:'rate',__uc:1,
        c:b=>toks?ucCalc(toks,b||{}):NaN};
    }});
  /* 새로 생긴 입력 열의 자리를 라인마다 마련해 둔다 */
  try{LINES.forEach(l=>{USER_COLS.forEach(c=>{if(c.kind!=='in')return;
    if(!Array.isArray(l.daily[c.k]))l.daily[c.k]=new Array(TOTAL_DAYS).fill(0);
    if(l.a&&l.a[c.k]==null)l.a[c.k]=0;});});}catch(e){}
  /* 열 목록을 쓰는 화면들을 다시 만든다 */
  COLREB.forEach(f=>{try{f();}catch(e){}});
}
/* 열 목록에서 만들어 두는 것들 — 사용자 열이 바뀌면 여기 등록된 함수를 다시 돌린다 */
const COLREB=[];
function loadUserCols(){
  try{const raw=localStorage.getItem(UC_KEY);
    if(raw)return JSON.parse(raw)||[];}catch(e){}
  return [];
}
function saveUserCols(list){
  try{localStorage.setItem(UC_KEY,JSON.stringify(list||[]));}catch(e){}
}

const METRICS={
  imp:{l:'노출',f:fmt,kind:'abs'},click:{l:'클릭',f:fmt,kind:'abs'},view:{l:'조회',f:fmt,kind:'abs'},
  eng:{l:'참여',f:fmt,kind:'abs'},conv:{l:'전환',f:fmt,kind:'abs'},lead:{l:'양식제출',f:fmt,kind:'abs'},
  rev:{l:'매출',f:won,kind:'abs'},cost:{l:'광고비',f:won,kind:'abs'},
  install:{l:'설치',f:fmt,kind:'abs'},
  cpi:{l:'CPI',f:won,kind:'rate',c:d=>d.cost/d.install},
  ctr:{l:'CTR',f:v=>pct(v),kind:'rate',c:d=>d.click/d.imp},
  vtr:{l:'VTR',f:v=>pct(v),kind:'rate',c:d=>d.view/d.imp},
  cvr:{l:'CVR',f:v=>pct(v),kind:'rate',c:d=>d.conv/d.click},
  cpm:{l:'CPM',f:won,kind:'rate',c:d=>d.cost/d.imp*1000},
  cpc:{l:'CPC',f:won,kind:'rate',c:d=>d.cost/d.click},
  cpv:{l:'CPV',f:won,kind:'rate',c:d=>d.cost/d.view},
  cpa:{l:'CPA',f:won,kind:'rate',c:d=>d.cost/d.conv},
  cpe:{l:'CPE',f:won,kind:'rate',c:d=>d.cost/d.eng},
  etr:{l:'ETR',f:v=>pct(v),kind:'rate',c:d=>d.eng/d.imp},
  like:{l:'공감',f:fmt,kind:'abs'},share:{l:'공유',f:fmt,kind:'abs'},
  v25:{l:'25% 조회',f:fmt,kind:'abs'},v50:{l:'50% 조회',f:fmt,kind:'abs'},
  v75:{l:'75% 조회',f:fmt,kind:'abs'},v100:{l:'100% 조회',f:fmt,kind:'abs'},
  v3:{l:'3초 조회',f:fmt,kind:'abs'},v15:{l:'15초 조회',f:fmt,kind:'abs'},v30:{l:'30초 조회',f:fmt,kind:'abs'},
  roas:{l:'ROAS',f:v=>(!isFinite(v)?'–':v.toFixed(2)+'x'),kind:'rate',c:d=>d.rev/d.cost},
  /* 유입 · 체류시간 (v92) */
  iwv:{l:'IWV (All)',f:fmt,kind:'abs'},iwv_mh:{l:'IWV (Mobility Hub)',f:fmt,kind:'abs'},
  iwv_mp:{l:'IWV (Model Page)',f:fmt,kind:'abs'},iwv_tda:{l:'IWV (TDA)',f:fmt,kind:'abs'},
  iwvr:{l:'유입률',f:v=>pct(v),kind:'rate',c:d=>d.iwv/d.click},
  cpiwv:{l:'유입당 단가',f:won,kind:'rate',c:d=>d.cost/d.iwv},
  dwv:{l:'체류 방문수',f:fmt,kind:'rate',c:d=>dwSum(d)||NaN},
  dwavg:{l:'평균 체류시간',f:fmtDur,kind:'rate',c:d=>dwAvg(d)},
  dw30r:{l:'30초 이상 체류율',f:v=>pct(v),kind:'rate',c:d=>dw30Rate(d)}
};
DW_KEYS.forEach(k=>{METRICS[k]={l:k,f:fmt,kind:'abs'};});
/* METRICS 라벨은 항목 사전을 따른다 */
Object.keys(METRICS).forEach(k=>{if(FLD[k])METRICS[k].l=FLD[k].l;});
const mval=(k,b)=>METRICS[k].kind==='abs'?b[k]:METRICS[k].c(b);
const zeroB=()=>{const b={cost:0};AMET.forEach(m=>b[m]=0);return b;};
const aggFacts=fs=>{const b=zeroB();fs.forEach(f=>{AMET.forEach(m=>b[m]+=f[m]);b.cost+=f.cost;});return b;};
const aggExp=ls=>{const b=zeroB();b.budget=0;b.value=0;b.netSum=0;b.bonusSum=0;
  b.dstart=null;b.dend=null;let wa=0,wr=0;
  /* 비드 타입은 더할 수 없는 값이라 "그 행에 걸린 라인들의 비드 타입 모음" 으로 들고 간다 (v55) */
  b.bids=[];
  ls.forEach(l=>{Object.keys(l.e).forEach(m=>b[m]=(b[m]||0)+l.e[m]);
    if(l.bid&&b.bids.indexOf(l.bid)<0)b.bids.push(l.bid);
    const gr=lineGross(l);b.cost+=gr;b.budget+=gr;b.value+=lineValue(l);
    b.netSum+=lineNet(l);b.bonusSum+=(l.bonus||0);
    wa+=gr*(+l.feeA||0);wr+=gr*(+l.feeR||0);
    if(!b.dstart||l.start<b.dstart)b.dstart=l.start;
    if(!b.dend||l.end>b.dend)b.dend=l.end;});
  b.feeA=b.budget?wa/b.budget:0;b.feeR=b.budget?wr/b.budget:0;
  /* 이 묶음의 라인들 — 행마다 진도율을 따로 계산할 때 쓴다 (v79) */
  Object.defineProperty(b,'lines',{value:ls,enumerable:false});
  return b;};
/* ===== 월로 나눈 행의 예상값 — 일할 계산 (v125) =====
   라인 예산 · 목표 · 밸류 · 보너스를 **그 달에 걸친 집행일수 비율**만큼만 잡는다.
   예) 8/24~10/21(59일) 라인 → 8월 = 8/24~8/31 8일 → 8/59, 9월 30/59, 10월 21/59.
   달마다 따로 반올림하면 합이 원래 예산과 몇 원씩 어긋나므로 **누적값을 반올림한 차이**로 나눈다
   (모든 달을 더하면 라인 예산과 정확히 같다). 기간(시작 ~ 종료)도 그 달과 겹치는 구간으로 좁힌다 —
   그래서 그 행의 진도율 · 기간 열도 그 달 기준이 된다. 그 달에 집행일이 없는 라인은 빠진다. */
function monthSpan(ym){
  const [y,m]=String(ym||'').split('-').map(Number);
  if(!y||!m)return null;
  const mm=String(m).padStart(2,'0');
  return {a:dIdx(`${y}-${mm}-01`),z:dIdx(`${y}-${mm}-${String(new Date(y,m,0).getDate()).padStart(2,'0')}`)};}
function lineInMonth(l,ym){
  const ms=monthSpan(ym);if(!ms)return l;
  const {a,z,n}=lineSpan(l);
  const lo=Math.max(a,ms.a),hi=Math.min(z,ms.z);
  if(hi<lo)return null;
  const c0=lo-a,c1=hi-a+1;
  const part=v=>{v=+v||0;return Math.round(v*c1/n)-Math.round(v*c0/n);};
  const e={};Object.keys(l.e||{}).forEach(m=>{e[m]=part(l.e[m]);});
  const hasVal=!(l.value===undefined||l.value===null||l.value==='');
  return {...l,e,gross:part(lineGross(l)),bonus:part(l.bonus),value:hasVal?part(l.value):l.value,
    start:ALLDATES[lo]?iso(ALLDATES[lo]):l.start,end:ALLDATES[hi]?iso(ALLDATES[hi]):l.end};}
/* 라인 묶음의 예상값 — ym(YYYY-MM)을 주면 그 달 몫만 */
const aggExpIn=(ls,ym)=>ym?aggExp(ls.map(l=>lineInMonth(l,ym)).filter(Boolean)):aggExp(ls);
/* 날짜를 M/D 로 (앞자리 0 없이). 연도가 올해와 다르면 YY/M/D */
const mdy=s=>{if(!s)return '–';const [y,m,d]=String(s).split('-').map(Number);
  const cy=new Date(CAMPAIGN.today+'T00:00:00').getFullYear();
  return (y!==cy?String(y).slice(2)+'/':'')+m+'/'+d;};

const DIMS=[{k:'segment',l:'구분'},{k:'media',l:'매체'},{k:'product',l:'광고상품'},{k:'slot',l:'광고 지면'},
  {k:'target',l:'타겟팅 그룹'},
  {k:'line',l:'제품'},{k:'landing',l:'랜딩 페이지'},{k:'creative',l:'소재'},{k:'month',l:'월'}];
/* 라인보다 잘게 나뉘는 차원 — 예상값(예산 · 목표)은 라인 단위로 합쳐 한 번만 보인다. 랜딩은 행마다 적히면 라인보다 잘게 나뉜다 (v99) */
const NO_EXP_DIMS=['creative','month','landing'];
/* from/to = 사용자가 달력으로 직접 고른 시작·종료일 (비우면 자동) */
let FILTER={segment:'all',media:'all',line:'all',from:'',to:''};
/* 기간 기본값 — 시작일은 캠페인 첫날, 종료일은 **실적이 들어온 마지막 날** (v59).
   ⚠ 예전에는 여기서 YESTERDAY 를 박아 넣어서, viewScope 를 고쳐도 화면에는 늘 어제가 찍혔다.
   기본값을 만드는 자리는 여기 하나뿐이어야 한다. */
let FILTER_TOUCHED=false;
function defaultRange(){
  const p=campScope(),last=lastDataIso();
  return {from:p.startIso,
          to:p.endIso>last?(last>=p.startIso?last:p.startIso):p.endIso};
}
/* 사람이 조회 기간을 직접 고른 적이 있으면, 페이지를 떠나거나 새로고침하기 전까지는
   그 날짜를 그대로 둔다. (캠페인을 바꿔 열 때만 force 로 초기화) */
function resetDateFilter(force){
  if(!force&&FILTER_TOUCHED&&FILTER.from&&FILTER.to)return;
  return resetDateFilter0();}
/* 마스터가 **저장해 둔 조회 기간** (v71).
   예전에는 조회 기간이 문서에 실리지 않아 광고주(뷰어)는 늘 기본 구간(첫날~실적 마지막 날)으로 봤다 —
   마스터가 고른 기간과 기본 구간이 우연히 같을 때만 같아 보여 "가끔 다르게 보인다" 로 나타났다.
   문서를 열 때 applyDoc 이 채우고, 기간을 기본으로 되돌리면 비운다. */
/* ---------- 메뉴 목록 (v72) — 영역 × 하위 메뉴. 설정 › 메뉴 설정 · 메뉴 줄이 이 목록을 따른다 ----------
   kind: view(대시보드 — 뷰어에게 보일 수 있다) · edit(입력 — 언제나 관리자 전용) */
const MENUS=[
  /* 캠페인 구조 (v120) — 디지털 대시보드 첫 메뉴. 들어가면 처음 보이는 화면은 여전히 서머리(#sub-perf) */
  {id:'d_struct',area:'digital',tab:'dash',  sub:'struct',l:'캠페인 구조', kind:'view'},
  {id:'d_sum',  area:'digital',tab:'dash',   sub:'perf', l:'서머리',       kind:'view'},
  {id:'d_daily',area:'digital',tab:'dash',   sub:'table',l:'일자별 효율',  kind:'view'},
  {id:'d_mix',  area:'digital',tab:'dash',   sub:'mix',  l:'미디어믹스',   kind:'view'},
  {id:'d_input',area:'digital',tab:'input',              l:'데이터 입력',  kind:'edit'},
  {id:'d_plan', area:'digital',tab:'setup',              l:'예상효율 입력',kind:'edit'},
  {id:'t_mix',  area:'tv',     tab:'tvmix',              l:'미디어믹스',   kind:'view'},
  {id:'t_sum',  area:'tv',     tab:'tvdash',             l:'캠페인 퍼포먼스',kind:'view'},
  {id:'t_daily',area:'tv',     tab:'tvdaily',            l:'일자별 퍼포먼스',kind:'view'},
  /* 주차별 퍼포먼스 (v135) — 일별 값이 없는 리포트(코웨이 등)용. 기본은 꺼 두고 메뉴 설정에서 켠다(udef:false) */
  {id:'t_week', area:'tv',     tab:'tvweekly',           l:'주차별 퍼포먼스',kind:'view',udef:false},
  /* 월별 퍼포먼스(v142)는 v144 에서 메뉴를 뺐다 — 먼슬리 리포트가 따로 나간다(화면 코드 29-tvmonth.js 는 남겨 둠) */
  /* v170 — 미디어믹스(t_mix): 큐시트가 있는 캠페인은 큐시트 요약 화면(+당월 소재)이 미디어믹스. 없는 캠페인은 예전 표(tab-tvmix) 그대로 */
  /* v161 — TV · OTT · 리포트의 입력은 데이터 접수함 하나(데이터 입력 · 예상효율 입력 모두). 받은 엑셀 · PDF 를 올리면
     사이트가 아는 형식은 바로 넣고, 나머지는 Claude 가 확인해 일괄 반영한다. 화면은 tab-intake 하나를 영역마다 나눠 쓴다(INBX_AREA) */
  /* v167 — TV 큐시트 (34-cue.js). 화면 하나(tab-tvcue)를 여섯 메뉴가 나눠 쓴다(cue = 큐시트 안의 탭) */
  /* v170 — 큐시트는 메뉴 하나(화면 안에서 지상파 · 케이블을 고른다). 요약 · 당월 소재는 미디어믹스로 */
  {id:'tq_cue',  area:'tv',    tab:'tvcue',cue:'cue',    l:'큐시트',       kind:'view',vdef:false,udef:false},
  /* v209 — 메뉴 이름 '큐시트' · 기본 화면 = 전체 큐시트(id 는 예전 그대로 tq_cal — 캠페인마다 저장된 메뉴 설정을 지키려고). 캘린더는 오른쪽 위 '캘린더로 보기' 팝업 */
  {id:'tq_cal',  area:'tv',    tab:'tvcue',cue:'cueall', l:'큐시트',       kind:'view'},
  /* v207 — '큐시트' 메뉴는 모든 캠페인에서 꺼짐(udef:false · vdef:false — 메뉴 설정에서 켠 캠페인만). TV 큐시트는 '큐시트 캘린더'(+ 전체 보기 팝업) 하나만 남긴다 */
  /* v202 — 전체 큐시트는 메뉴에서 빼고 큐시트 캘린더 오른쪽 위 '전체 보기' 단추(팝업)로 */
  /* OTT (v141) — 디지털 대시보드 엔진(구분 · 매체 · 라인 · 소재)을 그대로 쓰되 OTT 라인만 본다.
     OTT 매체는 고정 — 넷플릭스 · 쿠팡플레이 · 티빙 · 디즈니플러스(OTT_RE). OTT 영역을 켜면 그 매체 라인이 OTT 로 간다.
     입력(데이터 입력 · 예상효율 입력)은 디지털과 같은 화면 — 모든 라인을 한 표에서 넣는다 */
  {id:'ot_struct',area:'ott',  tab:'dash',   sub:'struct',l:'캠페인 구조', kind:'view'},
  {id:'ot_sum', area:'ott',    tab:'dash',   sub:'perf', l:'캠페인 퍼포먼스',kind:'view'},
  {id:'ot_daily',area:'ott',   tab:'dash',   sub:'table',l:'일자별 효율',  kind:'view'},
  {id:'ot_mix', area:'ott',    tab:'dash',   sub:'mix',  l:'미디어믹스',   kind:'view'},
  /* OOH (v81) — 계획(광고비 · 매체 · 지면 · 지면 정보 · 날짜)과 소재만. 실적 입력 없음 */
  {id:'o_sum',  area:'ooh',    tab:'oohdash',            l:'서머리',       kind:'view'},
  {id:'o_plan', area:'ooh',    tab:'oohplan',            l:'예상효율 입력',kind:'edit'},
  /* 리포트 (v143) — 연도 › 월별. 틀만 있고 내용은 자료 양식이 정해지면. 광고주에게는 기본 숨김 */
  {id:'report', area:'report', tab:'report',             l:'먼슬리 리포트',kind:'view',vdef:false},
  {id:'trend',  area:'trend',  tab:'trend',              l:'트렌드 리포트',kind:'view'},
  /* v171 — 데이터 접수함: 영역(TV · OTT · 리포트)을 가리지 않는 메뉴 하나. 맨 오른쪽 · 운영 권한 계정에게만(kind:'edit') · 모든 캠페인이 함께 쓴다 */
  {id:'inbox',  area:'inbox',  tab:'intake',             l:'데이터 접수함',kind:'edit'},
  /* 전체 캠페인 (v81) — 같은 광고주의 모든 캠페인 요약. 광고주(뷰어)에게는 기본으로 숨긴다(vdef:false) */
  {id:'overview',area:'overview',tab:'overview',         l:'전체 캠페인',  kind:'view',vdef:false}];
const MENU_BY={};MENUS.forEach(m=>MENU_BY[m.id]=m);
const AREA_OF_TAB={dash:'digital',input:'digital',setup:'digital',
  tvdash:'tv',tvdaily:'tv',tvweekly:'tv',tvmonthly:'tv',tvmix:'tv',tvcue:'tv',tvinput:'tv',tvplan:'tv',
  oohdash:'ooh',oohplan:'ooh',report:'report',intake:'inbox',trend:'trend',overview:'overview'};
const AREA_LABEL={digital:'디지털',tv:'TV',ott:'OTT',ooh:'OOH',report:'리포트',trend:'트렌드 리포트',overview:'전체 캠페인'};
/* 캠페인 운영 영역(매체) — 메뉴 설정에서 켜고 끈다. 트렌드 · 전체 캠페인은 영역이 아니라 공용 메뉴 */
const MEDIA_AREAS=['digital','tv','ott','ooh'];
/* ---------- 디지털 · OTT 나누기 (v141) ----------
   두 영역은 같은 대시보드 화면(tab-dash)을 쓴다. DG_AREA 가 지금 보는 쪽이고,
   activeLines · factFilter · paceFacts 와 화면이 직접 읽는 라인 목록(areaLines)이 그쪽 라인만 남긴다.
   · OTT 영역을 안 켠 캠페인 → 나누지 않는다(모든 라인 = 디지털, 예전 그대로)
   · OTT 영역을 켜면 → OTT 매체(넷플릭스 · 쿠팡플레이 · 티빙 · 디즈니플러스 — 고정) 라인은 OTT, 나머지는 디지털 */
var DG_AREA='digital',DG_DIRTY=false;
const OTT_RE=/netflix|넷플릭스|coupang\s*play|쿠팡\s*플레이|tving|티빙|disney|디즈니/i;
const isOttMedia=m=>OTT_RE.test(String(m==null?'':m));
function dgSplit(){const md=campMedia();return md.ott?(md.digital?'both':'ott'):'none';}
/* 지금 보는 쪽 — 한쪽만 켜져 있으면 그쪽 */
function curDgArea(){const s=dgSplit();return s==='none'?'digital':s==='ott'?'ott':(DG_AREA==='ott'?'ott':'digital');}
function lineArea(l){return dgSplit()==='none'?'digital':(isOttMedia(l&&l.media)?'ott':'digital');}
/* OTT 를 실제로 쓰는가 (v150) — OTT 를 켜 두었어도 OTT 라인이 없으면(그 달 OTT 집행 없음) OTT 메뉴를 감춘다.
   라인이 하나도 없는 OTT 전용 새 캠페인은 OTT 입력을 해야 하므로 그대로 보인다 */
function ottInUse(){try{const md=campMedia();if(!md.ott)return false;
  if((LINES||[]).some(l=>isOttMedia(l.media)))return true;
  return !md.tv&&!md.ooh&&!(LINES||[]).length;}catch(e){return true;}}
/* OTT 라인 요약 — 예산 · 기간 · 라인 수 · 실적(소진 · 노출 · 클릭 · 조회). 전체 캠페인 화면용 (v143) */
function ottSumNow(){
  const ls=LINES.filter(l=>isOttMedia(l.media)),ids=new Set(ls.map(l=>l.id));
  const o={n:ls.length,gross:Math.round(sum(ls.map(l=>+lineGross(l)||0))),net:0,imp:0,click:0,view:0,
    start:ls.map(l=>l.start).filter(Boolean).sort()[0]||'',end:ls.map(l=>l.end).filter(Boolean).sort().slice(-1)[0]||''};
  (FACTS||[]).forEach(f=>{if(!ids.has(f.lid))return;o.net+=+f.cost||0;o.imp+=+f.imp||0;o.click+=+f.click||0;o.view+=+f.view||0;});
  o.net=Math.round(o.net);return o;}
/* 지금 영역의 라인 id 묶음 — 나누지 않는 캠페인이면 null(거르지 않음) */
function areaLidSet(){
  if(dgSplit()==='none')return null;
  const a=curDgArea();
  return new Set(LINES.filter(l=>lineArea(l)===a).map(l=>l.id));}
function areaLines(){const s=areaLidSet();return s?LINES.filter(l=>s.has(l.id)):LINES;}
/* 소재가 지금 영역의 라인에 붙어 있는가 */
function crInArea(c,s){s=s===undefined?areaLidSet():s;if(!s)return true;
  const ids=Array.isArray(c&&c.lids)&&c.lids.length?c.lids:[c&&c.lid];return ids.some(id=>s.has(id));}
/* 영역 바꾸기 — 대시보드는 다음에 보일 때(switchTab · 하위 메뉴) 다시 그린다 */
function setDgArea(a){
  a=a==='ott'?'ott':'digital';
  const before=curDgArea();DG_AREA=a;
  if(curDgArea()===before)return;
  /* 구분 · 매체 · 제품 필터는 영역마다 값이 달라 풀어 둔다 */
  try{const ls=areaLines();['segment','media','line'].forEach(k=>{if(FILTER[k]!=='all'&&!ls.some(l=>l[k]===FILTER[k]))FILTER[k]='all';});}catch(e){}
  try{itemApply(false);}catch(e){}   /* v210 — OTT 로 오면 고른 품목을 구분 필터로 */
  try{if(typeof CR_FILTER!=='undefined'){const cs=CREATIVES.filter(c=>crInArea(c));
    ['segment','media'].forEach(k=>{if(CR_FILTER[k]&&CR_FILTER[k]!=='all'&&!cs.some(c=>c[k]===CR_FILTER[k]))CR_FILTER[k]='all';});}}catch(e){}
  DG_DIRTY=true;}
/* 다시 그리기가 밀려 있으면 지금 그린다 (대시보드가 보일 때) */
function dgFlush(){
  if(!DG_DIRTY)return;DG_DIRTY=false;
  try{buildFilters();}catch(e){}
  let drew=false;try{drew=renderAll();}catch(e){console.warn('dgFlush',e);}
  if(!drew){try{renderCreatives();renderGantt();renderHeat();renderBubble();equalizeDuo();renderTreemap();}catch(e){}}}
function campMenus(){return (typeof CAMPAIGN!=='undefined'&&CAMPAIGN.menus)||{};}
let TV_LAST='tvdash';
let DOC_RANGE=null;
const ISO_RE=/^\d{4}-\d{2}-\d{2}$/;
function resetDateFilter0(auto){
  const d=defaultRange();
  if(!auto&&DOC_RANGE&&ISO_RE.test(DOC_RANGE.from)&&ISO_RE.test(DOC_RANGE.to)){
    /* 캠페인 일정이 바뀌었을 수 있으니 집행 구간 안으로만 맞춘다 */
    const p=campScope();
    let f=DOC_RANGE.from<p.startIso?p.startIso:DOC_RANGE.from;
    if(f>p.endIso)f=p.endIso;
    let t=DOC_RANGE.to>p.endIso?p.endIso:DOC_RANGE.to;
    if(t<f)t=f;
    FILTER.from=f;FILTER.to=t;return;}
  FILTER.from=d.from;FILTER.to=d.to;
}
/* 기본 기간 따라가기 (v79) — 사람이 기간을 직접 고르지 않았으면(FILTER_TOUCHED 아님)
   라인 · 실적이 바뀔 때마다 기본 구간(또는 저장된 조회 기간)으로 다시 맞춘다.
   예전에는 빈 캠페인을 만들 때 잡힌 "오늘 ~ 오늘" 이 그대로 남아 엑셀을 불러와도 대시보드가 0 이었고,
   매일 실적을 더 불러와도 새 날짜가 기간 밖에 남았다(새로고침해야 보였다).
   바뀌었으면 true — 부르는 쪽이 날짜 칸을 다시 그린다 */
function followDefaultRange(){
  if(FILTER_TOUCHED)return false;
  const before=FILTER.from+'|'+FILTER.to;
  resetDateFilter0();
  return before!==FILTER.from+'|'+FILTER.to;
}
/* 문서에 담을 조회 기간 — 이번에 직접 고른 값 > 문서에서 받은 값 > 없음(기본 구간) */
function rangeForDoc(){
  if(FILTER_TOUCHED&&ISO_RE.test(FILTER.from||'')&&ISO_RE.test(FILTER.to||''))
    return {from:FILTER.from,to:FILTER.to};
  if(DOC_RANGE)return {from:DOC_RANGE.from,to:DOC_RANGE.to};
  return null;}
/* 지금 기간이 기본값 그대로인가 (초기화 단추를 켤지 판단) */
const rangeIsDefault=()=>{const d=defaultRange();
  return (!FILTER.from||FILTER.from===d.from)&&(!FILTER.to||FILTER.to===d.to);};
const activeLines=()=>areaLines().filter(l=>['segment','media','line'].every(k=>FILTER[k]==='all'||l[k]===FILTER[k]));

/* ===== 조회 기간(스코프) =====
   구분·매체·제품을 고르면 그 라인들이 실제로 집행되는 가장 빠른 날 ~ 가장 늦은 날로 좁힌다.
   대시보드의 효율/표/소재 운영 탭이 모두 이 스코프를 공유한다. */
const mkScope=(s,e)=>{
  /* 캠페인 기간 밖의 날짜가 들어와도 기간 안으로 (v79 — 빈 캠페인에서 잡힌 "오늘" 이
     새로 불러온 라인의 종료일보다 뒤면 ALLDATES 밖을 읽어 화면이 멈췄다) */
  let i0=Math.min(Math.max(dIdx(s),0),Math.max(TOTAL_DAYS-1,0)),i1=Math.min(dIdx(e),TOTAL_DAYS-1);
  if(i1<i0)i1=i0;
  const days=i1-i0+1;
  return {i0,i1,days,elapsed:Math.max(0,Math.min(ELAPSED-i0,days)),
    start:ALLDATES[i0],end:ALLDATES[i1],startIso:iso(ALLDATES[i0]),endIso:iso(ALLDATES[i1])};
};
/* 집행 스코프 — 선택한 항목(구분·매체·제품)이 실제로 집행되는 전체 구간.
   달력 선택의 상한·하한을 정하는 바탕이다. */
function campScope(){
  const ls=activeLines().filter(l=>l.start&&l.end);
  return mkScope(ls.length?ls.map(l=>l.start).sort()[0]:campStart(),
                 ls.length?ls.map(l=>l.end).sort().slice(-1)[0]:campEnd());
}
/* 조회 스코프 — 집행 스코프에 달력으로 고른 시작·종료일을 적용한 "보고 있는 구간".
   기본값은 캠페인 첫날 ~ 실적이 들어온 마지막 날. */
function viewScope(){
  const p=campScope();
  const last=lastDataIso();
  let s=p.startIso,e=p.endIso>last?(last>=s?last:s):p.endIso;
  if(FILTER.from&&FILTER.from>s)s=FILTER.from;
  if(FILTER.to)e=FILTER.to<p.endIso?FILTER.to:p.endIso;
  if(e<s)e=s;
  return mkScope(s,e);
}
/* 진행 스코프 = 조회 스코프.
   기간 필터에서 9/1~9/2 를 고르면 "집행 2일차 / 2일", 목표 페이스도 그 2일 기준으로 잡힌다. */
function paceScope(){return viewScope();}
/* 목표는 **캠페인 전체 기준** — 기간 필터는 집행(실적) 수치에만 적용한다.
   (기간을 좁혔다고 목표까지 줄면 달성률이 실제와 달라진다) */
function goalIn(l,k){return (+(l&&l.e&&l.e[k]))||0;}
const viewDates=()=>{const s=viewScope();return ALLDATES.slice(s.i0,s.i1+1);};
/* ===== 목표 페이스 =====
   페이스는 "고른 기간이 얼마나 지났나"가 아니라
   **라인 목표 ÷ 그 라인의 전체 집행일수 × 지금까지 집행된 날 수** 다.
   9/1~9/2 를 골랐다고 2일 중 2일이 지났으니 100% 가 되면 안 된다 —
   30일짜리 라인이 이틀 돌았으면 목표 페이스는 6.7% 다. */
function lineSpan(l){
  const a=l&&l.start?Math.max(dIdx(l.start),0):0;
  let z=l&&l.end?Math.min(dIdx(l.end),TOTAL_DAYS-1):TOTAL_DAYS-1;
  if(!(z>=a))z=a;
  return {a,z,n:Math.max(1,z-a+1)};
}
/* 지금 보고 있는 구간 안에서 그 라인이 실제로 집행을 마친 날 수 */
function lineDone(l){
  const {a,z}=lineSpan(l),s=viewScope();
  const lo=Math.max(a,s.i0), hi=Math.min(z,s.i1,ELAPSED-1);
  return Math.max(0,hi-lo+1);
}
/* 라인 하나의 목표 페이스 수치 */
function paceDue(l,k){
  const g=goalIn(l,k);if(!g)return 0;
  return g*lineDone(l)/lineSpan(l).n;
}
/* 라인 묶음의 목표 페이스 비율 — 라인별 경과 비율을 예산으로 가중 평균.
   아직 시작일이 오지 않은 라인은 lineDone 이 0 이라 페이스도 0 이 된다. */
const paceRatioOf=ls=>{
  let w=0,d=0;
  (ls||[]).forEach(l=>{
    const wt=(+lineGross(l)||0)||1;
    w+=wt;d+=wt*lineDone(l)/lineSpan(l).n;});
  return w?d/w:0;
};
/* 화면 전체의 목표 페이스 비율 */
const paceRatio=()=>paceRatioOf(activeLines());
function factFilter(extra){
  const s=viewScope();
  const A=areaLidSet();
  return FACTS.filter(f=>f.d>=s.i0&&f.d<=s.i1&&(!A||A.has(f.lid))
    &&['segment','media','line'].every(k=>FILTER[k]==='all'||f[k]===FILTER[k])&&(!extra||extra(f)));
}
/* 실적 팩트 — 달력으로 고른 구간만. 대시보드의 집행 수치·금액은 모두 이걸 쓴다 */
function paceFacts(){
  const s=viewScope();
  const A=areaLidSet();
  return FACTS.filter(f=>f.d>=s.i0&&f.d<=s.i1&&(!A||A.has(f.lid))
    &&['segment','media','line'].every(k=>FILTER[k]==='all'||f[k]===FILTER[k]));
}
const isClient=()=>document.body.dataset.role==='client';
/* 이 화면에서 바꾼 보기 설정을 문서에 저장할 수 있는가 (v71) —
   광고주 · 조회 권한 · 공유 코드로 들어온 화면은 저장하지 않으므로 "저장 대기" 도 띄우지 않는다 */
function canSaveView(){
  if(isClient())return false;
  try{if(CLOUD.on&&(CLOUD.shareView||CLOUD.role==='viewer'))return false;}catch(e){}
  return true;}
/* 집행 실적 합계 — 달력으로 고른 구간만 더한다 */
const paceSum=arr=>{const s=viewScope();return sum((arr||[]).slice(s.i0,Math.min(s.i1+1,ELAPSED)));};
const kpiAch=l=>{const k=kpiOf(l);return paceSum(l.daily[k])/goalIn(l,k);};

/* 이 브라우저에 저장해 둔 사용자 열을 먼저 꽂아 둔다 (v57).
   ⚠ 아래 파일들이 열 목록(FIELDS · METRICS)으로 화면 카탈로그를 만들기 때문에
   반드시 그 전에, 즉 이 파일 맨 끝에서 해야 한다.
   로그인 계정·캠페인 문서에서 온 목록은 나중에 regUserCols 로 다시 꽂는다. */
try{regUserCols(loadUserCols());}catch(e){}

