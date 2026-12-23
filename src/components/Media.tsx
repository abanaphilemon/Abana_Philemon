import type { Item } from "../lib/types";
import { fileUrl, isImage, isVideo, isPdf } from "../lib/content";

export default function Media({ item, ratio = "wide" }: { item: Item; ratio?: "wide" | "square" | "tall" }) {
  const f = item.file || "";
  if (!f) return null;
  const url = fileUrl(f);
  if (isImage(f)) {
    return (
      <figure className={`media media--${ratio}`}>
        <img src={url} alt={item.title + (item.summary ? " — " + item.summary : "")} loading="lazy" decoding="async"
          onError={e => { (e.currentTarget.parentElement as HTMLElement).hidden = true; }} />
      </figure>
    );
  }
  if (isVideo(f)) {
    return (
      <figure className={`media media--${ratio}`}>
        <video src={url} controls preload="metadata" playsInline aria-label={item.title}
          onError={e => { (e.currentTarget.parentElement as HTMLElement).hidden = true; }} />
      </figure>
    );
  }
  if (isPdf(f)) {
    return <a className="doc-link" href={url} target="_blank" rel="noopener noreferrer">View document ({item.title}) ↗</a>;
  }
  return <a className="doc-link" href={url} download>Download file ({item.title}) ↓</a>;
}
