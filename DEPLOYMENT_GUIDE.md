# Deployment Guide — GitHub, Actions & GitHub Pages

This guide covers connecting your local project to GitHub and publishing it for free. For a complete beginner walkthrough with screenshots-level detail and explanations of every command, read `BEGINNER_GUIDE.md` sections F, G, H, I, and J.

## Overview

```
Your computer (dashboard) --git commit--> local Git repo
                           --git push (confirmed)--> GitHub repository (Public)
                           --GitHub Actions--> build (npm ci, npm run check, npm run build)
                           --upload-pages-artifact + deploy-pages--> https://USER.github.io/REPO/
```

The local administration dashboard (`npm run admin`, `http://127.0.0.1:4321`) is **never deployed**. Only the static `dist/` output is published.

## 1. Create the GitHub repository

1. Create a GitHub account at https://github.com if you do not have one.
2. **+ → New repository**.
3. Name it `portfolio` (or `YOUR_USERNAME.github.io` for a user site).
4. Select **Public** — GitHub Free Pages publishes from a public source repository (private-repo Pages requires a paid plan).
5. Leave "Add a README", ".gitignore", and license unchecked; this project already includes them.
6. Click **Create repository**.

## 2. Connect and push your first version

In a terminal in the project folder:

```bash
npm install
git init
git add -A
git commit -m "Initial portfolio setup"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

`.gitignore` excludes `node_modules/`, `dist/`, and `.admin/`. Your local admin password hash, sessions, and credentials are never committed. `content/content.json` and `src/published.json` **are** committed so your content is backed up and available on other computers.

### Git authentication

GitHub requires a Personal Access Token (classic) with the **`repo`** scope for command-line pushes (GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token). Use your GitHub username and the token as your password when prompted, or use Git Credential Manager on Windows. Never store the token in project files or the public frontend.

## 3. Enable GitHub Pages with Actions

1. In your repository on GitHub: **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. The workflow `.github/workflows/deploy.yml` runs on pushes to `main` or `master` and can also be triggered manually from **Actions → Deploy portfolio to GitHub Pages → Run workflow**.

GitHub's `actions/upload-pages-artifact@v3` and `actions/deploy-pages@v4` handle deployment without extra tokens or configuration.

## 4. Base path and routing

- `vite.config.ts` sets `base: "./"` so all built asset URLs are relative.
- Navigation uses `HashRouter` (`#/projects`, `#/fashion`, …), which works on both `https://USER.github.io/REPO/` and `https://USER.github.io/` without 404s on deep links or refresh.
- `scripts/generate-meta.mjs` generates `public/sitemap.xml`, `public/robots.txt`, and `public/rss.xml` during `npm run build`. It reads GitHub's `GITHUB_REPOSITORY` environment variable automatically to build the correct public URL. Locally you can override with `PORTFOLIO_URL`:

```bash
PORTFOLIO_URL=https://YOUR_USERNAME.github.io/portfolio/ npm run build
```

No base-path edits are needed when moving between a repository site and a username site.

## 5. Everyday publishing workflow

1. `npm run admin` (or `npm run start`).
2. Make edits in the dashboard; preview at `http://localhost:5173`.
3. **Review & publish** → **1. Validate content** → **2. Show changed files** → enter a commit message.
4. Tick **I confirm I want to push these changes to GitHub** and click **Commit & push to GitHub** (confirm the pop-up). Or choose **Commit locally only** and push later from the terminal with `git push`.
5. Watch **Actions** on GitHub for a green check, then open your public URL and refresh.

## 6. Deployment checks and common fixes

| Symptom | Cause / fix |
| --- | --- |
| Actions red X | Open the failing job log. Reproduce locally with `npm run check && npm run build`. |
| `npm ci` fails | Commit `package-lock.json` (`git add package-lock.json && git commit -m "Update lockfile" && git push`). |
| 404 at public URL | Ensure **Settings → Pages → Source = GitHub Actions**, push to `main`, wait a few minutes. |
| Blank page / wrong assets | Always access the URL ending in `/`, e.g. `https://user.github.io/portfolio/`. Check F12 console for errors. |
| Stale content after deploy | Wait 1–5 minutes, hard-refresh (`Ctrl + F5`), verify you used **Commit & push** and not **Commit locally only**. |
| Push rejected | Run `git pull`, resolve any differences, then `git push`. Never force-push. |

## 7. Restoring a previous deployment

GitHub keeps every commit. Use `git log --oneline` to find an earlier commit, then `git revert <commit-id>` (safe undo) or `git checkout <commit-id> -- content/content.json src/published.json` to restore content only, followed by a commit and push. Deployments are also re-runnable from the Actions tab.
