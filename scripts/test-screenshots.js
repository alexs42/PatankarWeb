/**
 * Visual regression test — screenshots of all pages × 4 variants × 3 viewports
 * Uses puppeteer-core with system Chromium
 */
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:4500';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'tests', 'screenshots');
const VARIANTS = ['A', 'B', 'C', 'D'];
const PAGES = [
  { name: 'home', path: '/' },
  { name: 'people', path: '/people.html' },
  { name: 'publications', path: '/publications.html' },
  { name: 'opportunities', path: '/opportunities.html' },
  { name: 'news', path: '/news.html' },
  { name: 'variants', path: '/variants' }
];
const VIEWPORTS = [
  { name: 'desktop', width: 1920, height: 1080 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 375, height: 812 }
];

async function run() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium-browser',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true
  });

  const page = await browser.newPage();
  const errors = [];
  let total = 0;
  let success = 0;

  // Screenshot the variants landing page first
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(BASE_URL + '/variants', { waitUntil: 'networkidle0', timeout: 15000 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'variants-landing.png'), fullPage: true });
  console.log('[OK] variants-landing.png');
  total++; success++;

  for (const variant of VARIANTS) {
    for (const vp of VIEWPORTS) {
      for (const pg of PAGES) {
        if (pg.name === 'variants') continue; // already done
        total++;
        const url = `${BASE_URL}${pg.path}?theme=${variant}`;
        const filename = `${pg.name}-${variant}-${vp.name}.png`;

        try {
          await page.setViewport({ width: vp.width, height: vp.height });
          await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
          // Wait a bit for CSS variant to load
          await new Promise(r => setTimeout(r, 500));
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, filename),
            fullPage: true
          });

          // Check for JS errors
          const jsErrors = await page.evaluate(() => {
            return window.__errors || [];
          });

          // Check if data loaded
          const dataLoaded = await page.evaluate(() => {
            return typeof window.LAB_DATA !== 'undefined';
          });

          if (!dataLoaded) {
            errors.push(`[WARN] ${filename}: LAB_DATA not loaded`);
            console.log(`[WARN] ${filename}: LAB_DATA not loaded`);
          } else {
            console.log(`[OK] ${filename}`);
            success++;
          }
        } catch (err) {
          errors.push(`[FAIL] ${filename}: ${err.message}`);
          console.log(`[FAIL] ${filename}: ${err.message}`);
        }
      }
    }
  }

  await browser.close();

  console.log(`\n--- Results ---`);
  console.log(`Total: ${total}, Success: ${success}, Issues: ${errors.length}`);
  if (errors.length > 0) {
    console.log('\nIssues:');
    errors.forEach(e => console.log('  ' + e));
  }

  // Write summary
  fs.writeFileSync(
    path.join(SCREENSHOT_DIR, 'test-summary.json'),
    JSON.stringify({ total, success, errors, timestamp: new Date().toISOString() }, null, 2)
  );
}

run().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
