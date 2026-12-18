// 테스트 현황판 화면. 모든 데이터는 서버(/api)에서 받고, 로그인한 팀원만 볼 수 있다.
import { closedTestProgress, todayStr, trackOrder as TRACK_ORDER, currentStage, summarizeTracks, inProduction } from './progress.js';

const $root = document.getElementById('app');

const S = {
  config: null,
  me: null,
  credential: null, // 구글 로그인 정보(초대 코드 넣을 때 다시 보낸다)
  devEmail: '', // 내 컴퓨터 시험용
  pendingEmail: '',
  apps: null,
  detail: null,
  detailError: '', // 앱 상세를 열지 못한 까닭(권한 없음 등)
  push: null, // 이 기기의 알림 상태(알림 화면에서 불러온다)
  team: null,
  devices: null, // 테트라이더스 관리자앱 기기 목록(관리자 팀 화면)
  appFile: null, // 앱 설치 파일 정보(/dl/version.json)
  playApps: null,
  newInvite: null,
  revenue: null, // 지금 보는 앱의 수입
  revMonth: '',
  income: null, // 홈 '수입' 칸(볼 수 있는 앱 전체)
  incomeMonth: '',
  expenses: null, // 홈 '지출' 칸(팀 지출 장부)
  expenseForm: null, // 지출 적기·고치기 화면: null | { id? }
  flash: null,
  busy: false,
};

// ───────── 작은 도구 ─────────
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function fmtDate(s) {
  if (!s) return '';
  const [y, m, d] = s.split('-').map(Number);
  const thisYear = new Date().getFullYear();
  return y === thisYear ? `${m}월 ${d}일` : `${y}년 ${m}월 ${d}일`;
}

function fmtTime(iso) {
  if (!iso) return '';
  const t = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${fmtDate(todayStr(t))} ${p(t.getHours())}:${p(t.getMinutes())}`;
}

function money(n, cur) {
  const v = Number(n || 0);
  try {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: cur, maximumFractionDigits: ['KRW', 'JPY'].includes(cur) ? 0 : 2 }).format(v);
  } catch {
    return `${v.toLocaleString('ko-KR')} ${cur}`;
  }
}
const monthLabel = (ym) => {
  if (!ym) return '';
  const [y, m] = ym.split('-').map(Number);
  return y === new Date().getFullYear() ? `${m}월` : `${y}년 ${m}월`;
};

const pct = (x, digits = 2) => (x == null || Number.isNaN(x) ? '–' : `${(x * 100).toFixed(digits)}%`);

const TRACK_LABEL = { production: '프로덕션', beta: '공개 테스트', alpha: '비공개 테스트', internal: '내부 테스트' };
const trackLabel = (t) => TRACK_LABEL[t] || `비공개 테스트 · ${t}`;

const STATUS = {
  completed: ['출시됨', 'ok'],
  inProgress: ['단계적 출시 중', 'info'],
  halted: ['중지됨', 'bad'],
  draft: ['초안', 'muted'],
};
function statusChip(status, fraction) {
  const [label, tone] = STATUS[status] || [status || '알 수 없음', 'muted'];
  const f = status === 'inProgress' && fraction != null ? ` ${Math.round(fraction * 100)}%` : '';
  return `<span class="chip ${tone}">${esc(label + f)}</span>`;
}

// 사용자 인식 기준 '나쁜 동작' 기준선(Android vitals)
const CRASH_LIMIT = 0.0109;
const ANR_LIMIT = 0.0047;

function setFlash(text, tone = 'info') {
  S.flash = { text, tone };
  clearTimeout(setFlash.t);
  setFlash.t = setTimeout(() => {
    S.flash = null;
    render();
  }, 6000);
}

/** 브라우저 confirm() 대신 앱 안에 그리는 확인 창(체험판·앱 안 웹뷰에서도 동작) */
function ask(text, okLabel = '확인') {
  return new Promise((resolve) => {
    const back = document.createElement('div');
    back.className = 'modal';
    back.innerHTML = `<div class="modal-box" role="alertdialog" aria-modal="true" aria-labelledby="ask-text">
      <p id="ask-text">${esc(text)}</p>
      <div class="row end"><button class="btn" data-a="no">취소</button><button class="btn primary" data-a="yes">${esc(okLabel)}</button></div>
    </div>`;
    const done = (ok) => {
      back.remove();
      document.removeEventListener('keydown', onKey);
      resolve(ok);
    };
    const onKey = (e) => e.key === 'Escape' && done(false);
    back.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a) done(a === 'yes');
      else if (e.target === back) done(false);
    });
    document.addEventListener('keydown', onKey);
    document.body.append(back);
    back.querySelector('[data-a="yes"]').focus();
  });
}

// ───────── 테트라이더스 관리자앱 안에서 열렸을 때 ─────────
// 앱이 우리 주소의 화면에만 PTTNative 를 넣어 준다. 서버 요청마다 앱이 폰 보안 칩의 기기 열쇠로 서명하고(쿠키 없음),
// 잠김·승인 대기·폰 상태 문제 같은 답이 오면 앱이 자기 화면(비밀번호 등)으로 넘어간다.
const NATIVE = window.PTTNative || null;
const inApp = !!NATIVE;
const nativeWait = new Map();
let nativeSeq = 0;
const toNative = (m) => NATIVE?.postMessage(JSON.stringify(m));
if (NATIVE) {
  NATIVE.onmessage = (ev) => {
    let m;
    try {
      m = JSON.parse(ev.data);
    } catch {
      return;
    }
    if (m.type === 'sig' && nativeWait.has(m.id)) {
      nativeWait.get(m.id)(m);
      nativeWait.delete(m.id);
      return;
    }
    // 앱이 로그인·등록을 하며 알려 주는 것
    if (m.type === 'busy') S.busy = !!m.on;
    if (m.type === 'flash') {
      S.busy = false;
      setFlash(m.text || '', m.tone || 'bad');
    }
    if (m.type === 'invite') {
      S.busy = false;
      S.pendingEmail = m.email || '';
      if (m.text) setFlash(m.text, 'bad');
    }
    render();
  };
  document.documentElement.classList.add('in-app');
  // 자료를 복사·잘라 내기·끌어 옮기기로 빼 가지 못하게 한다(입력 칸 안은 그대로)
  const typing = (e) => e.target.closest?.('input, textarea, select');
  for (const kind of ['copy', 'cut', 'dragstart', 'contextmenu']) document.addEventListener(kind, (e) => typing(e) || e.preventDefault());
}
// 이 답이 오면 앱이 화면을 넘겨받는다
const APP_STOP = new Set(['LOCKED', 'PIN_NEEDED', 'PIN_LOCKED', 'DEVICE_PENDING', 'DEVICE_REVOKED', 'DEVICE_GONE', 'DEVICE_SIG', 'DEVICE_TIME', 'ENV']);

async function nativeHeaders(method, pathQuery, bodyText) {
  const id = ++nativeSeq;
  const m = await new Promise((resolve, reject) => {
    nativeWait.set(id, resolve);
    setTimeout(() => nativeWait.delete(id) && reject(new Error('앱이 응답하지 않습니다. 앱을 닫았다가 다시 열어 주십시오.')), 10000);
    toNative({ type: 'sign', id, method, path: pathQuery, body: bodyText }); // 본문 해시는 앱이 계산한다
  });
  if (m.flash) setFlash(m.flash, 'bad');
  if (m.code === 'NO_DEVICE') return {}; // 아직 등록 전인 폰: 서명 없이 보낸다(로그인 화면만 보인다)
  if (m.error) throw new Error(m.error);
  return m.headers;
}

// ───────── 서버 부르기 ─────────
async function api(path, { method = 'GET', body } = {}) {
  const text = body ? JSON.stringify(body) : undefined;
  const headers = body ? { 'Content-Type': 'application/json' } : {};
  if (inApp) {
    const u = new URL(`/api${path}`, location.origin); // 서버가 보는 모양 그대로 서명한다
    Object.assign(headers, await nativeHeaders(method, u.pathname + u.search, text || ''));
  }
  const res = await fetch(`/api${path}`, { method, headers, body: text, credentials: inApp ? 'omit' : 'same-origin' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `요청이 실패했습니다 (${res.status}).`);
    err.status = res.status;
    err.data = data;
    if (res.status === 401 && data.code === 'LOGIN') {
      S.me = null;
    }
    if (inApp && APP_STOP.has(data.code)) toNative({ type: 'stop', code: data.code, error: data.error || '' });
    throw err;
  }
  return data;
}

async function run(fn) {
  if (S.busy) return;
  S.busy = true;
  render();
  try {
    await fn();
  } catch (e) {
    setFlash(e.message, 'bad');
  } finally {
    S.busy = false;
    render();
  }
}

// ───────── 길 ─────────
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  // 없는 탭(예전 테스터 탭 등)과 볼 수 없는 탭(수입 보기가 꺼진 사람의 수입 탭)은 요약으로
  if (parts[0] === 'app' && parts[1]) return { name: 'app', pkg: parts[1], tab: visibleTabs(parts[1]).some(([id]) => id === parts[2]) ? parts[2] : 'summary' };
  if (parts[0] === 'team') return { name: 'team' };
  // 홈의 '수입'·'지출' 칸은 수입 보기가 켜진 사람만(아니면 앱 목록으로)
  if ((parts[0] === 'income' || parts[0] === 'spend') && S.me?.canViewRevenue) return { name: parts[0] };
  if (parts[0] === 'me') return { name: 'me' };
  if (parts[0] === 'settings') return { name: 'settings' };
  if (parts[0] === 'alerts') return { name: 'alerts' };
  return { name: 'home' };
}
let lastRoute = null;

async function loadRoute() {
  if (!S.me) return render();
  const r = route();
  const prev = lastRoute;
  lastRoute = r;
  try {
    if (r.name === 'home') {
      // 전에 받아 둔 목록으로 바로 그리고(처음이면 '불러오는 중'), 새 목록은 뒤에서 받아 바뀌었을 때만 다시 그린다
      render();
      const apps = (await api('/apps')).apps;
      const same = JSON.stringify(apps) === JSON.stringify(S.apps);
      S.apps = apps;
      if (same) return;
    }
    // 다른 앱이거나 다른 화면에서 들어왔을 때만 새로 받는다(탭만 바꿀 때는 그대로)
    if (r.name === 'app' && (prev?.name !== 'app' || S.detail?.app.packageName !== r.pkg)) {
      S.detail = null;
      S.detailError = '';
      render();
      try {
        S.detail = await api(`/apps/${encodeURIComponent(r.pkg)}`);
      } catch (e) {
        // 권한이 없거나 없는 앱이면 '불러오는 중'에 머물지 않고 까닭을 보여 준다
        if (e.status === 403 || e.status === 404) {
          S.detailError = e.message;
          lastRoute = null;
          return render();
        }
        throw e;
      }
      S.revenue = null;
      S.revMonth = '';
    }
    if (r.name === 'app') prefetchRevenue(r.pkg); // 기다리지 않는다: 수입 탭은 받는 동안 '불러오는 중'
    if (r.name === 'team' && S.me.role === 'owner') {
      [S.team, S.devices, S.appFile] = await Promise.all([api('/team'), api('/devices'), latestAppFile()]);
    }
    // 받아 둔 것이 있으면 먼저 그리고 새로 받는다
    if (r.name === 'income') {
      render();
      S.income = await api(`/income${S.incomeMonth ? `?month=${encodeURIComponent(S.incomeMonth)}` : ''}`);
      S.incomeMonth = S.income.month;
    }
    if (r.name === 'spend') {
      render();
      S.expenses = await api('/expenses');
    }
    if (r.name === 'alerts') {
      render();
      await loadPush();
    }
  } catch (e) {
    setFlash(e.message, 'bad');
  }
  render();
}

// 앱 화면에 들어오면 수입 자료를 뒤에서 미리 받아 둔다(수입 탭으로 넘어갈 때 기다리지 않게)
let revenueJob = null;
function prefetchRevenue(pkg) {
  if (!canSeeRevenue(pkg) || S.revenue || revenueJob?.pkg === pkg) return;
  const job = { pkg };
  revenueJob = job;
  const q = S.revMonth ? `?month=${encodeURIComponent(S.revMonth)}` : '';
  const onRevenueTab = () => route().name === 'app' && route().tab === 'revenue';
  api(`/apps/${encodeURIComponent(pkg)}/revenue${q}`)
    .then((rv) => {
      if (revenueJob !== job || S.detail?.app.packageName !== pkg) return; // 그사이 다른 앱으로 갔으면 버린다
      S.revenue = rv;
      S.revMonth = rv.month;
      if (onRevenueTab()) render();
    })
    .catch((e) => {
      if (revenueJob === job && onRevenueTab()) {
        setFlash(e.message, 'bad');
        render();
      }
    })
    .finally(() => {
      if (revenueJob === job) revenueJob = null;
    });
}

async function loadRevenue(pkg) {
  const q = S.revMonth ? `?month=${encodeURIComponent(S.revMonth)}` : '';
  S.revenue = await api(`/apps/${encodeURIComponent(pkg)}/revenue${q}`);
  S.revMonth = S.revenue.month;
}

// ───────── 구글 로그인 ─────────
function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onload = resolve;
    s.onerror = () => reject(new Error('구글 로그인을 불러오지 못했습니다. 인터넷 연결을 확인해 주십시오.'));
    document.head.append(s);
  });
}

async function mountGoogleButton() {
  const el = document.getElementById('gbtn');
  if (!el || !S.config?.clientId) return;
  try {
    await loadGis();
    window.google.accounts.id.initialize({ client_id: S.config.clientId, callback: (r) => signIn({ credential: r.credential }), ux_mode: 'popup' });
    window.google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', locale: 'ko', width: 260 });
  } catch (e) {
    el.textContent = e.message;
  }
}

function signIn(who) {
  S.credential = who.credential || null;
  S.devEmail = who.devEmail || '';
  return run(async () => {
    try {
      const r = await api('/session', { method: 'POST', body: who });
      S.me = r.me;
      S.pendingEmail = '';
      await loadRoute();
    } catch (e) {
      if (e.data?.code === 'NEED_INVITE') {
        S.pendingEmail = e.data.email;
        return;
      }
      throw e;
    }
  });
}

// ───────── 화면 조각 ─────────
// 해·달 스위치(오른쪽 위). 달 쪽이면 어두운 화면.
function themeToggle() {
  const dark = document.documentElement.dataset.theme !== 'light';
  return `<button type="button" class="theme-toggle" role="switch" aria-checked="${dark}" aria-label="어두운 화면" title="밝은 화면 · 어두운 화면 바꾸기" data-act="theme">
    <svg class="tt-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <svg class="tt-moon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>
  </button>`;
}

// 위 띠. 팀·내 계정·해달 스위치는 홈의 '설정' 칸으로 옮겼고, 홈 띠에는 로고만 화면 폭에 맞게 크게 둔다
function header(title, { back } = {}) {
  return back
    ? `<header class="top"><a class="icon-btn" href="${back}" aria-label="뒤로">‹</a><h1>${esc(title)}</h1></header>`
    : `<header class="top home-top"><h1 class="brand-title"><span class="brand" aria-hidden="true"></span><span class="sr-only">${esc(title)}</span></h1></header>`;
}

function flashBar() {
  if (!S.flash) return '';
  return `<div class="flash ${S.flash.tone}" role="status">${esc(S.flash.text)}</div>`;
}

function progressCard(rule, testers, { compact = false } = {}) {
  const p = closedTestProgress(testers, rule);
  const testerPct = Math.min(100, (p.count / p.required) * 100);
  const dayPct = Math.min(100, (p.daysDone / p.days) * 100);
  let headline;
  if (p.ready) headline = `<b class="ok-text">조건 채움</b> · ${fmtDate(p.eligibleDate)}부터 프로덕션 신청 가능`;
  else if (p.need > 0) headline = `테스터 <b>${p.need}명</b> 더 필요`;
  else headline = `<b>${p.daysLeft}일</b> 남음 · ${fmtDate(p.eligibleDate)} 완료 예상`;
  if (compact) {
    return `<div class="mini-progress">
      <div class="bar"><i style="width:${p.need > 0 ? testerPct : dayPct}%"></i></div>
      <span>${headline}</span>
    </div>`;
  }
  return `
  <section class="card">
    <h2>프로덕션 신청 조건 <small>테스터 ${p.required}명 · ${p.days}일 연속</small></h2>
    <p class="headline">${headline}</p>
    <div class="meter"><span>참여 중인 테스터</span><b>${p.count} / ${p.required}명</b></div>
    <div class="bar"><i style="width:${testerPct}%"></i></div>
    <div class="meter"><span>${p.since ? `${fmtDate(p.since)}부터` : '인원이 차면 세기 시작'}</span><b>${p.daysDone} / ${p.days}일</b></div>
    <div class="bar"><i style="width:${dayPct}%"></i></div>
    <p class="hint">Play Console 대시보드 숫자에 맞춘 참여 날짜로 계산한 예상입니다. 공식 값은 Play Console 대시보드에서 확인하세요.</p>
  </section>`;
}

/** 프로덕션에 나간 앱은 테스터 조건 대신 지금 단계를 보여 준다 */
function liveCard(stage) {
  return `
  <section class="card">
    <h2>지금 단계</h2>
    <p class="headline">프로덕션 <b>${esc(stage.name)}</b> ${statusChip(stage.status, stage.userFraction)}</p>
  </section>`;
}

function playError(cache, kind) {
  const c = cache?.[kind];
  if (!c?.error) return '';
  return `<div class="flash bad small">가져오지 못했습니다: ${esc(c.error)}${c.data ? ' (전에 받은 값을 보여 줍니다)' : ''}</div>`;
}

function chart(rows, key, sub, limit, label) {
  if (!rows?.length) return `<p class="empty">${esc(label)} 데이터가 아직 없습니다. 사용자가 적으면 Google 이 값을 보여 주지 않기도 합니다.</p>`;
  const W = 320;
  const H = 120;
  const pad = 6;
  const vals = rows.flatMap((r) => [r[key], r[sub]]).filter((v) => v != null);
  const max = Math.max(limit * 1.3, ...vals) || 0.01;
  const x = (i) => pad + (i * (W - pad * 2)) / Math.max(1, rows.length - 1);
  const y = (v) => H - pad - (v / max) * (H - pad * 2);
  const line = (k) =>
    rows
      .map((r, i) => (r[k] == null ? null : `${x(i).toFixed(1)},${y(r[k]).toFixed(1)}`))
      .filter(Boolean)
      .join(' ');
  const last = rows[rows.length - 1];
  const bad = (last[sub] ?? 0) > limit;
  return `
  <figure class="chart">
    <figcaption>
      <span>${esc(label)}</span>
      <b class="${bad ? 'bad-text' : 'ok-text'}">${pct(last[sub])}</b>
    </figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)} 최근 ${rows.length}일">
      <line x1="${pad}" x2="${W - pad}" y1="${y(limit)}" y2="${y(limit)}" class="limit"/>
      <polyline points="${line(key)}" class="series2"/>
      <polyline points="${line(sub)}" class="series1"/>
    </svg>
    <div class="axis"><span>${fmtDate(rows[0].date)}</span><span>${fmtDate(last.date)}</span></div>
    <div class="legend"><span class="k1">사용자 인식</span><span class="k2">전체</span><span class="k3">나쁜 동작 기준 ${pct(limit)}</span></div>
  </figure>`;
}

// 홈 카드의 수입 줄. 기록이 없어도 '매출 – · 실수령 –'으로 늘 보인다(수입을 볼 수 있는 사람에게만 rv 가 온다)
// 카드의 앱 아이콘. 없거나 못 불러오면 이름 첫 글자
function appIcon(a) {
  const letter = esc([...(a.displayName || a.packageName)][0] || '?');
  return a.iconUrl
    ? `<span class="app-icon"><img src="${esc(a.iconUrl)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer" data-letter="${letter}" onerror="this.parentNode.textContent=this.dataset.letter"></span>`
    : `<span class="app-icon" aria-hidden="true">${letter}</span>`;
}

function revenueLine(rv) {
  if (!rv) return '';
  const parts = [];
  if (rv.sales.length) {
    const top = rv.sales[0];
    parts.push(`<span>${monthLabel(rv.salesMonth)} 매출 <b>${money(top.net, top.currency)}</b>${rv.sales.length > 1 ? ` <small class="muted">외 ${rv.sales.length - 1}개 통화</small>` : ''}</span>`);
  } else parts.push('<span>매출 <b>–</b></span>');
  if (rv.earnings.length) {
    const top = rv.earnings[0];
    parts.push(`<span>${monthLabel(rv.earningsMonth)} 실수령 <b>${money(top.net, top.currency)}</b></span>`);
  } else parts.push('<span>실수령 <b>–</b></span>');
  if (rv.admob?.length) {
    const top = rv.admob[0];
    parts.push(`<span>${monthLabel(rv.admobMonth)} 광고 <b>${money(top.earnings, top.currency)}</b></span>`);
  } else if (rv.admobApp) parts.push('<span>광고 <b>–</b></span>');
  return `<div class="stats revenue-line">${parts.join('')}</div>`;
}

function stars(n) {
  return `<span class="stars" aria-label="별 ${n}개">${'★'.repeat(n)}${'☆'.repeat(Math.max(0, 5 - n))}</span>`;
}

// ───────── 화면 ─────────
function viewLoading() {
  return '<div class="center"><div class="spinner" aria-label="불러오는 중"></div></div>';
}

function viewNotReady() {
  return `<div class="center narrow login">
    <h1 class="brand-title"><span class="brand big" aria-hidden="true"></span><span class="sr-only">테스트 현황판</span></h1>
    <p>서버 설정이 아직 끝나지 않았습니다. EMAIL 과 GOOGLE_CLIENT_ID 를 넣어야 합니다.</p>
  </div>`;
}

// 구글 로그인 단추 모양(앱 안에서 씀). 구글 'G' 표시는 구글 로그인 단추 안내에 맞춘 것
const G_MARK =
  '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

function viewLogin() {
  if (inApp) {
    return `<div class="login-stage">
    <h1 class="sr-only">테스트 현황판</h1>
    <span class="ll ll-icon" aria-hidden="true"></span>
    <span class="ll ll-word" aria-hidden="true"></span>
    <img class="ll ll-photo" src="/img/login-moto.webp" alt="" width="1279" height="768" decoding="async">
    <div class="ll ll-gbtn"><button type="button" class="gsi-like" data-act="app-login" ${S.busy ? 'disabled' : ''}>${G_MARK}<span>${S.busy ? '로그인하는 중…' : 'Google 계정으로 로그인'}</span></button></div>
    <div class="ll ll-below">${flashBar()}</div>
  </div>`;
  }
  const dev = S.config?.devLogin
    ? `<div class="dev">
        <p class="hint">시험용 로그인입니다. 배포한 서버에서는 보이지 않습니다.</p>
        ${S.config.devOwner ? `<button class="btn primary wide" data-act="dev-owner">관리자(${esc(S.config.devOwner)})로 들어가기</button>` : ''}
        <form data-form="dev-login">
          <p class="hint">다른 이메일로 들어가면 초대받은 개발자처럼 초대 코드를 넣는 화면이 나옵니다.</p>
          <input name="email" type="email" placeholder="dev@example.com" required>
          <button class="btn">이 이메일로 들어가기</button>
        </form>
      </div>`
    : '';
  // 배치는 styles.css 의 '로그인 첫 화면' (사장님이 편집기에서 정한 값)
  return `<div class="login-stage">
    <h1 class="sr-only">테스트 현황판</h1>
    <span class="ll ll-icon" aria-hidden="true"></span>
    <span class="ll ll-word" aria-hidden="true"></span>
    <img class="ll ll-photo" src="/img/login-moto.webp" alt="" width="1279" height="768" decoding="async">
    <div id="gbtn" class="ll ll-gbtn"></div>
    <div class="ll ll-below">${flashBar()}${dev}</div>
  </div>`;
}

function viewJoin() {
  return `<div class="center narrow">
    <span class="logo big" aria-hidden="true"></span>
    <h1>초대 코드 넣기</h1>
    <p><b>${esc(S.pendingEmail)}</b> 계정은 아직 팀에 없습니다.<br>관리자에게 받은 초대 코드를 넣어 주십시오.</p>
    ${flashBar()}
    <form data-form="join" class="join">
      <input name="code" class="code-input" placeholder="ABCD-EFGH" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" maxlength="12" required>
      <button class="btn primary" ${S.busy ? 'disabled' : ''}>들어가기</button>
    </form>
    <button class="link" data-act="other-account">다른 계정으로 로그인</button>
  </div>`;
}

function viewHome() {
  const owner = S.me.role === 'owner';
  const apps = S.apps;
  let list;
  if (!apps) list = viewLoading();
  else if (!apps.length)
    list = `<p class="empty">${owner ? '앱을 등록하세요.' : '아직 볼 수 있는 앱이 없습니다.'}</p>`;
  else
    list = apps
      .map((a) => {
        const s = a.summary;
        // 카드에는 앱이 지금 있는 단계 한 줄만. 프로덕션에 나간 앱은 비공개 테스트 진행 막대도 뺀다.
        const stage = currentStage(s.tracks);
        const tracks = stage ? `<li><span>${esc(trackLabel(stage.track))}</span> <b>${esc(stage.name)}</b> ${statusChip(stage.status, stage.userFraction)}</li>` : '';
        return `<a class="card app-card" href="#/app/${encodeURIComponent(a.packageName)}/summary">
          <div class="app-title">${appIcon(a)}<div><h2>${esc(a.displayName)}${ratingChip(a.contentRating)}</h2><small>${esc(a.packageName)}</small></div></div>
          ${inProduction(stage) ? '' : progressCard(a.rule, a.testers, { compact: true })}
          ${tracks ? `<ul class="track-mini">${tracks}</ul>` : ''}
          <div class="stats">
            <span>크래시 <b class="${s.crashRate > CRASH_LIMIT ? 'bad-text' : ''}">${pct(s.crashRate)}</b></span>
            <span>ANR <b class="${s.anrRate > ANR_LIMIT ? 'bad-text' : ''}">${pct(s.anrRate)}</b></span>
            <span>리뷰 <b>${s.reviewCount}</b></span>
          </div>
          ${revenueLine(a.revenue)}
          <small class="muted">${s.fetchedAt ? `${fmtTime(s.fetchedAt)} 기준` : '새로 가져오기를 눌러 주십시오'}${s.hasError ? ' · <span class="bad-text">가져오기 오류</span>' : ''}</small>
        </a>`;
      })
      .join('');

  const add = owner
    ? `<section class="card">
        <h2>앱 등록</h2>
        <button class="btn" data-act="load-play-apps" ${S.busy ? 'disabled' : ''}>Play Console 에서 앱 목록 불러오기</button>
        ${
          S.playApps
            ? `<ul class="pick">${
                S.playApps
                  .filter((p) => !(apps || []).some((a) => a.packageName === p.packageName))
                  .map(
                    (p) => `<li><span><b>${esc(p.displayName)}</b><small>${esc(p.packageName)}</small></span>
                      <button class="btn small" data-act="add-app" data-pkg="${esc(p.packageName)}" data-name="${esc(p.displayName)}">등록</button></li>`,
                  )
                  .join('') || '<li class="muted">더 등록할 앱이 없습니다.</li>'
              }</ul>`
            : ''
        }
      </section>`
    : '';

  return `${homeTop('home')}${flashBar()}<main class="wrap">${list}${add}</main>`;
}

// ───────── 홈 위 '앱 | 수입 | 지출 | 설정' 전환 ─────────
const HOME_SEG = [
  ['home', '#/', '앱'],
  ['income', '#/income', '수입'],
  ['spend', '#/spend', '지출'],
  ['settings', '#/settings', '설정'],
];
/** 수입·지출 칸은 수입 보기가 켜진 사람에게만. 꺼진 팀원은 '앱 | 설정' 두 칸 */
const homeSegs = () => (S.me?.canViewRevenue ? HOME_SEG : HOME_SEG.filter(([id]) => id === 'home' || id === 'settings'));
/** 홈 위 띠(로고)와 전환 칸을 한 덩어리로: 스크롤해도 둘이 함께 맨 위에 붙어 있다 */
function homeTop(here) {
  return `<div class="head-stack">${header('테스트 현황판')}${homeSeg(here)}</div>`;
}
function homeSeg(here) {
  if (!homeSegs().length) return '';
  return `<nav class="seg">${homeSegs()
    .map(([id, to, label]) => `<a href="${to}" class="${id === here ? 'on' : ''}"${id === here ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('')}</nav>`;
}

const INCOME_LABEL = { inapp: '인앱 결제', subscription: '구독', paidapp: '유료 앱 판매', ads: '광고 (애드몹 예상)' };
const moneyList = (totals) => totals.map((t) => money(t.amount, t.currency)).join(' · ');

function viewIncome() {
  const v = S.income;
  const top = `${homeTop('income')}${flashBar()}`;
  if (!v) return `${top}${viewLoading()}`;
  const picker =
    v.months.length > 1
      ? `<select data-change="income-month" aria-label="달 고르기">${v.months.map((m) => `<option value="${m}" ${m === v.month ? 'selected' : ''}>${monthLabel(m)}</option>`).join('')}</select>`
      : '';
  const lines = (apps, unit) =>
    `<ul class="share">${apps
      .map((a) => `<li><span>${esc(a.name)}</span><b>${money(a.amount, a.currency)}${a.count != null && unit ? ` <small class="muted">${a.count}${unit}</small>` : ''}</b></li>`)
      .join('')}</ul>`;
  const total = v.totals.length
    ? `${v.totals.map((t) => `<p class="money-big">${money(t.amount, t.currency)}</p>`).join('')}
       <p class="hint">인앱 결제와 광고 수입 합계</p>`
    : '<p class="empty">이 달의 수입 기록이 아직 없습니다.</p>';
  const items = v.items.length
    ? v.items
        .map(
          (i) => `<div class="income-item">
            <div class="month-head"><b>${esc(INCOME_LABEL[i.key] || i.key)}</b><b>${moneyList(i.totals)}</b></div>
            ${lines(i.apps, i.key === 'ads' ? '' : '건')}
          </div>`,
        )
        .join('')
    : '<p class="empty">항목별로 나눌 수입이 아직 없습니다.</p>';
  const earn = v.earnings.month
    ? `<section class="card">
        <h2>${monthLabel(v.earnings.month)} 실수령 <small>구글 수수료·세금 뺀 정산</small></h2>
        <div class="month-head"><span class="muted">합계</span><b>${moneyList(v.earnings.totals)}</b></div>
        ${lines(v.earnings.apps)}
      </section>`
    : '';
  const st = v.status || {};
  return `${top}<main class="wrap">
    <section class="card">
      <div class="month-head"><h2>${v.month ? `${monthLabel(v.month)} 전체 수입` : '전체 수입'}</h2>${picker}</div>
      ${total}
    </section>
    <section class="card"><h2>항목별</h2>${items}</section>
    ${earn}
    <p class="hint">${st.syncedAt ? `재무 보고서 ${fmtTime(st.syncedAt)}에 확인 · ` : ''}앱마다 자세한 수입은 앱 화면의 '수입' 탭에서 볼 수 있습니다.</p>
  </main>`;
}

const won = (n) => `${Math.round(n).toLocaleString('ko-KR')}원`;
const PAY_METHODS = ['현금', '신용카드', '계좌이체'];
const itemsText = (items) => items.map((x) => (x.amount == null ? esc(x.name) : `${esc(x.name)} ${won(x.amount)}`)).join(' · ');
const pricedSum = (items) => {
  const priced = items.filter((x) => String(x.amount ?? '').trim() !== '');
  return priced.length ? priced.reduce((sum, x) => sum + (Number(x.amount) || 0), 0) : null;
};

/** 적던 내용(화면을 다시 그려도 남게 S.expenseForm.draft 에 둔다) */
function expenseDraft(v) {
  const f = S.expenseForm;
  if (f.draft) return f.draft;
  const e = f.id ? v.entries.find((x) => x.id === f.id) : null;
  return {
    date: e ? e.date : todayStr(),
    title: e ? e.title : '',
    items: e?.items.length ? e.items.map((x) => ({ name: x.name, amount: x.amount == null ? '' : String(x.amount) })) : [{ name: '', amount: '' }],
    amount: e ? String(e.amount) : '',
    method: e ? e.method : '',
    apps: e ? e.apps : [],
  };
}
function readExpenseForm(form) {
  const fd = new FormData(form);
  const amounts = fd.getAll('itemAmount');
  return {
    date: fd.get('date') || '',
    title: fd.get('title') || '',
    items: fd.getAll('itemName').map((name, i) => ({ name, amount: amounts[i] ?? '' })),
    amount: fd.get('amount') || '',
    method: fd.get('method') ?? '',
    apps: fd.getAll('apps'),
  };
}

function expenseFormCard(v) {
  const f = S.expenseForm;
  const e = f.id ? v.entries.find((x) => x.id === f.id) : null;
  const d = expenseDraft(v);
  const sum = pricedSum(d.items);
  const picked = new Set(d.apps);
  const methods = [...PAY_METHODS, ...(d.method && !PAY_METHODS.includes(d.method) ? [d.method] : [])];
  const rows = d.items
    .map(
      (x, i) => `<div class="item-row">
        <input name="itemName" value="${esc(x.name)}" placeholder="예: 민원수수료" maxlength="100" aria-label="내역 ${i + 1}">
        <input name="itemAmount" type="number" inputmode="numeric" min="0" step="1" value="${esc(x.amount)}" placeholder="금액" aria-label="내역 ${i + 1} 금액">
        <button type="button" class="btn small ghost" data-act="item-del" data-i="${i}" aria-label="내역 ${i + 1} 줄 지우기">✕</button>
      </div>`,
    )
    .join('');
  return `<form data-form="expense" ${e ? `data-id="${e.id}"` : ''} class="expense-form">
    <label class="fld"><span>날짜</span><input type="date" name="date" value="${esc(d.date)}" required></label>
    <label class="fld"><span>항목</span><input name="title" value="${esc(d.title)}" placeholder="예: 비공개 테스트 비용" maxlength="60" required></label>
    <fieldset class="app-pick"><legend>내역 (선택)</legend>
      <div class="item-rows">${rows}</div>
      <button type="button" class="btn small" data-act="item-add">+ 줄 추가</button>
    </fieldset>
    <label class="fld"><span>금액(원)</span><input name="amount" type="number" inputmode="numeric" min="0" step="1" value="${esc(sum ?? d.amount)}" placeholder="예: 50000" required ${sum != null ? 'readonly' : ''}></label>
    <fieldset class="app-pick"><legend>결제 수단</legend>
      <div class="picks">${methods
        .map((m) => `<label><input type="checkbox" name="method" value="${esc(m)}" ${d.method === m ? 'checked' : ''}><span>${esc(m)}</span></label>`)
        .join('')}</div>
    </fieldset>
    <fieldset class="app-pick"><legend>앱 선택</legend>
      <div class="app-checks">${v.apps
        .map((a) => `<label class="switch"><input type="checkbox" name="apps" value="${esc(a.pkg)}" ${picked.has(a.pkg) ? 'checked' : ''}> ${esc(a.name)}</label>`)
        .join('')}</div>
    </fieldset>
    <div class="row end">
      ${e ? `<button type="button" class="btn ghost bad-text" data-act="expense-del" data-id="${e.id}" data-title="${esc(e.title)}" data-amount="${won(e.amount)}">삭제</button>` : ''}
      <button type="button" class="btn" data-act="expense-cancel">취소</button>
      <button class="btn primary" ${S.busy ? 'disabled' : ''}>${e ? '고친 내용 저장' : '지출 적기'}</button>
    </div>
  </form>`;
}

function viewSpend() {
  const v = S.expenses;
  const top = `${homeTop('spend')}${flashBar()}`;
  if (!v) return `${top}${viewLoading()}`;
  const owner = S.me.role === 'owner';
  const s = v.summary;
  const name = (pkg) => v.apps.find((a) => a.pkg === pkg)?.name || s.byApp.find((x) => x.pkg === pkg)?.name || pkg;
  const teamEntries = v.entries.filter((e) => !e.ownerOnly);
  // 팀 지출이 하나 이상 있고 모두 정산 완료일 때만 '정산 완료'(일부만 끝났으면 아무것도 안 적는다)
  const allSettled = teamEntries.length > 0 && teamEntries.every((e) => e.settled);
  const sumNote = [
    allSettled ? '정산 완료' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const share = [
    ...s.byApp.map((x) => `<li><span>${esc(x.name)}</span><b>${won(x.amount)}</b></li>`),
    ...(s.common ? [`<li><span>공통</span><b>${won(s.common)}</b></li>`] : []),
  ].join('');
  const rows = v.entries
    .map((e) => {
      const chips = e.apps.length ? e.apps.map((p) => `<span class="chip">${esc(name(p))}</span>`).join(' ') : '<span class="chip">공통</span>';
      const state = e.ownerOnly ? '' : e.settled ? `<span class="chip ok">정산 완료</span>` : '<span class="chip muted">정산 전</span>';
      const acts = owner
        ? `<span class="ex-acts">${
            e.ownerOnly ? '' : `<button class="btn small" data-act="expense-settle" data-id="${e.id}" data-on="${e.settled ? '0' : '1'}">${e.settled ? '정산 취소' : '정산 완료'}</button>`
          }<button class="btn small ghost" data-act="expense-edit" data-id="${e.id}">고치기</button><button class="btn small ghost bad-text" data-act="expense-del" data-id="${e.id}" data-title="${esc(e.title)}" data-amount="${won(e.amount)}">삭제</button></span>`
        : '';
      return `<li class="${e.settled ? 'done' : ''}">
        <b>${esc(e.title)}</b><span class="amt">${won(e.amount)}</span>
        <small>${fmtDate(e.date)}${e.method ? ` · ${esc(e.method)}` : ''} · ${chips} ${state}</small>
        ${e.items.length ? `<small class="ex-detail">${itemsText(e.items)}</small>` : ''}
        ${acts}
      </li>`;
    })
    .join('');
  return `${top}<main class="wrap">
    <section class="card">
      <h2>지출 합계 <small>정산 전</small></h2>
      <div class="big-stats two">
        <div><span>총 지출</span><b>${won(s.total)}</b></div>
        <div><span>1인당 지출금액</span><b>${won(s.perPerson)}</b></div>
      </div>
      ${sumNote ? `<p class="hint">${sumNote}</p>` : ''}
      ${owner && s.total ? `<button class="btn small" data-act="settle-all" ${S.busy ? 'disabled' : ''}>남은 지출 모두 정산 완료</button>` : ''}
    </section>
    <section class="card">
      <h2>지출 내역</h2>
      ${share ? `<ul class="share">${share}</ul>` : '<p class="empty">지출이 없습니다.</p>'}
    </section>
    <section class="card">
      <div class="month-head"><h2>지출 상세</h2>${owner && !S.expenseForm ? `<button class="btn small primary" data-act="expense-new">+ 지출 추가</button>` : ''}</div>
      ${owner && S.expenseForm ? expenseFormCard(v) : ''}
      ${rows ? `<ul class="ex">${rows}</ul>` : '<p class="empty">지출이 없습니다.</p>'}
    </section>
  </main>`;
}

/** 콘텐츠 등급 표(예: 15세 이용가). 넣지 않은 앱은 아무것도 안 그린다 */
const ratingChip = (rating) => (rating ? ` <span class="chip rating">${esc(rating)}</span>` : '');

const TABS = [
  ['summary', '요약'],
  ['tracks', '트랙'],
  ['vitals', '안정성'],
  ['reviews', '리뷰'],
  ['revenue', '수입'],
];

/** 이 앱의 수입을 볼 수 있나: 주인은 모든 앱, 팀원은 관리자가 수입까지 켠 앱만 */
const canSeeRevenue = (pkg) => S.me?.role === 'owner' || !!S.me?.revenueApps?.includes(pkg);
/** 이 사람에게 보이는 탭(수입은 그 앱의 수입을 허락받은 사람만) */
const visibleTabs = (pkg) => TABS.filter(([id]) => id !== 'revenue' || canSeeRevenue(pkg));

function viewApp(r) {
  const d = S.detail;
  if (!d && S.detailError) return `${header('볼 수 없는 앱', { back: '#/' })}<main class="wrap"><p class="empty">${esc(S.detailError)}</p></main>`;
  if (!d) return `${header('불러오는 중', { back: '#/' })}${flashBar()}${viewLoading()}`;
  const pkgEnc = encodeURIComponent(d.app.packageName);
  const fetched = ['tracks', 'reviews', 'vitals'].map((k) => d.play?.[k]?.fetchedAt).filter(Boolean).sort().pop();
  const tabs = visibleTabs(d.app.packageName).map(
    ([id, label]) => `<a href="#/app/${pkgEnc}/${id}" class="${r.tab === id ? 'on' : ''}" ${r.tab === id ? 'aria-current="page"' : ''}>${label}</a>`,
  ).join('');
  const body = { summary: tabSummary, tracks: tabTracks, vitals: tabVitals, reviews: tabReviews, revenue: tabRevenue }[r.tab] || tabSummary;
  return `${header(d.app.displayName, { back: '#/' })}
  <div class="subbar">
    <small>${esc(d.app.packageName)} · ${fetched ? `${fmtTime(fetched)} 기준` : '새로 가져오기를 눌러 주십시오'}</small>
    <button class="btn small" data-act="refresh" ${S.busy ? 'disabled' : ''}>${S.busy ? '가져오는 중…' : '새로 가져오기'}</button>
  </div>
  <nav class="tabs">${tabs}</nav>
  ${flashBar()}
  <main class="wrap">${body(d)}</main>`;
}

/** 요약 탭의 수입 칸: 가장 최근 달 매출(판매 보고서)과 가장 최근 실수령(수익 보고서) */
function summaryRevenue(d) {
  const rv = d.revenue;
  if (!rv || !S.me.canViewRevenue) return '';
  const more = (list) => (list.length > 1 ? `<small class="muted">외 ${list.length - 1}개 통화</small>` : '');
  const box = (label, list) =>
    list.length ? `<div><span>${label}</span><b>${money(list[0].net, list[0].currency)}</b>${more(list)}</div>` : `<div><span>${label}</span><b>–</b></div>`;
  const ads = (rv.admob || []).map((x) => ({ net: x.earnings, currency: x.currency }));
  const showAds = ads.length > 0 || !!rv.admobApp;
  const body =
    rv.sales.length || rv.earnings.length || showAds
      ? `<div class="big-stats${showAds ? '' : ' two'}">
          ${box(rv.salesMonth ? `${monthLabel(rv.salesMonth)} 매출` : '매출', rv.sales)}
          ${box(rv.earningsMonth ? `${monthLabel(rv.earningsMonth)} 실수령` : '실수령', rv.earnings)}
          ${showAds ? box(rv.admobMonth ? `${monthLabel(rv.admobMonth)} 광고` : '광고', ads) : ''}
        </div>`
      : '<p class="empty">아직 수입 기록이 없습니다.</p>';
  return `<section class="card">
    <h2>수입 <small><a href="#/app/${encodeURIComponent(d.app.packageName)}/revenue">자세히</a></small></h2>
    ${body}
  </section>`;
}

function tabSummary(d) {
  const tracks = (d.play.tracks?.data || [])
    .slice()
    .sort((a, b) => TRACK_ORDER(b.track) - TRACK_ORDER(a.track)) // 프로덕션이 맨 위, 내부 테스트가 맨 아래
    .map((t) => {
      const rel = t.releases?.[t.releases.length - 1];
      return `<li><span>${esc(trackLabel(t.track))}</span>${rel ? `<b>${esc(rel.name || rel.versionCodes?.join(', '))}</b> ${statusChip(rel.status, rel.userFraction)}` : '<span class="muted">출시 없음</span>'}</li>`;
    })
    .join('');
  const v = d.play.vitals?.data;
  const lastCrash = v?.crash?.[v.crash.length - 1];
  const lastAnr = v?.anr?.[v.anr.length - 1];
  const reviews = d.play.reviews?.data || [];
  const avg = reviews.length ? (reviews.reduce((s, x) => s + x.stars, 0) / reviews.length).toFixed(1) : '–';
  const rating = d.app.contentRating
    ? `<section class="card"><ul class="kv"><li><span>콘텐츠 등급</span><b>${esc(d.app.contentRating)}</b></li></ul></section>`
    : '';
  // 요약 맨 위는 앱 단계에 맞게: 프로덕션에 나갔으면 지금 단계, 아직 테스트 중이면 프로덕션 신청 조건
  const stage = currentStage(summarizeTracks(d.play.tracks?.data));
  return `
  ${inProduction(stage) ? liveCard(stage) : progressCard(d.app.rule, d.testers)}
  ${rating}
  <section class="card">
    <h2>트랙</h2>
    ${playError(d.play, 'tracks')}
    ${tracks ? `<ul class="kv">${tracks}</ul>` : '<p class="empty">트랙 정보가 아직 없습니다.</p>'}
  </section>
  ${summaryRevenue(d)}
  <section class="card">
    <h2>안정성 <small>최근 하루, 사용자 인식 기준</small></h2>
    ${playError(d.play, 'vitals')}
    <div class="big-stats">
      <div><span>크래시율</span><b class="${(lastCrash?.userPerceivedCrashRate ?? 0) > CRASH_LIMIT ? 'bad-text' : ''}">${pct(lastCrash?.userPerceivedCrashRate)}</b></div>
      <div><span>ANR율</span><b class="${(lastAnr?.userPerceivedAnrRate ?? 0) > ANR_LIMIT ? 'bad-text' : ''}">${pct(lastAnr?.userPerceivedAnrRate)}</b></div>
      <div><span>문제 종류</span><b>${v?.issues?.length ?? '–'}</b></div>
    </div>
  </section>
  <section class="card">
    <h2>리뷰</h2>
    <div class="big-stats two">
      <div><span>쌓인 리뷰</span><b>${reviews.length}</b></div>
      <div><span>평균 별점</span><b>${avg}</b></div>
    </div>
  </section>`;
}

function tabTracks(d) {
  const tracks = (d.play.tracks?.data || []).slice().sort((a, b) => TRACK_ORDER(b.track) - TRACK_ORDER(a.track)); // 프로덕션이 맨 위, 내부 테스트가 맨 아래
  if (!tracks.length) return `${playError(d.play, 'tracks')}<p class="empty">트랙 정보가 아직 없습니다. '새로 가져오기'를 눌러 보십시오.</p>`;
  return (
    playError(d.play, 'tracks') +
    tracks
      .map((t) => {
        const rels = (t.releases || [])
          .slice()
          .reverse()
          .map((rel) => {
            const notes = rel.releaseNotes || [];
            const note = notes.find((n) => n.language?.startsWith('ko')) || notes[0];
            return `<li class="release">
              <div><b>${esc(rel.name || '(이름 없음)')}</b> ${statusChip(rel.status, rel.userFraction)}</div>
              <small class="muted">버전 코드 ${esc((rel.versionCodes || []).join(', ') || '–')}</small>
              ${note ? `<p class="note">${esc(note.text)}</p>` : ''}
            </li>`;
          })
          .join('');
        // 출시가 있는 트랙마다 Play 스토어 받기 단추(받는 판은 그 계정이 들어 있는 트랙을 Play 가 고른다)
        const store = `https://play.google.com/store/apps/details?id=${encodeURIComponent(d.app.packageName)}`;
        const download = rels
          ? `<div class="dl-row"><a class="btn primary" href="${esc(store)}" target="_blank" rel="noopener">Play 스토어에서 받기</a></div>`
          : '';
        return `<section class="card"><h2>${esc(trackLabel(t.track))}</h2>${rels ? `<ul class="releases">${rels}</ul>` : '<p class="empty">출시 없음</p>'}${download}</section>`;
      })
      .join('') +
    '<p class="hint">검토 중·거부됨 같은 심사 상태는 API 가 알려 주지 않아서 Play Console 에서 확인해야 합니다.</p>'
  );
}

function tabVitals(d) {
  const v = d.play.vitals?.data;
  const issues = (v?.issues || [])
    .map(
      (i) => `<li>
        <div><span class="chip ${i.type === 'ANR' ? 'info' : 'bad'}">${i.type === 'ANR' ? 'ANR' : '크래시'}</span> <b>${esc(i.cause || '(원인 미상)')}</b></div>
        <small class="muted">${esc(i.location || '')}</small>
        <small>보고 ${i.reports}건 · 사용자 ${i.users}명${i.lastVersion ? ` · 마지막 버전 코드 ${esc(i.lastVersion)}` : ''}${i.uri ? ` · <a href="${esc(i.uri)}" target="_blank" rel="noopener">Play Console 에서 보기</a>` : ''}</small>
      </li>`,
    )
    .join('');
  return `
  ${playError(d.play, 'vitals')}
  ${(v?.warnings || []).map((w) => `<div class="flash bad small">${esc(w)}</div>`).join('')}
  <section class="card">
    <h2>크래시·ANR <small>최근 28일</small></h2>
    ${chart(v?.crash, 'crashRate', 'userPerceivedCrashRate', CRASH_LIMIT, '크래시율')}
    ${chart(v?.anr, 'anrRate', 'userPerceivedAnrRate', ANR_LIMIT, 'ANR율')}
  </section>
  <section class="card">
    <h2>많이 난 문제</h2>
    ${issues ? `<ul class="issues">${issues}</ul>` : '<p class="empty">보고된 문제가 없습니다.</p>'}
  </section>`;
}

const REPLY_MAX = 350; // Play 리뷰 답글 글자 수 한도

// 리뷰 답글 쓰기·고치기 칸(주인만). 보내다 실패해도 쓰던 글은 S.replyDraft 에 남는다.
function replyBox(rv) {
  const draft = S.replyDraft?.id === rv.id ? S.replyDraft.text : null;
  const text = draft ?? rv.reply ?? '';
  return `<details class="reply-box"${draft != null ? ' open' : ''}>
    <summary>${rv.reply ? '답글 고치기' : '답글 쓰기'}</summary>
    <form data-form="review-reply" data-id="${esc(rv.id)}">
      <textarea name="text" rows="3" maxlength="${REPLY_MAX}" required placeholder="Google Play 스토어에 공개되는 답글입니다">${esc(text)}</textarea>
      <div class="row end"><small class="muted" data-count>${[...text].length} / ${REPLY_MAX}</small><button class="btn primary" ${S.busy ? 'disabled' : ''}>${rv.reply ? '답글 바꾸기' : '답글 보내기'}</button></div>
    </form>
  </details>`;
}

function tabReviews(d) {
  const owner = S.me.role === 'owner';
  const reviews = (d.play.reviews?.data || [])
    .map(
      (rv) => `<li>
        <div>${stars(rv.stars)} <small class="muted">${esc(rv.author)} · ${fmtTime(rv.modified)}${rv.version ? ` · ${esc(rv.version)}` : ''}${rv.device ? ` · ${esc(rv.device)}` : ''}</small></div>
        <p>${esc(rv.text)}</p>
        ${rv.reply ? `<p class="reply">답글: ${esc(rv.reply)}</p>` : ''}
        ${owner ? replyBox(rv) : ''}
      </li>`,
    )
    .join('');
  return `
  <section class="card">
    <h2>Play 리뷰 <small>${(d.play.reviews?.data || []).length}개</small></h2>
    ${playError(d.play, 'reviews')}
    ${reviews ? `<ul class="reviews">${reviews}</ul>` : '<p class="empty">아직 리뷰가 없습니다.</p>'}
  </section>`;
}

function dailyBars(daily, currency, month, { value = (d) => d.gross - d.refunded, label = '일별 매출' } = {}) {
  const [y, m] = month.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const byDay = new Map(daily.filter((d) => d.currency === currency).map((d) => [Number(d.date.slice(8, 10)), value(d)]));
  const vals = Array.from({ length: days }, (_, i) => byDay.get(i + 1) ?? null);
  // 1 보다 작은 금액(광고 수입 몇십 센트)도 제 높이로 그리게, 기준은 실제 최고값(모두 0 이하일 때만 1)
  const max = Math.max(0, ...vals.filter((v) => v != null)) || 1;
  const W = 320;
  const H = 110;
  const bw = W / days;
  const bars = vals
    .map((v, i) => {
      if (v == null) return '';
      const h = Math.max(1, (Math.max(0, v) / max) * (H - 14));
      return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5"><title>${m}월 ${i + 1}일 ${money(v, currency)}</title></rect>`;
    })
    .join('');
  return `<figure class="chart bars">
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${monthLabel(month)} ${label}(${currency})">${bars}</svg>
    <div class="axis"><span>1일</span><span>최고 ${money(max, currency)}</span><span>${days}일</span></div>
  </figure>`;
}

function monthBars(rows, { value = (r) => r.net, label = '월별 실수령' } = {}) {
  if (rows.length < 2) return '';
  const list = rows.slice().reverse().map((r) => ({ ...r, net: value(r) }));
  const max = Math.max(0, ...list.map((r) => r.net)) || 1;
  const W = 320;
  const H = 90;
  const bw = W / list.length;
  return `<figure class="chart bars">
    <svg viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="${label}">
      ${list
        .map((r, i) => {
          const h = Math.max(1, (Math.max(0, r.net) / max) * (H - 6));
          return `<rect x="${(i * bw + 3).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${h.toFixed(1)}" rx="2"><title>${monthLabel(r.month)} ${money(r.net, r.currency)}</title></rect>
          <text x="${(i * bw + bw / 2).toFixed(1)}" y="${H + 13}" text-anchor="middle">${Number(r.month.slice(5))}월</text>`;
        })
        .join('')}
    </svg>
  </figure>`;
}

const PRODUCT_TYPE = { inapp: '인앱', subscription: '구독', paidapp: '유료 앱' };

function tabRevenue(d) {
  if (!canSeeRevenue(d.app.packageName)) return ''; // 이 앱의 수입을 볼 수 없는 사람은 경로에서 요약 탭으로 돌려보낸다
  const rv = S.revenue;
  if (!rv) return viewLoading();
  const st = rv.status;
  const owner = S.me.role === 'owner';
  const statusBox = !st.configured
    ? `<section class="card"><h2>수입 보기 설정이 필요합니다</h2></section>`
    : `<div class="subnote">
        <small class="muted">${st.syncedAt ? `재무 보고서 ${fmtTime(st.syncedAt)}에 확인` : '아직 재무 보고서를 가져오지 않았습니다'}${st.pending ? ` · 남은 보고서 ${st.pending}개는 다음에 이어서 가져옵니다` : ''}</small>
        ${owner ? `<button class="btn small" data-act="revenue-sync" ${S.busy ? 'disabled' : ''}>보고서 가져오기</button>` : ''}
      </div>
      ${st.error ? `<div class="flash bad small">재무 보고서를 가져오지 못했습니다: ${esc(st.error)}</div>` : ''}`;

  // 애드몹 광고 수입(이 앱에 광고 기록이 있거나 받다가 오류가 났을 때만)
  const ad = st.admob || {};
  const hasAds = rv.admob.monthly.length > 0;
  const adApp = hasAds || !!rv.admob.link;
  const adStatus =
    ad.configured && (adApp || ad.error)
      ? `<div class="subnote">
          <small class="muted">${ad.syncedAt ? `애드몹 ${fmtTime(ad.syncedAt)}에 확인 · 3시간마다 새로 받습니다` : '아직 애드몹 수입을 가져오지 않았습니다'}</small>
          ${owner && !st.configured ? `<button class="btn small" data-act="revenue-sync" ${S.busy ? 'disabled' : ''}>가져오기</button>` : ''}
        </div>
        ${ad.error ? `<div class="flash bad small">애드몹 수입을 가져오지 못했습니다: ${esc(ad.error)}</div>` : ''}`
      : '';

  // 판매(그 달)
  let sales = '<p class="empty">이 앱의 판매 기록이 아직 없습니다.</p>';
  if (rv.month && rv.daily.length) {
    const byCur = new Map();
    for (const x of rv.daily) {
      const o = byCur.get(x.currency) || { currency: x.currency, orders: 0, refunds: 0, gross: 0, refunded: 0 };
      o.orders += x.orders;
      o.refunds += x.refunds;
      o.gross += x.gross;
      o.refunded += x.refunded;
      byCur.set(x.currency, o);
    }
    const curs = [...byCur.values()].sort((a, b) => b.gross - a.gross);
    const main = curs[0];
    const others = curs.slice(1);
    sales = `
      <p class="money-big">${money(main.gross - main.refunded, main.currency)}</p>
      <p class="muted small-line">주문 ${main.orders.toLocaleString('ko-KR')}건 · 환불 ${main.refunds}건${main.refunded ? `(${money(main.refunded, main.currency)})` : ''} · 결제 ${money(main.gross, main.currency)}</p>
      ${dailyBars(rv.daily, main.currency, rv.month)}
      ${
        others.length
          ? `<ul class="kv">${others
              .map((o) => `<li><span>${esc(o.currency)}</span><b>${money(o.gross - o.refunded, o.currency)}</b><small class="muted">주문 ${o.orders}건 · 환불 ${o.refunds}건</small></li>`)
              .join('')}</ul><p class="hint">통화가 다르면 환율을 몰라서 더하지 않았습니다. 원화로 바꾼 금액은 아래 월별 정산에서 봐 주십시오.</p>`
          : ''
      }`;
  }
  const monthPicker =
    rv.months.length > 1
      ? `<select data-change="rev-month" aria-label="달 고르기">${rv.months.map((m) => `<option value="${m}" ${m === rv.month ? 'selected' : ''}>${monthLabel(m)}</option>`).join('')}</select>`
      : '';

  const products = rv.products
    .map(
      (p) => `<li><span class="sku"><b>${esc(p.sku)}</b> <span class="chip muted">${PRODUCT_TYPE[p.type] || esc(p.type)}</span></span>
        <span class="num"><b>${money(p.amount, p.currency)}</b><small class="muted">${p.count}건${p.refunds ? ` · 환불 ${p.refunds}건` : ''}</small></span></li>`,
    )
    .join('');

  // 월별 정산(판매자 통화가 여럿이면 가장 큰 통화만 그래프)
  const mainCur = rv.monthly[0]?.currency;
  const monthly = rv.monthly
    .map(
      (r) => `<li>
        <div class="month-head"><b>${monthLabel(r.month)}</b><b class="money">${money(r.net, r.currency)}</b></div>
        <small class="muted breakdown">${[
          ['매출', r.charges],
          ['구글 수수료', r.fees],
          ['세금', r.taxes],
          ['환불', r.refunds],
          ...(r.other ? [['기타', r.other]] : []),
        ]
          .map(([k, v]) => `<span>${k} ${money(v, r.currency)}</span>`)
          .join(' · ')}</small>
      </li>`,
    )
    .join('');

  // 광고 수입(애드몹). 통화가 여럿이면 가장 최근 달의 첫 통화만
  // 이름으로 짝지은 앱은 그 사실을 알려 준다(이름을 바꾸면 짝이 풀린다)
  const nameNote =
    rv.admob.link === 'name'
      ? '<p class="hint">애드몹에서 스토어에 연결되지 않은 앱이라, 애드몹 앱 이름이 이 앱 이름과 같아서 짝지었습니다. 한쪽 이름을 바꾸면 짝이 풀립니다.</p>'
      : '';
  let ads = '';
  if (!hasAds && adApp) {
    ads = `<section class="card">
      <h2>광고 수입 <small>애드몹 예상 수입</small></h2>
      <p class="empty">아직 광고 수입 기록이 없습니다.</p>
      ${nameNote}
    </section>`;
  }
  if (hasAds) {
    const cur = rv.admob.monthly[0].currency;
    const day = rv.admob.daily.filter((x) => x.currency === cur);
    const t = { earnings: 0, impressions: 0, clicks: 0, requests: 0, matched: 0 };
    for (const x of day) for (const k of Object.keys(t)) t[k] += x[k];
    const rpm = t.impressions ? (t.earnings / t.impressions) * 1000 : null;
    const months = rv.admob.monthly.filter((r) => r.currency === cur).slice(0, 12);
    const n = (v) => Number(v || 0).toLocaleString('ko-KR');
    ads = `<section class="card">
      <h2>${rv.month ? `${monthLabel(rv.month)} 광고 수입` : '광고 수입'} <small>애드몹 예상 수입</small>${monthPicker}</h2>
      ${
        day.length
          ? `<p class="money-big">${money(t.earnings, cur)}</p>
            <p class="muted small-line">노출 ${n(t.impressions)}회 · 클릭 ${n(t.clicks)}회${rpm == null ? '' : ` · 노출 천 회당 ${money(rpm, cur)}`}${t.requests ? ` · 일치율 ${pct(t.matched / t.requests, 1)}` : ''}</p>
            ${dailyBars(day, cur, rv.month, { value: (x) => x.earnings, label: '일별 광고 수입' })}`
          : '<p class="empty">이 달에는 광고 수입 기록이 없습니다.</p>'
      }
      <h3 class="sub-title">월별 광고 수입</h3>
      ${monthBars(months, { value: (r) => r.earnings, label: '월별 광고 수입' })}
      <ul class="monthly">${months
        .map(
          (r) => `<li>
            <div class="month-head"><b>${monthLabel(r.month)}</b><b class="money">${money(r.earnings, r.currency)}</b></div>
            <small class="muted breakdown"><span>노출 ${n(r.impressions)}회</span> · <span>클릭 ${n(r.clicks)}회</span></small>
          </li>`,
        )
        .join('')}</ul>
      <p class="hint">애드몹이 계산한 예상 수입입니다. 실제로 받는 돈은 애드몹의 결제 화면에서 확인해 주십시오.</p>
      ${nameNote}
    </section>`;
  }

  // 인앱 결제(판매·상품별·월별 정산). 광고 기록만 있는 앱은 빈 칸 대신 한 줄 안내
  const inApp =
    adApp && !rv.hasInApp
      ? '<p class="hint">이 앱은 인앱 결제 기록이 없어 광고 수입만 보입니다.</p>'
      : `<section class="card">
    <h2>${rv.month ? `${monthLabel(rv.month)} 판매` : '판매'} <small>환불 뺀 결제 금액(세금 포함)</small>${hasAds ? '' : monthPicker}</h2>
    ${sales}
    <p class="hint">판매 보고서 기준입니다. 하루 이틀 늦게 반영됩니다.</p>
  </section>
  ${rv.products.length ? `<section class="card"><h2>상품별 <small>${monthLabel(rv.month)}</small></h2><ul class="products">${products}</ul></section>` : ''}
  <section class="card">
    <h2>월별 정산 <small>수수료·세금 뺀 실수령</small></h2>
    ${rv.monthly.length ? monthBars(rv.monthly.filter((r) => r.currency === mainCur).slice(0, 12)) + `<ul class="monthly">${monthly}</ul>` : '<p class="empty">아직 수익 보고서가 없습니다. 수익 보고서는 다음 달 초에 나옵니다.</p>'}
    <p class="hint">수익 보고서 기준입니다. 실제로 받는 돈은 Play Console 의 지급 내역에서 확인해 주십시오.</p>
  </section>`;

  return `
  ${statusBox}
  ${adStatus}
  ${ads}
  ${inApp}`;
}

function viewTeam() {
  if (S.me.role !== 'owner') return `${header('팀', { back: '#/settings' })}<main class="wrap"><p class="empty">관리자만 볼 수 있습니다.</p></main>`;
  const t = S.team;
  if (!t) return `${header('팀', { back: '#/settings' })}${viewLoading()}`;
  const inv = S.newInvite
    ? `<div class="invite-box">
        <p>이 코드를 개발자에게 전해 주십시오. <b>${fmtTime(S.newInvite.expiresAt)}</b>까지 한 번만 쓸 수 있습니다.${S.newInvite.forEmail ? `<br><b>${esc(S.newInvite.forEmail)}</b> 계정만 쓸 수 있습니다.` : ''}
        <br>들어오면 볼 수 있는 앱: ${(S.newInvite.apps || []).length ? S.newInvite.apps.map((p) => `<b>${esc(t.apps.find((a) => a.packageName === p)?.displayName || p)}</b>`).join(', ') : '<b>없음</b>'}
        <br>수입 보기: <b>${S.newInvite.canViewRevenue ? '켬' : '끔'}</b></p>
        <div class="code">${esc(S.newInvite.code)}</div>
        <div class="row center-row">
          <button class="btn primary" data-act="copy-invite">복사</button>
          ${navigator.share ? '<button class="btn" data-act="share-invite">공유</button>' : ''}
        </div>
      </div>`
    : '';
  const appName = (pkg) => t.apps.find((a) => a.packageName === pkg)?.displayName || pkg;
  const STATUS_TXT = { active: ['쓸 수 있음', 'ok'], used: ['사용됨', 'muted'], expired: ['기한 지남', 'muted'] };
  const invites = t.invites
    .map((i) => {
      const [label, tone] = STATUS_TXT[i.status];
      const body = `<span><span class="code-line"><b class="mono">${esc(i.code)}</b> <span class="chip ${tone}">${label}</span></span>
        <small>${i.note ? `${esc(i.note)} · ` : ''}${i.forEmail ? `${esc(i.forEmail)} 전용 · ` : ''}${i.status === 'used' ? `${esc(i.usedBy)}` : `${fmtTime(i.expiresAt)}까지`}</small></span>`;
      // 지금 팀에 있는 사람이 쓴 코드 줄은 눌러서 그 사람의 권한 창을 연다
      if (i.status === 'used' && i.current) {
        return `<li><button type="button" class="pick-btn" data-act="member-perm" data-email="${esc(i.usedBy)}" aria-label="${esc(i.usedBy)} 권한 설정">${body}<span class="set-go" aria-hidden="true">›</span></button></li>`;
      }
      return `<li>${body}
        ${i.status === 'active' ? `<button class="btn small ghost" data-act="del-invite" data-code="${esc(i.code)}">취소</button>` : ''}</li>`;
    })
    .join('');
  return `${header('팀', { back: '#/settings' })}${S.permFor ? '' : flashBar()}
  <main class="wrap">
    <section class="card">
      <h2>초대 코드 만들기 <small>남은 자리 ${t.seatsLeft}</small></h2>
      ${inv}
      ${
        t.seatsLeft > 0
          ? `<form data-form="invite">
              <input name="note" placeholder="메모(예: 민수 님)" maxlength="80">
              <input name="forEmail" type="email" placeholder="받는 사람 구글 이메일(선택)" aria-describedby="for-email-hint">
              <p class="hint" id="for-email-hint">이메일을 넣으면 그 구글 계정만 이 코드를 쓸 수 있습니다. 코드가 다른 사람에게 새어도 안전합니다.</p>
              <fieldset class="app-pick">
                <legend>들어오면 볼 수 있는 앱</legend>
                ${
                  t.apps.length
                    ? `<div class="app-checks">${t.apps.map((a) => `<label class="switch"><input type="checkbox" name="apps" value="${esc(a.packageName)}"> ${esc(a.displayName)}</label>`).join('')}</div>`
                    : '<p class="hint">등록된 앱이 없습니다. 홈에서 앱을 먼저 등록해 주십시오.</p>'
                }
                <p class="hint">고르지 않으면 들어와도 아무 앱도 보이지 않습니다.</p>
              </fieldset>
              <fieldset class="app-pick">
                <legend>수입</legend>
                <label class="switch"><input type="checkbox" name="canViewRevenue"> 수입 보기</label>
                <p class="hint">켜면 들어오자마자 위에서 고른 앱의 수입을 볼 수 있습니다.</p>
              </fieldset>
              <button class="btn primary" ${S.busy ? 'disabled' : ''}>초대 코드 만들기</button>
            </form>`
          : '<p class="hint">자리가 없습니다. 쓰지 않은 코드를 취소하면 자리가 생깁니다.</p>'
      }
    </section>
    <section class="card">
      <h2>만든 초대 코드</h2>
      ${invites ? `<ul class="pick">${invites}</ul>` : '<p class="empty">아직 없습니다.</p>'}
    </section>
    ${devicesCard()}
  </main>`;
}

/** 앱 설치 파일 정보. 아직 올린 파일이 없으면 null */
async function latestAppFile() {
  try {
    const res = await fetch('/dl/version.json', { credentials: 'same-origin', cache: 'no-store' });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

// 관리자 팀 화면: 테트라이더스 관리자앱 기기(승인·끊기·지우기)와 비밀번호 잠금 풀기
const DEVICE_STATUS = { approved: ['승인', 'ok'], pending: ['승인 대기', 'info'], revoked: ['끊김', 'muted'] };
function devicesCard() {
  const d = S.devices;
  if (!d) return '';
  const dis = S.busy ? 'disabled' : '';
  const f = S.appFile;
  const file = f?.file
    ? `<p>설치 파일 <b>${esc(f.versionName || String(f.versionCode))}</b> · <a href="/dl/${encodeURIComponent(f.file)}" download>받기</a></p>
       <p class="hint">받은 파일을 팀원에게 메시지로 보내 설치하게 해 주십시오. 그다음 판부터는 앱이 스스로 업데이트합니다.</p>`
    : '<p class="hint">아직 올린 설치 파일이 없습니다.</p>';
  const when = (iso) => (iso ? fmtTime(iso) : '-');
  const rows = d.devices
    .map((x) => {
      const [label, tone] = DEVICE_STATUS[x.status] || [x.status, 'muted'];
      const acts = [
        x.status === 'pending' ? `<button class="btn small primary" data-act="device-approve" data-id="${x.id}" ${dis}>승인</button>` : '',
        x.status === 'approved' ? `<button class="btn small" data-act="device-revoke" data-id="${x.id}" ${dis}>끊기</button>` : '',
        x.status !== 'approved' ? `<button class="btn small ghost" data-act="device-delete" data-id="${x.id}" ${dis}>지우기</button>` : '',
      ].join('');
      return `<li class="device-row"><span><span class="code-line"><b>${esc(x.email)}</b> <span class="chip ${tone}">${label}</span></span>
        <small>${esc(x.model || '안드로이드 폰')}${x.os ? ` · 안드로이드 ${esc(x.os)}` : ''}${x.appVersion ? ` · 앱 ${esc(x.appVersion)}` : ''}${x.security ? ` · 열쇠 ${esc(x.security)}` : ''}</small>
        <small>등록 ${when(x.createdAt)} · 마지막 접속 ${when(x.seenAt)}${x.country ? ` (${esc(x.country)})` : ''}${x.push ? '' : ' · 알림 꺼짐'}</small></span>
        <span class="row">${acts}</span></li>`;
    })
    .join('');
  const locked = Object.entries(d.pins || {}).filter(([, p]) => p.locked);
  const pins = locked.length
    ? `<h3>비밀번호 잠김</h3><ul class="pick">${locked
        .map(([email]) => `<li><span><b>${esc(email)}</b><small>비밀번호를 5번 틀렸습니다.</small></span><button class="btn small" data-act="pin-reset" data-email="${esc(email)}" ${dis}>잠금 풀기</button></li>`)
        .join('')}</ul><p class="hint">잠금을 풀면 그 사람은 비밀번호를 새로 정합니다.</p>`
    : '';
  return `<section class="card">
      <h2>테트라이더스 관리자앱</h2>
      ${file}
      <p>팀원 웹 접속: <b>${d.webClosed ? `닫힘 (${fmtTime(d.webClosedAt)})` : '열림'}</b></p>
      ${d.webClosed ? '' : '<p class="hint">팀원이 모두 앱으로 한 번씩 들어오면 팀원의 웹 접속은 저절로 닫힙니다. 관리자 웹은 그대로입니다.</p>'}
      ${pins}
      <h3>기기</h3>
      ${rows ? `<ul class="pick devices">${rows}</ul>` : '<p class="empty">아직 등록한 폰이 없습니다.</p>'}
      <p class="hint">한 사람에 폰 1대입니다. 처음 설치한 폰은 바로 승인되고, 다른 폰에서 들어오면 여기서 승인해야 열립니다(승인하면 앞 폰은 끊깁니다).</p>
    </section>`;
}

/** 팀원 권한 창: 앱마다 보기·수입을 켜고 끈다. 바꾸면 바로 저장된다. 보기를 끈 앱은 수입도 켤 수 없다 */
function permModal() {
  const t = S.team;
  const m = t?.members.find((x) => x.email === S.permFor);
  if (!m) return '';
  const note = t.invites.find((i) => i.usedBy === m.email)?.note;
  const off = S.busy ? 'disabled' : '';
  const rows = t.apps
    .map((a) => {
      const sees = m.apps.includes(a.packageName);
      const earns = sees && (m.revenueApps || []).includes(a.packageName);
      const attrs = `data-email="${esc(m.email)}" data-name="${esc(a.displayName)}" value="${esc(a.packageName)}"`;
      return `<span class="perm-app">${esc(a.displayName)}</span>
        <label class="perm-cell"><input type="checkbox" data-change="member-app" ${attrs} ${sees ? 'checked' : ''} ${off}><span class="sr-only">${esc(a.displayName)} 보기</span></label>
        <label class="perm-cell"><input type="checkbox" data-change="member-rev-app" ${attrs} ${earns ? 'checked' : ''} ${sees ? off : 'disabled'}><span class="sr-only">${esc(a.displayName)} 수입</span></label>`;
    })
    .join('');
  return `<div class="modal" data-perm-back>
    <div class="modal-box perm-box" role="dialog" aria-modal="true" aria-labelledby="perm-title">
      <h2 id="perm-title">권한 설정</h2>
      <p class="perm-who"><b>${esc(m.email)}</b>${note ? `<br><small>${esc(note)}</small>` : ''}</p>
      ${flashBar()}
      ${
        t.apps.length
          ? `<div class="perm-grid"><span class="perm-h">앱</span><span class="perm-h">보기</span><span class="perm-h">수입</span>${rows}</div>
            <p class="hint">보기를 끄면 그 앱의 수입도 함께 꺼집니다.</p>`
          : '<p class="hint">등록된 앱이 없습니다.</p>'
      }
      <div class="row end"><button class="btn primary" data-act="perm-close">닫기</button></div>
    </div>
  </div>`;
}

function closePerm() {
  S.permFor = null;
  S.flash = null;
  render();
}

// 홈의 '설정' 칸: 팀(관리자만)·내 계정·어두운 화면
function viewSettings() {
  const owner = S.me.role === 'owner';
  const go = (to, label) => `<a class="set-row" href="#/${to}"><span>${label}</span><span class="set-go" aria-hidden="true">›</span></a>`;
  return `${homeTop('settings')}${flashBar()}
  <main class="wrap">
    <section class="card set-list">
      ${owner ? go('team', '팀') : ''}
      ${go('me', '내 계정')}
      ${go('alerts', '알림')}
      <div class="set-row"><span>어두운 화면</span>${themeToggle()}</div>
    </section>
  </main>`;
}

function viewMe() {
  return `${header('내 계정', { back: '#/settings' })}${flashBar()}
  <main class="wrap">
    <section class="card">
      <h2>로그인한 계정</h2>
      <p><b>${esc(S.me.email)}</b></p>
      ${inApp ? '<button class="btn" data-act="app-lock">지금 잠그기</button><p class="hint">잠그면 다시 열 때 비밀번호를 넣어야 합니다. 5분 넘게 앱을 쓰지 않아도 잠깁니다.</p>' : '<button class="btn" data-act="logout">로그아웃</button>'}
    </section>
  </main>`;
}

// ───────── 푸시 알림(기기마다 켜고 끈다) ─────────
const PUSH_KINDS = [
  ['start', '비공개 테스트 시작', '테스터가 다 모여 14일 세기가 시작되면'],
  ['closed', '비공개 테스트 끝', '14일을 채워 프로덕션 액세스를 신청할 수 있게 되면'],
  ['review', '새 리뷰', 'Play 에 새 리뷰가 올라오면'],
  ['crash', '비정상 종료', '새로 받은 안정성 자료에 비정상 종료가 있으면'],
  ['revenue', '새 수입', '인앱 결제 매출이나 광고 수입이 늘면'],
];
const pushSupported = () => !window.PTT_TRIAL && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64urlBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));

/** 서비스 워커가 준비될 때까지(5초까지만) 기다린다 */
function pushReg() {
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, no) => setTimeout(() => no(new Error('알림 준비가 늦어집니다. 화면을 닫았다가 다시 열어 주십시오.')), 5000)),
  ]);
}

/** 이 기기의 구독이 지금 서버 키로 만든 것인가(키가 바뀌었으면 새로 구독해야 한다) */
function sameKey(sub, key) {
  const k = sub.options?.applicationServerKey;
  if (!k) return true;
  const a = new Uint8Array(k);
  const b = b64urlBytes(key);
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

async function loadPush() {
  if (inApp) {
    const r = await api('/app/push');
    S.push = { app: true, kinds: r.kinds, endpoint: 'app' };
    return;
  }
  const p = { supported: pushSupported(), ios: /iPhone|iPad|iPod/.test(navigator.userAgent), permission: 'default', ready: false, publicKey: '', endpoint: '', kinds: [] };
  if (p.supported) {
    p.permission = Notification.permission;
    const cfg = await api('/push/config');
    p.ready = cfg.ready;
    p.publicKey = cfg.publicKey;
    if (p.ready) {
      const sub = await (await pushReg()).pushManager.getSubscription();
      if (sub && sameKey(sub, p.publicKey)) {
        const r = await api('/push/device', { method: 'POST', body: { endpoint: sub.endpoint } });
        if (r.subscribed) {
          p.endpoint = sub.endpoint;
          p.kinds = r.kinds;
        }
      }
    }
  }
  S.push = p;
}

/** 로그아웃할 때: 이 기기로 더는 알림이 오지 않게 구독을 끊는다(실패해도 로그아웃은 한다) */
async function pushOffQuietly() {
  try {
    if (!pushSupported()) return;
    const sub = await (await pushReg()).pushManager.getSubscription();
    if (!sub) return;
    await api('/push/unsubscribe', { method: 'POST', body: { endpoint: sub.endpoint } }).catch(() => {});
    await sub.unsubscribe();
  } catch {}
  S.push = null;
}

function viewAlerts() {
  const p = S.push;
  const dis = S.busy ? 'disabled' : '';
  let body;
  if (!p) body = '<p class="muted">불러오는 중…</p>';
  else if (p.app)
    body = `<p>이 폰으로 알림을 받습니다.</p>
      <div class="row"><button class="btn" data-act="push-test" ${dis}>시험 알림 보내기</button></div>
      <p class="hint">알림이 오지 않으면 폰 설정 → 애플리케이션 → 테트라이더스 관리자앱 → 알림을 켜 주십시오.</p>`;
  else if (!p.supported)
    body = `<p>이 브라우저에서는 알림을 받을 수 없습니다.</p>${
      p.ios ? '<p class="hint">아이폰은 사파리에서 공유 → \'홈 화면에 추가\'로 현황판을 깐 뒤, 홈 화면의 현황판에서 알림을 켜 주십시오(iOS 16.4 이상).</p>' : ''
    }`;
  else if (!p.ready) body = '<p>알림 기능이 아직 준비되지 않았습니다. 관리자에게 알려 주십시오.</p>';
  else if (p.permission === 'denied')
    body = '<p>이 기기에서 현황판 알림이 차단되어 있습니다.</p><p class="hint">브라우저의 사이트 설정에서 알림을 \'허용\'으로 바꾼 뒤 이 화면을 다시 열어 주십시오.</p>';
  else if (!p.endpoint) body = `<p>이 기기는 알림을 받고 있지 않습니다.</p><button class="btn primary" data-act="push-on" ${dis}>이 기기로 알림 받기</button>`;
  else
    body = `<p>이 기기로 알림을 받고 있습니다.</p>
      <div class="row"><button class="btn" data-act="push-test" ${dis}>시험 알림 보내기</button><button class="btn ghost" data-act="push-off" ${dis}>알림 끄기</button></div>`;
  const kinds = p?.endpoint
    ? `<section class="card">
        <h2>받을 알림</h2>
        <div class="alert-kinds">${PUSH_KINDS.filter(([k]) => k !== 'revenue' || S.me.canViewRevenue)
          .map(
            ([k, label, desc]) =>
              `<label class="alert-kind"><input type="checkbox" data-change="push-kind" value="${k}" ${p.kinds.includes(k) ? 'checked' : ''} ${dis}><span><b>${label}</b><small class="muted">${desc}</small></span></label>`,
          )
          .join('')}</div>
        <p class="hint">리뷰·비정상 종료·수입은 Play 자료를 3시간마다 새로 받을 때 알립니다. 인앱 결제 매출은 Play 보고서가 하루쯤 늦게 올라옵니다.</p>
      </section>`
    : '';
  return `${header('알림', { back: '#/settings' })}${flashBar()}
  <main class="wrap">
    <section class="card">
      <h2>이 기기</h2>
      ${body}
    </section>
    ${kinds}
  </main>`;
}

// ───────── 그리기 ─────────
function render() {
  let html;
  if (!S.config) html = viewLoading();
  else if (!S.me && !S.config.ready) html = viewNotReady();
  else if (!S.me && S.pendingEmail) html = viewJoin();
  else if (!S.me) html = viewLogin();
  else {
    const r = route();
    html =
      r.name === 'app' ? viewApp(r) : r.name === 'team' ? viewTeam() : r.name === 'me' ? viewMe() : r.name === 'settings' ? viewSettings() : r.name === 'alerts' ? viewAlerts() : r.name === 'income' ? viewIncome() : r.name === 'spend' ? viewSpend() : viewHome();
    if (S.permFor && r.name === 'team') html += permModal();
  }
  if (!S.me) html += `<div class="corner">${themeToggle()}</div>`; // 머리줄이 없는 화면은 오른쪽 위 구석에
  const focusedName = document.activeElement?.name;
  $root.innerHTML = html;
  if (!S.me && !S.pendingEmail) mountGoogleButton();
  $root.querySelector('.tabs a.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (S.swipeIn) {
    $root.querySelector('main.wrap')?.classList.add(`swipe-in-${S.swipeIn}`);
    S.swipeIn = null;
  }
  if (focusedName) $root.querySelector(`[name="${focusedName}"]`)?.focus();
}

// ───────── 누르기·보내기 ─────────
const pkgPath = () => `/apps/${encodeURIComponent(S.detail.app.packageName)}`;

$root.addEventListener('click', (ev) => {
  if (ev.target.matches('[data-perm-back]')) return closePerm(); // 권한 창 바깥을 누르면 닫는다
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;
  const actions = {
    theme: () => {
      const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('ptt-theme', next);
      } catch {}
      document.querySelectorAll('.theme-toggle').forEach((b) => b.setAttribute('aria-checked', String(next === 'dark')));
    },
    'dev-owner': () => signIn({ devEmail: S.config.devOwner }),
    'expense-new': () => {
      S.expenseForm = {};
      render();
    },
    'expense-edit': () => {
      S.expenseForm = { id: Number(id) };
      render();
      $root.querySelector('.expense-form')?.scrollIntoView({ block: 'nearest' });
    },
    'item-add': () => {
      const form = el.closest('form');
      const d = readExpenseForm(form);
      d.items.push({ name: '', amount: '' });
      S.expenseForm.draft = d;
      render();
      [...$root.querySelectorAll('.expense-form [name="itemName"]')].pop()?.focus();
    },
    'item-del': () => {
      const d = readExpenseForm(el.closest('form'));
      d.items.splice(Number(el.dataset.i), 1);
      if (!d.items.length) d.items.push({ name: '', amount: '' });
      S.expenseForm.draft = d;
      render();
    },
    'expense-cancel': () => {
      S.expenseForm = null;
      render();
    },
    'expense-del': () =>
      (async () => {
        const what = el.dataset.title ? `'${el.dataset.title}' ${el.dataset.amount || ''} 지출을` : '이 지출을';
        if (!(await ask(`${what} 삭제하시겠습니까? 되돌릴 수 없습니다.`, '삭제'))) return;
        await run(async () => {
          await api(`/expenses/${id}`, { method: 'DELETE' });
          if (S.expenseForm?.id === Number(id)) S.expenseForm = null;
          S.expenses = await api('/expenses');
          setFlash('지출이 삭제되었습니다.', 'ok');
        });
      })(),
    'expense-settle': () =>
      run(async () => {
        const on = el.dataset.on === '1';
        await api(`/expenses/${id}`, { method: 'PATCH', body: { settled: on } });
        S.expenses = await api('/expenses');
        setFlash(on ? '정산 완료로 바꿨습니다. 총 지출·1인당에서 빠집니다.' : '정산 전으로 되돌렸습니다.', 'ok');
      }),
    'settle-all': () =>
      (async () => {
        if (!(await ask('정산 전인 지출을 모두 정산 완료로 변경하시겠습니까?', '모두 정산 완료'))) return;
        await run(async () => {
          S.expenses = await api('/expenses/settle-all', { method: 'POST' });
          setFlash('모두 정산 완료로 변경되었습니다.', 'ok');
        });
      })(),
    'other-account': () => {
      if (inApp) toNative({ type: 'other' });
      S.pendingEmail = '';
      S.credential = null;
      S.devEmail = '';
      render();
    },
    'app-lock': () => toNative({ type: 'lock' }),
    'app-login': () => {
      S.flash = null;
      S.busy = true;
      render();
      toNative({ type: 'login' });
    },
    'device-approve': () =>
      (async () => {
        if (!(await ask('이 폰을 승인하시겠습니까? 같은 사람의 다른 폰은 끊깁니다.', '승인'))) return;
        await run(async () => {
          S.devices = await api(`/devices/${el.dataset.id}/approve`, { method: 'POST' });
          setFlash('승인했습니다.', 'ok');
        });
      })(),
    'device-revoke': () =>
      (async () => {
        if (!(await ask('이 폰의 접속을 끊으시겠습니까? 다시 쓰려면 그 사람이 앱을 다시 등록하고 관리자가 승인해야 합니다.', '끊기'))) return;
        await run(async () => {
          S.devices = await api(`/devices/${el.dataset.id}/revoke`, { method: 'POST' });
          setFlash('끊었습니다.', 'ok');
        });
      })(),
    'device-delete': () =>
      run(async () => {
        S.devices = await api(`/devices/${el.dataset.id}`, { method: 'DELETE' });
      }),
    'pin-reset': () =>
      (async () => {
        if (!(await ask(`${el.dataset.email} 님의 비밀번호 잠금을 푸시겠습니까? 그 사람은 비밀번호를 새로 정합니다.`, '잠금 풀기'))) return;
        await run(async () => {
          S.devices = await api('/pins/reset', { method: 'POST', body: { email: el.dataset.email } });
          setFlash('잠금을 풀었습니다.', 'ok');
        });
      })(),
    logout: () =>
      run(async () => {
        await pushOffQuietly();
        await api('/logout', { method: 'POST' });
        window.google?.accounts?.id?.disableAutoSelect?.();
        S.me = null;
        S.apps = S.detail = S.team = S.playApps = S.income = S.expenses = S.expenseForm = null;
        S.incomeMonth = '';
        location.hash = '#/';
      }),
    refresh: () =>
      run(async () => {
        const r = await api(`${pkgPath()}/refresh`, { method: 'POST' });
        S.detail = r;
        if (route().tab === 'revenue' && canSeeRevenue(r.app.packageName)) await loadRevenue(r.app.packageName);
        setFlash(r.throttled ? '방금 가져왔습니다. 2분 뒤에 다시 할 수 있습니다.' : '새로 가져왔습니다.', r.throttled ? 'info' : 'ok');
      }),
    'revenue-sync': () =>
      run(async () => {
        const st = await api('/revenue/sync', { method: 'POST' });
        if (st.throttled) setFlash('방금 확인했습니다. 2분 뒤에 다시 할 수 있습니다.', 'info');
        else if (st.error || st.admob?.error) setFlash(st.error || st.admob.error, 'bad');
        else setFlash('수입을 새로 확인했습니다.', 'ok');
        S.revenue = null;
        await loadRevenue(S.detail.app.packageName);
      }),
    'load-play-apps': () =>
      run(async () => {
        S.playApps = (await api('/play-apps')).apps;
      }),
    'add-app': () =>
      run(async () => {
        await api('/apps', { method: 'POST', body: { packageName: el.dataset.pkg, displayName: el.dataset.name } });
        S.apps = (await api('/apps')).apps;
        setFlash('등록되었습니다.', 'ok');
      }),
    'copy-invite': async () => {
      try {
        await navigator.clipboard.writeText(S.newInvite.code);
        setFlash('복사했습니다.', 'ok');
      } catch {
        setFlash('복사하지 못했습니다. 코드를 길게 눌러 복사해 주십시오.', 'bad');
      }
      render();
    },
    'share-invite': () =>
      navigator
        .share({ text: `테스트 현황판 초대 코드: ${S.newInvite.code}\n${location.origin}\n구글 계정으로 로그인한 뒤 이 코드를 넣어 주십시오. ${fmtTime(S.newInvite.expiresAt)}까지 한 번만 쓸 수 있습니다.` })
        .catch(() => {}),
    'del-invite': () =>
      run(async () => {
        S.team = await api(`/invites/${encodeURIComponent(el.dataset.code)}`, { method: 'DELETE' });
        if (S.newInvite?.code === el.dataset.code) S.newInvite = null;
      }),
    'member-perm': () => {
      S.permFor = el.dataset.email;
      S.flash = null;
      render();
      $root.querySelector('.perm-box [data-act="perm-close"]')?.focus();
    },
    'perm-close': () => closePerm(),
    // 알림 허용 묻기는 누른 그 자리에서 바로 불러야 한다(run 은 fn 을 곧바로 부른다)
    'push-on': () =>
      run(async () => {
        const perm = await Notification.requestPermission();
        S.push.permission = perm;
        if (perm !== 'granted') {
          throw new Error(perm === 'denied' ? '알림이 차단되었습니다. 브라우저의 사이트 설정에서 알림을 허용해 주십시오.' : '알림 허용을 누르지 않아 켜지 않았습니다.');
        }
        const reg = await pushReg();
        let sub = await reg.pushManager.getSubscription();
        if (sub && !sameKey(sub, S.push.publicKey)) {
          await sub.unsubscribe();
          sub = null;
        }
        sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64urlBytes(S.push.publicKey) });
        const r = await api('/push/subscribe', { method: 'POST', body: { subscription: sub.toJSON() } });
        S.push.endpoint = sub.endpoint;
        S.push.kinds = r.kinds;
        setFlash('이 기기로 알림을 받습니다. \'시험 알림 보내기\'로 확인해 보십시오.', 'ok');
      }),
    'push-test': () =>
      run(async () => {
        try {
          if (S.push.app) await api('/app/push/test', { method: 'POST', body: {} });
          else await api('/push/test', { method: 'POST', body: { endpoint: S.push.endpoint } });
        } catch (e) {
          if (e.status === 404 || e.status === 410) S.push.endpoint = ''; // 서버에 없는 구독이면 다시 켜게
          throw e;
        }
        setFlash('시험 알림을 보냈습니다. 몇 초 안에 이 기기에 알림이 뜹니다.', 'ok');
      }),
    'push-off': () =>
      run(async () => {
        const sub = await (await pushReg()).pushManager.getSubscription();
        const endpoint = sub?.endpoint || S.push.endpoint;
        if (endpoint) await api('/push/unsubscribe', { method: 'POST', body: { endpoint } });
        await sub?.unsubscribe();
        S.push.endpoint = '';
        S.push.kinds = [];
        setFlash('이 기기의 알림을 껐습니다.', 'ok');
      }),
    'remove-member': async () =>
      (await ask(`${el.dataset.email} 님을 팀에서 내보내시겠습니까? 바로 로그아웃되고 다시 들어오려면 새 초대 코드가 필요합니다.`, '내보내기')) &&
      run(async () => {
        S.team = await api(`/members/${encodeURIComponent(el.dataset.email)}`, { method: 'DELETE' });
      }),
  };
  if (actions[act]) {
    ev.preventDefault();
    actions[act]();
  }
});

$root.addEventListener('change', (ev) => {
  const el = ev.target.closest('[data-change]');
  if (el?.dataset.change === 'push-kind') {
    // run 이 화면을 다시 그리기 전에 체크 상태를 읽어 둔다
    const kinds = [...$root.querySelectorAll('[data-change="push-kind"]:checked')].map((x) => x.value);
    if (!S.me.canViewRevenue && S.push.kinds.includes('revenue')) kinds.push('revenue'); // 수입 칸이 안 보이는 사람은 그 값을 그대로 둔다
    run(async () => {
      const r = S.push.app
        ? await api('/app/push/kinds', { method: 'POST', body: { kinds } })
        : await api('/push/kinds', { method: 'POST', body: { endpoint: S.push.endpoint, kinds } });
      S.push.kinds = r.kinds;
    });
    return;
  }
  if (el?.dataset.change === 'rev-month') {
    S.revMonth = el.value;
    run(async () => {
      await loadRevenue(S.detail.app.packageName);
    });
    return;
  }
  if (el?.dataset.change === 'income-month') {
    S.incomeMonth = el.value;
    run(async () => {
      S.income = await api(`/income?month=${encodeURIComponent(S.incomeMonth)}`);
      S.incomeMonth = S.income.month;
    });
    return;
  }
  if (el?.dataset.change === 'member-app' || el?.dataset.change === 'member-rev-app') {
    const email = el.dataset.email;
    const kind = el.dataset.change;
    const picked = (k) => [...$root.querySelectorAll(`[data-change="${k}"]`)].filter((x) => x.dataset.email === email && x.checked).map((x) => x.value);
    const name = el.dataset.name || el.value;
    // 보기를 끄는 앱의 수입이 켜져 있었으면 서버가 함께 끈다
    const revWasOn = kind === 'member-app' && !el.checked && picked('member-rev-app').includes(el.value);
    // 보낼 목록은 지금 읽어 둔다(run 이 곧 화면을 다시 그려서 누른 칸이 원래대로 돌아가기 때문)
    const body = kind === 'member-app' ? { apps: picked('member-app') } : { revenueApps: picked('member-rev-app') };
    run(async () => {
      S.team = await api(`/members/${encodeURIComponent(email)}`, { method: 'PATCH', body });
      const text =
        kind === 'member-rev-app'
          ? el.checked
            ? `${email} 님이 이제 '${name}' 수입을 볼 수 있습니다.`
            : `${email} 님은 이제 '${name}' 수입을 볼 수 없습니다.`
          : el.checked
            ? `${email} 님이 이제 '${name}' 앱을 볼 수 있습니다.`
            : `${email} 님은 이제 '${name}' 앱을 볼 수 없습니다.${revWasOn ? ' 수입도 함께 꺼졌습니다.' : ''}`;
      setFlash(text, 'ok');
    });
    return;
  }
});

// 지출 적기: 적던 내용을 남기고, 내역 금액이 있으면 더해서 금액 칸에 넣는다
$root.addEventListener('input', (ev) => {
  const form = ev.target.closest('form[data-form="expense"]');
  if (!form || !S.expenseForm) return;
  // 결제 수단은 하나만: 새로 고르면 다른 것은 풀고, 고른 것을 다시 누르면 아무것도 안 고른 상태
  if (ev.target.name === 'method' && ev.target.checked) {
    form.querySelectorAll('[name="method"]').forEach((x) => {
      if (x !== ev.target) x.checked = false;
    });
  }
  const d = readExpenseForm(form);
  const sum = pricedSum(d.items);
  const amount = form.querySelector('[name="amount"]');
  if (sum != null) {
    amount.value = String(sum);
    d.amount = String(sum);
  }
  amount.readOnly = sum != null;
  S.expenseForm.draft = d;
});

// 답글 글자 수 세기
$root.addEventListener('input', (ev) => {
  const ta = ev.target.closest('form[data-form="review-reply"] textarea');
  if (!ta) return;
  const c = ta.form.querySelector('[data-count]');
  if (c) c.textContent = `${[...ta.value].length} / ${REPLY_MAX}`;
});

$root.addEventListener('submit', (ev) => {
  const form = ev.target.closest('form[data-form]');
  if (!form) return;
  ev.preventDefault();
  const f = Object.fromEntries(new FormData(form));
  const kind = form.dataset.form;
  if (kind === 'dev-login') return signIn({ devEmail: f.email });
  if (kind === 'expense')
    return run(async () => {
      const d = readExpenseForm(form);
      const body = { date: d.date, title: d.title, items: d.items, amount: Number(d.amount), method: d.method, apps: d.apps };
      const eid = form.dataset.id;
      await api(eid ? `/expenses/${eid}` : '/expenses', { method: eid ? 'PATCH' : 'POST', body });
      S.expenseForm = null;
      S.expenses = await api('/expenses');
      setFlash(eid ? '고친 내용을 저장했습니다.' : '지출을 적었습니다.', 'ok');
    });
  if (kind === 'review-reply')
    return (async () => {
      const id = form.dataset.id;
      S.replyDraft = { id, text: f.text };
      if (!(await ask('이 답글은 Google Play 스토어에 공개됩니다. 보내시겠습니까?', '보내기'))) return;
      await run(async () => {
        S.detail = await api(`${pkgPath()}/reviews/${encodeURIComponent(id)}/reply`, { method: 'POST', body: { text: f.text } });
        S.replyDraft = null;
        setFlash('답글을 보냈습니다.', 'ok');
      });
    })();
  if (kind === 'join' && inApp) {
    S.flash = null;
    S.busy = true;
    render();
    return toNative({ type: 'join', code: f.code });
  }
  if (kind === 'join')
    return run(async () => {
      try {
        const r = await api('/join', { method: 'POST', body: { code: f.code, credential: S.credential, devEmail: S.devEmail || undefined } });
        S.me = r.me;
        S.pendingEmail = '';
        setFlash('팀에 들어왔습니다. 환영합니다!', 'ok');
        await loadRoute();
      } catch (e) {
        if (e.status === 401) {
          S.pendingEmail = '';
          throw new Error('로그인 시간이 지났습니다. 다시 로그인한 뒤 코드를 넣어 주십시오.');
        }
        throw e;
      }
    });
  if (kind === 'invite')
    return run(async () => {
      S.newInvite = await api('/invites', {
        method: 'POST',
        body: { note: f.note, forEmail: f.forEmail, apps: new FormData(form).getAll('apps'), canViewRevenue: 'canViewRevenue' in f },
      });
      S.team = await api('/team');
    });
});

// 화면을 옮기면 맨 위에서 보여 준다(앞 화면에서 내린 만큼 내려간 채로 열리지 않게).
// 홈으로 돌아올 때만 홈에서 내려 두었던 자리로 돌려놓는다. 브라우저가 스스로 되돌리는 것은 끈다.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
let homeScrollY = 0;
window.addEventListener('hashchange', () => {
  S.flash = null;
  S.permFor = null;
  if (lastRoute?.name === 'home') homeScrollY = window.scrollY;
  const toHome = route().name === 'home';
  if (!toHome) window.scrollTo(0, 0);
  loadRoute(); // 홈은 받아 둔 목록으로 여기서 바로 그린다
  if (toHome) window.scrollTo(0, homeScrollY);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && S.permFor && !document.querySelector('.modal-box[role="alertdialog"]')) closePerm(); // 확인 창이 떠 있으면 그 창이 먼저 닫힌다
});

// ───────── 시작 ─────────
(async () => {
  render();
  try {
    S.config = await api('/config');
    try {
      S.me = (await api('/me')).me;
    } catch {
      S.me = null;
    }
  } catch (e) {
    S.config = { ready: false };
    setFlash(e.message, 'bad');
  }
  await loadRoute();
})();

// 화면 맨 위에서 아래로 당겼다 놓으면 새로 고침(홈 화면에 추가한 앱에는 브라우저 새로 고침이 없어서)
(function pullToRefresh() {
  const TRIGGER = 70; // 이만큼(px) 당기면 놓았을 때 새로 고침
  const MAX = 110;
  const el = document.createElement('div');
  el.className = 'ptr';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
  document.body.appendChild(el);
  let startY = null;
  let startX = 0;
  let pull = 0;
  let below = []; // 머리줄 아래 내용: 당기는 만큼 내려서 머리줄과 내용 사이에 아이콘 자리를 만든다
  const shift = (px, animate) => {
    for (const n of below) {
      n.style.transition = animate ? 'transform .2s' : 'none';
      n.style.transform = px ? `translateY(${px}px)` : '';
    }
  };
  const reset = () => {
    startY = null;
    if (pull) shift(0, true);
    pull = 0;
    el.classList.remove('pulling', 'ready');
    el.style.transform = '';
    // 손을 뗀 뒤 아이콘을 화면 밖 기본 자리로 돌린다. 머리줄 높이에 맞춘 자리가 남아 있으면
    // 머리줄이 더 낮은 다음 화면(홈 100px → 앱 화면 77px)에서 아이콘이 머리줄 아래로 삐져나온다.
    // 되돌아가는 움직임(.2초)이 끝난 뒤에 옮긴다.
    if (el.style.top) {
      setTimeout(() => {
        if (startY != null || el.classList.contains('loading')) return;
        el.style.top = '';
        el.classList.remove('under-header');
      }, 250);
    }
  };
  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1 || window.scrollY > 0 || el.classList.contains('loading')) return;
      if (e.target.closest('input, textarea, select, [contenteditable], .modal')) return;
      startY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      // 머리줄(테트라이더스)은 그대로 두고, 아이콘은 머리줄 밑에서 나온다(머리줄이 없는 로그인 화면은 맨 위에서).
      // 홈은 머리줄과 전환 칸이 함께 붙어 있으므로(.head-stack) 그 덩어리 밑에서 나온다
      const top = $root.querySelector('.head-stack') || $root.querySelector('.top');
      below = top ? [...$root.children].filter((n) => n !== top) : [];
      el.classList.toggle('under-header', !!top);
      el.style.top = top ? `${top.getBoundingClientRect().bottom - 40}px` : '';
    },
    { passive: true },
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      if (startY == null) return;
      const dist = e.touches[0].clientY - startY;
      if (dist <= 0 || window.scrollY > 0 || Math.abs(e.touches[0].clientX - startX) > dist) return reset();
      pull = Math.min(dist * 0.5, MAX);
      el.classList.add('pulling');
      el.classList.toggle('ready', pull >= TRIGGER);
      el.style.transform = `translate(-50%, ${pull}px) rotate(${pull * 3}deg)`;
      shift(pull, false);
    },
    { passive: true },
  );
  window.addEventListener('touchend', () => {
    if (startY == null) return;
    if (pull >= TRIGGER) {
      startY = null;
      el.classList.add('loading');
      el.style.transform = `translate(-50%, ${TRIGGER}px)`;
      shift(TRIGGER, true);
      location.reload();
    } else reset();
  });
  window.addEventListener('touchcancel', reset);
})();

// 앱 화면에서 왼쪽으로 밀면 다음 탭, 오른쪽으로 밀면 앞 탭(요약 탭에서는 홈)
(function swipeTabs() {
  const MIN = 60; // 이만큼(px) 옆으로 밀어야 넘어간다
  const EDGE = 16; // 화면 가장자리는 휴대폰의 '뒤로' 몸짓에 양보
  let s = null; // { x, y, dir: null | 'h' | 'v', main }
  const scrollsSideways = (el) => {
    for (; el && el !== document.body; el = el.parentElement) {
      const ox = getComputedStyle(el).overflowX;
      if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth) return true;
    }
    return false;
  };
  const settle = (main) => {
    if (!main) return;
    main.style.transition = 'transform .18s ease-out';
    main.style.transform = '';
    setTimeout(() => (main.style.transition = ''), 200);
  };
  window.addEventListener(
    'touchstart',
    (e) => {
      s = null;
      const rn = route().name;
      const onHome = homeSegs().some(([sid]) => sid === rn);
      if (e.touches.length !== 1 || (rn !== 'app' && !onHome) || (rn === 'app' && !S.detail) || S.busy) return;
      const t = e.touches[0];
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE) return;
      if (e.target.closest('input, textarea, select, [contenteditable], .modal') || scrollsSideways(e.target)) return;
      s = { x: t.clientX, y: t.clientY, dir: null, main: $root.querySelector('main.wrap') };
    },
    { passive: true },
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      if (!s || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - s.x;
      const dy = e.touches[0].clientY - s.y;
      if (!s.dir) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        s.dir = Math.abs(dx) > Math.abs(dy) * 1.5 ? 'h' : 'v';
      }
      if (s.dir === 'h' && s.main) s.main.style.transform = `translateX(${Math.max(-60, Math.min(60, dx * 0.35))}px)`;
    },
    { passive: true },
  );
  window.addEventListener('touchend', (e) => {
    if (!s) return;
    const cur = s;
    s = null;
    if (cur.dir !== 'h') return;
    const dx = e.changedTouches[0].clientX - cur.x;
    const dy = e.changedTouches[0].clientY - cur.y;
    const r = route();
    let to;
    if (r.name === 'app') {
      const ids = visibleTabs(r.pkg).map(([id]) => id);
      const i = ids.indexOf(r.tab) + (dx < 0 ? 1 : -1);
      to = i < 0 ? '#/' : ids[i] ? `#/app/${encodeURIComponent(r.pkg)}/${ids[i]}` : null; // 요약 탭에서 오른쪽으로 밀면 홈
    } else {
      // 홈의 '앱 | 수입 | 지출' 칸끼리
      const segs = homeSegs();
      to = segs[segs.findIndex(([sid]) => sid === r.name) + (dx < 0 ? 1 : -1)]?.[1] || null;
    }
    if (Math.abs(dx) < MIN || Math.abs(dx) < Math.abs(dy) * 1.5 || !to) return settle(cur.main);
    settle(cur.main); // 수입 탭처럼 새로 받아야 하면 그동안 제자리에
    S.swipeIn = dx < 0 ? 'right' : 'left';
    location.hash = to;
  });
  window.addEventListener('touchcancel', () => {
    if (s?.dir === 'h') settle(s.main);
    s = null;
  });
})();

if ('serviceWorker' in navigator && !window.PTT_TRIAL && !inApp) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
