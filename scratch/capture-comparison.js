const { chromium } = require("E:/tutorial/founderdada/node_modules/playwright");

async function main() {
  const browser = await chromium.launch();
  
  // Desktop Light
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto("http://localhost:3000/old-photo-restoration", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    const el = await page.$("#comparison");
    if (el) {
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await el.screenshot({ path: "C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905/comparison-desktop.png" });
      console.log("Desktop light captured");
    } else {
      console.log("#comparison not found");
    }

    // Desktop Dark
    await page.evaluate(() => document.documentElement.classList.add("dark"));
    await page.waitForTimeout(600);
    if (el) {
      await el.screenshot({ path: "C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905/comparison-dark.png" });
      console.log("Desktop dark captured");
    }
    await page.close();
  }

  // Mobile
  {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto("http://localhost:3000/old-photo-restoration", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);
    const el = await page.$("#comparison");
    if (el) {
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(1200);
      await el.screenshot({ path: "C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905/comparison-mobile.png" });
      console.log("Mobile captured");
    }
    await page.close();
  }

  await browser.close();
}

main().catch(console.error);
