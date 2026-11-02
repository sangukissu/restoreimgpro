import fs from 'fs';
import path from 'path';

const PREVIEW_DIR = 'E:/tutorial/restoreimgpro/public/previews';
const COMPONENT_DIR = 'E:/tutorial/restoreimgpro/components/preview';
const APP_DIR = 'E:/tutorial/restoreimgpro/app/preview';

console.log('=== CHALLENGER 2 EMPIRICAL TEST SUITE: FONT WEIGHT & TABULAR SCAN ===\n');

// 1. SCAN SVG FILES FOR FONT WEIGHTS
const svgFiles = fs.readdirSync(PREVIEW_DIR).filter(f => f.endsWith('.svg'));
console.log('--- Scanning SVG files for font-weight > 500 ---');

svgFiles.forEach(file => {
  const filePath = path.join(PREVIEW_DIR, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  lines.forEach((line, idx) => {
    // Check font-weight attribute
    const match = line.match(/font-weight="([^"]+)"/);
    if (match) {
      const val = match[1];
      const num = parseInt(val, 10);
      const isBold = val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500);
      if (isBold) {
        // Is this in a BEFORE / legacy section or in the AFTER / OA section?
        console.log(`[SVG WEIGHT > 500] ${file}:${idx + 1} -> font-weight="${val}" | Line: ${line.trim()}`);
      }
    }
    // Also check style="...font-weight:..."
    const styleMatch = line.match(/font-weight:\s*([^;"]+)/);
    if (styleMatch) {
      const val = styleMatch[1].trim();
      const num = parseInt(val, 10);
      const isBold = val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500);
      if (isBold) {
        console.log(`[SVG STYLE WEIGHT > 500] ${file}:${idx + 1} -> font-weight: ${val} | Line: ${line.trim()}`);
      }
    }
  });
});

// 2. SCAN PREVIEW-SHOWCASE.HTML
console.log('\n--- Scanning preview-showcase.html for font-weight > 500 ---');
const htmlContent = fs.readFileSync(path.join(PREVIEW_DIR, 'preview-showcase.html'), 'utf-8');
const htmlLines = htmlContent.split('\n');
htmlLines.forEach((line, idx) => {
  // Check CSS font-weight
  const cssMatch = line.match(/font-weight:\s*([^;]+);/);
  if (cssMatch) {
    const val = cssMatch[1].trim();
    const num = parseInt(val, 10);
    if (val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500)) {
      console.log(`[HTML CSS WEIGHT > 500] preview-showcase.html:${idx + 1} -> font-weight: ${val} | Line: ${line.trim()}`);
    }
  }
  // Check inline style font-weight
  const inlineMatch = line.match(/style="[^"]*font-weight:\s*([^;"]+)/);
  if (inlineMatch) {
    const val = inlineMatch[1].trim();
    const num = parseInt(val, 10);
    if (val === 'bold' || val === 'bolder' || (!isNaN(num) && num > 500)) {
      console.log(`[HTML INLINE WEIGHT > 500] preview-showcase.html:${idx + 1} -> font-weight: ${val} | Line: ${line.trim()}`);
    }
  }
  // Check class occurrences like font-bold, font-semibold
  const classMatch = line.match(/class="[^"]*(font-bold|font-semibold|font-extrabold|font-black)[^"]*"/);
  if (classMatch) {
    console.log(`[HTML CLASS WEIGHT > 500] preview-showcase.html:${idx + 1} -> class contains ${classMatch[1]} | Line: ${line.trim()}`);
  }
});

// 3. SCAN COMPONENT TSX FILES
console.log('\n--- Scanning Preview TSX Components for font-weight > 500 ---');
const tsxFiles = fs.readdirSync(COMPONENT_DIR).filter(f => f.endsWith('.tsx'));
tsxFiles.forEach(file => {
  const filePath = path.join(COMPONENT_DIR, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  
  lines.forEach((line, idx) => {
    const classMatch = line.match(/(font-bold|font-semibold|font-extrabold|font-black|font-\[([6789]\d\d)\])/);
    if (classMatch) {
      console.log(`[TSX WEIGHT > 500] ${file}:${idx + 1} -> ${classMatch[0]} | Line: ${line.trim()}`);
    }
  });
});
