import fs from 'fs';
import path from 'path';

console.log('=== AUDITING TABULAR NUMBERS IN PREVIEWS & SVGS ===\n');

// Scan SVGs for numbers and font-family
const PREVIEW_DIR = 'E:/tutorial/restoreimgpro/public/previews';
fs.readdirSync(PREVIEW_DIR).filter(f => f.endsWith('.svg')).forEach(file => {
  const content = fs.readFileSync(path.join(PREVIEW_DIR, file), 'utf-8');
  const lines = content.split('\n');
  let inLegacy = false;
  lines.forEach((line, idx) => {
    if (line.includes('BEFORE:')) inLegacy = true;
    if (line.includes('AFTER:')) inLegacy = false;

    // Check if line contains a number (prices, metrics, stats)
    if (/<text\b[^>]*>.*(\$?\d+[\d,\.]*|\d+\s*(MB|GB|%|rem|credits?|Free)).*<\/text>/.test(line)) {
      if (!inLegacy) {
        const hasMono = line.includes('Geist Mono') || line.includes('monospace');
        console.log(`[SVG NUM] ${file}:${idx + 1} Mono: ${hasMono ? 'YES' : 'NO'} | ${line.trim()}`);
      }
    }
  });
});
