import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fileUrl, isDoc, isImage, sortItems } from "../lib/content";
import { CV_INFO, CV_VERSIONS, cvFor, periodOf, shortDate, versionFromQuery, type CvVersion } from "../lib/cv";
import { getBrand } from "../lib/settings";
import type { Item } from "../lib/types";

function CvBody({ text }: { text: string }) {
  const clean = (text || "").trim();
  if (!clean) return null;
  const lines = clean.split("\n").map(l => l.trim()).filter(Boolean);
  const bullets = lines.filter(l => /^[-*]\s+/.test(l));
  if (bullets.length && bullets.length === lines.length) {
    return <ul className="cv-bullets">{bullets.map((l, i) => <li key={i}>{l.replace(/^[-*]\s+/, "")}</li>)}</ul>;
  }
  return <p className="cv-text">{clean.replace(/\n+/g, " ")}</p>;
}

function cvDetails(item: Item): string[] {
  return [
    item.category && `Category: ${item.category}`,
    item.level && `Level: ${item.level}`,
    item.status && `Status: ${item.status}`,
    item.role && `Role: ${item.role}`,
    item.issuer && `School / Issuer / Organisation: ${item.issuer}`,
    item.location && `Location: ${item.location}`,
    item.identities?.length ? `Identities: ${item.identities.join(" / ")}` : "",
    item.tags && `Tags: ${item.tags}`,
  ].filter((x): x is string => Boolean(x));
}

function Section({ num, title, children }: { num: string; title: string; children: React.ReactNode }) {
  return (
    <section className="cv-section">
      <div className="cv-section__head"><span className="cv-section__num">{num}</span><h3>{title}</h3></div>
      {children}
    </section>
  );
}

function Entry({ item, primary, secondary, showBody = true }: { item: Item; primary: string; secondary?: string; showBody?: boolean }) {
  const period = periodOf(item);
  const details = cvDetails(item);
  const links = [
    item.link && { label: item.link.startsWith("mailto:") ? "Email" : item.link.startsWith("tel:") ? "Phone" : "Link", href: item.link },
    item.repo && { label: "Repository", href: item.repo },
    item.docLink && { label: "Documentation", href: item.docLink },
    isDoc(item.file) && { label: "File", href: fileUrl(item.file) },
  ].filter((x): x is { label: string; href: string } => Boolean(x));

  return (
    <article className="cv-entry">
      <div className="cv-entry__top">
        <div className="cv-entry__titles">
          <h4>{primary}</h4>
          {secondary && <p className="cv-entry__sub">{secondary}</p>}
        </div>
        {(period || item.location) && <p className="cv-entry__period">{[period, item.location].filter(Boolean).join(" · ")}</p>}
      </div>
      {details.length > 0 && <p className="cv-entry__details">{details.join("  |  ")}</p>}
      {item.summary && <p className="cv-entry__summary">{item.summary}</p>}
      {showBody && <CvBody text={item.body} />}
      {isImage(item.file) && <figure className="cv-entry__media"><img src={fileUrl(item.file)} alt={item.title} /><figcaption>{item.title}</figcaption></figure>}
      {links.length > 0 && <div className="cv-entry__links">{links.map(l => <span key={l.href}>{l.label}: {l.href.replace(/^https?:\/\//, "")}</span>)}</div>}
    </article>
  );
}

export default function ResumePage() {
  const [params, setParams] = useSearchParams();
  const version = versionFromQuery(params.toString());
  const cv = cvFor(version);
  const [printing, setPrinting] = useState(false);
  const originalTitle = useRef(document.title);

  const setVersion = (v: CvVersion) => setParams({ version: v });

  useEffect(() => {
    const restore = () => {
      document.title = originalTitle.current;
      setPrinting(false);
    };
    window.addEventListener("afterprint", restore);
    return () => {
      window.removeEventListener("afterprint", restore);
      document.title = originalTitle.current;
    };
  }, []);

  const download = () => {
    document.title = `${cv.site.name} — ${CV_INFO[version].label}`;
    setPrinting(true);
    setTimeout(() => window.print(), 60);
  };

  const { site } = cv;
  const brand = version === "General" ? null : getBrand(version);
  const contacts = sortItems(site.contacts);
  const extras = [
    ...cv.research.map(i => ({ item: i, kind: "Research" })),
    ...cv.publications.map(i => ({ item: i, kind: "Publication" })),
    ...cv.articles.map(i => ({ item: i, kind: "Article" })),
    ...cv.events.map(i => ({ item: i, kind: "Event" })),
  ];
  const generalBrands = version === "General" ? ["Cybersecurity", "Fashion", "Visuals"].map(getBrand).filter(b => b.logoUrl) : [];

  return (
    <div className="page page--cv">
      <div className="cv-toolbar">
        <div className="cv-toolbar__intro">
          <p className="eyebrow">Built from your published content</p>
          <h1>Curriculum Vitae</h1>
          <p className="lead">Every section, photo, logo and contact detail comes straight from the dashboard. Pick a version, then click Download PDF and choose “Save as PDF”.</p>
        </div>
        <div className="cv-toolbar__actions">
          <div className="cv-switch" role="group" aria-label="CV version">
            {CV_VERSIONS.map(v => (
              <button type="button" key={v} className={v === version ? "active" : ""} onClick={() => setVersion(v)}>{CV_INFO[v].label}</button>
            ))}
          </div>
          <button type="button" className="btn" onClick={download} disabled={printing}>Download PDF ↓</button>
        </div>
      </div>

      <div className="cv-sheet" data-version={version}>
        <header className="cv-head">
          <div className="cv-head__main">
            <p className="cv-head__kicker">Curriculum Vitae · {cv.info.label}{brand ? ` — ${brand.name} · ${brand.tagline}` : ""}</p>
            {(brand?.logoUrl || generalBrands.length > 0) && (
              <div className="cv-head__logos">
                {brand?.logoUrl ? <img src={brand.logoUrl} alt={`${brand.name} logo`} /> : generalBrands.map(b => <img key={b.name} src={b.logoUrl} alt={`${b.name} logo`} />)}
              </div>
            )}
            <h2>{site.name}</h2>
            <p className="cv-head__role">{site.headline}</p>
            <div className="cv-head__contact">
              {site.email && <span>{site.email.replace(/^mailto:/, "")}</span>}
              {site.phone && <span>{site.phone.replace(/^tel:/, "")}</span>}
              {site.location && <span>{site.location}</span>}
              {site.socials.map(s => <span key={s.id}>{s.title}: {s.link.replace(/^https?:\/\//, "")}</span>)}
            </div>
          </div>
          {site.portrait && <div className="cv-head__photo"><img src={fileUrl(site.portrait)} alt={site.name} /></div>}
        </header>

        <Section num="01" title="Profile & Contact">
          {site.about?.summary && <p className="cv-entry__summary">{site.about.summary}</p>}
          <CvBody text={site.bio} />
          {site.about && cvDetails(site.about).length > 0 && <p className="cv-entry__details">{cvDetails(site.about).join("  |  ")}</p>}
          {site.about?.link && <p className="cv-entry__links"><span>{site.about.link}</span></p>}
          {contacts.length > 0 && <div className="cv-contacts">
            {contacts.map(c => <p key={c.id}><strong>{c.title}</strong>{c.category ? ` (${c.category})` : ""}: {c.link.replace(/^(mailto:|tel:|https?:\/\/)/, "")}{c.location ? ` · ${c.location}` : ""}{c.summary ? ` — ${c.summary}` : ""}</p>)}
          </div>}
        </Section>

        {cv.education.length > 0 && (
          <Section num="02" title="Education & School">
            {cv.education.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={[i.issuer, i.category].filter(Boolean).join(" · ")} />)}
          </Section>
        )}

        {cv.experience.length > 0 && (
          <Section num="03" title="Experience">
            {cv.experience.map(i => <Entry key={i.id} item={i} primary={i.role || i.title} secondary={[i.issuer || i.category, i.status].filter(Boolean).join(" · ")} />)}
          </Section>
        )}

        {(cv.skills.length > 0 || cv.tools.length > 0) && (
          <Section num="04" title="Skills & Tools">
            {cv.skills.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={[i.category, i.level].filter(Boolean).join(" · ")} />)}
            {cv.tools.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={[i.category, i.level].filter(Boolean).join(" · ")} />)}
          </Section>
        )}

        {(cv.certifications.length > 0 || cv.awards.length > 0) && (
          <Section num="05" title="Certifications & Awards">
            {cv.certifications.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={[i.issuer, i.category].filter(Boolean).join(" · ")} />)}
            {cv.awards.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={[i.issuer, i.category].filter(Boolean).join(" · ")} />)}
          </Section>
        )}

        {(cv.projects.length > 0 || cv.products.length > 0) && (
          <Section num="06" title="Projects & Products">
            {cv.projects.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={i.category} />)}
            {cv.products.map(i => <Entry key={i.id} item={i} primary={i.title} secondary={["Product", i.category].filter(Boolean).join(" · ")} />)}
          </Section>
        )}

        {extras.length > 0 && (
          <Section num="07" title="Research, Writing & Events">
            {extras.map(({ item, kind }) => <div className="cv-mini" key={item.id}>
              <div className="cv-entry__top"><strong>{item.title}</strong><span className="cv-entry__period">{[kind, item.category, shortDate(item.date)].filter(Boolean).join(" · ")}</span></div>
              {cvDetails(item).length > 0 && <p className="cv-entry__details">{cvDetails(item).join("  |  ")}</p>}
              {item.summary && <p className="cv-text">{item.summary}</p>}
              <CvBody text={item.body} />
              {isImage(item.file) && <figure className="cv-entry__media"><img src={fileUrl(item.file)} alt={item.title} /><figcaption>{item.title}</figcaption></figure>}
              {item.link && <p className="cv-entry__links"><span>{item.link}</span></p>}
            </div>)}
          </Section>
        )}

        <footer className="cv-foot">
          <span>{cv.info.label} · {site.name}{brand ? ` · ${brand.name}` : ""}</span>
          <span>{new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
        </footer>
      </div>
    </div>
  );
}
