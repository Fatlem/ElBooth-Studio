import { buildEmojiSvg, type EmojiParts } from './emoji-maker';
import type { FilterPreset, FrameColor, Layout, Option, StickerDef, UiTheme } from './types';

/* ==========================================================================
   ELBOOTH STUDIO — KONFIGURASI DATA & ASET VEKTOR 3D
   Berisi konfigurasi tema UI, layout strip, filter kamera, frame, & stiker
   ========================================================================== */

export const UI_THEMES: UiTheme[] = [
  { id: 'cream', name: 'Editorial Cream', swatch: '#D95D39', ring: '#F5F4EF' },
  { id: 'matcha', name: 'Matcha Studio', swatch: '#2D6A4F', ring: '#EDF2EC' },
  { id: 'midnight', name: 'Midnight Darkroom', swatch: '#121417', ring: '#FF6B4A' },
  { id: 'sakura', name: 'Sakura Milk', swatch: '#D6456B', ring: '#FDF4F5' },
  { id: 'cobalt', name: 'Cobalt Blueprint', swatch: '#2563EB', ring: '#EEF3FA' }
];

export const LAYOUTS: Layout[] = [
  {
    id: 'classic-3',
    name: 'Classic Strip',
    desc: '3x1 Vertikal',
    slots: 3,
    width: 600,
    height: 1580,
    footerHeight: 190,
    padding: 36,
    gap: 24,
    getRects(w: number, h: number, pad: number, gap: number, footerH: number) {
      const innerW = w - pad * 2;
      const availH = h - pad - footerH;
      const slotH = (availH - gap * 2) / 3;
      return [0, 1, 2].map(i => ({
        x: pad,
        y: pad + i * (slotH + gap),
        w: innerW,
        h: slotH
      }));
    }
  },
  {
    id: 'quad-4',
    name: 'Life4Cuts Quad',
    desc: '4x1 Vertikal',
    slots: 4,
    width: 560,
    height: 1840,
    footerHeight: 180,
    padding: 32,
    gap: 20,
    getRects(w: number, h: number, pad: number, gap: number, footerH: number) {
      const innerW = w - pad * 2;
      const availH = h - pad - footerH;
      const slotH = (availH - gap * 3) / 4;
      return [0, 1, 2, 3].map(i => ({
        x: pad,
        y: pad + i * (slotH + gap),
        w: innerW,
        h: slotH
      }));
    }
  },
  {
    id: 'grid-2x2',
    name: 'Cute 2x2 Grid',
    desc: '4 Kotak Estetik',
    slots: 4,
    width: 900,
    height: 1120,
    footerHeight: 170,
    padding: 36,
    gap: 22,
    getRects(w: number, h: number, pad: number, gap: number, footerH: number) {
      const innerW = (w - pad * 2 - gap) / 2;
      const availH = h - pad - footerH;
      const slotH = (availH - gap) / 2;
      return [
        { x: pad, y: pad, w: innerW, h: slotH },
        { x: pad + innerW + gap, y: pad, w: innerW, h: slotH },
        { x: pad, y: pad + slotH + gap, w: innerW, h: slotH },
        { x: pad + innerW + gap, y: pad + slotH + gap, w: innerW, h: slotH }
      ];
    }
  },
  {
    id: 'polaroid-1',
    name: 'Polaroid Card',
    desc: '1 Foto Klasik',
    slots: 1,
    width: 760,
    height: 940,
    footerHeight: 210,
    padding: 44,
    gap: 0,
    getRects(w: number, h: number, pad: number, _gap: number, footerH: number) {
      return [{
        x: pad,
        y: pad,
        w: w - pad * 2,
        h: h - pad - footerH
      }];
    }
  },
  {
    id: 'duo-split',
    name: 'Duo Split',
    desc: '2x1 Horizontal',
    slots: 2,
    width: 1080,
    height: 760,
    footerHeight: 150,
    padding: 36,
    gap: 24,
    getRects(w: number, h: number, pad: number, gap: number, footerH: number) {
      const innerW = (w - pad * 2 - gap) / 2;
      const slotH = h - pad - footerH;
      return [
        { x: pad, y: pad, w: innerW, h: slotH },
        { x: pad + innerW + gap, y: pad, w: innerW, h: slotH }
      ];
    }
  },
  {
    id: 'bento-3',
    name: 'Bento Collage',
    desc: '1 Besar + 2 Kecil',
    slots: 3,
    width: 860,
    height: 1120,
    footerHeight: 165,
    padding: 36,
    gap: 20,
    getRects(w: number, h: number, pad: number, gap: number, footerH: number) {
      const totalW = w - pad * 2;
      const availH = h - pad - footerH;
      const topH = availH * 0.58 - gap / 2;
      const botH = availH * 0.42 - gap / 2;
      const halfW = (totalW - gap) / 2;
      return [
        { x: pad, y: pad, w: totalW, h: topH },
        { x: pad, y: pad + topH + gap, w: halfW, h: botH },
        { x: pad + halfW + gap, y: pad + topH + gap, w: halfW, h: botH }
      ];
    }
  }
];

export const FILTERS: FilterPreset[] = [
  { id: 'normal', name: 'Normal', css: 'none' },
  { id: 'warm-film', name: 'Warm Film', css: 'sepia(0.22) saturate(1.2) contrast(1.06) brightness(1.03)' },
  { id: 'kodak', name: 'Vintage Kodak', css: 'sepia(0.32) saturate(1.35) contrast(1.12) hue-rotate(-8deg)' },
  { id: 'pastel', name: 'Soft Pastel', css: 'brightness(1.08) contrast(0.9) saturate(1.15) hue-rotate(6deg)' },
  { id: 'noir', name: 'B&W Noir', css: 'grayscale(1) contrast(1.28) brightness(0.98)' },
  { id: 'cyberpunk', name: 'Cool Cyber', css: 'saturate(1.35) contrast(1.15) hue-rotate(18deg) brightness(1.02)' },
  { id: 'retro90s', name: 'Retro 90s', css: 'sepia(0.18) contrast(1.18) saturate(0.88) brightness(0.97)' },
  { id: 'golden', name: 'Golden Hour', css: 'sepia(0.28) saturate(1.42) brightness(1.06) contrast(1.05)' }
];

export const FRAME_COLORS: FrameColor[] = [
  { id: 'cream', name: 'Cream Paper', bg: '#FAF7F0', text: '#242320', accent: '#D96B43' },
  { id: 'sage', name: 'Matcha Sage', bg: '#DCE5DA', text: '#233022', accent: '#587055' },
  { id: 'terracotta', name: 'Terracotta Clay', bg: '#DF7A57', text: '#FFFDF9', accent: '#FFF3E6' },
  { id: 'black', name: 'Midnight Black', bg: '#1D1C1A', text: '#F5F4EF', accent: '#E58A68' },
  { id: 'pink', name: 'Pastel Pink', bg: '#F8DCE2', text: '#4A2530', accent: '#D65A7A' },
  { id: 'sky', name: 'Sky Blue', bg: '#DCEAF7', text: '#1E354D', accent: '#3F7AB5' },
  { id: 'lavender', name: 'Lavender', bg: '#E6E0F5', text: '#31274A', accent: '#755FB5' }
];

export const FRAME_PATTERNS: Option[] = [
  { id: 'solid', name: 'Polos' },
  { id: 'polkadot', name: 'Polkadot' },
  { id: 'checkered', name: 'Kotak' },
  { id: 'stars', name: 'Bintang' },
  { id: 'hearts', name: 'Hati' },
  { id: 'stripes', name: 'Garis' },
  { id: 'confetti', name: 'Confetti' },
  { id: 'y2k', name: 'Y2K Chrome' }
];

export const FRAME_THEMES: Option[] = [
  { id: 'classic', name: 'Klasik' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'twitter', name: 'X / Twitter' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'barcode', name: 'Barcode' },
  { id: 'pop-y2k', name: 'Pop Y2K' }
];

export const MODERN_STICKERS: Record<string, StickerDef[]> = {
  'Y2K & Aesthetic': [
    { id: 'y2k-disco', label: 'Disco Ball', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-disco" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="45%" stop-color="#CBD5E1"/><stop offset="85%" stop-color="#64748B"/><stop offset="100%" stop-color="#334155"/></radialGradient></defs><line x1="32" y1="2" x2="32" y2="12" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="36" r="24" fill="url(#g-disco)"/><ellipse cx="32" cy="36" rx="24" ry="8" fill="none" stroke="#F8FAFC" stroke-width="1.5" opacity="0.7"/><ellipse cx="32" cy="36" rx="16" ry="24" fill="none" stroke="#F8FAFC" stroke-width="1.5" opacity="0.6"/><ellipse cx="32" cy="36" rx="8" ry="24" fill="none" stroke="#F8FAFC" stroke-width="1.5" opacity="0.6"/><line x1="8" y1="36" x2="56" y2="36" stroke="#F8FAFC" stroke-width="1.5" opacity="0.7"/><path d="M18 18L20 23L25 25L20 27L18 32L16 27L11 25L16 23Z" fill="#FFFFFF"/><circle cx="44" cy="24" r="2.5" fill="#FFFFFF"/></svg>` },
    { id: 'y2k-ribbon', label: 'Coquette Ribbon', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-rib" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FF9EBB"/><stop offset="100%" stop-color="#E11D48"/></linearGradient></defs><path d="M32 30 C18 12, 4 16, 8 30 C11 40, 24 36, 32 32 Z" fill="url(#g-rib)"/><path d="M32 30 C46 12, 60 16, 56 30 C53 40, 40 36, 32 32 Z" fill="url(#g-rib)"/><path d="M28 32 L14 54 L22 50 L26 56 L32 35 Z" fill="#F43F5E"/><path d="M36 32 L50 54 L42 50 L38 56 L32 35 Z" fill="#F43F5E"/><rect x="26" y="25" width="12" height="12" rx="5" fill="#FFE4E6" stroke="#F43F5E" stroke-width="2"/></svg>` },
    { id: 'y2k-star', label: 'Chrome Star', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-chr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="35%" stop-color="#A5B4FC"/><stop offset="70%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#1E293B"/></linearGradient></defs><path d="M32 4 C35 22, 42 29, 60 32 C42 35, 35 42, 32 60 C29 42, 22 35, 4 32 C22 29, 29 22, 32 4 Z" fill="url(#g-chr)" stroke="#FFFFFF" stroke-width="2"/><circle cx="24" cy="24" r="3" fill="#FFFFFF" opacity="0.9"/></svg>` },
    { id: 'y2k-cd', label: 'Holo Disc', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-cd" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F472B6"/><stop offset="33%" stop-color="#38BDF8"/><stop offset="66%" stop-color="#A7F3D0"/><stop offset="100%" stop-color="#C084FC"/></linearGradient></defs><circle cx="32" cy="32" r="27" fill="url(#g-cd)" stroke="#FFFFFF" stroke-width="2"/><path d="M32 5 L46 26 L18 26 Z" fill="#FFFFFF" opacity="0.35"/><path d="M32 59 L46 38 L18 38 Z" fill="#FFFFFF" opacity="0.35"/><circle cx="32" cy="32" r="9" fill="#E2E8F0" stroke="#FFFFFF" stroke-width="2"/><circle cx="32" cy="32" r="4" fill="#1E293B"/></svg>` },
    { id: 'y2k-butterfly', label: 'Blue Butterfly', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-bf" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60A5FA"/><stop offset="100%" stop-color="#4F46E5"/></linearGradient></defs><path d="M32 28 C18 8, 4 14, 8 30 C11 38, 22 36, 32 32 Z" fill="url(#g-bf)" stroke="#DBEAFE" stroke-width="1.5"/><path d="M32 28 C46 8, 60 14, 56 30 C53 38, 42 36, 32 32 Z" fill="url(#g-bf)" stroke="#DBEAFE" stroke-width="1.5"/><path d="M32 32 C20 34, 12 46, 20 54 C26 58, 31 46, 32 36 Z" fill="#818CF8" stroke="#DBEAFE" stroke-width="1.5"/><path d="M32 32 C44 34, 52 46, 44 54 C38 58, 33 46, 32 36 Z" fill="#818CF8" stroke="#DBEAFE" stroke-width="1.5"/><rect x="30" y="20" width="4" height="26" rx="2" fill="#1E1B4B"/><circle cx="17" cy="23" r="2.5" fill="#FFFFFF" opacity="0.8"/><circle cx="47" cy="23" r="2.5" fill="#FFFFFF" opacity="0.8"/></svg>` },
    { id: 'y2k-cherry', label: 'Glossy Cherry', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-ch" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#FDA4AF"/><stop offset="40%" stop-color="#E11D48"/><stop offset="100%" stop-color="#881337"/></radialGradient></defs><path d="M22 40 Q28 18 42 10 Q42 24 44 42" fill="none" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/><path d="M42 10 C52 8, 56 16, 48 20 C43 22, 41 15, 42 10 Z" fill="#22C55E"/><circle cx="20" cy="45" r="12" fill="url(#g-ch)"/><circle cx="44" cy="46" r="12" fill="url(#g-ch)"/><ellipse cx="16" cy="41" rx="3" ry="2" transform="rotate(-25 16 41)" fill="#FFFFFF" opacity="0.85"/><ellipse cx="40" cy="42" rx="3" ry="2" transform="rotate(-25 40 42)" fill="#FFFFFF" opacity="0.85"/></svg>` },
    { id: 'y2k-headphones', label: 'Silver Audio', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><path d="M14 36 V30 C14 18, 22 10, 32 10 C42 10, 50 18, 50 30 V36" fill="none" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/><path d="M20 13 Q32 7 44 13" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round"/><rect x="8" y="32" width="12" height="22" rx="6" fill="#E2E8F0" stroke="#475569" stroke-width="2"/><rect x="44" y="32" width="12" height="22" rx="6" fill="#E2E8F0" stroke="#475569" stroke-width="2"/><rect x="17" y="34" width="5" height="18" rx="2.5" fill="#1E293B"/><rect x="42" y="34" width="5" height="18" rx="2.5" fill="#1E293B"/></svg>` },
    { id: 'y2k-bubble', label: 'Iridescent Bubble', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-bub" cx="35%" cy="30%" r="65%"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9"/><stop offset="55%" stop-color="#BAE6FD" stop-opacity="0.45"/><stop offset="85%" stop-color="#F472B6" stop-opacity="0.65"/><stop offset="100%" stop-color="#818CF8" stop-opacity="0.85"/></radialGradient></defs><circle cx="32" cy="32" r="25" fill="url(#g-bub)" stroke="#FFFFFF" stroke-width="2"/><ellipse cx="22" cy="21" rx="6" ry="3.5" transform="rotate(-35 22 21)" fill="#FFFFFF"/><circle cx="17" cy="29" r="2" fill="#FFFFFF" opacity="0.85"/></svg>` },
    { id: 'y2k-camera', label: 'Digicam 2000', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><rect x="6" y="16" width="52" height="36" rx="9" fill="#F472B6" stroke="#FFFFFF" stroke-width="2"/><rect x="12" y="11" width="14" height="6" rx="2" fill="#E2E8F0"/><circle cx="34" cy="34" r="13" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/><circle cx="34" cy="34" r="8" fill="#1E293B"/><circle cx="31" cy="31" r="2.5" fill="#38BDF8"/><rect x="44" y="21" width="8" height="5" rx="2" fill="#FEF08A"/></svg>` },
    { id: 'y2k-loveletter', label: 'Love Letter', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><rect x="8" y="16" width="48" height="34" rx="6" fill="#FFF1F2" stroke="#FDA4AF" stroke-width="2"/><path d="M9 18 L32 36 L55 18" fill="none" stroke="#FB7185" stroke-width="2.5" stroke-linecap="round"/><path d="M32 42 C25 36, 22 30, 27 27 C30 25, 32 28, 32 28 C32 28, 34 25, 37 27 C42 30, 39 36, 32 42 Z" fill="#E11D48"/></svg>` },
    { id: 'y2k-bear', label: 'Plush Bear', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><circle cx="17" cy="18" r="8" fill="#D97706"/><circle cx="47" cy="18" r="8" fill="#D97706"/><circle cx="17" cy="18" r="4" fill="#FDE68A"/><circle cx="47" cy="18" r="4" fill="#FDE68A"/><ellipse cx="32" cy="35" rx="22" ry="20" fill="#F59E0B"/><ellipse cx="32" cy="40" rx="10" ry="8" fill="#FEF3C7"/><circle cx="24" cy="30" r="2.8" fill="#1E293B"/><circle cx="40" cy="30" r="2.8" fill="#1E293B"/><ellipse cx="32" cy="37" rx="3.5" ry="2.5" fill="#451A03"/><circle cx="18" cy="37" r="3" fill="#FB7185" opacity="0.6"/><circle cx="46" cy="37" r="3" fill="#FB7185" opacity="0.6"/></svg>` },
    { id: 'y2k-boba', label: 'Brown Sugar Boba', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><path d="M36 6 L32 20" stroke="#F43F5E" stroke-width="4" stroke-linecap="round"/><polygon points="18,20 46,20 42,56 22,56" fill="#FDE68A" stroke="#D97706" stroke-width="2"/><ellipse cx="32" cy="20" rx="15" ry="4" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/><circle cx="26" cy="49" r="3" fill="#451A03"/><circle cx="33" cy="50" r="3" fill="#451A03"/><circle cx="39" cy="48" r="3" fill="#451A03"/><circle cx="29" cy="43" r="3" fill="#451A03"/><circle cx="36" cy="43" r="3" fill="#451A03"/></svg>` }
  ],
  '3D Mood & Ekspresi': [
    { id: 'mood-heart-hands', label: 'Heart Hands', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-hh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs><path d="M32 50 C14 38, 8 24, 18 16 C24 11, 30 16, 32 21 C34 16, 40 11, 46 16 C56 24, 50 38, 32 50 Z" fill="#F43F5E" opacity="0.25"/><path d="M12 34 C8 24, 16 14, 26 18 L31 23 L26 29 L20 25 C17 28, 19 35, 29 44 L25 49 C18 44, 14 39, 12 34 Z" fill="url(#g-hh)" stroke="#B45309" stroke-width="1.5"/><path d="M52 34 C56 24, 48 14, 38 18 L33 23 L38 29 L44 25 C47 28, 45 35, 35 44 L39 49 C46 44, 50 39, 52 34 Z" fill="url(#g-hh)" stroke="#B45309" stroke-width="1.5"/></svg>` },
    { id: 'mood-pleading', label: 'Puppy Eyes', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-face" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="65%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/></radialGradient></defs><circle cx="32" cy="32" r="26" fill="url(#g-face)"/><ellipse cx="22" cy="31" rx="6.5" ry="7.5" fill="#1E293B"/><ellipse cx="42" cy="31" rx="6.5" ry="7.5" fill="#1E293B"/><circle cx="20" cy="28" r="2.8" fill="#FFFFFF"/><circle cx="40" cy="28" r="2.8" fill="#FFFFFF"/><circle cx="24" cy="33" r="1.4" fill="#FFFFFF"/><circle cx="44" cy="33" r="1.4" fill="#FFFFFF"/><path d="M15 22 Q21 19 26 22" fill="none" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/><path d="M49 22 Q43 19 38 22" fill="none" stroke="#92400E" stroke-width="2.2" stroke-linecap="round"/><path d="M27 45 Q32 41 37 45" fill="none" stroke="#92400E" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="14" cy="39" rx="4" ry="2.5" fill="#FB7185" opacity="0.65"/><ellipse cx="50" cy="39" rx="4" ry="2.5" fill="#FB7185" opacity="0.65"/></svg>` },
    { id: 'mood-cool', label: 'Cool Shades', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-face" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="65%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/></radialGradient></defs><circle cx="32" cy="32" r="26" fill="url(#g-face)"/><path d="M10 25 H54 L51 36 C50 39, 46 40, 41 40 C36 40, 34 37, 33 32 H31 C30 37, 28 40, 23 40 C18 40, 14 39, 13 36 Z" fill="#0F172A"/><line x1="14" y1="28" x2="22" y2="36" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" opacity="0.7"/><line x1="37" y1="28" x2="45" y2="36" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" opacity="0.7"/><path d="M24 46 Q32 51 41 44" fill="none" stroke="#92400E" stroke-width="2.8" stroke-linecap="round"/></svg>` },
    { id: 'mood-heart-eyes', label: 'In Love', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-face" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="65%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/></radialGradient></defs><circle cx="32" cy="32" r="26" fill="url(#g-face)"/><path d="M22 35 C15 29, 13 23, 18 20 C20 19, 22 21, 22 21 C22 21, 24 19, 26 20 C31 23, 29 29, 22 35 Z" fill="#E11D48"/><path d="M42 35 C35 29, 33 23, 38 20 C40 19, 42 21, 42 21 C42 21, 44 19, 46 20 C51 23, 49 29, 42 35 Z" fill="#E11D48"/><path d="M22 41 Q32 52 42 41 Z" fill="#92400E"/><path d="M26 45 Q32 49 38 45" fill="#FB7185"/></svg>` },
    { id: 'mood-sob', label: 'Dramatic Cry', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-face" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FEF08A"/><stop offset="65%" stop-color="#FACC15"/><stop offset="100%" stop-color="#EAB308"/></radialGradient></defs><circle cx="32" cy="32" r="26" fill="url(#g-face)"/><rect x="17" y="30" width="9" height="24" rx="4" fill="#38BDF8" opacity="0.85"/><rect x="38" y="30" width="9" height="24" rx="4" fill="#38BDF8" opacity="0.85"/><path d="M16 28 L25 25 L16 22" fill="none" stroke="#78350F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 28 L39 25 L48 22" fill="none" stroke="#78350F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="32" cy="44" rx="8" ry="6" fill="#78350F"/></svg>` },
    { id: 'mood-nails', label: 'Slay Nails', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><path d="M16 44 C14 34, 18 22, 24 18 L28 32 L32 14 L36 32 L40 16 L43 33 L47 22 L48 44 C48 52, 40 56, 32 56 C24 56, 16 52, 16 44 Z" fill="#FDE68A" stroke="#D97706" stroke-width="1.5"/><ellipse cx="24" cy="17" rx="2.5" ry="4" fill="#EC4899"/><ellipse cx="32" cy="13" rx="2.5" ry="4" fill="#EC4899"/><ellipse cx="40" cy="15" rx="2.5" ry="4" fill="#EC4899"/><ellipse cx="47" cy="21" rx="2.5" ry="4" fill="#EC4899"/><path d="M10 14 L12 18 L16 20 L12 22 L10 26 L8 22 L4 20 L8 18 Z" fill="#F472B6"/></svg>` },
    { id: 'mood-kiss', label: 'Lipstick Kiss', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><path d="M10 32 C18 20, 26 22, 32 26 C38 22, 46 20, 54 32 C44 35, 36 33, 32 32 C28 33, 20 35, 10 32 Z" fill="#E11D48"/><path d="M12 34 C22 48, 42 48, 52 34 C42 36, 36 35, 32 34 C28 35, 22 36, 12 34 Z" fill="#BE123C"/><ellipse cx="26" cy="40" rx="5" ry="1.8" fill="#FDA4AF" opacity="0.7"/></svg>` },
    { id: 'mood-peace', label: 'Peace Sign', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><rect x="22" y="10" width="7" height="26" rx="3.5" transform="rotate(-12 22 10)" fill="#FDE047" stroke="#CA8A04" stroke-width="1.5"/><rect x="35" y="9" width="7" height="27" rx="3.5" transform="rotate(12 35 9)" fill="#FDE047" stroke="#CA8A04" stroke-width="1.5"/><rect x="18" y="30" width="28" height="24" rx="11" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5"/><path d="M22 38 H42" stroke="#CA8A04" stroke-width="2" stroke-linecap="round"/></svg>` }
  ],
  'Glow & Sparkles': [
    { id: 'gl-sparkles', label: 'Magic Sparkles', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs><path d="M28 6 C30 22, 34 26, 50 28 C34 30, 30 34, 28 50 C26 34, 22 30, 6 28 C22 26, 26 22, 28 6 Z" fill="url(#g-sp)"/><path d="M48 38 C49 45, 51 47, 58 48 C51 49, 49 51, 48 58 C47 51, 45 49, 38 48 C45 47, 47 45, 48 38 Z" fill="#38BDF8"/><path d="M14 42 C15 47, 17 49, 22 50 C17 51, 15 53, 14 58 C13 53, 11 51, 6 50 C11 49, 13 47, 14 42 Z" fill="#F472B6"/></svg>` },
    { id: 'gl-pinkheart', label: '3D Pink Heart', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><radialGradient id="g-ph" cx="35%" cy="28%" r="70%"><stop offset="0%" stop-color="#FFE4E6"/><stop offset="40%" stop-color="#FB7185"/><stop offset="100%" stop-color="#BE123C"/></radialGradient></defs><path d="M32 56 C10 40, 6 22, 18 14 C25 9, 30 14, 32 19 C34 14, 39 9, 46 14 C58 22, 54 40, 32 56 Z" fill="url(#g-ph)"/><ellipse cx="20" cy="21" rx="4.5" ry="2.5" transform="rotate(-35 20 21)" fill="#FFFFFF" opacity="0.8"/></svg>` },
    { id: 'gl-fire', label: 'Neon Flame', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-fr" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#DC2626"/><stop offset="55%" stop-color="#F97316"/><stop offset="100%" stop-color="#FDE047"/></linearGradient></defs><path d="M33 6 C35 18, 49 24, 49 39 C49 50, 41 58, 31 58 C20 58, 13 49, 14 38 C15 29, 21 24, 23 19 C23 24, 26 26, 28 24 C26 17, 29 10, 33 6 Z" fill="url(#g-fr)"/><path d="M31 32 C36 37, 39 42, 38 48 C37 53, 34 55, 30 55 C26 55, 23 51, 24 46 C25 41, 29 37, 31 32 Z" fill="#FEF9C3"/></svg>` },
    { id: 'gl-crown', label: 'Gold Crown', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><defs><linearGradient id="g-cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="100%" stop-color="#D97706"/></linearGradient></defs><path d="M10 46 L14 20 L26 32 L32 14 L38 32 L50 20 L54 46 Z" fill="url(#g-cr)" stroke="#B45309" stroke-width="1.5" stroke-linejoin="round"/><rect x="10" y="46" width="44" height="7" rx="3" fill="#B45309"/><circle cx="32" cy="36" r="3.5" fill="#E11D48"/><circle cx="20" cy="39" r="2.5" fill="#38BDF8"/><circle cx="44" cy="39" r="2.5" fill="#38BDF8"/></svg>` },
    { id: 'gl-bolt', label: 'Cyber Bolt', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><polygon points="36,4 14,36 30,36 26,60 50,26 34,26" fill="#FACC15" stroke="#EA580C" stroke-width="2" stroke-linejoin="round"/></svg>` },
    { id: 'gl-rainbow', label: 'Pastel Rainbow', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><path d="M10 46 A22 22 0 0 1 54 46" fill="none" stroke="#FB7185" stroke-width="5" stroke-linecap="round"/><path d="M15 46 A17 17 0 0 1 49 46" fill="none" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/><path d="M20 46 A12 12 0 0 1 44 46" fill="none" stroke="#34D399" stroke-width="5" stroke-linecap="round"/><path d="M25 46 A7 7 0 0 1 39 46" fill="none" stroke="#60A5FA" stroke-width="5" stroke-linecap="round"/><circle cx="12" cy="48" r="6" fill="#FFFFFF"/><circle cx="19" cy="49" r="5" fill="#FFFFFF"/><circle cx="52" cy="48" r="6" fill="#FFFFFF"/><circle cx="45" cy="49" r="5" fill="#FFFFFF"/></svg>` },
    { id: 'gl-gem', label: 'Diamond Gem', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><polygon points="20,12 44,12 56,26 32,54 8,26" fill="#38BDF8" stroke="#E0F2FE" stroke-width="2"/><polygon points="20,12 32,26 8,26" fill="#BAE6FD"/><polygon points="44,12 56,26 32,26" fill="#7DD3FC"/><polygon points="32,26 56,26 32,54" fill="#0284C7"/></svg>` },
    { id: 'gl-flower', label: 'Daisy Bloom', svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256"><circle cx="32" cy="14" r="9" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="48" cy="24" r="9" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="44" cy="44" r="9" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="20" cy="44" r="9" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="16" cy="24" r="9" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/><circle cx="32" cy="31" r="10" fill="#FACC15"/></svg>` }
  ]
};

const cute: [string, string, EmojiParts][] = [
  ['cute-kucing', 'Kucing Cinta', { shape: 'kucing', color: '#FFD08A', eyes: 'cinta', mouth: 'imut', accessory: 'none' }],
  ['cute-kelinci', 'Kelinci Pita', { shape: 'kelinci', color: '#FFC7DA', eyes: 'berbinar', mouth: 'senyum', accessory: 'pita' }],
  ['cute-beruang', 'Beruang Kedip', { shape: 'beruang', color: '#D9A06B', eyes: 'kedip', mouth: 'melet', accessory: 'none' }],
  ['cute-raja', 'Si Raja', { shape: 'bulat', color: '#FFE066', eyes: 'ceria', mouth: 'tawa', accessory: 'mahkota' }],
  ['cute-cool', 'Hati Keren', { shape: 'hati', color: '#FF7A9C', eyes: 'titik', mouth: 'senyum', accessory: 'kacamata' }],
  ['cute-bintang', 'Bintang Pesta', { shape: 'bintang', color: '#FFD93D', eyes: 'ceria', mouth: 'imut', accessory: 'pesta' }],
  ['cute-nangis', 'Terharu', { shape: 'bulat', color: '#B9E6FF', eyes: 'nangis', mouth: 'malu', accessory: 'bunga' }],
  ['cute-bride', 'Pengantin Imut', { shape: 'kucing', color: '#FFF0D9', eyes: 'ceria', mouth: 'cium', accessory: 'veil' }]
];

const svg = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${inner}</svg>`;

MODERN_STICKERS['Emot Lucu'] = cute.map(([id, label, parts]) => ({ id, label, svg: buildEmojiSvg(parts) }));
MODERN_STICKERS['Nikahan'] = [
  { id: 'wd-rings', label: 'Cincin Nikah', svg: svg('<circle cx="24" cy="38" r="17" fill="none" stroke="#D4A63A" stroke-width="6"/><circle cx="42" cy="38" r="17" fill="none" stroke="#F0C75E" stroke-width="6"/><polygon points="24,8 32,8 36,15 28,24 20,15" fill="#BAE6FD" stroke="#0EA5E9" stroke-width="1.5"/>') },
  { id: 'wd-bouquet', label: 'Buket Bunga', svg: svg('<path d="M20 34 L32 62 L44 34Z" fill="#F4D6B0"/><circle cx="20" cy="24" r="12" fill="#F4A6B5"/><circle cx="44" cy="24" r="12" fill="#F4A6B5"/><circle cx="32" cy="14" r="12" fill="#FFFFFF" stroke="#E8B4BE" stroke-width="2"/><circle cx="32" cy="31" r="12" fill="#E8788F"/><circle cx="20" cy="24" r="3" fill="#F6C453"/><circle cx="44" cy="24" r="3" fill="#F6C453"/><circle cx="32" cy="14" r="3" fill="#F6C453"/><rect x="26" y="44" width="12" height="5" rx="2" fill="#B8566B"/>') },
  { id: 'wd-justmarried', label: 'Just Married', svg: svg('<rect x="2" y="18" width="60" height="28" rx="14" fill="#FFFFFF" stroke="#D4838F" stroke-width="3"/><text x="32" y="31" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-weight="700" fill="#7A3B48">JUST</text><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="700" fill="#D4838F">MARRIED</text>') },
  { id: 'wd-sah', label: 'SAH!', svg: svg('<circle cx="32" cy="32" r="28" fill="#2F4A3A" stroke="#E3C58D" stroke-width="4"/><text x="32" y="40" text-anchor="middle" font-family="Georgia,serif" font-size="21" font-weight="700" fill="#FBF5E9">SAH!</text>') },
  { id: 'wd-cake', label: 'Kue Pengantin', svg: svg('<rect x="10" y="42" width="44" height="16" rx="3" fill="#FFF1F2" stroke="#D4838F" stroke-width="2"/><rect x="17" y="28" width="30" height="14" rx="3" fill="#FFE4E6" stroke="#D4838F" stroke-width="2"/><rect x="24" y="17" width="16" height="11" rx="3" fill="#FFF1F2" stroke="#D4838F" stroke-width="2"/><path d="M32 17 C24 12 27 4 32 9 C37 4 40 12 32 17Z" fill="#E11D48"/>') }
];

const ALL_STICKERS = new Map<string, StickerDef>(
  Object.values(MODERN_STICKERS).flat().map(s => [s.id, s])
);

export const getStickerDefinition = (id: string): StickerDef | undefined => ALL_STICKERS.get(id);

/** Daftarkan stiker buatan pengguna (emot racikan / gambar upload). */
export const registerSticker = (def: StickerDef): void => {
  ALL_STICKERS.set(def.id, def);
};
