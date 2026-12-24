import { useMemo, useState } from "react";
import type { Item } from "../lib/types";
import { sortItems, unique, yearOf } from "../lib/content";
import ItemCard from "./ItemCard";

type FilterKey = "identity" | "category" | "year" | "status" | "level";
const KEYS: FilterKey[] = ["identity", "category", "year", "status", "level"];

export default function Browser({ items, heading, intro, compact = false, showSearch = true }: {
  items: Item[]; heading?: string; intro?: string; compact?: boolean; showSearch?: boolean;
}) {
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const options = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const k of KEYS) {
      map[k] = unique(items.flatMap(i => {
        if (k === "identity") return i.identities || [];
        if (k === "year") return [yearOf(i.date)];
        return [(i as unknown as Record<string, string>)[k]];
      }));
    }
    return map;
  }, [items]);

  const shown = useMemo(() => sortItems(items.filter(i => {
    const hay = JSON.stringify(i).toLowerCase();
    if (q.trim() && !hay.includes(q.trim().toLowerCase())) return false;
    return KEYS.every(k => {
      const v = filters[k];
      if (!v) return true;
      if (k === "identity") return (i.identities || []).includes(v as never);
      if (k === "year") return yearOf(i.date) === v;
      return (i as unknown as Record<string, string>)[k] === v;
    });
  })), [items, q, filters]);

  const active = q.trim() !== "" || Object.values(filters).some(Boolean);

  return (
    <section className="browser">
      {heading && <header className="section-head"><h2>{heading}</h2>{intro && <p>{intro}</p>}</header>}
      <div className="controls">
        {showSearch && <input className="search" type="search" aria-label={`Search ${heading || "content"}`} placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} />}
        {KEYS.filter(k => options[k].length > 0).map(k => (
          <label className="select-wrap" key={k}>
            <span className="sr-only">Filter by {k}</span>
            <select aria-label={`Filter by ${k}`} value={filters[k] || ""} onChange={e => setFilters({ ...filters, [k]: e.target.value })}>
              <option value="">All {{ identity: "identities", category: "categories", year: "years", status: "statuses", level: "levels" }[k]}</option>
              {options[k].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </label>
        ))}
        {active && <button type="button" className="btn btn--ghost" onClick={() => { setQ(""); setFilters({}); }}>Clear filters</button>}
      </div>
      <p className="count" role="status">{shown.length} {shown.length === 1 ? "entry" : "entries"}</p>
      {shown.length ? <div className={compact ? "grid grid--compact" : "grid"}>{shown.map(i => <ItemCard key={i.id} item={i} compact={compact} />)}</div>
        : <p className="empty">No published entries match this view yet.</p>}
    </section>
  );
}
