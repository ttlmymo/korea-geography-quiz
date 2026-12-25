// 서울 구 쪽 지도 글의 '무엇이 어느 동에 있다'(src/data/seoul-map-notes.ts 의 marks)를 대조한다: OpenStreetMap 의 자리를 원본 행정동 경계에 맞춰 본다.
// 대조에만 쓴다 — 좌표도 결과도 사이트에 싣지 않는다(OSM 은 ODbL). 요청은 1.25초에 하나, 답은 .cache 에 저장해 다시 묻지 않는다.
// 원본 경계(.cache/admdongkor-…)가 있어야 해서 CI 에서는 돌지 않는다. 글이나 경계 판이 바뀌면 손으로 돌린다: node tools/check-dong-marks.mjs
import fs from 'node:fs';
import path from 'node:path';
import { MAP_NOTES } from '../src/data/seoul-map-notes.ts';

const RAW = '.cache/admdongkor-20261001/HangJeongDong_ver20261001.geojson', KEEP = '.cache/landmarks-osm-dong';
/** 자리가 점이면 동 안쪽으로 이만큼(m) 들어와 있어야 하고, 도형이면 이 몫이 그 동에 들어야 한다 */
const MIN_M = 9, MIN_SHARE = 0.5;
const NOISE = /^(shop|amenity\/(restaurant|cafe|fast_food|bar|pub|bank|atm|pharmacy|convenience)|highway|office|craft)/;
if (!fs.existsSync(RAW)) { console.error(`원본 경계가 없음: ${RAW}`); process.exit(2); }
fs.mkdirSync(KEEP, { recursive: true });
const KX = 111320 * Math.cos((37.5 * Math.PI) / 180), KY = 110570;
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [p, q] = r[j]; if ((b > y) !== (q > y) && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };
const inPoly = (P, x, y) => P.some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)));
const D = JSON.parse(fs.readFileSync(RAW, 'utf8')).features.filter((f) => f.properties.sido === '11').map((f) => ({ sgg: f.properties.sgg, name: f.properties.adm_nm.split(' ').pop(), P: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates }));
/** 경계까지의 거리(m) */
const edge = (P, x, y) => { let m = Infinity; for (const p of P) for (const r of p) for (let i = 1; i < r.length; i++) { const ax = (r[i - 1][0] - x) * KX, ay = (r[i - 1][1] - y) * KY, bx = (r[i][0] - x) * KX, by = (r[i][1] - y) * KY, L = (bx - ax) ** 2 + (by - ay) ** 2, t = L ? Math.max(0, Math.min(1, -(ax * (bx - ax) + ay * (by - ay)) / L)) : 0; m = Math.min(m, Math.hypot(ax + t * (bx - ax), ay + t * (by - ay))); } return m; };
let last = 0;
async function ask(q) {
  const f = path.join(KEEP, `${encodeURIComponent(q)}.json`);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const w = last + 1250 - Date.now(); if (w > 0) await new Promise((o) => setTimeout(o, w)); last = Date.now();
  const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&limit=6&countrycodes=kr&viewbox=126.75,37.71,127.20,37.42&bounded=1&polygon_geojson=1&polygon_threshold=0.0001&accept-language=ko`, { headers: { 'User-Agent': 'chaeumjido-factcheck/1.0 (one-off landmark check)' } });
  if (!r.ok) throw new Error(`${q}: HTTP ${r.status}`);
  const j = await r.json(); fs.writeFileSync(f, JSON.stringify(j)); return j;
}
let bad = 0, n = 0;
for (const note of MAP_NOTES) for (const [q, dong] of note.marks) {
  n++;
  const d = D.find((x) => note.id.endsWith(`:${x.sgg}`) && x.name === dong);
  if (!d) { bad++; console.log(`X ${note.id} ${q}: 원본 경계에 ${dong} 이 없음`); continue; }
  const got = (await ask(q)).filter((x) => !NOISE.test(`${x.category}/${x.type}`)).map((x) => {
    const g = x.geojson, poly = g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : null;
    if (!poly) return { t: `${x.name} ${x.type}`, ok: inPoly(d.P, +x.lon, +x.lat) && edge(d.P, +x.lon, +x.lat) >= MIN_M, v: `${inPoly(d.P, +x.lon, +x.lat) ? '안쪽' : '바깥'} ${Math.round(edge(d.P, +x.lon, +x.lat))}m` };
    const xs = poly.flatMap((p) => p[0].map((c) => c[0])), ys = poly.flatMap((p) => p[0].map((c) => c[1])), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let all = 0, hit = 0;
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const X = x0 + ((x1 - x0) * (i + 0.5)) / 40, Y = y0 + ((y1 - y0) * (j + 0.5)) / 40; if (inPoly(poly, X, Y)) { all++; if (inPoly(d.P, X, Y)) hit++; } }
    return { t: `${x.name} ${x.type}`, ok: all > 0 && hit / all >= MIN_SHARE, v: `${Math.round((hit / Math.max(all, 1)) * 100)}%` };
  });
  const top = got.find((x) => x.ok);
  if (!top) { bad++; console.log(`X ${note.id} ${q} → ${dong}: ${got.map((x) => `${x.t} ${x.v}`).join(' / ') || '못 찾음'}`); } else if (process.argv.includes('--all')) console.log(`  ${q} → ${dong}: ${top.t} ${top.v}`);
}
console.log(`명소 ${n}곳 가운데 어긋남 ${bad}`);
process.exit(bad ? 1 : 0);
