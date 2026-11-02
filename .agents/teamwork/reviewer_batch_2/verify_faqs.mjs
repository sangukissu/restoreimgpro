import fs from 'node:fs';
import { execSync } from 'node:child_process';

// Verify all FAQ files:
const faqFiles = [
  'components/old-photo-restoration/FAQ.tsx',
  'components/pages/colorize-faq-section.tsx',
  'components/ai-photo-animation/faq.tsx',
  'components/pages/denoise-faq-section.tsx'
];

console.log('--- Verifying FAQ Data Integrity across all 4 routes ---');

function getFaqItems(src) {
  const qMatches = [...src.matchAll(/question:\s*["'`]([\s\S]*?)["'`],/g)].map(m => m[1].trim());
  const aMatches = [...src.matchAll(/answer:\s*["'`]([\s\S]*?)["'`],/g)].map(m => m[1].trim());
  return { questions: qMatches, answers: aMatches };
}

let faqErrors = 0;

for (const f of faqFiles) {
  const curr = fs.readFileSync(f, 'utf8');
  const head = execSync(`git show HEAD:${f.replace(/\\/g, '/')}`, { encoding: 'utf8' });

  const headFaqs = getFaqItems(head);
  const currFaqs = getFaqItems(curr);

  console.log(`\nFile: ${f}`);
  console.log(`  HEAD: ${headFaqs.questions.length} Qs, ${headFaqs.answers.length} As`);
  console.log(`  CURR: ${currFaqs.questions.length} Qs, ${currFaqs.answers.length} As`);

  if (headFaqs.questions.length !== currFaqs.questions.length) {
    console.error(`  ❌ Question count mismatch in ${f}!`);
    faqErrors++;
  }
  if (headFaqs.answers.length !== currFaqs.answers.length) {
    console.error(`  ❌ Answer count mismatch in ${f}!`);
    faqErrors++;
  }

  for (let i = 0; i < headFaqs.questions.length; i++) {
    if (headFaqs.questions[i] !== currFaqs.questions[i]) {
      console.error(`  ❌ Question ${i + 1} mismatch!`);
      console.error(`     HEAD: ${headFaqs.questions[i]}`);
      console.error(`     CURR: ${currFaqs.questions[i]}`);
      faqErrors++;
    }
    if (headFaqs.answers[i] !== currFaqs.answers[i]) {
      console.error(`  ❌ Answer ${i + 1} mismatch!`);
      console.error(`     HEAD: ${headFaqs.answers[i]}`);
      console.error(`     CURR: ${currFaqs.answers[i]}`);
      faqErrors++;
    }
  }

  if (faqErrors === 0) {
    console.log(`  ✅ 100% exact match for all ${currFaqs.questions.length} FAQs!`);
  }
}

console.log(`\nFAQ Verification finished. Total errors: ${faqErrors}`);
