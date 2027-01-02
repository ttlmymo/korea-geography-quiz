// 공부하기 화면(#/{old · heritage · climate · border}/map/{지역}, 2027-01-02). 처음 열 때만 받는다(main.ts loadStudy). 자료는 종류마다 따로 받아 넘겨받는다(study-data.ts).
// 틀은 둘러보기(ui/explore.ts · app.css .xpl)와 같다: 머리(← 뒤로 · 제목 · 지역 고르기) → 지도 | 목록 · 설명.
// 세계유산의 보기 넷: 전국(시·도마다 몇 곳 · 등재된 차례 목록) → 유산 한 건(전국 지도에 점 · 소개 · 있는 곳 목록) / 지역(시·군·구를 칠함 · 유산 목록) → 시·군·구 하나(그곳 유산의 설명).
// 옛 이름 · 접경지역: 전국(시·도마다 몇 곳 · 지역별 목록) → 지역 → 시·군·구 하나. 지도에는 옛 이름을 적고(목록에서 지금 이름과 견준다), 접경지역은 맞닿은 곳과 가까워서 지정한 곳을 나눠 칠한다.
// 접경지역의 전국 목록 맨 위에는 '왜 생겼을까요?'(연도별 까닭과 사진)가 있다. 좁은 화면에서는 그동안 지도를 접는다.
// 기후 그래프: 전국 지도의 점 열두 개와 표 → 한 곳의 그래프와 설명. 지역 지도는 없다.
// '이름 가리기'는 지도와 목록의 곳 이름을 가린다. 목록 줄을 누르면 그 줄의 이름만 보인다. 기록(숙달·복습)은 바꾸지 않는다
import type { Tap } from '../core/judge.ts';
import { withNorth } from '../border.ts';
import { STATIONS, graphSvg, yearRain } from '../climate.ts';
import type { Registry } from '../registry.ts';
import { toHash } from '../router.ts';
import type { Site, StudyData, StudyItem } from '../study-data.ts';
import { boxOf, project, type Box } from '../map/project.ts';
import type { Shapes } from '../map/shapes.ts';
import { createSvgMap, type SvgMap } from '../map/svgmap.ts';
import type { Pad } from '../map/view.ts';
import { L, ctxNamer } from '../text/ui.ts';
import type { Ctx } from './ctx.ts';
import { ICON, esc } from './dom.ts';
import { STAGE_SCALE_MIN, insetPad, loadEast, putEast, shapesOf, wholeView } from './maps.ts';
import { capOf, fileOf, loadPhotos, openViewer, photoKey, photosHtml, type PhotoFile } from './photos.ts';

const en = L.lang === 'en';
const storyOf = (o: StudyItem) => (en ? o.storyEn : o.storyKo);
/** 시·군·구가 든 지역 키(과 없는 지역 제주는 reg.place 가 모른다 — 지역의 곳 목록에서 찾는다) */
export const regionOf = (reg: Registry, id: string): string => reg.regions.find((r) => r.items.some((i) => i.id === id))!.key;
/** 그 지역에 있는 것(진하게 칠하는 것 먼저 → 지역의 곳 차례 → 묶음 차례). 여러 시·군·구에 걸친 것은 처음 만나는 곳에 한 번 */
export function itemsIn(reg: Registry, { items, sites }: StudyData, region: string): StudyItem[] {
  const order = new Map(sites.map((s, i) => [s.site, i]));
  const ids = reg.region(region)!.items.map((i) => i.id), at = (o: StudyItem) => Math.min(...o.ids.map((id) => ids.indexOf(id)).filter((i) => i >= 0));
  return items.filter((o) => o.ids.some((id) => ids.includes(id))).sort((a, b) => (b.tone ?? 0) - (a.tone ?? 0) || at(a) - at(b) || (order.get(a.site) ?? 0) - (order.get(b.site) ?? 0));
}

export function mountStudy(root: HTMLElement, ctx: Ctx, data: StudyData, region: string) {
  const { reg } = ctx, { kind, items: ITEMS, sites: SITES } = data, t = L.study, tk = t.of[kind];
  const climate = kind === 'climate', border = kind === 'border', old = kind === 'old';
  const itemsOfSite = (site: number) => ITEMS.filter((o) => o.site === site);
  const inside = new Map(reg.regions.map((r) => [r.key, climate ? [] : itemsIn(reg, data, r.key)]));
  const regions = reg.regions.filter((r) => inside.get(r.key)!.length).map((r) => r.key);
  const st = { region: reg.region(region) ? region : 'korea', site: null as number | null, sel: null as string | null, from: null as number | null, why: false, hide: false, shown: new Set<number>() };
  let map: SvgMap | null = null;
  let shapes: Shapes | null = null;
  let home: Box | null = null;
  let curPad: Pad = { t: 12, r: 12, b: 12, l: 12 };
  let alive = true;
  // 사진 목록은 화면을 연 뒤에 받는다(실패하면 사진 없이 설명만). openPhotos 는 사진을 모두 펼친 유산
  let photos: PhotoFile = {};
  const openPhotos = new Set<number>();
  let viewer: ReturnType<typeof openViewer> | null = null;
  let last = -1;   // 마지막으로 연 유산 줄 — 목록으로 돌아오면 그 줄을 다시 보인다

  const sggOf = (id: string) => reg.region(regionOf(reg, id))!.items.find((i) => i.id === id)!;
  /** 접경지역은 곳 이름이 곧 이름이다 */
  const nameOf = (o: StudyItem | Site) => (border && 'ids' in o ? L.name(sggOf(o.ids[0])) : en ? o.en : o.ko);
  const places = (o: StudyItem) => o.ids.map((id) => L.name(sggOf(id))).join(' · ');
  const korea = () => st.region === 'korea';
  const sidoOf = (key: string) => `kr:sido:${reg.region(key)!.items[0].id.split(':')[2].slice(0, 2)}`;
  const keyOfSido = new Map(regions.map((k) => [sidoOf(k), k]));

  // 고르기에는 없는 지역도 둔다(지도에서 눌러도 같은 안내가 나온다). 접경지역은 있는 세 지역만, 기후 그래프는 지역 대신 곳을 고른다
  const opts = climate ? SITES.map((s) => ({ k: `s${s.site}`, name: nameOf(s) })) : reg.regions.filter((r) => !border || inside.get(r.key)!.length).map(({ key: k }) => ({ k, name: L.region(reg.region(k)!) })).sort((a, b) => a.name.localeCompare(b.name, L.lang));
  root.innerHTML = `<div class="play xpl sd">
    <header class="play-top"><div class="pt-in">
      <button class="pt-exit" type="button" data-act="back" aria-label="${esc(L.back)}"><span class="pt-x">${ICON.back}</span><span class="pt-xt" aria-hidden="true">← ${esc(L.back)}</span></button>
      <h1 class="pt-title">${esc(tk.title)}</h1>
      <select class="ty-sel sd-sel" aria-label="${esc(climate ? t.climateCols[0] : t.pick)}"><option value="korea">${esc(climate ? t.climateAll : L.region(reg.region('korea')!))}</option>${opts.map((o) => `<option value="${esc(o.k)}">${esc(o.name)}</option>`).join('')}</select></div></header>
    <div class="x-body">
      <div class="x-side"><div class="x-band"></div></div>
      <div class="x-right">
        <div class="pr-cap"><span class="pr-ct"></span><span class="legend pr-key"></span></div>
        <div class="play-stage"><div class="play-map" role="img"></div>
          <button class="map-reset" type="button" data-sd="reset" hidden>${esc(L.resetView)}</button></div>
        <p class="pr-help"><span class="sd-help"></span><span class="sd-co" data-co hidden>${esc(L.eastNote)}</span></p>
      </div>
    </div></div>`;
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const ui = { band: $('.x-band'), cap: $('.pr-ct'), key: $('.pr-key'), host: $('.play-map'), reset: $('.map-reset'), pick: $<HTMLSelectElement>('.sd-sel'), help: $('.sd-help'), co: $('.sd-co') };

  const back = (act: string, text: string) => `<button class="btn-text sd-back" type="button" data-sd="${act}">← ${esc(text)}</button>`;
  const hideBtn = () => !tk.hide ? '' : `<button class="tg sd-hide" type="button" data-sd="hide" aria-pressed="${st.hide}"><span class="tk" aria-hidden="true">✓</span>${esc(tk.hide)}</button>`;
  const head = (title: string, sub: string, tool = '') => `<div class="sd-h"><h2><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</h2>${tool}</div>`;
  const quizBtn = () => `<a class="btn2 sd-go" href="${toHash({ name: 'studyQuiz', kind })}">${esc(t.quiz)}</a>`;
  const tone = (o: StudyItem) => `<i class="sw ${o.tone === 3 ? 's-touch' : 's-learning'}" aria-hidden="true"></i>${esc(o.tone === 3 ? L.border.touch : L.border.near)}`;

  /** 유산 이름 | 있는 곳. 가렸으면 곳 이름 자리에 '어디일까요?' — 누르면 그 줄만 보인다 */
  function rows(list: readonly StudyItem[]): string {
    return `<ul class="sd-l">${list.map((o) => {
      const i = ITEMS.indexOf(o), cover = st.hide && !st.shown.has(i), pre = en ? o.preEn : o.preKo;
      return `<li><button type="button" data-sd="${cover ? 'show' : 'item'}" data-arg="${i}"><span class="sd-n">${esc(nameOf(o))}${pre ? `<small>${esc(pre)}</small>` : ''}</span><span class="sd-w${cover ? ' q' : ''}">${border ? tone(o) : esc(cover ? tk.where : places(o))}</span></button></li>`;
    }).join('')}</ul>`;
  }

  /** 까닭으로 가는 줄. 사진 목록을 못 받았으면 글만 */
  const whyBtn = () => !data.why ? '' : `<button class="sd-why" type="button" data-sd="why">${photos.why ? `<img src="${fileOf(ctx.base, photos.why, 2, true)}" width="84" height="63" alt="" decoding="async">` : ''}<span><b>${esc(t.whyTitle)}</b><small>${esc(t.whySub)}</small></span>${ICON.next}</button>`;
  function whyHtml(): string {
    const set = photos.why;
    return `${back('all', t.toAll)}${head(t.whyTitle, '')}<ol class="sd-y5">${data.why!.map((w) => {
      const p = w.photo === undefined ? undefined : set?.photos[w.photo];
      return `<li><b class="num">${esc(t.year(w.year))}</b><p>${esc(en ? w.en : w.ko)}</p>${p ? `<figure><button type="button" data-sd="photo" data-arg="-1" data-n="${w.photo}" aria-label="${esc(t.photoOpen(capOf(p), w.photo! + 1))}"><img src="${fileOf(ctx.base, set!, w.photo!, false)}" alt="" decoding="async"></button><figcaption>${esc(capOf(p))}</figcaption></figure>` : ''}</li>`;
    }).join('')}</ol>`;
  }

  /** 전국(옛 이름 · 접경지역): 지역별 목록 */
  function groupsHtml(): string {
    const n = (v: number) => ITEMS.filter((o) => o.tone === v).length;
    return `${head(tk.all(ITEMS.length), tk.order, hideBtn())}${border ? `<p class="sd-p">${esc(t.borderNote(n(3), n(1)))}</p>${whyBtn()}` : ''}
      ${regions.map((k) => `<div><h3 class="sd-g">${esc(L.region(reg.region(k)!))}</h3>${rows(inside.get(k)!)}</div>`).join('')}${quizBtn()}`;
  }

  /** 전국(기후 그래프): 곳마다 1월 · 8월 평균기온과 한 해 강수량 */
  function climateHtml(): string {
    const c = t.climateCols;
    return `${head(tk.all(SITES.length), tk.order)}
      <ul class="sd-l sd-c"><li class="sd-ch" aria-hidden="true">${c.map((x) => `<span>${esc(x)}</span>`).join('')}</li>${SITES.map((s) => { const v = STATIONS[s.site]; return `<li><button type="button" data-sd="site" data-arg="${s.site}"><span class="sd-n">${esc(nameOf(s))}</span>${[v.temp[0].toFixed(1), v.temp[7].toFixed(1), `${Math.round(yearRain(v))}${en ? ' ' : ''}mm`].map((x, i) => `<span class="num"><span class="visually-hidden">${esc(c[i + 1])} </span>${esc(x.replace('-', '\u2212'))}</span>`).join('')}</button></li>`; }).join('')}</ul>${quizBtn()}`;
  }

  /** 한 곳의 기후 그래프. 설명의 근거가 되는 달에 띠를 깐다. 그림은 칸의 폭을 안 뒤 그린다(drawGraph) */
  function graphHtml(s: Site): string {
    const v = STATIONS[s.site], g = L.climate, at = en ? v.atEn : v.atKo;
    return `${back('all', t.toAll)}${head(nameOf(s), at)}<div class="sd-cg"></div><p class="cl-key" aria-hidden="true"><span><i class="ck-rain"></i>${esc(g.keyRain)}</span><span><i class="ck-temp"></i>${esc(g.keyTemp)}</span></p>
      <div class="visually-hidden"><table><caption>${esc(g.table)}</caption><thead><tr>${g.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${v.temp.map((x, i) => `<tr><th scope="row">${esc(g.month(i + 1))}</th><td>${x.toFixed(1)}</td><td>${v.rain[i].toFixed(1)}</td></tr>`).join('')}</tbody></table></div>
      <p class="sd-p">${esc(storyOf(itemsOfSite(s.site)[0]))}</p>`;
  }
  function drawGraph() {
    const el = ui.band.querySelector<HTMLElement>('.sd-cg'), w = el?.clientWidth ?? 0;
    if (!el || !w || st.site === null) return;
    const v = STATIONS[st.site];
    el.innerHTML = graphSvg(v, w, Math.round(Math.max(180, Math.min(w * 0.62, 280))), L.climate.graph, { fs: 14, mark: v.mark });
  }

  /** 전국(세계유산): 등재된 차례. 한 시·군·구에만 있으면 그 이름, 여러 곳이면 몇 곳 */
  function sitesHtml(): string {
    return `${head(tk.all(SITES.length), tk.order)}
      <ul class="sd-l">${SITES.map((s) => { const its = itemsOfSite(s.site), ids = new Set(its.flatMap((o) => o.ids)); return `<li><button type="button" data-sd="site" data-arg="${s.site}"><span class="sd-y num">${s.year}</span><span class="sd-n">${esc(nameOf(s))}</span><span class="sd-w">${esc(ids.size === 1 ? L.name(sggOf([...ids][0])) : t.places(its.length))}</span></button></li>`; }).join('')}</ul>${quizBtn()}`;
  }

  const pics = (o: StudyItem) => { const i = ITEMS.indexOf(o); return photosHtml(ctx.base, photos[photoKey(o)], i, nameOf(o), openPhotos.has(i)); };

  function siteHtml(s: Site): string {
    const its = itemsOfSite(s.site), note = (en ? s.noteEn : s.noteKo) ?? storyOf(its[0]);
    return `${back('all', t.toAll)}${head(nameOf(s), t.listed(s.year), its.length > 1 ? hideBtn() : '')}<p class="sd-p">${esc(note)}</p>${its.length === 1 ? pics(its[0]) : ''}${rows(its)}`;
  }

  function regionHtml(): string {
    const list = inside.get(st.region)!, name = L.region(reg.region(st.region)!);
    return `${back('korea', t.toKorea)}${list.length ? `${head(tk.inRegion(name), tk.count(list.length), hideBtn())}${rows(list)}${quizBtn()}` : `<p class="sd-p">${esc(tk.none(name))}</p>`}`;
  }

  function placeHtml(id: string): string {
    // 옛 이름 · 접경지역은 한 곳에 하나다
    if (!SITES.length) {
      const o = ITEMS.find((x) => x.ids.includes(id))!, name = L.name(sggOf(id));
      return `${back('region', t.toList(L.region(reg.region(st.region)!)))}${old ? head(nameOf(o), L.named.old.tell('', name).trim()) : head(name, '')}${border ? `<p class="sd-tone">${tone(o)}</p>` : ''}<p class="sd-p">${esc(storyOf(o))}</p>${pics(o)}`;
    }
    const order = new Map(SITES.map((s, i) => [s.site, i]));
    const list = ITEMS.filter((o) => o.ids.includes(id)).sort((a, b) => order.get(a.site)! - order.get(b.site)!);
    const from = SITES.find((s) => s.site === st.from);
    return `${from ? back('from', t.toList(nameOf(from))) : back('region', t.toList(L.region(reg.region(st.region)!)))}${head(L.name(sggOf(id)), tk.count(list.length))}
      <ul class="sd-s">${list.length ? list.map((o) => { const s = SITES.find((x) => x.site === o.site)!; return `<li data-li="${ITEMS.indexOf(o)}"><h3>${esc(nameOf(o))}</h3><p>${esc(storyOf(o))}</p>${pics(o)}${itemsOfSite(o.site).length > 1 ? `<button class="btn-text" type="button" data-sd="site" data-arg="${o.site}">${esc(t.more(nameOf(s)))} →</button>` : ''}</li>`; }).join('') : ''}</ul>`;
  }

  /** 지도에서 칠하는 칸 */
  const lit = (): string[] => (climate ? [] : korea() ? [...keyOfSido.keys()] : [...new Set(inside.get(st.region)!.flatMap((o) => o.ids))].filter((id) => reg.region(st.region)!.items.some((i) => i.id === id)));
  const siteIds = () => [...new Set(itemsOfSite(st.site!).flatMap((o) => o.ids))];

  function paint() {
    ui.pick.value = climate && st.site !== null ? `s${st.site}` : st.region;
    const site = st.site === null ? null : SITES.find((s) => s.site === st.site)!;
    root.firstElementChild!.classList.toggle('sd-w5', st.why);
    ui.band.innerHTML = st.why ? whyHtml() : site ? (climate ? graphHtml(site) : siteHtml(site)) : korea() ? (climate ? climateHtml() : SITES.length ? sitesHtml() : groupsHtml()) : st.sel ? placeHtml(st.sel) : regionHtml();
    if (climate) drawGraph();
    const title = site ? nameOf(site) : climate ? tk.all(SITES.length) : tk.inRegion(L.region(reg.region(st.region)!));
    ui.cap.textContent = title;
    ui.key.innerHTML = border && !korea() ? `<span><i class="sw s-touch" aria-hidden="true"></i>${esc(L.border.touch)}</span><span><i class="sw s-learning" aria-hidden="true"></i>${esc(L.border.near)}</span>` : site || climate ? `<span><i class="sw s-dot" aria-hidden="true"></i>${esc(tk.key)}</span>` : korea() ? '' : `<span><i class="sw s-learning" aria-hidden="true"></i>${esc(tk.key)}</span>`;
    ui.help.textContent = climate ? t.climateHelp : korea() ? t.helpKorea : lit().length ? t.helpRegion : '';
    ui.host.setAttribute('aria-label', t.mapAria(title));
    paintMap();
  }

  function paintMap() {
    if (!map) return;
    const ids = lit();
    if (climate) {
      // 한 곳을 볼 때는 그곳의 이름만 남긴다(점은 모두 — 다른 점을 눌러 옮겨 간다)
      map.setDots(SITES.map((s) => { const v = STATIONS[s.site]; return { at: project(v.lon, v.lat), ...(st.site === null || st.site === s.site ? { text: nameOf(s) } : {}) }; }));
      return;
    }
    if (korea()) {
      const keys = st.site === null ? ids : [...new Set(siteIds().map((id) => sidoOf(regionOf(reg, id))))];
      map.setFills(Object.fromEntries(keys.map((id) => [id, 1])));
      map.setBold(null);
      // 한 건을 볼 때: 시·도 이름 대신 시·군·구의 점과 이름(가렸으면 목록에서 펼친 곳의 이름만)
      const open = new Set([...st.shown].flatMap((i) => ITEMS[i].ids));
      map.setDots(st.site === null ? [] : siteIds().map((id) => { const p = reg.point(id)!; return { at: project(p[0], p[1]), ...(!st.hide || open.has(id) ? { text: L.short(sggOf(id)) } : {}) }; }));
      // 전국: 시·도 이름 옆에 몇 곳
      const items = reg.region('korea')!.items;
      map.setLabels(st.site !== null ? [] : keys.map((id) => ({ id, text: `${L.short(items.find((i) => i.id === id)!)}\u00a0${inside.get(keyOfSido.get(id)!)!.length}` })), { mode: 'must', minWidth: 0 });
      return;
    }
    map.setDots([]);
    map.setFills(Object.fromEntries(ids.map((id) => [id, ITEMS.find((o) => o.ids.includes(id))!.tone ?? 1])));
    map.setBold(st.sel ? [st.sel] : null);
    // 가렸으면 고른 곳(설명을 보는 곳)과 목록에서 펼친 유산이 있는 곳의 이름만
    const open = new Set([...st.shown].flatMap((i) => ITEMS[i].ids));
    map.setLabels(ids.filter((id) => !st.hide || id === st.sel || open.has(id)).map((id) => ({ id, text: old ? nameOf(ITEMS.find((o) => o.ids[0] === id)!) : L.short(sggOf(id)) })), { mode: 'must', minWidth: 0 });
  }

  const placePad = (): Pad => {
    const m = matchMedia('(min-width: 1024px)').matches ? 24 : 12, base: Pad = { t: m, r: m, b: m, l: m };
    return home && shapes ? insetPad(ui.host, shapes, home, shapes.ids, base) : base;
  };

  /** 지역을 바꾸면 지도를 새로 놓는다. 받는 사이 또 바꾸면 마지막 것만 그린다 */
  async function load() {
    const key = st.region, r = reg.region(key)!;
    map?.destroy();
    map = null;
    ui.host.replaceChildren();
    ui.host.classList.remove('map-fail');
    ui.reset.hidden = true;
    paint();
    // 전국 지도에는 울릉도·독도 확대 상자(다른 전국 지도와 같다). 안내 줄 자리는 전국에서만 비워 둔다
    ui.co.hidden = true;
    ui.co.style.display = korea() ? '' : 'none';
    let s: Shapes, east: Awaited<ReturnType<typeof loadEast>> = null;
    try { [s, east] = await Promise.all([shapesOf(ctx, key), korea() ? loadEast() : null]); } catch {
      if (alive && st.region === key) { ui.host.textContent = L.mapFail; ui.host.classList.add('map-fail'); }
      return;
    }
    if (!alive || st.region !== key || map) return;
    shapes = s;
    const v = wholeView(r);
    home = boxOf(v.fit);
    if (border) ({ shapes: s, home } = withNorth(s, key, home));
    map = createSvgMap(ui.host, {
      shapes: s, interaction: 'full', contextNames: true, scaleBar: true, scaleMinWidth: STAGE_SCALE_MIN, ctxName: ctxNamer(reg), insetNote: L.inset, isleNote: L.isles, insetAlways: true, plateHome: r.layer === 'sido',
      onTap, onZoomed: (z) => { ui.reset.hidden = !z; },
    });
    map.setActive(r.items.map((i) => i.id));
    map.setIsles(v.isles);
    map.setHome(home, curPad = placePad());
    if (east) putEast(map, ui.host, east);
    paintMap();
  }

  /** 보기를 바꾼다. 지역이 그대로면 지도는 두고 칠·이름·글만 */
  function go(next: { region?: string; site?: number | null; sel?: string | null; from?: number | null; why?: boolean }) {
    const from = st.region;
    st.region = next.region ?? st.region;
    st.site = next.site ?? null;
    st.sel = next.sel ?? null;
    st.from = next.from ?? null;
    st.why = next.why ?? false;
    st.shown.clear();
    history.replaceState(history.state, '', location.pathname + location.search + toHash({ name: 'studyMap', kind, region: st.region }));
    if (from !== st.region) void load(); else paint();
    ui.band.scrollTop = 0;
    const sel = st.sel;
    if (sel) requestAnimationFrame(() => requestAnimationFrame(() => { if (alive && st.sel === sel && map?.isZoomed()) map.reveal([sel], curPad); }));
  }

  /** 기후 그래프: 칸이 아니라 누른 자리에서 가장 가까운 점을 고른다(강릉과 대관령은 같은 시·도다) */
  let tapAt: [number, number] | null = null;
  const onPointer = (e: PointerEvent) => { tapAt = [e.clientX, e.clientY]; };
  function tapDot() {
    const svg = ui.host.querySelector('svg'), m = svg?.getScreenCTM();
    if (!tapAt || !m) return;
    const near = SITES.map((s) => { const v = STATIONS[s.site], [x, y] = project(v.lon, v.lat); return { s, d: Math.hypot(m.a * x + m.c * y + m.e - tapAt![0], m.b * x + m.d * y + m.f - tapAt![1]) }; }).sort((a, b) => a.d - b.d)[0];
    if (near.d <= 44) go({ region: 'korea', site: near.s.site });
  }

  function onTap(tap: Tap) {
    if (!alive) return;
    if (climate) return tapDot();
    if (tap.type !== 'cell') return;
    if (korea()) { const k = keyOfSido.get(tap.id) ?? reg.regions.find((r) => sidoOf(r.key) === tap.id)?.key; if (k && (!border || keyOfSido.has(tap.id))) go({ region: k }); return; }
    if (lit().includes(tap.id)) go({ sel: tap.id });
  }

  const onClick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-sd]');
    if (!alive || !b) return;
    const a = b.dataset.sd, arg = Number(b.dataset.arg);
    if (a === 'reset') { map?.resetView(true); return; }
    if (a === 'photo' || a === 'photos') {
      const at = Number(b.dataset.n ?? 0), cell = (n: number) => ui.band.querySelector<HTMLElement>(`[data-sd="photo"][data-arg="${arg}"][data-n="${n}"]`);
      if (a === 'photos') {
        const y = ui.band.scrollTop, n = ui.band.querySelectorAll(`[data-sd="photo"][data-arg="${arg}"]`).length;
        openPhotos.add(arg);
        paint();
        ui.band.scrollTop = y;
        cell(n)?.focus({ preventScroll: true });
      } else if (!viewer) viewer = openViewer(root, ctx.base, arg < 0 ? { ...photos.why, photos: photos.why.photos.slice(0, 2) } : photos[photoKey(ITEMS[arg])], arg < 0 ? t.whyTitle : nameOf(ITEMS[arg]), at, (n) => { viewer = null; (cell(n) ?? cell(at))?.focus(); });
      return;
    }
    if (a === 'hide' || a === 'show') {
      if (a === 'hide') { st.hide = !st.hide; st.shown.clear(); } else st.shown.add(arg);
      const y = ui.band.scrollTop;
      paint();
      ui.band.scrollTop = y;
      ui.band.querySelector<HTMLElement>(a === 'hide' ? '[data-sd="hide"]' : `[data-sd="item"][data-arg="${arg}"]`)?.focus({ preventScroll: true });
      return;
    }
    const fromWhy = st.why;
    if (a === 'why') go({ region: 'korea', why: true });
    else if (a === 'site') go({ region: 'korea', site: arg });
    else if (a === 'all' || a === 'korea') go({ region: 'korea' });
    else if (a === 'region') go({});
    else if (a === 'from') go({ region: 'korea', site: st.from });
    // 유산을 누르면 그 지역 지도에서 그 시·군·구를 보인다(지역 지도에서 눌렀으면 그 지역 안의 곳)
    else if (a === 'item') { const o = ITEMS[arg], id = o.ids.find((x) => regionOf(reg, x) === st.region) ?? o.ids[0]; last = arg; go({ region: regionOf(reg, id), sel: id, from: st.site }); }
    const row = fromWhy && a === 'all' ? ui.band.querySelector<HTMLElement>('.sd-why') : a === 'region' || a === 'from' ? ui.band.querySelector<HTMLElement>(`[data-sd="item"][data-arg="${last}"]`) : null;
    if (row) { row.scrollIntoView({ block: 'center' }); row.focus({ preventScroll: true }); return; }
    ui.band.querySelector<HTMLElement>('.sd-back')?.focus({ preventScroll: true });
    // 한 시·군·구에 유산이 여럿이면 누른 유산이 바로 보이게(첫 유산이면 맨 위 그대로)
    const li = a === 'item' ? ui.band.querySelector<HTMLElement>(`[data-li="${arg}"]`) : null;
    if (li?.previousElementSibling) ui.band.scrollTop += li.getBoundingClientRect().top - ui.band.getBoundingClientRect().top;
  };
  const onChange = () => { if (!alive) return; const v = ui.pick.value; if (climate) go({ region: 'korea', site: v === 'korea' ? null : Number(v.slice(1)) }); else go({ region: v }); };
  root.addEventListener('click', onClick);
  ui.host.addEventListener('pointerup', onPointer, true);
  ui.pick.addEventListener('change', onChange);

  // 지도 칸의 폭이 바뀌면(창 크기 · 회전) 섬 상자 자리와 여백을 다시 정한다(ui/border.ts 와 같다)
  let hostW = 0;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    const w = ui.host.clientWidth;
    if (w === hostW) return;
    hostW = w;
    if (climate) drawGraph();
    if (map) { map.setPad(curPad = placePad(), false); paintMap(); }
  }) : null;
  ro?.observe(ui.host);

  void load();
  if (kind === 'heritage' || border) loadPhotos(ctx.base, border ? 'border' : 'heritage').then((f) => { if (!alive) return; photos = f; const y = ui.band.scrollTop; if (border || st.sel || st.site !== null) { paint(); ui.band.scrollTop = y; } }, () => {});
  return {
    /** 뒤로 단추: 사진을 크게 보던 중이면 사진만 닫는다 */
    pop() { if (!viewer) return false; viewer.close(); return true; },
    destroy() { alive = false; viewer?.drop(); root.removeEventListener('click', onClick); ro?.disconnect(); map?.destroy(); },
  };
}
