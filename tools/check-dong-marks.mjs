// 시·군·구 쪽 지도 글의 '무엇이 어느 동에 있다'(src/data/*-map-notes.ts 의 marks)를 대조한다: OpenStreetMap 의 자리를 원본 행정동 경계에 맞춰 본다.
// 대조에만 쓴다 — 좌표도 결과도 사이트에 싣지 않는다(OSM 은 ODbL). 요청은 1.25초에 하나, 답은 .cache 에 저장해 다시 묻지 않는다.
// 원본 경계(.cache/admdongkor-…)가 있어야 해서 CI 에서는 돌지 않는다. 글이나 경계 판이 바뀌면 손으로 돌린다: node tools/check-dong-marks.mjs [지역 키 …] [--all]
import fs from 'node:fs';
import path from 'node:path';
import { NOTES_BY_REGION } from '../src/data/map-notes.ts';

const RAW = '.cache/admdongkor-20261001/HangJeongDong_ver20261001.geojson', KEEP = '.cache/landmarks-osm-dong';
/** 자리가 점이면 동 안쪽으로 이만큼(m) 들어와 있어야 하고(바닷가 가장자리면 다른 동에서 이만큼 떨어져 있으면 된다), 도형이면 이 몫이 그 동에 들어야 한다 */
const MIN_M = 9, MIN_SHARE = 0.5;
/** 'A,B'(두 동에 걸침)는 동마다 이만큼, 합쳐서 0.8 */
const MIN_EACH = 0.25;
/** 'A|B'(두 동의 경계, 산꼭대기 등)는 점이 두 동에서 모두 이만큼(m) 안 */
const NEAR_M = 150;
/** 지역마다 찾는 범위(서쪽,북쪽,동쪽,남쪽) */
const BOX = { seoul: '126.75,37.71,127.20,37.42', incheon: '124.55,38.05,126.85,36.95', gyeonggi: '126.35,38.35,127.90,36.85', busan: '128.75,35.42,129.35,34.85', daegu: '128.30,36.36,129.00,35.55', daejeon: '127.23,36.52,127.58,36.17', ulsan: '128.93,35.76,129.50,35.28' };
const SIDO = { seoul: '11', incheon: '28', gyeonggi: '41', busan: '26', daegu: '27', daejeon: '30', ulsan: '31', gangwon: '51', chungbuk: '43', chungnam: '44', jeonbuk: '52', gyeongbuk: '47', gyeongnam: '48', sejong: '36', jeju: '50', 'jeonnam-gwangju': '12' };
const pick = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const NOISE = /^(shop|amenity\/(restaurant|cafe|fast_food|bar|pub|bank|atm|pharmacy|convenience)|highway|office|craft)/;
if (!fs.existsSync(RAW)) { console.error(`원본 경계가 없음: ${RAW}`); process.exit(2); }
fs.mkdirSync(KEEP, { recursive: true });
const KX = 111320 * Math.cos((37.5 * Math.PI) / 180), KY = 110570;
const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [p, q] = r[j]; if ((b > y) !== (q > y) && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };
const inPoly = (P, x, y) => P.some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)));
const D = JSON.parse(fs.readFileSync(RAW, 'utf8')).features.filter((f) => Object.values(SIDO).includes(f.properties.sido)).map((f) => ({ sgg: f.properties.sgg, name: f.properties.adm_nm.split(' ').pop(), P: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates }));
/** 경계까지의 거리(m) */
const edge = (P, x, y) => { let m = Infinity; for (const p of P) for (const r of p) for (let i = 1; i < r.length; i++) { const ax = (r[i - 1][0] - x) * KX, ay = (r[i - 1][1] - y) * KY, bx = (r[i][0] - x) * KX, by = (r[i][1] - y) * KY, L = (bx - ax) ** 2 + (by - ay) ** 2, t = L ? Math.max(0, Math.min(1, -(ax * (bx - ax) + ay * (by - ay)) / L)) : 0; m = Math.min(m, Math.hypot(ax + t * (bx - ax), ay + t * (by - ay))); } return m; };
/** BOX 에 없는 지역은 경계 자료에서 범위를 잰다 */
const boxOf = (key) => { const p = D.filter((d) => d.sgg.startsWith(SIDO[key])).flatMap((d) => d.P.flatMap((q) => q[0])); const X = p.map((c) => c[0]), Y = p.map((c) => c[1]), m = (a, f) => a.reduce((s, v) => f(s, v)); return [m(X, Math.min) - 0.02, m(Y, Math.max) + 0.02, m(X, Math.max) + 0.02, m(Y, Math.min) - 0.02].map((v) => v.toFixed(2)).join(); };
let last = 0;
async function ask(q, key) {
  const f = path.join(KEEP, `${encodeURIComponent(q)}${key === 'seoul' ? '' : `@${SIDO[key]}`}.json`);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const w = last + 1250 - Date.now(); if (w > 0) await new Promise((o) => setTimeout(o, w)); last = Date.now();
  const r = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&limit=6&countrycodes=kr&viewbox=${BOX[key] ?? boxOf(key)}&bounded=1&polygon_geojson=1&polygon_threshold=0.0001&accept-language=ko`, { headers: { 'User-Agent': 'chaeumjido-factcheck/1.0 (one-off landmark check)' } });
  if (!r.ok) throw new Error(`${q}: HTTP ${r.status}`);
  const j = await r.json(); fs.writeFileSync(f, JSON.stringify(j)); return j;
}
let bad = 0, n = 0;
for (const [key, notes] of Object.entries(NOTES_BY_REGION)) if (!pick.length || pick.includes(key)) for (const note of notes) for (const [q, dong] of note.marks) {
  n++;
  const names = dong.split(/,(?!\d)|\|/), ds = names.map((k) => D.find((x) => note.id.endsWith(`:${x.sgg}`) && x.name === k)), d = ds[0];
  if (ds.some((x) => !x)) { bad++; console.log(`X ${note.id} ${q}: 원본 경계에 ${dong} 이 없음`); continue; }
  const got = (await ask(q, key)).filter((x) => !NOISE.test(`${x.category}/${x.type}`)).map((x) => {
    const g = x.geojson, poly = g?.type === 'Polygon' ? [g.coordinates] : g?.type === 'MultiPolygon' ? g.coordinates : null;
    if (!poly && dong.includes('|')) { const m = ds.map((e) => (inPoly(e.P, +x.lon, +x.lat) ? 0 : edge(e.P, +x.lon, +x.lat))); return { t: `${x.name} ${x.type}`, ok: m.every((v) => v <= NEAR_M), v: m.map((v) => `${Math.round(v)}m`).join('·') }; }
    if (!poly) return { t: `${x.name} ${x.type}`, ok: inPoly(d.P, +x.lon, +x.lat) && (edge(d.P, +x.lon, +x.lat) >= MIN_M || D.every((e) => e === d || edge(e.P, +x.lon, +x.lat) >= MIN_M)), v: `${inPoly(d.P, +x.lon, +x.lat) ? '안쪽' : '바깥'} ${Math.round(edge(d.P, +x.lon, +x.lat))}m` };
    const xs = poly.flatMap((p) => p[0].map((c) => c[0])), ys = poly.flatMap((p) => p[0].map((c) => c[1])), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    let all = 0; const hit = ds.map(() => 0);
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const X = x0 + ((x1 - x0) * (i + 0.5)) / 40, Y = y0 + ((y1 - y0) * (j + 0.5)) / 40; if (inPoly(poly, X, Y)) { all++; ds.forEach((e, k) => { if (inPoly(e.P, X, Y)) hit[k]++; }); } }
    const s = hit.map((h) => h / Math.max(all, 1)), sum = s.reduce((a, b) => a + b, 0);
    return { t: `${x.name} ${x.type}`, ok: ds.length > 1 ? s.every((v) => v >= MIN_EACH) && sum >= 0.8 : sum >= MIN_SHARE, v: s.map((v) => `${Math.round(v * 100)}%`).join('+') };
  });
  const top = got.find((x) => x.ok);
  if (!top) { bad++; console.log(`X ${note.id} ${q} → ${dong}: ${got.map((x) => `${x.t} ${x.v}`).join(' / ') || '못 찾음'}`); } else if (process.argv.includes('--all')) console.log(`  ${q} → ${dong}: ${top.t} ${top.v}`);
}
console.log(`명소 ${n}곳 가운데 어긋남 ${bad}`);
process.exit(bad ? 1 : 0);
