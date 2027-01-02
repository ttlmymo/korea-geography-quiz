// 공부 화면(ui/study.ts)의 사진(세계유산 · 접경지역, 2027-01-02): 설명 아래 작은 사진과 크게 보기.
// 사진은 public/photos/heritage/{번호}/ · public/photos/border/{시·군·구 번호}/ 에 있고(큰 것 {n}.webp · 작은 것 {n}s.webp), 목록(public/data/{heritage · border}-photos.json)은 공부 화면을 열 때 받는다.
// 모두 공공누리 제1유형(출처 표시, 상업적 이용·변형 가능) 또는 제0유형(자유 이용) 사진이다. 정전협정 사진(n) 하나는 미국 국립문서기록관리청의 저작권 없는 사진이다. 크게 본 사진 밑에 기관과 찍은 이를 적는다
import { loadJSON } from '../data.ts';
import type { StudyItem } from '../study-data.ts';
import { L } from '../text/ui.ts';
import { ICON, esc } from './dom.ts';

/** [제목(한국어), 기관(k 한국관광공사 · h 국가유산청 · n 미국 국립문서기록관리청), 찍은 이, 찍은 이(영문), 공공누리 유형, 제목(영문)]. 영문 제목이 있으면(접경지역) 작은 사진 밑에도 제목을 적는다 */
export type Photo = [title: string, org: 'k' | 'h' | 'n', by: string, byEn: string, type: 0 | 1, titleEn?: string];
export interface PhotoSet { dir: string; photos: Photo[] }
export type PhotoFile = Record<string, PhotoSet>;

export const PHOTO_MAX = 30;
/** 접어 둔 때 보이는 장수(세 칸 두 줄) */
const FIRST = 6;
const ORG = { k: 'https://conlab.visitkorea.or.kr/', h: 'https://www.heritage.go.kr/', n: 'https://catalog.archives.gov/id/520995' } as const;
const KOGL = 'https://www.kogl.or.kr/info/license.do';

/** 이름이 같은 유산(장릉 셋)은 앞말로 가른다 */
export const photoKey = (o: StudyItem) => (o.preKo ? `${o.ko} ${o.preKo}` : o.ko);
export const loadPhotos = (base: string, kind: 'heritage' | 'border') => loadJSON<PhotoFile>(`${base.replace(/\/$/, '')}/data/${kind}-photos.json`);
/** 세계유산의 dir 은 번호만, 접경지역은 'border/번호' */
export const fileOf = (base: string, set: PhotoSet, n: number, small: boolean) => `${base.replace(/\/$/, '')}/photos/${set.dir.includes('/') ? '' : 'heritage/'}${set.dir}/${n + 1}${small ? 's' : ''}.webp`;
/** 작은 사진 밑의 제목(접경지역만) */
export const capOf = (p: Photo): string => (p[5] ? (L.lang === 'en' ? p[5] : p[0]) : '');

/** 작은 사진 칸. 처음에는 여섯 장, '사진 더보기'를 누르면 전부 */
export function photosHtml(base: string, set: PhotoSet | undefined, item: number, name: string, open: boolean): string {
  if (!set) return '';
  const t = L.study, n = set.photos.length, list = open ? set.photos : set.photos.slice(0, FIRST);
  return `<ul class="sd-ph">${list.map((p, i) => `<li><button type="button" data-sd="photo" data-arg="${item}" data-n="${i}" aria-label="${esc(t.photoOpen(capOf(p) || name, i + 1))}"><img src="${fileOf(base, set, i, true)}" width="240" height="180" alt="" loading="lazy" decoding="async"></button>${capOf(p) ? `<small>${esc(capOf(p))}</small>` : ''}</li>`).join('')}</ul>${
    n > FIRST && !open ? `<button class="btn-text sd-pm" type="button" data-sd="photos" data-arg="${item}">${esc(t.photoMore)}</button>` : ''}`;
}

/** 크게 보기. 닫기·Esc·뒤로 단추로 닫힌다(연 때 기록을 한 칸 쌓고, 닫으면 그 칸을 되돌린다) */
export function openViewer(host: HTMLElement, base: string, set: PhotoSet, name: string, at: number, onClosed: (at: number) => void) {
  const t = L.study, n = set.photos.length, en = L.lang === 'en';
  const box = document.createElement('dialog');
  box.className = 'sd-v';
  box.setAttribute('aria-label', t.photoAria(name));
  box.innerHTML = `<div class="sv-t"><p class="sv-n"><b>${esc(name)}</b><span class="num" aria-live="polite"></span></p><button type="button" data-v="close" aria-label="${esc(t.photoClose)}">${ICON.close}</button></div>
    <div class="sv-m"><img alt="" decoding="async"><p class="sv-f" hidden>${esc(t.photoFail)}</p>${n > 1 ? `<button class="sv-p" type="button" data-v="prev" aria-label="${esc(t.photoPrev)}">${ICON.back}</button><button class="sv-x" type="button" data-v="next" aria-label="${esc(t.photoNext)}">${ICON.next}</button>` : ''}</div>
    <div class="sv-c"></div>`;
  const img = box.querySelector('img')!, no = box.querySelector('.num')!, cap = box.querySelector('.sv-c')!, fail = box.querySelector<HTMLElement>('.sv-f')!;
  let closed = false;

  function paint() {
    const [title, org, by, byEn, type, titleEn] = set.photos[at], who = en ? byEn : by, head = en ? titleEn ?? '' : title;
    fail.hidden = true;
    img.src = fileOf(base, set, at, false);
    img.alt = t.photoAlt(name, at + 1);
    no.textContent = `${at + 1} / ${n}`;
    cap.innerHTML = `${!head || head === name ? '' : `<p class="sv-h">${esc(head)}</p>`}<p>${esc(t.photoBy)} <a href="${ORG[org]}" target="_blank" rel="noopener">${esc(t.photoOrg[org])}</a>${who ? ` · ${esc(who)}` : ''}${org === 'n' ? ` · ${esc(t.photoFree)}` : ` · <a href="${KOGL}" target="_blank" rel="noopener">${esc(t.photoType(type))}</a>`}</p>`;
    // 다음 사진을 미리 받아 둔다
    if (n > 1) new Image().src = fileOf(base, set, (at + 1) % n, false);
  }
  const move = (d: number) => { at = (at + d + n) % n; paint(); };
  const ask = () => { if (!closed) history.back(); };   // 실제로 닫는 것은 기록이 돌아왔을 때(close)
  function close() {
    if (closed) return;
    closed = true;
    box.close();
    box.remove();
    onClosed(at);
  }

  img.addEventListener('error', () => { fail.hidden = false; });
  box.addEventListener('cancel', (e) => { e.preventDefault(); ask(); });
  box.addEventListener('close', ask);   // Esc 를 거푸 누르면 브라우저가 cancel 을 묻지 않고 닫는다
  box.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-v]');
    if (b) { if (b.dataset.v === 'close') ask(); else move(b.dataset.v === 'next' ? 1 : -1); } else if ((e.target as HTMLElement).classList.contains('sv-m')) ask();
  });
  box.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (n > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1); }
  });
  // 손가락으로 옆으로 밀기(두 손가락은 확대라 넘기지 않는다)
  let x0: number | null = null, y0 = 0;
  box.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null || n < 2) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }, { passive: true });

  host.append(box);
  paint();
  history.pushState({ s: 'photo' }, '', location.href);
  box.showModal();
  return { close, drop() { closed = true; box.remove(); } };
}
