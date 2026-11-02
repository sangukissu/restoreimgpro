const { chromium } = require("E:/tutorial/founderdada/node_modules/playwright");

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3000/ai-photo-animation", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);

  // Capture full page screenshot
  await page.screenshot({ path: "C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905/animation-fullpage.png", fullPage: true });
  console.log("Full page captured");

  // Capture section by section
  const sections = await page.$$("main > *");
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    await s.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await s.screenshot({ path: `C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905/animation-sec-${i}.png` });
    console.log(`Section ${i} captured`);
  }

  await browser.close();
}

main().catch(console.error);
