const fs = require("fs");
const path = require("path");

const files = [
  // 1. Dashboard Hub
  "app/dashboard/layout.tsx",
  "app/dashboard/page.tsx",
  "components/dashboard/dashboard-home.tsx",
  "components/dashboard/app-sidebar.tsx",
  "components/dashboard/payment-controller.tsx",

  // 2. Workspace Views
  "app/dashboard/restore/page.tsx",
  "components/dashboard-client.tsx",
  "components/image-comparison.tsx",
  "components/animate-dashboard-client.tsx",
  "components/nostalgic-hug-client.tsx",
  "components/family-portrait-dashboard-client.tsx",
  "components/family-portrait-client.tsx",
  "components/add-person-dashboard-client.tsx",
  "components/add-person-client.tsx",
  "components/remove-person-dashboard-client.tsx",
  "components/remove-person-client.tsx",
  "app/dashboard/animate/page.tsx",
  "app/dashboard/family-portrait/page.tsx",
  "app/dashboard/add-person/page.tsx",
  "app/dashboard/remove-person/page.tsx",
  "app/dashboard/nostalgic-hug/page.tsx",
  "app/dashboard/my-media/page.tsx",
  "app/dashboard/referrals/page.tsx",
  "components/referral-dashboard.tsx",

  // 3. Ancillary Customer-Facing Pages
  "app/terms/page.tsx",
  "app/privacy/page.tsx",
  "app/refunds/page.tsx",
  "app/examples/page.tsx",
  "app/features/page.tsx",
  "app/referral/page.tsx",
  "components/referral-public-page.tsx"
];

const bannedWeightRegex = /font-(?:semibold|bold|extrabold|black|\[(?:600|650|700|750|800|850|900)\])/g;
const bannedPaddingRegex = /(?:^|\s|["`'])(?:p|px|py)-1\.5(?:$|\s|["`'])/g;

let totalViolations = 0;
let filesScanned = 0;
const perFileViolations = {};

for (const relPath of files) {
  if (!fs.existsSync(relPath)) {
    console.log(`[OPTIONAL/NOT FOUND]: ${relPath}`);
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
