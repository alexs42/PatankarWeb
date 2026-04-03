/**
 * Patankar Lab Website — Dev Server
 * Serves the static site on port 4500 with theme switching.
 * Landing page links to all 4 variants.
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 4500;
const SITE_DIR = path.join(__dirname, 'site');

// ─── No-cache for data.js during development ──────────────
app.get('/js/data.js', (req, res) => {
  const content = fs.readFileSync(path.join(SITE_DIR, 'js', 'data.js'), 'utf8');
  res.set({
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
    'Content-Type': 'application/javascript; charset=utf-8'
  });
  res.removeHeader('ETag');
  res.end(content);
});

// ─── Landing page — links to all 4 variants ──────────────
app.get('/variants', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Patankar Lab — Design Variants</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #0B0F14; color: #E5E7EB; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; }
    h1 { font-size: 2.5rem; margin-bottom: 0.5rem; letter-spacing: -0.02em; }
    p.sub { color: #9CA3AF; margin-bottom: 3rem; font-size: 1.1rem; }
    .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; max-width: 900px; width: 100%; }
    .card { border-radius: 12px; padding: 2rem; text-decoration: none; color: inherit; transition: transform 0.2s, box-shadow 0.2s; border: 1px solid rgba(255,255,255,0.1); }
    .card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
    .card h2 { font-size: 1.4rem; margin-bottom: 0.5rem; }
    .card p { font-size: 0.9rem; opacity: 0.8; line-height: 1.5; }
    .card .label { font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; opacity: 0.5; margin-bottom: 0.5rem; }
    .card-a { background: linear-gradient(135deg, #1B4332 0%, #2D6A4F 100%); }
    .card-b { background: linear-gradient(135deg, #0B1426 0%, #1E3A5F 100%); }
    .card-c { background: linear-gradient(135deg, #4A1525 0%, #7B2D3F 100%); }
    .card-d { background: linear-gradient(135deg, #1C1A17 0%, #3D3527 100%); }
    .pages { margin-top: 2rem; display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center; }
    .pages a { color: #60A5FA; font-size: 0.85rem; }
    @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } h1 { font-size: 1.8rem; } }
  </style>
</head>
<body>
  <h1>Patankar Lab Website</h1>
  <p class="sub">4 design variants — click to explore</p>
  <div class="grid">
    <a href="/?theme=A" class="card card-a">
      <div class="label">Variant A</div>
      <h2>Emerald Academic</h2>
      <p>Warm greens with serif elegance. Classic academic feel with modern touches.</p>
    </a>
    <a href="/?theme=B" class="card card-b">
      <div class="label">Variant B</div>
      <h2>Deep Science</h2>
      <p>Dark midnight with electric blue accents. Cinematic and data-forward.</p>
    </a>
    <a href="/?theme=C" class="card card-c">
      <div class="label">Variant C</div>
      <h2>Clinical Modern</h2>
      <p>Clean whites with UW cardinal red. Professional and clinical.</p>
    </a>
    <a href="/?theme=D" class="card card-d">
      <div class="label">Variant D</div>
      <h2>Cabinet of Curiosities</h2>
      <p>Rich charcoal with antique gold. Scholarly and distinguished.</p>
    </a>
  </div>
  <div class="pages">
    <span style="color:#6B7280">Pages:</span>
    <a href="/?theme=A">Home</a>
    <a href="/people.html?theme=A">People</a>
    <a href="/publications.html?theme=A">Publications</a>
    <a href="/opportunities.html?theme=A">Opportunities</a>
    <a href="/news.html?theme=A">News</a>
  </div>
</body>
</html>`);
});

// ─── Static Site ──────────────────────────────────────────
app.use(express.static(SITE_DIR));

// ─── Start ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Patankar Lab Website running at http://localhost:${PORT}`);
  console.log(`Variant picker: http://localhost:${PORT}/variants`);
  console.log(`Site directory: ${SITE_DIR}`);
});
