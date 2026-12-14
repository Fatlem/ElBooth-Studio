import './style.css';
import { composeStripToCanvas } from './canvas-engine';
import {
  FILTERS, FRAME_COLORS, FRAME_PATTERNS, FRAME_THEMES, LAYOUTS, MODERN_STICKERS, UI_THEMES,
  getStickerDefinition, registerSticker
} from './config';
import { $, escapeHtml, refreshIcons, showToast } from './dom';
import { ACCESSORIES, EYES, MOUTHS, SHAPES, buildEmojiSvg, type EmojiParts } from './emoji-maker';
import { closeResult, downloadFinalStrip, saveResult, shareResult } from './export';
import { createCanvas, get2d } from './filters';
import { DECOR_FRAMES, getDecorFrame } from './frames';
import { installApp, setupPwa } from './pwa';
import {
  STICKER_BASE, TEXT_BASE, getCurrentFilterString, getCurrentLayout, state, stripDisplayWidth
} from './state';
import { loadStickerImage, stickerSrc } from './stickers-image';
import type { CaptionFont, Photo, StageMode, Sticker, ToneProp } from './types';

const SOCIAL = ['instagram', 'twitter', 'youtube', 'tiktok'];
const MAX_PHOTO = 1600;
const emojiDraft: EmojiParts = { shape: 'bulat', color: '#FFD93D', eyes: 'berbinar', mouth: 'senyum', accessory: 'pita' };
let retakeUploadIndex = 0;
let renderQueued = false;

const video = () => $<HTMLVideoElement>('webcam-video');
const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const newId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
const pill = (active: boolean, on: string) =>
  `px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition text-center truncate ${
    active ? on : 'bg-paper hover:bg-subtle text-charcoal border-stoneBorder'
  }`;

// ------------------------------------------------------------------ Tema website
function applyUiTheme(themeId: string): void {
  state.uiTheme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  $('ui-theme-switcher').innerHTML = UI_THEMES.map(t => `
    <button data-action="uiTheme" data-arg="${t.id}" title="${t.name}" aria-label="${t.name}"
      class="w-4 h-4 rounded-full transition-transform ${t.id === themeId ? 'scale-125 ring-2 ring-offset-1 ring-charcoal' : 'opacity-75 hover:opacity-100'}"
      style="background-color:${t.swatch}"></button>`).join('');
}

// ------------------------------------------------------------------ Kamera & sesi foto
async function initCamera(): Promise<void> {
  const el = video();
  const fallback = $('camera-fallback');
  try {
    state.stream?.getTracks().forEach(t => t.stop());
    state.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    el.srcObject = state.stream;
    el.classList.remove('hidden');
    fallback.classList.add('hidden');
    await el.play().catch(() => undefined);
  } catch (err) {
    console.warn('Kamera tidak tersedia:', err);
    state.stream = null;
    el.classList.add('hidden');
    fallback.classList.remove('hidden');
  }
}

function setTimer(seconds: number): void {
  state.timerSeconds = seconds;
  document.querySelectorAll<HTMLElement>('.timer-btn').forEach(btn => {
    const active = Number(btn.dataset.arg) === seconds;
    btn.className = `timer-btn px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
      active ? 'bg-charcoal text-surface' : 'text-charcoal/75 hover:text-charcoal'
    }`;
  });
}

function toggleMirror(): void {
  state.isMirrored = !state.isMirrored;
  video().classList.toggle('-scale-x-100', state.isMirrored);
  $('mirror-btn').querySelector('span')!.textContent = `Mirror: ${state.isMirrored ? 'ON' : 'OFF'}`;
}

function switchStageMode(mode: StageMode): void {
  state.stageMode = mode;
  const camera = mode === 'camera';
  $('camera-stage').classList.toggle('hidden', !camera);
  $('preview-stage').classList.toggle('hidden', camera);
  const base = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ';
  const on = 'bg-surface text-charcoal shadow-sm';
  const off = 'text-charcoal/70 hover:text-charcoal';
  $('mode-camera-btn').className = base + (camera ? on : off);
  $('mode-preview-btn').className = base + (camera ? off : on);
  if (camera) void video().play().catch(() => undefined);
  else renderStripPreview();
}

function setSessionBusy(busy: boolean): void {
  state.isCapturingSequence = busy;
  $<HTMLButtonElement>('shutter-btn').disabled = busy;
  $<HTMLButtonElement>('single-snap-btn').disabled = busy;
}

function blockedWhileCapturing(): boolean {
  if (state.isCapturingSequence) showToast('Tunggu sesi foto selesai dulu ya.', 'error');
  return state.isCapturingSequence;
}

async function runCountdown(seconds: number, subtext: string): Promise<void> {
  if (seconds <= 0) return;
  const overlay = $('countdown-overlay');
  overlay.classList.remove('hidden');
  $('countdown-subtext').textContent = subtext;
  for (let n = seconds; n > 0; n--) {
    $('countdown-number').textContent = String(n);
    await sleep(950);
  }
  overlay.classList.add('hidden');
}

/** Ambil frame video dengan crop 4:3, sama persis dengan yang terlihat di layar. */
function captureFrameToSlot(slot: number): boolean {
  const el = video();
  if (!el.videoWidth) {
    showToast('Kamera belum siap, coba lagi sebentar.', 'error');
    return false;
  }
  const flash = $('flash-overlay');
  flash.classList.remove('hidden', 'animate-flash');
  void flash.offsetWidth;
  flash.classList.add('animate-flash');
  setTimeout(() => flash.classList.add('hidden'), 460);

  const sw = Math.min(el.videoWidth, (el.videoHeight * 4) / 3);
  const sh = (sw * 3) / 4;
  const canvas = createCanvas(sw, sh);
  const ctx = get2d(canvas);
  if (state.isMirrored) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(el, (el.videoWidth - sw) / 2, (el.videoHeight - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
  state.photos[slot] = canvas;
  renderSlotThumbnails();
  return true;
}

function cameraReady(): boolean {
  if (state.stream) return true;
  showToast('Kamera tidak aktif. Gunakan tombol Upload foto ya!', 'error');
  return false;
}

async function startPhotoSession(): Promise<void> {
  if (state.isCapturingSequence || !cameraReady()) return;
  const { slots } = getCurrentLayout();
  setSessionBusy(true);
  if (state.photos.every(Boolean) && state.retakeTargetIndex === null) {
    state.photos = new Array<Photo | null>(slots).fill(null);
    renderSlotThumbnails();
  }
  let ok = true;
  for (let i = 0; i < slots && ok; i++) {
    if (state.photos[i]) continue;
    updateProgress(i + 1);
    await runCountdown(state.timerSeconds, `Pose ${i + 1} dari ${slots}`);
    ok = captureFrameToSlot(i);
    await sleep(550);
  }
  state.retakeTargetIndex = null;
  setSessionBusy(false);
  if (ok) {
    showToast('Sesi foto selesai! Silakan hias strip fotomu ✨', 'success');
    switchStageMode('preview');
  }
}

async function captureSingleNextSlot(): Promise<void> {
  if (state.isCapturingSequence || !cameraReady()) return;
  const empty = state.photos.findIndex(p => !p);
  const target = state.retakeTargetIndex ?? Math.max(empty, 0);
  setSessionBusy(true);
  updateProgress(target + 1);
  await runCountdown(state.timerSeconds, `Jepret Slot #${target + 1}`);
  const ok = captureFrameToSlot(target);
  state.retakeTargetIndex = null;
  setSessionBusy(false);
  if (!ok) return;
  if (state.photos.every(Boolean)) {
    showToast('Semua slot terisi! Membuka editor strip...', 'success');
    setTimeout(() => switchStageMode('preview'), 400);
  } else {
    showToast(`Slot #${target + 1} tersimpan!`);
  }
}

function retakeSlot(index: number): void {
  if (blockedWhileCapturing()) return;
  state.retakeTargetIndex = index;
  state.photos[index] = null;
  renderSlotThumbnails();
  updateProgress(index + 1);
  switchStageMode('camera');
  showToast(`Siap mengulang foto Slot #${index + 1}. Klik "1 Jepret" atau "Mulai Sesi".`);
}

function resetAllPhotos(): void {
  if (blockedWhileCapturing()) return;
  state.photos = new Array<Photo | null>(getCurrentLayout().slots).fill(null);
  state.retakeTargetIndex = null;
  renderSlotThumbnails();
  updateProgress(1);
  refreshPreview();
  showToast('Semua slot foto telah dikosongkan.');
}

// ------------------------------------------------------------------ Upload
function loadImageFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Format gambar tidak didukung: ${file.name}`));
    };
    img.src = url;
  });
}

/** Perkecil foto besar dari HP supaya tidak kehabisan memori. */
function shrink(img: HTMLImageElement, max: number): HTMLCanvasElement {
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = createCanvas(img.naturalWidth * k, img.naturalHeight * k);
  get2d(canvas).drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function fillSlots(files: File[], start: number): Promise<void> {
  const { slots } = getCurrentLayout();
  let cursor = start;
  let count = 0;
  for (const file of files) {
    if (cursor >= slots) break;
    try {
      state.photos[cursor] = shrink(await loadImageFile(file), MAX_PHOTO);
      cursor++;
      count++;
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  }
  renderSlotThumbnails();
  refreshPreview();
  if (count) showToast(`${count} foto berhasil dimuat!`, 'success');
}

function setupFileInputs(): void {
  const bind = (id: string, handler: (files: File[]) => Promise<void>) => {
    const input = $<HTMLInputElement>(id);
    input.addEventListener('change', async () => {
      const files = Array.from(input.files ?? []);
      input.value = '';
      if (files.length && !blockedWhileCapturing()) await handler(files);
    });
  };
  bind('upload-photo-input', files => {
    const empty = state.photos.findIndex(p => !p);
    return fillSlots(files, Math.max(empty, 0));
  });
  bind('retake-upload-input', files => fillSlots(files.slice(0, 1), retakeUploadIndex));
  bind('upload-sticker-input', async files => {
    try {
      const file = files[0]!;
      const id = newId('img');
      registerSticker({ id, label: file.name, src: shrink(await loadImageFile(file), 512).toDataURL('image/png') });
      await addSticker(id);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  });
}

// ------------------------------------------------------------------ Panel kontrol
function renderLayoutsUI(): void {
  $('layout-grid').innerHTML = LAYOUTS.map(l => {
    const active = l.id === state.layoutId;
    return `
      <button data-action="layout" data-arg="${l.id}" class="p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
        active ? 'bg-charcoal text-surface border-charcoal shadow-sm' : 'bg-paper hover:bg-subtle text-charcoal border-stoneBorder'
      }">
        <div class="flex items-center justify-between w-full mb-1">
          <span class="text-xs font-bold leading-tight">${l.name}</span>
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded ${active ? 'bg-terracotta text-white' : 'bg-surface text-charcoal/70 border border-stoneBorder'}">${l.slots}x</span>
        </div>
        <span class="text-[11px] ${active ? 'text-surface/75' : 'text-charcoal/60'}">${l.desc}</span>
      </button>`;
  }).join('');
  const { slots } = getCurrentLayout();
  $('layout-slot-info').textContent = `${slots} Foto`;
  $('shutter-btn-text').textContent = `Mulai Sesi Foto (${slots}x)`;
}

function selectLayout(id: string): void {
  if (blockedWhileCapturing()) return;
  state.layoutId = id;
  const { slots } = getCurrentLayout();
  state.photos = Array.from({ length: slots }, (_, i) => state.photos[i] ?? null);
  state.retakeTargetIndex = null;
  renderLayoutsUI();
  renderSlotThumbnails();
  updateProgress(1);
  refreshPreview();
}

function renderFiltersUI(): void {
  $('filter-presets').innerHTML = FILTERS.map(f =>
    `<button data-action="filter" data-arg="${f.id}" class="${pill(f.id === state.filterId, 'bg-sage text-white border-sage shadow-sm')}">${f.name}</button>`
  ).join('');
}

function applyLiveVideoFilter(): void {
  const filter = getCurrentFilterString();
  video().style.filter = filter === 'none' ? '' : filter;
}

function toneChanged(): void {
  applyLiveVideoFilter();
  renderSlotThumbnails();
  refreshPreview();
}

function selectFilter(id: string): void {
  state.filterId = id;
  $('active-filter-label').textContent = FILTERS.find(f => f.id === id)?.name ?? 'Normal';
  renderFiltersUI();
  toneChanged();
}

function updateTone(prop: ToneProp, value: number): void {
  state[prop] = value;
  $(`val-${prop}`).textContent = `${value}%`;
  toneChanged();
}

function resetAdjustments(): void {
  (['brightness', 'contrast', 'saturation'] as const).forEach(p => {
    state[p] = 100;
    $<HTMLInputElement>(`slider-${p}`).value = '100';
    $(`val-${p}`).textContent = '100%';
  });
  toneChanged();
}

function renderFrameColorsUI(): void {
  $('frame-colors').innerHTML = FRAME_COLORS.map(c => {
    const active = c.id === state.frameColorId;
    return `
      <button data-action="frameColor" data-arg="${c.id}" title="${c.name}" aria-label="${c.name}"
        class="w-8 h-8 rounded-full border-2 transition-transform flex items-center justify-center ${
          active ? 'scale-110 border-terracotta ring-2 ring-terracotta/30' : 'border-stoneBorder hover:scale-105'
        }" style="background-color:${c.bg}">
        ${active ? `<span class="w-2.5 h-2.5 rounded-full" style="background-color:${c.accent}"></span>` : ''}
      </button>`;
  }).join('');
}

function renderFramePatternsUI(): void {
  $('frame-patterns').innerHTML = FRAME_PATTERNS.map(p =>
    `<button data-action="framePattern" data-arg="${p.id}" class="${pill(p.id === state.framePatternId, 'bg-charcoal text-surface border-charcoal shadow-sm')}">${p.name}</button>`
  ).join('');
}

function renderFrameThemesUI(): void {
  const groups = [
    { title: 'Klasik & Sosmed', items: FRAME_THEMES },
    ...(['Lucu', 'Modern', 'Nikahan'] as const).map(g => ({ title: g, items: DECOR_FRAMES.filter(f => f.group === g) }))
  ];
  $('frame-themes').innerHTML = groups.map(g => `
    <div>
      <p class="text-[10px] font-bold uppercase tracking-wider text-charcoal/55 mb-1">${g.title}</p>
      <div class="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
        ${g.items.map(t => `<button data-action="frameTheme" data-arg="${t.id}" title="${t.name}" class="${pill(t.id === state.frameThemeId, 'bg-terracotta text-white border-terracotta shadow-sm')}">${t.name}</button>`).join('')}
      </div>
    </div>`).join('');

  const social = SOCIAL.includes(state.frameThemeId);
  $('theme-appearance-toggle').classList.toggle('hidden', !social);
  $('theme-appearance-toggle').classList.toggle('flex', social);

  const decor = getDecorFrame(state.frameThemeId);
  $('wedding-fields').classList.toggle('hidden', decor?.group !== 'Nikahan');
  // warna dasar & motif hanya berpengaruh pada tema klasik/barcode/pop
  $('color-pattern-fields').classList.toggle('opacity-45', social || !!decor);
}

function selectFrameTheme(id: string): void {
  state.frameThemeId = id;
  renderFrameThemesUI();
  refreshPreview();
}

function setFrameThemeDark(dark: boolean): void {
  state.frameThemeDark = dark;
  const base = 'px-2 py-0.5 rounded-md text-[10px] font-bold transition ';
  $('btn-frame-light').className = base + (dark ? 'text-charcoal/65' : 'bg-surface text-charcoal shadow-sm');
  $('btn-frame-dark').className = base + (dark ? 'bg-charcoal text-surface shadow-sm' : 'text-charcoal/65');
  refreshPreview();
}

function setCaptionFont(font: CaptionFont): void {
  state.captionFont = font;
  document.querySelectorAll<HTMLElement>('.font-btn').forEach(btn => {
    const match = btn.dataset.arg === font;
    ['bg-surface', 'shadow-sm', 'text-charcoal'].forEach(c => btn.classList.toggle(c, match));
    btn.classList.toggle('text-charcoal/70', !match);
  });
  refreshPreview();
}

function renderSlotThumbnails(): void {
  const { slots } = getCurrentLayout();
  $('captured-badge').textContent = `${state.photos.filter(Boolean).length}/${slots}`;
  const filter = getCurrentFilterString();
  const uploadBtn = (i: number, cls: string) =>
    `<button data-action="uploadSlot" data-arg="${i}" title="Upload ke slot #${i + 1}" aria-label="Upload ke slot ${i + 1}" class="${cls}"><i data-lucide="image-plus" class="w-3.5 h-3.5"></i></button>`;

  $('slot-thumbnails').innerHTML = Array.from({ length: slots }, (_, i) => {
    const photo = state.photos[i];
    if (!photo) {
      return `
        <div class="relative aspect-[4/3] rounded-lg border border-dashed border-stoneBorder bg-surface flex flex-col items-center justify-center text-charcoal/45">
          <span class="text-xs font-mono font-bold">#${i + 1}</span>
          <span class="text-[10px]">Kosong</span>
          ${uploadBtn(i, 'absolute bottom-0.5 right-0.5 p-1 text-charcoal/60')}
        </div>`;
    }
    return `
      <div class="relative aspect-[4/3] rounded-lg overflow-hidden border border-stoneBorder bg-charcoal">
        <img src="${photo.toDataURL('image/jpeg', 0.7)}" alt="Slot ${i + 1}" class="w-full h-full object-cover" style="filter:${filter}" />
        <span class="absolute top-1 left-1 px-1.5 bg-black/65 text-white text-[10px] font-mono rounded">#${i + 1}</span>
        <button data-action="retake" data-arg="${i}" title="Ulangi Foto Slot #${i + 1}" aria-label="Retake slot ${i + 1}"
          class="retake-btn absolute bottom-1 right-1 p-1 rounded-md bg-black/65 text-white">
          <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
        </button>
        ${uploadBtn(i, 'retake-btn absolute bottom-1 left-1 p-1 rounded-md bg-black/65 text-white')}
      </div>`;
  }).join('');
  refreshIcons();
}

const updateProgress = (current: number): void => {
  $('session-progress-pill').textContent = `Slot ${current} / ${getCurrentLayout().slots}`;
};

// ------------------------------------------------------------------ Pratinjau
function renderStripPreview(): void {
  const container = $('strip-interactive-container');
  container.style.width = `${stripDisplayWidth(getCurrentLayout())}px`;
  composeStripToCanvas($<HTMLCanvasElement>('preview-canvas'));
  renderStickersOverlay();
}

/** Gabungkan banyak perubahan (mis. geser slider) menjadi satu render per frame. */
function refreshPreview(): void {
  if (state.stageMode !== 'preview' || renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    if (state.stageMode === 'preview') renderStripPreview();
  });
}

// ------------------------------------------------------------------ Stiker
const selected = (): Sticker | undefined => state.stickers.find(s => s.id === state.selectedStickerId);

function renderEmojiUI(): void {
  $('emoji-categories').innerHTML = Object.keys(MODERN_STICKERS).map(cat =>
    `<button data-action="category" data-arg="${escapeHtml(cat)}" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
      cat === state.activeEmojiCategory ? 'bg-sageLight text-sage border border-sage/30' : 'text-charcoal/65 hover:text-charcoal'
    }">${escapeHtml(cat)}</button>`).join('');
  $('emoji-picker-grid').innerHTML = (MODERN_STICKERS[state.activeEmojiCategory] ?? []).map(item => `
    <button data-action="sticker" data-arg="${item.id}" title="${item.label}" aria-label="${item.label}"
      class="aspect-square flex items-center justify-center p-1.5 rounded-xl hover:bg-surface hover:scale-110 active:scale-95 transition">
      <img src="${stickerSrc(item)}" alt="" class="w-8 h-8 pointer-events-none" />
    </button>`).join('');
}

function renderEmojiMaker(): void {
  const row = (key: keyof EmojiParts, label: string, options: Record<string, string>) => `
    <label class="flex items-center justify-between gap-2 text-[11px] font-medium text-charcoal/75">${label}
      <select data-emoji="${key}" class="flex-1 max-w-[65%] px-2 py-1 rounded-lg bg-surface border border-stoneBorder text-charcoal">
        ${Object.entries(options).map(([v, n]) => `<option value="${v}"${emojiDraft[key] === v ? ' selected' : ''}>${n}</option>`).join('')}
      </select>
    </label>`;
  $('emoji-maker-fields').innerHTML =
    row('shape', 'Bentuk', SHAPES) + row('eyes', 'Mata', EYES) + row('mouth', 'Mulut', MOUTHS) + row('accessory', 'Aksesori', ACCESSORIES) +
    `<label class="flex items-center justify-between gap-2 text-[11px] font-medium text-charcoal/75">Warna
      <input type="color" data-emoji="color" value="${emojiDraft.color}" class="w-16 h-7 rounded bg-transparent cursor-pointer" />
    </label>`;
  updateEmojiPreview();
}

const updateEmojiPreview = (): void => {
  $<HTMLImageElement>('emoji-maker-preview').src = stickerSrc({ id: '', label: '', svg: buildEmojiSvg(emojiDraft) });
};

async function addCustomEmojiSticker(): Promise<void> {
  const id = newId('emo');
  registerSticker({ id, label: 'Emot Racikan', svg: buildEmojiSvg(emojiDraft) });
  await addSticker(id);
}

async function addSticker(stickerId: string | null, text: string | null = null): Promise<void> {
  if (stickerId) await loadStickerImage(stickerId);
  if (state.stageMode !== 'preview') switchStageMode('preview');
  const sticker: Sticker = {
    id: newId('stk'), stickerId, text,
    xPct: 50 + (Math.random() * 16 - 8),
    yPct: 45 + (Math.random() * 16 - 8),
    scale: 1, rotation: 0
  };
  state.stickers.push(sticker);
  selectSticker(sticker.id);
  // di layar kecil pratinjau berada di atas panel stiker
  if (window.matchMedia('(max-width: 1023px)').matches) showToast('Stiker ditempel di strip ✨', 'success');
}

function selectSticker(id: string | null): void {
  state.selectedStickerId = id;
  renderStickersOverlay();
  updateInspector();
}

function addCustomEmojiFromInput(): void {
  const input = $<HTMLInputElement>('custom-emoji-input');
  const value = input.value.trim();
  if (!value) return showToast('Ketik atau tempel emoji / teks dulu ya!', 'error');
  input.value = '';
  void addSticker(null, value);
}

/** Skala pratinjau terhadap lebar acuan, agar ukuran stiker sama dengan hasil unduhan di layar apa pun. */
const previewScale = (): number =>
  $('sticker-layer').clientWidth / stripDisplayWidth(getCurrentLayout()) || 1;

function styleSticker(el: HTMLElement, s: Sticker): void {
  el.style.left = `${s.xPct}%`;
  el.style.top = `${s.yPct}%`;
  el.style.transform = `translate(-50%, -50%) rotate(${s.rotation}deg) scale(${s.scale})`;
}

function renderStickersOverlay(): void {
  const layer = $('sticker-layer');
  const k = previewScale();
  layer.innerHTML = '';
  state.stickers.forEach(s => {
    const el = document.createElement('div');
    const active = s.id === state.selectedStickerId;
    el.className = `sticker-item absolute flex items-center justify-center ${active ? 'sticker-selected' : ''} ${state.stickerOutline ? 'sticker-cutout' : ''}`;
    el.style.lineHeight = '1';
    el.style.zIndex = active ? '20' : '10';
    styleSticker(el, s);

    const def = s.stickerId ? getStickerDefinition(s.stickerId) : undefined;
    if (def) {
      el.style.width = el.style.height = `${STICKER_BASE * k}px`;
      const img = new Image();
      img.src = stickerSrc(def);
      img.alt = def.label;
      img.draggable = false;
      img.className = 'w-full h-full object-contain pointer-events-none';
      el.appendChild(img);
    } else {
      el.style.fontSize = `${TEXT_BASE * k}px`;
      el.style.fontWeight = '700';
      el.style.whiteSpace = 'nowrap';
      el.textContent = s.text || '✨';
    }
    el.addEventListener('pointerdown', e => startDrag(e, el, s));
    layer.appendChild(el);
  });
}

function startDrag(e: PointerEvent, el: HTMLElement, s: Sticker): void {
  e.preventDefault();
  e.stopPropagation();
  // Elemen tidak dibuat ulang selama digeser, supaya sentuhan di HP tidak terputus.
  $('sticker-layer').querySelectorAll('.sticker-selected').forEach(n => n.classList.remove('sticker-selected'));
  el.classList.add('sticker-selected');
  state.selectedStickerId = s.id;
  updateInspector();
  el.setPointerCapture(e.pointerId);

  const rect = $('sticker-layer').getBoundingClientRect();
  const start = { x: e.clientX, y: e.clientY, xPct: s.xPct, yPct: s.yPct };
  const move = (ev: PointerEvent) => {
    s.xPct = Math.max(4, Math.min(96, start.xPct + ((ev.clientX - start.x) / rect.width) * 100));
    s.yPct = Math.max(2, Math.min(98, start.yPct + ((ev.clientY - start.y) / rect.height) * 100));
    styleSticker(el, s);
  };
  const end = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function updateInspector(): void {
  const s = selected();
  const body = $('sticker-controls-body');
  const preview = $('selected-sticker-preview');
  body.classList.toggle('opacity-45', !s);
  body.classList.toggle('pointer-events-none', !s);
  $('sticker-empty-hint').classList.toggle('hidden', !!s);
  if (!s) {
    preview.textContent = '✨';
    return;
  }
  const def = s.stickerId ? getStickerDefinition(s.stickerId) : undefined;
  if (def) preview.innerHTML = `<img src="${stickerSrc(def)}" alt="" class="w-5 h-5 object-contain" />`;
  else preview.textContent = s.text || '✨';
  $<HTMLInputElement>('sticker-scale-slider').value = String(s.scale);
  $('sticker-scale-val').textContent = `${s.scale.toFixed(1)}x`;
  $<HTMLInputElement>('sticker-rotate-slider').value = String(s.rotation);
  $('sticker-rotate-val').textContent = `${s.rotation}°`;
}

function updateSelectedSticker(prop: 'scale' | 'rotation', value: number): void {
  const s = selected();
  if (!s) return;
  s[prop] = value;
  selectSticker(s.id);
}

function duplicateSelected(): void {
  const s = selected();
  if (!s) return;
  const copy = { ...s, id: newId('stk'), xPct: Math.min(92, s.xPct + 7), yPct: Math.min(95, s.yPct + 5) };
  state.stickers.push(copy);
  selectSticker(copy.id);
}

function deleteSelected(): void {
  state.stickers = state.stickers.filter(s => s.id !== state.selectedStickerId);
  selectSticker(null);
}

function toggleOutline(): void {
  state.stickerOutline = !state.stickerOutline;
  const btn = $('sticker-outline-btn');
  btn.className = `flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition ${
    state.stickerOutline ? 'bg-terracotta text-white shadow-sm' : 'bg-paper text-charcoal border border-stoneBorder'
  }`;
  btn.querySelector('span')!.textContent = `Outline: ${state.stickerOutline ? 'ON' : 'OFF'}`;
  renderStickersOverlay();
}

// ------------------------------------------------------------------ Event
const actions: Record<string, (arg: string) => void> = {
  uiTheme: applyUiTheme,
  install: () => void installApp(),
  stage: a => switchStageMode(a as StageMode),
  mobileStage: a => {
    switchStageMode(a as StageMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  timer: a => setTimer(Number(a)),
  mirror: toggleMirror,
  initCamera: () => void initCamera(),
  upload: () => $('upload-photo-input').click(),
  uploadSlot: a => {
    retakeUploadIndex = Number(a);
    $('retake-upload-input').click();
  },
  session: () => void startPhotoSession(),
  snap: () => void captureSingleNextSlot(),
  retake: a => retakeSlot(Number(a)),
  resetPhotos: resetAllPhotos,
  download: () => void downloadFinalStrip(),
  saveResult,
  shareResult: () => void shareResult(),
  closeResult,
  layout: selectLayout,
  filter: selectFilter,
  resetTone: resetAdjustments,
  frameColor: a => {
    state.frameColorId = a;
    renderFrameColorsUI();
    refreshPreview();
  },
  framePattern: a => {
    state.framePatternId = a;
    renderFramePatternsUI();
    refreshPreview();
  },
  frameTheme: selectFrameTheme,
  themeDark: a => setFrameThemeDark(a === 'true'),
  font: a => setCaptionFont(a as CaptionFont),
  category: a => {
    state.activeEmojiCategory = a;
    renderEmojiUI();
  },
  sticker: a => void addSticker(a),
  customText: addCustomEmojiFromInput,
  makeEmoji: () => void addCustomEmojiSticker(),
  uploadSticker: () => $('upload-sticker-input').click(),
  outline: toggleOutline,
  clearStickers: () => {
    state.stickers = [];
    selectSticker(null);
  },
  duplicate: duplicateSelected,
  delete: deleteSelected
};

function onInput(e: Event): void {
  const el = e.target as HTMLInputElement;
  const emojiKey = el.dataset.emoji as keyof EmojiParts | undefined;
  if (emojiKey) {
    Object.assign(emojiDraft, { [emojiKey]: el.value });
    updateEmojiPreview();
    return;
  }
  switch (el.id) {
    case 'slider-brightness': return updateTone('brightness', Number(el.value));
    case 'slider-contrast': return updateTone('contrast', Number(el.value));
    case 'slider-saturation': return updateTone('saturation', Number(el.value));
    case 'sticker-scale-slider': return updateSelectedSticker('scale', Number(el.value));
    case 'sticker-rotate-slider': return updateSelectedSticker('rotation', Number(el.value));
    case 'handle-input': state.handleText = el.value; break;
    case 'caption-input': state.caption = el.value; break;
    case 'event-date': state.eventDate = el.value; break;
    case 'timestamp-toggle': state.showTimestamp = el.checked; break;
    default: return;
  }
  refreshPreview();
}

function init(): void {
  applyUiTheme(state.uiTheme);
  renderLayoutsUI();
  renderFiltersUI();
  renderFrameColorsUI();
  renderFramePatternsUI();
  renderFrameThemesUI();
  renderEmojiUI();
  renderEmojiMaker();
  renderSlotThumbnails();
  setTimer(state.timerSeconds);
  setupFileInputs();

  document.addEventListener('click', e => {
    const target = (e.target as Element).closest<HTMLElement>('[data-action]');
    if (target) actions[target.dataset.action!]?.(target.dataset.arg ?? '');
  });
  document.addEventListener('input', onInput);
  $('custom-emoji-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') addCustomEmojiFromInput();
  });
  $('sticker-layer').addEventListener('pointerdown', e => {
    if (e.target === e.currentTarget) selectSticker(null);
  });
  new ResizeObserver(() => renderStickersOverlay()).observe($('strip-interactive-container'));
  void document.fonts.ready.then(refreshPreview);
  setupPwa();
  void initCamera();
}

init();
