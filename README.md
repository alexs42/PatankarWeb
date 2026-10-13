# Patankar Lab Website

Static lab website for Dr. Manish Patankar's group at the University of Wisconsin-Madison, Department of Obstetrics and Gynecology. The project is a lightweight multi-page frontend in `site/`, paired with a small Express server in `server.js` for local preview, four switchable visual themes, centralized content data, and an optional screenshot capture script. A ready-made copy of the whole site in a single HTML file is included for anyone who just wants to look at it.

## See the Full Website Now

No installation is needed to view the complete site. Choose whichever of these is easiest:

**Option 1: Open the single-file version (recommended for review).** The file `dist/patankar-lab-website.html` is the entire website in one file: all five pages, all four design variants, the full publication list, and every image.

1. On GitHub, open the `dist` folder and click `patankar-lab-website.html`
2. Click the **Download raw file** button (the download icon at the top right of the file view) and save the file anywhere, such as the Desktop
3. Double-click the saved file. It opens in your normal browser

Use the navigation bar to move between pages. The **Design preview** panel in the lower-right corner switches between the four design variants live; its **Hide** button tucks it away. The file needs an internet connection only to load the web fonts; everything else is self-contained. The repository is private, so you must be signed in to GitHub with access to it.

**Option 2: Open the site folder directly.** Download the project as a ZIP (green **Code** button, then **Download ZIP**), extract it, and double-click `site/index.html`. This shows the same site as separate pages. Add `?theme=A`, `?theme=C`, or `?theme=D` to the address bar to try the other designs.

**Option 3: Run the local preview server.** Follow the Quick Start below and open `http://localhost:4500/variants` for a landing page that links to all four designs. This is the setup for editing content, not just viewing it.

## Highlights

- 5 public site pages plus a local `/variants` preview route
- 4 design variants switchable with `?theme=A`, `?theme=B`, `?theme=C`, or `?theme=D`
- 91 PubMed-linked publications spanning 1993-2026
- Centralized site content in `site/js/data.js`
- Static deployment from `site/` with no build step
- The whole site in one shareable HTML file, `dist/patankar-lab-website.html`, rebuilt with `npm run build:single`
- Responsive layouts for desktop, tablet, and mobile

## Quick Start (Windows)

### 1. Install Node.js

Download and run the installer from [nodejs.org](https://nodejs.org/). Choose the **LTS** version. During installation, leave all defaults checked (this installs both Node.js and npm).

To verify it worked, open **Command Prompt** or **PowerShell** and type:

```
node --version
npm --version
```

Both should print a version number.

### 2. Get a Text Editor

You need an editor for code files. If you don't already have one, install [Visual Studio Code](https://code.visualstudio.com/) (free). It color-codes HTML/CSS/JS files and catches syntax errors as you type.

### 3. Download This Project

**Option A — Download as ZIP (simplest):**

1. Go to the GitHub repository page
2. Click the green **Code** button, then **Download ZIP**
3. Extract the ZIP to a folder on your computer (e.g., `C:\Users\YourName\PatankarWeb`)

**Option B — Clone with Git (if Git is installed):**

```
git clone https://github.com/alexs42/PatankarWeb.git
cd PatankarWeb
```

If you don't have Git, download it from [git-scm.com](https://git-scm.com/download/win) or just use Option A.

### 4. Install Dependencies and Start

Open **Command Prompt** or **PowerShell**, navigate to the project folder, and run:

```
cd C:\Users\YourName\PatankarWeb
npm install
npm start
```

You should see:

```
Patankar Lab Website running at http://localhost:4500
```

### 5. View the Site

Open your browser and go to:

- **http://localhost:4500** — the website (default theme B)
- **http://localhost:4500/variants** — landing page with links to all 4 design variants

To stop the server, press `Ctrl+C` in the command prompt window.

## Project Layout

```text
PatankarWeb/
├── README.md
├── package.json
├── package-lock.json
├── server.js                  # Local preview server on port 4500
├── scripts/
│   ├── build-single-page.js   # Builds dist/patankar-lab-website.html (whole site in one file)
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
├── dist/
│   └── patankar-lab-website.html  # Single-file preview build (generated, committed for easy download)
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

To change it, open `site/js/main.js` in your text editor, find this line near the top, and change `'B'` to `'A'`, `'C'`, or `'D'`.

## Editing Content

All website content lives in one file: **`site/js/data.js`**. You never need to edit HTML files to update text, add people, change publications, or post news.

Open `site/js/data.js` in VS Code or any text editor.

The file uses JSON-style syntax inside a JavaScript variable:

```js
var LAB_DATA = { ... };
```

### Important Syntax Rules

- Strings must be in **double quotes**: `"like this"`, not `'like this'`
- Put a **comma** after every item except the last one in a list
- If the site goes blank after editing, you almost certainly have a missing or extra comma

**To check for errors:** Copy everything between `var LAB_DATA =` and the final `};`, paste it into [jsonlint.com](https://jsonlint.com/), and click Validate.

### Main Sections in `data.js`

| Section | Controls |
|---------|----------|
| `labInfo` | Lab name, tagline, mission statement, address, contact |
| `researchThemes` | Research theme cards on the home page |
| `team` | All lab members organized by role |
| `collaborators` | External collaborators on the People page |
| `publications` | Publication list with PubMed/DOI links |
| `news` | News items on the home page and News page |
| `opportunities` | Content for the Opportunities page |

Behavior notes:

- Publications are sorted newest-first by year automatically
- Entries within the same year stay in the order they appear in `data.js`
- Publication filter buttons are generated from non-empty `theme` values
- News items render in array order, so keep the newest items first

### Adding or Updating a Team Member

Find the appropriate section under `"team"` (e.g., `"graduate"` for grad students) and add an entry like:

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

For photos:

1. Get a photo (square, at least 200x200 pixels, JPG or PNG)
2. Name it in lowercase with hyphens: `jane-smith.jpg`
3. Copy it into the `site/images/team/` folder
4. Set the `"photo"` field to `"images/team/jane-smith.jpg"`

If no photo is available, set `"photo"` to `"images/team/placeholder.png"` or leave it empty — the site will show the person's initials automatically.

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

Steps:

1. Find the paper on [PubMed](https://pubmed.ncbi.nlm.nih.gov/)
2. Copy the PMID (number in the URL), DOI, title, authors, and journal
3. Add the entry to the `publications` array in `data.js`
4. Set `theme` to one of: `"MUC16 Biology"`, `"Tumor Immunology"`, `"Drug Repurposing"`, `"Diagnostics"`, `"Tumor Microenvironment"`, or `""` (empty)

### Adding News

```js
{
  "date": "2026",
  "title": "News headline",
  "excerpt": "Brief description of the update.",
  "url": "https://example.com/story"
}
```

Add new entries at the **top** of the news array to keep them newest-first. Leave `"url"` as `""` if there is no link.

### Moving Someone to Alumni

1. Cut their entry from their current section (e.g., `"graduate"`)
2. Paste it into the `"alumni"` array
3. Add a `"currentPosition"` field:

```js
"currentPosition": "Postdoc at Harvard Medical School"
```

## Styling

- Shared layout and component styles: `site/css/main.css`
- Mobile/tablet breakpoints: `site/css/responsive.css`
- Theme colors and fonts: `site/css/variant-A.css` through `variant-D.css`
- Each theme imports its own Google Fonts at the top of the file

### Customizing Colors

Open the variant CSS file you want to change (e.g., `variant-B.css`) and edit the color variables:

```css
--bg-primary: #0B0F14;        /* Page background */
--text-primary: #E5E7EB;      /* Body text */
--accent-primary: #3B82F6;     /* Links, buttons, highlights */
--card-bg: #1F2937;            /* Card backgrounds */
```

## Single-File Preview (One HTML File to Email or Download)

For sharing the site with someone who should simply open it, without a server or any setup, the whole website is packed into **one HTML file**: `dist/patankar-lab-website.html`. The section *See the Full Website Now* at the top of this README explains how to download and open it.

Open the file by double-clicking it. It contains all five pages, all four design variants, the full publication list, and every image. The only thing it fetches from the internet is the Google Fonts stylesheet; without a connection the page falls back to system fonts and is otherwise complete.

How it differs from the regular site:

- The five pages are sections of one document. The navigation bar switches between them, and the address bar shows `#people`, `#publications`, and so on.
- A small **Design preview** panel in the lower-right corner switches between variants A-D live. It can be hidden with its **Hide** button. Adding `?theme=C` to the file address still selects a variant on load.
- Images are resized and recompressed during the build, so the file is about 1 MB instead of the 8 MB of original images.

To rebuild the file after editing `site/js/data.js` or anything else in `site/`:

```
npm install
npm run build:single
```

The command prints the output size and a per-image compression table. Image compression uses the optional `sharp` package, which `npm install` fetches automatically; if it is unavailable on a machine, the build still succeeds and simply embeds the original images.

## Deployment (Making It Live on the Internet)

The `site/` folder is the entire website. It is pure HTML/CSS/JS with no build step — you upload it and it works. The `server.js` file is only for local preview and does not get deployed.

### Option 1: Netlify (Recommended — Easiest)

[Netlify](https://www.netlify.com/) is free and requires no technical setup.

1. Go to [app.netlify.com](https://app.netlify.com/) and sign up with your email or GitHub account
2. From the dashboard, click **Add new site** then **Deploy manually**
3. Open your `PatankarWeb` folder in Windows File Explorer
4. **Drag the `site` folder** (not the whole project — just the `site` folder) onto the Netlify upload area
5. Wait a few seconds — your site is live at a URL like `https://random-name.netlify.app`

**To use a custom domain** (e.g., `patankarlab.org`):

1. In Netlify, go to **Site settings** > **Domain management** > **Add custom domain**
2. Enter your domain name and follow the DNS instructions
3. Netlify provides free HTTPS automatically

**To update the site later:** Make your edits to `data.js`, then re-drag the `site` folder to Netlify's deploy area (or connect it to GitHub for automatic updates).

### Option 2: GitHub Pages (Free, Auto-Updates from GitHub)

If you push changes to GitHub, the site can update automatically.

1. In the GitHub repository, go to **Settings** > **Pages**
2. Under "Build and deployment", set Source to **GitHub Actions**
3. Create a workflow file or use "Static HTML" preset
4. Set the publish directory to `site/`

Or, rename the `site/` folder to `docs/`, push to GitHub, and set Pages to deploy from the `docs/` folder on the `main` branch.

Note: GitHub Pages requires the repository to be **public** (free) or you need **GitHub Pro** ($4/month) for private repos.

### Option 3: Cloudflare Pages (Free)

1. Go to [pages.cloudflare.com](https://pages.cloudflare.com/) and sign up
2. Connect your GitHub account and select this repository
3. Set the build output directory to `site`
4. Click Deploy — live at `https://project-name.pages.dev`

### Option 4: Open the Files Directly (No Server Needed)

For quick previewing, you can open the HTML files directly in your browser:

1. Navigate to the `site` folder in Windows File Explorer
2. Double-click `index.html` — it opens in your default browser
3. To switch themes, add `?theme=A` to the URL in the address bar

This works for viewing, but some features (like the `/variants` landing page) require the local server.

### Option 5: Any Web Hosting Provider

If you have existing web hosting (GoDaddy, Bluehost, DreamHost, university hosting, etc.):

1. Open your hosting provider's file manager or FTP client
2. Upload the **contents** of the `site/` folder to your web root (usually `public_html/` or `www/`)
3. That's it — the site is live

For FTP, a free client like [WinSCP](https://winscp.net/) or [FileZilla](https://filezilla-project.org/) works well on Windows.

## Updating the Live Site

After editing `data.js` or other files:

**If using Netlify (manual deploy):** Re-drag the `site/` folder onto the Netlify deploy area.

**If using GitHub Pages or Cloudflare Pages:** Commit and push your changes to GitHub. The site auto-updates in 1-2 minutes.

Using Git from Command Prompt:

```
cd C:\Users\YourName\PatankarWeb
git add -A
git commit -m "Update lab website content"
git push
```

If you downloaded as ZIP (no Git), either:
- Re-upload the `site/` folder to Netlify manually, or
- Install Git and connect to the GitHub repo for future pushes

## Troubleshooting

### The site renders blank or content is missing

- Open the browser console (`F12` > Console tab) and look for red error messages
- Check `site/js/data.js` for a syntax error — a missing comma or extra comma is the most common cause
- Paste your data into [jsonlint.com](https://jsonlint.com/) to find the error (remove `var LAB_DATA =` and trailing `;` first)

### Images do not appear

- Confirm the filename in `data.js` exactly matches the file in `site/images/team/` (case-sensitive on some hosts)
- Make sure the image file is actually in the folder, not just referenced

### Theme switching does not work

- Confirm the URL includes `?theme=A`, `?theme=B`, `?theme=C`, or `?theme=D`
- Make sure the matching `site/css/variant-*.css` file exists

### `/variants` works locally but not after deployment

- That is expected. `/variants` is generated by `server.js` and is not part of the static `site/` output
- After deployment, link directly to `/?theme=A`, `/?theme=B`, etc.

### Changes do not show up after editing

- Hard refresh: `Ctrl+Shift+R` on Windows
- If using the local server, `data.js` is served with caching disabled, so stale data usually means a save or syntax error

### "npm is not recognized" or "node is not recognized"

- Node.js is not installed or not in your PATH
- Re-run the [Node.js installer](https://nodejs.org/) and make sure "Add to PATH" is checked
- Close and reopen Command Prompt after installing

### "EADDRINUSE" error when starting the server

- Another program is using port 4500, or you already have the server running
- Close other command prompt windows running `npm start`
- Or change the port: `set PORT=4501 && npm start`

## Visual Regression Screenshots

The screenshot script validates all pages across all variants and viewports. It checks for JavaScript errors, failed network requests, and broken internal links.

1. Install the local preview server dependencies: `npm install`
2. Start the server: `npm start` (in one command prompt window)
3. In a second command prompt window, run:

```
node scripts/test-screenshots.js
```

This requires Chromium installed. On Windows, update the `executablePath` in `scripts/test-screenshots.js` to point to your Chrome installation, typically:

```js
executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
```

Results are written to `tests/screenshots/`, including a `test-summary.json` with pass/fail counts.

## Technical Notes

- No framework and no build pipeline
- Static HTML, CSS, and vanilla JavaScript in `site/`
- Express is used only as a local preview server
- Theme selection is URL-driven and preserved across internal navigation
- The site respects `prefers-reduced-motion` for users who disable animations
- All 91 publication DOIs verified against NCBI PubMed API
- `scripts/build-single-page.js` has no required dependencies; `sharp` is optional and only shrinks images

## Credits

Research data was assembled from PubMed, UW-Madison OB/GYN sources, and other public institutional materials. Hero and research-theme illustrations were created with AI-assisted image workflows. Built with Claude Code (Anthropic) in April 2026.
