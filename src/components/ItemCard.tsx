import { Link } from "react-router-dom";
import type { Item } from "../lib/types";
import { relatedTo } from "../lib/content";
import { Markdown } from "../lib/markdown";
import { formatPeriod, fileUrl, isDoc } from "../lib/content";
import Media from "./Media";

export function Tags({ item }: { item: Item }) {
  const bits = [item.category, item.level, item.status, item.location, item.role, item.issuer, formatPeriod(item)].filter(Boolean);
  return <p className="meta">{bits.join(" · ")}</p>;
}

export function Links({ item }: { item: Item }) {
  const link = item.link ? (item.link.startsWith("mailto:") ? item.link : item.link) : "";
  return (
    <div className="entry-links">
      {link && <a href={link} target={link.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{link.startsWith("mailto:") ? "Send email" : "Visit external link"} ↗</a>}
      {item.repo && <a href={item.repo} target="_blank" rel="noopener noreferrer">Repository ↗</a>}
      {item.docLink && <a href={item.docLink} target="_blank" rel="noopener noreferrer">Documentation ↗</a>}
      {isDoc(item.file) && <a href={fileUrl(item.file)} target="_blank" rel="noopener noreferrer">{item.file.toLowerCase().endsWith(".pdf") ? "View PDF" : "Download file"} ↗</a>}
    </div>
  );
}

export default function ItemCard({ item, compact = false, showMedia = true }: { item: Item; compact?: boolean; showMedia?: boolean }) {
  return (
    <article className={`entry ${compact ? "entry--compact" : ""}`} data-type={item.type}>
      {showMedia && <Media item={item} ratio="wide" />}
      <div className="entry__content">
        <span className="entry__type">{item.type}</span>
        <h3><Link to={"/item/" + item.id}>{item.title}</Link></h3>
        <Tags item={item} />
        {item.summary && <p className="entry__summary">{item.summary}</p>}
        {item.body && !compact && <Markdown text={item.body} className="entry__body" />}
        {item.identities?.length > 0 && <p className="entry__ids">{item.identities.join(" / ")}</p>}
        {(() => { const r = relatedTo(item); const links = [...r.relatedProjects, ...r.relatedProducts]; return links.length ? <p className="entry__related">Related: {links.map(l => <Link key={l.id} to={"/item/" + l.id}>{l.title}</Link>)}</p> : null; })()}
        <Links item={item} />
      </div>
    </article>
  );
}
