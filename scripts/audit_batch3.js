const fs = require("fs");
const path = require("path");

const files = [
  // Page 1: /ai-family-portrait
  "app/ai-family-portrait/page.tsx",
  "components/ai-family-portrait/hero.tsx",
  "components/ai-family-portrait/style-showcase.tsx",
  "components/ai-family-portrait/real-examples.tsx",
  "components/ai-family-portrait/styles-grid.tsx",
  "components/ai-family-portrait/pet-family-portraits.tsx",
  "components/ai-family-portrait/features.tsx",
  "components/ai-family-portrait/faq.tsx",
  "components/ai-family-portrait/final-cta.tsx",
  "components/family-portrait/quantity-selector.tsx",

  // Page 2: /add-person-to-photo
  "app/add-person-to-photo/page.tsx",
  "components/add-person/hero.tsx",
  "components/add-person/real-examples.tsx",
  "components/add-person/how-it-works.tsx",
  "components/add-person/guide.tsx",
  "components/add-person/harmonization-guide.tsx",
  "components/add-person/comparison.tsx",
  "components/add-person/faq.tsx",
  "components/add-person/use-cases.tsx",

  // Page 3: /remove-person-from-photo
  "app/remove-person-from-photo/page.tsx",
  "components/remove-person/hero.tsx",
  "components/remove-person/how-it-works.tsx",
  "components/remove-person/guide.tsx",
  "components/remove-person/use-cases.tsx",
  "components/remove-person/inpainting-guide.tsx",
  "components/remove-person/comparison.tsx",
  "components/remove-person/faq.tsx",

  // Page 4: /ai-christmas-family-photo
  "app/ai-christmas-family-photo/page.tsx",
  "components/ai-christmas-family-photo/section-label.tsx",
  "components/ai-christmas-family-photo/hero.tsx",
  "components/ai-christmas-family-photo/separate-photos-example.tsx",
  "components/ai-christmas-family-photo/who-its-for.tsx",
  "components/ai-christmas-family-photo/christmas-settings.tsx",
  "components/ai-christmas-family-photo/how-it-works.tsx",
  "components/ai-christmas-family-photo/copy-message.tsx",
  "components/ai-christmas-family-photo/choose-method.tsx",
  "components/ai-christmas-family-photo/card-guide.tsx",
  "components/ai-christmas-family-photo/final-cta.tsx"
];

const bannedWeightRegex = /font-(?:semibold|bold|extrabold|black|\[(?:600|650|700|750|800|850|900)\])/g;
const bannedPaddingRegex = /(?:^|\s|["`'])(?:p|px|py)-1\.5(?:$|\s|["`'])/g;

let totalViolations = 0;
let filesScanned = 0;

for (const relPath of files) {
  if (!fs.existsSync(relPath)) {
    console.error(`File NOT FOUND: ${relPath}`);
    totalViolations++;
    continue;
  }
  filesScanned++;
  const content = fs.readFileSync(relPath, "utf-8");
  const lines = content.split("\n");
  lines.forEach((line, idx) => {
    const colorMatches = line.match(/(?:bg|text|border|ring|from|to|via)-(?:blue|indigo|purple|violet|pink|cyan|fuchsia|rose|brand-orange|brand-bg|brand-surface|brand-black)(?:-\d+)?|#FF4D00/g);
    if (colorMatches) {
      console.log(`[COLOR] ${relPath}:${idx+1} -> ${colorMatches.join(", ")} | line: ${line.trim()}`);
      totalViolations++;
    }
    const weightMatches = line.match(bannedWeightRegex);
    if (weightMatches) {
      console.log(`[WEIGHT] ${relPath}:${idx+1} -> ${weightMatches.join(", ")} | line: ${line.trim()}`);
      totalViolations++;
    }
    const padMatches = line.match(bannedPaddingRegex);
    if (padMatches) {
      console.log(`[PADDING] ${relPath}:${idx+1} -> ${padMatches.join(", ")} | line: ${line.trim()}`);
      totalViolations++;
    }
  });
}

console.log(`\nAudit complete: ${filesScanned} files scanned, ${totalViolations} violations found.`);
