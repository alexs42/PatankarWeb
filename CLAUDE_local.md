# Patankar Lab Website — Build Decisions & Session Context

**Project:** DEMO lab website at `/mnt/c/dropbox/01c-Web/DEMO/` — standalone, independent from the Stanic Lab website
**GitHub:** https://github.com/alexs42/PatankarWeb (private)
**Server:** `npm start` → http://localhost:4500 | Variants: http://localhost:4500/variants
**Started:** April 3, 2026

**IMPORTANT:** This project is completely separate from the Stanic Lab website in 01c-Web root. Never mix context, files, data, or references between them.

---

## Architecture

- **Vanilla HTML/CSS/JS** — no frameworks, no build step
- **5 HTML pages:** `index.html` (Home), `people.html`, `publications.html`, `opportunities.html`, `news.html`
- **Single data layer:** `site/js/data.js` — all content lives here (team, publications, themes, news, opportunities, collaborators)
- **CSS architecture:** `main.css` (shared layout) + `variant-{A,B,C,D}.css` (theme colors) + `responsive.css` (breakpoints)
- **Theme switcher:** `?theme=A|B|C|D` query param; `main.js` reads it and swaps the variant CSS file
- **Default variant:** B (Deep Science)
- **Server:** Express on port 4500, serves static files + `/variants` landing page + no-cache `data.js`
- **Static deployment:** Only `site/` folder is deployed; `server.js` is local-only
- **Single-file build:** `npm run build:single` runs `scripts/build-single-page.js`, which folds all five pages, all four variant stylesheets, `data.js`, `main.js`, and every image (recompressed with the optional `sharp` package) into `dist/patankar-lab-website.html`. Pages are switched by URL hash; a floating panel switches variants. The built file is committed so it can be downloaded directly.

## 4 Design Variants

| Variant | Name | Fonts | Palette |
|---------|------|-------|---------|
| **A** | Emerald Academic | Source Serif 4 + Inter + JetBrains Mono | Green `#F7F9F5`, forest `#1B6B3A`, gold `#B8860B` |
| **B** | Deep Science | Space Grotesk + Inter + JetBrains Mono | Midnight `#0B0F14`, blue `#3B82F6`, amber `#F59E0B` |
| **C** | Clinical Modern | Source Serif 4 + DM Sans + IBM Plex Mono | White `#FAFBFC`, UW red `#C5050C`, navy `#0D47A1` |
| **D** | Cabinet of Curiosities | Playfair Display + Crimson Pro + Fira Code | Charcoal `#1C1A17`, gold `#D4A853`, copper `#C07040` |

## PI Identity (Verified)

- **Name:** Manish S. Patankar, PhD
- **Titles:** Professor · Vice Chair for Basic Research & Integrated Graduate Training · Director, Division of Reproductive Sciences
- **Department:** Obstetrics and Gynecology, UW-Madison School of Medicine and Public Health
- **Email:** patankar@wisc.edu
- **Phone:** 608-263-6066
- **Address:** 6140 Medical Sciences Center, 1300 University Avenue, Madison, WI 53706
- **ORCID:** https://orcid.org/0000-0002-8205-6432
- **ResearchGate:** https://www.researchgate.net/profile/Manish-Patankar-2
- **Education:** BSc/MSc Chemistry (U of Bombay), MS Chemistry (Old Dominion), PhD Biomedical Sciences (Old Dominion/EVMS), Postdoc (EVMS)
- **Affiliations:** UW Carbone Cancer Center, UWCCC Flow Cytometry Laboratory (director)
- **Awards:** ERP Faculty of the Year 2024, Elected GFEC 2025

## Research Themes (5)

1. **MUC16/CA125 Biology & Immune Evasion** (`muc16`) — color: `#1B6B3A`
2. **Ovarian Cancer Immunology** (`immunology`) — color: `#991B1B`
3. **Drug Repurposing & Metabolic Targeting** (`oxphos`) — color: `#B45309`
4. **Advanced Diagnostics & Biomarker Technology** (`diagnostics`) — color: `#0D47A1`
5. **Tumor Microenvironment & Extracellular Matrix** (`ecm`) — color: `#6B4C3B`

## Current Team (in data.js)

| Person | Role | Photo | Source |
|--------|------|-------|--------|
| **Manish Patankar, PhD** | PI | `patankar.jpg` (84KB) | UW OB/GYN department profile |
| **Arvinder Kapur, PhD** | Research Scientist | placeholder (initials) | No public photo found |
| **Soma Banerjee, PhD** | Postdoc | `banerjee.png` (195KB) | UW OB/GYN news (SRI conference) |
| **Mayra Betancourt Ponce** | MD/PhD Student | `betancourt-ponce.jpg` (20KB) | UW Grad School (Bouchet Society) |
| **Sejal Sharma** | Graduate Student (ERP) | `sharma.jpg` (61KB) | UW OB/GYN news (Morgridge Bootcamp) |
| **Roberta Fritz-Klaus, BS** | Graduate Student | placeholder (initials) | No public photo found |
| **Mildred Felder** | Research Specialist | placeholder (initials) | No public photo found |

### Alumni
- Kristal Gant, PhD (graduated 2023)
- Lojain Al Johani, MS (graduated 2023)

### Collaborators (7)
- Dr. Lisa Barroilhet (Gyn Onc, UW) — clinical trials, OXPHOS
- Dr. Paul Campagnola (BME, UW) — SHG microscopy, collagen
- Dr. Aleksandar Stanic-Kostic (OB/GYN, UW) — peritoneal immune profiling
- Dr. Maria Virumbrales-Munoz (Repro Sci, UW) — organ-on-chip
- Dr. Irene Ong (Biostat, UW) — ML early detection
- Dr. Lingjun Li (Chemistry, UW) — mass spectrometry
- Dr. Filiz Yesilkoy (BME, UW) — plasmonic biosensors

## Publications

- **91 total** verified from PubMed API (1993-2026)
- All 91 DOIs verified against NCBI E-utilities API — 0 mismatches remaining
- **Initial DOI corruption issue (FIXED April 3, 2026):** The PubMed agent's extraction pipeline had a systematic DOI cross-contamination bug where DOIs got shifted between entries during batch merging. 32 DOIs were wrong. All fixed by batch-verifying against `esummary.fcgi` and correcting mismatches.
- Theme distribution: MUC16 Biology (22), Diagnostics (16), Drug Repurposing (13), Tumor Immunology (12), Tumor Microenvironment (10), unassigned (18)

## Generated Images

### Hero Image
- `images/hero/hero-default.png` — 1.6MB, 1376x768, bioluminescent ovarian cancer cells (Gemini Pro)

### Theme Illustrations (5, Gemini Flash)
| File | Size | Description |
|------|------|-------------|
| `images/themes/theme-1.png` | 757KB | MUC16-Siglec-9 interaction, emerald green |
| `images/themes/theme-2.png` | 2.3MB | Peritoneal immune cells, crimson watercolor |
| `images/themes/theme-3.png` | 787KB | Mitochondrial OXPHOS targeting, amber |
| `images/themes/theme-4.png` | 768KB | Plasmonic nanoparticle biosensor, navy |
| `images/themes/theme-5.png` | 1.3MB | Collagen SHG split-view, brown earth tones |

Note: Some theme images contain small text labels (cell type names) despite "no text" prompts — a known Gemini limitation.

## News Items (12)

From verified UW OB/GYN department sources, spanning 2018-2026. Includes Meriter Foundation grant (2026), GFEC election (2025), Bouchet Society induction (2025), ERP Faculty of the Year (2024), and others.

## Testing

- **Smoke test:** `scripts/test-screenshots.js` — 61 screenshots (5 pages × 4 variants × 3 viewports + landing page)
- **Hardened (April 3, 2026):** Now catches JS errors (`pageerror`), failed network requests (`requestfailed`), and broken internal links. Exits non-zero on failure.
- **Requires:** Chromium or Chrome. On Windows, update `executablePath` in the script to `C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe`
- Uses puppeteer-core (not puppeteer) to avoid bundled Chromium download

## Bugs Found & Fixed (April 3, 2026 — Codex Adversarial Review)

| Issue | Severity | Fix |
|-------|----------|-----|
| Hero CTA linked to `research.html` (doesn't exist) | High | Changed to `#research-themes` anchor |
| 32 DOIs mismatched with PMIDs | High | Batch-verified all 91 against NCBI, corrected all 32 |
| 1 truncated title ("Na" → "Na(+)/K(+)-ATPase") | High | Restored full title from NCBI |
| Smoke test didn't catch real errors | Medium | Added pageerror/requestfailed listeners + link validation |
| `const LAB_DATA` not on `window` scope | Medium | Changed to `var LAB_DATA` so `window.LAB_DATA` works |

## Key Technical Decisions

- **`var LAB_DATA` not `const`:** `const` at script top-level doesn't attach to `window` in browsers. `main.js` accesses `window.LAB_DATA`, so the declaration must use `var`.
- **No `research.html`:** This project uses `publications.html` instead of the Stanic Lab's `research.html`. The hero CTA now scrolls to `#research-themes` on the home page.
- **`initNav()` appends `?theme=X`** to all `.html` links automatically. Links that don't end in `.html` (like `#research-themes`) are unaffected.
- **Placeholder photos:** The `onerror` handler in `main.js` generates SVG initials placeholders for missing photos. Works on all browsers.

## Git History

```
98765d3 Rewrite README for Windows users
8ee34e2 Fix dead CTA link, 32 wrong DOIs, and weak smoke test
f308117 Rewrite README for clarity and accuracy (Codex)
11c507d Initial commit: Patankar Lab website with 4 design variants
```

## File Structure

```
DEMO/
├── CLAUDE_local.md              ← This file
├── README.md                    ← Windows-friendly setup & deployment guide
├── server.js                    ← Express server (port 4500)
├── package.json                 ← Dependencies: express, puppeteer-core
├── site/
│   ├── index.html               ← Home page
│   ├── people.html              ← People & Collaborations
│   ├── publications.html        ← Publications list
│   ├── opportunities.html       ← Join the Lab
│   ├── news.html                ← Lab News
│   ├── css/
│   │   ├── main.css             ← Shared layout & structure
│   │   ├── variant-A.css        ← Emerald Academic
│   │   ├── variant-B.css        ← Deep Science (default)
│   │   ├── variant-C.css        ← Clinical Modern
│   │   ├── variant-D.css        ← Cabinet of Curiosities
│   │   └── responsive.css       ← Breakpoints
│   ├── js/
│   │   ├── data.js              ← ALL content (single source of truth)
│   │   └── main.js              ← Theme switching, nav, rendering
│   └── images/
│       ├── hero/                ← 1 hero image (Gemini Pro)
│       ├── themes/              ← 5 research theme illustrations (Gemini Flash)
│       └── team/                ← 4 real photos + 1 SVG placeholder
├── scripts/
│   ├── build-single-page.js     ← Builds the single-file preview
│   └── test-screenshots.js      ← Hardened visual regression tests
├── dist/
│   └── patankar-lab-website.html ← Single-file preview build (~1 MB)
└── tests/
    └── screenshots/             ← 61 test screenshots + test-summary.json
```

## Remaining Work

- [ ] Photos for Arvinder Kapur, Roberta Fritz-Klaus, Mildred Felder (check ResearchGate manually — blocks automated access)
- [ ] Photos for alumni (Kristal Gant, Lojain Al Johani)
- [ ] Review 18 unassigned publication themes with PI
- [ ] Verify PI wants all early-career publications (zona pellucida, fucoidan, glycodelin — pre-UW era)
- [ ] Custom lab logo
- [ ] Actual deployment to Netlify/GitHub Pages (needs PI to pick domain + create account)
- [ ] Additional Veo/AI background videos (if desired)
- [ ] Gallery photos
- [x] Static `/variants` equivalent: the single-file build's floating design switcher covers variant comparison without the server
- [ ] Full Content Security Policy headers (if deploying with server)
- [ ] Bios for any additional lab members PI identifies
