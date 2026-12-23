# Beginner's Guide — Your Personal Portfolio Platform

Welcome. This guide assumes you have **never used GitHub, never deployed a website, and do not write code**. Read it from top to bottom the first time, then keep it open whenever you need to update your portfolio.

Everything you need is already in this project folder. You do not need to pay for hosting, a database, or an online content manager.

---

## A. What Has Been Built

### What the website does

Your portfolio is a **static website** (a collection of ready-made web pages stored as files). It presents one person's work across three professional identities, plus all the normal sections a portfolio needs: projects, products, skills, tools, research, publications, articles, education, certifications, awards, experience, speaking events, CV, and contact links.

Visitors can:

- Browse the homepage and jump into your three identities.
- Filter any list by identity, category, year, status, and proficiency/familiarity level.
- Search across all published content.
- Open any entry to read the full details and see related projects and products.
- View photos, videos, and download documents.
- Download your CV and contact you directly by email or social media.

### What the three identities are

1. **Cybersecurity** — security projects, network security, ethical hacking and research, application security, tools, and relevant skills.
2. **Fashion** — fashion projects, collections, concepts, collaborations, and products.
3. **Visuals** — photography, videography, visual design, creative productions, experiments, and products.

They are **not three separate websites**. Every entry can be tagged with one or more identities (or "Other"), so the same entry automatically appears on the homepage (if featured), in its global section, and on every relevant identity page. You never type the same content twice.

### What the administration dashboard does

The dashboard is a **private control panel that only runs on your own computer**. It lets you add, edit, delete, feature, and publish all website content using ordinary forms — no code, no JSON, no Markdown. It also lets you upload images, videos, documents, 3D model files, and textures, preview your site, validate content before publishing, and push reviewed changes to your GitHub repository.

### Where website content is stored

| Location | What it holds |
| --- | --- |
| `content/content.json` | Your complete content library, including drafts. Managed by the dashboard. |
| `src/published.json` | Automatically generated list of **published-only** entries that the public website reads. Never edit by hand. |
| `public/media/` | Uploaded images, short videos, and attachments. |
| `public/models/` | Optional 3D model files (`.glb`, `.gltf`, `.obj`). |
| `public/textures/` | Optional 3D texture images. |
| `public/documents/` | Optional documents such as your CV. |
| `admin/` | The local dashboard code (server, screen, styles). |
| `src/` | The public website source code. |
| `.admin/` | Your local admin email, hashed password, and login sessions. **Never uploaded to GitHub.** |
| `.github/workflows/deploy.yml` | The automation that builds and publishes your site when you push to GitHub. |

### How the public website and local dashboard work together

1. You start the dashboard on your computer and make changes through forms.
2. Saving writes to `content/content.json` and refreshes `src/published.json` (drafts are excluded).
3. You preview the public site locally.
4. When happy, you validate, review the changed files, write a description, and confirm publishing. The dashboard commits your changes and (only if you tick the confirmation box) pushes them to GitHub.
5. GitHub automatically builds the website and publishes it at your free public URL.

The dashboard is **never** on the public website. Only the built static site is published.

---

## B. Software Installation

You need four things: **Node.js**, **Git**, a **code editor (VS Code)**, and a **web browser**. Follow these in order.

### 1. Node.js (runs the website and dashboard)

- Official site: https://nodejs.org/
- Choose the **LTS** (Long Term Support) version — the big green button. It is the most stable choice.
- **Windows:** download the `.msi` installer and double-click it. Accept the default options. Make sure "Add to PATH" is ticked (it is by default).
- **Linux (Ubuntu/Debian):** either download the `.tar.xz` from the site, or use the official NodeSource installer from https://github.com/nodesource/distributions. Simplest beginner option on Ubuntu is:
  ```bash
  sudo apt update
  sudo apt install nodejs npm
  ```
  (Your distribution's version may be older; the LTS installer from nodejs.org is preferred if you can use it.)
- **macOS:** download the `.pkg` installer and double-click it.

**Verify it worked:** open a terminal (see section C) and run:
```bash
node --version
npm --version
```
You should see version numbers such as `v22.14.0` and `10.9.2`. If you get "command not found", close and reopen the terminal, or restart your computer.

### 2. Git (saves versions and connects to GitHub)

- Official site: https://git-scm.com/downloads
- **Windows:** choose "64-bit Git for Windows Setup", run it, and accept the defaults (Git Bash gets installed).
- **macOS:** install the downloadable installer, or run `brew install git` if you use Homebrew.
- **Linux:**
  ```bash
  sudo apt update
  sudo apt install git
  ```

**Verify it worked:**
```bash
git --version
```
You should see something like `git version 2.53.0`.

### 3. Visual Studio Code (helpful editor — optional but recommended)

- Official site: https://code.visualstudio.com/
- Download the installer for your operating system (Windows: "User Installer" x64; macOS: Universal; Linux: `.deb` for Ubuntu/Debian or `.rpm` for Fedora).
- Accept the default options.

**Verify it worked:** launch VS Code; you should see a welcome screen. You do not need to write code in it — you will mainly use it to open the project folder and its terminal.

### 4. A web browser

- Chrome: https://www.google.com/chrome/
- Firefox: https://www.mozilla.org/firefox/new/
- Edge: https://www.microsoft.com/edge

Install or update any one of these. **Verify it worked:** open it and visit https://example.com — the page should load.

---

## C. Running the Website Locally

"Locally" means on your own computer, before publishing to the internet.

### 1. Open the project folder

In VS Code: **File → Open Folder…** and select the folder that contains `package.json`, `BEGINNER_GUIDE.md`, `admin`, and `src`.

### 2. Open a terminal

- **VS Code (all systems):** **Terminal → New Terminal**. A text panel opens at the bottom, already inside your project folder.
- **Windows alternative:** open the project folder in File Explorer, click the address bar, type `cmd`, and press Enter.
- **macOS/Linux alternative:** open Terminal, type `cd ` (with a space), drag the project folder into the window, and press Enter.

### 3. Install dependencies (one time only)

```bash
npm install
```
This downloads the libraries the website needs into `node_modules`. It can take a few minutes the first time. You only run this once, or again if you move the project to a new computer.

If `npm install` fails, see section I (Troubleshooting).

### 4. Start the public website

```bash
npm run dev
```
What it does: starts a local development server so you can view the website immediately. Keep this terminal window open while you work.

Open your browser and go to:

```
http://localhost:5173
```

Every change you save in the dashboard appears here right away.

### 5. Start the administration dashboard

In a **second terminal** (Terminal → New Terminal in VS Code):

```bash
npm run admin
```
What it does: starts the private dashboard, **only reachable at `http://127.0.0.1:4321`**. Nobody else on the internet can open it.

### 6. Start both together (shortcut)

Instead of two terminals, you can run:

```bash
npm run start
```
This launches both the public website and the dashboard at once.

- **Windows:** you can also double-click `start.bat`.
- **Linux/macOS:** you can also run `./start.sh` (if it is not executable, run `bash start.sh`).

Both scripts check that Node.js and dependencies are present and print a plain-English message if something is missing.

### 7. Stop the application

Click the terminal and press **Ctrl + C** (or `Cmd + C` on macOS). If you used `npm run start`, one Ctrl + C stops both.

### 8. Restart it

Open a terminal in the project folder and run `npm run dev`, `npm run admin`, or `npm run start` again. No installation step is needed on subsequent runs.

### Quick command reference

| Command | What it does |
| --- | --- |
| `npm install` | Installs required libraries (once per computer) |
| `npm run dev` | Starts the public website locally (`http://localhost:5173`) |
| `npm run admin` | Starts the local dashboard (`http://127.0.0.1:4321`) |
| `npm run start` | Starts both at the same time |
| `npm run build` | Builds the production website into the `dist` folder |
| `npm run preview` | Previews that production build locally |
| `npm run check` | Checks for technical errors (used automatically by GitHub) |

---

## D. Using the Administration Dashboard

Open `http://127.0.0.1:4321` in your browser (after running `npm run admin` or `npm run start`).

### First-time administrator setup

1. The first screen says **"First-time administrator setup"**.
2. Enter your email address (for example, `you@yourdomain.com`).
3. Enter a password with **at least 8 characters**. Use a strong password you will remember.
4. Click **Create account & sign in**.
5. Your account is stored locally in `.admin/auth.json` as a **hashed password** (never plain text) and is **excluded from GitHub**. If you delete `.admin/auth.json`, the dashboard will ask you to set up again.

### Signing in and out

- Enter your email and password, then click **Sign in**.
- Click **Log out** in the top-right corner when finished.
- To change your password: open the **Account** tab, type a new password (8+ characters), click **Change password**, then sign in again with the new one.

### The six tabs

| Tab | Purpose |
| --- | --- |
| **Add / Edit content** | Create or change any entry with simple forms, including its picture |
| **Brand, names & logos** | Set your name and portrait, plus the name, logo, tagline and intro for each of your three businesses / startups |
| **All entries** | See, edit, delete, or remove sample entries |
| **Media library** | Upload, copy paths for, and delete files |
| **Review & publish** | Validate, review changed files, commit, and push to GitHub |
| **Account** | Change your local password |

### Adding any entry (projects, products, skills, tools, research, publications, articles, education, certifications, awards, experience, events, contact, about)

1. Open the **Add / Edit content** tab.
2. In **Section**, choose the type of entry (for example, `Projects`).
3. Fill in **Title** (required) and **Short description** (the brief text shown in lists).
4. Fill in **Full text** with the details. For each type this can mean:
   - **Projects:** objective, approach and contribution, technologies, results.
   - **Products:** features, what it does, how it was built.
   - **Skills / Tools:** a short explanation of how you use it.
   - **Research / Publications:** findings, abstract, venue.
   - **Articles:** the full article text (separate paragraphs with a blank line).
   - **Certifications:** issuer, credential details, date.
   - **Awards:** what you won, awarding body, and any certificate PDF (award certificates go here, **not** under Certifications).
   - **Experience:** role, organisation, dates, responsibilities and achievements.
   - **Events:** talk title, event, location, role.
    - **Projects / Products:** caption, objective, features or story behind the picture.
   - **Resume / CV:** a note about the document, and attach your PDF.
   - **Contact:** title (e.g. "Email" or "LinkedIn") and the actual `mailto:` or `https://` address in **External link**.
   - **About:** put your name in **Title**, your headline in **Short description**, and your biography in **Full text**.
   - Plain text works perfectly in **Full text**. If you want light formatting, a blank line starts a new paragraph, `- ` starts a bullet, `## ` starts a heading, `**text**` makes it bold, and `[link text](https://…)` adds a link. You never have to learn Markdown to use the dashboard.
5. Optional fields: **Category**, **Date** (use the date picker), **Status**, **Proficiency / familiarity level**, **Issuer**, **Role**, **Location**, **Tags** (comma-separated), **External link**, **Repository link**, **Documentation link**.
   - Links must start with `https://`, `http://`, or `mailto:`.
6. Under **Identities \***, tick one or more: **Cybersecurity**, **Fashion**, **Visuals**, or **Other**. At least one must be ticked. Use **Other** when an entry does not belong to a specific identity.
7. To add a picture (works for **every** section — projects, products, skills, education, experience, certificates, awards, about, contact…), either:
   - choose a file under **Choose a picture for this entry (uploads automatically)** — the picture uploads straight away, its path appears in **Picture path**, and you see a preview; then click **Save entry**, **or**
   - upload a file in the **Media library** tab and paste its path (e.g. `media/my-photo.jpg`) into **Picture path**.
   Your picture then appears on the listing card, the entry's own detail page, and in your CV.
8. Tick **Feature on homepage** if you want this entry in the homepage's featured and section highlights.
9. Leave **Published** ticked to make it visible on the site, or untick it to save a **draft**. Drafts never appear on the public website.
10. Click **Save entry**. A confirmation appears in the yellow bar at the top.

### Assigning an entry to one or more identities

Tick multiple boxes under **Identities \*** (for example, both **Fashion** and **Visuals**). That single entry will then automatically appear in the global section, on the homepage if featured, and on both identity pages. No duplicate entry is created.

### Linking a product to a project

1. In the **Products** entry, type the project's **exact title** into **Related entry title** (you can pick it from the suggestion list).
2. Save both entries.
3. On the website, the project and product now show a clickable **Related:** link to each other, and the product's detail page links back to the project.

### Featuring content on the homepage

Tick **Feature on homepage** on any entry and keep **Published** ticked. Featured entries appear in the homepage blocks for their section (up to a sensible limit per section) and in the featured overview. Untick it to remove them from the homepage without deleting the entry.

### Saving drafts, previewing, and deleting safely

- **Draft:** untick **Published**, then **Save entry**. It stays in `content/content.json` but is excluded from `src/published.json`, so visitors cannot see it. To publish later, click **Edit** in **All entries**, tick **Published**, and save.
- **Preview:** click **Preview public site** (or **Preview public site** in the Review & publish tab) to open your local website in a new browser tab. Check how everything looks before publishing to GitHub.
- **Delete:** go to **All entries**, find the entry, and click **Delete**. You must confirm in a pop-up first. Deletion cannot be undone from the dashboard, but you can restore earlier versions from GitHub (section J).
- **Sample content:** the project starts with clearly labelled **Sample** entries so you can see how everything works. In **All entries**, click **Remove all sample content** and confirm to delete every sample entry in one go. Your own entries are kept. You can also edit or delete samples individually.

### Uploading your photo and your three businesses' names & logos

Your cybersecurity, fashion and visuals practices are treated as three distinct businesses / startups, each with its own **name, logo, tagline and intro**. Set them up once from the **Brand, names & logos** tab:

1. Open the **Brand, names & logos** tab in the dashboard.
2. Type your own name in **Your name / portfolio name** and your headline in **Headline / tagline**.
3. Under **Your photo / portrait (uploads automatically…)**, click **Choose file** and pick your picture. It uploads right away and shows a preview. (PNG, JPG, WebP, GIF or SVG; keep it under 25 MB.)
4. For each of the three cards — **Cybersecurity**, **Fashion**, **Visuals**:
   - fill in **Business / startup name** (this replaces the plain word "Cybersecurity", "Fashion" or "Visuals" across the homepage, identity pages and CV),
   - fill in **Tagline** and **Intro / about this business**,
   - under **Upload this business's logo**, click **Choose file** and select that business's logo (PNG, JPG, WebP or SVG — transparent PNG or SVG works best). It uploads automatically and shows a preview.
5. Click **Save brand & logos** at the bottom.

Your portrait now shows beside your name on the homepage, in the navigation bar and header, and on your CV. Each business name and logo shows on the homepage's **Identities** panels, on `/identities`, on that identity's own page, and on the matching CV version. You can replace any photo or logo at any time by choosing a new file and clicking **Save brand & logos** again.

**Adding pictures to entries:** open **Add / Edit content**, create or edit an entry, and choose a file under **Choose a picture for this entry (uploads automatically)**. Save the entry and its picture appears on the site's listing pages, its detail page and your CV. There is no "Gallery" section — pictures belong to the projects, products, education, experience, certificates, awards, about and other entries themselves.

### Uploading images, documents, and other media

1. Open the **Media library** tab.
2. Choose the **Folder**:
   - `media` — images, short videos, PDFs and documents used by entries.
   - `models` — 3D model files (advanced use).
   - `textures` — 3D texture images (advanced use).
   - `documents` — CVs and other documents.
3. Click **Choose file** and select the file from your computer.
4. Click **Upload file**.
5. Copy the path shown (for example `media/1760000000-my-photo.jpg`) — there is also a **Copy path** button that pastes it straight into the entry form's **Picture path** field.
6. In **Add / Edit content**, paste that path into **Picture path**, then save the entry.

**Replacing an image:** choose a new file in the entry form (or in **Brand, names & logos** for your portrait / a logo) and save. If you want to remove the old file, open **Media library** and click **Delete** next to it (the dashboard blocks deletion while an entry still uses it). See `ASSET_GUIDE.md` for dimensions and file sizes.

### Publishing changes

Follow the numbered steps in the **Review & publish** tab:

1. Click **1. Validate content**. If any published entry has a missing required field, a bad link, or a missing file, the problem is listed — fix it in **Add / Edit content** first.
2. Click **2. Show changed files** to review exactly which files were changed.
3. Optionally click **Preview public site** to check the local site once more.
4. In **3. Describe your changes**, type a short message such as `Added two new projects and updated CV`.
5. Choose one of two buttons:
   - **Commit locally only** — saves a version on your computer (nothing sent to GitHub yet).
   - **Commit & push to GitHub** — tick **I confirm I want to push these changes to GitHub**, then click the button and confirm the pop-up. Only then is anything sent to GitHub.

**Nothing is ever pushed automatically.** GitHub Actions then builds and deploys your public site within a few minutes (section G).

---

## E. Replacing Website Images and 3D Assets

See `ASSET_GUIDE.md` for the complete asset reference (folders, formats, dimensions, aspect ratios, sizes, naming, and safe replacement). Summary:

- **Homepage portrait, business logos, and project / product / certificate images:** upload through the dashboard's **Brand, names & logos** tab (portrait and logos) or the **Add / Edit content** tab (any entry's picture). Files land in `public/media/`.
- **Videos:** short `.mp4` or `.webm` files (up to 25 MB) can be uploaded the same way. For long or large videos, host them externally (e.g. YouTube/Vimeo) and paste the link into **External link**.
- **Documents and CV:** upload `.pdf` (recommended) to `public/documents/` or `public/media/` and attach it to the **Resume / CV** entry.
- **3D models and textures:** `public/models/` and `public/textures/` are provided for `.glb`/`.gltf`/`.obj` models and `.png`/`.jpg`/`.webp` textures. The current hero 3D objects are **generated procedurally with Three.js** in `src/components/Hero3D.tsx` (so the site looks complete without any large downloads or external model files). Loading a custom `.glb` into the hero is an optional advanced change for a developer — it is **not** needed for normal content management.
- **Never delete a file that an entry still uses** without first changing that entry's **Media path**; otherwise the image will not appear. Deleting a used file is also blocked in the dashboard.

---

## F. GitHub Account and Repository Setup

You only need to do this once.

### 1. Create a GitHub account

1. Go to https://github.com and click **Sign up**.
2. Enter your email, a password, and a username. Your username will appear in your free website address if you use the username site option.
3. Verify your email address when GitHub sends the confirmation message.

### 2. Create a repository

1. Sign in at https://github.com and click the **+** at the top-right → **New repository**.
2. **Repository name:** for a normal project site, use something like `portfolio`. (If you want the address `yourusername.github.io`, the repository **must** be named exactly `yourusername.github.io`.)
3. **Public or private?** Choose **Public**.
   - **Why public?** On GitHub's free plan, GitHub Pages publishes from a **public** source repository. If you choose Private, free GitHub Pages will not publish your site (private-repo Pages requires a paid GitHub plan). Remember: the dashboard's login details live in `.admin/` and are **ignored by Git**, so your password and session files are **not** uploaded. Your portfolio content is meant to be public anyway.
4. Do **not** tick "Add a README file", ".gitignore", or "Choose a license" — your project already has these files.
5. Click **Create repository**.

### 3. Connect your local project to GitHub

Open a terminal in your project folder and run these commands one at a time. Replace `YOUR_USERNAME` and `YOUR_REPO` with your actual GitHub name and repository name:

```bash
git init
git add -A
git commit -m "Initial portfolio setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

What each command does:

| Command | Meaning |
| --- | --- |
| `git init` | Turns your folder into a Git repository that can save versions. |
| `git add -A` | Stages all project files for the first snapshot (`.admin/`, `node_modules/`, and `dist/` are excluded by `.gitignore`). |
| `git commit -m "..."` | Saves that snapshot with a short description. |
| `git branch -M main` | Names the main branch `main`, which GitHub Pages deploys. |
| `git remote add origin ...` | Tells Git where your GitHub repository is. |
| `git push -u origin main` | Uploads your files to GitHub for the first time. |

### 4. Authenticate Git (so `git push` works)

GitHub no longer accepts your account password for pushing. You need a **Personal Access Token** (a special app password):

1. On GitHub, click your profile picture → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)** → **Generate new token (classic)**.
2. Give it a note like `My computer portfolio`.
3. Set an expiration (e.g. 90 days or No expiration).
4. Tick the **`repo`** scope (this grants access to push to your repository).
5. Click **Generate token** and **copy the token immediately** — GitHub only shows it once. Store it somewhere safe; treat it like a password.
6. The next time `git push` asks for a username and password:
   - **Username:** your GitHub username
   - **Password:** paste the Personal Access Token (not your GitHub login password)

**Windows tip:** Git for Windows includes "Git Credential Manager" which pops up a browser window for GitHub sign-in — follow the prompts and you may not need a manual token. On macOS/Linux, a token works everywhere.

**Never put this token in a file inside the project or in the website frontend.** The dashboard never asks for it; it simply runs `git push` using your already-configured Git credentials.

### 5. Push the first version

You already ran `git push -u origin main` above. Refresh your GitHub repository page in the browser — you should see the project files listed.

---

## G. Free GitHub Pages Hosting

### 1. Enable GitHub Pages

1. On GitHub, open your repository → **Settings** → **Pages**.
2. Under **Build and deployment**:
   - **Source:** select **GitHub Actions**.
3. That's it. No further settings are needed here.

### 2. How GitHub Actions deploys the website

The file `.github/workflows/deploy.yml` tells GitHub: whenever you push to `main` (or `master`), install dependencies, run the type check, build the static site into `dist`, and publish `dist` to GitHub Pages. This runs on GitHub's free servers — your computer does not need to be on.

### 3. Find your public website URL

- Normal repository: `https://YOUR_USERNAME.github.io/YOUR_REPO/`
- Username repository (`YOUR_USERNAME.github.io`): `https://YOUR_USERNAME.github.io/`

It may take **1–5 minutes** after your first push before the page is live. On your repository's **Settings → Pages** screen, GitHub also shows the live URL.

### 4. Repository base path (important, made simple)

This project uses **relative asset paths** (`base: "./"` in `vite.config.ts`) and **hash-based navigation** (`#/projects`, `#/fashion`, etc.). That means the exact same build works **without any changes** for both:

- `https://YOUR_USERNAME.github.io/portfolio/`
- `https://YOUR_USERNAME.github.io/`

You do **not** need to edit `vite.config.ts` when changing repository names. If you want the generated `sitemap.xml` and `rss.xml` to contain your real URL, GitHub automatically sets `GITHUB_REPOSITORY` during deployment so they are generated correctly. For local builds you can optionally set `PORTFOLIO_URL=https://YOUR_USERNAME.github.io/YOUR_REPO/`.

### 5. Confirm deployment succeeded

1. On GitHub, open the **Actions** tab of your repository.
2. You should see **"Deploy portfolio to GitHub Pages"** with a green check mark.
3. Click the run to see the **build** and **deploy** jobs.
4. Open your public URL in a browser and click through the navigation, identity pages, and search.

### 6. Fix common deployment errors

| Problem | Fix |
| --- | --- |
| Red X on Actions run | Open the run, click the failing job, and read the error at the bottom. Most often it is a broken TypeScript/content file; run `npm run check` and `npm run build` locally to reproduce it. |
| 404 page at your URL | Confirm **Settings → Pages → Source = GitHub Actions**, and that your push went to `main`. Wait a few minutes and hard-refresh (`Ctrl + F5`). |
| Blank page or missing images | Make sure you opened the URL ending in `/` (not the folder path without trailing slash), and check the browser console (F12) for errors. See section I. |
| `npm ci` fails in Actions | `package-lock.json` must be committed. Run `npm install` locally, then commit and push `package-lock.json`. |
| Pages says "Private repository not supported" | Your repository must be **Public** on the free plan (section F). |

### 7. Website and dashboard visibility — be clear about this

- The **published portfolio** is **publicly accessible** to anyone with the URL. That is the point of a portfolio.
- The **local administration dashboard is never hosted publicly**. It exists only on your computer at `http://127.0.0.1:4321` while you run `npm run admin`.

---

## H. Updating the Website Subsequently (Everyday Workflow)

1. Open the project folder in VS Code.
2. Open a terminal and start the dashboard: `npm run admin` (or `npm run start` for both).
3. Open `http://127.0.0.1:4321`, sign in, and make your changes in **Add / Edit content** or **Media library**.
4. Click **Preview public site** (`http://localhost:5173`) and check the new content, images, and filters.
5. Open the **Review & publish** tab:
   - click **1. Validate content**
   - click **2. Show changed files**
   - enter a commit message
   - tick the confirmation box and click **Commit & push to GitHub** (confirm the pop-up).
6. GitHub Actions automatically builds and deploys the update (usually 1–3 minutes). Check the **Actions** tab if you want to watch.
7. Open your public website URL and refresh to confirm the update is live.

### Updating from another computer safely

1. On the new computer, install Node.js and Git (section B), choose **File → Open Folder / Clone Repository** in VS Code, or run:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
   cd YOUR_REPO
   npm install
   ```
2. Run `npm run admin`. Because `.admin/auth.json` is **not** stored in GitHub, the dashboard will ask you to set up a local administrator account on that computer (your own email and password there). Content itself comes from `content/content.json`, which **is** stored in GitHub.
3. Before editing, make sure your copy is up to date:
   ```bash
   git pull
   ```
   Then make changes through the dashboard and publish as usual. If `git push` is rejected because another computer pushed newer changes first, run `git pull`, review, and try again. Do not force-push.

---

## I. Troubleshooting

| Problem | What to do |
| --- | --- |
| **"node is not recognized" / "node: command not found"** | Node.js is not installed or the terminal was opened before installation. Close and reopen the terminal; restart your computer if needed. Verify with `node --version` (section B). |
| **"git is not recognized"** | Install Git (section B), close and reopen the terminal, verify with `git --version`. |
| **`npm install` fails** | Check your internet connection, then run `npm install` again. If a permission error appears on Linux/macOS, avoid `sudo npm install`; instead fix npm permissions or use the official Node.js LTS installer. Delete `node_modules` and `package-lock.json` only if advised, then run `npm install` again. |
| **Website not starting** | Make sure you are in the project folder (the one with `package.json`) when running `npm run dev`. Look at the terminal for the exact error message. |
| **"Port already in use" / dashboard not opening** | Another copy of the site or dashboard is already running. Check your open terminals — Vite may have moved to `http://localhost:5174`. For the dashboard, close the other `npm run admin` terminal, or change the port by running `ADMIN_PORT=4322 npm run admin` (Linux/macOS) / `set ADMIN_PORT=4322 && npm run admin` (Windows Command Prompt) and opening `http://127.0.0.1:4322`. |
| **Dashboard shows "Please sign in again"** | Your 14-day local session expired. Sign in again with your email and password. If you forgot the password, delete `.admin/auth.json` while the dashboard is stopped and restart it to create a new account. |
| **Dashboard refuses to open from another device or address** | This is intentional: it binds to `127.0.0.1` only and rejects other host headers for your safety. Use it on the owner's computer. |
| **Images or logos not appearing** | Make sure you clicked **Save entry** or **Save brand & logos** after uploading. Check that the **Picture path** / **Logo path** matches a file in **Media library** (e.g. `media/1234-photo.jpg`), that the file still exists, and that it is an image format (`.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg`, `.avif`). Upload it again if needed. |
| **"Link must start with https:// or mailto:"** | Add `https://` at the start of external links, or `mailto:` for email addresses. |
| **"Related title does not match any existing entry"** | The **Related entry title** must be spelled **exactly** like the other entry's **Title**, with matching capitalisation. Pick it from the suggestion list. |
| **GitHub authentication errors on push** | Use a Personal Access Token with the `repo` scope as your password (section F). Windows users can use Git Credential Manager. |
| **Git push failures ("rejected", "non-fast-forward")** | Another computer pushed changes first. Run `git pull` in the terminal, then `git push` again. Never use force push unless you know what you are doing. |
| **GitHub Actions failures** | Open the **Actions** tab → the red run → the failing job for the error log. Run `npm run check` and `npm run build` locally to see the same error and fix it. |
| **Website showing a blank page** | Open the browser console (F12 → Console) and note the error. Try `npm run build` locally: if it fails, the error message tells you what is wrong. Also confirm `index.html` and `dist/` were generated. |
| **Incorrect GitHub Pages paths** | This project uses relative paths and hash navigation, so path issues are rare. Always open the URL with a trailing `/` (e.g. `https://user.github.io/portfolio/`), not `.../portfolio`. |
| **Website not updating after deployment** | Check **Actions** for a green deployment, wait 1–5 minutes, then hard-refresh (`Ctrl + F5`) or open in a private window to bypass browser cache. Confirm you clicked **Commit & push to GitHub** (not **Commit locally only**). |

---

## J. Backup and Recovery

### How GitHub stores previous versions

Every time you commit and push, GitHub saves a complete snapshot of your project. You can browse history in your repository by clicking **Commits** (or the commit count) on GitHub. This means your content is backed up online and you can return to an older version.

### Back up the project locally

Plug in an external drive or choose a safe folder, then copy the entire project folder **excluding** `node_modules`, `dist`, and `.admin` (you can copy everything if you prefer; `node_modules` is just re-downloadable). Better still, clone a second copy from GitHub:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git portfolio-backup
```

Or make a ZIP of the project folder from File Explorer / Finder (exclude `node_modules` to keep it small).

### Restore an earlier version

1. Find the commit you want on GitHub (Commits history) and copy its short commit ID (e.g. `a1b2c3d`).
2. In a terminal inside the project folder, run:
   ```bash
   git log --oneline
   ```
   to see your local history, then:
   ```bash
   git checkout a1b2c3d -- content/content.json src/published.json
   ```
   to restore just the content from that commit, or `git revert <commit-id>` to undo an entire commit safely.
3. Restart the dashboard; it reads `content/content.json`, so your restored content appears immediately.
4. Preview, then publish the restoration so GitHub is updated too.

### Recover deleted content

1. Find the commit **before** the deletion with `git log --oneline`.
2. Restore the content file from that commit as shown above:
   ```bash
   git checkout <earlier-commit-id> -- content/content.json
   ```
3. Restart the dashboard, find the entry, and save it (or copy the text from `content/content.json` if needed).

### Avoid accidentally losing work

- Use **Draft** (untick **Published**) while working on long pieces, and save often.
- Click **1. Validate content** and **2. Show changed files** before publishing.
- Keep the **Remove all sample content** action for when you are ready, and remember you can restore from GitHub if you change your mind.
- Do not edit `.admin/`, `package-lock.json`, or `src/published.json` by hand.

---

## K. Important Limitations

Please understand these clearly:

1. **The public website is static.** It is built from files and hosted on GitHub Pages. It has no live database and no server-side code.
2. **The local dashboard must run on your own computer.** It is a local Node.js service bound to `127.0.0.1`, started with `npm run admin`.
3. **The dashboard is not a public remote admin panel.** It cannot be accessed from the internet, and it should never be deployed to GitHub Pages.
4. **GitHub Free Pages uses a public source repository.** Your portfolio content is public; your local admin password hash and sessions in `.admin/` are excluded from Git and never uploaded.
5. **There is no server-side contact form.** Contact works through real `mailto:` email links and social media links that you manage in the dashboard — no fake form that silently discards messages.
6. **Large videos should be hosted externally and embedded via a link.** Uploads are limited to 25 MB per file to keep the repository fast and within GitHub's recommended size limits.
7. **3D hero objects are procedural.** The Three.js visuals in `src/components/Hero3D.tsx` are generated in code so the site works immediately without downloading large model files. Folders for 3D models and textures exist, but wiring a custom `.glb` model into the hero is an optional advanced task for a developer, not part of everyday content management.
8. **Uploads and publishing depend on your local Git/GitHub setup.** The dashboard runs `git status`, `git add`, `git commit`, and (only on confirmation) `git push` using the Git installation and credentials on your computer.

---

Need more detail? See `README.md` (quick start), `ADMIN_GUIDE.md` (dashboard), `ASSET_GUIDE.md` (media specifications), and `DEPLOYMENT_GUIDE.md` (GitHub and hosting).
