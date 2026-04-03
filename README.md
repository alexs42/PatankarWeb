# Patankar Lab Website

A complete lab website for **Dr. Manish Patankar's laboratory** at UW-Madison, Department of Obstetrics and Gynecology. The site features 4 switchable design variants, 91 verified PubMed publications, AI-generated scientific illustrations, and a responsive layout for desktop/tablet/mobile.

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/alexs42/PatankarWeb.git
cd PatankarWeb

# 2. Install dependencies
npm install

# 3. Start the server
npm start

# 4. Open in your browser
# Website:  http://localhost:4500
# Variants: http://localhost:4500/variants
```

That's it. The site is now running locally.

---

## What's Inside

### Pages
| Page | URL | Description |
|------|-----|-------------|
| Home | `/` | Hero image, research themes, team preview, mission, news |
| People | `/people.html` | Full team bios with photos, collaborators |
| Publications | `/publications.html` | 91 papers with year grouping, theme filters, PubMed/DOI links |
| Opportunities | `/opportunities.html` | Open positions for postdocs, grad students, undergrads |
| News | `/news.html` | Lab news and milestones |
| Variant Picker | `/variants` | Landing page linking to all 4 design variants |

### 4 Design Variants
Switch between designs by adding `?theme=A`, `?theme=B`, `?theme=C`, or `?theme=D` to any URL.

| Variant | Name | Look & Feel |
|---------|------|-------------|
| **A** | Emerald Academic | Warm greens, serif fonts, classic academic |
| **B** | Deep Science (default) | Dark midnight, electric blue, cinematic |
| **C** | Clinical Modern | Clean white, UW cardinal red, professional |
| **D** | Cabinet of Curiosities | Charcoal, antique gold, scholarly |

### Content
- **91 publications** verified from PubMed (1993-2026) with PMIDs and DOIs
- **5 research themes** with AI-generated scientific illustrations
- **9 team members** (4 with real photos, 5 with initials placeholders)
- **7 collaborators** with affiliations and research areas
- **12 news items** from verified department sources

---

## File Structure

```
PatankarWeb/
├── server.js                  # Express server (port 4500)
├── package.json               # Dependencies (express, puppeteer-core)
├── README.md                  # This file
├── site/                      # THE WEBSITE (everything public goes here)
│   ├── index.html             # Home page
│   ├── people.html            # People & Collaborations
│   ├── publications.html      # Publications list
│   ├── opportunities.html     # Join the Lab
│   ├── news.html              # Lab News
│   ├── css/
│   │   ├── main.css           # Shared layout & structure
│   │   ├── variant-A.css      # Emerald Academic theme
│   │   ├── variant-B.css      # Deep Science theme
│   │   ├── variant-C.css      # Clinical Modern theme
│   │   ├── variant-D.css      # Cabinet of Curiosities theme
│   │   └── responsive.css     # Mobile/tablet breakpoints
│   ├── js/
│   │   ├── data.js            # ALL CONTENT LIVES HERE (single source of truth)
│   │   └── main.js            # Theme switching, navigation, rendering
│   └── images/
│       ├── hero/              # Hero background image
│       ├── themes/            # 5 research theme illustrations
│       └── team/              # Team headshots
├── scripts/
│   ├── test-screenshots.js    # Visual regression test script
│   └── publications_raw.json  # Raw PubMed data
└── tests/
    └── screenshots/           # Test screenshots (61 files)
```

---

## How to Edit Content

### The Golden Rule
**All website content lives in one file: `site/js/data.js`**

You never need to touch HTML files to change text, add people, update publications, or edit news. Everything renders from `data.js`.

### Editing data.js

Open `site/js/data.js` in any text editor (VS Code, Notepad++, Sublime Text, or even Notepad).

The file is structured as a JavaScript object. Here's what each section controls:

#### Lab Info (name, tagline, mission)
```js
"labInfo": {
  "name": "Patankar Lab",           // Shown in hero and nav
  "tagline": "Your tagline here",   // Shown below lab name on home page
  "mission": "Your mission text",   // Shown in "Why We Do This Work" section
  ...
}
```

#### Team Members
Each person is in the `"team"` section, organized by tier:
```js
"team": {
  "pi": { ... },           // Principal Investigator (single person)
  "senior": [ ... ],       // Postdocs and research scientists (array)
  "graduate": [ ... ],     // Graduate students (array)
  "staff": [ ... ],        // Research staff (array)
  "undergraduate": [ ... ],// Undergrads (array)
  "alumni": [ ... ]        // Former members (array)
}
```

**To add a new person**, copy an existing entry and modify:
```js
{
  "name": "Jane Smith",
  "credentials": "PhD",
  "role": "Postdoctoral Fellow",
  "focus": "Ovarian cancer immunology",
  "bio": "Dr. Smith joined the lab in 2026...",
  "photo": "images/team/smith.jpg"
}
```
Then add their photo to `site/images/team/`. If no photo is available, use `"images/team/placeholder.png"` — the site will show their initials automatically.

**To move someone to alumni**, cut their entry from their current tier and paste into `"alumni"`, adding:
```js
"currentPosition": "Now at [institution/company]"
```

#### Publications
Each publication entry looks like:
```js
{
  "pmid": "12345678",
  "doi": "10.1234/example",
  "year": 2025,
  "title": "Paper title here",
  "authors": "Smith J, Doe A, Patankar MS",
  "journal": "Journal Name 25(3):100-110",
  "theme": "MUC16 Biology"
}
```

**To add a new publication:**
1. Find the paper on [PubMed](https://pubmed.ncbi.nlm.nih.gov/)
2. Copy the PMID, DOI, title, authors, and journal info
3. Add the entry to the `"publications"` array
4. Assign a theme: `"MUC16 Biology"`, `"Tumor Immunology"`, `"Drug Repurposing"`, `"Diagnostics"`, `"Tumor Microenvironment"`, or leave empty `""`

#### News
```js
{
  "date": "2026",
  "title": "News headline",
  "excerpt": "Brief description of the news item.",
  "url": "https://link-to-article.com"   // Leave "" if no link
}
```
News items appear newest-first on the website.

#### Collaborators
```js
{
  "name": "Dr. Jane Doe, PhD",
  "affiliation": "Department, UW-Madison",
  "area": "Research area description"
}
```

#### Opportunities
```js
{
  "title": "Postdoctoral Positions",
  "description": "We are looking for...",
  "items": [
    "Bullet point 1",
    "Bullet point 2"
  ]
}
```

### Important: JSON Syntax Rules
- Strings must be in double quotes `"like this"`, not single quotes
- Arrays use square brackets `[ ]`, objects use curly braces `{ }`
- Every item in a list needs a comma after it, EXCEPT the last one
- If the site breaks after editing, you probably have a missing comma or extra comma

**Tip:** Use [JSONLint](https://jsonlint.com/) to check your edits. Copy everything between `var LAB_DATA = ` and the final `};`, paste it in, and click "Validate."

---

## How to Add Photos

1. Get a photo (ideally square, at least 200x200 pixels)
2. Name it in lowercase with hyphens: `firstname-lastname.jpg`
3. Put it in `site/images/team/`
4. Update the person's `"photo"` field in `data.js`:
   ```js
   "photo": "images/team/firstname-lastname.jpg"
   ```
5. Refresh the browser — the photo will appear

Supported formats: `.jpg`, `.jpeg`, `.png`, `.webp`

---

## How to Change the Design

### Switch the default variant
Open `site/js/main.js` and find this line near the top:
```js
const DEFAULT_VARIANT = 'B';
```
Change `'B'` to `'A'`, `'C'`, or `'D'`.

### Customize colors
Each variant's colors are in `site/css/variant-X.css`. The key variables:
```css
--bg-primary: #FAFBFC;        /* Page background */
--text-primary: #1F2937;      /* Body text color */
--text-heading: #111827;       /* Heading color */
--accent-primary: #C5050C;     /* Links, buttons, highlights */
--card-bg: #FFFFFF;            /* Card backgrounds */
--nav-bg: rgba(250,251,252,0.95); /* Navigation bar */
```

### Customize fonts
Each variant imports its own Google Fonts at the top of the CSS file. Change the `@import url(...)` and the `--font-heading`, `--font-body`, `--font-mono` variables.

---

## How to Deploy (Make It Live on the Internet)

The `site/` folder is a pure static website. It doesn't need Node.js or a server to run — the `server.js` is only for local development. You can host `site/` on any static hosting service for free.

### Option 1: Netlify (Easiest — Recommended)

1. Go to [netlify.com](https://www.netlify.com/) and sign up (free)
2. Click **"Add new site"** > **"Deploy manually"**
3. Drag and drop the entire `site/` folder onto the upload area
4. Your site is live instantly at a URL like `https://random-name.netlify.app`
5. To use a custom domain (e.g., `patankarlab.org`):
   - Go to **Site settings** > **Domain management** > **Add custom domain**
   - Follow Netlify's instructions to update your domain's DNS records

### Option 2: GitHub Pages (Free, Auto-Updates)

1. Push this repo to GitHub (if not already done)
2. Go to repo **Settings** > **Pages**
3. Under "Source", select **Deploy from a branch**
4. Choose `main` branch and `/site` folder (or rename `site/` to `docs/`)
5. Click Save — site goes live at `https://username.github.io/PatankarWeb/`

**Note:** GitHub Pages requires the repo to be public, or you need GitHub Pro for private repos.

### Option 3: Cloudflare Pages (Free)

1. Go to [pages.cloudflare.com](https://pages.cloudflare.com/) and sign up
2. Connect your GitHub account
3. Select this repository
4. Set build output directory to `site`
5. Deploy — live at `https://project-name.pages.dev`

### Option 4: Any Web Server

Copy the contents of `site/` to any web server's public directory:
```bash
# Example: copy to a server via SCP
scp -r site/* user@yourserver.com:/var/www/html/
```

---

## How to Update the Live Site

After making changes to `data.js` or any files:

### If using Netlify (manual deploy)
1. Re-drag the `site/` folder to Netlify's deploy area

### If using GitHub Pages or Cloudflare Pages
1. Commit and push your changes:
   ```bash
   git add -A
   git commit -m "Update lab website content"
   git push
   ```
2. The site auto-updates within 1-2 minutes

---

## Troubleshooting

### The site looks broken / shows no content
- Check `site/js/data.js` for JSON syntax errors
- Open browser Developer Tools (F12) > Console tab to see error messages
- Validate your JSON at [jsonlint.com](https://jsonlint.com/)

### Photos don't show up
- Make sure the filename in `data.js` exactly matches the file in `site/images/team/` (case-sensitive)
- Check that the image file isn't corrupted (try opening it directly)

### Theme doesn't change
- Make sure you're adding `?theme=A` (or B/C/D) to the URL
- Check that the CSS file exists: `site/css/variant-A.css`

### Changes don't appear after editing
- Hard refresh the browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- If using the local server, it serves `data.js` without caching, so changes should appear on normal refresh

---

## Technical Details

- **No frameworks** — pure HTML, CSS, and vanilla JavaScript
- **No build step** — edit files and they work immediately
- **Responsive** — adapts to desktop (1920px), tablet (768px), and mobile (375px)
- **Accessible** — uses semantic HTML, ARIA labels, respects `prefers-reduced-motion`
- **91 publications** verified against PubMed API with real PMIDs and DOIs
- **AI-generated images** created with Google Gemini (hero + 5 theme illustrations)
- **Team photos** sourced from UW-Madison public department pages

---

## Credits

Built with Claude Code (Anthropic) in April 2026. Research data gathered from PubMed, UW-Madison OB/GYN department, and public institutional sources. Scientific illustrations generated with Google Gemini image models.
