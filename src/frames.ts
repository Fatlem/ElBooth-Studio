// Frame dekoratif: Lucu, Modern, dan Nikahan. Semuanya digambar di canvas agar tajam saat diunduh.
import { state } from './state';
import type { Layout, ThemeColors } from './types';

type Ctx = CanvasRenderingContext2D;

export interface DecorArgs {
  w: number;
  h: number;
  layout: Layout;
  footerTop: number;
  extraTop: number;
  colors: ThemeColors;
}

export interface DecorFrame {
  id: string;
  name: string;
  group: 'Lucu' | 'Modern' | 'Nikahan';
  extraTop: number;
  extraBottom: number;
  radius: number;
  colors: ThemeColors;
  photoBorder: { color: string; width: number };
  background?: (ctx: Ctx, a: DecorArgs) => void;
  header: (ctx: Ctx, a: DecorArgs) => void;
  footer: (ctx: Ctx, a: DecorArgs) => void;
}

const SANS = '"Plus Jakarta Sans", sans-serif';
const SCRIPT = '"Caveat", cursive';
const SERIF = '"Playfair Display", serif';
const MONO = '"Space Mono", monospace';
const DEFAULT_CAPTION = 'ElBooth Memories ✨';

function text(ctx: Ctx, value: string, x: number, y: number, font: string, color: string, maxWidth?: number): void {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y, maxWidth);
  ctx.restore();
}

const captionFamily = (): string =>
  state.captionFont === 'handwriting' ? SCRIPT : state.captionFont === 'serif' ? SERIF : SANS;

const dateLabel = (): string => {
  const date = state.eventDate ? new Date(`${state.eventDate}T00:00:00`) : new Date();
  return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
};

function dot(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function oval(ctx: Ctx, x: number, y: number, rx: number, ry: number, angle: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  ctx.fill();
}

function heart(ctx: Ctx, x: number, y: number, size: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.bezierCurveTo(-13, -1, -10, -13, 0, -6);
  ctx.bezierCurveTo(10, -13, 13, -1, 0, 9);
  ctx.fill();
  ctx.restore();
}

function sparkle(ctx: Ctx, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function flower(ctx: Ctx, x: number, y: number, r: number, petal: string, center: string): void {
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    dot(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.72, petal);
  }
  dot(ctx, x, y, r * 0.55, center);
}

/** Rangkaian daun + bunga di sudut; sx/sy = arah cermin. */
function bouquet(ctx: Ctx, x: number, y: number, sx: number, sy: number, petal: string, leaf: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  const leaves: [number, number, number][] = [
    [62, 14, 0.15], [96, 24, 0.45], [128, 18, 0.1], [14, 62, 1.45], [24, 96, 1.15], [18, 126, 1.5], [54, 50, 0.8]
  ];
  leaves.forEach(([lx, ly, a]) => oval(ctx, lx, ly, 24, 9, a, leaf));
  flower(ctx, 34, 34, 20, petal, '#F6C453');
  flower(ctx, 84, 16, 11, petal, '#F6C453');
  flower(ctx, 16, 84, 11, petal, '#F6C453');
  ctx.restore();
}

const corners = (ctx: Ctx, w: number, h: number, petal: string, leaf: string): void => {
  bouquet(ctx, 0, 0, 1, 1, petal, leaf);
  bouquet(ctx, w, h, -1, -1, petal, leaf);
};

/** Footer standar: judul besar + baris kecil (tanggal/handle). */
function simpleFooter(ctx: Ctx, a: DecorArgs, title: string, family: string, color: string, subColor: string): void {
  const mid = a.footerTop + a.layout.footerHeight * 0.42;
  const size = family === SCRIPT ? 52 : 34;
  text(ctx, title, a.w / 2, mid - 8, `700 ${size}px ${family}`, color, a.w - 80);
  if (state.showTimestamp) {
    text(ctx, `${state.handleText}  •  ${dateLabel()}`, a.w / 2, mid + 40, `700 15px ${MONO}`, subColor, a.w - 80);
  }
}

const couple = (): string =>
  !state.caption || state.caption === DEFAULT_CAPTION ? 'Romeo & Juliet' : state.caption;

function weddingFooter(ctx: Ctx, a: DecorArgs, color: string, sub: string, accent: string): void {
  const top = a.footerTop;
  text(ctx, couple(), a.w / 2, top + 52, `700 58px ${SCRIPT}`, color, a.w - 90);
  heart(ctx, a.w / 2, top + 100, 18, accent);
  ctx.fillStyle = accent;
  ctx.fillRect(a.w / 2 - 110, top + 99, 86, 2);
  ctx.fillRect(a.w / 2 + 24, top + 99, 86, 2);
  if (state.showTimestamp) {
    text(ctx, dateLabel().toUpperCase(), a.w / 2, top + 132, `600 19px ${SERIF}`, sub, a.w - 90);
    text(ctx, state.handleText, a.w / 2, top + 164, `500 15px ${SANS}`, sub, a.w - 90);
  }
}

function goldBorder(ctx: Ctx, w: number, h: number, color: string): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.lineWidth = 1;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  [[22, 22], [w - 22, 22], [22, h - 22], [w - 22, h - 22]].forEach(([x, y]) => sparkle(ctx, x!, y!, 18, color));
}

export const DECOR_FRAMES: DecorFrame[] = [
  // ---------------- LUCU ----------------
  {
    id: 'kawaii-cat', name: 'Kucing Kawaii', group: 'Lucu', extraTop: 130, extraBottom: 40, radius: 28,
    colors: { bg: '#FFE3EC', text: '#5A2A3B', accent: '#FF7DA0' },
    photoBorder: { color: '#FFFFFF', width: 8 },
    header(ctx, a) {
      const cx = a.w / 2;
      [-1, 1].forEach(s => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx + s * 22, 40);
        ctx.lineTo(cx + s * 70, 12);
        ctx.lineTo(cx + s * 68, 76);
        ctx.fill();
        ctx.fillStyle = '#FFB3C6';
        ctx.beginPath();
        ctx.moveTo(cx + s * 38, 40);
        ctx.lineTo(cx + s * 62, 26);
        ctx.lineTo(cx + s * 61, 58);
        ctx.fill();
      });
      oval(ctx, cx, 88, 76, 56, 0, '#FFFFFF');
      dot(ctx, cx - 28, 82, 7, '#3B1F2B');
      dot(ctx, cx + 28, 82, 7, '#3B1F2B');
      oval(ctx, cx - 46, 100, 11, 7, 0, '#FFB3C6');
      oval(ctx, cx + 46, 100, 11, 7, 0, '#FFB3C6');
      text(ctx, 'ω', cx, 98, `700 30px ${SANS}`, '#3B1F2B');
    },
    footer(ctx, a) {
      simpleFooter(ctx, a, state.caption || 'Meow Time', captionFamily(), a.colors.text, '#B0587A');
      [60, a.w - 60].forEach(x => {
        const y = a.footerTop + a.layout.footerHeight - 30;
        oval(ctx, x, y, 17, 14, 0, '#FF7DA0');
        [[-19, -16], [-6, -24], [8, -24], [21, -16]].forEach(([dx, dy]) => dot(ctx, x + dx!, y + dy!, 6.5, '#FF7DA0'));
      });
    }
  },
  {
    id: 'strawberry', name: 'Stroberi Manis', group: 'Lucu', extraTop: 100, extraBottom: 40, radius: 30,
    colors: { bg: '#FFF4E6', text: '#9B1C31', accent: '#E63950' },
    photoBorder: { color: '#E63950', width: 6 },
    background(ctx, a) {
      ctx.fillStyle = 'rgba(230,57,80,0.10)';
      for (let x = 0; x < a.w; x += 56) ctx.fillRect(x, 0, 28, a.h);
      for (let y = 0; y < a.h; y += 56) ctx.fillRect(0, y, a.w, 28);
    },
    header(ctx, a) {
      text(ctx, 'sweet moments', a.w / 2, 60, `700 56px ${SCRIPT}`, a.colors.text);
      [55, a.w - 55].forEach(x => {
        ctx.fillStyle = '#E63950';
        ctx.beginPath();
        ctx.moveTo(x, 94);
        ctx.bezierCurveTo(x - 44, 64, x - 30, 28, x, 42);
        ctx.bezierCurveTo(x + 30, 28, x + 44, 64, x, 94);
        ctx.fill();
        [[-13, 56], [11, 54], [0, 70], [-8, 78], [13, 71]].forEach(([dx, y]) => oval(ctx, x + dx!, y!, 2, 3.5, 0, '#FFE08A'));
        [-0.6, 0, 0.6].forEach(r => oval(ctx, x + r * 18, 38, 6, 14, r * 2, '#3E9B4F'));
      });
    },
    footer(ctx, a) {
      simpleFooter(ctx, a, state.caption || 'So Sweet', captionFamily(), a.colors.text, a.colors.accent);
    }
  },
  {
    id: 'dreamy-cloud', name: 'Awan Mimpi', group: 'Lucu', extraTop: 100, extraBottom: 50, radius: 34,
    colors: { bg: '#BFE3FF', text: '#27406B', accent: '#FFD93D' },
    photoBorder: { color: '#FFFFFF', width: 10 },
    background(ctx, a) {
      const g = ctx.createLinearGradient(0, 0, 0, a.h);
      g.addColorStop(0, '#A8D8FF');
      g.addColorStop(1, '#F6D5F7');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, a.w, a.h);
      for (let i = 0; i < 46; i++) sparkle(ctx, (i * 137) % a.w, (i * 211) % a.h, 6 + (i % 3) * 4, '#FFFFFF');
    },
    header(ctx, a) {
      [a.w * 0.14, a.w * 0.86].forEach(x => {
        [[-28, 64, 22], [0, 50, 30], [30, 64, 22], [0, 70, 24]].forEach(([dx, y, r]) => dot(ctx, x + dx!, y!, r!, '#FFFFFF'));
      });
      text(ctx, '☁ dream day ☁', a.w / 2, 60, `700 42px ${SCRIPT}`, a.colors.text, a.w * 0.5);
    },
    footer(ctx, a) {
      simpleFooter(ctx, a, state.caption || 'Dreamy', captionFamily(), a.colors.text, '#4D6797');
    }
  },

  // ---------------- MODERN ----------------
  {
    id: 'minimal', name: 'Minimalis', group: 'Modern', extraTop: 64, extraBottom: 20, radius: 0,
    colors: { bg: '#FFFFFF', text: '#111111', accent: '#111111' },
    photoBorder: { color: '#111111', width: 1.5 },
    header(ctx, a) {
      ctx.fillStyle = '#111111';
      ctx.fillRect(a.layout.padding, 34, 46, 4);
      ctx.fillRect(a.w - a.layout.padding - 46, 34, 46, 4);
      text(ctx, 'E L B O O T H', a.w / 2, 36, `700 18px ${SANS}`, '#111111');
    },
    footer(ctx, a) {
      simpleFooter(ctx, a, (state.caption || 'untitled').toLowerCase(), captionFamily(), '#111111', '#777777');
    }
  },
  {
    id: 'film', name: 'Film Analog', group: 'Modern', extraTop: 40, extraBottom: 20, radius: 6,
    colors: { bg: '#121212', text: '#F4E9CD', accent: '#F2A93B' },
    photoBorder: { color: '#2C2C2C', width: 3 },
    header(ctx, a) {
      for (let y = 14; y < a.h - 20; y += 44) {
        ctx.fillStyle = '#F4E9CD';
        ctx.fillRect(9, y, 16, 24);
        ctx.fillRect(a.w - 25, y, 16, 24);
      }
      text(ctx, '▶ ELBOOTH 400   36A', a.w / 2, 24, `700 15px ${MONO}`, a.colors.accent);
    },
    footer(ctx, a) {
      simpleFooter(ctx, a, state.caption || 'Roll #01', captionFamily(), a.colors.text, a.colors.accent);
    }
  },
  {
    id: 'magazine', name: 'Cover Majalah', group: 'Modern', extraTop: 150, extraBottom: 40, radius: 4,
    colors: { bg: '#E9222F', text: '#FFFFFF', accent: '#FFE14D' },
    photoBorder: { color: '#FFFFFF', width: 4 },
    header(ctx, a) {
      text(ctx, 'ICONIC', a.w / 2, 70, `700 108px ${SERIF}`, '#FFFFFF', a.w - 56);
      text(ctx, `SPECIAL EDITION  •  ${new Date().getFullYear()}`, a.w / 2, 130, `700 18px ${SANS}`, a.colors.accent);
    },
    footer(ctx, a) {
      const top = a.footerTop;
      text(ctx, (state.caption || 'THE STAR').toUpperCase(), a.w / 2, top + 60, `700 40px ${captionFamily()}`, '#FFFFFF', a.w - 60);
      text(ctx, `STARRING ${state.handleText.toUpperCase()}`, a.w / 2, top + 108, `700 17px ${SANS}`, a.colors.accent, a.w - 60);
      if (state.showTimestamp) text(ctx, dateLabel(), a.w / 2, top + 142, `500 15px ${MONO}`, '#FFFFFF');
    }
  },
  {
    id: 'aurora', name: 'Aurora Gradient', group: 'Modern', extraTop: 72, extraBottom: 20, radius: 24,
    colors: { bg: '#1B1446', text: '#FFFFFF', accent: '#7CF7D4' },
    photoBorder: { color: 'rgba(255,255,255,0.75)', width: 4 },
    background(ctx, a) {
      const g = ctx.createLinearGradient(0, 0, a.w, a.h);
      g.addColorStop(0, '#2B1A75');
      g.addColorStop(0.45, '#8B3FD1');
      g.addColorStop(0.75, '#F1659A');
      g.addColorStop(1, '#FFB36B');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, a.w, a.h);
    },
    header(ctx, a) {
      text(ctx, '✦  VIBE CHECK  ✦', a.w / 2, 42, `700 24px ${SANS}`, '#FFFFFF');
    },
    footer(ctx, a) {
      simpleFooter(ctx, a, state.caption || 'Good Vibes', captionFamily(), '#FFFFFF', '#FFFFFF');
    }
  },

  // ---------------- NIKAHAN ----------------
  {
    id: 'wedding-floral', name: 'Bunga Blush', group: 'Nikahan', extraTop: 150, extraBottom: 80, radius: 18,
    colors: { bg: '#FFF7F5', text: '#7A3B48', accent: '#D4838F' },
    photoBorder: { color: '#EBC3C8', width: 4 },
    header(ctx, a) {
      corners(ctx, a.w, a.h, '#F2AEB9', '#A9BFA0');
      text(ctx, 'THE WEDDING OF', a.w / 2, 100, `600 22px ${SERIF}`, a.colors.text, a.w - 200);
    },
    footer(ctx, a) {
      weddingFooter(ctx, a, a.colors.text, '#9C6570', a.colors.accent);
    }
  },
  {
    id: 'wedding-gold', name: 'Emas Elegan', group: 'Nikahan', extraTop: 130, extraBottom: 80, radius: 4,
    colors: { bg: '#FBF7EC', text: '#5C4A1E', accent: '#B8943F' },
    photoBorder: { color: '#B8943F', width: 3 },
    header(ctx, a) {
      goldBorder(ctx, a.w, a.h, a.colors.accent);
      text(ctx, 'Happy Wedding', a.w / 2, 82, `700 54px ${SCRIPT}`, a.colors.accent, a.w - 100);
    },
    footer(ctx, a) {
      weddingFooter(ctx, a, a.colors.text, '#7D6A3A', a.colors.accent);
    }
  },
  {
    id: 'wedding-rustic', name: 'Rustic Daun', group: 'Nikahan', extraTop: 140, extraBottom: 80, radius: 60,
    colors: { bg: '#2F4A3A', text: '#FBF5E9', accent: '#E3C58D' },
    photoBorder: { color: '#E3C58D', width: 4 },
    header(ctx, a) {
      corners(ctx, a.w, a.h, '#FBF5E9', '#7FA37F');
      text(ctx, 'TOGETHER FOREVER', a.w / 2, 94, `600 22px ${SERIF}`, a.colors.accent, a.w - 200);
    },
    footer(ctx, a) {
      weddingFooter(ctx, a, a.colors.text, '#E9DFC8', a.colors.accent);
    }
  }
];

export const getDecorFrame = (id: string): DecorFrame | undefined => DECOR_FRAMES.find(f => f.id === id);
