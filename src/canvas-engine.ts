import { FRAME_COLORS } from './config';
import { getDecorFrame, type DecorArgs } from './frames';
import { drawContain, drawFilteredPhoto, get2d, whiteSilhouette } from './filters';
import { getLoadedSticker } from './stickers-image';
import { getCurrentFilterString, getCurrentLayout, state, STICKER_BASE, stripDisplayWidth, TEXT_BASE } from './state';
import type { Layout, ThemeColors } from './types';

type Palette = Required<ThemeColors>;

/* ==========================================================================
   ELBOOTH STUDIO — CANVAS COMPOSITION & VECTOR UI ENGINE
   Menangani rendering strip foto, tema media sosial, barcode, pola, & export HD
   ========================================================================== */

export function composeStripToCanvas(canvas: HTMLCanvasElement, includeStickers = false): void {
  const layout = getCurrentLayout();
  const colorObj = FRAME_COLORS.find(c => c.id === state.frameColorId) ?? FRAME_COLORS[0]!;
  const themeId = state.frameThemeId || 'classic';
  const isSocial = ['instagram', 'twitter', 'youtube', 'tiktok'].includes(themeId);

  const decor = getDecorFrame(themeId);

  const baseColors: ThemeColors = decor ? decor.colors : isSocial
    ? (state.frameThemeDark
        ? { bg: '#0A0A0A', text: '#F5F5F5', subText: '#A3A3A3', border: '#262626', accent: '#3897F0', card: '#171717' }
        : { bg: '#FFFFFF', text: '#111827', subText: '#6B7280', border: '#E5E7EB', accent: '#3897F0', card: '#F3F4F6' })
    : colorObj;
  const effectiveColors: Palette = { subText: baseColors.text, border: baseColors.accent, card: baseColors.bg, ...baseColors };

  let extraTop = 0;
  let extraBottom = 0;
  let extraRight = 0;

  if (themeId === 'instagram') {
    extraTop = 82;
    extraBottom = 94;
  } else if (themeId === 'twitter') {
    extraTop = 152;
    extraBottom = 46;
  } else if (themeId === 'youtube') {
    extraTop = 76;
    extraBottom = 96;
  } else if (themeId === 'tiktok') {
    extraTop = 76;
    extraBottom = 92;
    extraRight = 76;
  } else if (themeId === 'barcode') {
    extraTop = 95;
    extraBottom = 110;
  } else if (themeId === 'pop-y2k') {
    extraTop = 76;
    extraBottom = 54;
  }

  if (decor) {
    extraTop = decor.extraTop;
    extraBottom = decor.extraBottom;
  }

  const totalHeight = layout.height + extraTop + extraBottom;

  canvas.width = layout.width;
  canvas.height = totalHeight;
  const ctx = get2d(canvas);

  // 1. Background Frame Warna Dasar
  ctx.fillStyle = effectiveColors.bg;
  ctx.fillRect(0, 0, layout.width, totalHeight);

  // 2. Gambar Pola / Tekstur Bingkai (hanya untuk tema non-sosmed)
  const decorArgs: DecorArgs = {
    w: layout.width, h: totalHeight, layout, extraTop, colors: effectiveColors,
    footerTop: layout.height - layout.footerHeight + extraTop
  };
  if (decor) {
    ctx.save();
    decor.background?.(ctx, decorArgs);
    ctx.restore();
  } else if (!isSocial) {
    drawFramePattern(ctx, layout.width, totalHeight, state.framePatternId, colorObj.accent);
  }

  // 2B. Dekorasi Tema Frame Spesial
  if (decor) {
    // header frame dekoratif digambar setelah foto supaya hiasan berada di atas
  } else if (themeId !== 'classic') {
    drawThemeHeaderAndDecor(ctx, layout, totalHeight, extraTop, extraRight, themeId, effectiveColors);
  }

  // 3. Gambar Setiap Slot Foto
  const effectiveLayoutW = layout.width - extraRight;
  const rects = layout.getRects(effectiveLayoutW, layout.height, layout.padding, layout.gap, layout.footerHeight);
  rects.forEach((origR, idx) => {
    const r = { x: origR.x, y: origR.y + extraTop, w: origR.w, h: origR.h };
    const cornerRadius = decor ? Math.min(decor.radius, r.w / 2, r.h / 2) : themeId === 'pop-y2k' ? 22 : (themeId === 'twitter' ? 18 : (themeId === 'instagram' || themeId === 'youtube' ? 2 : 8));

    ctx.save();
    roundRectPath(ctx, r.x, r.y, r.w, r.h, cornerRadius);
    ctx.clip();

    const photo = state.photos[idx];
    if (photo) {
      drawFilteredPhoto(ctx, photo, r.x, r.y, r.w, r.h, getCurrentFilterString());
    } else {
      ctx.fillStyle = isSocial ? effectiveColors.card : 'rgba(0,0,0,0.06)';
      ctx.fillRect(r.x, r.y, r.w, r.h);

      ctx.fillStyle = isSocial ? effectiveColors.subText : colorObj.text;
      ctx.globalAlpha = 0.42;
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Slot #${idx + 1}`, r.x + r.w / 2, r.y + r.h / 2);
      ctx.globalAlpha = 1;
    }

    // Kontrol Player YouTube di slot terakhir
    if (themeId === 'youtube' && idx === rects.length - 1) {
      const grad = ctx.createLinearGradient(0, r.y + r.h - 60, 0, r.y + r.h);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(r.x, r.y + r.h - 60, r.w, 60);

      const progY = r.y + r.h - 38;
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(r.x + 12, progY, r.w - 24, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(r.x + 12, progY, (r.w - 24) * 0.56, 4);
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(r.x + 12, progY, (r.w - 24) * 0.34, 4);

      ctx.beginPath();
      ctx.arc(r.x + 12 + (r.w - 24) * 0.34, progY + 2, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      const ctrlY = progY + 21;
      ctx.beginPath();
      ctx.moveTo(r.x + 16, ctrlY - 6);
      ctx.lineTo(r.x + 26, ctrlY);
      ctx.lineTo(r.x + 16, ctrlY + 6);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(r.x + 34, ctrlY - 5);
      ctx.lineTo(r.x + 41, ctrlY);
      ctx.lineTo(r.x + 34, ctrlY + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(r.x + 42, ctrlY - 5, 2, 10);

      ctx.beginPath();
      ctx.moveTo(r.x + 54, ctrlY - 3);
      ctx.lineTo(r.x + 58, ctrlY - 3);
      ctx.lineTo(r.x + 63, ctrlY - 7);
      ctx.lineTo(r.x + 63, ctrlY + 7);
      ctx.lineTo(r.x + 58, ctrlY + 3);
      ctx.lineTo(r.x + 54, ctrlY + 3);
      ctx.closePath();
      ctx.fill();

      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('3:35 / 1:17:35', r.x + 72, ctrlY);

      const rx = r.x + r.w - 14;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(rx - 14, ctrlY - 5, 12, 10);
      roundRectPath(ctx, rx - 46, ctrlY - 6, 22, 12, 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CC', rx - 35, ctrlY + 0.5);
    }

    ctx.restore();

    // Border pada tiap kotak foto
    ctx.save();
    roundRectPath(ctx, r.x, r.y, r.w, r.h, cornerRadius);
    if (decor) {
      ctx.strokeStyle = decor.photoBorder.color;
      ctx.lineWidth = decor.photoBorder.width;
    } else if (themeId === 'pop-y2k') {
      ctx.strokeStyle = colorObj.text;
      ctx.lineWidth = 5;
    } else if (isSocial) {
      ctx.strokeStyle = effectiveColors.border;
      ctx.lineWidth = 1.5;
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.08)';
      ctx.lineWidth = 2;
    }
    ctx.stroke();
    ctx.restore();
  });

  // 4. Gambar Footer Typography & UI Bawah sesuai Tema
  if (decor) {
    ctx.save();
    decor.header(ctx, decorArgs);
    decor.footer(ctx, decorArgs);
    ctx.restore();
  } else {
    drawFooterTypography(ctx, layout, effectiveColors, extraTop, themeId);
  }

  // 5. Render Stiker Modern saat Export PNG HD
  if (includeStickers && state.stickers.length > 0) {
    const ratio = layout.width / stripDisplayWidth(layout);
    const size = STICKER_BASE * ratio;
    const off = 2.5 * ratio;

    state.stickers.forEach(stk => {
      ctx.save();
      ctx.translate((stk.xPct / 100) * layout.width, (stk.yPct / 100) * totalHeight);
      ctx.rotate((stk.rotation * Math.PI) / 180);
      ctx.scale(stk.scale, stk.scale);

      if (stk.stickerId) {
        const img = getLoadedSticker(stk.stickerId);
        if (img) {
          if (state.stickerOutline) {
            const white = whiteSilhouette(img, Math.ceil(size * stk.scale));
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.25)';
            ctx.shadowBlur = 6 * ratio;
            ctx.shadowOffsetY = 4 * ratio;
            ctx.drawImage(white, -size / 2, -size / 2, size, size);
            ctx.restore();
            for (let a = 0; a < 16; a++) {
              const ang = (a * Math.PI) / 8;
              ctx.drawImage(white, -size / 2 + Math.cos(ang) * off, -size / 2 + Math.sin(ang) * off, size, size);
            }
          }
          drawContain(ctx, img, -size / 2, -size / 2, size, size);
        }
      } else {
        const text = stk.text || '✨';
        ctx.font = `700 ${TEXT_BASE * ratio}px "Plus Jakarta Sans", "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (state.stickerOutline) {
          ctx.lineJoin = 'round';
          ctx.lineWidth = 6 * ratio;
          ctx.strokeStyle = '#FFFFFF';
          ctx.shadowColor = 'rgba(0,0,0,0.22)';
          ctx.shadowBlur = 8 * ratio;
          ctx.shadowOffsetY = 4 * ratio;
          ctx.strokeText(text, 0, 0);
          ctx.shadowColor = 'transparent';
        }
        ctx.fillStyle = '#111827';
        ctx.fillText(text, 0, 0);
      }

      ctx.restore();
    });
  }
}

function drawFramePattern(ctx: CanvasRenderingContext2D, w: number, h: number, patternId: string, accentColor: string): void {
  if (!patternId || patternId === 'solid') return;
  ctx.save();
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.22;

  if (patternId === 'polkadot') {
    const step = 44;
    for (let y = 20; y < h; y += step) {
      for (let x = 20; x < w; x += step) {
        const offsetX = (Math.floor(y / step) % 2) * (step / 2);
        ctx.beginPath();
        ctx.arc(x + offsetX, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (patternId === 'checkered') {
    const size = 36;
    ctx.globalAlpha = 0.14;
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        if (((x / size) + (y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (patternId === 'stars') {
    const step = 68;
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let y = 30; y < h; y += step) {
      for (let x = 30; x < w; x += step) {
        const offsetX = (Math.floor(y / step) % 2) * (step / 2);
        ctx.fillText('✦', x + offsetX, y);
      }
    }
  } else if (patternId === 'hearts') {
    const step = 68;
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let y = 32; y < h; y += step) {
      for (let x = 32; x < w; x += step) {
        const offsetX = (Math.floor(y / step) % 2) * (step / 2);
        ctx.fillText('♥', x + offsetX, y);
      }
    }
  } else if (patternId === 'stripes') {
    ctx.lineWidth = 8;
    ctx.globalAlpha = 0.16;
    const step = 32;
    for (let i = -h; i < w + h; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
  } else if (patternId === 'confetti') {
    const colors = ['#FF6B6B', '#FFD166', '#06D6A0', '#118AB2', '#A78BFA'];
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 85; i++) {
      const cx = (i * 97) % w;
      const cy = (i * 151) % h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * 37 * Math.PI) / 180);
      ctx.fillStyle = colors[i % colors.length]!;
      ctx.fillRect(-7, -3, 14, 6);
      ctx.restore();
    }
  } else if (patternId === 'y2k') {
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.25;
    const step = 90;
    for (let y = 45; y < h; y += step) {
      for (let x = 45; x < w; x += step) {
        ctx.beginPath();
        ctx.ellipse(x, y, 24, 9, Math.PI / 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x, y, 24, 9, -Math.PI / 6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}

function drawUserAvatarIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, bgColor: string, iconColor: string): void {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = iconColor;
  ctx.beginPath();
  ctx.arc(cx, cy - radius * 0.16, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy + radius * 0.85, radius * 0.65, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawVerifiedCheckmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 9): void {
  ctx.save();
  ctx.fillStyle = '#1D9BF0';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
  ctx.lineTo(cx - r * 0.1, cy + r * 0.35);
  ctx.lineTo(cx + r * 0.45, cy - r * 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawVectorHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string | null, stroke: string | null = null): void {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-12, -2, -12, -12, -5, -12);
  ctx.bezierCurveTo(-2, -12, 0, -9, 0, -7);
  ctx.bezierCurveTo(0, -9, 2, -12, 5, -12);
  ctx.bezierCurveTo(12, -12, 12, -2, 0, 8);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawVectorComment(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, stroke: string | null, fill: string | null = null): void {
  ctx.save();
  ctx.translate(cx, cy);
  const r = size * 0.46;
  ctx.beginPath();
  ctx.arc(0, -1, r, 0.78 * Math.PI, 2.65 * Math.PI);
  ctx.lineTo(-r * 0.95, r * 0.95);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawVectorBookmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, stroke: string | null, fill: string | null = null): void {
  ctx.save();
  ctx.translate(cx, cy);
  const w = size * 0.36;
  const h = size * 0.46;
  ctx.beginPath();
  ctx.moveTo(-w, -h);
  ctx.lineTo(w, -h);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h * 0.35);
  ctx.lineTo(-w, h);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

function drawVectorShareArrow(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string): void {
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 24;
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(2, -9);
  ctx.lineTo(12, 0);
  ctx.lineTo(2, 9);
  ctx.lineTo(2, 4);
  ctx.quadraticCurveTo(-7, 4, -11, 10);
  ctx.quadraticCurveTo(-10, -3, 2, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawThemeHeaderAndDecor(ctx: CanvasRenderingContext2D, layout: Layout, totalH: number, extraTop: number, extraRight: number, themeId: string, colors: Palette): void {
  const w = layout.width;
  const handle = state.handleText || '@elbooth.id';
  const cleanName = handle.replace(/^@/, '') || 'User Name';
  const pad = layout.padding;
  ctx.save();

  if (themeId === 'instagram') {
    const cy = 54;
    drawUserAvatarIcon(ctx, pad + 21, cy, 21, '#D1D5DB', '#9CA3AF');

    ctx.fillStyle = colors.text;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanName, pad + 54, cy);

    ctx.fillStyle = colors.text;
    [-13, 0, 13].forEach(dx => {
      ctx.beginPath();
      ctx.arc(w - pad - 14 + dx, cy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (themeId === 'twitter') {
    const cy = 54;
    drawUserAvatarIcon(ctx, pad + 22, cy, 22, '#9CA3AF', '#FFFFFF');

    ctx.fillStyle = colors.text;
    ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(cleanName, pad + 54, cy - 8);
    const nameW = ctx.measureText(cleanName).width;
    drawVerifiedCheckmark(ctx, pad + 54 + nameW + 14, cy - 8, 9);

    ctx.fillStyle = colors.subText;
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(handle.startsWith('@') ? handle : `@${cleanName.toLowerCase()}`, pad + 54, cy + 12);

    ctx.save();
    ctx.translate(w - pad - 16, cy);
    ctx.fillStyle = '#1DA1F2';
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.quadraticCurveTo(8, -6, 5, -10);
    ctx.quadraticCurveTo(-2, -13, -5, -4);
    ctx.quadraticCurveTo(-11, -5, -15, -10);
    ctx.quadraticCurveTo(-16, -3, -11, 0);
    ctx.quadraticCurveTo(-14, 0, -16, -1);
    ctx.quadraticCurveTo(-15, 5, -9, 7);
    ctx.quadraticCurveTo(-12, 8, -16, 8);
    ctx.quadraticCurveTo(-8, 13, 2, 11);
    ctx.quadraticCurveTo(11, 8, 12, -4);
    ctx.quadraticCurveTo(15, -6, 16, -9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = colors.text;
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const tweetText = state.caption || 'Capturing aesthetic moments at ElBooth Studio ✨ #photobooth';
    wrapCanvasText(ctx, tweetText, pad, 94, w - pad * 2, 26, 2);
  } else if (themeId === 'youtube') {
    const barH = 56;
    ctx.fillStyle = state.frameThemeDark ? '#181818' : '#F9FAFB';
    ctx.fillRect(0, 0, w, barH);
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(w, barH);
    ctx.stroke();

    const cy = barH / 2;
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 2;
    [-5, 0, 5].forEach(dy => {
      ctx.beginPath();
      ctx.moveTo(pad, cy + dy);
      ctx.lineTo(pad + 16, cy + dy);
      ctx.stroke();
    });

    const ytX = pad + 28;
    roundRectPath(ctx, ytX, cy - 11, 32, 22, 6);
    ctx.fillStyle = '#FF0000';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(ytX + 13, cy - 5);
    ctx.lineTo(ytX + 22, cy);
    ctx.lineTo(ytX + 13, cy + 5);
    ctx.closePath();
    ctx.fill();

    const searchX = ytX + 46;
    const searchW = Math.max(120, w - searchX - pad - 108);
    roundRectPath(ctx, searchX, cy - 14, searchW, 28, 4);
    ctx.fillStyle = state.frameThemeDark ? '#0F0F0F' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = colors.border;
    ctx.stroke();

    ctx.fillStyle = colors.subText;
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Search', searchX + 10, cy + 1);

    const magX = searchX + searchW - 18;
    ctx.fillStyle = state.frameThemeDark ? '#272727' : '#F3F4F6';
    ctx.fillRect(searchX + searchW - 34, cy - 13, 33, 26);
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(magX - 2, cy - 2, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(magX + 1.5, cy + 1.5);
    ctx.lineTo(magX + 5.5, cy + 5.5);
    ctx.stroke();

    const bellX = w - pad - 16;
    ctx.fillStyle = colors.text;
    roundRectPath(ctx, bellX - 52, cy - 5, 13, 10, 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bellX - 39, cy);
    ctx.lineTo(bellX - 34, cy - 4);
    ctx.lineTo(bellX - 34, cy + 4);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bellX - 14, cy - 1, 6, Math.PI, 0);
    ctx.lineTo(bellX - 7, cy + 5);
    ctx.lineTo(bellX - 21, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bellX - 14, cy + 7, 2, 0, Math.PI * 2);
    ctx.fill();

    roundRectPath(ctx, bellX - 8, cy - 13, 24, 15, 7);
    ctx.fillStyle = '#CC0000';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 9px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('17+', bellX + 4, cy - 5);
  } else if (themeId === 'tiktok') {
    const cy = 54;
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colors.subText;
    ctx.fillText('Following', w / 2 - 58, cy);
    ctx.fillStyle = colors.text;
    ctx.fillText('For You', w / 2 + 44, cy);

    ctx.fillStyle = colors.text;
    ctx.fillRect(w / 2 + 24, cy + 15, 40, 3.5);

    const lx = w - 38;
    const ly = 54;
    ctx.font = '900 44px sans-serif';
    ctx.fillStyle = '#25F4EE';
    ctx.fillText('♪', lx - 3, ly - 2);
    ctx.fillStyle = '#FE2C55';
    ctx.fillText('♪', lx + 3, ly + 2);
    ctx.fillStyle = colors.text;
    ctx.fillText('♪', lx, ly);

    const sbX = w - extraRight / 2 - 2;
    const contentBottom = layout.height - layout.footerHeight + extraTop;
    const startY = Math.max(extraTop + 100, contentBottom - 335);

    drawUserAvatarIcon(ctx, sbX, startY, 21, '#CBD5E1', '#475569');
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sbX, startY, 21, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#FE2C55';
    ctx.beginPath();
    ctx.arc(sbX, startY + 21, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px sans-serif';
    ctx.fillText('+', sbX, startY + 22);

    const heartY = startY + 66;
    drawVectorHeart(ctx, sbX, heartY, 28, colors.text);
    ctx.fillStyle = colors.text;
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('6374', sbX, heartY + 21);

    const commY = heartY + 64;
    drawVectorComment(ctx, sbX, commY, 26, null, colors.text);
    ctx.fillText('354', sbX, commY + 21);

    const bmY = commY + 64;
    drawVectorBookmark(ctx, sbX, bmY, 25, null, colors.text);
    ctx.fillText('64', sbX, bmY + 21);

    const shY = bmY + 64;
    drawVectorShareArrow(ctx, sbX, shY, 26, colors.text);
    ctx.fillText('16', sbX, shY + 21);
  } else if (themeId === 'barcode') {
    ctx.fillStyle = '#FFFFFF';
    const toothR = 9;
    for (let x = 0; x <= w; x += toothR * 2) {
      ctx.beginPath();
      ctx.arc(x, 0, toothR, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, totalH, toothR, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    const cx = w / 2;
    ctx.fillStyle = '#8E9299';
    roundRectPath(ctx, cx - 44, 14, 88, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#D1D5DB';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, 14, 14, Math.PI, 0);
    ctx.stroke();

    ctx.fillStyle = colors.text;
    ctx.font = '700 22px "Playfair Display", serif';
    ctx.textAlign = 'center';
    ctx.fillText('ADMIT ONE • PHOTO TICKET', cx, 66);
  } else if (themeId === 'pop-y2k') {
    const cy = extraTop * 0.58;
    ctx.save();
    ctx.translate(pad + 54, cy);
    ctx.rotate(-0.08);
    roundRectPath(ctx, -50, -16, 100, 32, 16);
    ctx.fillStyle = '#FFD166';
    ctx.fill();
    ctx.strokeStyle = '#1D1C1A';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1D1C1A';
    ctx.font = '700 14px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOOD VIBE', 0, 1);
    ctx.restore();

    ctx.fillStyle = colors.accent;
    ctx.font = '700 28px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('✦ OMG! ✦', w - pad, cy + 8);
  }

  ctx.restore();
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines = 2): void {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, y + lineCount * lineHeight);
      line = words[n] + ' ';
      lineCount++;
      if (lineCount >= maxLines) return;
    } else {
      line = testLine;
    }
  }
  if (lineCount < maxLines) {
    ctx.fillText(line.trim(), x, y + lineCount * lineHeight);
  }
}

function drawFooterTypography(ctx: CanvasRenderingContext2D, layout: Layout, colorObj: Palette, extraTop = 0, themeId = 'classic'): void {
  const footerTop = layout.height - layout.footerHeight + extraTop;
  const centerX = layout.width / 2;
  const centerY = footerTop + layout.footerHeight * 0.42;
  const pad = layout.padding;
  const handle = state.handleText || '@elbooth.id';
  const cleanName = handle.replace(/^@/, '') || 'User Name';

  ctx.save();
  ctx.fillStyle = colorObj.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let fontFamily = '"Plus Jakarta Sans", sans-serif';
  let fontSize = 30;
  if (state.captionFont === 'handwriting') {
    fontFamily = '"Caveat", cursive';
    fontSize = 44;
  } else if (state.captionFont === 'serif') {
    fontFamily = '"Playfair Display", serif';
    fontSize = 32;
  }

  if (themeId === 'instagram') {
    const iconY = footerTop + 26;
    drawVectorHeart(ctx, pad + 12, iconY, 25, '#ED4956');
    drawVectorComment(ctx, pad + 48, iconY, 24, colorObj.text);

    ctx.save();
    ctx.strokeStyle = colorObj.text;
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pad + 73, iconY - 8);
    ctx.lineTo(pad + 94, iconY - 8);
    ctx.lineTo(pad + 84, iconY + 9);
    ctx.lineTo(pad + 81, iconY - 1);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    [-10, 0, 10].forEach((dx, i) => {
      ctx.fillStyle = i === 0 ? '#3897F0' : '#D1D5DB';
      ctx.beginPath();
      ctx.arc(centerX + dx, iconY, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    drawVectorBookmark(ctx, layout.width - pad - 10, iconY, 24, colorObj.text);

    ctx.textAlign = 'left';
    ctx.fillStyle = colorObj.text;
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('9,311 likes', pad, iconY + 34);

    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cleanName, pad, iconY + 62);
    const uW = ctx.measureText(cleanName).width;

    ctx.font = `400 ${Math.min(fontSize, 18)}px ${fontFamily}`;
    ctx.fillText(` ${state.caption || 'ElBooth Memories'} `, pad + uW + 4, iconY + 62);
    const capW = ctx.measureText(` ${state.caption || 'ElBooth Memories'} `).width;

    ctx.fillStyle = '#3897F0';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('#elbooth', pad + uW + capW + 4, iconY + 62);

    ctx.fillStyle = colorObj.subText || '#9CA3AF';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('View all 987 comments', pad, iconY + 90);

    if (state.showTimestamp) {
      ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
      const dateStr = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
      ctx.fillText(`${dateStr} • 5 DAYS AGO`, pad, iconY + 114);
    }
  } else if (themeId === 'twitter') {
    ctx.textAlign = 'left';
    ctx.fillStyle = colorObj.subText || '#6B7280';
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    if (state.showTimestamp) ctx.fillText(dateStr, pad, footerTop + 20);

    ctx.strokeStyle = colorObj.border || '#E5E7EB';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, footerTop + 38);
    ctx.lineTo(layout.width - pad, footerTop + 38);
    ctx.stroke();

    const statY = footerTop + 58;
    ctx.fillStyle = colorObj.text;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('20K', pad, statY);
    ctx.fillStyle = colorObj.subText || '#6B7280';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(' Retweets', pad + 32, statY);

    ctx.fillStyle = colorObj.text;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('50K', pad + 128, statY);
    ctx.fillStyle = colorObj.subText || '#6B7280';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(' Quote Tweets', pad + 160, statY);

    ctx.fillStyle = colorObj.text;
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('300K', pad + 286, statY);
    ctx.fillStyle = colorObj.subText || '#6B7280';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(' Likes', pad + 328, statY);

    ctx.beginPath();
    ctx.moveTo(pad, footerTop + 78);
    ctx.lineTo(layout.width - pad, footerTop + 78);
    ctx.stroke();

    const actY = footerTop + 104;
    const innerW = layout.width - pad * 2;
    const iconColor = colorObj.subText || '#6B7280';
    drawVectorComment(ctx, pad + 24, actY, 20, iconColor);

    const rtX = pad + 24 + innerW / 4;
    ctx.strokeStyle = iconColor;
    ctx.lineWidth = 1.9;
    ctx.strokeRect(rtX - 9, actY - 5, 18, 10);

    drawVectorHeart(ctx, pad + 24 + (innerW / 4) * 2, actY, 20, null, iconColor);

    const shX = pad + 24 + (innerW / 4) * 3;
    ctx.strokeStyle = iconColor;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(shX - 7, actY + 1);
    ctx.lineTo(shX - 7, actY + 7);
    ctx.lineTo(shX + 7, actY + 7);
    ctx.lineTo(shX + 7, actY + 1);
    ctx.moveTo(shX, actY + 3);
    ctx.lineTo(shX, actY - 7);
    ctx.lineTo(shX - 4, actY - 3);
    ctx.moveTo(shX, actY - 7);
    ctx.lineTo(shX + 4, actY - 3);
    ctx.stroke();
  } else if (themeId === 'youtube') {
    ctx.textAlign = 'left';
    ctx.fillStyle = colorObj.text;
    ctx.font = `700 ${Math.min(fontSize, 22)}px ${fontFamily}`;
    ctx.fillText(state.caption || 'ElBooth Studio Vlog — Behind The Scenes', pad, footerTop + 26);

    const metaY = footerTop + 56;
    ctx.fillStyle = colorObj.subText || '#9CA3AF';
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('8 257 016 views', pad, metaY);

    ctx.textAlign = 'right';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('▲ 8 257    ▼ 3 503    ↪ SHARE    ≡+ SAVE', layout.width - pad, metaY);

    ctx.strokeStyle = colorObj.border || '#262626';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, footerTop + 78);
    ctx.lineTo(layout.width - pad, footerTop + 78);
    ctx.stroke();

    const chY = footerTop + 114;
    drawUserAvatarIcon(ctx, pad + 22, chY, 22, '#6B7280', '#D1D5DB');

    ctx.textAlign = 'left';
    ctx.fillStyle = colorObj.text;
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(cleanName, pad + 56, chY - 7);

    ctx.fillStyle = colorObj.subText || '#9CA3AF';
    ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ElBooth Official Channel', pad + 56, chY + 13);

    const btnW = 166;
    const btnH = 38;
    roundRectPath(ctx, layout.width - pad - btnW, chY - btnH / 2, btnW, btnH, 4);
    ctx.fillStyle = '#CC0000';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SUBSCRIBE  8,8 M', layout.width - pad - btnW / 2, chY + 1);
  } else if (themeId === 'tiktok') {
    ctx.textAlign = 'left';
    ctx.fillStyle = colorObj.text;
    ctx.font = '700 19px "Plus Jakarta Sans", sans-serif';
    const dateTag = state.showTimestamp
      ? ` • ${new Date().toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })}`
      : '';
    ctx.fillText(`${handle.startsWith('@') ? handle : `@${cleanName}`}${dateTag}`, pad, footerTop + 22);

    ctx.font = `400 ${Math.min(fontSize, 18)}px ${fontFamily}`;
    ctx.fillText(`${state.caption || 'ElBooth Moment'} #photobooth #fyp`, pad, footerTop + 50);

    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('♫  Original Sound - ElBooth Studio', pad, footerTop + 78);

    const discX = layout.width - 38;
    const discY = footerTop + 62;
    ctx.fillStyle = '#27272A';
    ctx.beginPath();
    ctx.arc(discX, discY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#52525B';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FE2C55';
    ctx.beginPath();
    ctx.arc(discX, discY, 8, 0, Math.PI * 2);
    ctx.fill();

    const navTop = footerTop + 106;
    ctx.strokeStyle = colorObj.border || '#262626';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, navTop);
    ctx.lineTo(layout.width, navTop);
    ctx.stroke();

    const navY = navTop + 30;
    const step = layout.width / 5;
    ctx.strokeStyle = colorObj.text;
    ctx.fillStyle = colorObj.text;
    ctx.lineWidth = 2;

    const hx = step * 0.5;
    ctx.beginPath();
    ctx.moveTo(hx - 10, navY - 1);
    ctx.lineTo(hx, navY - 10);
    ctx.lineTo(hx + 10, navY - 1);
    ctx.lineTo(hx + 8, navY + 9);
    ctx.lineTo(hx - 8, navY + 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(hx - 10, navY + 13, 20, 2.5);

    const sx = step * 1.5;
    ctx.beginPath();
    ctx.arc(sx - 2, navY - 2, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx + 3.5, navY + 3.5);
    ctx.lineTo(sx + 9, navY + 9);
    ctx.stroke();

    const plusX = step * 2.5;
    roundRectPath(ctx, plusX - 24, navY - 13, 42, 26, 7);
    ctx.fillStyle = '#25F4EE';
    ctx.fill();
    roundRectPath(ctx, plusX - 18, navY - 13, 42, 26, 7);
    ctx.fillStyle = '#FE2C55';
    ctx.fill();
    roundRectPath(ctx, plusX - 21, navY - 13, 42, 26, 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.font = '700 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+', plusX, navY + 1);

    const ix = step * 3.5;
    ctx.strokeStyle = colorObj.text;
    ctx.strokeRect(ix - 9, navY - 8, 18, 15);
    ctx.beginPath();
    ctx.moveTo(ix - 4, navY - 1);
    ctx.lineTo(ix + 4, navY - 1);
    ctx.stroke();

    const px = step * 4.5;
    ctx.beginPath();
    ctx.arc(px, navY - 4, 4.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, navY + 10, 8.5, Math.PI, Math.PI * 2);
    ctx.stroke();
  } else if (themeId === 'barcode') {
    const tearY = footerTop + 12;
    ctx.strokeStyle = colorObj.text;
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad, tearY);
    ctx.lineTo(layout.width - pad, tearY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    const barTop = tearY + 24;
    const barH = 72;
    const barW = Math.min(layout.width - pad * 2, 340);
    const startX = (layout.width - barW) / 2;
    const pattern = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 2, 3, 1, 2, 1, 3, 2, 4, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 4, 1, 2];
    let curX = startX;
    ctx.fillStyle = colorObj.text;
    pattern.forEach((wUnit, i) => {
      const pxW = (wUnit / 72) * barW;
      if (i % 2 === 0) {
        ctx.fillRect(curX, barTop, Math.max(2, pxW), barH);
      }
      curX += pxW;
    });

    ctx.font = '700 18px "Space Mono", monospace';
    ctx.fillText(`9 8 4 3 1  —  ${String(new Date().getFullYear()).split('').join(' ')}`, centerX, barTop + barH + 22);

    ctx.font = `700 ${Math.min(fontSize, 26)}px ${fontFamily}`;
    ctx.fillText(`${handle} • ${state.caption || 'ElBooth Ticket'}`, centerX, barTop + barH + 56);
  } else {
    ctx.font = `700 ${fontSize}px ${fontFamily}`;
    ctx.fillText(state.caption || 'ElBooth Studio', centerX, state.showTimestamp ? centerY - 12 : centerY + 4);

    if (state.showTimestamp) {
      const now = new Date();
      const dateStr = now.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }).toUpperCase();
      ctx.globalAlpha = 0.65;
      ctx.font = '700 16px "Space Mono", monospace';
      ctx.fillText(`${handle.toUpperCase()} • ${dateStr}`, centerX, centerY + 30);
    }
  }

  ctx.restore();
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
