/**
 * Visual regression & smoke test
 * Screenshots all pages x 4 variants x 3 viewports + validates:
 *   - LAB_DATA loads
 *   - No uncaught JS errors
 *   - No failed network requests (images, CSS, JS)
 *   - All internal links resolve to real pages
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

// Pages that exist on disk (for link validation)
const VALID_PAGES = new Set([
  '/', '', 'index.html', 'people.html', 'publications.html',
  'opportunities.html', 'news.html'
]);

async function run() {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium-browser',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
    headless: true
  });

  const page = await browser.newPage();
  const errors = [];
  const warnings = [];
  let total = 0;
  let success = 0;

  // --- Pass 1: Internal link validation (once, on variant B) ---
  console.log('=== Internal Link Validation ===');
  await page.setViewport({ width: 1920, height: 1080 });

  for (var pg of PAGES) {
    if (pg.name === 'variants') continue;
    var url = BASE_URL + pg.path + '?theme=B';
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise(function(r) { setTimeout(r, 300); });

    var brokenLinks = await page.evaluate(function(validPages) {
      var broken = [];
      var links = document.querySelectorAll('a[href]');
      links.forEach(function(a) {
        var href = a.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) return;
        var pageName = href.split('?')[0].split('#')[0];
        if (pageName && !validPages.includes(pageName)) {
          broken.push({ href: href, text: (a.textContent || '').substring(0, 40) });
        }
      });
      return broken;
    }, Array.from(VALID_PAGES));

    if (brokenLinks.length > 0) {
      brokenLinks.forEach(function(link) {
        var msg = '[BROKEN LINK] ' + pg.name + ': "' + link.text + '" -> ' + link.href;
        errors.push(msg);
        console.log(msg);
      });
    } else {
      console.log('[OK] ' + pg.name + ': all internal links valid');
    }
  }

  // --- Pass 2: Screenshot all pages x variants x viewports ---
  console.log('\n=== Screenshots & Runtime Checks ===');

  // Screenshot variants landing page
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(BASE_URL + '/variants', { waitUntil: 'networkidle0', timeout: 15000 });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'variants-landing.png'), fullPage: true });
  console.log('[OK] variants-landing.png');
  total++; success++;

  for (var vi = 0; vi < VARIANTS.length; vi++) {
    var variant = VARIANTS[vi];
    for (var vpi = 0; vpi < VIEWPORTS.length; vpi++) {
      var vp = VIEWPORTS[vpi];
      for (var pi = 0; pi < PAGES.length; pi++) {
        var pg = PAGES[pi];
        if (pg.name === 'variants') continue;
        total++;
        var url = BASE_URL + pg.path + '?theme=' + variant;
        var filename = pg.name + '-' + variant + '-' + vp.name + '.png';
        var pageErrors = [];
        var failedRequests = [];

        // Collect JS errors
        var errorHandler = function(err) { pageErrors.push(err.message); };
        page.on('pageerror', errorHandler);

        // Collect failed network requests
        var requestFailHandler = function(req) {
          var resUrl = req.url();
          // Ignore data URIs and favicon
          if (resUrl.startsWith('data:') || resUrl.includes('favicon')) return;
          failedRequests.push(req.url());
        };
        page.on('requestfailed', requestFailHandler);

        try {
          await page.setViewport({ width: vp.width, height: vp.height });
          await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
          await new Promise(function(r) { setTimeout(r, 500); });
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, filename),
            fullPage: true
          });

          // Check data loaded
          var dataLoaded = await page.evaluate(function() {
            return typeof window.LAB_DATA !== 'undefined';
          });

          var issues = [];
          if (!dataLoaded) issues.push('LAB_DATA not loaded');
          if (pageErrors.length > 0) issues.push('JS errors: ' + pageErrors.join('; '));
          if (failedRequests.length > 0) issues.push('Failed requests: ' + failedRequests.join(', '));

          if (issues.length > 0) {
            var msg = '[FAIL] ' + filename + ': ' + issues.join(' | ');
            errors.push(msg);
            console.log(msg);
          } else {
            console.log('[OK] ' + filename);
            success++;
          }
        } catch (err) {
          var msg = '[FAIL] ' + filename + ': ' + err.message;
          errors.push(msg);
          console.log(msg);
        }

        // Remove listeners for next iteration
        page.off('pageerror', errorHandler);
        page.off('requestfailed', requestFailHandler);
      }
    }
  }

  await browser.close();

  console.log('\n--- Results ---');
  console.log('Total: ' + total + ', Success: ' + success + ', Failures: ' + errors.length);
  if (errors.length > 0) {
    console.log('\nFailures:');
    errors.forEach(function(e) { console.log('  ' + e); });
  }
  if (warnings.length > 0) {
    console.log('\nWarnings:');
    warnings.forEach(function(w) { console.log('  ' + w); });
  }

  // Write summary
  fs.writeFileSync(
    path.join(SCREENSHOT_DIR, 'test-summary.json'),
    JSON.stringify({
      total: total,
      success: success,
      failures: errors.length,
      errors: errors,
      warnings: warnings,
      timestamp: new Date().toISOString()
    }, null, 2)
  );

  // Exit with failure code if any errors
  if (errors.length > 0) process.exit(1);
}

run().catch(function(err) {
  console.error('Fatal:', err);
  process.exit(1);
});
