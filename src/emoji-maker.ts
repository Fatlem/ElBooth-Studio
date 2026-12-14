// Perakit emot custom: bentuk + warna + mata + mulut + aksesori -> SVG.

export const SHAPES = {
  bulat: 'Bulat', kucing: 'Kucing', beruang: 'Beruang', kelinci: 'Kelinci', hati: 'Hati', bintang: 'Bintang'
} as const;
export const EYES = {
  titik: 'Titik', ceria: 'Ceria', cinta: 'Cinta', kedip: 'Kedip', berbinar: 'Berbinar', nangis: 'Nangis'
} as const;
export const MOUTHS = {
  senyum: 'Senyum', tawa: 'Ketawa', imut: 'Imut', melet: 'Melet', cium: 'Cium', malu: 'Malu'
} as const;
export const ACCESSORIES = {
  none: 'Polos', pita: 'Pita', mahkota: 'Mahkota', kacamata: 'Kacamata', bunga: 'Bunga', pesta: 'Topi Pesta', veil: 'Pengantin'
} as const;

export interface EmojiParts {
  shape: keyof typeof SHAPES;
  color: string;
  eyes: keyof typeof EYES;
  mouth: keyof typeof MOUTHS;
  accessory: keyof typeof ACCESSORIES;
}

const INK = '#3B2430';
const line = (d: string, width = 4) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const heartPath = (x: number, y: number) =>
  `<path d="M${x} ${y + 8} C${x - 12} ${y} ${x - 9} ${y - 11} ${x} ${y - 4} C${x + 9} ${y - 11} ${x + 12} ${y} ${x} ${y + 8}Z" fill="#F0325A"/>`;

function body(shape: EmojiParts['shape'], c: string): string {
  const base = `<ellipse cx="50" cy="58" rx="38" ry="34" fill="${c}"/>`;
  switch (shape) {
    case 'kucing':
      return `<path d="M14 50 L18 14 L44 30Z M86 50 L82 14 L56 30Z" fill="${c}"/>${base}`;
    case 'beruang':
      return circle(21, 30, 14, c) + circle(79, 30, 14, c) + circle(21, 30, 6, '#FFFFFF88') + circle(79, 30, 6, '#FFFFFF88') + base;
    case 'kelinci':
      return `<ellipse cx="35" cy="22" rx="9" ry="21" fill="${c}"/><ellipse cx="65" cy="22" rx="9" ry="21" fill="${c}"/>` +
        `<ellipse cx="35" cy="22" rx="4" ry="14" fill="#FFFFFF88"/><ellipse cx="65" cy="22" rx="4" ry="14" fill="#FFFFFF88"/>${base}`;
    case 'hati':
      return `<path d="M50 94 C-8 56 4 12 32 16 C42 18 48 24 50 32 C52 24 58 18 68 16 C96 12 108 56 50 94Z" fill="${c}"/>`;
    case 'bintang':
      return `<path d="M50 8 L64 32 L93 38 L75 62 L80 92 L50 82 L20 92 L25 62 L7 38 L36 32Z" fill="${c}" stroke="${c}" stroke-width="10" stroke-linejoin="round"/>`;
    default:
      return circle(50, 55, 40, c);
  }
}

function eyes(kind: EmojiParts['eyes']): string {
  const dot = (x: number) => circle(x, 52, 5.5, INK) + circle(x - 1.8, 50, 1.8, '#fff');
  const arc = (x: number) => line(`M${x - 7} 55 Q${x} 45 ${x + 7} 55`);
  switch (kind) {
    case 'ceria': return arc(36) + arc(64);
    case 'cinta': return heartPath(36, 52) + heartPath(64, 52);
    case 'kedip': return dot(36) + arc(64);
    case 'berbinar':
      return [36, 64].map(x => circle(x, 52, 9, INK) + circle(x - 3, 48, 3.5, '#fff') + circle(x + 3, 55, 1.8, '#fff')).join('');
    case 'nangis':
      return line('M29 50 H43') + line('M57 50 H71') +
        `<rect x="32" y="53" width="8" height="24" rx="4" fill="#52B7F5"/><rect x="60" y="53" width="8" height="24" rx="4" fill="#52B7F5"/>`;
    default: return dot(36) + dot(64);
  }
}

function mouth(kind: EmojiParts['mouth']): string {
  switch (kind) {
    case 'tawa': return `<path d="M36 64 H64 Q62 82 50 82 Q38 82 36 64Z" fill="${INK}"/><ellipse cx="50" cy="77" rx="8" ry="4" fill="#FF7A8F"/>`;
    case 'imut': return line('M40 66 Q45 73 50 66 Q55 73 60 66', 3.5);
    case 'melet': return `<path d="M42 68 Q42 84 50 84 Q58 84 58 68Z" fill="#FF6B86"/>` + line('M36 66 Q50 74 64 66');
    case 'cium': return line('M46 62 Q57 66 48 69 Q57 72 46 76', 3.5) + heartPath(72, 70);
    case 'malu': return line('M40 70 Q45 65 50 70 Q55 75 60 70', 3.5);
    default: return line('M38 66 Q50 78 62 66');
  }
}

function accessory(kind: EmojiParts['accessory']): string {
  switch (kind) {
    case 'pita':
      return `<path d="M70 26 L50 14 V38Z M70 26 L90 14 V38Z" fill="#FF4F81" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>` + circle(70, 26, 6, '#FFC1D2');
    case 'mahkota':
      return `<path d="M30 28 L28 4 L40 16 L50 2 L60 16 L72 4 L70 28Z" fill="#FFCB2F" stroke="#C78A00" stroke-width="2" stroke-linejoin="round"/>`;
    case 'kacamata':
      return `<rect x="21" y="42" width="27" height="20" rx="8" fill="#16161Dcc"/><rect x="52" y="42" width="27" height="20" rx="8" fill="#16161Dcc"/>` +
        line('M47 50 H53', 3) + line('M26 47 L32 47', 2);
    case 'bunga':
      return [[24, 20], [33, 27], [29, 37], [19, 37], [15, 27]].map(([x, y]) => circle(x!, y!, 7, '#fff')).join('') + circle(24, 29, 6, '#FFC93C');
    case 'pesta':
      return `<path d="M50 0 L35 28 H65Z" fill="#7C5CFF"/><path d="M45 9 L57 14 M40 19 L62 25" stroke="#FFD93D" stroke-width="3"/>` + circle(50, 4, 4.5, '#FF5C8A');
    case 'veil':
      return `<path d="M20 34 Q50 -2 80 34 Q96 70 92 94 Q80 62 72 40 Q50 22 28 40 Q20 62 8 94 Q4 70 20 34Z" fill="#FFFFFFd0"/>` +
        [30, 40, 50, 60, 70].map((x, i) => circle(x, [27, 20, 18, 20, 27][i]!, 4.5, '#FFD6E0')).join('');
    default: return '';
  }
}

export function buildEmojiSvg(p: EmojiParts): string {
  const blush = `<ellipse cx="24" cy="66" rx="7" ry="4.5" fill="#FF5C7A66"/><ellipse cx="76" cy="66" rx="7" ry="4.5" fill="#FF5C7A66"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">` +
    body(p.shape, p.color) + blush + eyes(p.eyes) + mouth(p.mouth) + accessory(p.accessory) + `</svg>`;
}
