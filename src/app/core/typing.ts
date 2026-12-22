// 쓰기 연습(2026-12-22 사용자 결정 — 시안 docs/typing-mockup): 테두리 친 칸의 이름을 직접 쓴다.
// 여기는 화면을 모른다: 쓴 글을 곳 이름과 견주고(정답 · 다른 곳 · 모르는 이름), 힌트 글(초성 · 첫 글자)을 만든다.
// 인정하는 이름: 한국어 이름(종로구), 끝 글자 구·시·군·동·읍·면을 뗀 이름(종로 — 남는 글이 두 글자 이상일 때만, '중구'는 그대로),
// 단원이 섞이는 이름(수원시 장안구), 시·도는 원자료 이름(서울특별시), 영어 이름(Jongno-gu · jongno). 띄어쓰기·가운뎃점·붙임표·마침표는 보지 않는다
import type { Registry } from '../registry.ts';
import type { Item } from '../types.ts';
import { sidoByCode } from '../sidos.ts';

/** 견주기 전 다듬기: 한글 조합 맞춤(NFC) · 소문자 · 띄어쓰기와 문장 부호(· ‧ ・ - . , ' ’) 빼기 */
export const normName = (s: string) => s.normalize('NFC').toLowerCase().replace(/[\s·‧・\-.,'’]/g, '');

/** 한국어 끝 글자(행정 단위)를 뗀 이름. 남는 글이 두 글자 미만이면 없음(중구 → 없음, 종로구 → 종로) */
function koShort(ko: string): string | null {
  const s = ko.replace(/(특별자치시|특별자치도|특별시|광역시|[구시군동읍면])$/, '');
  return s !== ko && [...s].length >= 2 ? s : null;
}

/** 영어 끝 낱말(-gu · -si · -gun · -dong · -eup · -myeon · -do)을 뗀 이름. 남는 글이 세 글자 미만이면 없음 */
function enShort(en: string): string | null {
  const s = en.replace(/[-\s](gu|si|gun|dong|eup|myeon|do)$/i, '');
  return s !== en && normName(s).length >= 3 ? s : null;
}

/** 그곳으로 인정하는 이름들(다듬은 꼴). en = 화면이 쓰는 영어 이름(text/ui.ts enNameOf) */
export function namesOf(it: Item, en: string): string[] {
  const raw = [it.ko, koShort(it.ko), it.full, en, enShort(en)];
  if (it.id.startsWith('kr:sido:')) raw.push(sidoByCode(it.id.slice(8))?.full ?? null);
  const out: string[] = [];
  for (const r of raw) { const n = r ? normName(r) : ''; if (n && !out.includes(n)) out.push(n); }
  return out;
}

export type Typed =
  | { type: 'right' }
  | { type: 'other'; id: string }   // 같은 지역(단원)의 다른 곳 이름 — 지도에 ✕ 와 화살표를 그린다
  | { type: 'unknown' }             // 이 지역에 없는 이름(오타 포함) — 시도로 세지 않고 다시 쓰게 한다
  | { type: 'empty' };

/**
 * 쓴 글 판정. 정답 이름에 들면 right. 아니면 같은 지역(단원)의 다른 곳 이름인지 본다 — 이름이 겹치면(짧은 이름 둘이 같음) 정답을 먼저 본 뒤 차례로 첫 곳.
 * enOf = 곳의 영어 이름
 */
export function judgeTyped(reg: Registry, target: string, text: string, enOf: (it: Item) => string): Typed {
  const t = normName(text);
  if (!t) return { type: 'empty' };
  const p = reg.place(target);
  if (!p) return { type: 'unknown' };
  if (namesOf(p.item, enOf(p.item)).includes(t)) return { type: 'right' };
  const hit = p.region.items.find((it) => it.id !== target && namesOf(it, enOf(it)).includes(t));
  return hit ? { type: 'other', id: hit.id } : { type: 'unknown' };
}

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';

/** 초성: 한글 음절은 첫소리만(종로구 → ㅈㄹㄱ), 그 밖의 글자(숫자·가운뎃점)는 그대로 */
export function chosung(s: string): string {
  return [...s].map((ch) => {
    const c = ch.codePointAt(0)! - 0xac00;
    return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch;
  }).join('');
}

/** 글자 수(빈칸·문장 부호 빼고) */
export const letterCount = (s: string) => [...s.replace(/[\s·‧・\-.,'’]/g, '')].length;

/**
 * 힌트 글. 1단계: 한국어는 초성(ㅈㄹㄱ), 영어는 첫 글자와 나머지 자리(J_____). 2단계: 첫 글자 + 나머지 자리(종○○ · Jon___).
 * name = 화면 말의 이름
 */
export function typeHint(name: string, level: 1 | 2, lang: string): string {
  const chars = [...name];
  if (lang === 'en') {
    const shown = level === 1 ? 1 : Math.min(3, Math.max(1, Math.ceil(chars.length / 3)));
    return chars.map((ch, i) => (i < shown || /[\s·\-]/.test(ch) ? ch : '_')).join('');
  }
  if (level === 1) return chosung(name);
  return chars.map((ch, i) => (i === 0 || !/[가-힣]/.test(ch) ? ch : '○')).join('');
}
