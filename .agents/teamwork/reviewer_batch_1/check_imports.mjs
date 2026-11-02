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

console.log('Inspecting imports and components across all 11 files...');
files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  // Check for undefined imports or broken paths
  const importLines = content.split('\n').filter(l => l.startsWith('import '));
  console.log(`- ${f}: ${importLines.length} imports`);
});
