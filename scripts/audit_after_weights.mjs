import fs from 'fs';
import path from 'path';

const PREVIEW_DIR = 'E:/tutorial/restoreimgpro/public/previews';
const COMPONENT_DIR = 'E:/tutorial/restoreimgpro/components/preview';

console.log('=== STRICT FONT WEIGHT AUDIT (<= 500) OUTSIDE LEGACY SECTIONS ===\n');

// 1. Check SVGs
console.log('--- 1. Checking SVG files ---');
const svgFiles = fs.readdirSync(PREVIEW_DIR).filter(f => f.endsWith('.svg'));
let svgViolations = 0;
svgFiles.forEach(file => {
  const content = fs.readFileSync(path.join(PREVIEW_DIR, file), 'utf-8');
  const lines = content.split('\n');
  let inLegacy = false;
  lines.forEach((line, idx) => {
    if (line.includes('BEFORE:')) inLegacy = true;
    if (line.includes('AFTER:')) inLegacy = false;
    
    const attrMatch = line.match(/font-weight="([^"]+)"/);
    if (attrMatch) {
      const val = attrMatch[1];
      const num = parseInt(val, 10);
      if (val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500)) {
        if (!inLegacy) {
          console.log(`[VIOLATION - SVG AFTER/GLOBAL] ${file}:${idx + 1} -> font-weight="${val}" | Line: ${line.trim()}`);
          svgViolations++;
        }
      }
    }
  });
});
if (svgViolations === 0) {
  console.log('PASS: All SVG files have strictly <= 500 font-weight in AFTER / OA sections.');
}

// 2. Check preview-showcase.html
console.log('\n--- 2. Checking preview-showcase.html ---');
const htmlContent = fs.readFileSync(path.join(PREVIEW_DIR, 'preview-showcase.html'), 'utf-8');
const htmlLines = htmlContent.split('\n');
let inLegacyHtml = false;
let htmlViolations = 0;

htmlLines.forEach((line, idx) => {
  // Track legacy block
  if (line.includes('/* Before Card') || line.includes('/* Before Section') || line.includes('<!-- BEFORE:') || line.includes('legacy-card') || line.includes('legacy-section')) {
    inLegacyHtml = true;
  }
  if (line.includes('/* TARGET') || line.includes('<!-- AFTER:') || line.includes('/* 1. Base Stage') || line.includes('/* 2. Recessed') || line.includes('/* 3. Recessed') || line.includes('/* 4. Data Rows') || line.includes('/* 5. 24px Bobbing')) {
    inLegacyHtml = false;
  }
  if (line.includes('</section>') || line.includes('<!-- End')) {
    // Reset or keep
  }

  // CSS font-weight
  const cssMatch = line.match(/font-weight:\s*([^;]+);/);
  if (cssMatch) {
    const val = cssMatch[1].trim();
    const num = parseInt(val, 10);
    if (val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500)) {
      if (!inLegacyHtml) {
        console.log(`[VIOLATION - HTML CSS] Line ${idx + 1} -> font-weight: ${val} | Line: ${line.trim()}`);
        htmlViolations++;
      }
    }
  }

  // Inline style font-weight
  const inlineMatch = line.match(/style="[^"]*font-weight:\s*([^;"]+)/);
  if (inlineMatch) {
    const val = inlineMatch[1].trim();
    const num = parseInt(val, 10);
    if (val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500)) {
      if (!inLegacyHtml) {
        console.log(`[VIOLATION - HTML INLINE] Line ${idx + 1} -> font-weight: ${val} | Line: ${line.trim()}`);
        htmlViolations++;
      }
    }
  }
});
if (htmlViolations === 0) {
  console.log('PASS: preview-showcase.html has strictly <= 500 font-weight in OA/AFTER sections.');
}

// 3. Check React TSX Previews
console.log('\n--- 3. Checking TSX Components ---');
let tsxViolations = 0;
const tsxFiles = fs.readdirSync(COMPONENT_DIR).filter(f => f.endsWith('.tsx'));
tsxFiles.forEach(file => {
  const content = fs.readFileSync(path.join(COMPONENT_DIR, file), 'utf-8');
  const lines = content.split('\n');
  let inLegacyTsx = false;

  lines.forEach((line, idx) => {
    if (line.includes('BEFORE:')) inLegacyTsx = true;
    if (line.includes('AFTER:')) inLegacyTsx = false;

    const classMatch = line.match(/\b(font-bold|font-semibold|font-extrabold|font-black|font-\[([6789]\d\d)\])\b/);
    if (classMatch) {
      if (!inLegacyTsx) {
        console.log(`[VIOLATION - TSX] ${file}:${idx + 1} -> ${classMatch[0]} | Line: ${line.trim()}`);
        tsxViolations++;
      }
    }
  });
});
if (tsxViolations === 0) {
  console.log('PASS: All TSX components have strictly <= 500 font-weight in AFTER sections.');
}
