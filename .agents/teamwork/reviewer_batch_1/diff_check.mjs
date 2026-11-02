import { execSync } from 'child_process';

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

files.forEach(f => {
  const diff = execSync(`git diff HEAD -U0 -- ${f}`, { encoding: 'utf8' });
  const lines = diff.split('\n');
  const removed = lines.filter(l => l.startsWith('-') && !l.startsWith('---'));
  const added = lines.filter(l => l.startsWith('+') && !l.startsWith('+++'));
  console.log(`File: ${f} | Removed lines: ${removed.length} | Added lines: ${added.length}`);
});
