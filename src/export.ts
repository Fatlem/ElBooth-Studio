// Unduh strip. Desktop: langsung tersimpan. HP: tampilkan panel Simpan/Bagikan (paling andal di iOS & in-app browser).
import { composeStripToCanvas } from './canvas-engine';
import { $, showToast } from './dom';
import { state } from './state';
import { loadStickerImage } from './stickers-image';

let file: File | null = null;
let objectUrl = '';
let busy = false;

const isTouchDevice = (): boolean => window.matchMedia('(pointer: coarse)').matches;

async function ensureAssets(): Promise<void> {
  const fonts = ['700 30px "Plus Jakarta Sans"', '700 44px "Caveat"', '700 32px "Playfair Display"', '700 16px "Space Mono"'];
  await Promise.all([
    ...fonts.map(f => document.fonts.load(f).catch(() => [])),
    ...state.stickers.flatMap(s => (s.stickerId ? [loadStickerImage(s.stickerId)] : []))
  ]);
}

const toBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) =>
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Gagal membuat file gambar.'))), 'image/png'));

function saveFile(): void {
  if (!file) return;
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export async function downloadFinalStrip(): Promise<void> {
  if (busy) return;
  busy = true;
  try {
    await ensureAssets();
    const canvas = $<HTMLCanvasElement>('export-canvas');
    composeStripToCanvas(canvas, true);
    const blob = await toBlob(canvas);

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(blob);
    file = new File([blob], `ElBooth-${state.layoutId}-${Date.now()}.png`, { type: 'image/png' });

    if (isTouchDevice()) {
      // data: URL agar "tekan lama → simpan gambar" juga jalan di browser Instagram/TikTok
      $<HTMLImageElement>('result-image').src = canvas.toDataURL('image/png');
      $('share-result-btn').classList.toggle('hidden', !navigator.canShare?.({ files: [file] }));
      $('result-modal').classList.replace('hidden', 'flex');
    } else {
      saveFile();
      showToast('Foto strip HD berhasil diunduh! 🎉', 'success');
    }
  } catch (err) {
    console.error(err);
    showToast('Gagal membuat gambar. Coba kurangi stiker lalu ulangi.', 'error');
  } finally {
    busy = false;
  }
}

export const saveResult = saveFile;

export async function shareResult(): Promise<void> {
  if (!file) return;
  try {
    await navigator.share({ files: [file], title: 'ElBooth Studio' });
  } catch (err) {
    if ((err as Error).name !== 'AbortError') showToast('Tidak bisa membagikan. Tekan lama gambar untuk menyimpan.', 'error');
  }
}

export function closeResult(): void {
  $('result-modal').classList.replace('flex', 'hidden');
}
