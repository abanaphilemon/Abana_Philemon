# Portfolio Platform — Cybersecurity · Fashion · Visuals

A single, production-quality personal portfolio with a private local administration dashboard. Built with React, TypeScript, Vite, Three.js, Framer Motion, and plain CSS. Content lives in the repository as JSON with Markdown-formatted text fields and is published for free with GitHub Actions + GitHub Pages.

**New here? Start with [`BEGINNER_GUIDE.md`](BEGINNER_GUIDE.md).** It explains everything from installing Node.js to publishing and maintaining your site.

## Quick start

```bash
npm install       # once per computer
npm run start     # public site + local dashboard together
```

Or run them separately:

```bash
npm run dev       # public site  -> http://localhost:5173
npm run admin     # dashboard   -> http://127.0.0.1:4321 (local only)
```

Other commands:

```bash
npm run build     # build production site into dist/
npm run preview   # preview production build
npm run check     # TypeScript check
```

Windows: double-click `start.bat`. Linux/macOS: run `./start.sh`.

## What is inside

| Path | Purpose |
| --- | --- |
| `src/` | Public React website (pages, components, styles, 3D hero) |
| `src/published.json` | Auto-generated published-only content consumed by the public site |
| `content/content.json` | Full content library including drafts, edited by the dashboard |
| `admin/` | Local dashboard server and UI |
| `public/media/`, `public/models/`, `public/textures/`, `public/documents/` | Uploaded assets |
| `scripts/generate-meta.mjs` | Generates `sitemap.xml`, `robots.txt`, `rss.xml` at build time |
| `scripts/start.mjs` | Launches website + dashboard together |
| `.github/workflows/deploy.yml` | GitHub Actions build & GitHub Pages deployment |
| `.admin/` | Local admin credentials & sessions (gitignored, never published) |

## Main features

- One unified website with three identity experiences (Cybersecurity, Fashion, Visuals), each automatically assembling its tagged content.
- Six-item main navigation (Home, Identities, Work, Expertise, Insights, More) with dropdowns and a compact mobile menu.
- Homepage composed from featured content selected in the dashboard — no duplicated records.
- All global sections: About, Skills, Tools & Technologies, Projects, Products, Research, Publications, Articles & Blog, Education & School, Certifications & Training, Experience, Speaking & Events, Awards & Recognition, Resume / CV, Contact.
- Relationships between Projects and Products via exact title matching, plus detail pages.
- Filtering by identity, category, year, status, proficiency/familiarity; global search; clear filters.
- Cinematic black/white/yellow (`#FFD500`) editorial design with a lightweight procedural Three.js 3D hero, Framer Motion reveals, reduced-motion support, keyboard navigation, and responsive layouts.
- SEO metadata, Open Graph tags, sitemap, robots.txt, and RSS feed for native articles.
- Local dashboard: first-time setup, scrypt-hashed password, local sessions, CRUD, drafts, validation, media uploads, preview, Git review/commit/confirmed push.

## Sample content

The site ships with clearly labelled **Sample** entries so everything can be tested immediately. In the dashboard, open **All entries → Remove all sample content** to delete all samples in one click, or replace them individually. Nothing about you has been invented.

## Documentation

- [`BEGINNER_GUIDE.md`](BEGINNER_GUIDE.md) — complete plain-language operating manual (start here)
- [`ADMIN_GUIDE.md`](ADMIN_GUIDE.md) — dashboard usage reference
- [`ASSET_GUIDE.md`](ASSET_GUIDE.md) — image, video, document, 3D and texture specifications
- [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) — GitHub setup, Pages, and publishing workflow

## Limitations

The public website is static. The dashboard runs only on the owner's computer (`127.0.0.1`) and is never deployed publicly. GitHub Free Pages requires a public source repository. There is no server-side contact form; contact uses real email and social links. Large videos should be hosted externally and linked. Custom 3D `.glb` loading is an optional advanced change; the built-in 3D visuals are generated procedurally.
