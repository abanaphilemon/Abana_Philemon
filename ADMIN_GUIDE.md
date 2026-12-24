# Easy Editor Guide

The editor is a private local tool for managing your portfolio. It is **not** hosted on the public website. Start it with:

```bash
npm run start     # website + editor together
```

Then open **http://127.0.0.1:4321** in your browser. First visit creates your local admin account (email + password of at least 8 characters). To run separately: `npm run dev` (website at http://localhost:5173) and `npm run admin` (editor at 127.0.0.1:4321).

## How the editor is organised

The left menu has three groups:

1. **Your profile & logos** — your name, headline, location, personal photo, and the name, logo, tagline and intro for each of your three businesses (Cybersecurity, Fashion, Visuals). Click **Save profile & logos** to publish them.
2. **Add to your website** — one page per section: Projects, Products, About, Experience, Education, Certifications, Awards, Skills, Tools, Research, Publications, Articles, Events, Contact. Each page has its own simple form with fields written for that section, plus a list of everything already added there (with thumbnails, **Edit** and **Delete**).
3. **Finish up** — **Picture library** (all uploaded files, reusable in any section) and **Publish changes** (validate, review, and push to GitHub).

## Adding content and pictures

1. Click a section in the left menu, e.g. **Projects**.
2. Choose a picture in the **Cover picture** box — click the box or drag a file into it. Upload starts immediately; a preview appears. PNG, JPG, WebP, GIF, SVG and AVIF work (up to 25 MB). Certificates and reports can also be PDFs. You can also reuse a picture already in the **Picture library** from the dropdown under the upload box.
3. Fill in the section's plain-language fields (name, short description, full story, dates, location, links…). Only the field marked `*` and at least one **identity** are required.
4. Tick the identity buttons on the right (**Cybersecurity**, **Fashion**, **Visuals**, **Other**). An entry can belong to more than one.
5. Leave **Show on homepage** / **Visible on website** ticked, then click **Save & show on website**.

The picture immediately appears on the section listing, the homepage if featured, the entry's own detail page, and your CV. To change a picture later, click **Edit** on the entry card, choose a replacement (or **Remove**), and save.

**Why a picture might not appear:** make sure you clicked **Save** after the "Picture ready" message, and check that the picture is still listed in **Picture library**. Uploaded files live in `public/media/` and are served at `/media/…` by the website.

## Your profile, portrait and business logos

Open **Your profile & logos**:
- **Your name**, **Headline**, **Where are you based?** and **Your photo / portrait** appear on the homepage, in the navigation bar, and on your CV.
- Each business card (**Cybersecurity**, **Fashion**, **Visuals**) has a **Business / startup name**, **Short tagline**, **About this business** and **Logo**. These appear on the homepage identity panels, `/identities`, the identity page, and the matching CV version.

Choose your files (they upload automatically) and click **Save profile & logos**.

## Picture library

All uploaded files appear here. **Use in form** selects a file for the next entry or profile form you open; **Copy path** copies the path so you can paste it into the path field under any picture box. You can also reuse a file from the dropdown in any section's picture box. **Delete** removes a file that is not currently used by an entry or logo.

## Publish changes

Your edits are saved on this computer and show up right away in **View website**. To put them online:

1. Click **Check now** to validate every published entry.
2. Click **See changed files** to review what changed, and **View website** to check the result.
3. Type a short description, tick the confirmation box, and click **Publish to GitHub**.

Nothing is pushed without explicit confirmation. Publishing regenerates `sitemap.xml`, `robots.txt`, and `rss.xml`, then commits and pushes using your computer's Git credentials (see `DEPLOYMENT_GUIDE.md` to connect GitHub if this folder is not a Git repository yet).

## Security model

- The server binds strictly to `127.0.0.1` and rejects requests with any other Host header.
- Passwords are hashed with `crypto.scryptSync` + random salt and compared with `crypto.timingSafeEqual`.
- Sessions are random 32-byte tokens in `.admin/sessions.json`, sent as `HttpOnly; SameSite=Strict` cookies, expiring after 14 days.
- `.admin/` is gitignored: credentials and sessions are never committed or published.

## How content flows

```
Editor -> content/content.json (all entries, incl. hidden drafts)
       -> src/published.json (published entries only; public site reads this)
       -> preview at http://localhost:5173
       -> git add / commit / (confirmed) push
       -> GitHub Actions -> GitHub Pages
```
