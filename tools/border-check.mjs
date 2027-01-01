// 접경지역 목록 확인(2027-01-01 사용자 승인): 국가법령정보센터의 현행 '접경지역 지원 특별법 시행령' 제2조를 src/app/border.ts 와 견준다.
//   node tools/border-check.mjs            확인하고 판단만 출력(아무것도 쓰지 않는다)
//   node tools/border-check.mjs --write    src/app/border-check.ts 를 고치고, 정기 작업에 넘길 값(GITHUB_OUTPUT)을 쓴다
//   --force                                이번 달에 이미 확인했어도 다시 한다
// 처리: 같음 → 기준 달을 바꾸고 그대로라고 알림 / 늘거나 줄거나 묶음이 바뀜 → 알림만(문제와 기준 달은 그대로) / 못 읽음 → 알림만
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const SITE = 'https://www.law.go.kr/LSW/';
/** 접경지역 지원 특별법 시행령의 고정 번호(개정돼도 그대로 — 이 번호로 열면 현행 판이 나온다) */
const LAW_ID = '004784';
const LAW_NAME = '접경지역 지원 특별법 시행령';
const STATE = new URL('../src/app/border-check.ts', import.meta.url);

/** 본문 HTML → 한 줄 글 */
export const plain = (html) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');

/** 제2조 → ['강원특별자치도 철원군 1', …](1 = 제1항, 2 = 제2항). 모양이 다르면 던진다 */
export function parseLaw(text) {
  const art = text.match(/제2조\s*\(접경지역의 범위\)([\s\S]*?)제3조\s*\(/)?.[1] ?? text.match(/제2조\s*\(접경지역의 범위\)([\s\S]*?)제2장/)?.[1];
  if (!art) throw new Error('시행령에서 제2조(접경지역의 범위)를 찾지 못함');
  const body = art.replace(/<[^>]*>/g, ' ').split('③')[0].split(/[①②]/);
  if (body.length !== 3) throw new Error('시행령 제2조의 항 모양이 다름');
  const out = [];
  body.slice(1).forEach((para, k) => {
    const found = [...para.matchAll(/\d+\.\s*([가-힣]+(?:시|도))\s*:\s*([가-힣]+[시군](?:\s*,\s*[가-힣]+[시군])*)/g)];
    if (!found.length) throw new Error(`시행령 제2조 제${k + 1}항에서 시·군을 찾지 못함`);
    for (const [, sido, list] of found) for (const n of list.split(',')) out.push(`${sido} ${n.trim()} ${k + 1}`);
  });
  return out;
}

/** border.ts → 견줄 값 */
export const known = (regions) => regions.flatMap((r) => r.places.map((p) => `${r.law} ${p.ko} ${p.touch ? 1 : 2}`));

/** 판단(순수 함수). state = border-check.ts 의 값, ours·live = 위 두 함수의 값, law = 현행 대통령령 번호, month = '2027-02' */
export function judge(state, ours, live, law, month) {
  const added = live.filter((v) => !ours.includes(v)), gone = ours.filter((v) => !live.includes(v));
  if (!added.length && !gone.length && live.length === ours.length) {
    return { state: { checked: month, ran: month, law }, deploy: state.checked !== month, notes: [`바뀐 것이 없어요. 접경지역 ${live.length}곳이 그대로예요.\n사이트에는 '${month.slice(0, 4)}년 ${Number(month.slice(5))}월 기준'으로 나와요. 하실 일은 없어요.`] };
  }
  const say = (v) => { const [sido, n, k] = v.split(' '); return `${sido} ${n}(${k === '1' ? '북한과 맞닿은 곳' : '가까워서 지정한 곳'})`; };
  return { state: { ...state, ran: month }, deploy: false, notes: [`법에서 정한 접경지역이 바뀌었어요(대통령령 제${law}호).\n${[added.length && `새로 들어간 곳: ${added.map(say).join(', ')}`, gone.length && `빠진 곳: ${gone.map(say).join(', ')}`].filter(Boolean).join('\n') || '같은 곳이 두 번 적혀 있어요'}\n문제를 고쳐야 해요. 지금 문제는 그대로 나와요.`] };
}

/** 이번 달 확인을 이미 마쳤으면 쉰다(정기 작업은 달마다 이틀 연달아 돈다 — 첫날 못 읽었으면 다음 날 다시 한다) */
export const due = (state, month) => state.ran !== month;

/** border-check.ts 의 값 부분만 바꾼다(설명 주석은 그대로) */
export function stateText(src, s) {
  const body = `= {\n  checked: '${s.checked}',\n  ran: '${s.ran}',\n  law: ${s.law},\n};`;
  const out = src.replace(/= \{[^}]*\};/, () => body);
  if (!out.includes(body)) throw new Error('border-check.ts 의 모양이 달라 고치지 못함');
  return out;
}

async function get(url, opt = {}) {
  let err;
  for (let k = 0; k < 3; k++) {
    if (k) await new Promise((r) => setTimeout(r, 5000 * k));
    try {
      const r = await fetch(url, { ...opt, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; monthly-list-check)', ...opt.headers }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return { text: await r.text(), cookie: r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ') };
    } catch (e) { err = e; }
  }
  throw err;
}
async function fetchLaw() {
  const page = await get(`${SITE}lsInfoP.do?lsId=${LAW_ID}`);
  const val = (id) => page.text.match(new RegExp(`id="${id}"[^>]*value="([^"]*)"`))?.[1] ?? '';
  if (val('lsNm') !== LAW_NAME || !/^\d+$/.test(val('lsiSeq')) || !/^\d+$/.test(val('ancNo'))) throw new Error('법령 쪽의 모양이 다름');
  const body = await get(`${SITE}lsInfoR.do`, {
    method: 'POST', headers: { cookie: page.cookie, 'X-Requested-With': 'XMLHttpRequest', Referer: `${SITE}lsInfoP.do` },
    body: new URLSearchParams({ lsiSeq: val('lsiSeq'), efYd: val('frm_efYd'), chrClsCd: '010202', ancYnChk: '0', nwJoYnInfo: 'Y', efGubun: 'Y', vSct: '*' }),
  });
  return { law: Number(val('ancNo')), list: parseLaw(plain(body.text)) };
}

async function main() {
  const write = process.argv.includes('--write'), force = process.argv.includes('--force');
  const { BORDER_CHECK: state } = await import(STATE.href);
  const { BORDER } = await import(new URL('../src/app/border.ts', import.meta.url).href);
  const month = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 7);   // 한국 시각의 달
  let r = { state, deploy: false, notes: [] };
  if (!force && !due(state, month)) console.log(`${month} 확인은 이미 마침`);
  else {
    try {
      const { law, list } = await fetchLaw();
      console.log(`시행령: 대통령령 제${law}호, 접경지역 ${list.length}곳`);
      r = judge(state, known(BORDER), list, law, month);
    } catch (e) {
      r.notes = [`법령 자료를 읽지 못했어요. 사이트는 그대로예요.\n(${e.message})`];
    }
  }
  const src = fs.readFileSync(STATE, 'utf8').replace(/\r\n/g, '\n'), out = stateText(src, r.state);
  console.log(JSON.stringify({ ...r, changed: out !== src }, null, 2));
  if (!write) return;
  if (out !== src) fs.writeFileSync(STATE, out);
  if (process.env.GITHUB_OUTPUT) {
    const end = `END_${crypto.randomUUID()}`;
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${out !== src}\ndeploy=${r.deploy}\nnotes<<${end}\n${r.notes.join('\n\n')}\n${end}\n`);
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
