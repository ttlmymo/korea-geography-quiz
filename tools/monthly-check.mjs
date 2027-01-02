// 행정구역 · 교육과정 · 인구를 달마다 한 번 확인해 알린다(2027-01-02 사용자 승인). 사이트는 고치지 않는다 — 고치는 일은 사용자에게 보여 준 뒤에 한다.
//   node tools/monthly-check.mjs            확인하고 출력만(아무것도 쓰지 않는다)
//   node tools/monthly-check.mjs --write    tools/monthly-check.json 을 고치고, 정기 작업에 넘길 값(GITHUB_OUTPUT)을 쓴다
//   --force                                 이번 달에 이미 확인했어도 다시 한다
// 행정구역: 행정안전부 주민과 게시판의 '변경내역' 공고와 경계 원자료(vuski/admdongkor)의 새 판. 견주는 기준은 src/consts.ts DATA_VER
// 교육과정: 국가법령정보센터의 '초·중등학교 교육과정' 연혁에서 notice 뒤에 나온 고시가 사회과(별책 7)를 고쳤는지. 새 고시와 대조해 사이트를 고쳤으면 notice 를 올린다
// 인구: 지난달 말 주민등록 인구가 나왔는지. 공표는 매월 1일 12시 뒤, 쉬는 날이면 다음 평일이라 2·3일에 없으면 기다렸다가 5일에 알린다
// ran = 마친 달. 못 읽으면 적지 않아 다음 날 다시 한다
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const STATE = new URL('./monthly-check.json', import.meta.url), CONSTS = new URL('../src/consts.ts', import.meta.url), ASOF = new URL('../src/app/people-asof.ts', import.meta.url);
const BOARD = 'https://www.mois.go.kr/frt/bbs/type001/commonSelectBoardList.do?bbsId=BBSMSTR_000000000052';
const LAW = 'https://www.law.go.kr/LSW/';
/** 연혁을 여는 고시 번호(제2026-1호). 어느 판으로 열어도 연혁 전체가 나온다 */
const SCHOOL_SEQ = '2100000273516';

const plain = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const iso = (y, m, d) => `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
const ko = (day) => { const [y, m, d] = day.split('-').map(Number); return d ? `${y}년 ${m}월 ${d}일` : `${y}년 ${m}월`; };
const list = (xs, max = 8) => xs.slice(0, max).map((x) => `- ${x}`).join('\n') + (xs.length > max ? `\n- 그 밖에 ${xs.length - max}건` : '');

/** 게시판 목록 → [{ day 등록일, title, from 시행일(제목에 없으면 null) }]. 행정구역 변경 공고만. 목록의 모양이 다르면 던진다 */
export function parseBoard(html) {
  const rows = [...html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([, r]) => r).filter((r) => r.includes('nttId='));
  if (!rows.length) throw new Error('게시판에서 글 목록을 찾지 못함');
  return rows.map((r) => {
    const title = plain(r.match(/<a [^>]*nttId=\d+[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? ''), day = r.match(/>\s*(20\d\d)\.(\d\d)\.(\d\d)\.?\s*</);
    if (!title || !day) throw new Error('게시판 줄의 모양이 다름');
    const from = title.match(/(20\d\d)\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*시행/);
    return { day: iso(day[1], day[2], day[3]), title, from: from && iso(from[1], from[2], from[3]) };
  }).filter((x) => /(행정기관|행정동|관할구역)/.test(x.title) && /변경/.test(x.title));
}

/** map = 지도 경계의 날짜, vers = 경계 원자료의 판들, rows = 공고 */
export function judgeAdmin(s, map, vers, rows, month) {
  const fresh = rows.filter((r) => r.day > s.last), wait = rows.filter((r) => r.from && r.from > map).sort((a, b) => a.from.localeCompare(b.from));
  const ver = vers.filter((v) => v > map).sort().at(-1);
  const notes = [fresh.length ? `새 변경 공고가 ${fresh.length}건 나왔어요.\n${list(fresh.map((r) => `${r.title} · ${ko(r.day)} 등록`))}\n공고: ${BOARD}` : '새 변경 공고가 없어요.'];
  if (ver) notes.push(`새 경계 자료(${ko(ver)} 기준)가 나왔어요. 지도를 새 행정구역으로 바꿀 수 있어요.`);
  notes.push(`지금 지도는 ${ko(map)} 기준이에요. ${wait.length ? `그 뒤에 시행된 공고 ${wait.length}건(${wait.map((r) => ko(r.from)).join(', ')})은 아직 지도에 없어요.${ver ? '' : ' 새 경계 자료가 나오면 알려 드릴게요.'}` : '그 뒤에 시행된 공고는 없어요.'}`);
  return { state: { ran: month, last: rows.reduce((a, r) => (r.day > a ? r.day : a), s.last) }, note: notes.join('\n') };
}

/** 연혁 → 새것부터 [{ seq, no '2026-1', day 고시일 }] */
export function parseHistory(html) {
  const out = [...html.matchAll(/admRulViewHst\('[^']*',\s*'(\d+)'\)[\s\S]*?고시\s*제([\d-]+)호,\s*(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\./g)].map(([, seq, no, y, m, d]) => ({ seq, no, day: iso(y, m, d) }));
  if (!out.length) throw new Error('고시 연혁을 찾지 못함');
  return out;
}
/** notice 보다 뒤에 나온 고시 */
export function newer(history, notice) {
  const i = history.findIndex((h) => h.no === notice);
  if (i < 0) throw new Error(`연혁에서 제${notice}호를 찾지 못함`);
  return history.slice(0, i).filter((h) => h.day >= history[i].day);
}
/** 고시 본문이 사회과 별책을 고쳤는가. 본문의 모양이 다르면 던진다 */
export function social(text) {
  const body = text.split(/부\s*칙\s*</)[0];
  if (!/별책\s*\d/.test(body)) throw new Error('고시 본문에서 별책 목록을 찾지 못함');
  return /별책\s*7\s*】|별책\s*7\s*\]|사회과 교육과정/.test(body);
}
/** after = notice 뒤의 고시들({ no, day, social }) */
export function judgeSchool(s, after, month) {
  const hit = after.filter((h) => h.social);
  const say = (h) => `제${h.no}호(${ko(h.day)})`;
  return { state: { ...s, ran: month }, note: hit.length
    ? `사회과 교육과정이 바뀌었어요: 고시 ${hit.map(say).join(', ')}\n'교육과정으로 공부하기'의 단원과 데이터 출처를 새 고시와 대조해야 해요. 지금 화면은 그대로예요.`
    : `사회과 교육과정은 바뀐 것이 없어요(제${s.notice}호 그대로).${after.length ? `\n그 뒤에 나온 고시 ${after.map(say).join(', ')}에는 사회과가 없어요.` : ''} 하실 일은 없어요.` };
}

export const before = (month) => { const [y, m] = month.split('-').map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`; };
/** 인구 표 → 전국 인구. 아직 나오지 않은 달은 null, 모양이 다르면 던진다 */
export function parsePeople(csv, month) {
  const rows = csv.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim()).map((l) => [...l.matchAll(/"([^"]*)"/g)].map((m) => m[1]));
  const [y, m] = month.split('-');
  if (rows.length === 1 && rows[0].join() === '행정구역') return null;
  if (rows[0]?.[0] !== '행정구역' || rows[0]?.[1] !== `${y}년${m}월_계_총인구수`) throw new Error('인구 표의 칸이 다름');
  const top = rows.slice(1).filter((r) => /\(\d{2}0{8}\)\s*$/.test(r[0]) && !/\(0{10}\)/.test(r[0])).map((r) => Number(r[1].replace(/,/g, '')));
  if (top.length < 15 || top.some((n) => !Number.isSafeInteger(n) || n <= 0)) throw new Error('인구 표에서 시·도를 찾지 못함');
  return top.reduce((a, b) => a + b, 0);
}
/** total = 지난달 말 인구(없으면 null), asof = 사이트 인구 지도의 기준 달(지도가 없으면 null), day = 오늘 며칠. 기다리는 날은 note 가 빈 글 */
export function judgePeople(s, total, asof, month, day) {
  const last = before(month), dec = `${Number(month.slice(0, 4)) - 1}-12`;
  if (total === null) return { state: s, note: day < 5 ? '' : `${ko(last)} 말 인구가 아직 나오지 않았어요.` };
  const old = asof && asof < dec;
  return { state: { ran: month }, note: `${ko(last)} 말 인구가 나왔어요. 전국 ${total.toLocaleString('ko-KR')}명이에요.${!asof ? '' : old
    ? `\n사이트의 인구 지도는 아직 ${ko(asof)} 값이에요. ${ko(dec)} 값으로 바꿀 때가 됐어요.`
    : `\n사이트의 인구 지도는 해마다 12월 말 값을 써요(지금 ${ko(asof)}). 하실 일은 없어요.`}` };
}

async function get(url, opt = {}) {
  let err;
  for (let k = 0; k < 3; k++) {
    if (k) await new Promise((r) => setTimeout(r, 5000 * k));
    try {
      const r = await fetch(url, { ...opt, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; monthly-list-check)', ...opt.headers }, signal: AbortSignal.timeout(40000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.arrayBuffer();
    } catch (e) { err = e; }
  }
  throw err;
}
const text = async (url, opt) => new TextDecoder().decode(await get(url, opt));

const CHECKS = {
  admin: async (s, month) => {
    const v = fs.readFileSync(CONSTS, 'utf8').match(/DATA_VER = 'kr-(\d{4})(\d\d)(\d\d)\./);
    if (!v) throw new Error('consts.ts 에서 DATA_VER 를 찾지 못함');
    const map = iso(v[1], v[2], v[3]), rows = [];
    for (let p = 1; p <= 6; p++) {   // 지도의 날짜와 지난 확인 날짜보다 앞선 공고가 나올 때까지
      const html = await text(`${BOARD}&pageIndex=${p}`), got = parseBoard(html);
      rows.push(...got);
      const days = [...html.matchAll(/>\s*(20\d\d)\.(\d\d)\.(\d\d)\.?\s*</g)].map(([, y, m, d]) => iso(y, m, d)).sort();
      if (days[0] < map && days[0] < s.last) break;
    }
    const dirs = JSON.parse(await text('https://api.github.com/repos/vuski/admdongkor/contents', process.env.GITHUB_TOKEN ? { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } } : {}));
    const vers = dirs.map((d) => d.name.match(/^ver(\d{4})(\d\d)(\d\d)$/)).filter(Boolean).map(([, y, m, d]) => iso(y, m, d));
    if (!vers.includes(map)) throw new Error('경계 자료의 판 목록이 다름');
    return judgeAdmin(s, map, vers, rows, month);
  },
  school: async (s, month) => {
    const after = newer(parseHistory(await text(`${LAW}admRulHstListR.do?admRulSeq=${SCHOOL_SEQ}`)), s.notice);
    for (const h of after) h.social = social(plain(await text(`${LAW}admRulInfoR.do?admRulSeq=${h.seq}`)));
    return judgeSchool(s, after, month);
  },
  people: async (s, month, day) => {
    const last = before(month), [y, m] = last.split('-');
    const csv = new TextDecoder('euc-kr', { fatal: true }).decode(await get('https://jumin.mois.go.kr/downloadCsvAge.do?searchYearMonth=month&xlsStats=2', {
      method: 'POST', headers: { Referer: 'https://jumin.mois.go.kr/ageStatMonth.do' },
      body: new URLSearchParams({
        sltOrgType: '1', sltOrgLvl1: 'A', sltOrgLvl2: '', sltUndefType: '', sum: 'sum', sltArgTypes: '5', sltArgTypeA: '0', sltArgTypeB: '100',
        searchYearStart: y, searchMonthStart: m, searchYearEnd: y, searchMonthEnd: m, sltOrderType: '1', sltOrderValue: 'ASC', category: 'month',
      }),
    }));
    const asof = fs.existsSync(ASOF) ? (await import(ASOF.href)).PEOPLE_AS : null;
    return judgePeople(s, parsePeople(csv, last), asof, month, day);
  },
};
const NAME = { admin: '행정구역', school: '교육과정', people: '인구' };

async function main() {
  const write = process.argv.includes('--write'), force = process.argv.includes('--force');
  const old = fs.readFileSync(STATE, 'utf8').replace(/\r\n/g, '\n'), state = JSON.parse(old), notes = [];
  const now = new Date(Date.now() + 9 * 3600e3).toISOString(), month = now.slice(0, 7), day = Number(now.slice(8, 10));   // 한국 시각
  for (const k of Object.keys(CHECKS)) {
    if (!force && state[k].ran === month) { console.log(`${NAME[k]}: ${month} 확인은 이미 마침`); continue; }
    try {
      const r = await CHECKS[k](state[k], month, day);
      state[k] = r.state;
      if (r.note) notes.push(`■ ${NAME[k]}\n${r.note}`); else console.log(`${NAME[k]}: 아직 나오지 않아 기다림`);
    } catch (e) { notes.push(`■ ${NAME[k]}\n자료를 읽지 못했어요. 사이트는 그대로예요.\n(${e.message})`); }
  }
  const out = `{\n${Object.entries(state).map(([k, v]) => `  "${k}": { ${Object.entries(v).map(([a, b]) => `"${a}": ${JSON.stringify(b)}`).join(', ')} }`).join(',\n')}\n}\n`;
  console.log(notes.join('\n\n')); console.log(out);
  if (!write) return;
  if (out !== old) fs.writeFileSync(STATE, out);
  if (process.env.GITHUB_OUTPUT) {
    const end = `END_${crypto.randomUUID()}`;
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${out !== old}\nnotes<<${end}\n${notes.join('\n\n')}\n${end}\n`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
