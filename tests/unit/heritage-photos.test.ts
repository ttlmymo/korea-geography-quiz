// 세계유산 사진(2027-01-02, public/data/heritage-photos.json · public/photos/heritage · ui/photos.ts)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ITEMS } from '../../src/app/heritage-study.ts';
import { PHOTO_MAX, photoKey, photosHtml, type PhotoFile } from '../../src/app/ui/photos.ts';

const at = (p: string) => new URL(`../../public/${p}`, import.meta.url);
const file = JSON.parse(fs.readFileSync(at('data/heritage-photos.json'), 'utf8')) as PhotoFile;

test('사진 목록: 유산마다 하나씩 있고, 한 곳에 1~30장이며, 이름이 겹치지 않는다', () => {
  assert.deepEqual(Object.keys(file).sort(), ITEMS.map(photoKey).sort());
  assert.equal(new Set(Object.values(file).map((s) => s.dir)).size, ITEMS.length);
  for (const [k, s] of Object.entries(file)) assert.ok(s.photos.length >= 1 && s.photos.length <= PHOTO_MAX, `${k} ${s.photos.length}`);
});

test('사진 목록: 출처 표시(제1유형)나 자유 이용(제0유형)만 있고, 제목·기관이 있으며, 영문 칸에는 한글이 없다', () => {
  for (const [k, s] of Object.entries(file)) for (const [title, org, by, byEn, type] of s.photos) {
    assert.ok(type === 1 || type === 0, k);
    assert.ok(org === 'k' || org === 'h', k);
    assert.ok(title.trim() && !/출처|촬영|미술 \d{4}|[<>_]/.test(title), `${k}: ${title}`);
    assert.ok(!/[가-힣]/.test(byEn) && !!by === !!byEn, `${k}: ${by} / ${byEn}`);
    if (org === 'k') assert.ok(by, `${k}: 찍은 이`);
  }
});

test('사진 파일: 목록과 폴더가 꼭 같고(큰 것·작은 것), 모두 webp 이며 너무 크지 않다', () => {
  assert.deepEqual(fs.readdirSync(at('photos/heritage')).sort(), Object.values(file).map((s) => s.dir).sort());
  for (const s of Object.values(file)) {
    const want = s.photos.flatMap((_, i) => [`${i + 1}.webp`, `${i + 1}s.webp`]).sort();
    assert.deepEqual(fs.readdirSync(at(`photos/heritage/${s.dir}`)).sort(), want, s.dir);
    for (const f of want) {
      const p = at(`photos/heritage/${s.dir}/${f}`), b = Buffer.alloc(12), fd = fs.openSync(p, 'r');
      fs.readSync(fd, b, 0, 12, 0);
      fs.closeSync(fd);
      assert.equal(b.toString('latin1', 8, 12), 'WEBP', `${s.dir}/${f}`);
      assert.ok(fs.statSync(p).size < (f.endsWith('s.webp') ? 40_000 : 500_000), `${s.dir}/${f} ${fs.statSync(p).size}`);
    }
  }
});

test('작은 사진 칸: 처음에는 여섯 장과 모두 보기, 펼치면 전부. 사진이 없으면 아무것도 그리지 않는다', () => {
  const set = { dir: '02', photos: Array.from({ length: 9 }, () => ['가', 'k', '나', 'B', 1] as [string, 'k', string, string, 1]) };
  const n = (h: string) => h.split('data-sd="photo"').length - 1;
  const shut = photosHtml('/', set, 1, '불국사', false), open = photosHtml('/', set, 1, '불국사', true);
  assert.equal(n(shut), 6);
  assert.match(shut, /사진 9장 모두 보기/);
  assert.match(shut, /src="\/photos\/heritage\/02\/1s\.webp"/);
  assert.equal(n(open), 9);
  assert.ok(!open.includes('data-sd="photos"'));
  assert.equal(photosHtml('/', undefined, 1, '불국사', false), '');
});
