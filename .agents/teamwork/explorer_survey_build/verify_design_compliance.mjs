import fs from 'fs';
import path from 'path';

const ROOT_DIR = 'E:/tutorial/restoreimgpro';
const TARGET_DIRS = ['app', 'components'];

const BANNED_COLOR_REGEX = /\b(bg|text|border|from|to|via|ring|fill|stroke)-(blue|purple|violet|indigo|pink|cyan|rose|fuchsia)(-[0-9]+)?(\/[0-9]+)?\b/i;
const BANNED_HEX_REGEX = /#(305dde|296ff0|3ba6f1|1d4ed8|2563eb|3b82f6|60a5fa|8b5cf6|7c3aed|6366f1|a855f7|ec4899|f43f5e|fb7185|db2777)\b/i;
const FONT_WEIGHT_VIOLATION_REGEX = /\b(font-semibold|font-bold|font-extrabold|font-black|font-\[([6789]\d\d)\])\b/;
const CSS_FONT_WEIGHT_REGEX = /font-weight:\s*([6-9]\d\d|bold|bolder)\b/i;
const P1_5_REGEX = /\bp-1\.5\b/;

function walkDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== '.next' && file !== '.git' && file !== '.agents') {
        walkDir(fullPath, fileList);
      }
    } else if (/\.(tsx|ts|jsx|js|css)$/.test(file)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

console.log('====================================================');
console.log('AUDIT REPORT: CURRENT CODEBASE DESIGN SYSTEM COMPLIANCE');
console.log('====================================================\n');

let totalFilesScanned = 0;
const colorViolations = [];
const hexViolations = [];
const fontWeightViolations = [];
const p15Violations = [];

for (const targetDir of TARGET_DIRS) {
  const dirPath = path.join(ROOT_DIR, targetDir);
  const files = walkDir(dirPath);
  totalFilesScanned += files.length;

  for (const file of files) {
    const relPath = path.relative(ROOT_DIR, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((line, idx) => {
      // Exclude comments if possible or scan all
      const colorMatch = line.match(BANNED_COLOR_REGEX);
      if (colorMatch) {
        colorViolations.push({ file: relPath, line: idx + 1, match: colorMatch[0], text: line.trim() });
      }

      const hexMatch = line.match(BANNED_HEX_REGEX);
      if (hexMatch) {
        hexViolations.push({ file: relPath, line: idx + 1, match: hexMatch[0], text: line.trim() });
      }

      const weightMatch = line.match(FONT_WEIGHT_VIOLATION_REGEX) || line.match(CSS_FONT_WEIGHT_REGEX);
      if (weightMatch) {
        fontWeightViolations.push({ file: relPath, line: idx + 1, match: weightMatch[0], text: line.trim() });
      }

      const pMatch = line.match(P1_5_REGEX);
      if (pMatch) {
        p15Violations.push({ file: relPath, line: idx + 1, match: pMatch[0], text: line.trim() });
      }
    });
  }
}

console.log(`Total files scanned: ${totalFilesScanned}`);
console.log(`\n1. Prohibited Color Token Violations: ${colorViolations.length} occurrences across ${new Set(colorViolations.map(v => v.file)).size} files`);
if (colorViolations.length > 0) {
  console.log('Sample violations (first 10):');
  colorViolations.slice(0, 10).forEach(v => console.log(`  ${v.file}:${v.line} -> ${v.match}`));
}

console.log(`\n2. Disallowed Hex Code Violations: ${hexViolations.length} occurrences across ${new Set(hexViolations.map(v => v.file)).size} files`);
if (hexViolations.length > 0) {
  hexViolations.slice(0, 10).forEach(v => console.log(`  ${v.file}:${v.line} -> ${v.match}`));
}

console.log(`\n3. Font-Weight Ceiling Violations (>500): ${fontWeightViolations.length} occurrences across ${new Set(fontWeightViolations.map(v => v.file)).size} files`);
if (fontWeightViolations.length > 0) {
  console.log('Sample violations (first 10):');
  fontWeightViolations.slice(0, 10).forEach(v => console.log(`  ${v.file}:${v.line} -> ${v.match}`));
}

console.log(`\n4. p-1.5 Spacing Violations: ${p15Violations.length} occurrences across ${new Set(p15Violations.map(v => v.file)).size} files`);
if (p15Violations.length > 0) {
  p15Violations.forEach(v => console.log(`  ${v.file}:${v.line} -> ${v.text}`));
}

// 5. Customer Facing SEO & JSON-LD audit
console.log('\n====================================================');
console.log('5. CUSTOMER-FACING ROUTE PAGES SEO & JSON-LD AUDIT');
console.log('====================================================\n');

const customerRoutes = [
  'app/page.tsx',
  'app/old-photo-restoration/page.tsx',
  'app/colorize-photos/page.tsx',
  'app/ai-family-portrait/page.tsx',
  'app/ai-photo-animation/page.tsx',
  'app/remove-person-from-photo/page.tsx',
  'app/denoise-photos/page.tsx',
  'app/add-person-to-photo/page.tsx',
  'app/ai-christmas-family-photo/page.tsx',
  'app/pricing/page.tsx',
  'app/family-memory-book/page.tsx',
  'app/about/page.tsx',
  'app/blog/page.tsx',
  'app/compare/page.tsx',
  'app/editorial-policy/page.tsx',
  'app/guides/page.tsx',
  'app/methodology/page.tsx',
  'app/restoration-benchmark/page.tsx',
  'app/login/page.tsx',
  'app/dashboard/page.tsx'
];

customerRoutes.forEach(route => {
  const fullPath = path.join(ROOT_DIR, route);
  if (!fs.existsSync(fullPath)) {
    console.log(`[MISSING] ${route}`);
    return;
  }
  const content = fs.readFileSync(fullPath, 'utf-8');
  const hasMetadata = content.includes('export const metadata') || content.includes('generateMetadata');
  const hasJsonLd = content.includes('application/ld+json');
  const hasTitle = content.includes('title:');
  const hasCanonical = content.includes('canonical:') || content.includes('alternates:');
  
  console.log(`${route.padEnd(42)} | Metadata: ${hasMetadata ? 'YES' : 'NO '} | Title: ${hasTitle ? 'YES' : 'NO '} | Canonical: ${hasCanonical ? 'YES' : 'NO '} | JSON-LD: ${hasJsonLd ? 'YES' : 'NO '}`);
});
