import raw from "../published.json";
import type { Item, ContentType, Identity } from "./types";

export const all: Item[] = (raw as Item[]).filter(i => i && i.published);

export function byType(type: ContentType): Item[] {
  return sortItems(all.filter(i => i.type === type));
}
export function byIdentity(identity: Identity): Item[] {
  return sortItems(all.filter(i => (i.identities || []).includes(identity)));
}
export function byTypeAndIdentity(type: ContentType, identity: Identity): Item[] {
  return sortItems(all.filter(i => i.type === type && (i.identities || []).includes(identity)));
}
export function featured(): Item[] {
  return sortItems(all.filter(i => i.featured));
}
export function getById(id: string): Item | undefined {
  return (raw as Item[]).find(i => i.id === id);
}
export function getByTitle(title: string): Item | undefined {
  return all.find(i => i.title.toLowerCase() === title.toLowerCase());
}
export function relatedTo(item: Item): { relatedProjects: Item[]; relatedProducts: Item[]; linkedFrom: Item[] } {
  const relatedProjects = item.type === "Products" && item.related ? all.filter(i => i.type === "Projects" && i.title.toLowerCase() === item.related.toLowerCase()) : [];
  const relatedProducts = item.type === "Projects" ? all.filter(i => i.type === "Products" && (i.related || "").toLowerCase() === item.title.toLowerCase()) : [];
  const linkedFrom = all.filter(i => i.related && item.title && i.related.toLowerCase() === item.title.toLowerCase() && i.id !== item.id);
  return { relatedProjects, relatedProducts, linkedFrom };
}
export function sortItems(items: Item[]): Item[] {
  return [...items].sort((a, b) => {
    const da = a.date || "", db = b.date || "";
    if (da !== db) return db.localeCompare(da);
    return a.title.localeCompare(b.title);
  });
}
export function unique(values: (string | undefined)[]): string[] {
  return [...new Set(values.filter(Boolean) as string[])].sort();
}
export function yearOf(date?: string): string { return date ? date.slice(0, 4) : ""; }
export function isImage(file?: string): boolean { return /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(file || ""); }
export function isVideo(file?: string): boolean { return /\.(mp4|webm|ogg)$/i.test(file || ""); }
export function isPdf(file?: string): boolean { return /\.pdf$/i.test(file || ""); }
export function isDoc(file?: string): boolean { return /\.(pdf|docx?|txt)$/i.test(file || ""); }
export function fileUrl(file?: string): string {
  if (!file) return "";
  if (/^https?:\/\//i.test(file)) return file;
  const base = import.meta.env.BASE_URL || "/";
  return base + file.replace(/^\//, "");
}
export function formatDate(date?: string): string {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
export function formatPeriod(item: { date?: string; endDate?: string; status?: string }): string {
  const month = (d?: string) => {
    if (!d) return "";
    const date = new Date(d + "T00:00:00");
    if (isNaN(date.getTime())) return d;
    return date.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  };
  const a = month(item.date), b = month(item.endDate);
  if (a && b) return `${a} — ${b}`;
  if (a && /current|present|ongoing/i.test(item.status || "")) return `${a} — Present`;
  return a || b;
}
export function excerpt(text: string, n = 160): string {
  const t = (text || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t;
}
