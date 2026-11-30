// 발췌기 · 내보내기 (PNG / HTML / 텍스트)
import { renderExcerpt, resolve, fontUrls, RATIOS, visibleMessages, parseText, blocksToText } from './render.js';

export function blobToDataUrl(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}

async function urlToDataUrl(url) {
  try {
    const res = await fetch(url, { credentials: 'omit' });
    if (!res.ok) throw new Error(res.status);
    return await blobToDataUrl(await res.blob());
  } catch (e) {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
      const r = await chrome.runtime.sendMessage({ type: 'pe:fetch-image', url }).catch(() => null);
      if (r && r.ok) return r.data;
    }
    return null;
  }
}

export function download(blobOrText, filename, type = 'text/plain') {
  const blob = blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

// ───────────────────────── 글꼴 넣기 ─────────────────────────
const cache = new Map();

function parseRange(range) {
  return range.split(',').map((r) => {
    const [a, b] = r.trim().replace(/^U\+/i, '').split('-');
    return [parseInt(a, 16), b ? parseInt(b, 16) : parseInt(a, 16)];
  });
}

/** 실제로 쓴 글자가 든 조각만 받아 data URL로 넣은 @font-face */
async function embedOne(url, codes) {
  let css = cache.get(url);
  if (!css) {
    const res = await fetch(url);
    if (!res.ok) throw new Error('font ' + res.status);
    css = await res.text();
    cache.set(url, css);
  }
  const faces = css.match(/@font-face\s*{[^}]*}/g) || [];
  const out = await Promise.all(faces.map(async (face) => {
    const rm = face.match(/unicode-range:\s*([^;}]+)/);
    if (rm) {
      const ranges = parseRange(rm[1]);
      if (!codes.some((c) => ranges.some(([a, b]) => c >= a && c <= b))) return '';
    }
    const um = face.match(/url\((['"]?)([^)'"]+)\1\)\s*format\((['"]?)woff2\3\)/) || face.match(/url\((['"]?)([^)'"]+)\1\)/);
    if (!um) return '';
    const fontUrl = new URL(um[2], url).href;
    let data = cache.get(fontUrl);
    if (!data) {
      const r = await fetch(fontUrl);
      if (!r.ok) return '';
      data = await blobToDataUrl(await r.blob());
      cache.set(fontUrl, data);
    }
    return face.replace(/src:[^;}]+/, `src:url(${data})`);
  }));
  return out.filter(Boolean).join('\n');
}

async function embedFontCss(urls, html) {
  const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const codes = [...new Set([...text, ...'0123456789|*“” '])].map((c) => c.codePointAt(0));
  const parts = await Promise.all([...new Set(urls)].map((u) => embedOne(u, codes).catch(() => '')));
  return parts.join('\n');
}

// ───────────────────────── 측정 ─────────────────────────
let mframe = null;
let measureLock = Promise.resolve();
/** 미리보기와 이미지 만들기가 겹쳐도 측정 iframe을 하나씩 쓰도록 */
function measure(html, css, width) {
  const run = measureLock.then(() => measureNow(html, css, width));
  measureLock = run.catch(() => {});
  return run;
}
async function measureNow(html, css, width) {
  if (!mframe) {
    mframe = document.createElement('iframe');
    mframe.style.cssText = 'position:fixed;left:-99999px;top:0;border:0;visibility:hidden;height:100px';
    document.body.appendChild(mframe);
  }
  mframe.style.width = width + 'px';
  const doc = mframe.contentDocument;
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0}${css}</style></head><body>${html}</body></html>`);
  doc.close();
  try { await doc.fonts.ready; } catch (e) { /* noop */ }
  await Promise.all([...doc.images].map((im) => (im.complete ? null : new Promise((r) => { im.onload = im.onerror = r; }))));
  const root = doc.body.firstElementChild;
  const top = root.getBoundingClientRect().top;
  const units = [...root.querySelectorAll('[data-b]')].map((el) => {
    const r = el.getBoundingClientRect();
    return { key: el.getAttribute('data-b'), top: r.top - top, bottom: r.bottom - top };
  });
  return { height: Math.ceil(root.getBoundingClientRect().height), units };
}

/** 미리보기용: 글꼴 CSS를 @import로 */
export const previewCss = (settings) => fontUrls(settings).map((u) => `@import url("${u}");`).join('');

const MAX_CANVAS = 16000;

/**
 * 장 나누기. 비율이 정해져 있으면 그 크기의 카드 여러 장, 맞춤이면 한 장(너무 길 때만 나눔)
 * 반환: [{ html, height }]
 */
// 한 장보다 긴 문단·대사를 문장 단위로 k조각 내기
const SENT_RE = /[^.!?。？！…]+(?:[.!?。？！…]+["”’'」)]*)\s*|[^.!?。？！…]+$/g;
function chunkText(text, k) {
  const lines = String(text).split('\n');
  let pieces = lines.flatMap((l, li) => (l.match(SENT_RE) || [l]).map((t, ti) => ({ t: t.trim(), nl: li > 0 && ti === 0 })).filter((x) => x.t));
  if (pieces.length < k) pieces = lines.flatMap((l, li) => l.split(/\s+/).filter(Boolean).map((t, ti) => ({ t, nl: li > 0 && ti === 0 })));
  if (pieces.length <= 1) return [String(text)];
  k = Math.min(k, pieces.length);
  const total = pieces.reduce((a, x) => a + x.t.length, 0);
  const out = [];
  let cur = '';
  let acc = 0;
  pieces.forEach((x, i) => {
    cur += cur ? (x.nl ? '\n' : ' ') + x.t : x.t;
    acc += x.t.length;
    const left = pieces.length - i - 1;
    if (out.length < k - 1 && left > 0 && (acc >= (total * (out.length + 1)) / k || left <= k - 1 - out.length - 1)) { out.push(cur); cur = ''; }
  });
  if (cur) out.push(cur);
  return out;
}
function splitBlock(b, k) {
  if (b.type === 'para') return chunkText(b.lines.join('\n'), k).map((t) => ({ type: 'para', lines: t.split('\n') }));
  if (b.type !== 'dialogue') return [b];
  let main = b.text;
  const q = main.match(/^(["“「])([\s\S]*)(["”」])$/);
  if (q) main = q[2];
  const mains = chunkText(main, k);
  const transIn = b.trans.map((t) => t.replace(/^\s*[(（]\s*/, '').replace(/\s*[)）]\s*$/, '')).join(' ');
  const trans = transIn ? chunkText(transIn, mains.length) : [];
  return mains.map((t, i) => ({ ...b, text: q ? q[1] + t + q[3] : t, trans: trans[i] ? [`(${trans[i]})`] : [] }));
}

export async function paginate(capture, settings, css = '', scale = 2, depth = 0) {
  const R = resolve(settings);
  const W = R.width;
  const ratio = (RATIOS[R.st.ratio] || {}).r;
  const H = ratio ? Math.round(W * ratio) : Math.floor(MAX_CANVAS / scale);

  if (!ratio) {
    const full = renderExcerpt(capture, settings);
    const m = await measure(full, css, W);
    if (m.height <= H) return [{ html: full, height: m.height }];
  }

  // 문단·대사 단위로 높이를 재서 나누기
  const vis = visibleMessages(capture, R.st);
  const units = vis.flatMap((m) => parseText(m.text).map((b, bi) => ({ key: `${m.index}:${bi}`, mi: m.index, role: m.role, b })));
  if (!units.length) return [{ html: renderExcerpt(capture, settings), height: 100 }];
  const m = await measure(renderExcerpt(capture, settings, { exclude: new Set() }), css, W);
  const pos = new Map(m.units.map((u) => [u.key, u]));
  const first = m.units[0] ? m.units[0].top : 0;
  const lastU = m.units[m.units.length - 1];
  const overhead = first + (m.height - (lastU ? lastU.bottom : m.height));
  const heights = units.map((u, i) => {
    const p = pos.get(u.key);
    const next = units[i + 1] && pos.get(units[i + 1].key);
    if (!p) return 0;
    return (next ? next.top : p.bottom) - p.top;
  });

  // 한 장에 안 들어가는 덩어리는 쪼개서 다시 재기
  const avail = H - overhead;
  if (ratio && depth < 2 && heights.some((h) => h > avail)) {
    const byMsg = new Map();
    units.forEach((u, i) => {
      const parts = heights[i] > avail ? splitBlock(u.b, Math.ceil(heights[i] / (avail * 0.85))) : [u.b];
      if (!byMsg.has(u.mi)) byMsg.set(u.mi, { role: u.role, blocks: [] });
      byMsg.get(u.mi).blocks.push(...parts);
    });
    const cap2 = { ...capture, messages: [...byMsg.values()].map((x) => ({ role: x.role, text: blocksToText(x.blocks) })) };
    return paginate(cap2, { ...settings, includeUser: true }, css, scale, depth + 1);
  }

  const groups = [];
  let cur = [];
  let used = 0;
  units.forEach((u, i) => {
    if (cur.length && used + heights[i] > H - overhead) { groups.push(cur); cur = []; used = 0; }
    cur.push(u);
    used += heights[i];
  });
  if (cur.length) groups.push(cur);

  const outSettings = { ...settings, includeUser: true };
  const build = (g) => {
    const messages = [];
    g.forEach((u) => {
      const last = messages[messages.length - 1];
      if (last && last.mi === u.mi) last.blocks.push(u.b);
      else messages.push({ mi: u.mi, role: u.role, blocks: [u.b] });
    });
    return renderExcerpt({ messages: messages.map((x) => ({ role: x.role, text: blocksToText(x.blocks) })) }, outSettings);
  };

  const design = !!R.st.design;
  if (design && ratio) {
    // 디자인 테마: 틀이 페이지 높이를 채우도록 min-height로 재고, 넘치면 덜어내기
    const bd = (g, extra) => {
      const messages = [];
      g.forEach((u) => {
        const last = messages[messages.length - 1];
        if (last && last.mi === u.mi) last.blocks.push(u.b);
        else messages.push({ mi: u.mi, role: u.role, blocks: [u.b] });
      });
      return renderExcerpt({ messages: messages.map((x) => ({ role: x.role, text: blocksToText(x.blocks) })) }, outSettings, extra);
    };
    for (let i = 0; i < groups.length; i++) {
      let h = (await measure(bd(groups[i], { pageHeight: H, pageMode: 'min' }), css, W)).height;
      while (h > H && groups[i].length > 1) {
        const moved = groups[i].pop();
        if (!groups[i + 1]) groups.push([]);
        groups[i + 1].unshift(moved);
        h = (await measure(bd(groups[i], { pageHeight: H, pageMode: 'min' }), css, W)).height;
      }
    }
    return groups.map((g, i) => ({ html: bd(g, { pageHeight: H, pageMode: 'fixed', page: { n: i + 1, total: groups.length } }), height: H }));
  }

  const renderExcerptPage = (g, i, total) => {
    const messages = [];
    g.forEach((u) => {
      const last = messages[messages.length - 1];
      if (last && last.mi === u.mi) last.blocks.push(u.b);
      else messages.push({ mi: u.mi, role: u.role, blocks: [u.b] });
    });
    return renderExcerpt({ messages: messages.map((x) => ({ role: x.role, text: blocksToText(x.blocks) })) }, outSettings, { page: { n: i + 1, total } });
  };
  const pages = [];
  for (let i = 0; i < groups.length; i++) {
    let html = build(groups[i]);
    let h = (await measure(html, css, W)).height;
    // 어림값이 빗나가 넘치면 마지막 덩어리를 다음 장으로
    while (h > H && groups[i].length > 1) {
      const moved = groups[i].pop();
      if (!groups[i + 1]) groups.push([]);
      groups[i + 1].unshift(moved);
      html = build(groups[i]);
      h = (await measure(html, css, W)).height;
    }
    if (design) html = renderExcerptPage(groups[i], i, groups.length);
    if (ratio) {
      // 덩어리 하나가 한 장보다 길면 글자를 줄여서 맞춤
      // (가로 폭은 유지: 줄인 만큼 넓게 다시 흘림)
      let inner = html;
      if (h > H) {
        const fit = async (z) => (await measure(html.replace(`width:${W}px`, `width:${(W / z).toFixed(1)}px`), css, W / z)).height * z <= H;
        let lo = H / h, hi = 1;
        for (let t = 0; t < 6; t++) { const mid = (lo + hi) / 2; if (await fit(mid)) lo = mid; else hi = mid; }
        const z = lo;
        inner = html.replace(`width:${W}px`, `width:${(W / z).toFixed(1)}px`).replace(/^<div style="/, `<div style="zoom:${z.toFixed(4)};`);
      }
      html = `<div style="width:${W}px;height:${H}px;background:${R.st.bg};display:flex;flex-direction:column;justify-content:center;overflow:hidden">${inner}</div>`;
      h = H;
    }
    pages.push({ html, height: h });
  }
  return pages;
}

// ───────────────────────── HTML → PNG ─────────────────────────
function toXhtml(html) {
  const doc = new DOMParser().parseFromString(`<!doctype html><html><body>${html}</body></html>`, 'text/html');
  const ser = new XMLSerializer();
  return [...doc.body.childNodes].map((n) => ser.serializeToString(n)).join('');
}

async function htmlToPng(html, css, width, height, scale) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}">`
    + `<foreignObject x="0" y="0" width="${width}" height="${height}">`
    + `<div xmlns="http://www.w3.org/1999/xhtml" style="margin:0;padding:0;width:${width}px"><style>${css.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>${toXhtml(html)}</div>`
    + '</foreignObject></svg>';
  const img = new Image();
  // blob: 주소는 캔버스를 오염시켜서 data: 주소로
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('이미지 변환 실패'))), 'image/png'));
}

async function inlineImages(html) {
  const urls = new Set();
  html.replace(/<img[^>]+src="(https?:[^"]+)"/g, (m, u) => { urls.add(u); return m; });
  let failed = 0;
  for (const u of urls) {
    const d = await urlToDataUrl(u.replace(/&amp;/g, '&'));
    if (!d) failed++;
    html = html.split(`src="${u}"`).join(`src="${d || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}"`);
  }
  return { html, failed };
}


/** PNG Blob 목록 */
export async function exportPng(capture, settings, { scale = 2, onStatus = () => {} } = {}) {
  const R = resolve(settings);
  onStatus('글꼴 준비 중');
  const full = renderExcerpt(capture, settings);
  let css = '';
  let fontOk = true;
  try { css = await embedFontCss([...fontUrls(settings), ...(/Nanum Gothic Coding/.test(full) ? ['https://fonts.googleapis.com/css2?family=Nanum+Gothic+Coding&display=swap'] : [])], full); } catch (e) { fontOk = false; }
  if (!css) fontOk = false;
  const pages = await paginate(capture, settings, css, scale);
  const blobs = [];
  let failed = 0;
  for (let i = 0; i < pages.length; i++) {
    onStatus(pages.length > 1 ? `이미지 만드는 중 ${i + 1}/${pages.length}` : '이미지 만드는 중');
    const r = await inlineImages(pages[i].html);
    failed += r.failed;
    blobs.push(await htmlToPng(r.html, css, R.width, pages[i].height, Math.min(scale, MAX_CANVAS / pages[i].height)));
  }
  return { blobs, fontOk, failed };
}

/** 붙여넣기용 HTML 코드 */
export function exportHtml(capture, settings, { fontLink = true } = {}) {
  const links = fontLink ? fontUrls(settings).map((u) => `<link rel="stylesheet" href="${u.replace(/&/g, '&amp;')}">\n`).join('') : '';
  return links + renderExcerpt(capture, settings);
}
