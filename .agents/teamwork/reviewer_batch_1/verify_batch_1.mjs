import fs from 'fs';

const files = [
  'app/login/login-form-client.tsx',
  'app/login/page.tsx',
  'app/pricing/page.tsx',
  'components/landing/Pricing.tsx',
  'components/landing/FeatureDirectory.tsx',
  'components/Guarantee.tsx',
  'app/family-memory-book/page.tsx',
  'components/memory-book-page/hero.tsx',
  'components/memory-book-page/archival-pillars.tsx',
  'components/memory-book-page/faq.tsx',
  'components/memory-book/pencils-svg.tsx'
];

const BANNED_COLOR_REGEX = /\b(bg|text|border|from|to|via|ring|fill|stroke)-(blue|purple|violet|indigo|pink|cyan|rose|fuchsia)(-[0-9]+)?(\/[0-9]+)?\b/i;
const BANNED_HEX_REGEX = /#(305dde|296ff0|3ba6f1|1d4ed8|2563eb|3b82f6|60a5fa|8b5cf6|7c3aed|6366f1|a855f7|ec4899|f43f5e|fb7185|db2777)\b/i;
const LEGACY_ORANGE_REGEX = /(#FF4D00|brand-orange)/i;
const FONT_WEIGHT_VIOLATION_REGEX = /\b(font-semibold|font-bold|font-extrabold|font-black|font-\[([6789]\d\d)\])\b/;
const CSS_FONT_WEIGHT_REGEX = /font-weight:\s*([6-9]\d\d|bold|bolder)\b/i;
const P1_5_REGEX = /\bp-1\.5\b/;

let violations = 0;
files.forEach(f => {
  if (!fs.existsSync(f)) {
    console.error(`File not found: ${f}`);
    violations++;
    return;
  }
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => {
    // Check if line contains any forbidden pattern
    const isBannedColor = BANNED_COLOR_REGEX.test(l);
    const isBannedHex = BANNED_HEX_REGEX.test(l);
    const isLegacyOrange = LEGACY_ORANGE_REGEX.test(l);
    const isFontWeight = FONT_WEIGHT_VIOLATION_REGEX.test(l) || CSS_FONT_WEIGHT_REGEX.test(l);
    const isP15 = P1_5_REGEX.test(l);

    if (isBannedColor || isBannedHex || isLegacyOrange || isFontWeight || isP15) {
      console.log(`[VIOLATION] ${f}:${i + 1}`);
      if (isBannedColor) console.log(`  Reason: Banned color token -> ${l.trim()}`);
      if (isBannedHex) console.log(`  Reason: Banned hex code -> ${l.trim()}`);
      if (isLegacyOrange) console.log(`  Reason: Legacy orange -> ${l.trim()}`);
      if (isFontWeight) console.log(`  Reason: Font weight > 500 -> ${l.trim()}`);
      if (isP15) console.log(`  Reason: Forbidden p-1.5 -> ${l.trim()}`);
      violations++;
    }
  });
});

console.log(`\nBatch 1 Total Violations: ${violations}`);
process.exit(violations === 0 ? 0 : 1);
