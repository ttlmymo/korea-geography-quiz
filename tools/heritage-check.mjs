// 세계유산 목록 확인(2027-01-01 사용자 승인): 유네스코 공개 자료의 우리나라 목록을 tools/heritage-list.json 과 견준다.
//   node tools/heritage-check.mjs            확인하고 판단만 출력(아무것도 쓰지 않는다)
//   node tools/heritage-check.mjs --write    src/app/heritage-check.ts 를 고치고, 정기 작업에 넘길 값(GITHUB_OUTPUT)을 쓴다
//   --force                                  이번 달에 이미 확인했어도 다시 한다
// 처리: 같음 → 기준 달을 바꾸고 그대로라고 알림 / 새 등재·범위나 이름 바뀜 → 알림만 / 하나 빠짐 → 다음 확인에서도 없으면 문제에서 뺌 / 여럿이 빠짐·자료를 못 읽음 → 알림만
// 새 등재·바뀜을 처리한 뒤에는 heritage-list.json 을 새 값으로 고친다(고치기 전에는 기준 달이 멈추고 달마다 알림이 온다)
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const API = 'https://data.unesco.org/api/explore/v2.1/catalog/datasets/whc001/records';
const STATE = new URL('../src/app/heritage-check.ts', import.meta.url);
const LIST = new URL('./heritage-list.json', import.meta.url);
/** 전 세계 유산 수가 이보다 적으면 자료가 덜 올라온 것으로 본다(2026-12 에 1273건) */
export const MIN_WORLD = 1200;

/** 유네스코 기록 하나 → 견줄 값 */
export const toRow = (r) => ({ site: Number(r.id_no), en: r.name_en, dates: r.secondary_dates ?? r.date_inscribed, parts: r.components_count, danger: String(r.danger) === 'true' });

/**
 * 판단(순수 함수). state = heritage-check.ts 의 값, known = heritage-list.json, rows = 유네스코의 우리나라 기록, world = 전 세계 기록 수, month = '2027-02'
 * 돌려주는 값: state(새 상태) · deploy(사이트를 다시 올릴까) · notes(알림 글)
 */
export function judge(state, known, rows, world, month) {
  const stop = (why) => ({ state, deploy: false, notes: [`유네스코 자료가 이상해서 이번에는 넘어갔어요. 사이트는 그대로예요.\n(${why})`] });
  if (!(world >= MIN_WORLD)) return stop(`전 세계 기록이 ${world}건뿐이에요`);
  if (rows.some((r) => !Number.isInteger(r.site) || !r.en)) return stop('번호나 이름이 빈 기록이 있어요');
  const live = new Map(rows.map((r) => [r.site, r]));
  if (live.size !== rows.length) return stop('같은 번호가 두 번 나와요');
  const expect = known.filter((k) => !state.removed.includes(k.site));
  const gone = expect.filter((k) => !live.has(k.site));
  if (gone.length > 1) return stop(`우리나라 유산 ${gone.length}건이 한꺼번에 안 보여요: ${gone.map((k) => k.ko).join(', ')}`);

  const notes = [];
  const added = rows.filter((r) => !expect.some((k) => k.site === r.site));
  for (const r of added) {
    const back = known.find((k) => k.site === r.site);
    notes.push(back
      ? `문제에서 뺐던 유산이 목록에 다시 있어요: ${back.ko}\n문제를 되살릴지 확인이 필요해요.`
      : `우리나라 세계유산이 새로 등재됐어요: ${r.en} (${r.dates})\n문제를 만들어야 해요. 지금 문제는 그대로 나와요.\nhttps://whc.unesco.org/en/list/${r.site}`);
  }
  const changed = [];
  for (const k of expect) {
    const r = live.get(k.site);
    if (!r) continue;
    const d = [['이름', k.en, r.en], ['등재·변경 연도', k.dates, r.dates], ['구성 유산 수', k.parts, r.parts], ['위험에 처한 유산', k.danger ? '예' : '아니오', r.danger ? '예' : '아니오']].filter(([, a, b]) => a !== b);
    if (d.length) { changed.push(k); notes.push(`세계유산 내용이 바뀌었어요: ${k.ko}\n${d.map(([n, a, b]) => `${n}: ${a} → ${b}`).join('\n')}\n문제를 고쳐야 하는지 확인이 필요해요.`); }
  }

  let removed = state.removed, missing = [];
  if (gone.length) {
    const g = gone[0];
    if (state.missing.includes(g.site)) {
      removed = [...removed, g.site];
      notes.push(`세계유산 목록에서 빠진 것을 두 번 확인해서 문제에서 뺐어요: ${g.ko}\n사이트의 다른 글에도 세계유산이라고 적힌 곳이 있는지 확인이 필요해요.`);
    } else {
      missing = [g.site];
      notes.push(`세계유산 목록에서 안 보이는 유산이 있어요: ${g.ko}\n다음 확인에서도 없으면 문제에서 뺄게요.`);
    }
  }
  const same = !added.length && !changed.length && !missing.length;
  // 그대로여도 달마다 알린다(2027-01-01 사용자 지시): 알림이 안 오면 확인이 멈춘 것을 알 수 있다
  if (!notes.length) notes.push(`바뀐 것이 없어요. 우리나라 세계유산 ${rows.length}건이 그대로예요.\n사이트에는 '${month.slice(0, 4)}년 ${Number(month.slice(5))}월 기준'으로 나와요. 하실 일은 없어요.`);
  const next = { checked: same ? month : state.checked, ran: month, missing, removed };
  return { state: next, deploy: next.checked !== state.checked || removed.length !== state.removed.length, notes };
}

/** 이번 달 확인을 이미 마쳤고 다시 볼 것도 없으면 쉰다(정기 작업은 달마다 이틀 연달아 돈다) */
export const due = (state, month) => state.ran !== month || state.missing.length > 0;

/** heritage-check.ts 의 값 부분만 바꾼다(설명 주석은 그대로) */
export function stateText(src, s) {
  const body = `= {\n  checked: '${s.checked}',\n  ran: '${s.ran}',\n  missing: [${s.missing.join(', ')}],\n  removed: [${s.removed.join(', ')}],\n};`;
  const out = src.replace(/= \{[^}]*\};/, () => body);
  if (!out.includes(body)) throw new Error('heritage-check.ts 의 모양이 달라 고치지 못함');
  return out;
}

async function getJson(url) {
  let err;
  for (let k = 0; k < 3; k++) {
    if (k) await new Promise((r) => setTimeout(r, 5000 * k));
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) { err = e; }
  }
  throw err;
}
async function fetchRows() {
  const world = (await getJson(`${API}?limit=1&select=id_no`)).total_count;
  const q = new URLSearchParams({ where: 'iso_codes="KR"', limit: '100', select: 'id_no,name_en,date_inscribed,secondary_dates,components_count,danger,iso_codes' });
  const j = await getJson(`${API}?${q}`);
  if (j.total_count !== j.results.length) throw new Error(`기록 ${j.total_count}건 가운데 ${j.results.length}건만 받음`);
  return { world, rows: j.results.map(toRow) };
}

async function main() {
  const write = process.argv.includes('--write'), force = process.argv.includes('--force');
  const { HERITAGE_CHECK: state } = await import(STATE.href);
  const known = JSON.parse(fs.readFileSync(LIST, 'utf8'));
  const month = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 7);   // 한국 시각의 달
  let r = { state, deploy: false, notes: [] };
  if (!force && !due(state, month)) console.log(`${month} 확인은 이미 마침`);
  else {
    try {
      const { world, rows } = await fetchRows();
      console.log(`유네스코: 전 세계 ${world}건, 우리나라 ${rows.length}건`);
      r = judge(state, known, rows, world, month);
    } catch (e) {
      r.notes = [`유네스코 자료를 읽지 못했어요. 사이트는 그대로예요.\n(${e.message})`];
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
