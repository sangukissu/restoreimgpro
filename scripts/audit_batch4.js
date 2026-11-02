const fs = require("fs");
const path = require("path");

const files = [
  // 1. /about
  "app/about/page.tsx",

  // 2. /blog & /blog/[slug]
  "app/blog/page.tsx",
  "app/blog/[slug]/page.tsx",
  "components/blog-card.tsx",
  "components/blog-content-renderer.tsx",

  // 3. /compare & /compare/[slug]
  "app/compare/page.tsx",
  "app/compare/[slug]/page.tsx",
  "components/pages/compare-layout.tsx",

  // 4. /editorial-policy
  "app/editorial-policy/page.tsx",

  // 5. /guides & child guides
  "app/guides/page.tsx",
  "components/guides/guide-layout.tsx",
  "app/guides/choose-source-photos-for-likeness/page.tsx",
  "app/guides/family-photo-metadata-checklist/page.tsx",
  "app/guides/restore-only-vs-colorize/page.tsx",
  "app/guides/scan-family-photos-safely/page.tsx",
  "app/guides/subtle-vs-exaggerated-animation/page.tsx",
  "app/guides/why-ai-changes-faces/page.tsx",

  // 6. /methodology
  "app/methodology/page.tsx",

  // 7. /restoration-benchmark
  "app/restoration-benchmark/page.tsx"
];

const bannedWeightRegex = /font-(?:semibold|bold|extrabold|black|\[(?:600|650|700|750|800|850|900)\])/g;
const bannedPaddingRegex = /(?:^|\s|["`'])(?:p|px|py)-1\.5(?:$|\s|["`'])/g;

let totalViolations = 0;
let filesScanned = 0;
const perFileViolations = {};

for (const relPath of files) {
  if (!fs.existsSync(relPath)) {
    console.error(`File NOT FOUND: ${relPath}`);
    totalViolations++;
    continue;
  }
  filesScanned++;
  perFileViolations[relPath] = 0;
  const content = fs.readFileSync(relPath, "utf-8");
  const lines = content.split("\n");
  lines.forEach((line, idx) => {
    const colorMatches = line.match(/(?:bg|text|border|ring|from|to|via)-(?:blue|indigo|purple|violet|pink|cyan|fuchsia|rose|brand-orange|brand-bg|brand-surface|brand-black)(?:-\d+)?|#FF4D00/g);
    if (colorMatches) {
      console.log(`[COLOR] ${relPath}:${idx+1} -> ${colorMatches.join(", ")} | line: ${line.trim()}`);
      totalViolations++;
      perFileViolations[relPath]++;
    }
    const weightMatches = line.match(bannedWeightRegex);
    if (weightMatches) {
      console.log(`[WEIGHT] ${relPath}:${idx+1} -> ${weightMatches.join(", ")} | line: ${line.trim()}`);
      totalViolations++;
      perFileViolations[relPath]++;
    }
    const padMatches = line.match(bannedPaddingRegex);
    if (padMatches) {
      console.log(`[PADDING] ${relPath}:${idx+1} -> ${padMatches.join(", ")} | line: ${line.trim()}`);
      totalViolations++;
      perFileViolations[relPath]++;
    }
  });
}

console.log("\n--- PER FILE BREAKDOWN ---");
for (const [file, count] of Object.entries(perFileViolations)) {
  console.log(`${count === 0 ? "✅" : "❌"} ${file}: ${count} violations`);
}

console.log(`\nAudit complete: ${filesScanned} files scanned, ${totalViolations} violations found.`);

