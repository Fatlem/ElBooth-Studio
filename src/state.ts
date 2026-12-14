import { FILTERS, LAYOUTS } from './config';
import type { CaptionFont, Layout, Photo, StageMode, Sticker } from './types';

export const state = {
  uiTheme: 'cream',
  stageMode: 'camera' as StageMode,
  layoutId: 'classic-3',
  photos: [null, null, null] as (Photo | null)[],
  retakeTargetIndex: null as number | null,

  stream: null as MediaStream | null,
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
  captionFont: 'sans' as CaptionFont,
  showTimestamp: true,
  eventDate: '',

  activeEmojiCategory: 'Y2K & Aesthetic',
  stickerOutline: true,
  stickers: [] as Sticker[],
  selectedStickerId: null as string | null
};

/** Ukuran dasar stiker pada lebar pratinjau acuan (px). */
export const STICKER_BASE = 46;
export const TEXT_BASE = 34;

export const stripDisplayWidth = (layout: Layout): number => (layout.width > layout.height ? 440 : 320);

export const getCurrentLayout = (): Layout => LAYOUTS.find(l => l.id === state.layoutId) ?? LAYOUTS[0]!;

export function getCurrentFilterString(): string {
  const preset = FILTERS.find(f => f.id === state.filterId);
  const presetCss = preset && preset.css !== 'none' ? preset.css : '';
  const { brightness: b, contrast: c, saturation: s } = state;
  const adj = b === 100 && c === 100 && s === 100 ? '' : `brightness(${b}%) contrast(${c}%) saturate(${s}%)`;
  return `${presetCss} ${adj}`.trim() || 'none';
}
