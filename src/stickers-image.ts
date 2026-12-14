import { getStickerDefinition } from './config';
import type { StickerDef } from './types';

export const stickerSrc = (def: StickerDef): string =>
  def.src ?? `data:image/svg+xml;charset=utf-8,${encodeURIComponent((def.svg ?? '').trim())}`;

const loaded = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<void>>();

export function loadStickerImage(id: string): Promise<void> {
  const existing = pending.get(id);
  if (existing) return existing;
  const def = getStickerDefinition(id);
  if (!def) return Promise.resolve();

  const promise = new Promise<void>(resolve => {
    const img = new Image();
    img.onload = () => {
      loaded.set(id, img);
      resolve();
    };
    img.onerror = () => {
      console.warn('Stiker gagal dimuat:', id);
      pending.delete(id);
      resolve();
    };
    img.src = stickerSrc(def);
  });
  pending.set(id, promise);
  return promise;
}

export const getLoadedSticker = (id: string): HTMLImageElement | undefined => loaded.get(id);
