import { Link, useParams } from "react-router-dom";
import Media from "../components/Media";
import ItemCard, { Links } from "../components/ItemCard";
import { formatPeriod, getById, relatedTo } from "../lib/content";
import { TYPE_LABELS } from "../lib/types";
import { Markdown } from "../lib/markdown";

export default function DetailPage() {
  const { id } = useParams();
  const item = id ? getById(id) : undefined;
  if (!item || !item.published) {
    return <div className="page page--section"><header className="page-head"><h1>Not found</h1><p className="lead">This entry does not exist or is a draft. <Link to="/search">Search all content</Link>.</p></header></div>;
  }
  const { relatedProjects, relatedProducts, linkedFrom } = relatedTo(item);
  const related = [...new Map([...relatedProjects, ...relatedProducts, ...linkedFrom].map(x => [x.id, x])).values()];
  const meta = [item.category, item.level, item.status, item.location, item.issuer, item.role, formatPeriod(item)].filter(Boolean);
  return (
    <div className="page page--section detail">
      <header className="page-head">
        <p className="eyebrow"><Link to={"/" + item.type.toLowerCase()}>{TYPE_LABELS[item.type]}</Link> / {item.identities?.join(" · ")}</p>
        <h1>{item.title}</h1>
        {meta.length > 0 && <p className="meta">{meta.join(" · ")}</p>}
        {item.summary && <p className="lead">{item.summary}</p>}
      </header>
      <div className="detail__body">
        <Media item={item} ratio="wide" />
        {item.body && <Markdown text={item.body} className="entry__body" />}
        <Links item={item} />
        {item.tags && <p className="meta">Tags: {item.tags}</p>}
      </div>
      {related.length > 0 && (
        <section className="block">
          <div className="block__head"><h2>Related work</h2></div>
          <div className="grid grid--compact">
            {related.map(i => <ItemCard key={i.id} item={i} compact showMedia={false} />)}
          </div>
        </section>
      )}
    </div>
  );
}
