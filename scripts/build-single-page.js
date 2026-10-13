#!/usr/bin/env node
/**
 * Build a single, self-contained HTML file of the Patankar Lab website.
 *
 * The regular site in `site/` is five HTML pages that share one stylesheet set,
 * one data file (`site/js/data.js`) and one script (`site/js/main.js`). This
 * script folds all of that into ONE file that can be emailed or downloaded and
 * opened directly in a browser with no server:
 *
 *   - The five pages become five sections of one document. The navigation bar
 *     switches between them (via the URL hash, e.g. `#publications`).
 *   - All CSS and JavaScript are inlined.
 *   - Every image is embedded as a base64 data URI. When the optional `sharp`
 *     package is installed, images are first resized and recompressed so the
 *     output stays small; without it, the original image bytes are embedded.
 *   - The four design variants (A-D) are all included. A small floating
 *     switcher in the corner lets the reader compare them live, and
 *     `?theme=A` in the URL still selects one on load.
 *
 * Only the Google Fonts stylesheet is still fetched from the network, because
 * the fonts are not part of this repository. Without internet access the page
 * falls back to the system fonts named in each theme.
 *
 * Usage:   node scripts/build-single-page.js            (or: npm run build:single)
 * Output:  dist/patankar-lab-website.html
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const OUT_DIR = path.join(ROOT, 'dist');
const OUT_FILE = path.join(OUT_DIR, 'patankar-lab-website.html');

let sharp = null;
try { sharp = require('sharp'); } catch (e) { sharp = null; }

// Page order and the hash each page is reached by.
const PAGES = [
  { id: 'home',          file: 'index.html' },
  { id: 'people',        file: 'people.html' },
  { id: 'publications',  file: 'publications.html' },
  { id: 'opportunities', file: 'opportunities.html' },
  { id: 'news',          file: 'news.html' }
];

// Names shown in the floating design switcher (same as the /variants page).
const VARIANTS = [
  { id: 'A', name: 'Emerald Academic',       blurb: 'Warm greens with serif elegance. Classic academic feel with modern touches.' },
  { id: 'B', name: 'Deep Science',           blurb: 'Dark midnight with electric blue accents. Cinematic and data-forward.' },
  { id: 'C', name: 'Clinical Modern',        blurb: 'Clean whites with UW cardinal red. Professional and clinical.' },
  { id: 'D', name: 'Cabinet of Curiosities', blurb: 'Rich charcoal with antique gold. Scholarly and distinguished.' }
];

// How each image group is resized/recompressed when `sharp` is available.
// Widths are chosen for the largest size at which the site displays them
// (hero: full-bleed background; theme cards: ~500 px wide; avatars: 180 px),
// doubled for high-density screens.
const IMAGE_RULES = [
  { match: /^images\/hero\//,   maxWidth: 1600, quality: 80 },
  { match: /^images\/themes\//, maxWidth: 1000, quality: 78 },
  { match: /^images\/team\//,   maxWidth: 400,  quality: 85 }
];

// Images that are deliberately NOT embedded. The team placeholder is an SVG
// saved with a .png extension; browsers cannot decode it as an image, so the
// live site falls back to the person's initials. The single page does the same
// by leaving this path unresolved.
const SKIP_INLINE = new Set(['images/team/placeholder.png']);

// ─── Helpers ──────────────────────────────────────────────────────────────

function read(rel) {
  return fs.readFileSync(path.join(SITE, rel), 'utf8');
}

function assertNoTerminator(text, terminator, label) {
  if (new RegExp('</' + terminator, 'i').test(text)) {
    throw new Error(`${label} contains "</${terminator}", which would end the inline block early.`);
  }
}

function sniffMime(buf) {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) return 'image/png';
  if (buf.length >= 3 && buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return 'image/jpeg';
  if (buf.length >= 6 && buf.slice(0, 6).toString('ascii') === 'GIF87a') return 'image/gif';
  if (buf.length >= 6 && buf.slice(0, 6).toString('ascii') === 'GIF89a') return 'image/gif';
  if (buf.length >= 12 && buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  const head = buf.slice(0, 512).toString('utf8').trimStart();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return 'image/svg+xml';
  return null;
}

function formatKB(bytes) {
  return (bytes / 1024).toFixed(0) + ' KB';
}

/** Collect every `images/...` path referenced by the pages or the data file. */
function collectImagePaths(htmlPages, dataJs) {
  const re = /images\/[A-Za-z0-9_\-./]+?\.(?:png|jpe?g|gif|webp|svg)/g;
  const found = new Set();
  for (const html of htmlPages) for (const m of html.matchAll(re)) found.add(m[0]);
  for (const m of dataJs.matchAll(re)) found.add(m[0]);
  return [...found].sort();
}

/** Return { dataUri, originalBytes, embeddedBytes, note } for one image. */
async function encodeImage(rel) {
  const abs = path.join(SITE, rel);
  const original = fs.readFileSync(abs);
  const mime = sniffMime(original);
  if (!mime) throw new Error(`Unrecognised image format: ${rel}`);

  if (mime === 'image/svg+xml' || !sharp) {
    return {
      dataUri: `data:${mime};base64,${original.toString('base64')}`,
      originalBytes: original.length,
      embeddedBytes: original.length,
      note: mime === 'image/svg+xml' ? 'svg, embedded as-is' : 'embedded as-is (sharp not installed)'
    };
  }

  const rule = IMAGE_RULES.find(r => r.match.test(rel)) || { maxWidth: 1600, quality: 80 };
  const image = sharp(original, { failOn: 'none' }).rotate(); // honour EXIF orientation
  const stats = await image.clone().stats();
  let pipeline = image.resize({ width: rule.maxWidth, withoutEnlargement: true });
  let outMime;
  let out;
  if (stats.isOpaque) {
    out = await pipeline.flatten({ background: '#ffffff' }).jpeg({ quality: rule.quality, progressive: true, mozjpeg: true }).toBuffer();
    outMime = 'image/jpeg';
  } else {
    out = await pipeline.png({ compressionLevel: 9, palette: false }).toBuffer();
    outMime = 'image/png';
  }
  return {
    dataUri: `data:${outMime};base64,${out.toString('base64')}`,
    originalBytes: original.length,
    embeddedBytes: out.length,
    note: `${outMime.replace('image/', '')}, max ${rule.maxWidth}px`
  };
}

/** Pull the page body (between </nav> and <footer>) out of one site page. */
function extractPageBody(html, file) {
  const start = html.indexOf('</nav>');
  const end = html.indexOf('<footer');
  if (start === -1 || end === -1 || end < start) {
    throw new Error(`${file}: could not find the </nav> ... <footer> region.`);
  }
  return html.slice(start + '</nav>'.length, end).trim();
}

function extractBetween(html, startTag, endTag, file) {
  const s = html.indexOf(startTag);
  const e = html.indexOf(endTag, s);
  if (s === -1 || e === -1) throw new Error(`${file}: could not find ${startTag} ... ${endTag}.`);
  return html.slice(s, e + endTag.length);
}

function extractMeta(html, name) {
  const m = html.match(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`, 'i'));
  return m ? m[1] : '';
}

/** Rewrite page links to hashes and image sources to deferred data-src. */
function rewriteMarkup(fragment) {
  const fileToId = Object.fromEntries(PAGES.map(p => [p.file, p.id]));
  return fragment
    .replace(/href="(index|people|publications|opportunities|news)\.html"/g, (m, name) => `href="#${fileToId[name + '.html']}"`)
    .replace(/\ssrc="(images\/[^"]+)"/g, ' data-src="$1"');
}

/** Merge the Google Fonts @import URLs of all variants into one <link>. */
function collectFontFamilies(variantCss) {
  const families = new Set();
  for (const css of variantCss) {
    for (const m of css.matchAll(/@import\s+url\(['"]?(https:\/\/fonts\.googleapis\.com\/css2\?[^'")]+)['"]?\)\s*;?/g)) {
      const url = new URL(m[1]);
      for (const fam of url.searchParams.getAll('family')) families.add(fam);
    }
  }
  if (families.size === 0) return null;
  const params = [...families].map(f => 'family=' + encodeURIComponent(f).replace(/%20/g, '+').replace(/%3A/g, ':').replace(/%2C/g, ',').replace(/%3B/g, ';').replace(/%40/g, '@'));
  return `https://fonts.googleapis.com/css2?${params.join('&')}&display=swap`;
}

function stripImports(css) {
  return css.replace(/^\s*@import[^;]+;\s*$/gm, '').trim();
}

function readDefaultVariant(mainJs) {
  const m = mainJs.match(/const\s+DEFAULT_VARIANT\s*=\s*'([A-D])'/);
  return m ? m[1] : 'B';
}

// ─── Single-page additions (CSS + JS that exist only in this build) ───────

const SINGLE_PAGE_CSS = `
/* ─── Single-file build: page switching and design switcher ─────────── */
.page[hidden] { display: none; }
.variant-picker {
  position: fixed; right: 1rem; bottom: 1rem; z-index: 200;
  background: rgba(17, 24, 39, 0.94); color: #F9FAFB;
  border: 1px solid rgba(255,255,255,0.12); border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.35);
  font-family: Inter, system-ui, -apple-system, 'Segoe UI', sans-serif; font-size: 0.8rem;
  max-width: calc(100vw - 2rem);
}
.variant-picker__header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.6rem 0.9rem; }
.variant-picker__title { font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.7rem; color: #D1D5DB; }
.variant-picker__toggle { background: none; border: none; color: #9CA3AF; cursor: pointer; font-size: 0.75rem; padding: 0.2rem 0.4rem; border-radius: 6px; }
.variant-picker__toggle:hover { color: #fff; background: rgba(255,255,255,0.08); }
.variant-picker__body { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.4rem; padding: 0 0.9rem 0.9rem; }
.variant-picker.collapsed .variant-picker__body { display: none; }
.variant-picker__btn {
  display: flex; align-items: center; gap: 0.6rem; text-align: left;
  background: rgba(255,255,255,0.05); color: #E5E7EB; border: 1px solid rgba(255,255,255,0.12);
  border-radius: 8px; padding: 0.5rem 0.7rem; cursor: pointer; font: inherit; line-height: 1.3;
}
.variant-picker__btn:hover { background: rgba(255,255,255,0.12); }
.variant-picker__btn.active { border-color: #60A5FA; background: rgba(59,130,246,0.25); color: #fff; }
.variant-picker__letter {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 1.6rem; height: 1.6rem; border-radius: 50%; font-weight: 700; color: #fff;
}
.variant-picker__letter--A { background: #1B6B3A; }
.variant-picker__letter--B { background: #3B82F6; }
.variant-picker__letter--C { background: #C5050C; }
.variant-picker__letter--D { background: #D4A853; color: #1C1A17; }
.variant-picker__name { font-weight: 500; }
@media (max-width: 480px) {
  .variant-picker { right: 0.5rem; left: 0.5rem; bottom: 0.5rem; max-width: none; }
  .variant-picker__body { grid-template-columns: 1fr 1fr; }
  .variant-picker__name { display: none; }
}
@media print { .variant-picker { display: none; } }
`;

// This runs AFTER data.js and main.js, so it can adjust the functions that
// main.js defined for the multi-page site.
const SINGLE_PAGE_JS = `
// ─── Single-file build runtime ─────────────────────────────────────────────
(function () {
  var ASSETS = __ASSETS__;
  var PAGE_IDS = __PAGE_IDS__;

  // Images: resolve "images/..." paths to the embedded data URIs. Paths that
  // were not embedded (the team placeholder) fall back to initials, exactly as
  // the live site does when a photo cannot be loaded.
  function resolveSrc(src, alt) {
    if (!src || /^(data:|https?:)/.test(src)) return src;
    if (ASSETS[src]) return ASSETS[src];
    return alt ? makeInitialsPlaceholder(alt) : src;
  }

  var originalEl = el;
  el = function (tag, attrs, children) {
    if (attrs && typeof attrs.src === 'string') {
      attrs = Object.assign({}, attrs, { src: resolveSrc(attrs.src, attrs.alt) });
    }
    return originalEl(tag, attrs, children);
  };

  function hydrateStaticImages() {
    document.querySelectorAll('img[data-src]').forEach(function (img) {
      img.src = resolveSrc(img.getAttribute('data-src'), img.getAttribute('alt'));
      img.removeAttribute('data-src');
    });
  }

  // Themes: all four variant stylesheets are inline; enable exactly one.
  loadVariantCSS = function (variant) {
    document.querySelectorAll('style[data-variant]').forEach(function (s) {
      s.media = (s.getAttribute('data-variant') === variant) ? 'all' : 'not all';
    });
    document.documentElement.setAttribute('data-variant', variant);
    document.querySelectorAll('.variant-picker__btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-variant') === variant);
    });
    try {
      var u = new URL(window.location.href);
      u.searchParams.set('theme', variant);
      history.replaceState(null, '', u.href);
    } catch (e) { /* file:// pages may not allow history updates; harmless */ }
  };

  function initVariantPicker() {
    var picker = document.getElementById('variant-picker');
    if (!picker) return;
    picker.addEventListener('click', function (e) {
      var btn = e.target.closest('.variant-picker__btn');
      if (btn) { loadVariantCSS(btn.getAttribute('data-variant')); return; }
      if (e.target.closest('.variant-picker__toggle')) {
        picker.classList.toggle('collapsed');
        var t = picker.querySelector('.variant-picker__toggle');
        t.textContent = picker.classList.contains('collapsed') ? 'Show' : 'Hide';
      }
    });
  }

  // Pages: one section per original page, chosen by the URL hash.
  function showPage(id) {
    document.querySelectorAll('.page').forEach(function (p) {
      p.hidden = (p.getAttribute('data-page') !== id);
    });
    document.querySelectorAll('.nav__links a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + id);
    });
  }

  function route() {
    var hash = (window.location.hash || '').replace(/^#/, '');
    var target = null;
    var pageId;
    if (PAGE_IDS.indexOf(hash) !== -1) {
      pageId = hash;
    } else {
      target = hash ? document.getElementById(hash) : null;
      var owner = target ? target.closest('.page') : null;
      pageId = owner ? owner.getAttribute('data-page') : PAGE_IDS[0];
    }
    showPage(pageId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      var html = document.documentElement;
      var prev = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      html.style.scrollBehavior = prev;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateStaticImages();
    renderHeroInfo();
    renderThemes('themes-container');
    renderTeamPreview('team-preview');
    renderMission('mission-text');
    renderNewsPreview('news-preview');
    renderPeopleSection('people-container');
    renderPublications('publications-container');
    renderOpportunities('opportunities-container');
    renderNews('news-container');
    initVariantPicker();
    loadVariantCSS(getVariant());
    route();
    window.addEventListener('hashchange', route);
    requestAnimationFrame(function () { initScrollReveal(); });
  });
})();
`;

// ─── Build ────────────────────────────────────────────────────────────────

async function build() {
  const started = Date.now();

  const pagesHtml = PAGES.map(p => ({ ...p, html: read(p.file) }));
  const indexHtml = pagesHtml[0].html;
  const dataJs = read('js/data.js');
  const mainJs = read('js/main.js');
  const mainCss = read('css/main.css');
  const responsiveCss = read('css/responsive.css');
  const variantCss = VARIANTS.map(v => ({ ...v, css: read(`css/variant-${v.id}.css`) }));

  [dataJs, mainJs].forEach((t, i) => assertNoTerminator(t, 'script', ['data.js', 'main.js'][i]));
  [mainCss, responsiveCss, ...variantCss.map(v => v.css)].forEach((t, i) => assertNoTerminator(t, 'style', 'stylesheet #' + i));

  // Images
  const imagePaths = collectImagePaths(pagesHtml.map(p => p.html), dataJs);
  const assets = {};
  const report = [];
  for (const rel of imagePaths) {
    if (SKIP_INLINE.has(rel)) { report.push({ rel, note: 'not embedded (initials fallback)' }); continue; }
    if (!fs.existsSync(path.join(SITE, rel))) { report.push({ rel, note: 'MISSING on disk' }); continue; }
    const enc = await encodeImage(rel);
    assets[rel] = enc.dataUri;
    report.push({ rel, originalBytes: enc.originalBytes, embeddedBytes: enc.embeddedBytes, note: enc.note });
  }

  // Shared chrome from the home page
  const nav = rewriteMarkup(extractBetween(indexHtml, '<nav class="nav">', '</nav>', 'index.html'));
  const footer = rewriteMarkup(extractBetween(indexHtml, '<footer class="footer">', '</footer>', 'index.html'));
  const title = (indexHtml.match(/<title>([^<]*)<\/title>/) || [, 'Patankar Lab'])[1];
  const description = extractMeta(indexHtml, 'description');

  // Page sections
  const sections = pagesHtml.map(p => {
    const body = rewriteMarkup(extractPageBody(p.html, p.file));
    return `<div class="page" id="page-${p.id}" data-page="${p.id}"${p.id === PAGES[0].id ? '' : ' hidden'}>\n${body}\n</div>`;
  }).join('\n\n');

  // Styles
  const fontsHref = collectFontFamilies(variantCss.map(v => v.css));
  const variantStyleBlocks = variantCss.map(v =>
    `<style data-variant="${v.id}" media="not all">\n${stripImports(v.css)}\n</style>`
  ).join('\n');

  const defaultVariant = readDefaultVariant(mainJs);

  // Design switcher markup
  const pickerButtons = VARIANTS.map(v =>
    `      <button type="button" class="variant-picker__btn" data-variant="${v.id}" title="${v.blurb}">` +
    `<span class="variant-picker__letter variant-picker__letter--${v.id}">${v.id}</span>` +
    `<span class="variant-picker__name">${v.name}</span></button>`
  ).join('\n');
  const picker = `<aside class="variant-picker" id="variant-picker" aria-label="Design variant switcher">
    <div class="variant-picker__header">
      <span class="variant-picker__title">Design preview</span>
      <button type="button" class="variant-picker__toggle">Hide</button>
    </div>
    <div class="variant-picker__body">
${pickerButtons}
    </div>
  </aside>`;

  const assetsJson = JSON.stringify(assets).replace(/<\//g, '<\\/');
  const runtimeJs = SINGLE_PAGE_JS
    .replace('__ASSETS__', assetsJson)
    .replace('__PAGE_IDS__', JSON.stringify(PAGES.map(p => p.id)));

  const headScript = `<script>
(function () {
  var m = /[?&]theme=([A-Da-d])(?:&|$)/.exec(window.location.search);
  var v = m ? m[1].toUpperCase() : '${defaultVariant}';
  var s = document.querySelector('style[data-variant="' + v + '"]');
  if (s) s.media = 'all';
  document.documentElement.setAttribute('data-variant', v);
})();
</script>`;

  const generatedOn = new Date().toISOString().slice(0, 10);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <!-- Self-contained preview build of the Patankar Lab website (generated ${generatedOn} by scripts/build-single-page.js). -->
${fontsHref ? `  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${fontsHref}">` : ''}
  <style id="main-css">
${mainCss}
  </style>
  <style id="responsive-css">
${responsiveCss}
  </style>
${variantStyleBlocks}
  <style id="single-page-css">
${SINGLE_PAGE_CSS.trim()}
  </style>
  ${headScript}
</head>
<body>
  ${nav}

  <main>
${sections}
  </main>

  ${footer}

  ${picker}

  <script>
${dataJs}
  </script>
  <script>
${mainJs}
  </script>
  <script>
${runtimeJs.trim()}
  </script>
</body>
</html>
`;

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, html);

  // Report
  const outBytes = Buffer.byteLength(html);
  console.log(`\nSingle-page build: ${path.relative(ROOT, OUT_FILE)} (${formatKB(outBytes)})`);
  console.log(`Image compression: ${sharp ? 'sharp ' + sharp.versions.sharp : 'OFF (install sharp to shrink images)'}`);
  console.log(`Default design variant: ${defaultVariant}\n`);
  const pad = (s, n) => String(s).padEnd(n);
  console.log(pad('image', 40) + pad('original', 12) + pad('embedded', 12) + 'note');
  for (const r of report) {
    console.log(pad(r.rel, 40) + pad(r.originalBytes != null ? formatKB(r.originalBytes) : '-', 12) + pad(r.embeddedBytes != null ? formatKB(r.embeddedBytes) : '-', 12) + r.note);
  }
  console.log(`\nDone in ${((Date.now() - started) / 1000).toFixed(1)} s.`);
}

build().catch(err => {
  console.error('Build failed:', err.message);
  process.exit(1);
});
