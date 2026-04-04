# Patankar Lab Website

Static lab website for Dr. Manish Patankar's group at the University of Wisconsin-Madison, Department of Obstetrics and Gynecology. The project is a lightweight multi-page frontend in `site/`, paired with a small Express server in `server.js` for local preview, four switchable visual themes, centralized content data, and an optional screenshot capture script.

## Highlights

- 5 public site pages plus a local `/variants` preview route
- 4 design variants switchable with `?theme=A`, `?theme=B`, `?theme=C`, or `?theme=D`
- 91 PubMed-linked publications spanning 1993-2026
- Centralized site content in `site/js/data.js`
- Static deployment from `site/` with no build step
- Responsive layouts for desktop, tablet, and mobile

## Quick Start

### Prerequisites

- Node.js
- npm

### Local Development

```bash
git clone https://github.com/alexs42/PatankarWeb.git
cd PatankarWeb
npm install
npm start
```

Open:

- `http://localhost:4500`
- `http://localhost:4500/variants`

`npm start` launches the local Express preview server defined in `server.js`. There is no build step, so file edits are reflected on refresh. The `/variants` route exists only in local preview unless you recreate it as a static page.

## Project Layout

```text
PatankarWeb/
├── README.md
├── package.json
├── package-lock.json
├── server.js                  # Local preview server on port 4500
├── scripts/
│   └── test-screenshots.js    # Screenshot capture script
├── site/                      # Static site content for production deploys
│   ├── index.html
│   ├── people.html
│   ├── publications.html
│   ├── opportunities.html
│   ├── news.html
│   ├── css/
│   │   ├── main.css
│   │   ├── responsive.css
│   │   ├── variant-A.css
│   │   ├── variant-B.css
│   │   ├── variant-C.css
│   │   └── variant-D.css
│   ├── js/
│   │   ├── data.js           # Main content source
│   │   └── main.js           # Theme loading and page rendering
│   └── images/
│       ├── hero/
│       ├── team/
│       └── themes/
└── tests/
    └── screenshots/          # Generated screenshot artifacts
```

## Pages

| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Hero, research themes, mission, team preview, news preview |
| People | `/people.html` | Team, alumni, and collaborators |
| Publications | `/publications.html` | Year-grouped publications with filters and external links |
| Opportunities | `/opportunities.html` | Recruiting and joining information |
| News | `/news.html` | Lab milestones and updates |
| Variant Picker | `/variants` | Local preview landing page linking to all four themes |

## Theme Variants

| Variant | Name | Visual Direction |
|---------|------|------------------|
| A | Emerald Academic | Warm greens, serif typography, classic academic feel |
| B | Deep Science | Dark midnight palette with electric blue accents |
| C | Clinical Modern | Bright layout with UW-inspired cardinal tones |
| D | Cabinet of Curiosities | Charcoal and antique gold with a more archival mood |

The default theme is set in `site/js/main.js`:

```js
const DEFAULT_VARIANT = 'B';
```

## Editing Content

Most routine updates happen in `site/js/data.js`.

That file is a JavaScript object assignment:

```js
var LAB_DATA = { ... };
```

It is not a pure JSON file, but it uses JSON-style syntax. When editing:

- keep strings in double quotes
- use commas between items, except after the last item in a list or object
- if you want to validate with JSONLint, remove the leading `var LAB_DATA =` and the trailing semicolon first

### Main Sections in `data.js`

- `labInfo`: lab name, tagline, mission, address, and contact details
- `researchThemes`: homepage research cards and illustrations
- `team`: PI, senior members, graduate students, staff, undergraduates, and alumni
- `collaborators`: external collaborators listed on the People page
- `publications`: publication entries with PMID, DOI, year, authors, journal, and theme
- `news`: homepage preview items and the full News page
- `opportunities`: content for recruiting and open positions

Behavior notes:

- publication years are sorted newest first automatically
- entries within the same publication year stay in the order they appear in `data.js`
- publication filter buttons are generated from non-empty `theme` values
- news items render in array order, so keep the newest items first

### Adding or Updating a Team Member

```js
{
  "name": "Jane Smith",
  "credentials": "PhD",
  "role": "Postdoctoral Fellow",
  "focus": "Ovarian cancer immunology",
  "bio": "Short biography text.",
  "photo": "images/team/jane-smith.jpg"
}
```

Photo behavior matters here:

- use a real path like `images/team/jane-smith.jpg` for an actual headshot
- leave `photo` empty, or point it to a missing file, if you want the generated initials fallback
- use `images/team/placeholder.png` if you want the bundled generic placeholder image

Add custom headshots to `site/images/team/`.

### Adding a Publication

```js
{
  "pmid": "12345678",
  "doi": "10.1234/example",
  "year": 2026,
  "title": "Paper title here.",
  "authors": "Smith J, Doe A, Patankar MS",
  "journal": "Journal Name 25(3):100-110",
  "theme": "Drug Repurposing"
}
```

Suggested workflow:

1. Find the paper on PubMed.
2. Copy the PMID, DOI, title, authors, journal, and year.
3. Add the entry to the `publications` array.
4. Assign a matching theme if you want it to appear in filtered views.

### Adding News

```js
{
  "date": "2026",
  "title": "News headline",
  "excerpt": "Brief description of the update.",
  "url": "https://example.com/story"
}
```

Keep news items ordered newest first.

## Styling

- Shared layout and component styles live in `site/css/main.css`.
- Breakpoints and small-screen adjustments live in `site/css/responsive.css`.
- Theme-specific colors and typography live in `site/css/variant-A.css` through `site/css/variant-D.css`.
- Each theme stylesheet imports its own fonts, so typography changes usually start there.

## Visual Regression Screenshots

This repo includes a screenshot script for all main pages, all four themes, and three viewport sizes. It captures 61 screenshots total: 5 pages × 4 themes × 3 viewports, plus the `/variants` landing page.

1. Start the preview server with `npm start`.
2. Make sure Chromium is available at `/usr/bin/chromium-browser`, or update the path in `scripts/test-screenshots.js`.
3. Run:

```bash
node scripts/test-screenshots.js
```

Artifacts are written to `tests/screenshots/`, including `test-summary.json`.

## Deployment

The production site is static. Deploy the contents of `site/`; `server.js` is only for local preview and does not need to be deployed. The HTML pages support theme switching through the `?theme=` query parameter on any static host.

### Netlify

Drag and drop the `site/` folder into a manual deploy.

### Cloudflare Pages

Connect the repo and set the output directory to `site`.

### GitHub Pages

Deploy `site/` with a Pages workflow, or move the published files into `docs/` if you prefer branch-based Pages hosting.

### Any Web Server

Copy the contents of `site/` into your web server's public directory.

```bash
scp -r site/* user@yourserver.com:/var/www/html/
```

## Troubleshooting

### The site renders blank or content is missing

- Check `site/js/data.js` for a syntax error.
- Open the browser console and look for a failed script or parse error.

### Images do not appear

- Confirm the path in `data.js` matches the file under `site/images/`.
- Check filename case carefully.

### Theme switching does not work

- Confirm the URL includes `?theme=A`, `?theme=B`, `?theme=C`, or `?theme=D`.
- Make sure the matching `site/css/variant-*.css` file exists.

### `/variants` works locally but not after deployment

- That is expected for the current setup.
- `/variants` is generated by `server.js` and is not part of the static `site/` output.

### Changes do not show up locally

- Refresh the page after saving.
- If needed, hard refresh with `Ctrl+Shift+R` or `Cmd+Shift+R`.
- `data.js` is served with cache disabled in local development, so stale data usually points to a save or syntax issue.

### Screenshot generation fails

- Make sure the preview server is running on `http://localhost:4500`.
- Confirm the Chromium path in `scripts/test-screenshots.js`.

## Technical Notes

- No framework and no build pipeline
- Static HTML, CSS, and vanilla JavaScript in `site/`
- Express is used only as a local preview server
- Theme selection is URL-driven and preserved across internal navigation
- The site respects `prefers-reduced-motion`

## Credits

Research data was assembled from PubMed, UW-Madison OB/GYN sources, and other public institutional materials. Hero and research-theme illustrations were created with AI-assisted image workflows.
