import fs from 'node:fs';
import path from 'node:path';

const files = [
  // Route 1: /old-photo-restoration
  'app/old-photo-restoration/page.tsx',
  'components/old-photo-restoration/Hero.tsx',
  'components/old-photo-restoration/DamageTypes.tsx',
  'components/old-photo-restoration/HowItWorks.tsx',
  'components/old-photo-restoration/RealResults.tsx',
  'components/old-photo-restoration/RestorationGuide.tsx',
  'components/old-photo-restoration/Benefits.tsx',
  'components/old-photo-restoration/Comparison.tsx',
  'components/old-photo-restoration/FAQ.tsx',
  'components/old-photo-restoration/CTA.tsx',

  // Route 2: /colorize-photos
  'app/colorize-photos/page.tsx',
  'components/pages/colorize-hero.tsx',
  'components/pages/colorize-showcase-section.tsx',
  'components/pages/colorize-how-it-works.tsx',
  'components/pages/colorize-features-section.tsx',
  'components/pages/colorize-quality-section.tsx',
  'components/pages/colorize-faq-section.tsx',

  // Route 3: /ai-photo-animation
  'app/ai-photo-animation/page.tsx',
  'components/ai-photo-animation/hero.tsx',
  'components/ai-photo-animation/how-it-works.tsx',
  'components/ai-photo-animation/styles-grid.tsx',
  'components/ai-photo-animation/features.tsx',
  'components/ai-photo-animation/faq.tsx',

  // Route 4: /denoise-photos
  'app/denoise-photos/page.tsx',
  'components/pages/denoise-hero.tsx',
  'components/pages/denoise-showcase-section.tsx',
  'components/pages/denoise-how-it-works-section.tsx',
  'components/pages/denoise-features-section.tsx',
  'components/pages/denoise-technology-section.tsx',
  'components/pages/denoise-faq-section.tsx'
];

const bannedPatterns = [
  { name: 'Banned color classes (blue)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-blue-\d+/i },
  { name: 'Banned color classes (indigo)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-indigo-\d+/i },
  { name: 'Banned color classes (purple)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-purple-\d+/i },
  { name: 'Banned color classes (violet)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-violet-\d+/i },
  { name: 'Banned color classes (pink)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-pink-\d+/i },
  { name: 'Banned color classes (cyan)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-cyan-\d+/i },
  { name: 'Banned color classes (rose)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-rose-\d+/i },
  { name: 'Banned color classes (fuchsia)', regex: /(?:text|bg|border|from|to|via|ring|fill|stroke)-fuchsia-\d+/i },
  { name: 'Legacy brand orange (#FF4D00)', regex: /#ff4d00/i },
  { name: 'Legacy brand-orange token', regex: /\bbrand-orange\b/i },
  { name: 'Legacy bg-brand-bg', regex: /\bbg-brand-bg\b/i },
  { name: 'Legacy text-brand-black', regex: /\btext-brand-black\b/i },
  { name: 'Legacy bg-brand-surface', regex: /\bbg-brand-surface\b/i },
  { name: 'Banned font weight (semibold)', regex: /\bfont-semibold\b/ },
  { name: 'Banned font weight (bold)', regex: /\bfont-bold\b/ },
  { name: 'Banned font weight (extrabold)', regex: /\bfont-extrabold\b/ },
  { name: 'Banned font weight (black)', regex: /\bfont-black\b/ },
  { name: 'Banned font weight arbitrary (600-900)', regex: /\bfont-\[(?:600|700|800|850|900)\]/ },
  { name: 'Banned padding (p-1.5)', regex: /\bp-1\.5\b/ },
  { name: 'Banned padding (py-1.5)', regex: /\bpy-1\.5\b/ },
  { name: 'Banned padding (px-1.5)', regex: /\bpx-1\.5\b/ },
  { name: 'Banned gap (gap-1.5)', regex: /\bgap-1\.5\b/ }
];

console.log(`Starting independent audit across ${files.length} files...\n`);

let totalViolations = 0;
const fileResults = {};

for (const relPath of files) {
  const fullPath = path.resolve(relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`ERROR: File not found: ${relPath}`);
    totalViolations++;
    continue;
  }

  const content = fs.readFileSync(fullPath, 'utf8');
  const lines = content.split('\n');
  const violations = [];

  lines.forEach((line, idx) => {
    // If the line is an import statement or a comment describing banned tokens, skip
    // But check actual code and JSX
    for (const rule of bannedPatterns) {
      if (rule.regex.test(line)) {
        violations.push({
          line: idx + 1,
          rule: rule.name,
          text: line.trim()
        });
      }
    }
  });

  fileResults[relPath] = violations;
  if (violations.length > 0) {
    console.log(`❌ ${relPath}: ${violations.length} violations`);
    violations.forEach(v => {
      console.log(`   [L${v.line}] ${v.rule}: "${v.text.slice(0, 80)}"`);
    });
    totalViolations += violations.length;
  } else {
    console.log(`✅ ${relPath}: 0 violations`);
  }
}

console.log(`\n========================================`);
console.log(`Audit Complete. Total violations: ${totalViolations}`);
console.log(`========================================`);

if (totalViolations > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
