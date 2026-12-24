import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const items = JSON.parse(fs.readFileSync(path.join(root, "src/published.json"), "utf8")).filter(i => i.published);
let gh = process.env.GITHUB_REPOSITORY || "";
if (!gh) {
  try {
    const remote = execFileSync("git", ["remote", "get-url", "origin"], { cwd: root, encoding: "utf8" }).trim();
    const match = remote.match(/github\.com[:/]([^/]+)\/([^/.]+?)(?:\.git)?\/?$/);
    if (match) gh = `${match[1]}/${match[2]}`;
  } catch {}
}
const owner = gh.split("/")[0] || "";
const repo = gh.split("/")[1] || "";
const siteUrl = (process.env.PORTFOLIO_URL ||
  (owner ? `https://${owner}.github.io/${repo === `${owner}.github.io` ? "" : repo + "/"}` : "https://example.github.io/portfolio/")).replace(/\/?$/, "/");
const routes = ["", "identities", "cybersecurity", "fashion", "visuals", "projects", "products",
  "skills", "tools", "research", "publications", "articles", "about", "experience", "education",
  "certifications", "awards", "events", "resume", "contact", "search"];
const escape = s => String(s ?? "").replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));
const urlFor = r => siteUrl + (r ? `#/${r}` : "");

fs.mkdirSync(path.join(root, "public"), { recursive: true });
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  routes.map(r => `  <url><loc>${escape(urlFor(r))}</loc></url>`).join("\n") + "\n</urlset>\n";
fs.writeFileSync(path.join(root, "public/sitemap.xml"), sitemap);
fs.writeFileSync(path.join(root, "public/robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);

const articles = items.filter(i => i.type === "Articles");
const rss = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n<title>Portfolio — Articles</title>\n<link>${escape(siteUrl)}</link>\n<description>Native articles published on the portfolio.</description>\n` +
  articles.map(a => `  <item>\n    <title>${escape(a.title)}</title>\n    <link>${escape(urlFor("articles"))}</link>\n    <guid>${escape(a.id)}</guid>\n    <pubDate>${escape(new Date((a.date || "2026-01-01") + "T00:00:00Z").toUTCString())}</pubDate>\n    <description>${escape(a.summary || "")}</description>\n  </item>`).join("\n") + "\n</channel>\n</rss>\n";
fs.writeFileSync(path.join(root, "public/rss.xml"), rss);
console.log(`Generated sitemap.xml, robots.txt, rss.xml (${articles.length} articles) for ${siteUrl}`);
