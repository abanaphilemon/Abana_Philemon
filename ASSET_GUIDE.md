# Asset Guide — Images, Video, Documents, 3D & Textures

All website media lives inside `public/`. Upload files through the **Media library** tab of the local dashboard (recommended for non-technical use), or use **Attach an image, video or document** directly in an entry form. Uploaded files are automatically given a timestamped filename such as `media/1760000000-studio-portrait.jpg` to prevent accidental overwrites.

## Folder paths and supported formats

| Folder (in project) | Path used in an entry | Allowed formats | Max size |
| --- | --- | --- | --- |
| `public/media/` | `media/filename.ext` | `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.svg`, `.avif`, `.mp4`, `.webm`, `.pdf`, `.docx`, `.doc`, `.txt` | 25 MB per file |
| `public/models/` | `models/filename.ext` | `.glb`, `.gltf`, `.obj` | 25 MB per file |
| `public/textures/` | `textures/filename.ext` | `.png`, `.jpg`, `.jpeg`, `.webp` | 25 MB per file |
| `public/documents/` | `documents/filename.ext` | `.pdf`, `.docx`, `.doc`, `.txt` | 25 MB per file |

Images, video, and PDFs used by entries should go in `public/media/` so they are referenced as `media/...`. The other folders are available for specialised assets.

## Recommended dimensions, aspect ratios, and file sizes

| Asset type | Recommended dimensions | Aspect ratio | Target file size | Format |
| --- | --- | --- | --- | --- |
| Homepage / hero imagery | 1920 × 1280 px | 3:2 | < 400 KB | `.webp` or `.jpg` |
| Identity panel / banner | 1600 × 1000 px | 16:10 | < 350 KB | `.webp` or `.jpg` |
| Project & product images | 1600 × 1000 px | 16:10 (displayed in a 16:10 frame) | < 350 KB | `.webp` or `.jpg` |
| Logos / icons / graphics with transparency | 512 × 512 px or vector | 1:1 | < 100 KB | `.png` or `.svg` |
| Short videos | 1280 × 720 px | 16:9 | < 10 MB (keep under 25 MB) | `.mp4` (H.264) |
| CV / certificates / documents | A4 portrait | — | < 5 MB | `.pdf` |
| 3D textures | 1024 × 1024 px or 2048 × 2048 px (power of two) | 1:1 | < 1 MB | `.webp`, `.jpg`, `.png` |
| 3D models | Optimised low-poly, compressed | — | < 5 MB | `.glb` |

Images are displayed with `object-fit: cover` inside responsive frames, so centering your subject and keeping important details away from the edges works best. Always provide a meaningful **Short description** for each item — it is used as the image's alternative text for screen readers.

## Naming conventions

- Use lowercase letters, numbers, hyphens, and underscores only: `noir-capsule-01.webp`, `cv-2026.pdf`.
- Avoid spaces, capital letters, and special characters (the dashboard sanitises uploaded names automatically, but clean names are easier to recognise).
- Include a short descriptive name and an optional version or date: `studio-portrait-2026.webp`.
- Do not rely on replacing a file with the same name: uploads are timestamped, so you update an entry by changing its **Media path** instead.

## Replacing an existing asset without breaking the website

**Images, video, documents (normal workflow):**

1. Open the local dashboard → **Media library**.
2. Upload the new file to `media` (or `documents` for a CV). Copy the new path with **Copy path**.
3. Open **All entries** → **Edit** the entry that uses the old asset.
4. Replace **Or choose an existing media path** with the new path (or use **Attach an image, video or document** to upload directly), then click **Save entry**.
5. Click **Preview public site** and confirm the new asset appears.
6. If you no longer need the old file, delete it in **Media library**. The dashboard will refuse to delete a file that is still referenced by an entry — update all entries first.
7. Review & publish to GitHub when ready.

**Advanced: manually replacing a file on disk**

If you copy a file directly into `public/media/` with the **exact same filename** as the path in your entry, it replaces the asset without changing any entry. Keep the extension identical (for example replace `photo.webp` with another `photo.webp`). Then preview and publish (commit & push) so GitHub gets the new file.

## 3D models and textures — important note

The 3D hero visuals in `src/components/Hero3D.tsx` are **procedurally generated with Three.js** (geometric forms, lighting, and pointer interaction). They require no model files, load lazily only on supported devices, respect `prefers-reduced-motion`, and fall back to a CSS graphic if WebGL is unavailable.

`public/models/` and `public/textures/` are provided for storing `.glb`/`.gltf`/`.obj` models and texture images, and the dashboard can upload to them. However, **the current 3D hero does not load external model files**. Wiring a custom `.glb` into the hero is an optional developer task (using Three.js `GLTFLoader` in `src/components/Hero3D.tsx`), not part of everyday content management. Normal portfolio updates never require touching 3D code.

## Large videos

GitHub Pages and Git repositories are not designed for large video hosting. Uploads are capped at 25 MB. For longer videos, upload to a video host (such as YouTube or Vimeo) and paste the sharing URL into the entry's **External link** field instead of attaching a file.

## Missing media handling

If a file path is invalid or the file was deleted, the public site automatically hides the broken image/video frame rather than displaying a broken-image icon, and any document link will simply not appear. Validation in the dashboard prevents publishing entries whose attached local file is missing.
