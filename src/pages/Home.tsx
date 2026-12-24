import { Link } from "react-router-dom";
import Hero3D from "../components/Hero3D";
import Reveal from "../components/Reveal";
import ItemCard from "../components/ItemCard";
import { byType, featured, sortItems } from "../lib/content";
import { getSite } from "../lib/site";
import { IDENTITIES, TYPE_LABELS, type ContentType } from "../lib/types";
import { CV_INFO, CV_VERSIONS } from "../lib/cv";
import { getBrand } from "../lib/settings";
import { fileUrl } from "../lib/content";

function Block({ type, title, max = 3 }: { type: ContentType; title?: string; max?: number }) {
  const items = byType(type).filter(i => i.featured).slice(0, max);
  if (!items.length) return null;
  return (
    <section className="block">
      <div className="block__head">
        <h2>{title || TYPE_LABELS[type]}</h2>
        <Link className="text-link" to={"/" + type.toLowerCase()}>View all {TYPE_LABELS[type].toLowerCase()} →</Link>
      </div>
      <div className="grid grid--compact">{items.map(i => <ItemCard key={i.id} item={i} compact />)}</div>
    </section>
  );
}

export default function Home() {
  const site = getSite();
  const feat = featured();
  const pick = (type: ContentType, limit = 3) => feat.filter(i => i.type === type).slice(0, limit);

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">Cybersecurity · Fashion · Visuals</p>
          <div className="hero__identity">
            {site.portrait && <img className="hero__portrait" src={fileUrl(site.portrait)} alt={site.name} />}
            <h1>{site.name}</h1>
          </div>
          <p className="hero__lead">{site.headline}</p>
          {site.location && <p className="meta">{site.location}</p>}
          <div className="hero__actions">
            <Link className="btn" to="/identities">Explore identities →</Link>
            <Link className="btn btn--ghost" to="/projects">View work</Link>
          </div>
        </div>
        <Hero3D />
      </section>

      <section className="identities-band" id="identities">
        <div className="section-head"><p className="eyebrow">Three disciplines, one perspective</p><h2>Identities</h2></div>
        <div className="identity-panels">
          {IDENTITIES.map((id, idx) => {
            const brand = getBrand(id);
            return (
              <Reveal key={id} delay={idx * 0.08} className="identity-panel-wrap">
                <Link className={`identity-panel identity-panel--${id.toLowerCase()}`} to={"/" + id.toLowerCase()}>
                  <span className="identity-panel__num">0{idx + 1} · {id}</span>
                  {brand.logoUrl && <img className="identity-panel__logo" src={brand.logoUrl} alt={`${brand.name} logo`} />}
                  <span className="identity-panel__title">{brand.name}</span>
                  <span className="identity-panel__tag">{brand.tagline}</span>
                  <span className="identity-panel__arrow" aria-hidden="true">↗</span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <Block type="Projects" title="Featured projects" max={3} />
      <Block type="Products" title="Featured products" max={3} />

      <section className="block block--split">
        <Block type="Skills" title="Selected skills" max={4} />
        <Block type="Tools" title="Technologies" max={4} />
      </section>

      <Block type="Research" title="Recent research" max={2} />
      <Block type="Publications" title="Publications" max={2} />
      <Block type="Articles" title="Selected articles" max={2} />

      <section className="block block--split">
        <Block type="Certifications" title="Certifications" max={2} />
        <Block type="Awards" title="Awards" max={2} />
      </section>

      <Block type="Education" title="Education" max={2} />
      <Block type="Experience" title="Experience highlights" max={2} />
      <section className="block">
        <div className="block__head"><h2>Download your CV</h2><Link className="text-link" to="/resume">Open CV builder →</Link></div>
        <p className="lead" style={{ marginBottom: "1.5rem" }}>A designed PDF generated from everything published here — about, contact, education, experience, skills, certifications, awards, projects and images.</p>
        <div className="contact-strip">
          {CV_VERSIONS.map(v => <Link key={v} className="btn btn--ghost" to={`/resume?version=${v}`}>{CV_INFO[v].label} ↓</Link>)}
        </div>
      </section>

      <section className="block">
        <div className="block__head"><h2>Connect</h2><Link className="text-link" to="/contact">All contact links →</Link></div>
        <div className="contact-strip">
          {site.email && <a className="btn" href={site.email}>Email me ↗</a>}
          {site.socials.map(s => <a key={s.id} className="btn btn--ghost" href={s.link} target="_blank" rel="noopener noreferrer">{s.title} ↗</a>)}
        </div>
      </section>
    </div>
  );
}
