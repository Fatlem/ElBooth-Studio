export interface UiTheme { id: string; name: string; swatch: string; ring: string }
export interface Rect { x: number; y: number; w: number; h: number }
export interface Layout {
  id: string;
  name: string;
  desc: string;
  slots: number;
  width: number;
  height: number;
  footerHeight: number;
  padding: number;
  gap: number;
  getRects(w: number, h: number, pad: number, gap: number, footerH: number): Rect[];
}
export interface FilterPreset { id: string; name: string; css: string }
export interface Option { id: string; name: string }
export interface ThemeColors { bg: string; text: string; accent: string; subText?: string; border?: string; card?: string }
export interface FrameColor extends ThemeColors { id: string; name: string }
/** Sumbernya salah satu: `svg` (bawaan/racikan) atau `src` (gambar upload). */
export interface StickerDef { id: string; label: string; svg?: string; src?: string }
export interface Sticker {
  id: string;
  stickerId: string | null;
  text: string | null;
  xPct: number;
  yPct: number;
  scale: number;
  rotation: number;
}
export type StageMode = 'camera' | 'preview';
export type CaptionFont = 'sans' | 'handwriting' | 'serif';
export type ToneProp = 'brightness' | 'contrast' | 'saturation';
export type Photo = HTMLCanvasElement;
