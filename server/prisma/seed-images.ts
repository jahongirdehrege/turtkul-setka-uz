/**
 * Procedurally renders premium "mesh" product artwork so the catalog ships
 * with consistent, lightweight, brand-matched imagery (no external stock CDN).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { seedCategories, seedProducts, type VisualTheme } from './data.js';

const WIDTH = 1400;
const HEIGHT = 1050;
const OUT_DIR = path.resolve(process.cwd(), '..', 'client', 'public', 'images', 'seed');

type Palette = { bg1: string; bg2: string; wire1: string; wire2: string; accent: string };

const palettes: Record<VisualTheme, Palette> = {
  grid: { bg1: '#161d24', bg2: '#05070a', wire1: '#2c3742', wire2: '#e5edf6', accent: '#e08a4b' },
  rebar: { bg1: '#1c1814', bg2: '#070605', wire1: '#4a3a2c', wire2: '#f0d3ae', accent: '#e08a4b' },
  welded: { bg1: '#141b22', bg2: '#04070a', wire1: '#33404d', wire2: '#d7e4f2', accent: '#7fb3d5' },
  fence: { bg1: '#121a17', bg2: '#040706', wire1: '#2f3d38', wire2: '#d4e2da', accent: '#d9a15c' },
  fine: { bg1: '#101821', bg2: '#04070a', wire1: '#30404f', wire2: '#dce9f5', accent: '#8fc4e8' },
  hex: { bg1: '#131a11', bg2: '#050704', wire1: '#36432f', wire2: '#e2edd6', accent: '#a8c66c' },
  plastic: { bg1: '#0d1915', bg2: '#030706', wire1: '#2c5544', wire2: '#9fe0c2', accent: '#43c08a' },
  decor: { bg1: '#1b1611', bg2: '#070504', wire1: '#4a3826', wire2: '#f5d9b3', accent: '#f0a35e' },
  chain: { bg1: '#161d24', bg2: '#05070a', wire1: '#2c3742', wire2: '#e5edf6', accent: '#e08a4b' },
  filter: { bg1: '#101820', bg2: '#04070a', wire1: '#2c3f4f', wire2: '#d9e9f6', accent: '#8fb8d8' },
  carbon: { bg1: '#0b0d11', bg2: '#030405', wire1: '#2a313a', wire2: '#aab7c4', accent: '#d97742' },
};

function mesh(theme: VisualTheme, variant: number): string {
  const angle = [-8, 12, -22][variant % 3];
  const center = `700 525`;
  const lines: string[] = [];
  const stroke = 'url(#wire)';

  const grid = (step: number, width: number, opacity = 1) => {
    let out = '';
    for (let x = -800; x <= WIDTH + 800; x += step) {
      out += `<line x1="${x}" y1="-800" x2="${x}" y2="${HEIGHT + 800}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
    }
    for (let y = -800; y <= HEIGHT + 800; y += step) {
      out += `<line x1="-800" y1="${y}" x2="${WIDTH + 800}" y2="${y}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
    }
    return out;
  };

  const diagonal = (step: number, width: number, opacity = 1) => {
    let out = '';
    for (let offset = -HEIGHT; offset <= WIDTH + HEIGHT; offset += step) {
      out += `<line x1="${offset}" y1="-50" x2="${offset + HEIGHT + 100}" y2="${HEIGHT + 50}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
      out += `<line x1="${offset}" y1="${HEIGHT + 50}" x2="${offset + HEIGHT + 100}" y2="-50" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
    }
    return out;
  };

  switch (theme) {
    case 'grid':
      lines.push(grid(variant === 1 ? 84 : 64, 7));
      break;
    case 'rebar': {
      const step = 120;
      lines.push(grid(step, 16));
      // ribbed rebar texture
      for (let i = -800; i <= WIDTH + 800; i += step) {
        for (let j = -800; j <= HEIGHT + 800; j += 34) {
          lines.push(`<line x1="${i - 12}" y1="${j}" x2="${i + 12}" y2="${j + 8}" stroke="${stroke}" stroke-width="4" opacity="0.5"/>`);
          lines.push(`<line x1="${j}" y1="${i - 12}" x2="${j + 8}" y2="${i + 12}" stroke="${stroke}" stroke-width="4" opacity="0.4"/>`);
        }
      }
      break;
    }
    case 'welded': {
      const step = 90;
      lines.push(grid(step, 6));
      for (let x = -720; x <= WIDTH + 720; x += step) {
        for (let y = -720; y <= HEIGHT + 720; y += step) {
          lines.push(
            `<circle cx="${x}" cy="${y}" r="11" fill="url(#wire)"/><circle cx="${x}" cy="${y}" r="4" fill="#ffffff" opacity="0.55"/>`,
          );
        }
      }
      break;
    }
    case 'fence': {
      for (let x = -200; x <= WIDTH + 200; x += 150) {
        lines.push(`<line x1="${x}" y1="-300" x2="${x}" y2="${HEIGHT + 300}" stroke="${stroke}" stroke-width="13"/>`);
      }
      for (let y = 80; y <= HEIGHT; y += 320) {
        lines.push(`<line x1="-300" y1="${y}" x2="${WIDTH + 300}" y2="${y}" stroke="${stroke}" stroke-width="9"/>`);
      }
      break;
    }
    case 'fine':
      lines.push(grid(26, 2.4, 0.85));
      lines.push(grid(104, 3.5, 0.35));
      break;
    case 'hex': {
      const r = 34;
      const dx = r * 1.5;
      const dy = r * Math.sqrt(3);
      for (let col = -2; col < WIDTH / dx + 2; col += 1) {
        for (let row = -2; row < HEIGHT / dy + 2; row += 1) {
          const cx = col * dx;
          const cy = row * dy + (col % 2 ? dy / 2 : 0);
          const points = Array.from({ length: 6 }, (_, i) => {
            const a = (Math.PI / 3) * i - Math.PI / 6;
            return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
          }).join(' ');
          lines.push(`<polygon points="${points}" fill="none" stroke="${stroke}" stroke-width="3.4"/>`);
        }
      }
      break;
    }
    case 'plastic':
      lines.push(diagonal(58, 11, 0.95));
      break;
    case 'decor': {
      for (let x = 0; x <= WIDTH + 160; x += 160) {
        for (let y = 0; y <= HEIGHT + 160; y += 160) {
          const shift = (Math.floor(y / 160) % 2) * 80;
          const cx = x + shift;
          lines.push(
            `<circle cx="${cx}" cy="${y}" r="54" fill="none" stroke="${stroke}" stroke-width="3"/>`,
            `<circle cx="${cx}" cy="${y}" r="30" fill="none" stroke="${stroke}" stroke-width="2" opacity="0.7"/>`,
            `<path d="M${cx - 78} ${y} L${cx} ${y - 78} L${cx + 78} ${y} L${cx} ${y + 78} Z" fill="none" stroke="${stroke}" stroke-width="2" opacity="0.55"/>`,
          );
        }
      }
      break;
    }
    case 'chain':
      lines.push(diagonal(52, 5, 0.95));
      lines.push(diagonal(52, 1.6, 0.8));
      break;
    case 'filter':
      lines.push(grid(13, 1.5, 0.8));
      lines.push(grid(78, 3, 0.4));
      break;
    case 'carbon':
      lines.push(diagonal(15, 3, 0.35));
      lines.push(diagonal(15, 1.2, 0.25));
      lines.push(grid(120, 1.2, 0.3));
      break;
  }

  const scale = [1, 1.75, 0.72][variant % 3];
  return `<g transform="translate(${700} ${525}) rotate(${angle}) scale(${scale}) translate(-700 -525)">${lines.join('')}</g>`;
}

function buildSvg(theme: VisualTheme, variant: number): string {
  const p = palettes[theme];
  const glowX = [1080, 320, 760][variant % 3];
  const glowY = [180, 860, 260][variant % 3];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.bg1}"/>
      <stop offset="1" stop-color="${p.bg2}"/>
    </linearGradient>
    <linearGradient id="wire" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${WIDTH}" y2="${HEIGHT}">
      <stop offset="0" stop-color="${p.wire1}"/>
      <stop offset="0.42" stop-color="${p.wire2}"/>
      <stop offset="0.56" stop-color="${p.wire1}"/>
      <stop offset="0.78" stop-color="${p.wire2}"/>
      <stop offset="1" stop-color="${p.wire1}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${p.accent}" stop-opacity="0.55"/>
      <stop offset="0.55" stop-color="${p.accent}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000000" stop-opacity="0"/>
      <stop offset="0.62" stop-color="#000000" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.72"/>
    </linearGradient>
    <linearGradient id="spec" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.10"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="70"/>
    </filter>
    <filter id="glowline" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <ellipse cx="${glowX}" cy="${glowY}" rx="520" ry="390" fill="url(#glow)" filter="url(#blur)"/>
  ${mesh(theme, variant)}
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#shade)"/>
  <path d="M-200 ${HEIGHT * 0.2} L${WIDTH * 0.7} -100 L${WIDTH * 0.86} -100 L${WIDTH * 0.1} ${HEIGHT * 0.32} Z" fill="url(#spec)"/>
  <rect x="34" y="34" width="${WIDTH - 68}" height="${HEIGHT - 68}" fill="none" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1.5"/>
  <g opacity="0.55" filter="url(#glowline)">
    <line x1="34" y1="${HEIGHT - 34}" x2="${WIDTH * 0.34}" y2="${HEIGHT - 34}" stroke="${p.accent}" stroke-width="2"/>
    <line x1="34" y1="${HEIGHT - 34}" x2="34" y2="${HEIGHT * 0.72}" stroke="${p.accent}" stroke-width="2"/>
  </g>
  <circle cx="${WIDTH - 78}" cy="78" r="9" fill="${p.accent}" opacity="0.85"/>
  <circle cx="${WIDTH - 78}" cy="78" r="22" fill="none" stroke="${p.accent}" stroke-opacity="0.35"/>
</svg>`;
}

async function writeImage(filePath: string, theme: VisualTheme, variant: number) {
  try {
    await fs.access(filePath);
    return;
  } catch {
    /* generate */
  }
  const svg = buildSvg(theme, variant);
  await sharp(Buffer.from(svg)).resize(1200, 900).webp({ quality: 84, effort: 4 }).toFile(filePath);
}

export type SeedImageMap = {
  category: Record<string, string>;
  product: Record<string, string[]>;
};

export async function ensureSeedImages(): Promise<SeedImageMap> {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const category: Record<string, string> = {};
  for (const item of seedCategories) {
    const filename = `category-${item.slug}.webp`;
    await writeImage(path.join(OUT_DIR, filename), item.visual, 1);
    category[item.slug] = `/images/seed/${filename}`;
  }

  const product: Record<string, string[]> = {};
  for (const item of seedProducts) {
    const urls: string[] = [];
    for (let variant = 0; variant < 3; variant += 1) {
      const filename = `${item.slug}-${variant + 1}.webp`;
      await writeImage(path.join(OUT_DIR, filename), item.visual, variant);
      urls.push(`/images/seed/${filename}`);
    }
    product[item.slug] = urls;
  }

  return { category, product };
}
