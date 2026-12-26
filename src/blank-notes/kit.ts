// 백지도 설명 글이 함께 쓰는 것: 칸 수 · 영어 이름 · 장소 쪽 주소 · 과별 백지도(2026-12-26)
import { href } from '../lib/paths';
import { region, enNameOf } from '../lib/geo';

export function noteKit(key: string, lang: 'ko' | 'en' = 'ko') {
  const r = region(key), base = lang === 'en' ? '/en' : '';
  const item = (ko: string) => {
    const x = r.items.find((i) => i.ko === ko);
    if (!x) throw new Error(`백지도 글 ${key}: ${ko} 가 없음`);
    return x;
  };
  return {
    r, n: r.items.length,
    id: (ko: string) => item(ko).id,
    en: (ko: string) => enNameOf(item(ko).id),
    at: (ko: string) => href(`${base}/${key}/${item(ko).slug}/`),
    sheet: (no: number) => {
      const l = r.lessons.find((x) => x.no === no);
      if (!l) throw new Error(`백지도 글 ${key}: ${no}과가 없음`);
      return { url: href(`${base}/blank-map/${key}/${no}/`), name: lang === 'en' ? `Lesson ${no}: ${l.en ?? l.title}` : `${no}과 ${l.title}` };
    },
  };
}
