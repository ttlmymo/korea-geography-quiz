// 정적 쪽 지도의 먼 섬 상자(2026-12-26): 칸이 통째로 지도 범위 밖인 곳(경북 울릉군)은 지도에서 사라져 있었다.
// 지도를 동해 쪽으로 조금 넓히고 오른쪽 위에 상자를 두어 섬을 크게 옮겨 그린다(공유 그림 tools/og-image.mjs 와 같은 방식 — 2026-11-17 사용자 결정
// '울릉도·독도처럼 육지에서 멀어 육지가 작게 보이게 만드는 섬은 사각형 틀에 넣어 확대 표시').
// 인쇄용 백지도(print-core.ts)도 같은 상자를 쓴다(2026-12-26 사용자 지시 '백지도에도 독도').
// 이 파일은 순수 함수만 둔다(파일 읽기는 부르는 쪽 — 노드 시험이 바로 부른다)
import { feature } from 'topojson-client';

export type Ring = [number, number][];
/** 섬 하나: 곳 id · 이름 · 자료 층(sgg = 시·군·구 지도, emd = 그 곳의 읍·면·동 지도 — 작은 섬은 점이 더 많은 쪽) · 경도·위도 범위(이 범위에 온전히 든 조각만) · main = 그 곳의 번호·이름이 놓이는 섬 */
export interface FarIsle { id: string; main?: true; ko: string; en: string; src: 'sgg' | 'emd'; range: [number, number, number, number]; h: number }
export interface FarBox { id: string; ko: string; en: string; x: number; y: number; w: number; h: number; d: string; lx: number; ly: number; capY: number | null }

/** 지역 키 → 옮겨 그릴 섬(위에서 아래로). 시·군·구 지도 자료에는 독도가 빠져 있어(먼 섬 규칙) 경계 데이터에서 바로 가져온다 */
export const FAR_ISLES: Record<string, FarIsle[]> = {
  gyeongbuk: [
    { id: 'kr:sgg:47940', main: true, ko: '울릉도', en: 'Ulleungdo', src: 'sgg', range: [130.76, 37.44, 130.95, 37.57], h: 152 },
    { id: 'kr:sgg:47940', ko: '독도', en: 'Dokdo', src: 'emd', range: [131.853, 37.232, 131.882, 37.250], h: 122 },
  ],
};

/** 오른쪽으로 넓히는 폭 · 상자 폭 · 틀과의 틈 · 상자 사이 틈 · 이름 줄 높이(모두 지도 단위 — 지도 폭 1000) */
export const FAR_WIDEN = 100;
const BOX_W = 155, GAP = 12, BETWEEN = 10, CAP = 46;

/** 섬이 든 곳의 바깥 고리들(경도·위도). load = 판 폴더 안 파일을 읽는 함수 */
export function farPolys(key: string, F: FarIsle, load: (file: string) => { objects: Record<string, unknown> }): Ring[] {
  const topo = load(F.src === 'sgg' ? `${key}-sgg.topo.json` : `emd/${F.id.split(':').pop()}.topo.json`);
  const fc = feature(topo, topo.objects[F.src]) as unknown as { features: { properties: { sggId?: string }; geometry: { type: string; coordinates: unknown } }[] };
  return fc.features.filter((f) => F.src === 'emd' || f.properties.sggId === F.id)
    .flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates as Ring[]] : (f.geometry.coordinates as Ring[][])).map((p) => p[0]));
}

const inside = (ring: Ring, b: readonly number[]) => ring.every(([x, y]) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]);

/**
 * 섬 상자의 자리와 그림. right·top = 넓힌 보기 상자의 오른쪽 끝·위 끝. polysOf = 섬의 바깥 고리들(경도·위도).
 * 섬은 상자의 이름 줄 위 자리에 꽉 차게(둘레 9) 넣는다. 좌표는 정수(지도 부품이 정수 'x y' 짝으로 읽는다).
 * capOf 가 거짓인 섬은 이름 줄이 없는 낮은 상자(capY null) — 백지도 문제지에서 답이 드러나지 않게
 */
export function farBoxes(isles: readonly FarIsle[], right: number, top: number, polysOf: (isle: FarIsle) => Ring[], capOf: (isle: FarIsle) => boolean = () => true): FarBox[] {
  let y = top + GAP;
  return isles.map((F) => {
    const rings = polysOf(F).filter((r) => inside(r, F.range));
    if (!rings.length) throw new Error(`먼 섬 ${F.ko}: 경계 데이터에 그 섬 조각이 없음`);
    const kx = Math.cos((((F.range[1] + F.range[3]) / 2) * Math.PI) / 180);
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    for (const r of rings) for (const [lon, lat] of r) b = [Math.min(b[0], lon * kx), Math.min(b[1], -lat), Math.max(b[2], lon * kx), Math.max(b[3], -lat)];
    const x = right - GAP - BOX_W, PAD = 9, cap = capOf(F), room = F.h - CAP - 2 * PAD + 4, h = cap ? F.h : room + 2 * PAD;
    const k = Math.min((BOX_W - 2 * PAD) / (b[2] - b[0]), room / (b[3] - b[1]));
    const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, ox = x + BOX_W / 2, oy = y + PAD + room / 2;
    const d = rings.map((r) => `M${r.slice(0, -1).map(([lon, lat]) => `${Math.round((lon * kx - cx) * k + ox)} ${Math.round((-lat - cy) * k + oy)}`).join('L')}Z`).join('');
    const box: FarBox = { id: F.id, ko: F.ko, en: F.en, x: Math.round(x), y: Math.round(y), w: BOX_W, h, d, lx: Math.round(ox), ly: Math.round(oy), capY: cap ? Math.round(y + F.h - CAP / 2) : null };
    y += h + BETWEEN;
    return box;
  });
}
