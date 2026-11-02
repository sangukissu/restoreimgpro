import { execSync } from 'child_process';

const files = [
  'app/login/login-form-client.tsx',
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
  const diff = execSync(`git diff HEAD -- ${f}`, { encoding: 'utf8' });
  console.log(`\n================== ${f} ==================`);
  const lines = diff.split('\n');
  lines.forEach(l => {
    if ((l.startsWith('-') && !l.startsWith('---')) || (l.startsWith('+') && !l.startsWith('+++'))) {
      // Filter out pure whitespace
      if (l.trim().length > 1) {
        console.log(l);
      }
    }
  });
});
