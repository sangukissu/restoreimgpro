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

  // 1. Check Pricing Page: Comparison, FeatureDirectory, Guarantees
  console.log('Navigating to http://localhost:3001/pricing...');
  await page.goto('http://localhost:3001/pricing', { waitUntil: 'networkidle', timeout: 30000 });
  await page.evaluate(() => {
    const cookieEl = document.querySelector('div[class*="fixed"][class*="bottom"]');
    if (cookieEl) cookieEl.style.display = 'none';
  });
  await page.waitForTimeout(1000);

  const comp = page.locator('#comparison');
  if (await comp.count() > 0) {
    await comp.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await comp.screenshot({ path: path.join(ARTIFACT_DIR, 'revamped-comparison.png') });
    console.log('Saved revamped-comparison.png');
  }

  const feat = page.locator('section:has-text("Dashboard Features")');
  if (await feat.count() > 0) {
    await feat.first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await feat.first().screenshot({ path: path.join(ARTIFACT_DIR, 'revamped-feature-directory.png') });
    console.log('Saved revamped-feature-directory.png');
  }

  const guar = page.locator('#guarantees');
  if (await guar.count() > 0) {
    await guar.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await guar.screenshot({ path: path.join(ARTIFACT_DIR, 'revamped-guarantees.png') });
    console.log('Saved revamped-guarantees.png');
  }

  // 2. Check Family Memory Book FAQ
  console.log('Navigating to http://localhost:3001/family-memory-book...');
  await page.goto('http://localhost:3001/family-memory-book', { waitUntil: 'networkidle', timeout: 30000 });
  await page.evaluate(() => {
    const cookieEl = document.querySelector('div[class*="fixed"][class*="bottom"]');
    if (cookieEl) cookieEl.style.display = 'none';
  });
  await page.waitForTimeout(1000);

  const faq = page.locator('#faq, #faqs');
  if (await faq.count() > 0) {
    await faq.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await faq.screenshot({ path: path.join(ARTIFACT_DIR, 'revamped-memory-book-faq.png') });
    console.log('Saved revamped-memory-book-faq.png');
  }

  await browser.close();
  console.log('All verification captures complete!');
})().catch(console.error);
