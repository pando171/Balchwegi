// 발췌기 · 모바일 웹앱 (붙여넣기 / 공유로 받은 글을 발췌)
import {
  LAYOUTS, FONTS, DEFAULT_SETTINGS, PRESET_KEYS, RATIOS, SIZES, TUNE,
  renderExcerpt, renderPlainText, resolve, fontCssUrl, fontUrls, sanitizePreset, presetToCode, presetFromCode,
  visibleMessages, unnamedDialogues, applyNames, parseText, blocksToText, DIAL_MARK,
} from './lib/render.js';
import { themeGuide } from './lib/guide.js';
import { exportPng, exportHtml, download, paginate, previewCss } from './lib/export.js';

const $ = (id) => document.getElementById(id);
const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
const store = hasChrome ? chrome.storage.local : {
  async get(k) { const o = {}; [].concat(k).forEach((x) => { const v = localStorage.getItem(x); if (v) o[x] = JSON.parse(v); }); return o; },
  async set(obj) { Object.entries(obj).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v))); },
};

let capture = { messages: [] };
let settings = { ...DEFAULT_SETTINGS };
let presets = [];
let editMode = false;
let editKey = null; // 고치는 중인 블록 '메시지:번째'
let nameMap = {}; // 이름 없는 대사에 사용자가 적은 이름 { '메시지:번째': '이름' }
const cap = () => applyNames(capture, nameMap);
let folded = [];


const close = () => openIntake();

let toastTimer = null;
function toast(t, ms = 2200) {
  const el = $('toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), ms);
}

const saveSettings = () => store.set({ 'pe:settings': settings });
const savePresets = () => store.set({ 'pe:presets': presets });

// ───────────────────────── 그리기 ─────────────────────────
/** 내보낼 발췌 */
function picked() {
  return { messages: visibleMessages(cap(), settings).map((m) => ({ role: m.role, text: m.text })) };
}
const outSettings = () => ({ ...settings, includeUser: true });

let renderSeq = 0;
let bigView = false;
let shadow = null;
const loadedFonts = new Set();
const SHADOW_CSS = '<style>:host{display:block}.pg{position:relative;box-shadow:0 4px 18px rgba(0,0,0,.08);width:fit-content}.pg+.pg{margin-top:18px}.no{position:absolute;top:-19px;right:0;font:12px sans-serif;color:#8b8b93}.pg+.pg{margin-top:30px}'
  + '.editing [data-b]{cursor:text;border-radius:4px;transition:background .1s}.editing [data-b]:hover{outline:1.5px dashed #9a9aa3;outline-offset:3px}.editing [data-b].sel{outline:2px solid #26262b;outline-offset:3px;background:rgba(127,127,140,.08)}</style>';

function ensureFonts() {
  fontUrls(settings).forEach((u) => {
    if (loadedFonts.has(u)) return;
    loadedFonts.add(u);
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = u;
    document.head.appendChild(l);
  });
}

async function render() {
  if (!shadow) shadow = $('out').attachShadow({ mode: 'open' });
  ensureFonts();
  const R = resolve(settings);
  const seq = ++renderSeq;
  const paged = settings.ratio !== 'auto' && !editMode;
  const avail = $('stage').clientWidth - 24;
  const zoom = bigView ? 1 : Math.min(1, avail / R.width);
  warmUp();
  const n = visibleMessages(capture, settings).length;
  if (!paged) {
    shadow.innerHTML = SHADOW_CSS + `<div class="pg${editMode ? ' editing' : ''}">${renderExcerpt(cap(), settings, editMode ? { exclude: new Set() } : {})}</div>`;
    if (editMode && editKey) { const el = shadow.querySelector(`[data-b="${editKey}"]`); if (el) el.classList.add('sel'); }
    $('out').style.zoom = zoom;
    $('count').textContent = `조각 ${n}개`;
    return;
  }
  const pages = await paginate(picked(), outSettings(), previewCss(settings));
  if (seq !== renderSeq) return; // 그 사이 설정이 또 바뀜
  shadow.innerHTML = SHADOW_CSS + pages.map((p, i) => `<div class="pg">${p.html}${pages.length > 1 ? `<span class="no">${i + 1}/${pages.length}</span>` : ''}</div>`).join('');
  $('out').style.zoom = zoom;
  $('count').textContent = `조각 ${n}개 · ${settings.ratio} ${pages.length}장`;
}

const toHex = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? c : /^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map((x) => x + x).join('') : '#888888');

function sync() {
  document.querySelectorAll('.lay').forEach((b) => b.classList.toggle('on', b.dataset.v === settings.layout));
  document.querySelectorAll('.seg[data-k]').forEach((seg) => {
    seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === String(settings[seg.dataset.k])));
  });
  $('narrFont').value = settings.narrFont;
  $('dialFont').value = settings.dialFont;
  ['bg', 'narr', 'dial'].forEach((k) => { $(k).value = toHex(settings[k]); $(k + 'Hex').textContent = toHex(settings[k]).toUpperCase(); });
  syncFontChips();
  $('italic').checked = !!settings.italic;
  $('nameBold').checked = settings.nameBold !== false;
  $('includeUser').checked = !!settings.includeUser;
  $('userWrap').hidden = !capture.messages.some((m) => m.role === 'user');
  const d = settings.design;
  $('designBox').hidden = !d;
  document.querySelectorAll('[data-basic]').forEach((el) => { el.hidden = !!d; });
  if (d) {
    $('designName').textContent = d.name;
    buildFields(d);
  }
  syncTune();
  buildUnnamed();
  // 지문·기타 칸: 보일 게 없으면 칸째 숨김
  const narrSec = document.querySelector('[data-sec="narr"]');
  narrSec.hidden = !!d && $('userWrap').hidden;
}


// ───────────────────────── 텍스트 슬라이더 ─────────────────────────

function setTune(k, v) {
  const d = settings.design;
  if (d) {
    settings.designTune = settings.designTune || {};
    settings.designTune[d.name] = { ...(settings.designTune[d.name] || {}), [k]: v };
  } else settings[k] = v;
  syncTune();
  saveSettings();
  scheduleRender();
}

/** 직접 입력한 숫자: 범위 안으로 맞추고 소수 둘째 자리까지 */
function clampInput(k, raw) {
  const t = TUNE[k];
  const n = parseFloat(String(raw).replace(/[^0-9.+-]/g, ''));
  if (!Number.isFinite(n)) return null;
  return Math.round(Math.min(t.max, Math.max(t.min, n)) * 100) / 100;
}

function buildTune() {
  const wrap = $('tune');
  Object.entries(TUNE).forEach(([k, t]) => {
    const row = document.createElement('div');
    row.className = 'tn';
    row.dataset.k = k;
    row.innerHTML = `<div class="tn-top"><span>${t.label}</span><label class="tn-val"><input type="text" inputmode="decimal" spellcheck="false"><em>${t.unit}</em></label></div><input type="range" min="${t.min}" max="${t.max}" step="${t.step}">`;
    const range = row.querySelector('input[type="range"]');
    const num = row.querySelector('.tn-val input');
    range.addEventListener('input', () => setTune(k, parseFloat(range.value)));
    const commit = () => {
      const v = clampInput(k, num.value);
      if (v === null) { syncTune(); return; } // 숫자가 아니면 원래 값으로
      setTune(k, v);
      num.value = fmtNum(k, v);
    };
    num.addEventListener('change', commit);
    num.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { commit(); num.blur(); }
      if (e.key === 'Escape') { syncTune(); num.blur(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const cur = clampInput(k, num.value) ?? DEFAULT_SETTINGS[k];
        const v = clampInput(k, cur + (e.key === 'ArrowUp' ? 1 : -1) * t.step * (e.shiftKey ? 10 : 1));
        setTune(k, v);
        num.value = fmtNum(k, v);
      }
    });
    num.addEventListener('focus', () => num.select());
    wrap.appendChild(row);
  });
  $('tuneReset').addEventListener('click', () => {
    const d = settings.design;
    if (d) { if (settings.designTune) delete settings.designTune[d.name]; } else Object.keys(TUNE).forEach((k) => { settings[k] = DEFAULT_SETTINGS[k]; });
    changed();
  });
}

const fmtNum = (k, v) => {
  const n = Number(v);
  if (TUNE[k].unit === 'x') return n.toFixed(2);
  return String(Math.round(n * 100) / 100);
};

function syncTune() {
  const d = settings.design;
  const tune = d ? ((settings.designTune || {})[d.name] || {}) : settings;
  document.querySelectorAll('.tn').forEach((row) => {
    const k = row.dataset.k;
    const t = TUNE[k];
    row.hidden = !!d && k === 'padding'; // 디자인 테마는 여백을 테마가 정함
    const has = tune[k] !== undefined;
    const v = has ? tune[k] : DEFAULT_SETTINGS[k];
    const range = row.querySelector('input[type="range"]');
    const num = row.querySelector('.tn-val input');
    if (document.activeElement !== range) range.value = v;
    range.style.setProperty('--p', `${((v - t.min) / (t.max - t.min)) * 100}%`);
    if (document.activeElement !== num) num.value = d && !has ? '' : fmtNum(k, v);
    num.placeholder = '기본';
    num.title = `${t.min}~${t.max}${t.unit === 'x' ? '' : t.unit} 사이 숫자 직접 입력 (↑↓로 조절)`;
    row.querySelector('.tn-val').classList.toggle('def', !!d && !has);
  });
}

let renderTimer = null;
function scheduleRender() { clearTimeout(renderTimer); renderTimer = setTimeout(render, 30); }

// ───────────────────────── 본문 수정 ─────────────────────────
function blockToEditText(b) {
  if (b.type === 'para') return b.lines.join('\n');
  if (b.type === 'dialogue') return [b.name ? `${b.name} | ${b.text}` : (b.quoted ? `"${b.text}"` : b.text), ...b.trans].join('\n');
  if (b.type === 'break') return '---';
  if (b.type === 'code') return b.text;
  return '';
}

function setEditMode(on) {
  editMode = on;
  editKey = null;
  document.querySelector('.app').classList.toggle('editing', on);
  $('editToggle').classList.toggle('on', on);
  $('editToggle').textContent = on ? '수정 끝내기' : '✎ 본문 수정';
  $('editHint').hidden = !on;
  $('drawer').hidden = true;
  render();
}

function openEditor(key) {
  // 이름 칸에 적은 이름을 먼저 본문에 굳힘 (번호가 어긋나지 않게)
  if (Object.keys(nameMap).length) {
    capture = { ...applyNames(capture, nameMap), original: capture.original };
    nameMap = {};
    capture.nameMap = {};
    $('unnamed').dataset.sig = '';
  }
  const [mi, bi] = key.split(':').map(Number);
  const b = parseText(capture.messages[mi].text)[bi];
  if (!b) return;
  editKey = key;
  $('editText').value = blockToEditText(b);
  $('editKind').textContent = b.type === 'dialogue' ? '지문으로 바꾸기' : '대사로 바꾸기';
  $('editKind').hidden = !(b.type === 'dialogue' || b.type === 'para');
  $('drawer').hidden = false;
  $('editText').focus();
  render();
}

/** 대사 ↔ 지문 */
function toggleKind() {
  const [mi, bi] = editKey.split(':').map(Number);
  const b = parseText(capture.messages[mi].text)[bi];
  if (!b) return;
  let t;
  if (b.type === 'para') t = DIAL_MARK + b.lines.join(' ');
  else if (b.type === 'dialogue') t = [b.quoted ? `"${b.text}"` : b.text, ...b.trans].join('\n');
  else return;
  applyEdit(t, true);
}

function applyEdit(newText, raw) {
  const [mi, bi] = editKey.split(':').map(Number);
  const m = capture.messages[mi];
  const blocks = parseText(m.text);
  const old = blocks[bi];
  let t = String(newText).replace(/\r/g, '').trim();
  // 이름 없는 대사였으면 고친 뒤에도 대사로 남기기
  if (!raw && t && old && old.type === 'dialogue' && !old.name && !old.quoted) {
    const ls = t.split('\n');
    if (!/[|｜]/.test(ls[0]) && !/^["“(（]/.test(ls[0].trim())) ls[0] = DIAL_MARK + ls[0];
    t = ls.join('\n');
  }
  if (!capture.original) capture.original = JSON.parse(JSON.stringify({ messages: capture.messages }));
  const before = blocksToText(blocks.slice(0, bi));
  const after = blocksToText(blocks.slice(bi + 1));
  capture.messages = capture.messages.map((x, i) => (i === mi ? { ...x, text: [before, t, after].filter(Boolean).join('\n\n') } : x));
  store.set({ 'pe:cap': capture });
  editKey = null;
  $('drawer').hidden = true;
  $('editRevert').hidden = false;
  $('unnamed').dataset.sig = '';
  sync();
  render();
}

function bindEdit() {
  $('editToggle').addEventListener('click', () => setEditMode(!editMode));
  $('out').addEventListener('click', (e) => {
    if (!editMode) return;
    const el = e.composedPath().find((n) => n.dataset && n.dataset.b);
    if (el) openEditor(el.dataset.b);
  });
  $('editApply').addEventListener('click', () => applyEdit($('editText').value));
  $('editDelete').addEventListener('click', () => applyEdit(''));
  $('editKind').addEventListener('click', toggleKind);
  $('editCancel').addEventListener('click', () => { editKey = null; $('drawer').hidden = true; render(); });
  $('editText').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); applyEdit($('editText').value); }
    if (e.key === 'Escape') { e.stopPropagation(); editKey = null; $('drawer').hidden = true; render(); }
  });
  $('editRevert').addEventListener('click', () => {
    if (!capture.original) return;
    capture = { ...capture, messages: capture.original.messages, original: undefined, nameMap: {} };
    nameMap = {};
    store.set({ 'pe:cap': capture });
    $('editRevert').hidden = true;
    $('unnamed').dataset.sig = '';
    editKey = null;
    $('drawer').hidden = true;
    sync();
    render();
  });
}

// ───────────────────────── 이름 없는 대사 ─────────────────────────
function buildUnnamed() {
  const list = unnamedDialogues(capture).filter((u) => settings.includeUser || u.role !== 'user' || !capture.messages.some((m) => m.role !== 'user'));
  $('unnamedBox').hidden = !list.length;
  if (!list.length) return;
  const known = new Set();
  capture.messages.forEach((m) => parseText(m.text).forEach((b) => { if (b.type === 'dialogue' && b.name) known.add(b.name); }));
  Object.values(nameMap).forEach((v) => { if (v && v.trim()) known.add(v.trim()); });
  $('knownNames').innerHTML = [...known].map((n) => `<option value="${n.replace(/[<>"&]/g, '')}">`).join('');
  const wrap = $('unnamed');
  if (wrap.dataset.sig === list.map((u) => u.key).join()) return; // 입력 중 다시 그리지 않기
  wrap.dataset.sig = list.map((u) => u.key).join();
  wrap.innerHTML = '';
  list.forEach((u) => {
    const row = document.createElement('div');
    row.className = 'un';
    row.innerHTML = '<q></q><small></small><input type="text" maxlength="24" list="knownNames" placeholder="이름 (비워 두면 그대로)">';
    row.querySelector('q').textContent = u.text;
    row.querySelector('small').textContent = u.trans;
    row.querySelector('small').hidden = !u.trans;
    const inp = row.querySelector('input');
    inp.value = nameMap[u.key] || '';
    inp.addEventListener('input', () => {
      const v = inp.value.replace(/[|｜]/g, '').trim();
      if (v) nameMap[u.key] = v; else delete nameMap[u.key];
      capture.nameMap = nameMap;
      store.set({ 'pe:cap': capture });
      scheduleRender();
    });
    inp.addEventListener('change', buildUnnamedNames);
    wrap.appendChild(row);
  });
}
function buildUnnamedNames() {
  const known = new Set();
  capture.messages.forEach((m) => parseText(m.text).forEach((b) => { if (b.type === 'dialogue' && b.name) known.add(b.name); }));
  Object.values(nameMap).forEach((v) => { if (v && v.trim()) known.add(v.trim()); });
  $('knownNames').innerHTML = [...known].map((n) => `<option value="${n.replace(/[<>"&]/g, '')}">`).join('');
}

function buildFields(d) {
  const wrap = $('fields');
  const keys = Object.keys(d.fields || {});
  if (wrap.dataset.for === d.name + keys.join()) return; // 입력 중 다시 그리지 않기
  wrap.dataset.for = d.name + keys.join();
  wrap.innerHTML = '';
  const vals = (settings.fieldValues || {})[d.name] || {};
  keys.forEach((k) => {
    const lab = document.createElement('label');
    lab.innerHTML = '<span></span><input type="text">';
    lab.querySelector('span').textContent = k;
    const inp = lab.querySelector('input');
    inp.value = vals[k] ?? d.fields[k];
    inp.addEventListener('input', () => {
      settings.fieldValues = settings.fieldValues || {};
      settings.fieldValues[d.name] = { ...(settings.fieldValues[d.name] || {}), [k]: inp.value.slice(0, 160) };
      saveSettings();
      render();
    });
    wrap.appendChild(lab);
  });
}

function applyPreset(p) {
  PRESET_KEYS.forEach((k) => { if (p[k] !== undefined) settings[k] = p[k]; });
  settings.design = p.design || null;
  changed();
}

function changed() { saveSettings(); sync(); render(); }

// ───────────────────────── 조작부 만들기 ─────────────────────────
function buildLayouts() {
  const wrap = $('layouts');
  Object.entries(LAYOUTS).forEach(([k, L]) => {
    const b = document.createElement('button');
    b.className = 'lay';
    b.dataset.v = k;
    b.innerHTML = '<b></b><small></small>';
    b.querySelector('b').textContent = L.name;
    b.querySelector('small').textContent = L.desc;
    b.addEventListener('click', () => { settings.layout = k; changed(); });
    wrap.appendChild(b);
  });
}

function buildFontChips() {
  [['narrChips', 'narrFont'], ['dialChips', 'dialFont']].forEach(([wrapId, key]) => {
    const wrap = $(wrapId);
    Object.entries(FONTS).forEach(([k, f]) => {
      const b = document.createElement('button');
      b.className = 'fchip';
      b.dataset.v = k;
      b.textContent = f.label;
      b.style.fontFamily = `'${f.family}', sans-serif`;
      b.addEventListener('click', () => { settings[key] = k; changed(); });
      wrap.appendChild(b);
    });
  });
}
function syncFontChips() {
  [['narrChips', 'narrFont'], ['dialChips', 'dialFont']].forEach(([wrapId, key]) => {
    $(wrapId).querySelectorAll('.fchip').forEach((b) => b.classList.toggle('on', b.dataset.v === settings[key]));
  });
}

function buildFonts() {
  // 미리보기용 글꼴 CSS
  Object.keys(FONTS).forEach((k) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = fontCssUrl(k);
    document.head.appendChild(l);
  });
  const opts = Object.entries(FONTS).map(([k, f]) => `<option value="${k}" style="font-family:'${f.family}'">${f.label}</option>`).join('');
  ['narrFont', 'dialFont'].forEach((id) => {
    $(id).innerHTML = opts;
    $(id).addEventListener('change', () => { settings[id] = $(id).value; changed(); });
  });
}

function buildPresets() {
  const wrap = $('presets');
  wrap.innerHTML = '';
  if (!presets.length) { wrap.innerHTML = '<span class="empty">저장한 테마 없음</span>'; return; }
  presets.forEach((p, i) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.innerHTML = '<button class="nm"></button><button class="ic" title="코드 복사">코드</button><button class="ic" title="삭제">✕</button>';
    const [nm, code, del] = chip.querySelectorAll('button');
    nm.textContent = p.name;
    nm.addEventListener('click', () => { applyPreset(p); toast(`'${p.name}' 적용`); });
    code.addEventListener('click', () => copyText(presetToCode(p), '테마 코드 복사 완료 · 다른 사람이 가져오기로 붙여넣으면 됨'));
    del.addEventListener('click', () => { presets.splice(i, 1); savePresets(); buildPresets(); });
    wrap.appendChild(chip);
  });
}

function bindPresets() {
  $('presetSave').addEventListener('click', () => {
    $('importBox').hidden = true;
    $('saveBox').hidden = !$('saveBox').hidden;
    if (!$('saveBox').hidden) { $('presetName').value = ''; $('presetName').focus(); }
  });
  const doSave = () => {
    const name = $('presetName').value.trim() || `내 테마 ${presets.length + 1}`;
    const p = sanitizePreset({ name, ...Object.fromEntries(PRESET_KEYS.map((k) => [k, settings[k]])) });
    if (!p) { toast('저장 실패'); return; }
    const at = presets.findIndex((x) => x.name === p.name);
    if (at >= 0) presets[at] = p; else presets.push(p);
    savePresets(); buildPresets();
    $('saveBox').hidden = true;
    toast(`'${p.name}' 저장`);
  };
  $('presetSaveOk').addEventListener('click', doSave);
  $('presetName').addEventListener('keydown', (e) => { if (e.key === 'Enter') doSave(); });

  $('presetImport').addEventListener('click', () => {
    $('saveBox').hidden = true;
    $('importBox').hidden = !$('importBox').hidden;
    if (!$('importBox').hidden) { $('presetCode').value = ''; $('presetCode').focus(); }
  });
  $('designOff').addEventListener('click', () => { settings.design = null; changed(); });
  $('guideDl').addEventListener('click', () => {
    const cur = sanitizePreset({ name: '지금 설정', ...Object.fromEntries(PRESET_KEYS.map((k) => [k, settings[k]])) });
    download(themeGuide({ LAYOUTS, FONTS, RATIOS, SIZES, current: cur ? presetToCode(cur) : '' }), '발췌기_테마_만들기.md', 'text/markdown');
    toast('안내 파일 저장 완료');
  });
  $('presetImportOk').addEventListener('click', () => {
    const p = presetFromCode($('presetCode').value);
    if (!p) { toast('코드를 읽지 못함 · 발췌기테마{...} 전체를 붙여넣기'); return; }
    let name = p.name;
    let n = 2;
    while (presets.some((x) => x.name === name)) name = `${p.name} ${n++}`;
    p.name = name;
    presets.push(p);
    savePresets(); buildPresets();
    applyPreset(p);
    $('importBox').hidden = true;
    toast(`'${p.name}' 가져와서 적용`);
  });
}

// ───────────────────────── 내보내기 ─────────────────────────
function fileName() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `발췌_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
}

const busy = (on) => document.querySelectorAll('.btn').forEach((b) => { b.disabled = on; });

let resultBlobs = [];
async function png(copy) {
  const job = getImages();
  if (copy) {
    // 사파리는 누른 순간 바로 클립보드를 열어야 해서, 만드는 중인 이미지를 약속(Promise)으로 넘김
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': job.then((r) => r.blobs[0]) })]);
      const r = await job;
      toast(r.blobs.length > 1 ? '길어서 첫 장만 복사됨 · 전체는 이미지 저장으로' : '이미지 복사 완료');
    } catch (e) {
      console.error(e);
      toast('이 브라우저는 이미지 복사를 막고 있음 · 이미지 저장을 써 주세요', 3500);
    }
    return;
  }
  busy(true);
  try {
    const res = await job;
    showResult(res.blobs);
    if (!res.fontOk) setTimeout(() => toast('글꼴을 못 받아와 기본 글꼴로 그려짐', 3500), 600);
  } catch (e) {
    console.error(e);
    toast('이미지 만들기 실패 · ' + (e.message || e), 4000);
  } finally {
    busy(false);
  }
}

function showResult(blobs) {
  resultBlobs = blobs;
  const base = fileName();
  const wrap = $('resImgs');
  wrap.querySelectorAll('img').forEach((im) => URL.revokeObjectURL(im.src));
  wrap.innerHTML = '';
  blobs.forEach((b) => {
    const im = document.createElement('img');
    im.src = URL.createObjectURL(b);
    im.alt = '발췌 이미지';
    wrap.appendChild(im);
  });
  $('resTitle').textContent = blobs.length > 1 ? `이미지 ${blobs.length}장 완성` : '이미지 완성';
  const files = blobs.map((b, i) => new File([b], blobs.length > 1 ? `${base}_${i + 1}.png` : `${base}.png`, { type: 'image/png' }));
  const canShare = !!(navigator.canShare && navigator.canShare({ files }));
  $('resShare').hidden = !canShare;
  $('resDownload').style.gridColumn = canShare ? '' : '1 / -1';
  $('resNote').textContent = canShare ? '공유 · 사진 저장을 누르면 사진첩이나 SNS로 바로 보낼 수 있어요. 이미지를 길게 눌러 저장해도 돼요.' : '이미지를 길게 눌러 사진에 저장하거나, 파일로 받기를 누르세요.';
  $('result').hidden = false;
  toast('', 1);
}

function bindResult() {
  const files = () => {
    const base = fileName();
    return resultBlobs.map((b, i) => new File([b], resultBlobs.length > 1 ? `${base}_${i + 1}.png` : `${base}.png`, { type: 'image/png' }));
  };
  $('resShare').addEventListener('click', async () => {
    try { await navigator.share({ files: files() }); } catch (e) { if (e.name !== 'AbortError') toast('공유 실패 · 파일로 받기를 써 주세요'); }
  });
  $('resDownload').addEventListener('click', () => {
    files().forEach((f, i) => setTimeout(() => download(f, f.name), i * 350));
  });
  $('resClose').addEventListener('click', () => { $('result').hidden = true; });
}

// ───────────────────────── 시트 / 글 넣기 ─────────────────────────
function openCopy(on) {
  $('copyMenu').hidden = !on;
  $('copyBg').hidden = !on;
}

// ───────────────────────── 저장 · 공유 (미리 만들어 두기) ─────────────────────────
// 공유 시트는 '누른 직후'에만 열려서, 설정이 멈추면 이미지를 미리 만들어 둠
let preKey = '';
let preJob = null; // { key, promise }
let preTimer = null;
const jobKey = () => JSON.stringify([picked(), outSettings()]);
function warmUp() {
  clearTimeout(preTimer);
  preTimer = setTimeout(() => {
    const key = jobKey();
    if (preJob && preJob.key === key) return;
    preJob = { key, promise: exportPng(picked(), outSettings(), { scale: 2 }).catch(() => null) };
  }, 1200);
}
function getImages() {
  const key = jobKey();
  if (!preJob || preJob.key !== key) preJob = { key, promise: exportPng(picked(), outSettings(), { scale: 2, onStatus: (st) => toast(st, 60000) }).catch((e) => { throw e; }) };
  return preJob.promise.then((r) => { if (!r) { preJob = null; throw new Error('이미지 만들기 실패'); } return r; });
}
function imageFiles(blobs) {
  const base = fileName();
  return blobs.map((b, i) => new File([b], blobs.length > 1 ? `${base}_${i + 1}.png` : `${base}.png`, { type: 'image/png' }));
}
async function saveImages() {
  busy(true);
  try {
    const r = await getImages();
    imageFiles(r.blobs).forEach((f, i) => setTimeout(() => download(f, f.name), i * 400));
    toast(r.blobs.length > 1 ? `이미지 ${r.blobs.length}장 저장` : '이미지 저장 완료');
    if (!r.fontOk) setTimeout(() => toast('글꼴을 못 받아와 기본 글꼴로 그려짐', 3500), 1500);
  } catch (e) { toast('이미지 만들기 실패 · ' + (e.message || e), 4000); } finally { busy(false); }
}
async function shareImages() {
  busy(true);
  let r;
  try { r = await getImages(); } catch (e) { busy(false); toast('이미지 만들기 실패 · ' + (e.message || e), 4000); return; }
  busy(false);
  const files = imageFiles(r.blobs);
  if (!(navigator.canShare && navigator.canShare({ files }))) { showResult(r.blobs); return; }
  try {
    await navigator.share({ files });
  } catch (e) {
    if (e.name === 'AbortError') return;
    showResult(r.blobs); // 만드는 데 오래 걸려 공유 권한이 끊긴 경우: 한 번 더 누르게
  }
}

function hasText() { return capture.messages.some((m) => (m.text || '').trim()); }

function openIntake() {
  $('intakeText').value = '';
  $('appendWrap').hidden = !hasText();
  $('appendMode').checked = false;
  $('intakeClose').hidden = !hasText();
  $('intake').hidden = false;
  // 키보드가 버튼을 가리지 않게 자동 포커스는 하지 않음
}

function loadText(text, append) {
  const t = String(text || '').replace(/\r/g, '').trim();
  if (!t) { toast('붙여넣은 글이 없음'); return false; }
  if (append && hasText()) {
    capture = { ...applyNames(capture, nameMap), original: undefined };
    capture.messages = [...capture.messages, { role: 'char', text: t }];
  } else {
    capture = { createdAt: Date.now(), source: { site: '붙여넣기' }, messages: [{ role: 'char', text: t }] };
  }
  nameMap = {};
  capture.nameMap = {};
  $('unnamed').dataset.sig = '';
  $('editRevert').hidden = true;
  store.set({ 'pe:cap': capture });
  $('intake').hidden = true;
  sync();
  render();
  return true;
}

function bindIntake() {
  $('intakeGo').addEventListener('click', () => loadText($('intakeText').value, $('appendMode').checked));
  $('intakeClose').addEventListener('click', () => { $('intake').hidden = true; });
  $('pasteBtn').addEventListener('click', async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (!t.trim()) { toast('클립보드가 비어 있음'); return; }
      loadText(t, $('appendMode').checked);
    } catch (e) {
      toast('클립보드를 못 읽음 · 입력칸을 길게 눌러 붙여넣기', 3000);
      $('intakeText').focus();
    }
  });
}

/** 공유·단축어로 들어온 글: ?text= (안드로이드 공유) 또는 #text= (아이폰 단축어) */
function incomingText() {
  const q = new URLSearchParams(location.search);
  let t = q.get('text') || q.get('title') || q.get('url') || '';
  if (location.hash.startsWith('#text=')) {
    try { t = decodeURIComponent(location.hash.slice(6).replace(/\+/g, '%20')); } catch (e) { t = location.hash.slice(6); }
  }
  if (q.toString() || location.hash) history.replaceState(null, '', location.pathname);
  return t.trim();
}

async function copyText(text, msg) {
  try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { toast('복사 실패'); }
}

function bind() {
  $('close').addEventListener('click', close);
  $('copyOpen').addEventListener('click', () => openCopy(true));
  $('copyClose').addEventListener('click', () => openCopy(false));
  $('copyBg').addEventListener('click', () => openCopy(false));
  document.querySelectorAll('#copyMenu [data-act]').forEach((b) => b.addEventListener('click', () => setTimeout(() => openCopy(false), 50)));
  $('saveBtn').addEventListener('click', saveImages);
  $('shareBtn').addEventListener('click', shareImages);
  $('zoomBtn').addEventListener('click', () => { bigView = !bigView; $('zoomBtn').classList.toggle('on', bigView); render(); });
  bindIntake();
  bindResult();
  document.querySelectorAll('.seg[data-k]').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = b.dataset.v;
    settings[seg.dataset.k] = v === 'true' ? true : v === 'false' ? false : v;
    changed();
  }));
  ['bg', 'narr', 'dial'].forEach((k) => $(k).addEventListener('input', () => { settings[k] = $(k).value; $(k + 'Hex').textContent = $(k).value.toUpperCase(); saveSettings(); scheduleRender(); }));
  $('colorReset').addEventListener('click', () => { ['bg', 'narr', 'dial'].forEach((k) => { settings[k] = DEFAULT_SETTINGS[k]; }); changed(); });
  $('italic').addEventListener('change', () => { settings.italic = $('italic').checked; changed(); });
  $('nameBold').addEventListener('change', () => { settings.nameBold = $('nameBold').checked; changed(); });
  // 칸 접기
  document.querySelectorAll('.sec-h').forEach((h) => h.addEventListener('click', () => {
    const sec = h.closest('.sec');
    sec.classList.toggle('fold');
    folded = [...document.querySelectorAll('.sec.fold')].map((x) => x.dataset.sec);
    store.set({ 'pe:folded': folded });
  }));
  $('includeUser').addEventListener('change', () => { settings.includeUser = $('includeUser').checked; changed(); });
  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.act;
    if (a === 'save-png') png(false);
    if (a === 'copy-png') png(true);
    if (a === 'copy-text') copyText(renderPlainText(picked(), outSettings()), '텍스트 복사 완료');
    if (a === 'copy-html') copyText(exportHtml(picked(), outSettings()), 'HTML 복사 완료');
  }));
  window.addEventListener('resize', render);
}

(async function main() {
  buildLayouts();
  buildFonts();
  buildFontChips();
  buildTune();
  bind();
  bindEdit();
  bindPresets();
  const got = await store.get(['pe:cap', 'pe:settings', 'pe:presets', 'pe:folded']);
  if (Array.isArray(got['pe:folded'])) {
    folded = got['pe:folded'];
    folded.forEach((k) => { const sec = document.querySelector(`.sec[data-sec="${k}"]`); if (sec) sec.classList.add('fold'); });
  }
  if (got['pe:cap']) capture = got['pe:cap'];
  const incoming = incomingText();
  if (capture.nameMap && typeof capture.nameMap === 'object') nameMap = { ...capture.nameMap };
  $('editRevert').hidden = !capture.original;
  if (got['pe:settings']) {
    const s = { ...got['pe:settings'] };
    const clean = sanitizePreset({ name: 'x', ...s, design: s.design ? { ...s.design } : undefined }) || {};
    if (clean.design && s.design) clean.design.name = String(s.design.name || clean.design.name);
    settings = { ...DEFAULT_SETTINGS, ...clean, design: clean.design || null, fieldValues: (s.fieldValues && typeof s.fieldValues === 'object') ? s.fieldValues : {}, designTune: (s.designTune && typeof s.designTune === 'object') ? s.designTune : {}, includeUser: !!s.includeUser };
    delete settings.name;
  }
  if (Array.isArray(got['pe:presets'])) presets = got['pe:presets'].map(sanitizePreset).filter(Boolean);
  buildPresets();
  sync();
  if (incoming) loadText(incoming, false);
  else openIntake(); // 그냥 열면 항상 글 넣기 화면부터 (지난 글은 ✕로 돌아가기)
  render();
  // 단축어가 이미 열린 탭의 주소 #text= 만 바꿔서 여는 경우
  window.addEventListener('hashchange', () => { const t = incomingText(); if (t) loadText(t, false); });
  // 홈 화면 앱을 다시 켰을 때(새로고침 없이 이어서 열림) 글 넣기 화면 보여 주기
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    const t = incomingText();
    if (t) { loadText(t, false); return; }
    if (hiddenAt && Date.now() - hiddenAt > 20000 && $('intake').hidden && !document.querySelector('.app.editing')) openIntake();
  });
  if (document.fonts) document.fonts.ready.then(render);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
})();

window.__peView = { picked, get capture() { return capture; }, get settings() { return settings; }, set settings(v) { settings = v; sync(); render(); }, exportPng };
