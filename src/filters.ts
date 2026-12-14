// Safari/iOS tidak mendukung ctx.filter, jadi filter dihitung manual per piksel di sana.

export function get2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D tidak didukung atau memori perangkat penuh.');
  return ctx;
}

export function createCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

const supportsCanvasFilter = (() => {
  const src = createCanvas(1, 1);
  const s = get2d(src);
  s.fillStyle = '#ff0000';
  s.fillRect(0, 0, 1, 1);
  const out = get2d(createCanvas(1, 1));
  if (!('filter' in out)) return false;
  out.filter = 'grayscale(1)';
  out.drawImage(src, 0, 0);
  return out.getImageData(0, 0, 1, 1).data[0]! < 200;
})();

/** [r', g', b'] = M * [r, g, b] + offset */
type Matrix = [number, number, number, number, number, number, number, number, number, number, number, number];

// Rumus mengikuti spesifikasi W3C Filter Effects.
function matrixFor(name: string, v: number): Matrix {
  switch (name) {
    case 'brightness':
      return [v, 0, 0, 0, v, 0, 0, 0, v, 0, 0, 0];
    case 'contrast': {
      const o = (0.5 - 0.5 * v) * 255;
      return [v, 0, 0, 0, v, 0, 0, 0, v, o, o, o];
    }
    case 'saturate':
      return saturate(v);
    case 'grayscale':
      return saturate(1 - Math.min(1, v));
    case 'sepia': {
      const k = 1 - Math.min(1, v);
      return [
        0.393 + 0.607 * k, 0.769 - 0.769 * k, 0.189 - 0.189 * k,
        0.349 - 0.349 * k, 0.686 + 0.314 * k, 0.168 - 0.168 * k,
        0.272 - 0.272 * k, 0.534 - 0.534 * k, 0.131 + 0.869 * k,
        0, 0, 0
      ];
    }
    case 'hue-rotate': {
      const c = Math.cos((v * Math.PI) / 180);
      const s = Math.sin((v * Math.PI) / 180);
      return [
        0.213 + 0.787 * c - 0.213 * s, 0.715 - 0.715 * c - 0.715 * s, 0.072 - 0.072 * c + 0.928 * s,
        0.213 - 0.213 * c + 0.143 * s, 0.715 + 0.285 * c + 0.14 * s, 0.072 - 0.072 * c - 0.283 * s,
        0.213 - 0.213 * c - 0.787 * s, 0.715 - 0.715 * c + 0.715 * s, 0.072 + 0.928 * c + 0.072 * s,
        0, 0, 0
      ];
    }
    default:
      return [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  }
}

function saturate(s: number): Matrix {
  return [
    0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
    0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
    0, 0, 0
  ];
}

export function applyFilterPixels(data: Uint8ClampedArray, filter: string): void {
  const steps = [...filter.matchAll(/([a-z-]+)\((-?[\d.]+)(%|deg)?\)/g)].map(m =>
    matrixFor(m[1]!, m[3] === '%' ? Number(m[2]) / 100 : Number(m[2]))
  );
  const clamp = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : x);
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
    for (const m of steps) {
      const nr = clamp(m[0] * r + m[1] * g + m[2] * b + m[9]);
      const ng = clamp(m[3] * r + m[4] * g + m[5] * b + m[10]);
      const nb = clamp(m[6] * r + m[7] * g + m[8] * b + m[11]);
      r = nr; g = ng; b = nb;
    }
    data[i] = r; data[i + 1] = g; data[i + 2] = b;
  }
}

/** Gambar foto (crop "cover") beserta filternya, dengan hasil yang sama di semua browser. */
export function drawFilteredPhoto(
  ctx: CanvasRenderingContext2D, img: HTMLCanvasElement,
  x: number, y: number, w: number, h: number, filter: string
): void {
  const ratio = w / h;
  let sw = img.width, sh = img.height, sx = 0, sy = 0;
  if (img.width / img.height > ratio) {
    sw = img.height * ratio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / ratio;
    sy = (img.height - sh) / 2;
  }

  if (filter === 'none' || supportsCanvasFilter) {
    if (supportsCanvasFilter) ctx.filter = filter;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    if (supportsCanvasFilter) ctx.filter = 'none';
    return;
  }

  const tmp = createCanvas(w, h);
  const t = get2d(tmp);
  t.drawImage(img, sx, sy, sw, sh, 0, 0, tmp.width, tmp.height);
  const pixels = t.getImageData(0, 0, tmp.width, tmp.height);
  applyFilterPixels(pixels.data, filter);
  t.putImageData(pixels, 0, 0);
  ctx.drawImage(tmp, x, y, w, h);
}

/** Siluet putih dari sebuah stiker, untuk efek cut-out. */
export function whiteSilhouette(img: HTMLImageElement, size: number): HTMLCanvasElement {
  const c = createCanvas(size, size);
  const ctx = get2d(c);
  drawContain(ctx, img, 0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}

/** Gambar utuh di tengah kotak tanpa merusak rasio. */
export function drawContain(
  ctx: CanvasRenderingContext2D, img: HTMLImageElement | HTMLCanvasElement,
  x: number, y: number, w: number, h: number
): void {
  const k = Math.min(w / img.width, h / img.height);
  ctx.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k);
}
