import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(ROOT);
const PORT = Number(process.env.ADMIN_PORT || 4321);
const HOST = "127.0.0.1";
const ADMIN_DIR = path.join(ROOT, "admin");
const AUTH_FILE = path.join(ROOT, ".admin/auth.json");
const SESSION_FILE = path.join(ROOT, ".admin/sessions.json");
const DB_FILE = path.join(ROOT, "content/content.json");
const PUBLISHED_FILE = path.join(ROOT, "src/published.json");
const SETTINGS_FILE = path.join(ROOT, "content/settings.json");
const PUBLISHED_SETTINGS_FILE = path.join(ROOT, "src/settings.json");
const MEDIA_ROOTS = { media: "public/media", models: "public/models", textures: "public/textures", documents: "public/documents" };
const PUBLIC_DIR = path.join(ROOT, "public");
const MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml", ".avif": "image/avif", ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf", ".txt": "text/plain; charset=utf-8", ".doc": "application/msword", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".obj": "text/plain; charset=utf-8" };
const TYPES = ["Projects", "Products", "Skills", "Tools", "Research", "Publications", "Articles", "About", "Experience", "Education", "Certifications", "Awards", "Events", "Contact"];
const IDENTITIES = ["Cybersecurity", "Fashion", "Visuals", "Other"];
const BRAND_IDENTITIES = ["Cybersecurity", "Fashion", "Visuals"];
const EXTS = { media: ["png","jpg","jpeg","webp","gif","svg","avif","mp4","webm","pdf","docx","doc","txt"], models: ["glb","gltf","obj"], textures: ["png","jpg","jpeg","webp"], documents: ["pdf","docx","doc","txt"] };
const MAX_UPLOAD = 25 * 1024 * 1024;
const SITE_URL = process.env.SITE_URL || "http://localhost:5173/";

const readJson = (f, d) => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : d;
const writeJson = (f, v) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(v, null, 2)); };
const hashPassword = (p, salt) => crypto.scryptSync(p, salt, 64).toString("hex");
const safeEqual = (a, b) => { const x = Buffer.from(a || ""), y = Buffer.from(b || ""); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

const emptyBrand = () => ({ name: "", logo: "", tagline: "", intro: "" });
const defaultSettings = () => ({ siteName: "", tagline: "", location: "", profilePhoto: "", identities: Object.fromEntries(BRAND_IDENTITIES.map(n => [n, emptyBrand()])) });
function readSettings() {
  const s = readJson(SETTINGS_FILE, {});
  return {
    siteName: String(s.siteName || ""),
    tagline: String(s.tagline || ""),
    location: String(s.location || ""),
    profilePhoto: String(s.profilePhoto || ""),
    identities: Object.fromEntries(BRAND_IDENTITIES.map(n => [n, { ...emptyBrand(), ...(s.identities?.[n] || {}) }])),
  };
}
function resolvePublic(f) {
  if (!f || /^https?:\/\//i.test(f)) return null;
  const full = path.resolve(PUBLIC_DIR, String(f).replace(/^\/+/, ""));
  const rel = path.relative(PUBLIC_DIR, full);
  return rel.startsWith("..") || path.isAbsolute(rel) ? null : full;
}
function validFilePath(f) {
  if (!f || /^https?:\/\//i.test(f)) return true;
  const resolved = resolvePublic(f);
  return !!resolved && fs.existsSync(resolved) && fs.statSync(resolved).isFile();
}
function syncPublished() {
  const all = readJson(DB_FILE, []);
  const published = all.filter(i => i.published !== false);
  writeJson(PUBLISHED_FILE, published);
  writeJson(PUBLISHED_SETTINGS_FILE, readSettings());
  return { all, published };
}
function validateItem(item, all) {
  const errs = [];
  if (!TYPES.includes(item.type)) errs.push("Choose a valid section.");
  if (!String(item.title || "").trim()) errs.push("Title is required.");
  if (!Array.isArray(item.identities) || item.identities.length === 0) errs.push("Select at least one identity (use Other if none apply).");
  if (item.identities?.some(x => !IDENTITIES.includes(x))) errs.push("Invalid identity selected.");
  for (const k of ["link", "repo", "docLink"]) {
    if (item[k] && !/^(https?:\/\/|mailto:|tel:)/i.test(item[k])) errs.push(`${k} must start with https://, http://, mailto: or tel:.`);
  }
  for (const k of ["date", "endDate"]) {
    if (item[k] && !/^\d{4}-\d{2}-\d{2}$/.test(item[k])) errs.push(`${k} must be in YYYY-MM-DD format.`);
  }
  if (item.file && !/^https?:\/\//i.test(item.file)) {
    const resolved = resolvePublic(item.file);
    if (!resolved || !fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) errs.push(`Attached file "${item.file}" is missing. Upload it again or clear the field.`);
  }
  if (item.related) {
    const exists = all.some(i => i.id !== item.id && i.title.toLowerCase() === item.related.toLowerCase());
    if (!exists) errs.push(`Related title "${item.related}" does not match any existing entry (exact title required).`);
  }
  return errs;
}
function validateAllForPublish(all) {
  const errs = [];
  const published = all.filter(i => i.published !== false);
  const ids = new Set();
  for (const i of published) {
    if (ids.has(i.id)) errs.push(`Duplicate ID: ${i.id}`);
    ids.add(i.id);
    validateItem(i, all).forEach(e => errs.push(`${i.title || i.id}: ${e}`));
  }
  return errs;
}
function listFiles() {
  const out = [];
  for (const [bucket, dir] of Object.entries(MEDIA_ROOTS)) {
    fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
    for (const name of fs.readdirSync(path.join(ROOT, dir))) {
      const full = path.join(ROOT, dir, name);
      if (!fs.statSync(full).isFile()) continue;
      out.push({ bucket, name, path: `${dir}/${name}`, webPath: `${bucket}/${name}`, size: fs.statSync(full).size });
    }
  }
  return out;
}
function sessions() { return readJson(SESSION_FILE, {}); }
function getSession(req) {
  const cookie = req.headers.cookie || "";
  const token = cookie.split(";").map(c => c.trim()).find(c => c.startsWith("s="))?.slice(2);
  if (!token) return false;
  const s = sessions();
  if (!s[token] || s[token].expires < Date.now()) return false;
  return true;
}
function sessionCookie(token) { return `s=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24 * 14}`; }

const send = (res, data, code = 200, headers = {}) => {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
  res.end(JSON.stringify(data));
};
const STATIC = { "/": ["admin/index.html", "text/html; charset=utf-8"], "/style.css": ["admin/style.css", "text/css; charset=utf-8"], "/app.js": ["admin/app.js", "text/javascript; charset=utf-8"] };

http.createServer(async (req, res) => {
  try {
    const host = (req.headers.host || "").split(":")[0];
    if (host !== "127.0.0.1" && host !== "localhost") return send(res, { error: "This dashboard only runs locally." }, 403);
    const url = (req.url || "/").split("?")[0];
    if (req.method === "GET") {
      if (STATIC[url]) {
        const [file, type] = STATIC[url];
        res.writeHead(200, { "content-type": type, "cache-control": "no-store" });
        return res.end(fs.readFileSync(path.join(ROOT, file)));
      }
      if (Object.keys(MEDIA_ROOTS).some(b => url === `/${b}` || url.startsWith(`/${b}/`))) {
        const full = resolvePublic(url.slice(1));
        if (!full || !fs.existsSync(full) || !fs.statSync(full).isFile()) return send(res, { error: "File not found." }, 404);
        res.writeHead(200, { "content-type": MIME[path.extname(full).toLowerCase()] || "application/octet-stream", "cache-control": "no-store" });
        return res.end(fs.readFileSync(full));
      }
      if (url === "/api/state") {
        const auth = readJson(AUTH_FILE, null);
        const logged = getSession(req);
        const { all } = syncPublished();
        return send(res, { setup: !auth, logged, email: logged ? auth?.email : undefined, items: logged ? all : [], media: logged ? listFiles() : [], types: TYPES, identities: IDENTITIES, brandIdentities: BRAND_IDENTITIES, settings: logged ? readSettings() : defaultSettings(), siteUrl: SITE_URL });
      }
      return send(res, { error: "Not found." }, 404);
    }
    if (req.method !== "POST") return send(res, { error: "Method not allowed." }, 405);
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (Buffer.byteLength(raw) > MAX_UPLOAD * 1.6) throw Error("Upload is too large (maximum 25 MB).");
    }
    const body = raw ? JSON.parse(raw) : {};
    const auth = readJson(AUTH_FILE, null);

    if (url === "/api/setup" || url === "/api/login") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error("Enter a valid email address.");
      if (password.length < 8) throw Error("Password must be at least 8 characters.");
      if (url === "/api/setup" || !auth) {
        if (auth) throw Error("Setup is already complete. Please sign in instead.");
        const salt = crypto.randomBytes(16).toString("hex");
        writeJson(AUTH_FILE, { email, salt, hash: hashPassword(password, salt), created: new Date().toISOString() });
      } else {
        if (email !== auth.email || !safeEqual(hashPassword(password, auth.salt), auth.hash)) throw Error("Wrong email or password.");
      }
      const token = crypto.randomBytes(32).toString("hex");
      const s = sessions(); s[token] = { expires: Date.now() + 14 * 24 * 3600 * 1000 }; writeJson(SESSION_FILE, s);
      return send(res, { ok: true }, 200, { "set-cookie": sessionCookie(token) });
    }
    if (!getSession(req)) return send(res, { error: "Please sign in again." }, 401);

    if (url === "/api/logout") {
      const token = (req.headers.cookie || "").split(";").map(c => c.trim()).find(c => c.startsWith("s="))?.slice(2);
      const s = sessions(); delete s[token]; writeJson(SESSION_FILE, s);
      return send(res, { ok: true }, 200, { "set-cookie": "s=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0" });
    }
    if (url === "/api/password") {
      const p = String(body.password || "");
      if (p.length < 8) throw Error("New password must be at least 8 characters.");
      writeJson(AUTH_FILE, { ...auth, hash: hashPassword(p, auth.salt) });
      return send(res, { ok: true, message: "Password changed." });
    }
    const { all } = syncPublished();
    if (url === "/api/state") return send(res, { setup: false, logged: true, email: auth.email, items: all, media: listFiles(), types: TYPES, identities: IDENTITIES, brandIdentities: BRAND_IDENTITIES, settings: readSettings(), siteUrl: SITE_URL });

    if (url === "/api/settings") {
      const incoming = body.settings || {};
      const s = defaultSettings();
      s.siteName = String(incoming.siteName || "").trim();
      s.tagline = String(incoming.tagline || "").trim();
      s.location = String(incoming.location || "").trim();
      s.profilePhoto = String(incoming.profilePhoto || "").trim();
      for (const n of BRAND_IDENTITIES) {
        const b = incoming.identities?.[n] || {};
        s.identities[n] = {
          name: String(b.name || "").trim(),
          logo: String(b.logo || "").trim(),
          tagline: String(b.tagline || "").trim(),
          intro: String(b.intro || "").trim(),
        };
      }
      const paths = [s.profilePhoto, ...BRAND_IDENTITIES.map(n => s.identities[n].logo)];
      const bad = paths.find(p => !validFilePath(p));
      if (bad) throw Error(`Image path "${bad}" is missing. Upload the image again or clear the field.`);
      writeJson(SETTINGS_FILE, s);
      syncPublished();
      return send(res, { ok: true, settings: s });
    }

    if (url === "/api/upload") {
      const bucket = MEDIA_ROOTS[body.bucket] ? body.bucket : "media";
      const ext = String(body.name || "").split(".").pop().toLowerCase();
      if (!EXTS[bucket].includes(ext)) throw Error(`File type .${ext} is not allowed in ${bucket}. Allowed: ${EXTS[bucket].join(", ")}`);
      const buf = Buffer.from(String(body.data || ""), "base64");
      if (!buf.length || buf.length > MAX_UPLOAD) throw Error("File is empty or larger than 25 MB.");
      const clean = String(body.name).replace(/[^a-zA-Z0-9._-]/g, "-").replace(/^-+/, "").slice(0, 90);
      const destName = `${Date.now()}-${clean}`;
      const dest = path.join(ROOT, MEDIA_ROOTS[bucket], destName);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, buf);
      return send(res, { ok: true, webPath: `${bucket}/${destName}` });
    }
    if (url === "/api/media/delete") {
      const bucket = String(body.bucket || ""), name = String(body.name || "");
      if (!MEDIA_ROOTS[bucket] || name.includes("/") || name.includes("..")) throw Error("Invalid file.");
      const full = path.join(ROOT, MEDIA_ROOTS[bucket], name);
      if (!fs.existsSync(full)) throw Error("File not found.");
      const webPath = `${bucket}/${name}`;
      const s = readSettings();
      const profilePaths = [s.profilePhoto, ...BRAND_IDENTITIES.map(n => s.identities[n].logo)].filter(Boolean);
      const usedBy = [
        ...all.filter(i => i.file === webPath || i.file === `media/${name}`).map(i => i.title),
        ...profilePaths.filter(p => p === webPath || p === `media/${name}`).map(() => "Profile or business logo"),
      ];
      if (usedBy.length) throw Error(`Cannot delete: used by ${usedBy.join(", ")}.`);
      fs.unlinkSync(full);
      return send(res, { ok: true });
    }
    if (url === "/api/save") {
      const item = { ...body };
      delete item.upload;
      item.id = item.id || crypto.randomUUID();
      item.published = !!item.published;
      item.featured = !!item.featured;
      item.identities = Array.isArray(item.identities) ? item.identities : [];
      const errs = validateItem(item, all);
      if (!item.published && errs.length && !item.title) throw Error(errs[0]);
      if (item.published && errs.length) throw Error("Fix before publishing: " + errs.join(" "));
      const next = [...all.filter(i => i.id !== item.id), item];
      writeJson(DB_FILE, next); syncPublished();
      return send(res, { ok: true, item, errors: errs });
    }
    if (url === "/api/delete") {
      if (!body.id) throw Error("No entry selected.");
      const next = all.filter(i => i.id !== body.id);
      writeJson(DB_FILE, next); syncPublished();
      return send(res, { ok: true });
    }
    if (url === "/api/clear-samples") {
      const next = all.filter(i => !i.sample);
      const removed = all.length - next.length;
      writeJson(DB_FILE, next); syncPublished();
      return send(res, { ok: true, removed });
    }
    if (url === "/api/validate") return send(res, { errors: validateAllForPublish(all), count: all.filter(i => i.published !== false).length });
    if (url === "/api/status") {
      let text = "";
      try { text = git("status", "--short").trim(); } catch { text = "Not a Git repository yet."; }
      return send(res, { text: text || "No changed files." });
    }
    if (url === "/api/publish") {
      const message = String(body.message || "").trim();
      if (message.length < 3) throw Error("Write a short description of your changes.");
      const errs = validateAllForPublish(all);
      if (errs.length) throw Error("Validation failed:\n" + errs.slice(0, 8).join("\n"));
      syncPublished();
      execFileSync(process.execPath, ["scripts/generate-meta.mjs"], { cwd: ROOT, encoding: "utf8" });
      let isGit = true;
      try { git("rev-parse", "--is-inside-work-tree"); } catch { isGit = false; }
      if (!isGit) return send(res, { ok: true, pushed: false, message: "Saved on this computer and ready to preview. This folder is not connected to Git yet, so there is nothing to push online — see DEPLOYMENT_GUIDE.md to connect GitHub." });
      git("add", "-A");
      if (!git("status", "--porcelain").trim()) return send(res, { ok: true, message: "Nothing to commit — already up to date." });
      git("commit", "-m", message);
      let pushed = false, pushNote = "";
      if (body.push === true) {
        try { git("push"); pushed = true; }
        catch (e) { pushNote = String(e.stderr || e.message).trim(); }
      }
      return send(res, { ok: true, pushed, pushNote, message: pushed ? "Committed and pushed. GitHub Actions will deploy shortly." : "Committed locally." + (pushNote ? " Push failed: " + pushNote : " Push skipped.") });
    }
    return send(res, { error: "Unknown action." }, 404);
  } catch (e) {
    send(res, { error: String(e.stderr || e.message || e).trim().slice(0, 1200) }, 400);
  }
}).listen(PORT, HOST, () => console.log(`Local administration dashboard: http://${HOST}:${PORT}`));
