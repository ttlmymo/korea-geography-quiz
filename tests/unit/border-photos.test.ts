// 접경지역의 사진과 '왜 생겼을까요?'(2027-01-02, public/data/border-photos.json · public/photos/border · border-study.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BORDER_CHECK } from '../../src/app/border-check.ts';
import { BORDER, BORDER_TOTAL } from '../../src/app/border.ts';
import { DATA } from '../../src/app/border-study.ts';
import { PHOTO_MAX, capOf, photoKey, photosHtml, type PhotoFile } from '../../src/app/ui/photos.ts';

const at = (p: string) => new URL(`../../public/${p}`, import.meta.url);
const file = JSON.parse(fs.readFileSync(at('data/border-photos.json'), 'utf8')) as PhotoFile;
// 분단과 이어지는 사진을 찾지 못해 설명만 두는 곳(사용자 승인 2027-01-02)
const NONE = ['춘천시', '인제군', '김포시', '고양시', '양주시', '포천시'];

test('접경지역 사진 목록: 사진이 없는 여섯 곳을 빼고 모두 있으며, 폴더는 그 시·군·구 번호이고 1~30장이다', () => {
  const places = BORDER.flatMap((r) => r.places).filter((p) => !NONE.includes(p.ko));
  assert.equal(places.length + NONE.length, BORDER_TOTAL);
  assert.deepEqual(Object.keys(file).sort(), [...places.map((p) => p.ko), 'why'].sort());
  for (const p of places) {
    assert.equal(file[p.ko].dir, `border/${p.id.split(':')[2]}`);
    assert.ok(file[p.ko].photos.length >= 1 && file[p.ko].photos.length <= PHOTO_MAX, p.ko);
    assert.ok(DATA.items.some((o) => photoKey(o) === p.ko));
  }
});

test('접경지역 사진 목록: 제목이 두 말로 있고 영문 칸에는 한글이 없으며, 관광공사 사진은 제1유형과 찍은 이가 있다', () => {
  for (const [k, s] of Object.entries(file)) for (const [title, org, by, byEn, type, titleEn] of s.photos) {
    assert.ok(title.trim() && titleEn && !/[가-힣]/.test(titleEn + byEn), `${k} ${title}`);
    if (org === 'k') assert.ok(type === 1 && by && byEn && !/관광공사|Korea Tourism/.test(by + byEn), `${k} ${title} ${by} ${byEn}`);
    else assert.ok(org === 'n' && k === 'why', k);
  }
});

test('접경지역 사진 파일: 목록과 폴더가 꼭 같고 모두 webp 이며 너무 크지 않다', () => {
  assert.deepEqual(fs.readdirSync(at('photos/border')).sort(), Object.values(file).map((s) => s.dir.split('/')[1]).sort());
  for (const s of Object.values(file)) {
    const want = s.photos.flatMap((_, i) => [`${i + 1}.webp`, `${i + 1}s.webp`]).sort();
    assert.deepEqual(fs.readdirSync(at(`photos/${s.dir}`)).sort(), want, s.dir);
    for (const f of want) {
      const b = fs.readFileSync(at(`photos/${s.dir}/${f}`));
      assert.equal(b.toString('latin1', 8, 12), 'WEBP', `${s.dir}/${f}`);
      assert.ok(b.length < (f.endsWith('s.webp') ? 40_000 : 500_000), `${s.dir}/${f} ${b.length}`);
    }
  }
});

test('작은 사진 밑에 곳 이름이 나온다(세계유산 사진에는 없다)', () => {
  const html = photosHtml('/', file['철원군'], 0, '철원군', false);
  assert.match(html, /src="\/photos\/border\/51780\/1s\.webp"/);
  assert.match(html, /<small>노동당사<\/small>/);
  assert.equal(capOf(['가', 'h', '', '', 1]), '');
});

test('왜 생겼을까요?: 해의 차례대로이고 두 말에 글이 있으며, 마지막은 지금의 곳 수와 해다', () => {
  const why = DATA.why!;
  assert.deepEqual(why.map((w) => w.year), [1945, 1950, 1951, 1953, 1954, 2000, 2011, 2025]);
  for (const w of why) {
    assert.ok(w.ko && w.en && !/[가-힣]/.test(w.en));
    if (w.photo !== undefined) assert.ok(file.why.photos[w.photo]);
  }
  // 접경지역이 바뀌면(tools/border-check.mjs) 마지막 줄도 함께 고친다
  assert.ok(why.at(-1)!.ko.includes(`${BORDER_TOTAL}곳`) && why.at(-1)!.en.includes(`${BORDER_TOTAL}`));
  const last = Math.max(...BORDER.flatMap((r) => r.places.map((p) => p.since?.[0] ?? 0)));
  assert.equal(why.at(-1)!.year, last);
  assert.ok(Number(BORDER_CHECK.checked.slice(0, 4)) >= last);
});
