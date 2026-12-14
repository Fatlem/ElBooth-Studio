import { registerSW } from 'virtual:pwa-register';
import { $, showToast } from './dom';

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
}

let deferred: InstallPromptEvent | null = null;

const isIos = (): boolean =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInstalled = (): boolean => window.matchMedia('(display-mode: standalone)').matches;

const showButton = (show: boolean): void => {
  $('install-btn').classList.toggle('hidden', !show);
  $('install-btn').classList.toggle('flex', show);
};

export function setupPwa(): void {
  registerSW({ immediate: true });
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    showButton(true);
  });
  window.addEventListener('appinstalled', () => showButton(false));
  // Safari iOS tidak punya prompt otomatis, jadi tampilkan petunjuk manual
  if (isIos() && !isInstalled()) showButton(true);
}

export async function installApp(): Promise<void> {
  if (!deferred) {
    showToast('Di Safari: tekan tombol Bagikan lalu "Tambah ke Layar Utama".');
    return;
  }
  await deferred.prompt();
  deferred = null;
  showButton(false);
}
