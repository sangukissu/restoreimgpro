const { chromium } = require('E:/tutorial/founderdada/node_modules/playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: 'light'
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3001/family-memory-book...');
  await page.goto('http://localhost:3001/family-memory-book', { waitUntil: 'networkidle', timeout: 30000 });
  await page.evaluate(() => {
    const cookieEl = document.querySelector('div[class*="fixed"][class*="bottom"]');
    if (cookieEl) cookieEl.style.display = 'none';
  });
  await page.waitForTimeout(1000);

  const cross = page.locator('section:has-text("Ecosystem")');
  if (await cross.count() > 0) {
    await cross.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await cross.first().screenshot({ path: path.join(ARTIFACT_DIR, 'revamped-cross-sell.png') });
    console.log('Saved revamped-cross-sell.png');
  }

  await browser.close();
  console.log('Done');
})().catch(console.error);
