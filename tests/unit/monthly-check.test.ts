// 행정구역 · 교육과정 · 인구 확인(tools/monthly-check.mjs): 판단만 본다. 자료를 받지도, 파일을 쓰지도, 알림을 보내지도 않는다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { before, judgeAdmin, judgePeople, judgeSchool, newer, parseBoard, parseHistory, parsePeople, social } from '../../tools/monthly-check.mjs';

const read = (p: string) => fs.readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const row = (title: string, day: string) => `<tr><td>\n 385</td><td><a href="/x.do?bbsId=B&amp;nttId=1" onClick="f();">${title}</a></td><td>주민과</td><td>\n ${day}</td><td>20</td></tr>`;
const P = '행정기관(행정동) 및 관할구역(법정동) 변경내역';
const ROWS = parseBoard(`<table>${row(`${P}(2027.1.1. 시행)`, '2026.12.29.')}${row('주민등록증 안내', '2026.12.01.')}${row(`${P}(2026. 9. 30. 시행)`, '2026.09.29.')}</table>`);
const S = { ran: '2027-01', last: '2026-12-29' };

test('게시판: 행정구역 변경 공고만 고르고 등록일과 시행일을 읽는다. 모양이 다르면 던진다', () => {
  assert.deepEqual(ROWS.map((r) => [r.day, r.from]), [['2026-12-29', '2027-01-01'], ['2026-09-29', '2026-09-30']]);
  assert.throws(() => parseBoard('<table></table>'));
  assert.throws(() => parseBoard('<tr><a nttId=1>제목</a></tr>'));
});

test('행정구역: 새 공고와 새 경계 자료를 알리고, 지도에 아직 없는 공고는 달마다 적는다', () => {
  const same = judgeAdmin(S, '2026-10-01', ['2026-07-01', '2026-10-01'], ROWS, '2027-02');
  assert.match(same.note, /새 변경 공고가 없어요[\s\S]*1건\(2027년 1월 1일\)은 아직 지도에 없어요/);
  assert.deepEqual(same.state, { ran: '2027-02', last: '2026-12-29' });
  const neu = judgeAdmin({ ...S, last: '2026-12-01' }, '2026-10-01', ['2026-10-01', '2027-01-01'], ROWS, '2027-02');
  assert.match(neu.note, /새 변경 공고가 1건[\s\S]*2026년 12월 29일 등록[\s\S]*새 경계 자료\(2027년 1월 1일 기준\)/);
  assert.equal(neu.state.last, '2026-12-29');
  assert.match(judgeAdmin(S, '2027-01-01', ['2027-01-01'], ROWS, '2027-02').note, /그 뒤에 시행된 공고는 없어요/);
});

const li = (seq: string, no: string, day: string) => `<li><a onclick="admRulViewHst('N','${seq}');">초·중등학교 교육과정<div>[시행 2026. 3. 1.] [국가교육위원회고시 제${no}호, ${day}, 일부개정]</div></a></li>`;
test('교육과정: 기준 뒤의 고시 가운데 사회과를 고친 것만 알린다', () => {
  const h = parseHistory(li('3', '2026-1', '2026. 1. 21.') + li('2', '2024-3', '2024. 8. 16.') + li('1', '2024-1', '2024. 8. 16.'));
  assert.deepEqual(newer(h, '2024-3').map((x) => x.no), ['2026-1']);
  assert.throws(() => newer(h, '2099-9')); assert.throws(() => parseHistory('<ul></ul>'));
  assert.equal(social('【 별책 1 】총론, 【 별책 15 】즐거운 생활 부 칙 <제2022-33호> [별책 7]'), false);
  assert.equal(social('5. 사회과 교육과정은【별책 7】과 같습니다. 부 칙 <제1호>'), true);
  assert.throws(() => social('점검 중'));
  const s = { ran: '', notice: '2024-3' }, one = { no: '2026-1', day: '2026-01-21' };
  assert.match(judgeSchool(s, [{ ...one, social: false }], '2027-02').note, /바뀐 것이 없어요[\s\S]*제2026-1호\(2026년 1월 21일\)에는 사회과가 없어요/);
  const hit = judgeSchool(s, [{ ...one, social: true }], '2027-02');
  assert.match(hit.note, /바뀌었어요[\s\S]*대조해야 해요/);
  assert.deepEqual(hit.state, { ran: '2027-02', notice: '2024-3' });   // 사이트를 고칠 때까지 달마다 다시 알린다
});

const SIDO = Array.from({ length: 16 }, (_, i) => `"시도${i}  (${11 + i}00000000)","1,000"`).join('\n');
test('인구: 지난달 값이 나왔으면 알리고, 안 나왔으면 5일까지 기다린다. 12월 값이 나오면 바꿀 때라고 알린다', () => {
  assert.equal(before('2027-01'), '2026-12'); assert.equal(before('2027-11'), '2027-10');
  assert.equal(parsePeople('"행정구역"\n', '2026-12'), null);
  assert.equal(parsePeople(`"행정구역","2026년12월_계_총인구수"\n${SIDO}\n"시도0 종로구 (1111000000)","500"`, '2026-12'), 16000);
  assert.throws(() => parsePeople('"행정구역","다른 칸"\n', '2026-12')); assert.throws(() => parsePeople('<html>', '2026-12'));
  const s = { ran: '2026-12' };
  assert.deepEqual(judgePeople(s, null, null, '2027-01', 2), { state: s, note: '' });
  assert.match(judgePeople(s, null, null, '2027-01', 5).note, /2026년 12월 말 인구가 아직/);
  assert.match(judgePeople(s, 16000, '2026-11', '2027-01', 5).note, /전국 16,000명[\s\S]*2026년 11월 값이에요\. 2026년 12월 값으로 바꿀 때/);
  const feb = judgePeople(s, 16000, '2026-12', '2027-02', 2);
  assert.match(feb.note, /2027년 1월 말 인구[\s\S]*하실 일은 없어요/); assert.equal(feb.state.ran, '2027-02');
  assert.doesNotMatch(judgePeople(s, 16000, null, '2027-02', 2).note, /사이트/);
});

test('정기 작업: 세 가지를 확인하고 기록과 알림에 넣는다', () => {
  const yml = read('.github/workflows/heritage.yml'), s = JSON.parse(read('tools/monthly-check.json'));
  for (const x of ["'17 0 2,3,5 * *'", 'tools/monthly-check.mjs --write', 'border-check.ts tools/monthly-check.json', "steps.monthly.outputs.changed == 'true'", "needs.check.outputs.monthly != ''", '"$MONTHLY"']) assert.ok(yml.includes(x), x);
  assert.deepEqual(Object.keys(s), ['admin', 'school', 'people']);
});
