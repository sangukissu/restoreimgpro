import fs from 'node:fs';
import { execSync } from 'node:child_process';

const files = [
  'components/old-photo-restoration/Hero.tsx',
  'components/old-photo-restoration/DamageTypes.tsx',
  'components/old-photo-restoration/HowItWorks.tsx',
  'components/old-photo-restoration/RealResults.tsx',
  'components/old-photo-restoration/RestorationGuide.tsx',
  'components/old-photo-restoration/Benefits.tsx',
  'components/old-photo-restoration/Comparison.tsx',
  'components/old-photo-restoration/FAQ.tsx',
  'components/old-photo-restoration/CTA.tsx',
  'components/pages/colorize-hero.tsx',
  'components/pages/colorize-showcase-section.tsx',
  'components/pages/colorize-how-it-works.tsx',
  'components/pages/colorize-features-section.tsx',
  'components/pages/colorize-quality-section.tsx',
  'components/pages/colorize-faq-section.tsx',
  'components/ai-photo-animation/hero.tsx',
  'components/ai-photo-animation/how-it-works.tsx',
  'components/ai-photo-animation/styles-grid.tsx',
  'components/ai-photo-animation/features.tsx',
  'components/ai-photo-animation/faq.tsx',
  'components/pages/denoise-hero.tsx',
  'components/pages/denoise-showcase-section.tsx',
  'components/pages/denoise-how-it-works-section.tsx',
  'components/pages/denoise-features-section.tsx',
  'components/pages/denoise-technology-section.tsx',
  'components/pages/denoise-faq-section.tsx'
];

function extractTextLines(content) {
  // Strip import statements
  const lines = content.split('\n')
    .filter(l => !l.trim().startsWith('import '))
    .map(l => l.trim())
    .filter(Boolean);
  return lines;
}

let anyDiscrepancies = 0;

for (const f of files) {
  const current = fs.readFileSync(f, 'utf8');
  let head;
  try {
    head = execSync(`git show HEAD:${f.replace(/\\/g, '/')}`, { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
  } catch (err) {
    console.error(`Could not read HEAD:${f}`);
    continue;
  }

  // Check data arrays (e.g. faqs, steps, items, features, damageTypes)
  // Extract string literals of length >= 15 chars (sentences, titles, copy)
  const regex = /"([^"\\]{15,})"/g;
  const headStrings = new Set();
  let m;
  while ((m = regex.exec(head)) !== null) {
    // ignore className strings
    const str = m[1];
    if (!str.includes('flex ') && !str.includes('grid ') && !str.includes('bg-') && !str.includes('text-')) {
      headStrings.add(str);
    }
  }

  // Also check single quotes
  const regexSq = /'([^'\\]{15,})'/g;
  while ((m = regexSq.exec(head)) !== null) {
    const str = m[1];
    if (!str.includes('flex ') && !str.includes('grid ') && !str.includes('bg-') && !str.includes('text-')) {
      headStrings.add(str);
    }
  }

  const missing = [];
  for (const s of headStrings) {
    if (!current.includes(s)) {
      missing.push(s);
    }
  }

  if (missing.length > 0) {
    console.log(`⚠️ ${f}: ${missing.length} missing text strings!`);
    missing.forEach(s => console.log(`   - "${s.slice(0, 100)}"`));
    anyDiscrepancies += missing.length;
  } else {
    console.log(`✅ ${f}: 100% text copy preserved (${headStrings.size} copy strings checked)`);
  }
}

console.log(`\nText preservation audit finished. Total missing copy strings: ${anyDiscrepancies}`);
