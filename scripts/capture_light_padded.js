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
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle', timeout: 30000 });
  await page.evaluate(() => {
    document.documentElement.classList.remove('dark');
    const cookieEl = document.querySelector('div[class*="fixed"][class*="bottom"]');
    if (cookieEl) cookieEl.style.display = 'none';
  });
  await page.waitForTimeout(1000);

  const hug = page.locator('#nostalgic-hug');
  if (await hug.count() > 0) {
    await hug.scrollIntoViewIfNeeded();
    await hug.screenshot({ path: path.join(ARTIFACT_DIR, 'light-nostalgic-hug-padded.png') });
    console.log('Saved light-nostalgic-hug-padded.png');
  }

  const benefits = page.locator('#benefits');
  if (await benefits.count() > 0) {
    await benefits.scrollIntoViewIfNeeded();
    await benefits.screenshot({ path: path.join(ARTIFACT_DIR, 'light-benefits-padded.png') });
    console.log('Saved light-benefits-padded.png');
  }

  const whyus = page.locator('#why-us');
  if (await whyus.count() > 0) {
    await whyus.scrollIntoViewIfNeeded();
    await whyus.screenshot({ path: path.join(ARTIFACT_DIR, 'light-whyus-padded.png') });
    console.log('Saved light-whyus-padded.png');
  }

  await browser.close();
  console.log('Light mode captures done');
})().catch(console.error);
