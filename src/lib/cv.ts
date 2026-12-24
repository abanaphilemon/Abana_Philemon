import { all, sortItems } from "./content";
import type { ContentType } from "./types";

function monthYear(date?: string): string {
  if (!date) return "";
  const d = new Date(date + "T00:00:00");
  if (isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

export function periodOf(item: { date?: string; endDate?: string; status?: string }): string {
  const start = monthYear(item.date) || (item.date || "");
  const end = monthYear(item.endDate) || (item.endDate || "");
  if (start && end) return `${start} — ${end}`;
  if (start && /current|present|ongoing/i.test(item.status || "")) return `${start} — Present`;
  return start || end || "";
}

export function shortDate(date?: string): string {
  return monthYear(date) || "";
}

export function cvItems(type: ContentType) {
  return sortItems(all.filter(i => i.type === type));
}
