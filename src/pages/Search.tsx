import { useMemo, useState } from "react";
import Browser from "../components/Browser";
import { all } from "../lib/content";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return all;
    return all.filter(i => JSON.stringify(i).toLowerCase().includes(term));
  }, [q]);
  return (
    <div className="page page--section">
      <header className="page-head">
        <p className="eyebrow">Find anything</p>
        <h1>Search</h1>
        <p className="lead">Search across all published content, or refine results with the filters below.</p>
      </header>
      <div className="big-search">
        <input type="search" aria-label="Search all published content" placeholder="Type a keyword, title, category, or identity…" value={q} onChange={e => setQ(e.target.value)} autoFocus />
      </div>
      <Browser items={results} showSearch={false} compact />
    </div>
  );
}
