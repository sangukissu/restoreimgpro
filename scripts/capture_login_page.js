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

  // Desktop Light Mode
  console.log('Navigating to http://localhost:3001/login (Desktop)...');
  await page.goto('http://localhost:3001/login', { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(2500);

  const destDesktopLight = path.join(ARTIFACT_DIR, 'revamped-login-desktop-light.png');
  await page.screenshot({ path: destDesktopLight, fullPage: false });
  console.log('Desktop Light screenshot saved to:', destDesktopLight);

  // Desktop Dark Mode
  await page.evaluate(() => {
    document.documentElement.classList.add('dark');
  });
  await page.waitForTimeout(1000);
  const destDesktopDark = path.join(ARTIFACT_DIR, 'revamped-login-desktop-dark.png');
  await page.screenshot({ path: destDesktopDark, fullPage: false });
  console.log('Desktop Dark screenshot saved to:', destDesktopDark);

  // Mobile Viewport (iPhone 14 / 390px)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => {
    document.documentElement.classList.remove('dark');
  });
  await page.waitForTimeout(1000);
  const destMobileLight = path.join(ARTIFACT_DIR, 'revamped-login-mobile-light.png');
  await page.screenshot({ path: destMobileLight, fullPage: false });
  console.log('Mobile Light screenshot saved to:', destMobileLight);

  await browser.close();
  console.log('Done captures!');
})();
