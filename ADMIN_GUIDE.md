# Administration Dashboard Guide

The dashboard is a private local tool for managing all portfolio content. It is **not** hosted on the public website. Start it with:

```bash
npm run admin
```

Then open **http://127.0.0.1:4321** in your browser. To run the public site alongside it, use `npm run start` (or `start.bat` / `./start.sh`).

## Security model

- The server binds strictly to `127.0.0.1` and rejects requests with any other Host header.
- First visit creates your administrator account (email + password of at least 8 characters).
- Passwords are hashed with Node's `crypto.scryptSync` + random per-account salt and compared with `crypto.timingSafeEqual`.
- Login sessions are random 32-byte tokens stored in `.admin/sessions.json`, sent as `HttpOnly; SameSite=Strict` cookies, and expire after 14 days.
- `.admin/` is listed in `.gitignore`: credentials and sessions are **never** committed or published to GitHub.
- All `/api/*` actions except setup/login/state-status require a valid local session cookie.
- No token or secret is embedded in the public frontend. Git/GitHub authentication uses your computer's existing Git credentials.

## Tabs and actions

### Add / Edit content

Form fields (all plain language, no code or JSON):

| Field | Notes |
| --- | --- |
| Section | One of Projects, Products, Skills, Tools, Research, Publications, Articles, About, Experience, Education, Certifications, Awards, Events, Contact |
| Title * | Required |
| Category | Free text; used in filters |
| Date | Date picker (`YYYY-MM-DD`) |
| Status | Free text; used in filters |
| Proficiency / familiarity level | Used in Skills and Tools filters |
| Issuer | Certificate issuer, award body, organisation |
| Role | Job title or role |
| Location | Location or venue |
| Related entry title | Exact title of another entry; connects Projects ↔ Products and other related work |
| External link | `https://…` or `mailto:…` |
| Repository link | `https://…` |
| Documentation link | `https://…` |
| Tags | Comma-separated keywords |
| Short description | Brief text shown in listings |
| Full text | Multi-paragraph body (objective, approach, results, features, article text, biography…). Plain text works; optional Markdown formatting: blank line = paragraph, `- ` = bullet, `## ` = heading, `**bold**`, `[label](https://…)` |
| Identities * | Tick one or more: Cybersecurity, Fashion, Visuals, Other |
| Choose a picture for this entry | Uploads automatically when selected (max 25 MB); shown on cards, the entry page and the CV |
| Picture path | Filled in automatically after upload, or paste an existing path such as `media/1760000000-photo.jpg` |
| Feature on homepage | Includes published entry in homepage highlights |
| Published | Untick to save as draft |

Buttons: **Save entry**, **Clear form**, **Preview public site**.

Validation on save: title, section and at least one identity are required; links must start with `https://`, `http://`, `mailto:` or `tel:`; dates must be `YYYY-MM-DD`; attached files must exist; related titles must exactly match an existing entry. Drafts with a title can be saved even if other fields are incomplete; publishing validates strictly.

### Brand, names & logos

- **Your name / portfolio name** and **Headline / tagline** set the site title and homepage lead.
- **Your photo / portrait** uploads automatically on selection and appears beside your name on the homepage, in the navigation bar and on your CV.
- Each of the three identity cards (**Cybersecurity**, **Fashion**, **Visuals**) holds that business/startup's **name**, **logo** (uploaded automatically on selection), **tagline** and **intro**. These appear on the homepage identity panels, the Identities index, the identity page and the corresponding CV version.
- Click **Save brand & logos** to publish all of these settings.

### All entries

- Searchable list with section, title, identities, `Sample`, `Featured`, and `Published`/`Draft` tags.
- **Edit** loads the entry into the form; **Delete** asks for confirmation.
- **Remove all sample content** deletes every entry marked `Sample` in one step (your entries are untouched).

### Media library

- Upload to `media`, `models`, `textures`, or `documents`. See `ASSET_GUIDE.md` for allowed extensions and limits.
- **Copy path** copies the path into the entry form's **Picture path** field.
- **Delete** removes a file; files still referenced by an entry cannot be deleted until the entry is updated.

### Review & publish

1. **1. Validate content** — checks every published entry for errors.
2. **2. Show changed files** — runs `git status --short` and displays the review list.
3. **Preview public site** — opens the local site in a new tab.
4. Type a **commit message** (at least 3 characters).
5. **Commit locally only** — runs `git add -A` and `git commit` only.
6. **Commit & push to GitHub** — requires ticking **I confirm I want to push these changes to GitHub** and confirming a pop-up; then runs `git push`.

Before committing, the server regenerates `sitemap.xml`, `robots.txt`, and `rss.xml` via `scripts/generate-meta.mjs`. Nothing is pushed without explicit confirmation.

### Account

Change your local password (8+ characters) or log out.

## How content flows

```
Dashboard form -> content/content.json (all entries, incl. drafts)
               -> src/published.json (published entries only; public site imports this)
               -> preview at http://localhost:5173
               -> git add / commit / (confirmed) push
               -> GitHub Actions -> GitHub Pages
```

Drafts are excluded from `src/published.json`, so they never appear in the public build. Never edit `src/published.json` manually — it is regenerated automatically.

For the complete beginner walkthrough, see `BEGINNER_GUIDE.md` sections D, E, F, G, H, and J.
