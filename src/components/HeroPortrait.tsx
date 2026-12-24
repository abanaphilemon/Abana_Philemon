import { fileUrl } from "../lib/content";
import { getSite } from "../lib/site";

export default function HeroPortrait() {
  const site = getSite();
  if (!site.portrait) return null;
  return (
    <div className="hero-portrait">
      <div className="hero-portrait__frame">
        <img src={fileUrl(site.portrait)} alt={site.name} />
      </div>
    </div>
  );
}
