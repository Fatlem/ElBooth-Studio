import {
  createIcons, Aperture, ArrowLeft, ArrowRight, Camera, CameraOff, Copy, Download, FlipHorizontal, Hand, ImagePlus, LayoutGrid, Palette, Plus, RefreshCw, RotateCcw, Sliders, Smartphone, SmilePlus, Sparkles, Timer, Trash2
} from 'lucide';

const icons = { Aperture, ArrowLeft, ArrowRight, Camera, CameraOff, Copy, Download, FlipHorizontal, Hand, ImagePlus, LayoutGrid, Palette, Plus, RefreshCw, RotateCcw, Sliders, Smartphone, SmilePlus, Sparkles, Timer, Trash2 };

export function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemen #${id} tidak ditemukan`);
  return el as T;
}

export const refreshIcons = (): void => createIcons({ icons });

export const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export function showToast(message: string, type: 'info' | 'success' | 'error' = 'info'): void {
  const toast = document.createElement('div');
  const bg = type === 'error' ? 'bg-red-600 text-white' : type === 'success' ? 'bg-sage text-white' : 'bg-charcoal text-surface';
  toast.className = `${bg} px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 transition-all duration-300 transform translate-y-0 opacity-100`;
  toast.textContent = message;
  $('toast-container').appendChild(toast);

  setTimeout(() => {
    toast.classList.add('opacity-0', '-translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
