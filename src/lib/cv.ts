import { all, sortItems } from "./content";
import type { ContentType, Identity, Item } from "./types";
import { getSite } from "./site";

export const CV_VERSIONS = ["General", "Cybersecurity", "Fashion", "Visuals"] as const;
export type CvVersion = typeof CV_VERSIONS[number];

export const CV_INFO: Record<CvVersion, { label: string; subtitle: string; focus: string }> = {
  General: { label: "General CV", subtitle: "Multidisciplinary profile", focus: "Cybersecurity · Fashion · Visuals" },
  Cybersecurity: { label: "Cybersecurity CV", subtitle: "Security & technical profile", focus: "Security assessment · Threat analysis · Tools" },
  Fashion: { label: "Fashion CV", subtitle: "Design & editorial profile", focus: "Collections · Creative direction · Styling" },
  Visuals: { label: "Visuals CV", subtitle: "Photography & visual storytelling", focus: "Photography · Motion · Composition" },
};

function monthYear(date?: string): string {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

export function periodOf(item: Item): string {
  const start = monthYear(item.date) || (item.date || "");
  const end = monthYear(item.endDate) || (item.endDate || "");
  if (start && end) return `${start} — ${end}`;
  if (start && /current|present|ongoing/i.test(item.status || "")) return `${start} — Present`;
  return start || end || "";
}

export function shortDate(date?: string): string {
  return monthYear(date) || "";
}

export function versionFromQuery(search: string): CvVersion {
  const v = new URLSearchParams(search).get("version");
  return (CV_VERSIONS as readonly string[]).includes(v || "") ? (v as CvVersion) : "General";
}

function matches(item: Item, version: CvVersion): boolean {
  if (version === "General") return true;
  const ids = (item.identities || []) as Identity[];
  return ids.includes(version) || ids.includes("Other");
}

export function cvItems(version: CvVersion, type: ContentType): Item[] {
  return sortItems(all.filter(i => i.published && i.type === type && matches(i, version)));
}

export function cvFor(version: CvVersion) {
  const site = getSite();
  const pick = (type: ContentType, limit?: number) => {
    const items = cvItems(version, type);
    return typeof limit === "number" ? items.slice(0, limit) : items;
  };
  return {
    version,
    info: CV_INFO[version],
    site,
    education: pick("Education"),
    experience: pick("Experience"),
    skills: pick("Skills"),
    tools: pick("Tools"),
    certifications: pick("Certifications"),
    awards: pick("Awards"),
    projects: pick("Projects"),
    products: pick("Products"),
    research: pick("Research"),
    publications: pick("Publications"),
    articles: pick("Articles"),
    events: pick("Events"),
  };
}
