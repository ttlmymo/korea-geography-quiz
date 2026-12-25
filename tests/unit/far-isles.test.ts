// 정적 쪽 지도의 먼 섬 상자(2026-12-26, src/lib/far-isles.ts): 경북 울릉군이 지도에서 통째로 사라져 있던 일이 다시 생기지 않게.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import { FAR_ISLES, FAR_WIDEN, farBoxes, type FarIsle, type Ring } from '../../src/lib/far-isles.ts';

const root = path.join(import.meta.dirname, '../..');
const read = (rel: string) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const VER = (fs.readFileSync(path.join(root, 'src/consts.ts'), 'utf8').match(/DATA_VER\s*=\s*'([^']+)'/) ?? [])[1];
interface Svg { w: number; h: number; items: { id: string; d: string }[] }
const keys: string[] = read('src/data/sido.json').sidos.map((s: { key: string }) => s.key);
const svg = (k: string): Svg => read(`src/data/svg/${k}.json`);
const pts = (d: string) => [...d.matchAll(/(-?\d+) (-?\d+)/g)].map((m) => [+m[1], +m[2]]);

test('칸이 통째로 지도 범위 밖인 곳은 모두 먼 섬 상자 표에 있다', () => {
  for (const k of keys) {
    const s = svg(k);
    const gone = s.items.filter((it) => !pts(it.d).some(([x, y]) => x >= 0 && x <= s.w && y >= 0 && y <= s.h)).map((it) => it.id);
    assert.deepEqual([...new Set((FAR_ISLES[k] ?? []).map((f) => f.id))], gone, k);
  }
});

test('경북: 울릉도와 독도 상자가 넓힌 지도 안에 있고, 서로·육지와 겹치지 않고, 섬이 상자 안에 든다', () => {
  const s = svg('gyeongbuk'), edge = Math.round(s.w * 0.022);
  const polysOf = (F: FarIsle): Ring[] => {
    const t = read(F.src === 'sgg' ? `public/data/geo/${VER}/gyeongbuk-sgg.topo.json` : `public/data/geo/${VER}/emd/47940.topo.json`);
    const fc = feature(t, t.objects[F.src]) as unknown as { features: { properties: { sggId?: string }; geometry: { type: string; coordinates: unknown } }[] };
    return fc.features.filter((f) => F.src === 'emd' || f.properties.sggId === F.id).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates as Ring[]] : (f.geometry.coordinates as Ring[][])).map((p) => p[0]));
  };
  const right = s.w + edge + FAR_WIDEN;
  const boxes = farBoxes(FAR_ISLES.gyeongbuk, right, -edge, polysOf);
  assert.deepEqual(boxes.map((b) => b.ko), ['울릉도', '독도']);
  const land = s.items.filter((it) => it.id !== 'kr:sgg:47940').flatMap((it) => pts(it.d));
  for (const b of boxes) {
    assert.ok(b.x > 0 && b.x + b.w < right && b.y > -edge && b.y + b.h < s.h, `${b.ko} 상자가 지도 안`);
    assert.ok(!land.some(([x, y]) => x > b.x - 8 && y > b.y - 8 && y < b.y + b.h + 8), `${b.ko} 상자가 육지와 겹침`);
    const p = pts(b.d);
    assert.ok(p.length >= 12 && p.every(([x, y]) => x > b.x + 4 && x < b.x + b.w - 4 && y > b.y + 4 && y < b.capY - 12), `${b.ko} 가 상자의 이름 줄 위에 듦`);
  }
  assert.ok(boxes[0].y + boxes[0].h < boxes[1].y, '두 상자가 떨어져 있음');
  assert.equal(boxes[1].d.split('M').length - 1, 2, '독도는 동도·서도 두 섬');
});
