const { chromium } = require('E:/tutorial/founderdada/node_modules/playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/harva/.gemini/antigravity/brain/732d8f3d-70c9-4d9c-9550-c8ac2a13e905';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: 'dark'
  });
  const page = await context.newPage();

  console.log('Navigating in dark mode to http://localhost:3001...');
  await page.goto('http://localhost:3001', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Explicitly force dark class on html and hide cookie popup for clean captures
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
    // Hide cookie banner
    const cookieEl = document.querySelector('div[class*="fixed"][class*="bottom"]');
    if (cookieEl) cookieEl.style.display = 'none';
    const allFixed = document.querySelectorAll('div.fixed.bottom-4, div.fixed.bottom-0');
    allFixed.forEach(el => el.style.display = 'none');
  });
  await page.waitForTimeout(1000);

  // 1. Nostalgic Hug Dark Mode
  const hug = page.locator('#nostalgic-hug');
  if (await hug.count() > 0) {
    await hug.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await hug.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-nostalgic-hug.png') });
    console.log('Saved dark-nostalgic-hug.png');
  }

  // 2. Benefits Dark Mode
  const benefits = page.locator('#benefits');
  if (await benefits.count() > 0) {
    await benefits.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await benefits.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-benefits.png') });
    console.log('Saved dark-benefits.png');
  }

  // 3. Why Us Dark Mode
  const whyus = page.locator('#why-us');
  if (await whyus.count() > 0) {
    await whyus.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await whyus.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-whyus.png') });
    console.log('Saved dark-whyus.png');
  }

  // 4. Pricing Dark Mode
  const pricing = page.locator('#pricing');
  if (await pricing.count() > 0) {
    await pricing.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await pricing.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-pricing.png') });
    console.log('Saved dark-pricing.png');
  }

  // 5. How It Works Dark Mode
  const how = page.locator('#how-it-works');
  if (await how.count() > 0) {
    await how.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await how.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-howitworks.png') });
    console.log('Saved dark-howitworks.png');
  }

  // 6. Showcase Dark Mode
  const showcase = page.locator('#showcase');
  if (await showcase.count() > 0) {
    await showcase.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await showcase.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-showcase.png') });
    console.log('Saved dark-showcase.png');
  }

  // 7. CTA Dark Mode
  const cta = page.locator('#cta');
  if (await cta.count() > 0) {
    await cta.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await cta.screenshot({ path: path.join(ARTIFACT_DIR, 'dark-cta.png') });
    console.log('Saved dark-cta.png');
  }

  await browser.close();
  console.log('Dark mode captures complete!');
})().catch(err => {
  console.error(err);
  process.exit(1);
});
