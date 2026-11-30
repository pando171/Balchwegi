// 발췌기 · 본문 정리 + 렌더러
// 어느 사이트에서 가져와도 같은 형식(지문 / 이름 | 대사 / (번역))으로 정리해서 그린다.
// 결과물은 전부 인라인 스타일 HTML이라 그대로 복사해 붙여넣을 수 있다.

// ───────────────────────── 글꼴 ─────────────────────────
export const FONTS = {
  pretendard: { label: '프리텐다드', family: 'Pretendard Variable', fb: "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif", css: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css' },
  notosans: { label: '본고딕', family: 'Noto Sans KR', fb: 'sans-serif', g: 'Noto+Sans+KR:wght@400;700' },
  nanumgothic: { label: '나눔고딕', family: 'Nanum Gothic', fb: 'sans-serif', g: 'Nanum+Gothic:wght@400;700' },
  gowundodum: { label: '고운돋움', family: 'Gowun Dodum', fb: 'sans-serif', g: 'Gowun+Dodum' },
  ibmplex: { label: 'IBM Plex Sans', family: 'IBM Plex Sans KR', fb: 'sans-serif', g: 'IBM+Plex+Sans+KR:wght@400;700' },
  notoserif: { label: '본명조', family: 'Noto Serif KR', fb: 'serif', g: 'Noto+Serif+KR:wght@400;700' },
  nanummyeongjo: { label: '나눔명조', family: 'Nanum Myeongjo', fb: 'serif', g: 'Nanum+Myeongjo:wght@400;700' },
  gowunbatang: { label: '고운바탕', family: 'Gowun Batang', fb: 'serif', g: 'Gowun+Batang:wght@400;700' },
  hahmlet: { label: '함렛', family: 'Hahmlet', fb: 'serif', g: 'Hahmlet:wght@400;700' },
  songmyung: { label: '송명', family: 'Song Myung', fb: 'serif', g: 'Song+Myung' },
  coding: { label: '나눔고딕코딩', family: 'Nanum Gothic Coding', fb: 'monospace', g: 'Nanum+Gothic+Coding:wght@400;700' },
  pen: { label: '나눔손글씨 펜', family: 'Nanum Pen Script', fb: 'cursive', g: 'Nanum+Pen+Script' },
};

export function fontCssUrl(key) {
  const f = FONTS[key] || FONTS.pretendard;
  return f.css || `https://fonts.googleapis.com/css2?family=${f.g}&display=swap`;
}
export function fontStack(key) {
  const f = FONTS[key] || FONTS.pretendard;
  return `'${f.family}', ${f.fb}`;
}

// ───────────────────────── 구성(테마) ─────────────────────────
export const LAYOUTS = {
  basic: { name: '기본', desc: '이름 | 대사' },
  label: { name: '이름표', desc: '이름을 위에 작게' },
  script: { name: '대본', desc: '이름은 왼쪽 칸' },
  quote: { name: '인용', desc: '대사 옆 세로선' },
  card: { name: '카드', desc: '대사를 상자에' },
  bubble: { name: '말풍선', desc: '대사를 말풍선에' },
  book: { name: '책', desc: '들여쓰기·따옴표' },
  compact: { name: '촘촘하게', desc: '간격 좁게' },
};

export const SIZES = { s: 14, m: 15, l: 16.5 };

/** 이미지 비율 (세로/가로). auto = 글 길이에 맞춤 */
export const RATIOS = {
  auto: { label: '맞춤' },
  '1:1': { label: '1:1', r: 1 },
  '4:5': { label: '4:5', r: 5 / 4 },
  '3:4': { label: '3:4', r: 4 / 3 },
  '2:3': { label: '2:3', r: 3 / 2 },
  '9:16': { label: '9:16', r: 16 / 9 },
  '4:3': { label: '4:3', r: 3 / 4 },
  '16:9': { label: '16:9', r: 9 / 16 },
};

export const DEFAULT_SETTINGS = {
  layout: 'basic',
  narrFont: 'pretendard',
  dialFont: 'pretendard',
  size: 'm',
  bg: '#ffffff',
  narr: '#8a8a8f',      // 지문: 회색
  dial: '#1b1b1d',      // 대사: 검정
  italic: false,
  translation: 'below', // below | hide | only
  ratio: 'auto',
  nameBold: true,       // 이름 굵게
  dialQuote: 'none',    // 대사 따옴표: none | curly(“ ”) | corner(「 」)
  transParen: true,     // 번역 괄호 넣기
  transStyle: 'dial',   // 번역 모양: dial(대사처럼 작게) | narr(지문처럼)
  gapSize: 'm',         // (예전 값, fontPx 등으로 대체)
  fontPx: 15,           // 글씨 크기 px (대사 기준, 지문·번역은 0.9배)
  lineHeight: 1.9,      // 줄 간격 (배수)
  letterSpacing: 0,     // 자간 px
  scaleX: 100,          // 장평 %
  paraGap: 15,          // 문단 간격 px
  padding: 44,          // 여백 px
  designTune: {},       // 디자인 테마별로 사용자가 바꾼 텍스트 값 { 테마이름: { fontPx, ... } }
  sepText: '|',         // 기본 구성에서 이름과 대사 사이 기호
  style: {},            // 부분별 추가 CSS (사용자 테마)
  design: null,         // 디자인 테마 { name, width, fonts, fields, html, css }
  fieldValues: {},      // 디자인 테마 문구 칸에 사용자가 쓴 값
  includeUser: false,
};

/** 테마(=설정 묶음)에 담기는 항목 */
export const PRESET_KEYS = ['layout', 'narrFont', 'dialFont', 'size', 'bg', 'narr', 'dial', 'italic', 'translation', 'ratio', 'nameBold', 'dialQuote', 'transParen', 'transStyle', 'gapSize', 'fontPx', 'lineHeight', 'letterSpacing', 'scaleX', 'paraGap', 'padding', 'sepText', 'style', 'design'];

/** 텍스트 슬라이더 범위 */
export const TUNE = {
  fontPx: { label: '글씨 크기', min: 11, max: 24, step: 0.5, unit: 'px' },
  lineHeight: { label: '줄 간격', min: 1.2, max: 2.6, step: 0.05, unit: 'x' },
  letterSpacing: { label: '자간', min: -1.5, max: 4, step: 0.1, unit: 'px' },
  scaleX: { label: '장평', min: 80, max: 120, step: 1, unit: '%' },
  paraGap: { label: '문단 간격', min: 0, max: 40, step: 1, unit: 'px' },
  padding: { label: '여백', min: 12, max: 90, step: 2, unit: 'px' },
};
const clampTune = (k, v) => { const t = TUNE[k]; const n = Number(v); return Number.isFinite(n) ? Math.min(t.max, Math.max(t.min, n)) : undefined; };

/** 사용자 테마로 꾸밀 수 있는 부분 */
export const STYLE_PARTS = {
  box: '발췌 전체 상자 (바깥 테두리·여백·그림자)',
  turn: '메시지 하나를 감싸는 칸',
  narr: '지문 문단',
  dial: '대사 덩어리 (이름 + 대사 + 번역)',
  name: '이름',
  sep: '이름과 대사 사이 기호 (기본 구성에서만)',
  trans: '번역 줄',
};

/** 꾸밈에 쓸 수 있는 CSS 속성 */
export const STYLE_PROPS = ['color', 'background', 'background-color', 'background-image', 'border', 'border-top', 'border-right', 'border-bottom', 'border-left',
  'border-color', 'border-style', 'border-width', 'border-radius', 'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'word-spacing',
  'line-height', 'text-align', 'text-indent', 'text-transform', 'text-shadow', 'box-shadow', 'opacity', 'text-decoration', 'text-decoration-color',
  'text-underline-offset', 'display', 'max-width', 'outline', 'outline-offset'];
const PROP_SET = new Set(STYLE_PROPS);

/** CSS 선언 문자열 검사: 허용 속성만, url·따옴표·괄호 장난 금지 */
export function sanitizeDecl(str) {
  if (typeof str !== 'string') return '';
  return str.split(';').map((d) => {
    const i = d.indexOf(':');
    if (i < 0) return '';
    const prop = d.slice(0, i).trim().toLowerCase();
    const val = d.slice(i + 1).trim();
    if (!PROP_SET.has(prop) || !val || val.length > 200) return '';
    if (!/^[#\w\s(),.%+\-/!]*$/.test(val) || /url|expression|javascript|import|var\(/i.test(val)) return '';
    if (prop === 'display' && !/^(block|inline|inline-block|none)$/.test(val)) return '';
    return `${prop}:${val}`;
  }).filter(Boolean).join(';').slice(0, 1000);
}
export function sanitizeStyle(obj) {
  const out = {};
  if (!obj || typeof obj !== 'object') return out;
  for (const k of Object.keys(STYLE_PARTS)) {
    const v = sanitizeDecl(obj[k]);
    if (v) out[k] = v;
  }
  return out;
}

const SAFE_CSS = /^[#\w\s(),.%+-]{1,300}$/;
const safeCss = (v) => typeof v === 'string' && SAFE_CSS.test(v.trim()) && !/url\s*\(|expression/i.test(v);

/** 가져온 테마 검사 — 허용된 값만 남김 */
export function sanitizePreset(p) {
  if (!p || typeof p !== 'object') return null;
  const out = { name: String(p.name || '내 테마').replace(/[<>"&]/g, '').trim().slice(0, 20) || '내 테마' };
  if (LAYOUTS[p.layout]) out.layout = p.layout;
  if (FONTS[p.narrFont]) out.narrFont = p.narrFont;
  if (FONTS[p.dialFont]) out.dialFont = p.dialFont;
  if (SIZES[p.size]) out.size = p.size;
  for (const k of ['bg', 'narr', 'dial']) if (safeCss(p[k])) out[k] = p[k].trim();
  if (typeof p.italic === 'boolean') out.italic = p.italic;
  if (['below', 'hide', 'only'].includes(p.translation)) out.translation = p.translation;
  if (RATIOS[p.ratio]) out.ratio = p.ratio;
  if (typeof p.nameBold === 'boolean') out.nameBold = p.nameBold;
  if (['none', 'curly', 'corner'].includes(p.dialQuote)) out.dialQuote = p.dialQuote;
  if (typeof p.transParen === 'boolean') out.transParen = p.transParen;
  if (['dial', 'narr'].includes(p.transStyle)) out.transStyle = p.transStyle;
  if (['s', 'm', 'l'].includes(p.gapSize)) out.gapSize = p.gapSize;
  for (const k of Object.keys(TUNE)) { const v = clampTune(k, p[k]); if (v !== undefined) out[k] = v; }
  // 예전 코드(size/gapSize만 있음) 호환
  if (out.fontPx === undefined && SIZES[p.size]) out.fontPx = SIZES[p.size];
  if (out.paraGap === undefined && p.gapSize) out.paraGap = { s: 9, m: 15, l: 22 }[p.gapSize];
  if (typeof p.sepText === 'string') out.sepText = p.sepText.replace(/[<>&"]/g, '').slice(0, 3);
  if (p.style && typeof p.style === 'object') out.style = sanitizeStyle(p.style);
  const d = p.design || ((p.html || p.css) ? p : null);
  if (d) { const sd = sanitizeDesign({ ...d, name: out.name }); if (sd) out.design = sd; }
  return Object.keys(out).length > 1 ? out : null;
}

export function presetToCode(p) {
  const o = { name: p.name };
  PRESET_KEYS.forEach((k) => { if (p[k] !== undefined) o[k] = p[k]; });
  return '발췌기테마' + JSON.stringify(o);
}
export function presetFromCode(code) {
  try {
    const m = String(code).match(/\{[\s\S]*\}/);
    return m ? sanitizePreset(JSON.parse(m[0])) : null;
  } catch (e) { return null; }
}

// ───────────────────────── 형식 통일 ─────────────────────────
export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');

export const DIAL_MARK = '\uE000'; // 가져올 때 사이트가 대사라고 알려 준 줄
const DIALOGUE_RE = /^\s*([^|｜*\n"“”'.,!?…~()（）]{1,24}?)\s*[|｜]\s*(.*)$/;
const TRANS_RE = /^\s*[(（][\s\S]*[)）]\s*$/;
const BREAK_RE = /^\s*(?:-{3,}|\*\s?\*\s?\*|＊\s?＊\s?＊)\s*$/;
const IMAGE_RE = /^\s*!\[[^\]]*\]\((\S+?)\)\s*$/;

/**
 * 사이트마다 다른 표기를 하나로:
 *  - *기울임*, **굵게** 표시 제거 (지문은 지문, 대사는 대사로만 구분)
 *  - "이름｜ "대사"" / "**이름 |** 대사" → "이름 | 대사"
 *  - 대사와 번역 사이 빈 줄 제거
 */
export function canonicalize(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const out = [];
  let inCode = false;
  for (const raw of lines) {
    if (/^\s*```/.test(raw)) { inCode = !inCode; out.push('```'); continue; }
    if (inCode) { out.push(raw); continue; }
    let l = raw.trim();
    const marked = l.startsWith(DIAL_MARK);
    l = l.split(DIAL_MARK).join('').trim();
    if (!l || IMAGE_RE.test(l) || BREAK_RE.test(l)) { out.push(l); continue; }
    l = l.replace(/\*\*([^*]+?)\*\*/g, '$1')
      .replace(/(^|[^*])\*([^*]+?)\*(?!\*)/g, '$1$2')
      .replace(/~~([^~]+?)~~/g, '$1')
      .replace(/`([^`]+?)`/g, '$1')
      .replace(/^\*+\s*|\s*\*+$/g, '')
      .trim();
    const dm = l.match(DIALOGUE_RE);
    if (dm && dm[1].trim()) {
      const t = dm[2].trim().replace(/^["“](.*)["”]$/, '$1').trim();
      l = `${dm[1].trim()} | ${t}`;
    } else if (marked && !TRANS_RE.test(l)) l = DIAL_MARK + l; // 이름 없는 대사 표시 유지
    out.push(l);
  }
  let s = out.join('\n');
  s = s.replace(/^([^\n|]{1,24} \| [^\n]*)\n\s*\n(?=[(（])/gm, '$1\n');
  s = s.replace(/^(["“][^\n]*["”])\n\s*\n(?=[(（])/gm, '$1\n'); // 이름 없는 "대사" + (번역)
  s = s.replace(/^(\uE000[^\n]*)\n\s*\n(?=[(（])/gm, '$1\n'); // 표시된 대사 + (번역)
  return s.replace(/\n{3,}/g, '\n\n').trim();
}

/** 정리된 텍스트 → 블록 */
export function parseText(text) {
  const blocks = [];
  const lines = canonicalize(text).split('\n');
  let para = null;
  let last = null;
  const flush = () => { if (para) blocks.push(para); para = null; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l === '```') {
      flush();
      const buf = [];
      i++;
      while (i < lines.length && lines[i] !== '```') buf.push(lines[i++]);
      blocks.push({ type: 'code', text: buf.join('\n') });
      last = null;
      continue;
    }
    if (!l.trim()) { flush(); continue; }
    if (BREAK_RE.test(l)) { flush(); blocks.push({ type: 'break' }); last = null; continue; }
    const im = l.match(IMAGE_RE);
    if (im) { flush(); blocks.push({ type: 'image', src: im[1] }); last = null; continue; }
    const dm = l.match(DIALOGUE_RE);
    if (dm && dm[1].trim()) {
      flush();
      last = { type: 'dialogue', name: dm[1].trim(), text: dm[2].trim(), trans: [] };
      blocks.push(last);
      continue;
    }
    if (last && last.type === 'dialogue' && TRANS_RE.test(l)) { last.trans.push(l.trim()); continue; }
    // 이름 없는 대사: 줄 전체가 따옴표로 감싸였거나, 바로 다음 줄이 (번역)
    const marked = l.startsWith(DIAL_MARK);
    const lt = marked ? l.slice(1).trim() : l.trim();
    const qm = lt.match(/^["“]([\s\S]*)["”]$/);
    const nextTrans = i + 1 < lines.length && TRANS_RE.test(lines[i + 1]) && !TRANS_RE.test(l);
    if (marked || qm || nextTrans) {
      flush();
      last = { type: 'dialogue', name: '', text: qm ? qm[1].trim() : lt, trans: [], quoted: !!qm, marked: marked && !qm };
      blocks.push(last);
      continue;
    }
    if (last && last.type === 'dialogue' && !last.text) { last.text = l.trim(); continue; }
    if (!para) para = { type: 'para', lines: [] };
    para.lines.push(l);
    last = para;
  }
  flush();
  return blocks;
}

// ───────────────────────── 그리기 ─────────────────────────
export function resolve(settings) {
  const st = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  st.style = sanitizeStyle(st.style);
  st.sepText = String(st.sepText ?? '|').replace(/[<>&"]/g, '').slice(0, 3);
  const L = LAYOUTS[st.layout] ? st.layout : 'basic';
  for (const k of Object.keys(TUNE)) { const v = clampTune(k, st[k]); st[k] = v === undefined ? DEFAULT_SETTINGS[k] : v; }
  return {
    st, L,
    size: st.fontPx,
    width: st.design ? st.design.width : (L === 'book' ? 580 : 640),
    narrFont: fontStack(st.narrFont),
    dialFont: fontStack(st.dialFont),
    lh: st.lineHeight,
    gap: `${st.paraGap}px`,
    pad: st.padding,
  };
}

const tint = (c, pct) => `color-mix(in srgb, ${c} ${pct}%, transparent)`;

const QUOTES = { curly: ['“', '”'], corner: ['「', '」'] };
const unparen = (t) => t.replace(/^\s*[(（]\s*/, '').replace(/\s*[)）]\s*$/, '');

/** 대사·번역을 설정대로 가공해서 (이스케이프된) 문자열로 */
function dialParts(b, st) {
  const q = QUOTES[st.dialQuote] || (!b.name && b.quoted ? ['"', '"'] : null);
  const wrapQ = (t) => (q && t ? q[0] + t + q[1] : t);
  const transLines = b.trans.map((t) => (st.transParen ? t.trim() : unparen(t)));
  let main = esc(b.text);
  let sub = '';
  if (st.translation === 'only' && b.trans.length) main = esc(b.trans.map(unparen).join(' '));
  else if (st.translation === 'below' && b.trans.length) sub = transLines.map(esc).join('<br>');
  return { main: wrapQ(main), sub };
}

function dialogueHtml(b, R) {
  const { st, L } = R;
  const X = (part) => (st.style[part] ? ';' + st.style[part] : '');
  const dial = st.dial;
  const { main: mainQ, sub } = dialParts(b, st);
  const main = L === 'book' && st.dialQuote === 'none' ? `“${mainQ}”` : mainQ;
  const name = esc(b.name);
  const nw = st.nameBold ? 700 : 400;
  const base = `margin:0 0 ${R.gap};color:${dial};font-family:${R.dialFont}`;
  const transStyle = st.transStyle === 'narr'
    ? `color:${st.narr};font-family:${R.narrFont}${st.italic ? ';font-style:italic' : ''}`
    : 'opacity:.6';
  const subHtml = (indent = '') => (sub ? `<span style="display:block;margin-top:.2em;font-size:.9em;${transStyle}${indent}${X('trans')}">${sub}</span>` : '');
  const smallName = `<span style="display:block;font-size:.76em;font-weight:${nw};letter-spacing:.06em;opacity:.55;margin-bottom:.2em${X('name')}">${name}</span>`;
  const sepHtml = st.sepText ? `<span style="opacity:.4;margin:0 .45em${X('sep')}">${esc(st.sepText)}</span>` : `<span style="margin-right:.5em"></span>`;

  if (!b.name && L !== 'script') {
    // 이름 없는 대사: 모양 칸(카드·말풍선·인용)은 살리고 이름만 뺌
    if (L === 'quote') return `<div style="${base};border-left:3px solid ${tint(dial, 30)};padding:.15em 0 .15em 1em${X('dial')}">${main}${subHtml()}</div>`;
    if (L === 'card') return `<div style="${base};background:${tint(dial, 6)};border:1px solid ${tint(dial, 12)};border-radius:10px;padding:.8em 1em${X('dial')}">${main}${subHtml()}</div>`;
    if (L === 'bubble') return `<div style="${base}"><span style="display:inline-block;max-width:88%;background:${tint(dial, 8)};border-radius:16px;padding:.6em .95em${X('dial')}">${main}${subHtml()}</span></div>`;
    if (L === 'book') return `<p style="${base};text-indent:1em${X('dial')}">${main}${subHtml(';text-indent:1em')}</p>`;
    return `<p style="${base}${X('dial')}">${main}${subHtml()}</p>`;
  }

  switch (L) {
    case 'label':
      return `<p style="${base}${X('dial')}">${smallName}${main}${subHtml()}</p>`;
    case 'script':
      return `<div style="${base};display:flex;gap:1em${X('dial')}"><b style="flex:none;width:5.5em;text-align:right;font-weight:${nw}${X('name')}">${name}</b><span style="flex:1;min-width:0">${main}${subHtml()}</span></div>`;
    case 'quote':
      return `<div style="${base};border-left:3px solid ${tint(dial, 30)};padding:.15em 0 .15em 1em${X('dial')}">${smallName}${main}${subHtml()}</div>`;
    case 'card':
      return `<div style="${base};background:${tint(dial, 6)};border:1px solid ${tint(dial, 12)};border-radius:10px;padding:.8em 1em${X('dial')}">${smallName}${main}${subHtml()}</div>`;
    case 'bubble':
      return `<div style="${base}"><span style="display:block;font-size:.76em;font-weight:${nw};opacity:.55;margin:0 0 .3em .4em${X('name')}">${name}</span><span style="display:inline-block;max-width:88%;background:${tint(dial, 8)};border-radius:4px 16px 16px 16px;padding:.6em .95em${X('dial')}">${main}${subHtml()}</span></div>`;
    case 'book':
      return `<p style="${base};text-indent:1em${X('dial')}">${main}<span style="font-size:.8em;opacity:.55;margin-left:.5em;text-indent:0;font-weight:${nw}${X('name')}">${name}</span>${subHtml(';text-indent:1em')}</p>`;
    case 'compact':
      return `<p style="${base}${X('dial')}"><b style="font-weight:${nw};margin-right:.5em${X('name')}">${name}</b>${main}${subHtml()}</p>`;
    default:
      return `<p style="${base}${X('dial')}"><b style="font-weight:${nw}${X('name')}">${name}</b>${sepHtml}${main}${subHtml()}</p>`;
  }
}

/** 블록 → 텍스트 (장 나누기에서 일부만 다시 글로) */
export function blocksToText(blocks) {
  return blocks.map((b) => {
    if (b.type === 'para') return b.lines.join('\n');
    if (b.type === 'dialogue') return [b.name ? `${b.name} | ${b.text}` : (b.quoted ? `"${b.text}"` : DIAL_MARK + b.text), ...b.trans].join('\n');
    if (b.type === 'break') return '---';
    if (b.type === 'image') return `![](${b.src})`;
    if (b.type === 'code') return '```\n' + b.text + '\n```';
    return '';
  }).filter(Boolean).join('\n\n');
}

/** 이름 없는 대사 목록: [{ key: '메시지:번째', text, trans }] */
export function unnamedDialogues(capture) {
  const out = [];
  (capture.messages || []).forEach((m, mi) => {
    let k = 0;
    parseText(m.text).forEach((b) => {
      if (b.type === 'dialogue' && !b.name) out.push({ key: `${mi}:${k++}`, text: b.text, trans: b.trans.join(' '), role: m.role });
    });
  });
  return out;
}

/** 사용자가 적은 이름 붙이기. nameMap: { '메시지:번째': '이름' } */
export function applyNames(capture, nameMap) {
  if (!nameMap || !Object.values(nameMap).some((v) => v && v.trim())) return capture;
  return {
    ...capture,
    messages: (capture.messages || []).map((m, mi) => {
      let k = 0;
      let changed = false;
      const blocks = parseText(m.text).map((b) => {
        if (b.type !== 'dialogue' || b.name) return b;
        const nm = String(nameMap[`${mi}:${k++}`] || '').replace(/[|｜\n]/g, '').trim().slice(0, 24);
        if (!nm) return b;
        changed = true;
        return { ...b, name: nm };
      });
      return changed ? { ...m, text: blocksToText(blocks) } : m;
    }),
  };
}

function renderBlocks(text, R, ui) {
  const { st, L } = R;
  let html = '';
  parseText(text).forEach((b, bi) => {
    const before = html.length;
    renderBlock(b);
    if (ui) {
      // 미리보기: 블록마다 눌러서 넣고 뺄 수 있게 감싸기
      const key = `${ui.mi}:${bi}`;
      const off = ui.exclude.has(key);
      const inner = html.slice(before);
      html = html.slice(0, before) + `<div data-b="${key}"${off ? ' style="opacity:.18"' : ''}>${inner}</div>`;
    }
  });
  return html;

  function renderBlock(b) {
    if (b.type === 'para') {
      const extra = (st.italic ? ';font-style:italic' : '') + (L === 'book' ? ';text-indent:1em;text-align:justify' : '');
      // 지문 글자 크기 = 대사 번역문 크기 (.9em)
      html += `<p style="margin:0 0 ${R.gap};font-size:.9em;color:${st.narr};font-family:${R.narrFont}${extra}${st.style.narr ? ';' + st.style.narr : ''}">${b.lines.map(esc).join('<br>')}</p>`;
    } else if (b.type === 'dialogue') {
      html += dialogueHtml(b, R);
    } else if (b.type === 'break') {
      html += `<p style="margin:0 0 ${R.gap};text-align:center;color:${st.narr};letter-spacing:.5em;opacity:.7">* * *</p>`;
    } else if (b.type === 'image') {
      html += `<p style="margin:0 0 ${R.gap};text-align:center"><img src="${escAttr(b.src)}" alt="" style="max-width:100%;border-radius:8px"></p>`;
    } else if (b.type === 'code') {
      html += `<p style="margin:0 0 ${R.gap};padding:12px 14px;border-radius:8px;background:${tint(st.dial, 6)};white-space:pre-wrap;font-size:.9em;line-height:1.7;color:${st.dial};font-family:${fontStack('coding')}">${esc(b.text)}</p>`;
    }
  }
}

/** 보일 메시지: 캐릭터 메시지가 하나라도 있으면 내 메시지는 '내 메시지 포함'일 때만 */
export function visibleMessages(capture, st) {
  const all = (capture.messages || []).map((m, index) => ({ ...m, index }));
  const hasChar = all.some((m) => m.role !== 'user');
  return all.filter((m) => st.includeUser || !hasChar || m.role !== 'user');
}

/** 발췌 → HTML 문자열. opts.only: 이 번호의 메시지만 (이미지 나누기용) */
export function renderExcerpt(capture, settings, opts = {}) {
  const R = resolve(settings);
  if (R.st.design) return renderDesign(capture, R, opts);
  const { st } = R;
  const msgs = visibleMessages(capture, st).filter((m) => !opts.only || opts.only.has(m.index));
  const hasChar = msgs.some((m) => m.role !== 'user');
  const turnGap = `${Math.round(st.paraGap * (R.L === 'compact' ? 1 : 1.7))}px`;
  const ui = opts.exclude ? { exclude: opts.exclude } : null;
  const body = msgs.map((m, i) => {
    const gap = i > 0 ? `margin-top:${turnGap};` : '';
    const mark = m.role === 'user' && hasChar ? `border-left:2px solid ${tint(st.dial, 25)};padding-left:1em;` : '';
    return `<div data-pe-block="${m.index}" style="${gap}${mark}${st.style.turn || ''}">${renderBlocks(m.text, R, ui && { ...ui, mi: m.index })}</div>`;
  }).join('');
  const pad = R.pad;
  const style = [
    'box-sizing:border-box', `width:${R.width}px`, `padding:${pad}px ${pad}px ${Math.max(8, pad - st.paraGap)}px`,
    `background:${st.bg}`, `color:${st.dial}`, `font-family:${R.narrFont}`, `font-size:${R.size}px`, `line-height:${R.lh}`,
    st.letterSpacing ? `letter-spacing:${st.letterSpacing}px` : '',
    'word-break:keep-all', 'overflow-wrap:anywhere', '-webkit-font-smoothing:antialiased',
    st.style.box || '',
  ].filter(Boolean).join(';');
  // 장평: 가로로만 늘이고 줄이기 (줄바꿈 폭을 거꾸로 보정)
  const sx = st.scaleX / 100;
  const inner = sx === 1 ? body : `<div style="width:${((R.width - pad * 2) / sx).toFixed(2)}px;transform:scaleX(${sx});transform-origin:left top">${body}</div>`;
  return `<div style="${style}">${inner}</div>`;
}

// ───────────────────────── 디자인 테마 ─────────────────────────
// 테마가 자기 HTML 틀과 CSS를 갖는다. 틀 안의 {{content}} 자리에 본문이 들어간다.
// 남이 만든 코드도 넣을 수 있으므로 태그·속성·CSS를 허용 목록으로 거른다.

const HTML_TAGS = new Set(['div', 'span', 'p', 'b', 'strong', 'i', 'em', 'u', 's', 'small', 'sub', 'sup', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li', 'header', 'footer', 'main', 'section', 'article', 'aside', 'nav', 'figure', 'figcaption', 'blockquote', 'img',
  'svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'defs', 'lineargradient', 'radialgradient',
  'stop', 'pattern', 'clippath', 'mask', 'symbol', 'title']);
const HTML_ATTRS = new Set(['class', 'id', 'style', 'aria-hidden', 'role', 'alt', 'src', 'width', 'height', 'viewbox', 'd', 'x', 'y', 'x1', 'y1', 'x2', 'y2',
  'cx', 'cy', 'r', 'rx', 'ry', 'points', 'fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin',
  'stroke-opacity', 'fill-opacity', 'fill-rule', 'clip-rule', 'opacity', 'transform', 'offset', 'stop-color', 'stop-opacity', 'gradientunits',
  'gradienttransform', 'patternunits', 'patterntransform', 'preserveaspectratio', 'font-size', 'font-family', 'font-weight', 'text-anchor',
  'dominant-baseline', 'letter-spacing', 'clip-path', 'mask', 'xmlns', 'fx', 'fy', 'dx', 'dy']);

/** CSS 값 하나 검사 — 외부 주소 금지 (data: 이미지와 #아이디만) */
function safeCssValue(prop, val) {
  if (!val || val.length > 4000) return null;
  if (/[{}<>]|expression\s*\(|javascript:|behavior|binding|image-set|@import/i.test(val)) return null;
  if (/\\/.test(val) && /\(/.test(val)) return null; // 이스케이프로 url( 숨기기 방지
  for (const m of val.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)) {
    if (!/^(data:image\/|#)/i.test(m[2].trim())) return null;
  }
  if (prop === 'position' && /fixed|sticky/i.test(val)) return 'absolute';
  return val;
}

function splitTop(str, ch) {
  const out = [];
  let depth = 0;
  let q = null;
  let cur = '';
  for (const c of str) {
    if (q) { if (c === q) q = null; cur += c; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '(') depth++;
    if (c === ')') depth = Math.max(0, depth - 1);
    if (c === ch && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

export function cleanDecls(body) {
  return splitTop(String(body || ''), ';').map((d) => {
    const i = d.indexOf(':');
    if (i < 0) return '';
    const prop = d.slice(0, i).trim().toLowerCase();
    if (!/^-?[a-z][a-z-]*$/.test(prop) || /^(behavior|-moz-binding)$/.test(prop)) return '';
    const val = safeCssValue(prop, d.slice(i + 1).trim());
    return val ? `${prop}:${val}` : '';
  }).filter(Boolean).join(';');
}

/** CSS 전체 검사 + 범위 묶기 (테마 CSS가 발췌 밖을 건드리지 못하게) */
export function sanitizeCss(css, scope) {
  const src = String(css || '').slice(0, 60000).replace(/\/\*[\s\S]*?\*\//g, '').replace(/<\/?\s*style[^>]*>/gi, '');
  const out = [];
  let i = 0;
  while (i < src.length) {
    const open = src.indexOf('{', i);
    if (open < 0) break;
    const sel = src.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < src.length && depth > 0) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; }
    const body = src.slice(open + 1, j - 1);
    i = j;
    if (!sel || sel.startsWith('@') || /[<>]/.test(sel)) continue; // @import·@font-face·@media 등은 버림
    const decl = cleanDecls(body);
    if (!decl) continue;
    const sels = splitTop(sel, ',').map((x) => x.trim()).filter(Boolean).map((x) => {
      if (/^(:root|html|body)\b/.test(x)) return x.replace(/^(:root|html|body)/, scope);
      if (x.startsWith('.pe-root')) return scope + x.slice('.pe-root'.length);
      return `${scope} ${x}`;
    });
    out.push(`${sels.join(',')}{${decl}}`);
  }
  return out.join('\n');
}

/** HTML 틀 검사 (브라우저에서만) */
export function sanitizeHtml(html) {
  const src = String(html || '').slice(0, 40000);
  if (typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${src}</body>`, 'text/html');
  const clean = (el) => {
    for (const ch of [...el.childNodes]) {
      if (ch.nodeType === 3) continue;
      if (ch.nodeType !== 1) { ch.remove(); continue; }
      const tag = ch.localName.toLowerCase();
      if (!HTML_TAGS.has(tag)) { ch.remove(); continue; }
      for (const a of [...ch.attributes]) {
        const n = a.name.toLowerCase();
        let v = a.value;
        if (!HTML_ATTRS.has(n) && !n.startsWith('data-')) { ch.removeAttribute(a.name); continue; }
        if (n === 'style') { v = cleanDecls(v); if (v) ch.setAttribute('style', v); else ch.removeAttribute('style'); continue; }
        if (n === 'src' && !/^data:image\//i.test(v.trim())) { ch.removeAttribute(a.name); continue; }
        if (/url\(/i.test(v) && !/^url\(\s*#[\w-]+\s*\)$/i.test(v.trim())) { ch.removeAttribute(a.name); continue; }
        if (/javascript:|[<>]/i.test(v)) ch.removeAttribute(a.name);
      }
      clean(ch);
    }
  };
  clean(doc.body);
  return doc.body.innerHTML;
}

const GOOGLE_FAMILY = /^[A-Za-z0-9 ]{2,40}(:wght@[0-9;]{3,40})?$/; // 'Inter Tight:wght@400;800' 처럼 굵기 지정 가능

/** 디자인 테마 검사 */
export function sanitizeDesign(d) {
  if (!d || typeof d !== 'object') return null;
  let html = sanitizeHtml(d.html || '{{content}}');
  if (!/\{\{\s*content\s*\}\}/.test(html)) html += '{{content}}';
  const css = String(d.css || '').slice(0, 60000);
  if (!sanitizeCss(css, '.x') && !d.html) return null;
  const width = Math.min(1600, Math.max(320, parseInt(d.width, 10) || 640));
  const fonts = (Array.isArray(d.fonts) ? d.fonts : []).map(String).filter((f) => FONTS[f] || GOOGLE_FAMILY.test(f)).slice(0, 6);
  const fields = {};
  if (d.fields && typeof d.fields === 'object') {
    Object.entries(d.fields).slice(0, 16).forEach(([k, v]) => {
      if (/^[a-z][a-z0-9_]{0,23}$/.test(k) && !['content', 'page', 'pages', 'date', 'names', 'count'].includes(k)) fields[k] = String(v ?? '').replace(/[<>]/g, '').slice(0, 160);
    });
  }
  return { name: String(d.name || '디자인 테마').replace(/[<>"&]/g, '').slice(0, 20), width, fonts, fields, html, css };
}

/** 이 설정에 필요한 글꼴 CSS 주소들 */
export function fontUrls(settings) {
  const st = { ...DEFAULT_SETTINGS, ...(settings || {}) };
  if (st.design) {
    const list = st.design.fonts.length ? st.design.fonts : ['pretendard'];
    return [...new Set(['pretendard', ...list])].map((f) => (FONTS[f] ? fontCssUrl(f) : `https://fonts.googleapis.com/css2?family=${f.trim().replace(/ /g, '+').replace(/;/g, '%3B')}&display=swap`));
  }
  return [...new Set([st.narrFont, st.dialFont])].map(fontCssUrl);
}

function hashStr(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const BASE_CSS = `
.pe-root{box-sizing:border-box;position:relative;font-family:'Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;font-size:15px;line-height:1.9;color:#1b1b1d;background:#fff;word-break:keep-all;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
.pe-root *{box-sizing:border-box}
.pe-root .pe-content{padding:0}
.pe-root .pe-turn+.pe-turn{margin-top:1.7em}
.pe-root .pe-narr{margin:0 0 1em;font-size:.9em;color:#8a8a8f}
.pe-root .pe-dial{margin:0 0 1em}
.pe-root .pe-name{font-weight:700}
.pe-root .pe-sep{opacity:.4;margin:0 .45em}
.pe-root .pe-trans{display:block;margin-top:.2em;font-size:.9em;opacity:.6}
.pe-root .pe-break{margin:0 0 1em;text-align:center;letter-spacing:.5em;opacity:.7}
.pe-root .pe-img{margin:0 0 1em;text-align:center}
.pe-root .pe-img img{max-width:100%}
.pe-root .pe-code{margin:0 0 1em;white-space:pre-wrap;font-size:.9em}
.pe-root .pe-trans-narr{opacity:1;color:#8a8a8f}`;

function designBlocks(text, R, mi) {
  const { st } = R;
  return parseText(text).map((b, bi) => {
    const key = `${mi}:${bi}`;
    if (b.type === 'para') return `<p class="pe-narr" data-b="${key}">${b.lines.map(esc).join('<br>')}</p>`;
    if (b.type === 'dialogue') {
      const { main, sub } = dialParts(b, st);
      const subHtml = sub ? `<span class="pe-trans${st.transStyle === 'narr' ? ' pe-trans-narr' : ''}">${sub}</span>` : '';
      if (!b.name) return `<div class="pe-dial pe-noname" data-b="${key}"><span class="pe-line">${main}</span>${subHtml}</div>`;
      const sep = st.sepText ? `<span class="pe-sep">${esc(st.sepText)}</span>` : '';
      return `<div class="pe-dial" data-b="${key}" data-name="${escAttr(b.name)}"><span class="pe-name">${esc(b.name)}</span>${sep}<span class="pe-line">${main}</span>${subHtml}</div>`;
    }
    if (b.type === 'break') return `<div class="pe-break" data-b="${key}">* * *</div>`;
    if (b.type === 'image') return `<div class="pe-img" data-b="${key}"><img src="${escAttr(b.src)}" alt=""></div>`;
    if (b.type === 'code') return `<div class="pe-code" data-b="${key}">${esc(b.text)}</div>`;
    return '';
  }).join('');
}

function renderDesign(capture, R, opts) {
  const { st } = R;
  const d = st.design;
  const scope = '.pe-t-' + hashStr(d.css + d.html + d.width);
  const msgs = visibleMessages(capture, st).filter((m) => !opts.only || opts.only.has(m.index));
  const hasChar = msgs.some((m) => m.role !== 'user');
  const content = msgs.map((m) => `<div class="pe-turn${m.role === 'user' && hasChar ? ' pe-user' : ''}" data-pe-block="${m.index}">${designBlocks(m.text, R, m.index)}</div>`).join('');
  const names = [...new Set(msgs.flatMap((m) => parseText(m.text).filter((b) => b.type === 'dialogue').map((b) => b.name)))];
  const now = new Date();
  const vals = {
    ...d.fields,
    ...((st.fieldValues || {})[d.name] || {}),
    page: String((opts.page && opts.page.n) || 1),
    pages: String((opts.page && opts.page.total) || 1),
    date: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`,
    names: names.join(' · '),
    count: String(msgs.length),
  };
  const body = d.html.replace(/\{\{\s*([a-z][a-z0-9_]*)\s*\}\}/g, (m, k) => (k === 'content' ? `<div class="pe-content">${content}</div>` : esc(vals[k] ?? '')));
  const css = sanitizeCss(BASE_CSS, scope) + '\n' + sanitizeCss(d.css, scope);
  let size = `width:${d.width}px`;
  if (opts.pageHeight) size += opts.pageMode === 'fixed' ? `;height:${opts.pageHeight}px;overflow:hidden` : `;min-height:${opts.pageHeight}px`;
  // 사용자 세부 설정은 테마 CSS보다 우선
  let opt = (st.nameBold ? '' : `${scope} .pe-name{font-weight:400!important}`);
  const tune = (st.designTune || {})[d.name] || {};
  const tv = (k) => clampTune(k, tune[k]);
  const c = [];
  if (tv('fontPx') !== undefined) c.push(`font-size:${tv('fontPx')}px!important`);
  if (tv('lineHeight') !== undefined) c.push(`line-height:${tv('lineHeight')}!important`);
  if (tv('letterSpacing') !== undefined) c.push(`letter-spacing:${tv('letterSpacing')}px!important`);
  if (tv('scaleX') !== undefined && tv('scaleX') !== 100) c.push(`transform:scaleX(${tv('scaleX') / 100});transform-origin:left top;width:${(10000 / tv('scaleX')).toFixed(2)}%!important`);
  if (c.length) opt += `\n${scope} .pe-content{${c.join(';')}}`;
  if (tv('paraGap') !== undefined) opt += `\n${scope} .pe-narr,${scope} .pe-dial,${scope} .pe-break{margin-bottom:${tv('paraGap')}px!important}${scope} .pe-turn+.pe-turn{margin-top:${Math.round(tv('paraGap') * 1.7)}px!important}`;
  return `<div class="pe-root ${scope.slice(1)}" style="${size}"><style>${css}\n${opt}</style>${body}</div>`;
}

/** 일반 텍스트 */
export function renderPlainText(capture, settings) {
  const R = resolve(settings);
  return visibleMessages(capture, R.st).map((m) => parseText(m.text).map((b) => {
    if (b.type === 'para') return b.lines.join('\n');
    if (b.type === 'dialogue') {
      const st = R.st;
      const q = QUOTES[st.dialQuote];
      const w = (t) => (q ? q[0] + t + q[1] : t);
      const sep = st.sepText ? ` ${st.sepText} ` : ' ';
      const head = b.name ? `${b.name}${sep}` : '';
      const wq = (t) => (b.name || q ? w(t) : (b.quoted ? `"${t}"` : t));
      if (st.translation === 'only' && b.trans.length) return `${head}${wq(b.trans.map(unparen).join(' '))}`;
      return [`${head}${wq(b.text)}`, ...(st.translation === 'below' ? b.trans.map((t) => (st.transParen ? t : unparen(t))) : [])].join('\n');
    }
    if (b.type === 'break') return '* * *';
    if (b.type === 'code') return b.text;
    return '';
  }).filter(Boolean).join('\n\n')).join('\n\n\n') + '\n';
}
