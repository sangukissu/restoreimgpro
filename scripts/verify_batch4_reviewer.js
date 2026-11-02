const fs = require("fs");

const files = [
  "app/about/page.tsx",
  "app/blog/page.tsx",
  "app/blog/[slug]/page.tsx",
  "components/blog-card.tsx",
  "components/blog-content-renderer.tsx",
  "app/compare/page.tsx",
  "app/compare/[slug]/page.tsx",
  "components/pages/compare-layout.tsx",
  "app/editorial-policy/page.tsx",
  "app/guides/page.tsx",
  "components/guides/guide-layout.tsx",
  "app/guides/choose-source-photos-for-likeness/page.tsx",
  "app/guides/family-photo-metadata-checklist/page.tsx",
  "app/guides/restore-only-vs-colorize/page.tsx",
  "app/guides/scan-family-photos-safely/page.tsx",
  "app/guides/subtle-vs-exaggerated-animation/page.tsx",
  "app/guides/why-ai-changes-faces/page.tsx",
  "app/methodology/page.tsx",
  "app/restoration-benchmark/page.tsx"
];

// Regex targeting classNames or CSS styles
const classRegex = /className=["'`]([^"'`]+)["'`]/g;
const styleRegex = /style=\{([^}]+)\}/g;

const bannedColorToken = /\b(?:bg|text|border|ring|from|to|via|fill|stroke|shadow)-(?:blue|indigo|purple|violet|pink|cyan|fuchsia|rose)(?:-[a-z0-9]+)?\b/i;
const bannedHex = /#(?:305dde|296ff0|3ba6f1|1d4ed8|2563eb|3b82f6|60a5fa|8b5cf6|7c3aed|6366f1|a855f7|ec4899|f43f5e|fb7185|db2777|ff4d00)\b/i;
const bannedLegacyClass = /\b(?:brand-orange|brand-black|brand-bg|brand-surface)\b/i;
const bannedWeight = /\bfont-(?:semibold|bold|extrabold|black|\[(?:600|650|700|750|800|850|900)\])\b/;
const bannedPadding = /\b(?:p|px|py|pt|pb|pl|pr)-1\.5\b/;

let violations = 0;

for (const f of files) {
  const content = fs.readFileSync(f, "utf8");
  const lines = content.split("\n");
  lines.forEach((l, idx) => {
    // Check className matches
    let m;
    while ((m = classRegex.exec(l)) !== null) {
      const classStr = m[1];
      if (bannedColorToken.test(classStr)) {
        console.log(`[BANNED COLOR CLASS] ${f}:${idx+1} -> ${classStr}`);
        violations++;
      }
      if (bannedLegacyClass.test(classStr)) {
        console.log(`[LEGACY CLASS] ${f}:${idx+1} -> ${classStr}`);
        violations++;
      }
      if (bannedWeight.test(classStr)) {
        console.log(`[BANNED WEIGHT CLASS] ${f}:${idx+1} -> ${classStr}`);
        violations++;
      }
      if (bannedPadding.test(classStr)) {
        console.log(`[BANNED PADDING] ${f}:${idx+1} -> ${classStr}`);
        violations++;
      }
    }
    // Check hex
    if (bannedHex.test(l)) {
      console.log(`[BANNED HEX] ${f}:${idx+1} -> ${l.trim()}`);
      violations++;
    }
    // Check style weight
    if (/fontWeight\s*:\s*(?:["']?(?:600|700|800|900|bold|bolder|semibold)["']?|[6-9]\d{2})/.test(l)) {
      console.log(`[BANNED INLINE WEIGHT] ${f}:${idx+1} -> ${l.trim()}`);
      violations++;
    }
  });
}

console.log(`\nSpecific CSS/Token Audit Complete: ${violations} violations found.`);
