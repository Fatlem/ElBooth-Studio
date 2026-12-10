/* ==========================================================================
   ELBOOTH STUDIO — APLIKASI UTAMA & INTERAKSI UI
   Menangani state studio, kamera WebRTC, sesi foto, & editor stiker drag-drop
   ========================================================================== */

const state = {
  uiTheme: 'cream',
  stageMode: 'camera',
  layoutId: 'classic-3',
  photos: [null, null, null],
  retakeTargetIndex: null,

  stream: null,
  isMirrored: true,
  timerSeconds: 3,
  isCapturingSequence: false,

  filterId: 'normal',
  brightness: 100,
  contrast: 100,
  saturation: 100,

  frameColorId: 'cream',
  framePatternId: 'solid',
  frameThemeId: 'classic',
  frameThemeDark: false,
  handleText: '@elbooth.id',
  caption: 'ElBooth Memories ✨',
  captionFont: 'sans',
  showTimestamp: true,

  activeEmojiCategory: 'Y2K & Aesthetic',
  stickerOutline: true,
  stickers: [],
  selectedStickerId: null
};

// =========================================================================
// 1. INISIALISASI APLIKASI & UI CONTROLS
// =========================================================================

window.addEventListener('DOMContentLoaded', () => {
  applyUiTheme(state.uiTheme);
  renderUiThemeSwitcher();
  renderLayoutsUI();
  renderFiltersUI();
  renderFrameColorsUI();
  renderFramePatternsUI();
  renderFrameThemesUI();
  renderEmojiCategoriesUI();
  renderEmojiGridUI();
  renderSlotThumbnails();
  setupFileUploadListeners();
  setupStickerDeselectListener();
  initCamera();
  if (typeof lucide !== 'undefined') lucide.createIcons();
});

function applyUiTheme(themeId) {
  state.uiTheme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  renderUiThemeSwitcher();
}

function renderUiThemeSwitcher() {
  const container = document.getElementById('ui-theme-switcher');
  if (!container) return;
  container.innerHTML = UI_THEMES.map(t => {
    const active = t.id === state.uiTheme;
    return `
      <button onclick="applyUiTheme('${t.id}')" title="${t.name}"
        class="w-4 h-4 rounded-full transition-transform ${active ? 'scale-125 ring-2 ring-offset-1 ring-charcoal' : 'opacity-75 hover:opacity-100'}"
        style="background-color: ${t.swatch};"></button>
    `;
  }).join('');
}

function getCurrentLayout() {
  return LAYOUTS.find(l => l.id === state.layoutId) || LAYOUTS[0];
}

function getCurrentFilterString() {
  const preset = FILTERS.find(f => f.id === state.filterId);
  const presetCss = preset && preset.css !== 'none' ? preset.css : '';
  const adjCss = `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%)`;
  return `${presetCss} ${adjCss}`.trim();
}

// =========================================================================
// 2. KAMERA LIVE & SESI FOTO
// =========================================================================

async function initCamera() {
  const video = document.getElementById('webcam-video');
  const fallback = document.getElementById('camera-fallback');
  try {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    state.stream = stream;
    video.srcObject = stream;
    video.classList.remove('hidden');
    fallback.classList.add('hidden');
  } catch (err) {
    console.warn('Kamera tidak tersedia:', err);
    video.classList.add('hidden');
    fallback.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }
}

function setTimer(seconds) {
  state.timerSeconds = seconds;
  document.querySelectorAll('.timer-btn').forEach(btn => {
    const val = parseInt(btn.dataset.timer, 10);
    if (val === seconds) {
      btn.className = 'timer-btn px-2.5 py-1 rounded-lg text-xs font-semibold transition bg-charcoal text-surface';
    } else {
      btn.className = 'timer-btn px-2.5 py-1 rounded-lg text-xs font-semibold transition text-charcoal/75 hover:text-charcoal';
    }
  });
}

function toggleMirror() {
  state.isMirrored = !state.isMirrored;
  const video = document.getElementById('webcam-video');
  const btn = document.getElementById('mirror-btn');
  if (state.isMirrored) {
    video.classList.add('-scale-x-100');
    btn.querySelector('span').textContent = 'Mirror: ON';
  } else {
    video.classList.remove('-scale-x-100');
    btn.querySelector('span').textContent = 'Mirror: OFF';
  }
}

function switchStageMode(mode) {
  state.stageMode = mode;
  const camStage = document.getElementById('camera-stage');
  const prevStage = document.getElementById('preview-stage');
  const camBtn = document.getElementById('mode-camera-btn');
  const prevBtn = document.getElementById('mode-preview-btn');

  if (mode === 'camera') {
    camStage.classList.remove('hidden');
    prevStage.classList.add('hidden');
    camBtn.className = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-surface text-charcoal shadow-sm';
    prevBtn.className = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-charcoal/70 hover:text-charcoal';
  } else {
    camStage.classList.add('hidden');
    prevStage.classList.remove('hidden');
    prevBtn.className = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all bg-surface text-charcoal shadow-sm';
    camBtn.className = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all text-charcoal/70 hover:text-charcoal';
    renderStripPreview();
  }
}

function getNextEmptySlotIndex() {
  if (state.retakeTargetIndex !== null) return state.retakeTargetIndex;
  const idx = state.photos.findIndex(p => p === null);
  return idx === -1 ? 0 : idx;
}

async function startPhotoSession() {
  if (state.isCapturingSequence) return;
  const layout = getCurrentLayout();

  if (!state.stream) {
    showToast('Kamera tidak aktif. Gunakan tombol Upload foto ya!', 'error');
    return;
  }

  state.isCapturingSequence = true;
  document.getElementById('shutter-btn').disabled = true;
  document.getElementById('single-snap-btn').disabled = true;

  if (state.photos.every(p => p !== null) && state.retakeTargetIndex === null) {
    state.photos = new Array(layout.slots).fill(null);
    renderSlotThumbnails();
  }

  for (let i = 0; i < layout.slots; i++) {
    if (state.photos[i] !== null) continue;
    updateSessionProgressPill(i + 1, layout.slots);
    await runCountdown(state.timerSeconds, `Pose ${i + 1} dari ${layout.slots}`);
    await captureFrameToSlot(i);
    if (i < layout.slots - 1) {
      await sleep(550);
    }
  }

  state.isCapturingSequence = false;
  state.retakeTargetIndex = null;
  document.getElementById('shutter-btn').disabled = false;
  document.getElementById('single-snap-btn').disabled = false;
  updateSessionProgressPill(layout.slots, layout.slots);

  showToast('Sesi foto selesai! Silakan hias strip fotomu ✨', 'success');
  switchStageMode('preview');
}

async function captureSingleNextSlot() {
  if (state.isCapturingSequence) return;
  if (!state.stream) {
    showToast('Kamera tidak aktif. Gunakan tombol Upload foto ya!', 'error');
    return;
  }

  const layout = getCurrentLayout();
  const targetIdx = getNextEmptySlotIndex();
  state.isCapturingSequence = true;
  updateSessionProgressPill(targetIdx + 1, layout.slots);

  await runCountdown(state.timerSeconds, `Jepret Slot #${targetIdx + 1}`);
  await captureFrameToSlot(targetIdx);

  state.isCapturingSequence = false;
  state.retakeTargetIndex = null;
  renderSlotThumbnails();

  if (state.photos.every(p => p !== null)) {
    showToast('Semua slot terisi! Membuka editor strip...', 'success');
    setTimeout(() => switchStageMode('preview'), 400);
  } else {
    showToast(`Slot #${targetIdx + 1} tersimpan!`);
  }
}

function runCountdown(seconds, subtext) {
  return new Promise(resolve => {
    if (seconds <= 0) {
      resolve();
      return;
    }
    const overlay = document.getElementById('countdown-overlay');
    const numEl = document.getElementById('countdown-number');
    const subEl = document.getElementById('countdown-subtext');

    overlay.classList.remove('hidden');
    subEl.textContent = subtext;
    let remaining = seconds;
    numEl.textContent = remaining;

    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        numEl.textContent = remaining;
      } else {
        clearInterval(interval);
        overlay.classList.add('hidden');
        resolve();
      }
    }, 950);
  });
}

function captureFrameToSlot(slotIndex) {
  return new Promise(resolve => {
    const video = document.getElementById('webcam-video');
    const flash = document.getElementById('flash-overlay');

    flash.classList.remove('hidden', 'animate-flash');
    void flash.offsetWidth;
    flash.classList.add('animate-flash');
    setTimeout(() => flash.classList.add('hidden'), 460);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth || 1280;
    tempCanvas.height = video.videoHeight || 960;
    const ctx = tempCanvas.getContext('2d');

    if (state.isMirrored) {
      ctx.translate(tempCanvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

    const img = new Image();
    img.onload = () => {
      state.photos[slotIndex] = img;
      renderSlotThumbnails();
      resolve();
    };
    img.src = tempCanvas.toDataURL('image/png');
  });
}

function retakeSlot(index) {
  state.retakeTargetIndex = index;
  state.photos[index] = null;
  renderSlotThumbnails();
  updateSessionProgressPill(index + 1, getCurrentLayout().slots);
  switchStageMode('camera');
  showToast(`Siap mengulang foto Slot #${index + 1}. Klik "1 Jepret" atau "Mulai Sesi".`);
}

function resetAllPhotos() {
  const layout = getCurrentLayout();
  state.photos = new Array(layout.slots).fill(null);
  state.retakeTargetIndex = null;
  renderSlotThumbnails();
  updateSessionProgressPill(1, layout.slots);
  if (state.stageMode === 'preview') renderStripPreview();
  showToast('Semua slot foto telah dikosongkan.');
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// =========================================================================
// 3. UPLOAD FOTO DARI PERANGKAT
// =========================================================================

function triggerUploadPhotos() {
  document.getElementById('upload-photo-input').click();
}

function setupFileUploadListeners() {
  const multiInput = document.getElementById('upload-photo-input');
  multiInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const layout = getCurrentLayout();

    let slotCursor = state.photos.findIndex(p => p === null);
    if (slotCursor === -1) slotCursor = 0;

    for (const file of files) {
      if (slotCursor >= layout.slots) break;
      const img = await loadImageFromFile(file);
      state.photos[slotCursor] = img;
      slotCursor++;
    }

    renderSlotThumbnails();
    if (state.stageMode === 'preview') renderStripPreview();
    showToast(`${Math.min(files.length, layout.slots)} foto berhasil dimuat!`, 'success');
    multiInput.value = '';
  });
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// =========================================================================
// 4. RENDER UI KONTROL (LAYOUT, FILTER, FRAME, THUMBNAILS)
// =========================================================================

function renderLayoutsUI() {
  const grid = document.getElementById('layout-grid');
  grid.innerHTML = LAYOUTS.map(l => {
    const active = l.id === state.layoutId;
    return `
      <button onclick="selectLayout('${l.id}')"
        class="p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
          active
            ? 'bg-charcoal text-surface border-charcoal shadow-sm'
            : 'bg-paper hover:bg-subtle text-charcoal border-stoneBorder'
        }">
        <div class="flex items-center justify-between w-full mb-1">
          <span class="text-xs font-bold leading-tight">${l.name}</span>
          <span class="text-[10px] font-mono px-1.5 py-0.5 rounded ${active ? 'bg-terracotta text-white' : 'bg-surface text-charcoal/70 border border-stoneBorder'}">${l.slots}x</span>
        </div>
        <span class="text-[11px] ${active ? 'text-surface/75' : 'text-charcoal/60'}">${l.desc}</span>
      </button>
    `;
  }).join('');

  const cur = getCurrentLayout();
  document.getElementById('layout-slot-info').textContent = `${cur.slots} Foto`;
  document.getElementById('shutter-btn-text').textContent = `Mulai Sesi Foto (${cur.slots}x)`;
}

function selectLayout(layoutId) {
  state.layoutId = layoutId;
  const layout = getCurrentLayout();
  const nextPhotos = new Array(layout.slots).fill(null);
  for (let i = 0; i < Math.min(state.photos.length, layout.slots); i++) {
    nextPhotos[i] = state.photos[i];
  }
  state.photos = nextPhotos;
  state.retakeTargetIndex = null;

  renderLayoutsUI();
  renderSlotThumbnails();
  updateSessionProgressPill(1, layout.slots);
  if (state.stageMode === 'preview') renderStripPreview();
}

function renderFiltersUI() {
  const container = document.getElementById('filter-presets');
  container.innerHTML = FILTERS.map(f => {
    const active = f.id === state.filterId;
    return `
      <button onclick="selectFilter('${f.id}')"
        class="px-2.5 py-2 rounded-xl text-xs font-semibold border transition text-left truncate ${
          active
            ? 'bg-sage text-white border-sage shadow-sm'
            : 'bg-paper hover:bg-subtle text-charcoal border-stoneBorder'
        }">
        ${f.name}
      </button>
    `;
  }).join('');
}

function selectFilter(filterId) {
  state.filterId = filterId;
  const filterObj = FILTERS.find(f => f.id === filterId) || FILTERS[0];
  document.getElementById('active-filter-label').textContent = filterObj.name;
  applyLiveVideoFilter();
  renderFiltersUI();
  if (state.stageMode === 'preview') renderStripPreview();
}

function updateToneAdjustment(prop, value) {
  state[prop] = parseInt(value, 10);
  document.getElementById(`val-${prop}`).textContent = `${value}%`;
  applyLiveVideoFilter();
  if (state.stageMode === 'preview') renderStripPreview();
}

function resetAdjustments() {
  state.brightness = 100;
  state.contrast = 100;
  state.saturation = 100;
  ['brightness', 'contrast', 'saturation'].forEach(p => {
    document.getElementById(`slider-${p}`).value = 100;
    document.getElementById(`val-${p}`).textContent = '100%';
  });
  applyLiveVideoFilter();
  if (state.stageMode === 'preview') renderStripPreview();
}

function applyLiveVideoFilter() {
  const video = document.getElementById('webcam-video');
  const filterStr = getCurrentFilterString();
  video.style.filter = filterStr === 'none' ? '' : filterStr;
}

function renderFrameColorsUI() {
  const container = document.getElementById('frame-colors');
  container.innerHTML = FRAME_COLORS.map(c => {
    const active = c.id === state.frameColorId;
    return `
      <button onclick="selectFrameColor('${c.id}')" title="${c.name}"
        class="w-8 h-8 rounded-full border-2 transition-transform flex items-center justify-center ${
          active ? 'scale-110 border-terracotta ring-2 ring-terracotta/30' : 'border-stoneBorder hover:scale-105'
        }"
        style="background-color: ${c.bg};">
        ${active ? `<span class="w-2.5 h-2.5 rounded-full" style="background-color: ${c.accent};"></span>` : ''}
      </button>
    `;
  }).join('');
}

function selectFrameColor(colorId) {
  state.frameColorId = colorId;
  renderFrameColorsUI();
  if (state.stageMode === 'preview') renderStripPreview();
}

function renderFramePatternsUI() {
  const container = document.getElementById('frame-patterns');
  container.innerHTML = FRAME_PATTERNS.map(p => {
    const active = p.id === state.framePatternId;
    return `
      <button onclick="selectFramePattern('${p.id}')"
        class="px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition text-center truncate ${
          active
            ? 'bg-charcoal text-surface border-charcoal shadow-sm'
            : 'bg-paper hover:bg-subtle text-charcoal border-stoneBorder'
        }">
        ${p.name}
      </button>
    `;
  }).join('');
}

function selectFramePattern(patternId) {
  state.framePatternId = patternId;
  renderFramePatternsUI();
  if (state.stageMode === 'preview') renderStripPreview();
}

function renderFrameThemesUI() {
  const container = document.getElementById('frame-themes');
  container.innerHTML = FRAME_THEMES.map(t => {
    const active = t.id === state.frameThemeId;
    return `
      <button onclick="selectFrameTheme('${t.id}')"
        class="px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition text-center truncate ${
          active
            ? 'bg-terracotta text-white border-terracotta shadow-sm'
            : 'bg-paper hover:bg-subtle text-charcoal border-stoneBorder'
        }">
        ${t.name}
      </button>
    `;
  }).join('');

  const isSocial = ['instagram', 'twitter', 'youtube', 'tiktok'].includes(state.frameThemeId);
  const toggleWrap = document.getElementById('theme-appearance-toggle');
  if (toggleWrap) {
    if (isSocial) {
      toggleWrap.classList.remove('hidden');
      toggleWrap.classList.add('flex');
    } else {
      toggleWrap.classList.add('hidden');
      toggleWrap.classList.remove('flex');
    }
  }
}

function selectFrameTheme(themeId) {
  state.frameThemeId = themeId;
  renderFrameThemesUI();
  if (state.stageMode === 'preview') renderStripPreview();
}

function setFrameThemeDark(isDark) {
  state.frameThemeDark = isDark;
  const lightBtn = document.getElementById('btn-frame-light');
  const darkBtn = document.getElementById('btn-frame-dark');
  if (isDark) {
    darkBtn.className = 'px-2 py-0.5 rounded-md text-[10px] font-bold bg-charcoal text-surface shadow-sm transition';
    lightBtn.className = 'px-2 py-0.5 rounded-md text-[10px] font-bold text-charcoal/65 transition';
  } else {
    lightBtn.className = 'px-2 py-0.5 rounded-md text-[10px] font-bold bg-surface text-charcoal shadow-sm transition';
    darkBtn.className = 'px-2 py-0.5 rounded-md text-[10px] font-bold text-charcoal/65 transition';
  }
  if (state.stageMode === 'preview') renderStripPreview();
}

function updateHandle(val) {
  state.handleText = val;
  if (state.stageMode === 'preview') renderStripPreview();
}

function updateCaption(val) {
  state.caption = val;
  if (state.stageMode === 'preview') renderStripPreview();
}

function setCaptionFont(fontKey) {
  state.captionFont = fontKey;
  document.querySelectorAll('.font-btn').forEach(btn => {
    const isMatch = btn.dataset.font === fontKey;
    btn.classList.toggle('bg-surface', isMatch);
    btn.classList.toggle('shadow-sm', isMatch);
    btn.classList.toggle('text-charcoal', isMatch);
    btn.classList.toggle('text-charcoal/70', !isMatch);
  });
  if (state.stageMode === 'preview') renderStripPreview();
}

function toggleTimestamp(checked) {
  state.showTimestamp = checked;
  if (state.stageMode === 'preview') renderStripPreview();
}

function renderSlotThumbnails() {
  const layout = getCurrentLayout();
  const container = document.getElementById('slot-thumbnails');
  const filledCount = state.photos.filter(Boolean).length;
  document.getElementById('captured-badge').textContent = `${filledCount}/${layout.slots}`;

  container.innerHTML = Array.from({ length: layout.slots }).map((_, idx) => {
    const photo = state.photos[idx];
    if (photo) {
      return `
        <div class="relative aspect-[4/3] rounded-lg overflow-hidden border border-stoneBorder bg-charcoal group">
          <img src="${photo.src}" alt="Slot ${idx + 1}" class="w-full h-full object-cover" style="filter: ${getCurrentFilterString()};" />
          <span class="absolute top-1 left-1 px-1.5 py-0.2 bg-black/65 text-white text-[10px] font-mono rounded">#${idx + 1}</span>
          <button onclick="retakeSlot(${idx})" title="Ulangi Foto Slot #${idx + 1}"
            class="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[11px] font-semibold gap-1">
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Retake</span>
          </button>
        </div>
      `;
    }
    return `
      <div class="aspect-[4/3] rounded-lg border border-dashed border-stoneBorder bg-surface flex flex-col items-center justify-center text-charcoal/45">
        <span class="text-xs font-mono font-bold">#${idx + 1}</span>
        <span class="text-[10px]">Kosong</span>
      </div>
    `;
  }).join('');

  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function updateSessionProgressPill(current, total) {
  document.getElementById('session-progress-pill').textContent = `Slot ${current} / ${total}`;
}

// =========================================================================
// 5. PREVIEW STRIP CANVAS RENDERER
// =========================================================================

function renderStripPreview() {
  const previewCanvas = document.getElementById('preview-canvas');
  const container = document.getElementById('strip-interactive-container');
  const layout = getCurrentLayout();

  const isWide = layout.width > layout.height;
  container.style.width = isWide ? '440px' : '320px';

  composeStripToCanvas(previewCanvas, false);
  renderStickersOverlay();
}

// =========================================================================
// 6. EDITOR STIKER VEKTOR 3D & TEKS INTERAKTIF (DRAG, SCALE, ROTATE)
// =========================================================================

function renderEmojiCategoriesUI() {
  const container = document.getElementById('emoji-categories');
  const categories = Object.keys(MODERN_STICKERS);
  container.innerHTML = categories.map(cat => {
    const active = cat === state.activeEmojiCategory;
    return `
      <button onclick="selectEmojiCategory('${cat}')"
        class="px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
          active ? 'bg-sageLight text-sage border border-sage/30' : 'text-charcoal/65 hover:text-charcoal'
        }">
        ${cat}
      </button>
    `;
  }).join('');
}

function selectEmojiCategory(cat) {
  state.activeEmojiCategory = cat;
  renderEmojiCategoriesUI();
  renderEmojiGridUI();
}

function renderEmojiGridUI() {
  const grid = document.getElementById('emoji-picker-grid');
  const list = MODERN_STICKERS[state.activeEmojiCategory] || [];
  grid.innerHTML = list.map(item => `
    <button onclick="addVectorStickerToStrip('${item.id}')" title="${item.label}"
      class="aspect-square flex items-center justify-center p-1.5 rounded-xl hover:bg-surface hover:scale-110 active:scale-95 transition">
      <div class="w-8 h-8 pointer-events-none">${item.svg}</div>
    </button>
  `).join('');
}

function toggleStickerOutline() {
  state.stickerOutline = !state.stickerOutline;
  const btn = document.getElementById('sticker-outline-btn');
  if (state.stickerOutline) {
    btn.className = 'flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-terracotta text-white shadow-sm transition';
    btn.querySelector('span').textContent = 'Outline: ON';
  } else {
    btn.className = 'flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold bg-paper text-charcoal border border-stoneBorder transition';
    btn.querySelector('span').textContent = 'Outline: OFF';
  }
  renderStickersOverlay();
}

function addVectorStickerToStrip(stickerId) {
  if (state.stageMode !== 'preview') {
    switchStageMode('preview');
  }
  getStickerImage(stickerId);
  const newSticker = {
    id: 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    stickerId,
    text: null,
    xPct: 50 + (Math.random() * 16 - 8),
    yPct: 45 + (Math.random() * 16 - 8),
    scale: 1.0,
    rotation: 0
  };
  state.stickers.push(newSticker);
  state.selectedStickerId = newSticker.id;
  renderStickersOverlay();
  updateStickerInspectorUI();
}

function addTextStickerToStrip(textStr) {
  if (state.stageMode !== 'preview') {
    switchStageMode('preview');
  }
  const newSticker = {
    id: 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    stickerId: null,
    text: textStr,
    xPct: 50 + (Math.random() * 16 - 8),
    yPct: 45 + (Math.random() * 16 - 8),
    scale: 1.0,
    rotation: 0
  };
  state.stickers.push(newSticker);
  state.selectedStickerId = newSticker.id;
  renderStickersOverlay();
  updateStickerInspectorUI();
}

function addCustomEmojiFromInput() {
  const input = document.getElementById('custom-emoji-input');
  const val = (input.value || '').trim();
  if (!val) {
    showToast('Ketik atau tempel emoji / teks dulu ya!', 'error');
    return;
  }
  addTextStickerToStrip(val);
  input.value = '';
}

function renderStickersOverlay() {
  const layer = document.getElementById('sticker-layer');
  if (!layer) return;
  layer.innerHTML = '';

  state.stickers.forEach(stk => {
    const el = document.createElement('div');
    const isSelected = stk.id === state.selectedStickerId;
    el.className = `sticker-item absolute flex items-center justify-center ${isSelected ? 'sticker-selected' : ''} ${state.stickerOutline ? 'sticker-cutout' : ''}`;
    el.style.left = `${stk.xPct}%`;
    el.style.top = `${stk.yPct}%`;
    el.style.transform = `translate(-50%, -50%) rotate(${stk.rotation}deg) scale(${stk.scale})`;
    el.style.lineHeight = '1';
    el.style.zIndex = isSelected ? '20' : '10';

    if (stk.stickerId) {
      const def = getStickerDefinition(stk.stickerId);
      el.style.width = '46px';
      el.style.height = '46px';
      el.innerHTML = def ? def.svg : '✨';
    } else {
      el.style.fontSize = '34px';
      el.style.fontWeight = '700';
      el.style.whiteSpace = 'nowrap';
      el.textContent = stk.text || '✨';
    }

    el.addEventListener('pointerdown', (e) => startStickerDrag(e, stk.id));
    layer.appendChild(el);
  });
}

function startStickerDrag(e, stickerId) {
  e.stopPropagation();
  state.selectedStickerId = stickerId;
  renderStickersOverlay();
  updateStickerInspectorUI();

  const layer = document.getElementById('sticker-layer');
  const rect = layer.getBoundingClientRect();
  const stk = state.stickers.find(s => s.id === stickerId);
  if (!stk) return;

  const startX = e.clientX;
  const startY = e.clientY;
  const origXPct = stk.xPct;
  const origYPct = stk.yPct;

  function onPointerMove(moveEvent) {
    const dx = moveEvent.clientX - startX;
    const dy = moveEvent.clientY - startY;
    stk.xPct = Math.max(4, Math.min(96, origXPct + (dx / rect.width) * 100));
    stk.yPct = Math.max(2, Math.min(98, origYPct + (dy / rect.height) * 100));
    renderStickersOverlay();
  }

  function onPointerUp() {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  }

  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
}

function setupStickerDeselectListener() {
  const layer = document.getElementById('sticker-layer');
  if (!layer) return;
  layer.addEventListener('pointerdown', (e) => {
    if (e.target === layer) {
      state.selectedStickerId = null;
      renderStickersOverlay();
      updateStickerInspectorUI();
    }
  });
}

function updateStickerInspectorUI() {
  const body = document.getElementById('sticker-controls-body');
  const hint = document.getElementById('sticker-empty-hint');
  const preview = document.getElementById('selected-sticker-preview');
  const stk = state.stickers.find(s => s.id === state.selectedStickerId);

  if (!stk) {
    body.classList.add('opacity-45', 'pointer-events-none');
    hint.classList.remove('hidden');
    preview.innerHTML = '✨';
    return;
  }

  body.classList.remove('opacity-45', 'pointer-events-none');
  hint.classList.add('hidden');

  if (stk.stickerId) {
    const def = getStickerDefinition(stk.stickerId);
    preview.innerHTML = def ? def.svg : '✨';
  } else {
    preview.textContent = stk.text || '✨';
  }

  document.getElementById('sticker-scale-slider').value = stk.scale;
  document.getElementById('sticker-scale-val').textContent = `${stk.scale.toFixed(1)}x`;
  document.getElementById('sticker-rotate-slider').value = stk.rotation;
  document.getElementById('sticker-rotate-val').textContent = `${stk.rotation}°`;
}

function updateSelectedStickerProp(prop, val) {
  const stk = state.stickers.find(s => s.id === state.selectedStickerId);
  if (!stk) return;
  stk[prop] = val;
  updateStickerInspectorUI();
  renderStickersOverlay();
}

function duplicateSelectedSticker() {
  const stk = state.stickers.find(s => s.id === state.selectedStickerId);
  if (!stk) return;
  const copy = {
    ...stk,
    id: 'stk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    xPct: Math.min(92, stk.xPct + 7),
    yPct: Math.min(95, stk.yPct + 5)
  };
  state.stickers.push(copy);
  state.selectedStickerId = copy.id;
  renderStickersOverlay();
  updateStickerInspectorUI();
}

function deleteSelectedSticker() {
  if (!state.selectedStickerId) return;
  state.stickers = state.stickers.filter(s => s.id !== state.selectedStickerId);
  state.selectedStickerId = null;
  renderStickersOverlay();
  updateStickerInspectorUI();
}

function clearAllStickers() {
  state.stickers = [];
  state.selectedStickerId = null;
  renderStickersOverlay();
  updateStickerInspectorUI();
}

// =========================================================================
// 7. TOAST NOTIFICATION
// =========================================================================

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const bgClass = type === 'error' ? 'bg-red-600 text-white' : type === 'success' ? 'bg-sage text-white' : 'bg-charcoal text-surface';
  toast.className = `${bgClass} px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 transition-all duration-300 transform translate-y-0 opacity-100`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}