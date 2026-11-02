import fs from 'fs';

console.log('=== SCANNING DESIGN.MD FOR FONT WEIGHT VIOLATIONS ===\n');

const content = fs.readFileSync('E:/tutorial/restoreimgpro/design.md', 'utf-8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  const match = line.match(/\b(font-bold|font-semibold|font-extrabold|font-black)\b/);
  if (match) {
    console.log(`design.md:${idx + 1} -> ${match[0]} | ${line.trim()}`);
  }
});
