// 시·군·구 쪽(src/pages/[region]/[slug], 한·영)에만 쓰는 덧붙임(2026-12-26). 앱이 받는 판 자료(units.json 의 line)는 건드리지 않는다.
//  - line: 위치 한 줄이 판에 없는 곳(과 없는 지역 — 세종·제주). 지도 데이터로 확인한 것만 쓴다
//      세종: 맞닿은 곳이 대전 유성구(남)·충북 청주(동)·충남 공주(서)·천안(북)
//      제주시·서귀포시: 제주국제공항(126.4927, 33.5070)·성산일출봉(126.9425, 33.4581)이 각각 그 칸 안
//  - far: 지도 범위 밖이라 보이지 않는(또는 상자에 옮겨 그린) 섬. 읍·면·동 경계로 확인(옹진 백령·대청·연평면, 제주시 추자면, 신안 흑산면, 군산 옥도면 어청도, 태안 근흥면 격렬비열도)
export interface PlaceExtra { line?: { ko: string; en: string }; far?: { ko: string; en: string } }

export const PLACE_EXTRA: Record<string, PlaceExtra> = {
  'kr:sgg:36110': { line: { ko: '대전의 북쪽, 충북 청주와 충남 공주 사이', en: 'North of Daejeon, between Cheongju in Chungbuk and Gongju in Chungnam' } },
  'kr:sgg:50110': {
    line: { ko: '제주도의 북쪽 절반, 제주국제공항이 있는 곳', en: 'The northern half of Jeju Island, home to Jeju International Airport' },
    far: { ko: '추자도는 지도 밖에 있어요.', en: 'The Chujado islands are outside the map.' },
  },
  'kr:sgg:50130': { line: { ko: '제주도의 남쪽 절반, 성산일출봉이 있는 곳', en: 'The southern half of Jeju Island, home to Seongsan Ilchulbong' } },
  'kr:sgg:28720': { far: { ko: '백령도·대청도·연평도 같은 먼 섬은 지도 밖에 있어요.', en: 'Far islands such as Baengnyeongdo, Daecheongdo and Yeonpyeongdo are outside the map.' } },
  'kr:sgg:12870': { far: { ko: '흑산도·홍도·가거도 같은 먼 섬은 지도 밖에 있어요.', en: 'Far islands such as Heuksando, Hongdo and Gageodo are outside the map.' } },
  'kr:sgg:52130': { far: { ko: '어청도는 지도 밖에 있어요.', en: 'The island of Eocheongdo is outside the map.' } },
  'kr:sgg:44825': { far: { ko: '격렬비열도는 지도 밖에 있어요.', en: 'The Gyeongnyeolbiyeoldo islands are outside the map.' } },
  'kr:sgg:47940': { far: { ko: '울릉도와 독도는 육지에서 멀어서, 지도 오른쪽 위 네모 칸에 크게 옮겨 그렸어요.', en: 'Ulleungdo and Dokdo are far from the mainland, so they are drawn larger in the boxes at the top right of the map.' } },
};
